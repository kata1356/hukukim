-- HUKUKIM TEST ORTAMI KURULUM 4/5
-- Sirayla calistir. Hata alirsan hata metnini ve dosya adini bana yaz.


-- ======================== supabase-sayac.sql ========================


-- ======================== supabase-avukat-sozlesme.sql ========================
-- Avukat Hizmet Sözleşmesi onayı.
-- avukatlar.sozlesme_surumu / sozlesme_onay_zamani: avukatın onayladığı son sürüm.
-- avukat_sozlesme_onaylari: her onayın değiştirilemez kaydı (sürüm, zaman, IP, tarayıcı).
-- Onayı yalnızca sunucu (service role) yazar; avukat kendi satırında bu alanları değiştiremez.

alter table avukatlar add column if not exists sozlesme_surumu text;
alter table avukatlar add column if not exists sozlesme_onay_zamani timestamptz;

create table if not exists avukat_sozlesme_onaylari (
  id uuid primary key default gen_random_uuid(),
  avukat_id uuid not null,
  surum text not null,
  ip text,
  user_agent text,
  onay_zamani timestamptz not null default now()
);

create index if not exists avukat_sozlesme_onaylari_avukat_idx on avukat_sozlesme_onaylari (avukat_id, onay_zamani desc);
alter table avukat_sozlesme_onaylari enable row level security;

-- Avukat kendi satırını güncellerken sözleşme alanlarını değiştiremez.
create or replace function avukat_sozlesme_koru()
returns trigger as $$
begin
  if auth.uid() is not null and not exists (select 1 from yoneticiler y where y.id = auth.uid()) then
    new.sozlesme_surumu := old.sozlesme_surumu;
    new.sozlesme_onay_zamani := old.sozlesme_onay_zamani;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists avukat_sozlesme_koru_trigger on avukatlar;
create trigger avukat_sozlesme_koru_trigger
before update on avukatlar
for each row execute function avukat_sozlesme_koru();

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-hakedis.sql ========================
-- Haftalık hakediş takibi: avukata havalenin yapıldığı tarih.
-- Yönetici panelindeki "Avukat Ödemeleri" sayfası bu kolonu yazar
-- (yöneticiler için güncelleme politikası supabase-bakiye-sistemi.sql içinde zaten var).
alter table avukat_kazanclari add column if not exists odeme_tarihi timestamptz;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-ai-limit.sql ========================
-- (depodaki dosya bozuk/yarim: yalnizca 'commis' iceriyor, test paketinde atlandi)

-- ======================== supabase-cron-5dk.sql ========================


-- ======================== supabase-mesajlasma-gizlilik.sql ========================
-- 1) Gerçek mesajlaşma: talebe bağlı, yalnızca talebin müvekkili ve avukatı okuyup yazabilir.
create table if not exists gorusme_mesajlari (
  id uuid primary key default gen_random_uuid(),
  talep_id uuid not null references randevu_talepleri(id) on delete cascade,
  gonderen_id uuid not null,
  metin text not null check (length(trim(metin)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists gorusme_mesajlari_talep_idx on gorusme_mesajlari (talep_id, created_at);
alter table gorusme_mesajlari enable row level security;

drop policy if exists "mesaj_select_taraflar" on gorusme_mesajlari;
create policy "mesaj_select_taraflar" on gorusme_mesajlari
  for select using (
    exists (
      select 1 from randevu_talepleri t
      where t.id = talep_id
        and (t.muvekkil_id = auth.uid() or t.avukat_id = auth.uid())
    )
  );

drop policy if exists "mesaj_insert_taraflar" on gorusme_mesajlari;
create policy "mesaj_insert_taraflar" on gorusme_mesajlari
  for insert with check (
    gonderen_id = auth.uid()
    and exists (
      select 1 from randevu_talepleri t
      where t.id = talep_id
        and t.durum = 'kabul'
        and t.gorusme_sekli = 'mesaj'
        and (
          t.muvekkil_id = auth.uid()
          or (t.avukat_id = auth.uid() and dogrulanmis_avukat_mi(auth.uid()))
        )
    )
  );

drop policy if exists "mesaj_admin_select" on gorusme_mesajlari;
create policy "mesaj_admin_select" on gorusme_mesajlari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- Anlık (realtime) yayın
do $$
begin
  alter publication supabase_realtime add table gorusme_mesajlari;
exception when duplicate_object then null;
end $$;

-- 2) Müvekkil telefonu talep kaydına yazılmaz: avukat göremez, yönetici müvekkil profilinden okur.
update randevu_talepleri set muvekkil_telefon = null where muvekkil_telefon is not null;

create or replace function talep_telefon_temizle()
returns trigger as $$
begin
  new.muvekkil_telefon := null;
  return new;
end;
$$ language plpgsql;

drop trigger if exists talep_telefon_temizle_trigger on randevu_talepleri;
create trigger talep_telefon_temizle_trigger
before insert or update of muvekkil_telefon on randevu_talepleri
for each row execute function talep_telefon_temizle();

notify pgrst, 'reload schema';


-- ======================== supabase-destek-bildirim.sql ========================
-- Canlı destek + yönetici bildirimleri

-- 1) Destek mesajları: her kullanıcının (avukat/müvekkil) yönetimle tek bir konuşması vardır.
create table if not exists destek_mesajlari (
  id uuid primary key default gen_random_uuid(),
  kullanici_id uuid not null references auth.users(id) on delete cascade,
  gonderen text not null check (gonderen in ('kullanici', 'admin')),
  metin text not null check (length(trim(metin)) between 1 and 1500),
  okundu boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists destek_mesajlari_kullanici_idx on destek_mesajlari (kullanici_id, created_at);
alter table destek_mesajlari enable row level security;

-- Kullanıcı yalnızca kendi konuşmasını okur. Yazma sunucu API'sinden (service role) yapılır.
drop policy if exists "destek_select_sahip" on destek_mesajlari;
create policy "destek_select_sahip" on destek_mesajlari
  for select using (kullanici_id = auth.uid());

drop policy if exists "destek_admin_select" on destek_mesajlari;
create policy "destek_admin_select" on destek_mesajlari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

drop policy if exists "destek_admin_update" on destek_mesajlari;
create policy "destek_admin_update" on destek_mesajlari
  for update using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

do $$
begin
  alter publication supabase_realtime add table destek_mesajlari;
exception when duplicate_object then null;
end $$;

-- 2) Aynı olay için tekrar tekrar e-posta gitmesin diye kayıt. Yalnızca sunucu erişir.
create table if not exists admin_bildirim_log (
  id uuid primary key default gen_random_uuid(),
  tip text not null,
  kullanici_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists admin_bildirim_log_idx on admin_bildirim_log (tip, kullanici_id, created_at desc);
alter table admin_bildirim_log enable row level security;

-- 3) Yarım kalan kayıtlar için 10 dakikalık kontrol: mevcut cron işinin komutunu (gizli anahtar dahil)
--    kopyalayıp yalnızca adresini değiştirir; anahtarı elle yazmanız gerekmez.
do $$
declare
  eski_komut text;
begin
  select command into eski_komut from cron.job where command like '%bekleyen-talepleri-iptal-et%' limit 1;
  if eski_komut is not null then
    perform cron.unschedule(jobid) from cron.job where jobname = 'yarim-kayit-bildir';
    perform cron.schedule(
      'yarim-kayit-bildir',
      '*/10 * * * *',
      replace(eski_komut, 'bekleyen-talepleri-iptal-et', 'yarim-kayit-bildir')
    );
  else
    raise notice 'Mevcut cron işi bulunamadı; yarım kalan kayıt kontrolü zamanlanmadı.';
  end if;
end $$;

notify pgrst, 'reload schema';


-- ======================== supabase-destek-asistan.sql ========================
-- Destek asistanı: bot ve karşılama mesajı türleri + yanıtsız mesaj takibi (10 dakikada bir)

alter table destek_mesajlari drop constraint if exists destek_mesajlari_gonderen_check;
alter table destek_mesajlari add constraint destek_mesajlari_gonderen_check
  check (gonderen in ('kullanici', 'admin', 'asistan', 'sistem'));

do $$
declare
  eski_komut text;
begin
  select command into eski_komut from cron.job where command like '%bekleyen-talepleri-iptal-et%' limit 1;
  if eski_komut is not null then
    perform cron.unschedule(jobid) from cron.job where jobname = 'destek-takip';
    perform cron.schedule(
      'destek-takip',
      '*/10 * * * *',
      replace(eski_komut, 'bekleyen-talepleri-iptal-et', 'destek-takip')
    );
  else
    raise notice 'Mevcut cron işi bulunamadı; destek takibi zamanlanmadı.';
  end if;
end $$;

notify pgrst, 'reload schema';


-- ======================== supabase-eposta-kayit.sql ========================
-- Gönderilen e-postaların kaydı (yönetici panelinde görüntülenir). İçerik saklanmaz.
create table if not exists eposta_kayitlari (
  id uuid primary key default gen_random_uuid(),
  alici_email text not null,
  alici_id uuid,
  tur text not null default 'diger',
  konu text,
  durum text not null default 'gonderildi' check (durum in ('gonderildi', 'hata', 'atlandi')),
  resend_id text,
  teslim_durumu text,
  hata text,
  created_at timestamptz not null default now()
);

create index if not exists eposta_kayitlari_zaman_idx on eposta_kayitlari (created_at desc);
create index if not exists eposta_kayitlari_tur_idx on eposta_kayitlari (tur, alici_email, created_at desc);
alter table eposta_kayitlari enable row level security;

drop policy if exists "eposta_admin_select" on eposta_kayitlari;
create policy "eposta_admin_select" on eposta_kayitlari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

notify pgrst, 'reload schema';


-- ======================== supabase-iyzico.sql ========================

