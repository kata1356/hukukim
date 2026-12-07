-- HUKUKIM TEST ORTAMI KURULUM 3/5
-- Sirayla calistir. Hata alirsan hata metnini ve dosya adini bana yaz.


-- ======================== supabase-sikayet-bildirim.sql ========================
-- Düşük puanlı değerlendirmelerde yöneticilere bildirim
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create or replace function dusuk_puan_bildirim_olustur()
returns trigger as $$
declare
  yonetici record;
begin
  if new.puan <= 2 then
    for yonetici in select id from yoneticiler loop
      insert into bildirimler (kullanici_id, baslik, mesaj, link)
      values (
        yonetici.id,
        'Düşük puanlı değerlendirme (' || new.puan || ' yıldız)',
        new.yorum,
        '/admin/degerlendirmeler'
      );
    end loop;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists bildirim_dusuk_puan on degerlendirmeler;
create trigger bildirim_dusuk_puan
  after insert on degerlendirmeler
  for each row execute function dusuk_puan_bildirim_olustur();

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-bildirim-video-link.sql ========================
-- Görüntülü randevu kabul edilince müvekkile direkt görüşme linki gönder
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.
-- (Mevcut randevu_bildirim_olustur fonksiyonunun yerine geçer.)

create or replace function randevu_bildirim_olustur()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    if new.avukat_id is not null then
      insert into bildirimler (kullanici_id, baslik, mesaj, link)
      values (new.avukat_id, 'Yeni randevu talebi', new.konu, '/avukat/panel#talepler');
    end if;
    return new;
  end if;

  if TG_OP = 'UPDATE' and old.durum is distinct from new.durum then
    if new.durum = 'kabul' then
      if new.gorusme_sekli = 'goruntulu' then
        insert into bildirimler (kullanici_id, baslik, mesaj, link)
        values (new.muvekkil_id, 'Avukatınız hazır, hemen görüşmeye başlayabilirsiniz', new.konu, '/muvekkil/panel?video=' || new.id);
      else
        insert into bildirimler (kullanici_id, baslik, mesaj, link)
        values (new.muvekkil_id, 'Randevu talebin kabul edildi', new.konu, '/muvekkil/panel#taleplerim');
      end if;
    elsif new.durum = 'red' then
      insert into bildirimler (kullanici_id, baslik, mesaj, link)
      values (new.muvekkil_id, 'Randevu talebin reddedildi', new.konu, '/muvekkil/panel#taleplerim');
    elsif new.durum = 'tamamlandi' then
      insert into bildirimler (kullanici_id, baslik, mesaj, link)
      values (new.muvekkil_id, 'Görüşmen tamamlandı', new.konu, '/muvekkil/panel#taleplerim');
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-avukat-odeme.sql ========================
-- Avukat hakedis odemesi (manuel havale/EFT takibi) destegi
-- Bu dosyayi Supabase projendeki SQL Editor'e yapistirip calistir.

-- Avukatin hakedislerinin gonderilecegi IBAN.
alter table avukatlar add column if not exists iban text;

-- Musteriden tahsil edilen bir gorusme ucretinin avukata (manuel havale ile)
-- fiilen aktarilip aktarilmadigini isaretlemek icin.
alter table randevu_talepleri add column if not exists avukata_odendi boolean not null default false;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-kart-dogrulama.sql ========================
-- Gorusme oncesi kart dogrulama (1 TL tahsilat + otomatik iade) destegi
-- Bu dosyayi Supabase projendeki SQL Editor'e yapistirip calistir.

alter table odemeler add column if not exists muvekkil_id uuid references muvekkiller(id) on delete set null;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-bakiye-sistemi.sql ========================
-- On-odemeli bakiye (cuzdan) sistemi
-- Bu dosyayi Supabase projendeki SQL Editor'e yapistirip calistir.

-- Muvekkilin on-odemeli bakiyesi (tek satir, guncel tutar).
create table if not exists muvekkil_bakiyeleri (
  muvekkil_id uuid primary key references muvekkiller(id) on delete cascade,
  bakiye_miktari numeric not null default 0,
  son_guncelleme timestamptz not null default now()
);

alter table muvekkil_bakiyeleri enable row level security;

drop policy if exists "bakiye_select_own" on muvekkil_bakiyeleri;
create policy "bakiye_select_own" on muvekkil_bakiyeleri
  for select using (auth.uid() = muvekkil_id);

-- Avukatin gorusme basina kazanc kaydi (dakika dusumleri gorusme
-- bitince buraya tek satir olarak islenir).
create table if not exists avukat_kazanclari (
  id uuid primary key default gen_random_uuid(),
  avukat_id uuid not null references avukatlar(id) on delete cascade,
  randevu_talep_id uuid references randevu_talepleri(id) on delete set null,
  muvekkil_ad_soyad text,
  kazanilan_miktar numeric not null,
  avukata_odendi boolean not null default false,
  tarih timestamptz not null default now()
);

alter table avukat_kazanclari enable row level security;

drop policy if exists "kazanc_select_own" on avukat_kazanclari;
create policy "kazanc_select_own" on avukat_kazanclari
  for select using (auth.uid() = avukat_id);

drop policy if exists "kazanc_admin_select_all" on avukat_kazanclari;
create policy "kazanc_admin_select_all" on avukat_kazanclari
  for select using (exists (select 1 from yoneticiler where id = auth.uid()));

drop policy if exists "kazanc_admin_update_all" on avukat_kazanclari;
create policy "kazanc_admin_update_all" on avukat_kazanclari
  for update using (exists (select 1 from yoneticiler where id = auth.uid()));

-- Gorusme sirasinda dakika basina bakiyeden dusum yapan atomik fonksiyon.
-- Bakiye 0'in altina inmez (kalan tutar ne ise o kadar duser).
create or replace function bakiye_dakika_dus(p_muvekkil_id uuid, p_tutar numeric)
returns table (yeni_bakiye numeric, dusulen_tutar numeric)
language plpgsql
security definer
as $$
declare
  v_onceki_bakiye numeric;
  v_yeni_bakiye numeric;
begin
  insert into muvekkil_bakiyeleri (muvekkil_id, bakiye_miktari, son_guncelleme)
  values (p_muvekkil_id, 0, now())
  on conflict (muvekkil_id) do nothing;

  select bakiye_miktari into v_onceki_bakiye
  from muvekkil_bakiyeleri
  where muvekkil_id = p_muvekkil_id
  for update;

  update muvekkil_bakiyeleri
  set bakiye_miktari = greatest(v_onceki_bakiye - p_tutar, 0),
      son_guncelleme = now()
  where muvekkil_id = p_muvekkil_id
  returning bakiye_miktari into v_yeni_bakiye;

  return query select v_yeni_bakiye, (v_onceki_bakiye - v_yeni_bakiye);
end;
$$;

-- Bakiye yuklemesi (top-up) icin atomik ekleme fonksiyonu.
create or replace function bakiye_ekle(p_muvekkil_id uuid, p_tutar numeric)
returns numeric
language plpgsql
security definer
as $$
declare
  v_yeni_bakiye numeric;
begin
  insert into muvekkil_bakiyeleri (muvekkil_id, bakiye_miktari, son_guncelleme)
  values (p_muvekkil_id, p_tutar, now())
  on conflict (muvekkil_id) do update
    set bakiye_miktari = muvekkil_bakiyeleri.bakiye_miktari + excluded.bakiye_miktari,
        son_guncelleme = now()
  returning bakiye_miktari into v_yeni_bakiye;

  return v_yeni_bakiye;
end;
$$;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-paket-sistemi.sql ========================
-- Paket bazli fiyatlandirma + Marti tarzi eslesme sistemi
-- Bu dosyayi Supabase projendeki SQL Editor'e yapistirip calistir.
-- (Onceki oturumdaki cuzdan/bakiye sistemi tablolarina (muvekkil_bakiyeleri)
--  artik gerek yok ama veri kaybi olmasin diye burada silmiyoruz.)

alter table randevu_talepleri add column if not exists paket_dakika integer;
alter table randevu_talepleri add column if not exists paket_tutari numeric;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-otomatik-iade.sql ========================
-- Odenip kimse ustlenmeyen (bekliyor) talepler icin "iptal" durumu ekler.
-- Bu durum, otomatik zaman asimi iadesi (cron) ve muvekkilin kendi talebini
-- iptal edip anlik iade almasi (manuel) icin kullanilir.
alter table randevu_talepleri drop constraint if exists randevu_talepleri_durum_check;
alter table randevu_talepleri add constraint randevu_talepleri_durum_check
  check (durum in ('bekliyor', 'kabul', 'red', 'tamamlandi', 'iptal'));


-- ======================== supabase-telefon-kimlik.sql ========================
-- Telefon SMS doğrulaması + avukat kimlik/baro kartı belge doğrulaması

-- 1) Profil alanları
alter table muvekkiller add column if not exists telefon_dogrulandi boolean not null default false;
alter table avukatlar add column if not exists telefon_dogrulandi boolean not null default false;

alter table avukatlar add column if not exists kimlik_belge_yolu text;
alter table avukatlar add column if not exists baro_karti_yolu text;
alter table avukatlar add column if not exists belge_durumu text not null default 'yok';
alter table avukatlar add column if not exists belge_notu text;

alter table avukatlar drop constraint if exists avukatlar_belge_durumu_check;
alter table avukatlar add constraint avukatlar_belge_durumu_check
  check (belge_durumu in ('yok', 'incelemede', 'onaylandi', 'reddedildi'));

-- 2) SMS kodları. RLS açık, politika yok: yalnızca service_role (sunucu API) erişir.
create table if not exists telefon_kodlari (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  telefon text not null,
  kod_hash text not null,
  bitis timestamptz not null,
  deneme integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists telefon_kodlari_user_idx on telefon_kodlari (user_id, created_at desc);
alter table telefon_kodlari enable row level security;

-- 3) Kullanıcı oturumuyla (auth.uid() dolu) gelen güncellemelerde korunan alanlar.
--    Sunucu API'leri service_role ile çalıştığı için bu kısıtlardan etkilenmez.
create or replace function avukat_dogrulanmis_koru()
returns trigger as $$
begin
  if auth.uid() = old.id then
    new.dogrulanmis := old.dogrulanmis;
    new.telefon_dogrulandi := old.telefon_dogrulandi;
    new.belge_notu := old.belge_notu;
    -- Avukat belge durumunu yalnızca "incelemede" yapabilir; onay/ret adminindir.
    if new.belge_durumu is distinct from old.belge_durumu and new.belge_durumu <> 'incelemede' then
      new.belge_durumu := old.belge_durumu;
    end if;
    -- Onaylanmış belge yolları değiştirilemez.
    if old.belge_durumu = 'onaylandi' then
      new.kimlik_belge_yolu := old.kimlik_belge_yolu;
      new.baro_karti_yolu := old.baro_karti_yolu;
      new.belge_durumu := old.belge_durumu;
    end if;
    -- Telefon değişirse doğrulama sıfırlanır.
    if new.telefon is distinct from old.telefon then
      new.telefon_dogrulandi := false;
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create or replace function muvekkil_telefon_koru()
returns trigger as $$
begin
  if auth.uid() = old.id then
    new.telefon_dogrulandi := old.telefon_dogrulandi;
    if new.telefon is distinct from old.telefon then
      new.telefon_dogrulandi := false;
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists muvekkil_telefon_koru_trigger on muvekkiller;
create trigger muvekkil_telefon_koru_trigger
before update on muvekkiller
for each row execute function muvekkil_telefon_koru();

-- 4) Özel belge deposu (kimlik ve baro kartı fotoğrafları)
insert into storage.buckets (id, name, public)
values ('avukat-belgeleri', 'avukat-belgeleri', false)
on conflict (id) do nothing;

drop policy if exists "belge_sahip_yukle" on storage.objects;
create policy "belge_sahip_yukle" on storage.objects
  for insert with check (
    bucket_id = 'avukat-belgeleri'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "belge_sahip_guncelle" on storage.objects;
create policy "belge_sahip_guncelle" on storage.objects
  for update using (
    bucket_id = 'avukat-belgeleri'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "belge_sahip_gor" on storage.objects;
create policy "belge_sahip_gor" on storage.objects
  for select using (
    bucket_id = 'avukat-belgeleri'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "belge_admin_gor" on storage.objects;
create policy "belge_admin_gor" on storage.objects
  for select using (
    bucket_id = 'avukat-belgeleri'
    and exists (select 1 from yoneticiler y where y.id = auth.uid())
  );

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-avukat-kisit.sql ========================
-- Doğrulanmamış avukat kısıtı:
-- Kimlik/baro kartı onaylanana kadar (dogrulanmis = false) avukat
--   * açık havuzdaki talepleri göremez ve üstlenemez,
--   * kendisine atanmış talepleri göremez/güncelleyemez,
--   * müvekkillerin gördüğü avukat listesinde yer almaz,
--   * müvekkil tarafından doğrudan randevu talebi alamaz.
-- Bu kurallar veritabanında uygulanır; arayüzü atlatmak işe yaramaz.

create or replace function dogrulanmis_avukat_mi(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from avukatlar a where a.id = uid and a.dogrulanmis = true);
$$;

-- Avukat listesi: yalnızca doğrulanmışlar (kendi kaydı ve yöneticiler hariç).
drop policy if exists "avukatlar_select_all" on avukatlar;
drop policy if exists "avukatlar_select_dogrulanmis" on avukatlar;
create policy "avukatlar_select_dogrulanmis" on avukatlar
  for select using (dogrulanmis = true or auth.uid() = id);

-- Avukata atanmış talepler
drop policy if exists "randevu_select_avukat" on randevu_talepleri;
create policy "randevu_select_avukat" on randevu_talepleri
  for select using (auth.uid() = avukat_id and dogrulanmis_avukat_mi(auth.uid()));

-- Açık havuz
drop policy if exists "randevu_select_acik_havuz" on randevu_talepleri;
create policy "randevu_select_acik_havuz" on randevu_talepleri
  for select using (
    tur = 'genel'
    and avukat_id is null
    and dogrulanmis_avukat_mi(auth.uid())
  );

-- Talep üstlenme / güncelleme
drop policy if exists "randevu_claim_avukat" on randevu_talepleri;
create policy "randevu_claim_avukat" on randevu_talepleri
  for update using (
    dogrulanmis_avukat_mi(auth.uid())
    and (
      auth.uid() = avukat_id
      or (avukat_id is null and tur = 'genel')
    )
  )
  with check (auth.uid() = avukat_id);

-- Müvekkil, doğrulanmamış bir avukata doğrudan talep gönderemez.
drop policy if exists "randevu_insert_muvekkil" on randevu_talepleri;
create policy "randevu_insert_muvekkil" on randevu_talepleri
  for insert with check (
    auth.uid() = muvekkil_id
    and (avukat_id is null or dogrulanmis_avukat_mi(avukat_id))
  );

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-odeme-guvenlik.sql ========================
-- Ödeme güvenliği:
--   * Müvekkil talebi yalnızca sunucu üzerinden (ödeme akışıyla) oluşturabilir;
--     tarayıcıdan doğrudan "ödendi" talep eklenemez.
--   * Avukat ödenmemiş talepleri göremez ve üstlenemez.
--   * Avukat, talepte yalnızca üstlenme/kabul/red yapabilir; ödeme tutarı,
--     süre, müvekkil vb. alanları değiştiremez (kazancı şişiremez).
-- Sunucu (service role) ve yöneticiler bu kısıttan muaftır.

-- 0) Aynı numaralı iki test avukatından yenisinin telefonunu boşalt (tekil kısıt için).
update avukatlar set telefon = null where id = '043bc413-26de-41eb-9686-9d583721de86';

-- 1) Müvekkil doğrudan talep ekleyemesin (sunucu service role ile ekler).
drop policy if exists "randevu_insert_muvekkil" on randevu_talepleri;

-- 2) Açık havuz ve üstlenme: yalnızca ödenmiş (veya muaf) talepler.
drop policy if exists "randevu_select_acik_havuz" on randevu_talepleri;
create policy "randevu_select_acik_havuz" on randevu_talepleri
  for select using (
    tur = 'genel'
    and avukat_id is null
    and odeme_durumu in ('odendi', 'muaf')
    and dogrulanmis_avukat_mi(auth.uid())
  );

drop policy if exists "randevu_claim_avukat" on randevu_talepleri;
create policy "randevu_claim_avukat" on randevu_talepleri
  for update using (
    dogrulanmis_avukat_mi(auth.uid())
    and (
      auth.uid() = avukat_id
      or (avukat_id is null and tur = 'genel' and odeme_durumu in ('odendi', 'muaf'))
    )
  )
  with check (auth.uid() = avukat_id);

-- 3) Avukat yalnızca durum/avukat_id değiştirebilir.
create or replace function randevu_korumali_alanlar()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Service role (auth.uid() boş) ve yöneticiler serbest.
  if auth.uid() is null or exists (select 1 from yoneticiler y where y.id = auth.uid()) then
    return new;
  end if;

  if (to_jsonb(new) - 'durum' - 'avukat_id' - 'updated_at')
     is distinct from (to_jsonb(old) - 'durum' - 'avukat_id' - 'updated_at') then
    raise exception 'Bu alanlar değiştirilemez.';
  end if;

  if new.avukat_id is distinct from old.avukat_id
     and not (old.avukat_id is null and new.avukat_id = auth.uid()) then
    raise exception 'Talep başka bir avukata atanamaz.';
  end if;

  if new.durum is distinct from old.durum
     and not (old.durum = 'bekliyor' and new.durum in ('kabul', 'red')) then
    raise exception 'Bu durum değişikliğine izin yok.';
  end if;

  return new;
end;
$$;

drop trigger if exists randevu_korumali_alanlar_trigger on randevu_talepleri;
create trigger randevu_korumali_alanlar_trigger
  before update on randevu_talepleri
  for each row execute function randevu_korumali_alanlar();

-- 4) İade edilen ödemeler yönetici panelinde ayrı görünsün.
alter table odemeler drop constraint if exists odemeler_durum_check;
alter table odemeler
  add constraint odemeler_durum_check
  check (durum in ('basladi', 'basarili', 'basarisiz', 'iade_edildi'));

-- 5) Bir telefon numarası yalnızca bir hesapta kullanılabilir.
-- (Aynı numaralı kayıtlar zaten varsa bu iki satır hata verir; önce mükerrerleri düzelt.)
create unique index if not exists muvekkiller_telefon_tekil on muvekkiller (telefon) where telefon is not null and telefon <> '';
create unique index if not exists avukatlar_telefon_tekil on avukatlar (telefon) where telefon is not null and telefon <> '';

-- 6) Ücretsiz deneme hakkı numaraya bağlıdır: hesap silinip aynı numarayla yeniden
-- açılsa bile tekrar verilmez. Yalnızca sunucu (service role) erişir.
create table if not exists deneme_kullanimlari (
  telefon text primary key,
  muvekkil_id uuid,
  created_at timestamptz not null default now()
);
alter table deneme_kullanimlari enable row level security;

NOTIFY pgrst, 'reload schema';

