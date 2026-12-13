-- Talep kaynağı takibi: her talepte reklam etiketi (utm) ve Google reklam tıklaması var/yok bilgisi saklanır.
-- Supabase SQL Editor'de bir kez çalıştır. Kişisel veri içermez; gclid değeri saklanmaz, yalnızca var/yok bilgisi tutulur.
-- Çalıştırmazsan talepler yine oluşur, kaynak bilgisi yazılmaz.

alter table randevu_talepleri add column if not exists utm_source text;
alter table randevu_talepleri add column if not exists utm_medium text;
alter table randevu_talepleri add column if not exists utm_campaign text;
alter table randevu_talepleri add column if not exists gclid_var boolean not null default false;

NOTIFY pgrst, 'reload schema';
