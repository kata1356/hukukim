-- HUKUKIM TEST ORTAMI KURULUM 1/5
-- Sirayla calistir. Hata alirsan hata metnini ve dosya adini bana yaz.

-- Gerekli eklentiler (hata verirse: Dashboard > Database > Extensions bolumunden pg_cron'u ac, sonra tekrar calistir)
create extension if not exists pgcrypto;
create extension if not exists pg_cron;


-- ======================== supabase-schema.sql ========================
-- HUKUKIM veritabanı şeması
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

-- Avukatlar tablosu
create table if not exists avukatlar (
  id uuid references auth.users(id) on delete cascade primary key,
  ad_soyad text not null,
  email text not null,
  telefon text,
  baro_sicil_no text,
  sehir text,
  uzmanlik_alanlari text[] default '{}',
  biyografi text,
  kvkk_onay boolean not null default false,
  created_at timestamptz default now()
);

-- Müvekkiller tablosu
create table if not exists muvekkiller (
  id uuid references auth.users(id) on delete cascade primary key,
  ad_soyad text not null,
  email text not null,
  telefon text,
  sehir text,
  kvkk_onay boolean not null default false,
  created_at timestamptz default now()
);

-- Randevu talepleri tablosu
-- muvekkil_ad_soyad ve muvekkil_telefon, avukat panelinde müvekkiller
-- tablosuna erişmeden talebi görebilsin diye talep anında kopyalanır.
create table if not exists randevu_talepleri (
  id uuid primary key default gen_random_uuid(),
  muvekkil_id uuid references muvekkiller(id) on delete cascade not null,
  avukat_id uuid references avukatlar(id) on delete cascade not null,
  muvekkil_ad_soyad text not null,
  muvekkil_telefon text,
  konu text not null,
  aciklama text,
  gorusme_sekli text not null check (gorusme_sekli in ('goruntulu','yuz_yuze','mesaj')),
  tarih date not null,
  durum text not null default 'bekliyor' check (durum in ('bekliyor','kabul','red')),
  created_at timestamptz default now()
);

-- Row Level Security
alter table avukatlar enable row level security;
alter table muvekkiller enable row level security;
alter table randevu_talepleri enable row level security;

-- Avukatlar: herkes arama/listeleme için okuyabilir
create policy "avukatlar_select_all" on avukatlar
  for select using (true);

create policy "avukatlar_insert_own" on avukatlar
  for insert with check (auth.uid() = id);

create policy "avukatlar_update_own" on avukatlar
  for update using (auth.uid() = id);

-- Müvekkiller: yalnızca kendi kaydını okur/yazar
create policy "muvekkiller_select_own" on muvekkiller
  for select using (auth.uid() = id);

create policy "muvekkiller_insert_own" on muvekkiller
  for insert with check (auth.uid() = id);

create policy "muvekkiller_update_own" on muvekkiller
  for update using (auth.uid() = id);

-- Randevu talepleri: müvekkil kendi taleplerini, avukat kendine gelenleri görür
create policy "randevu_select_muvekkil" on randevu_talepleri
  for select using (auth.uid() = muvekkil_id);

create policy "randevu_select_avukat" on randevu_talepleri
  for select using (auth.uid() = avukat_id);

create policy "randevu_insert_muvekkil" on randevu_talepleri
  for insert with check (auth.uid() = muvekkil_id);

create policy "randevu_update_avukat" on randevu_talepleri
  for update using (auth.uid() = avukat_id);


-- ======================== supabase-genel-talep.sql ========================
-- Genel talep (açık havuz) desteği için şema güncellemesi

alter table randevu_talepleri alter column avukat_id drop not null;

alter table randevu_talepleri add column if not exists tur text not null default 'direkt';
alter table randevu_talepleri add column if not exists hedef_sehir text;
alter table randevu_talepleri add column if not exists hedef_uzmanlik_alani text;

alter table randevu_talepleri
  add constraint randevu_tur_check check (tur in ('direkt', 'genel'));

alter table randevu_talepleri
  add constraint randevu_tur_avukat_check check (
    (tur = 'direkt' and avukat_id is not null)
    or
    (tur = 'genel' and hedef_sehir is not null and hedef_uzmanlik_alani is not null)
  );

drop policy if exists "randevu_update_avukat" on randevu_talepleri;

create policy "randevu_select_acik_havuz" on randevu_talepleri
  for select using (
    tur = 'genel'
    and avukat_id is null
    and exists (select 1 from avukatlar a where a.id = auth.uid())
  );

create policy "randevu_claim_avukat" on randevu_talepleri
  for update using (
    auth.uid() = avukat_id
    or (
      avukat_id is null
      and tur = 'genel'
      and exists (select 1 from avukatlar a where a.id = auth.uid())
    )
  )
  with check (auth.uid() = avukat_id);

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-acil-talep.sql ========================
-- Acil avukat talebi desteği

alter table randevu_talepleri add column if not exists acil boolean not null default false;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-admin.sql ========================
-- Yönetici (admin) paneli desteği
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists yoneticiler (
  id uuid references auth.users(id) on delete cascade primary key,
  ad_soyad text not null,
  email text not null,
  created_at timestamptz default now()
);

alter table yoneticiler enable row level security;

-- Bir kullanıcı yalnızca kendi yönetici kaydını görebilir
-- (admin paneli girişinde "bu hesap yönetici mi?" kontrolü için gerekli).
create policy "yoneticiler_select_own" on yoneticiler
  for select using (auth.uid() = id);

-- Avukatlar: yöneticiler tüm kayıtları görebilir, güncelleyebilir
-- (baro doğrulama vb.) ve kaldırabilir.
create policy "avukatlar_admin_select_all" on avukatlar
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "avukatlar_admin_update_all" on avukatlar
  for update using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "avukatlar_admin_delete_all" on avukatlar
  for delete using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- Müvekkiller: yöneticiler tüm kayıtları görebilir ve kaldırabilir.
create policy "muvekkiller_admin_select_all" on muvekkiller
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "muvekkiller_admin_delete_all" on muvekkiller
  for delete using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- Randevu talepleri: yöneticiler tüm talepleri görebilir, durumunu
-- güncelleyebilir ve kaldırabilir.
create policy "randevu_admin_select_all" on randevu_talepleri
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "randevu_admin_update_all" on randevu_talepleri
  for update using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create policy "randevu_admin_delete_all" on randevu_talepleri
  for delete using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

NOTIFY pgrst, 'reload schema';

-- ─────────────────────────────────────────────────────────────
-- İLK YÖNETİCİYİ EKLEME
-- Bu dosyayı çalıştırdıktan sonra:
-- 1) Authentication > Users bölümünden kendi hesabını bul (yoksa oluştur)
--    ve UUID'sini kopyala. (Zaten avukat/müvekkil olarak kayıtlıysan
--    aynı hesabı admin de yapabilirsin, yeni hesap açmana gerek yok.)
-- 2) Aşağıdaki sorguyu kendi bilgilerinle doldurup ayrıca çalıştır:
--
-- insert into yoneticiler (id, ad_soyad, email)
-- values ('BURAYA-UUID-YAPISTIR', 'Ad Soyad', 'eposta@ornek.com');
-- ─────────────────────────────────────────────────────────────


-- ======================== supabase-admin-v2.sql ========================
-- Denetim kaydı (audit log) + otomatik loglama
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.
-- (supabase-admin.sql'in üzerine ekleme yapar, onu değiştirmez.)

create table if not exists denetim_kayitlari (
  id uuid primary key default gen_random_uuid(),
  yonetici_id uuid,
  yonetici_adi text not null,
  islem text not null check (islem in ('ekle', 'guncelle', 'sil')),
  hedef_tablo text not null,
  hedef_id uuid,
  onceki_veri jsonb,
  yeni_veri jsonb,
  created_at timestamptz default now()
);

alter table denetim_kayitlari enable row level security;

-- Sadece yöneticiler denetim kayıtlarını görebilir. Kayıtlar yalnızca
-- trigger üzerinden (security definer) eklenir; update/delete politikası
-- kasıtlı olarak yok, yani kayıtlar hiçbir zaman değiştirilemez/silinemez.
create policy "denetim_admin_select_all" on denetim_kayitlari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- Genel amaçlı denetim fonksiyonu: bir yönetici avukatlar, muvekkiller,
-- randevu_talepleri veya yoneticiler tablosunda değişiklik yaptığında
-- otomatik olarak denetim_kayitlari'na satır ekler. Yönetici olmayan
-- kullanıcıların kendi işlemleri (ör. profil fotoğrafı güncelleme,
-- kayıt olma) loglanmaz.
create or replace function admin_denetim_kaydet()
returns trigger as $$
declare
  admin_id uuid := auth.uid();
  admin_adi text;
begin
  if admin_id is null or not exists (select 1 from yoneticiler y where y.id = admin_id) then
    if TG_OP = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  select ad_soyad into admin_adi from yoneticiler where id = admin_id;

  if TG_OP = 'DELETE' then
    insert into denetim_kayitlari (yonetici_id, yonetici_adi, islem, hedef_tablo, hedef_id, onceki_veri)
    values (admin_id, coalesce(admin_adi, 'Bilinmiyor'), 'sil', TG_TABLE_NAME, old.id, to_jsonb(old));
    return old;
  elsif TG_OP = 'UPDATE' then
    insert into denetim_kayitlari (yonetici_id, yonetici_adi, islem, hedef_tablo, hedef_id, onceki_veri, yeni_veri)
    values (admin_id, coalesce(admin_adi, 'Bilinmiyor'), 'guncelle', TG_TABLE_NAME, new.id, to_jsonb(old), to_jsonb(new));
    return new;
  elsif TG_OP = 'INSERT' then
    insert into denetim_kayitlari (yonetici_id, yonetici_adi, islem, hedef_tablo, hedef_id, yeni_veri)
    values (admin_id, coalesce(admin_adi, 'Bilinmiyor'), 'ekle', TG_TABLE_NAME, new.id, to_jsonb(new));
    return new;
  end if;

  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists denetim_avukatlar on avukatlar;
create trigger denetim_avukatlar
  after update or delete on avukatlar
  for each row execute function admin_denetim_kaydet();

drop trigger if exists denetim_muvekkiller on muvekkiller;
create trigger denetim_muvekkiller
  after update or delete on muvekkiller
  for each row execute function admin_denetim_kaydet();

drop trigger if exists denetim_randevu_talepleri on randevu_talepleri;
create trigger denetim_randevu_talepleri
  after update or delete on randevu_talepleri
  for each row execute function admin_denetim_kaydet();

drop trigger if exists denetim_yoneticiler on yoneticiler;
create trigger denetim_yoneticiler
  after insert or delete on yoneticiler
  for each row execute function admin_denetim_kaydet();

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-dogrulama.sql ========================
-- Avukat doğrulama (manuel onay) desteği

alter table avukatlar add column if not exists dogrulanmis boolean not null default false;

-- Avukatların kendi "dogrulanmis" alanını değiştirmesini engeller.
-- Sadece Supabase panelinden (SQL Editor / Table Editor, service_role bağlamı) yapılan
-- güncellemeler etkili olur; auth.uid() dolu olan (kullanıcı oturumu üzerinden gelen)
-- güncellemelerde bu alan olduğu gibi korunur.
create or replace function avukat_dogrulanmis_koru()
returns trigger as $$
begin
  if auth.uid() = old.id then
    new.dogrulanmis := old.dogrulanmis;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists avukat_dogrulanmis_koru_trigger on avukatlar;

create trigger avukat_dogrulanmis_koru_trigger
before update on avukatlar
for each row execute function avukat_dogrulanmis_koru();

NOTIFY pgrst, 'reload schema';

