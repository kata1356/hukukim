-- HUKUKIM TEST ORTAMI KURULUM 5/5
-- Sirayla calistir. Hata alirsan hata metnini ve dosya adini bana yaz.


-- ======================== supabase-sikayet.sql ========================
-- Şikayet / mağduriyet bildirimi (müvekkil ve avukat, görüşme bazlı)
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.
--
-- Her görüşmenin kimliği randevu_talepleri.id'dir. Şikayet, bu kimliğe bağlanır; böylece
-- "hangi görüşme, kim kiminle görüşmüş" sonradan incelenebilir.
-- Kayıt eklemek yalnızca /api/sikayet (service role) üzerinden yapılır; kullanıcılar tabloya doğrudan erişemez.

create table if not exists sikayetler (
  id uuid primary key default gen_random_uuid(),
  randevu_talep_id uuid references randevu_talepleri(id) on delete cascade not null,
  sikayet_eden_id uuid references auth.users(id) on delete cascade not null,
  sikayet_eden_rol text not null check (sikayet_eden_rol in ('muvekkil', 'avukat')),
  sikayet_edilen_id uuid references auth.users(id) on delete set null,
  kategori text not null,
  aciklama text not null check (char_length(aciklama) between 10 and 2000),
  durum text not null default 'acik' check (durum in ('acik', 'incelemede', 'cozuldu', 'reddedildi')),
  admin_notu text,
  created_at timestamptz not null default now(),
  guncellendi_at timestamptz
);

create index if not exists sikayetler_talep_idx on sikayetler (randevu_talep_id);
create index if not exists sikayetler_durum_idx on sikayetler (durum, created_at desc);

alter table sikayetler enable row level security;

-- Yöneticiler tüm şikayetleri görebilir ve durumunu/notunu güncelleyebilir.
create policy "sikayetler_admin_select" on sikayetler
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "sikayetler_admin_update" on sikayetler
  for update using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-gorusme-olaylari.sql ========================
-- Görüşme giriş kayıtları (yalnızca meta veri: kim, hangi görüşme, ne zaman; içerik kaydedilmez)
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.
--
-- /api/video/katil her çağrıldığında (taraf odaya girmek için sunucudan izin aldığında) bir satır eklenir.
-- Kayıt eklemek yalnızca sunucudan (service role) yapılır; yalnızca yöneticiler okuyabilir.

create table if not exists gorusme_olaylari (
  id uuid primary key default gen_random_uuid(),
  randevu_talep_id uuid references randevu_talepleri(id) on delete cascade not null,
  kullanici_id uuid references auth.users(id) on delete set null,
  rol text not null check (rol in ('muvekkil', 'avukat')),
  olay text not null default 'giris',
  created_at timestamptz not null default now()
);

create index if not exists gorusme_olaylari_talep_idx on gorusme_olaylari (randevu_talep_id, created_at);

alter table gorusme_olaylari enable row level security;

create policy "gorusme_olaylari_admin_select" on gorusme_olaylari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-mahsup.sql ========================
-- Hakediş mahsup / düzeltme kayıtları.
-- İade, itiraz (chargeback) ya da hatalı ödeme sonrası avukatın bir sonraki hakedişinden düşülecek
-- tutarlar avukat_kazanclari tablosuna EKSİ tutarlı satır olarak yazılır; haftalık toplamda otomatik
-- düşer. Satırı yalnızca yöneticiler ekleyebilir; avukat kendi satırlarını okur (açıklamasıyla birlikte).
alter table avukat_kazanclari add column if not exists aciklama text;

drop policy if exists "kazanc_admin_insert" on avukat_kazanclari;
create policy "kazanc_admin_insert" on avukat_kazanclari
  for insert with check (exists (select 1 from yoneticiler where id = auth.uid()));

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-talep-birakma.sql ========================
-- Üstlenilen talebin avukat tarafından bırakılması / 30 dk içinde başlatılmaması
-- durumunda talebin havuza dönmesi için gerekli alanlar. Supabase SQL Editor'de çalıştır.
-- ÖNEMLİ: Kodu canlıya (Vercel) çıkarmadan ÖNCE bu SQL çalıştırılmalı.

alter table randevu_talepleri add column if not exists kabul_zamani timestamptz;
alter table randevu_talepleri add column if not exists havuza_donus_zamani timestamptz;

-- Mevcut kabul edilmiş talepler için kabul zamanı bilinmiyor; şimdiyi yazarak
-- eski taleplerin bir anda toplu havuza dönmesini önlemek yerine, 30 dk sonra
-- dönmelerini kabul ediyoruz (bilinçli: takılı kalan eski talepleri de toparlar).
update randevu_talepleri set kabul_zamani = now() where durum = 'kabul' and kabul_zamani is null;

-- durum 'kabul'e geçtiği anda kabul_zamani otomatik yazılır.
-- İsim "zz_" ile başlıyor: randevu_korumali_alanlar_trigger'dan SONRA çalışmalı
-- (aksi halde avukatın kendi güncellemesi "bu alanlar değiştirilemez" hatası alır).
create or replace function randevu_kabul_zamani_yaz()
returns trigger
language plpgsql
as $$
begin
  if new.durum = 'kabul' and (old.durum is distinct from 'kabul') then
    new.kabul_zamani := now();
  end if;
  return new;
end;
$$;

drop trigger if exists zz_randevu_kabul_zamani on randevu_talepleri;
create trigger zz_randevu_kabul_zamani
  before update on randevu_talepleri
  for each row execute function randevu_kabul_zamani_yaz();

-- Bırakma kayıtları (avukat bazlı sayaç ve denetim). Yalnızca sunucu (service role) erişir.
create table if not exists talep_birakmalari (
  id uuid primary key default gen_random_uuid(),
  talep_id uuid not null references randevu_talepleri(id) on delete cascade,
  avukat_id uuid not null references avukatlar(id) on delete cascade,
  neden text not null check (neden in ('avukat_biraktim', 'zaman_asimi')),
  created_at timestamptz not null default now()
);
create index if not exists talep_birakmalari_avukat_idx on talep_birakmalari (avukat_id, created_at desc);
alter table talep_birakmalari enable row level security;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-test-kullanicilari.sql ========================
-- Beta test kullanıcıları: hukukim.com/test sayfasından gelen kayıtlar.
-- Yalnızca sunucu (service role) erişir. Supabase SQL Editor'de çalıştır.
create table if not exists test_kullanicilari (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  ad text,
  platform text not null check (platform in ('android', 'ios')),
  ip_ozeti text,
  eklendi boolean not null default false, -- Play Console test listesine eklendi mi
  created_at timestamptz not null default now()
);
create unique index if not exists test_kullanicilari_email_tekil on test_kullanicilari (lower(email));
create index if not exists test_kullanicilari_ip_idx on test_kullanicilari (ip_ozeti, created_at desc);
alter table test_kullanicilari enable row level security;

-- Play Console'a eklenecek Android adreslerini almak için:
--   select email from test_kullanicilari where platform = 'android' and not eklendi order by created_at;
-- Ekledikten sonra:
--   update test_kullanicilari set eklendi = true where platform = 'android' and not eklendi;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-video-atolyesi.sql ========================
-- Video Atölyesi: yönetim panelinden video yükleme, üretim aşamasını canlı izleme, üretilen videoyu indirme.
-- Supabase SQL Editor'de çalıştır. Yazma işlemleri sunucudan (service role) yapılır; yöneticiler yalnızca okur.

-- 1) Özel depolama alanı (herkese kapalı, imzalı bağlantıyla erişilir). 500 MB dosya sınırı.
-- Not: Supabase Free planında projenin genel dosya sınırı (genelde 50 MB) bundan önceliklidir.
insert into storage.buckets (id, name, public, file_size_limit)
values ('video-atolyesi', 'video-atolyesi', false, 524288000)
on conflict (id) do update set file_size_limit = excluded.file_size_limit;

-- 2) İşler
create table if not exists video_isleri (
  id uuid primary key default gen_random_uuid(),
  baslik text not null check (length(trim(baslik)) between 1 and 120),
  notlar text,
  durum text not null default 'yukleniyor'
    check (durum in ('yukleniyor', 'yuklendi', 'inceleniyor', 'senaryo', 'uretiliyor', 'hazir', 'hata')),
  yuzde integer not null default 0 check (yuzde between 0 and 100),
  mesaj text,
  girdiler jsonb not null default '[]'::jsonb,  -- yüklenen referans videolar: [{yol, ad, boyut}]
  ciktilar jsonb not null default '[]'::jsonb,  -- üretilen videolar: [{yol, ad, boyut}]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) Aşama geçmişi (canlı zaman çizelgesi)
create table if not exists video_is_olaylari (
  id uuid primary key default gen_random_uuid(),
  is_id uuid not null references video_isleri(id) on delete cascade,
  durum text not null,
  yuzde integer,
  mesaj text,
  created_at timestamptz not null default now()
);
create index if not exists video_is_olaylari_is_idx on video_is_olaylari (is_id, created_at);

alter table video_isleri enable row level security;
alter table video_is_olaylari enable row level security;

drop policy if exists "video_isleri_yonetici_okur" on video_isleri;
create policy "video_isleri_yonetici_okur" on video_isleri
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

drop policy if exists "video_olaylari_yonetici_okur" on video_is_olaylari;
create policy "video_olaylari_yonetici_okur" on video_is_olaylari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- updated_at otomatik güncellensin
create or replace function video_isleri_guncelle() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists video_isleri_guncelle_trg on video_isleri;
create trigger video_isleri_guncelle_trg before update on video_isleri
  for each row execute function video_isleri_guncelle();

-- 4) Canlı izleme (realtime)
do $$ begin alter publication supabase_realtime add table video_isleri; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table video_is_olaylari; exception when duplicate_object then null; end $$;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-talep-onizleme.sql ========================
-- Doğrulanmamış avukata, havuzdan TEK bir talebin ÖZET önizlemesi.
-- randevu_talepleri tablosunun RLS kuralları DEĞİŞMEZ; doğrulanmamış avukat tabloyu hâlâ okuyamaz.
-- Önizleme yalnızca bu fonksiyondan gelir ve şunları ASLA içermez:
--   müvekkil adı, telefonu, e-postası, kimliği. Açıklama ilk 140 karaktere kısaltılır.
-- Talebi üstlenme/görüşme yine yalnızca doğrulanmış avukata açıktır (mevcut RLS).

create or replace function avukat_talep_onizleme()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  av avukatlar%rowtype;
  satir randevu_talepleri%rowtype;
  toplam integer;
begin
  if uid is null then
    return jsonb_build_object('onizleme', null, 'toplam', 0);
  end if;

  select * into av from avukatlar where id = uid;
  if not found then
    return jsonb_build_object('onizleme', null, 'toplam', 0);
  end if;

  select count(*) into toplam
  from randevu_talepleri
  where tur = 'genel' and avukat_id is null and odeme_durumu in ('odendi', 'muaf');

  -- Şehir/uzmanlık uyumu en yüksek, sonra en yeni talep.
  select * into satir
  from randevu_talepleri
  where tur = 'genel' and avukat_id is null and odeme_durumu in ('odendi', 'muaf')
  order by
    ((hedef_sehir is not distinct from av.sehir)::int
     + (hedef_uzmanlik_alani = any (coalesce(av.uzmanlik_alanlari, '{}')))::int) desc,
    created_at desc
  limit 1;

  if not found then
    return jsonb_build_object('onizleme', null, 'toplam', toplam);
  end if;

  return jsonb_build_object(
    'toplam', toplam,
    'onizleme', jsonb_build_object(
      'konu', satir.konu,
      'hedef_sehir', satir.hedef_sehir,
      'hedef_uzmanlik_alani', satir.hedef_uzmanlik_alani,
      'gorusme_sekli', satir.gorusme_sekli,
      'acil', satir.acil,
      'paket_dakika', satir.paket_dakika,
      'aciklama_ozet', case
        when satir.aciklama is null then null
        when length(satir.aciklama) > 140 then left(satir.aciklama, 140) || '…'
        else satir.aciklama
      end
    )
  );
end;
$$;

revoke all on function avukat_talep_onizleme() from public, anon;
grant execute on function avukat_talep_onizleme() to authenticated;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-kayit-kaynagi.sql ========================
-- Avukat kaydının hangi kanaldan geldiğini izlemek için sütunlar.
-- Hepsi isteğe bağlıdır; mevcut kayıtlar ve kayıt akışı bozulmaz.
alter table avukatlar add column if not exists kaynak text;        -- kullanıcının seçtiği ("Bizi nereden duydun?")
alter table avukatlar add column if not exists utm_source text;    -- reklam etiketi (örn. facebook)
alter table avukatlar add column if not exists utm_medium text;
alter table avukatlar add column if not exists utm_campaign text;
alter table avukatlar add column if not exists utm_content text;

NOTIFY pgrst, 'reload schema';

