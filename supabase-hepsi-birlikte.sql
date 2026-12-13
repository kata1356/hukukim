-- Talep huni takibi (isteğe bağlı): ödeme, ret ve tamamlanma zamanlarını otomatik kaydeder.
-- Supabase SQL Editor'de bir kez çalıştır. Ödeme koduna dokunmaz; zamanlar veritabanı tetikleyicisiyle yazılır.
-- Görüntülenme, kabul ve oluşturma zamanları zaten kayıtlıdır (gorusme_olaylari, kabul_zamani, created_at).
-- /admin/huni bu sütunlar olmadan da çalışır.

alter table randevu_talepleri add column if not exists odeme_zamani timestamptz;
alter table randevu_talepleri add column if not exists ret_zamani timestamptz;
alter table randevu_talepleri add column if not exists tamamlanma_zamani timestamptz;

create or replace function randevu_huni_zamanlari_yaz()
returns trigger as $$
begin
  if new.odeme_durumu in ('odendi', 'muaf') and (tg_op = 'INSERT' or old.odeme_durumu is distinct from new.odeme_durumu) and new.odeme_zamani is null then
    new.odeme_zamani := now();
  end if;
  if new.durum = 'red' and (tg_op = 'INSERT' or old.durum is distinct from new.durum) then
    new.ret_zamani := now();
  end if;
  if new.durum = 'tamamlandi' and (tg_op = 'INSERT' or old.durum is distinct from new.durum) then
    new.tamamlanma_zamani := now();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists zz_randevu_huni_zamanlari on randevu_talepleri;
create trigger zz_randevu_huni_zamanlari
  before insert or update on randevu_talepleri
  for each row execute function randevu_huni_zamanlari_yaz();

create index if not exists gorusme_olaylari_olay_idx on gorusme_olaylari (olay, created_at);


-- Talep kaynağı takibi: her talepte reklam etiketi (utm) ve Google reklam tıklaması var/yok bilgisi saklanır.
-- Supabase SQL Editor'de bir kez çalıştır. Kişisel veri içermez; gclid değeri saklanmaz, yalnızca var/yok bilgisi tutulur.
-- Çalıştırmazsan talepler yine oluşur, kaynak bilgisi yazılmaz.

alter table randevu_talepleri add column if not exists utm_source text;
alter table randevu_talepleri add column if not exists utm_medium text;
alter table randevu_talepleri add column if not exists utm_campaign text;
alter table randevu_talepleri add column if not exists gclid_var boolean not null default false;


-- Talep iptal sebebi: her iptalde nedeni kaydeder. Supabase SQL Editor'de bir kez çalıştır.
-- Değerler: sure_doldu, odeme_tamamlanmadi, avukat_reddetti, musteri_iptal, manuel.
-- Kod (cron, müvekkil iptali, yönetici iptali) bu sütunu kendisi doldurur; sütun yoksa iptal yine çalışır.

alter table randevu_talepleri add column if not exists iptal_sebebi text;
alter table randevu_talepleri add column if not exists iptal_notu text;

alter table randevu_talepleri drop constraint if exists randevu_iptal_sebebi_check;
alter table randevu_talepleri add constraint randevu_iptal_sebebi_check
  check (iptal_sebebi is null or iptal_sebebi in ('sure_doldu', 'odeme_tamamlanmadi', 'avukat_reddetti', 'musteri_iptal', 'manuel'));

-- Avukat talebi reddettiğinde (durum 'red') sebep otomatik yazılır; avukat bu sütunu doğrudan değiştiremez.
create or replace function randevu_red_sebebi_yaz()
returns trigger as $$
begin
  if new.durum = 'red' and old.durum is distinct from 'red' and new.iptal_sebebi is null then
    new.iptal_sebebi := 'avukat_reddetti';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists zz_randevu_red_sebebi on randevu_talepleri;
create trigger zz_randevu_red_sebebi
  before update on randevu_talepleri
  for each row execute function randevu_red_sebebi_yaz();

-- Veri temizliği: "kabul"de takılı kalan iki tutarsız kayıt iptal durumuna çekildi (13 Aralık 2026); sebebi burada yazılır.
update randevu_talepleri
   set iptal_sebebi = 'manuel', iptal_notu = 'tutarsız kayıt – manuel temizlik'
 where id in ('a3f7c129-c653-4355-b1ce-904fe051a2ee', '907fa15d-737b-4fb6-881a-6bfa42495844') and durum = 'iptal';

NOTIFY pgrst, 'reload schema';
