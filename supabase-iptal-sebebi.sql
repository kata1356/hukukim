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
