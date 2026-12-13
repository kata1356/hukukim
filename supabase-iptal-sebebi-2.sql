-- İptal sebebi değerlerine "avukat_birakti" eklenir (avukat talebi havuza bıraktığında kod bu değeri yazar).
-- supabase-iptal-sebebi.sql'den SONRA, Supabase SQL Editor'de bir kez çalıştır. Mevcut veriyi değiştirmez.

alter table randevu_talepleri drop constraint if exists randevu_iptal_sebebi_check;
alter table randevu_talepleri add constraint randevu_iptal_sebebi_check
  check (iptal_sebebi is null or iptal_sebebi in ('sure_doldu', 'odeme_tamamlanmadi', 'avukat_reddetti', 'avukat_birakti', 'musteri_iptal', 'manuel'));

NOTIFY pgrst, 'reload schema';
