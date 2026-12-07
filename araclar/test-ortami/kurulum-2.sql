-- HUKUKIM TEST ORTAMI KURULUM 2/5
-- Sirayla calistir. Hata alirsan hata metnini ve dosya adini bana yaz.


-- ======================== supabase-fotograf.sql ========================
-- Avukat profil fotoğrafı desteği

alter table avukatlar add column if not exists profil_fotografi_url text;

insert into storage.buckets (id, name, public)
values ('avukat-fotograflari', 'avukat-fotograflari', true)
on conflict (id) do nothing;

drop policy if exists "avukat_foto_herkese_acik" on storage.objects;
create policy "avukat_foto_herkese_acik" on storage.objects
  for select using (bucket_id = 'avukat-fotograflari');

drop policy if exists "avukat_foto_yukle" on storage.objects;
create policy "avukat_foto_yukle" on storage.objects
  for insert with check (
    bucket_id = 'avukat-fotograflari'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "avukat_foto_guncelle" on storage.objects;
create policy "avukat_foto_guncelle" on storage.objects
  for update using (
    bucket_id = 'avukat-fotograflari'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-odeme.sql ========================
-- PayTR ödeme kayıtları
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists odemeler (
  id uuid primary key default gen_random_uuid(),
  merchant_oid text not null unique,
  ad_soyad text,
  email text,
  tutar numeric not null,
  test_modu boolean not null default true,
  durum text not null default 'basladi' check (durum in ('basladi', 'basarili', 'basarisiz')),
  basarisiz_nedeni text,
  created_at timestamptz default now(),
  guncellendi_at timestamptz default now()
);

alter table odemeler enable row level security;

-- Yalnızca yöneticiler ödeme kayıtlarını görebilir. Yazma işlemleri
-- yalnızca sunucu tarafında (service_role ile /api/odeme rotaları
-- üzerinden) yapılır, bu yüzden insert/update politikası tanımlanmadı.
create policy "odemeler_admin_select_all" on odemeler
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-randevu-odeme.sql ========================
-- Randevu ödemesi desteği
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

alter table randevu_talepleri add column if not exists odeme_durumu text not null default 'gerekli' check (odeme_durumu in ('gerekli', 'odendi', 'muaf'));
alter table randevu_talepleri add column if not exists odeme_tutari numeric not null default 199;

alter table odemeler add column if not exists randevu_talep_id uuid references randevu_talepleri(id) on delete set null;

-- Müvekkil, kendi talebinin ödeme durumunu güncelleyebilsin diye ekstra bir
-- politikaya gerek yok: mevcut "randevu_update_avukat" politikası sadece
-- avukat_id eşleşen satırları kapsıyor. Ödeme durumunu yalnızca webhook
-- (service_role ile /api/odeme/bildirim) günceller, bu yüzden ayrı bir
-- update politikası eklemiyoruz.

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-taksimetre.sql ========================
-- Dakika bazlı (taksimetre) ücretlendirme desteği
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

-- Müvekkilin kayıtlı kartı (PayTR "utoken"), bir kere kaydedilince
-- sonraki tüm görüşmelerde tekrar kart girmesine gerek kalmaz.
alter table muvekkiller add column if not exists kart_token text;

-- Avukatın görüşme sonrası girdiği süre; ücret bundan hesaplanır.
alter table randevu_talepleri add column if not exists gorusme_suresi_dakika integer;

-- "tamamlandi": görüşme yapıldı, süre girildi (ödeme tahsil edilmiş ya da
-- edilmemiş olabilir, odeme_durumu alanına bakılır).
alter table randevu_talepleri drop constraint if exists randevu_talepleri_durum_check;
alter table randevu_talepleri add constraint randevu_talepleri_durum_check
  check (durum in ('bekliyor', 'kabul', 'red', 'tamamlandi'));

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-icerik.sql ========================
-- Admin panelinden yönetilebilen site içeriği: SSS ve Mevzuat
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists sss (
  id uuid primary key default gen_random_uuid(),
  soru text not null,
  cevap text not null,
  sira integer not null default 0,
  created_at timestamptz default now()
);

alter table sss enable row level security;

create policy "sss_select_all" on sss
  for select using (true);

create policy "sss_admin_all" on sss
  for all
  using (exists (select 1 from yoneticiler y where y.id = auth.uid()))
  with check (exists (select 1 from yoneticiler y where y.id = auth.uid()));

create table if not exists mevzuat (
  id uuid primary key default gen_random_uuid(),
  ad text not null,
  no text not null,
  kabul_tarihi text not null,
  url text not null,
  sira integer not null default 0,
  created_at timestamptz default now()
);

alter table mevzuat enable row level security;

create policy "mevzuat_select_all" on mevzuat
  for select using (true);

create policy "mevzuat_admin_all" on mevzuat
  for all
  using (exists (select 1 from yoneticiler y where y.id = auth.uid()))
  with check (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- Mevcut sabit içerikle doldur (site boş kalmasın diye).
-- Tablo zaten doluysa (bu SQL ikinci kez çalıştırılırsa) hiçbir şey
-- eklenmez, satırlar çoğalmaz.
insert into sss (soru, cevap, sira)
select v.soru, v.cevap, v.sira
from (values
  ($$Hukukim nasıl çalışır?$$, $$Müvekkil olarak kaydolur, ihtiyacın olan hukuk alanını seçip bir avukat arar ya da genel bir talep açarsın. Uygun avukatlar talebini görür, ilk yanıt veren avukat talebi üstlenir ve seninle iletişime geçer.$$, 1),
  ($$Avukatlar nasıl doğrulanıyor?$$, $$Her avukat kayıt olurken baro sicil numarasını girer. Ekibimiz bu numarayı kontrol ettikten sonra profil 'Baro Sicili Doğrulanmış' rozeti kazanır. Doğrulanmamış profiller bu rozeti taşımaz.$$, 2),
  ($$Görüşme ücretini nasıl öğrenebilirim?$$, $$Sitedeki ücret tarifesi bölümü genel bilgilendirme amaçlıdır. Kesin görüşme ücreti, avukatınla doğrudan görüşerek netleşir.$$, 3),
  ($$Görüşmeler güvenli mi?$$, $$Hesap bilgilerin ve randevu taleplerin KVKK kapsamında korunur, yalnızca ilgili avukat ve müvekkil talebin detaylarını görebilir.$$, 4),
  ($$Hangi hukuk alanlarında hizmet alabilirim?$$, $$Ceza, aile, iş, sigorta ve tazminat, gayrimenkul ve kira, ticaret, icra ve borçlar, bilişim, vergi, vatandaşlık ve göçmenlik dahil pek çok alanda kayıtlı avukat bulabilirsin.$$, 5),
  ($$Avukatla ne kadar sürede eşleşirim?$$, $$Bu, o an talebini görebilecek uygun ve müsait bir avukat olup olmamasına bağlıdır. Kesin bir süre garanti edemeyiz; acil taleplerde avukatlara öncelikli gösterim yapılır.$$, 6),
  ($$Görüşmem iptal olursa ne olur?$$, $$Avukat bir talebi reddederse durum panelinde 'Reddedildi' olarak görünür ve dilediğin an başka bir avukata talep gönderebilir ya da genel havuza yeni bir talep açabilirsin.$$, 7),
  ($$Ödeme ve iade süreci nasıl işler?$$, $$Görüşme sonrası avukatın girdiği süreye göre ücret hesaplanır ve kayıtlı kartından tahsil edilir. İptal/iade koşulları için ilgili sayfamıza bakabilirsin.$$, 8),
  ($$Hukukim bir hukuk bürosu mudur?$$, $$Hayır. Hukukim bir hukuk bürosu değildir ve doğrudan hukuki danışmanlık sunmaz. Platform, kullanıcılar ile bağımsız avukatlar arasında iletişim kurulmasını sağlar.$$, 9),
  ($$Avukat olarak nasıl başvurabilirim?$$, $$Ana sayfadaki 'Avukat mısınız?' linkinden kayıt olabilirsin. Kayıt sırasında baro sicil numaranı girmen istenir, ekibimiz bunu doğruladıktan sonra profilin doğrulanmış rozeti kazanır.$$, 10)
) as v(soru, cevap, sira)
where not exists (select 1 from sss);

insert into mevzuat (ad, no, kabul_tarihi, url, sira)
select v.ad, v.no, v.kabul_tarihi, v.url, v.sira
from (values
  ($$Türkiye Cumhuriyeti Anayasası$$, $$2709$$, $$7.11.1982$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2709&MevzuatTur=1&MevzuatTertip=5$$, 1),
  ($$Türk Ceza Kanunu$$, $$5237$$, $$26.9.2004$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5237&MevzuatTur=1&MevzuatTertip=5$$, 2),
  ($$Türk Medeni Kanunu$$, $$4721$$, $$22.11.2001$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4721&MevzuatTur=1&MevzuatTertip=5$$, 3),
  ($$Türk Borçlar Kanunu$$, $$6098$$, $$11.1.2011$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5$$, 4),
  ($$İş Kanunu$$, $$4857$$, $$22.5.2003$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857&MevzuatTur=1&MevzuatTertip=5$$, 5),
  ($$Tüketicinin Korunması Hakkında Kanun$$, $$6502$$, $$7.11.2013$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6502&MevzuatTur=1&MevzuatTertip=5$$, 6),
  ($$İcra ve İflas Kanunu$$, $$2004$$, $$9.6.1932$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2004&MevzuatTur=1&MevzuatTertip=3$$, 7),
  ($$Ceza Muhakemesi Kanunu$$, $$5271$$, $$4.12.2004$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5271&MevzuatTur=1&MevzuatTertip=5$$, 8),
  ($$Hukuk Muhakemeleri Kanunu$$, $$6100$$, $$12.1.2011$$, $$https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6100&MevzuatTur=1&MevzuatTertip=5$$, 9)
) as v(ad, no, kabul_tarihi, url, sira)
where not exists (select 1 from mevzuat);

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-degerlendirme.sql ========================
-- Avukat değerlendirme (yıldız + yorum) sistemi
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists degerlendirmeler (
  id uuid primary key default gen_random_uuid(),
  randevu_talep_id uuid references randevu_talepleri(id) on delete cascade not null unique,
  muvekkil_id uuid references muvekkiller(id) on delete cascade not null,
  avukat_id uuid references avukatlar(id) on delete cascade not null,
  puan integer not null check (puan between 1 and 5),
  yorum text,
  created_at timestamptz default now()
);

alter table degerlendirmeler enable row level security;

-- Herkes okuyabilir (avukat kartlarında ortalama puan gösterilecek).
create policy "degerlendirme_select_all" on degerlendirmeler
  for select using (true);

-- Müvekkil, yalnızca kendi tamamlanmış randevusu için ve yalnızca bir kere
-- değerlendirme ekleyebilir (randevu_talep_id sütunu unique olduğu için
-- ikinci bir ekleme denemesi zaten veritabanı seviyesinde reddedilir).
create policy "degerlendirme_insert_own" on degerlendirmeler
  for insert
  with check (
    muvekkil_id = auth.uid()
    and exists (
      select 1 from randevu_talepleri r
      where r.id = randevu_talep_id
        and r.muvekkil_id = auth.uid()
        and r.avukat_id = avukat_id
        and r.durum = 'tamamlandi'
    )
  );

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-musaitlik.sql ========================
-- Avukat müsaitlik takvimi (kapalı günler)
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists avukat_kapali_gunler (
  id uuid primary key default gen_random_uuid(),
  avukat_id uuid references avukatlar(id) on delete cascade not null,
  tarih date not null,
  created_at timestamptz default now(),
  unique (avukat_id, tarih)
);

alter table avukat_kapali_gunler enable row level security;

-- Herkes okuyabilir (müvekkil randevu talebi gönderirken avukatın
-- kapalı günlerini görüp o günü seçmesin diye).
create policy "kapali_gunler_select_all" on avukat_kapali_gunler
  for select using (true);

-- Avukat yalnızca kendi kapalı günlerini ekleyebilir/kaldırabilir.
create policy "kapali_gunler_insert_own" on avukat_kapali_gunler
  for insert with check (avukat_id = auth.uid());

create policy "kapali_gunler_delete_own" on avukat_kapali_gunler
  for delete using (avukat_id = auth.uid());

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-bildirim.sql ========================
-- Uygulama içi bildirim sistemi
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

create table if not exists bildirimler (
  id uuid primary key default gen_random_uuid(),
  kullanici_id uuid references auth.users(id) on delete cascade not null,
  baslik text not null,
  mesaj text,
  link text,
  okundu boolean not null default false,
  created_at timestamptz default now()
);

alter table bildirimler enable row level security;

-- Kullanıcı yalnızca kendi bildirimlerini okuyabilir ve
-- "okundu" durumunu güncelleyebilir. Ekleme işlemi yalnızca
-- aşağıdaki trigger üzerinden (security definer) yapılır.
create policy "bildirim_select_own" on bildirimler
  for select using (kullanici_id = auth.uid());

create policy "bildirim_update_own" on bildirimler
  for update using (kullanici_id = auth.uid());

-- Randevu talepleri üzerindeki değişikliklere göre otomatik bildirim
-- oluşturan fonksiyon.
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
      insert into bildirimler (kullanici_id, baslik, mesaj, link)
      values (new.muvekkil_id, 'Randevu talebin kabul edildi', new.konu, '/muvekkil/panel#taleplerim');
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

drop trigger if exists bildirim_randevu_talepleri on randevu_talepleri;
create trigger bildirim_randevu_talepleri
  after insert or update on randevu_talepleri
  for each row execute function randevu_bildirim_olustur();

-- Realtime: müvekkil/avukat panelindeki bildirim zili, yeni bildirim
-- eklendiğinde sayfayı yenilemeden anlık güncellensin diye bu tabloyu
-- realtime yayınına ekliyoruz (bu SQL ikinci kez çalıştırılırsa hata
-- vermesin diye önce zaten ekli mi diye kontrol ediyoruz).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'bildirimler'
  ) then
    alter publication supabase_realtime add table bildirimler;
  end if;
end $$;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-realtime-randevu.sql ========================
-- Randevu talepleri için gerçek zamanlı (realtime) güncelleme desteği
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

-- Avukat/müvekkil panelleri artık randevu_talepleri tablosundaki
-- değişiklikleri (yeni talep, kabul/red, tamamlandı) sayfa yenilenmeden
-- anlık olarak görebilsin diye bu tabloyu realtime yayınına ekliyoruz
-- (bu SQL ikinci kez çalıştırılırsa hata vermesin diye önce zaten ekli
-- mi diye kontrol ediyoruz).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'randevu_talepleri'
  ) then
    alter publication supabase_realtime add table randevu_talepleri;
  end if;
end $$;

NOTIFY pgrst, 'reload schema';


-- ======================== supabase-video-sure.sql ========================
-- Görüntülü görüşme için otomatik süre takibi
-- Bu dosyayı Supabase projendeki SQL Editor'e yapıştırıp çalıştır.

alter table randevu_talepleri add column if not exists video_baslangic_zamani timestamptz;

NOTIFY pgrst, 'reload schema';

