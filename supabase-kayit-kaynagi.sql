-- Avukat kaydının hangi kanaldan geldiğini izlemek için sütunlar.
-- Hepsi isteğe bağlıdır; mevcut kayıtlar ve kayıt akışı bozulmaz.
alter table avukatlar add column if not exists kaynak text;        -- kullanıcının seçtiği ("Bizi nereden duydun?")
alter table avukatlar add column if not exists utm_source text;    -- reklam etiketi (örn. facebook)
alter table avukatlar add column if not exists utm_medium text;
alter table avukatlar add column if not exists utm_campaign text;
alter table avukatlar add column if not exists utm_content text;

NOTIFY pgrst, 'reload schema';

-- Müvekkil kayıtları için de aynı kaynak sütunları (müvekkil reklamı ölçümü).
alter table muvekkiller add column if not exists kaynak text;
alter table muvekkiller add column if not exists utm_source text;
alter table muvekkiller add column if not exists utm_medium text;
alter table muvekkiller add column if not exists utm_campaign text;
alter table muvekkiller add column if not exists utm_content text;

NOTIFY pgrst, 'reload schema';
