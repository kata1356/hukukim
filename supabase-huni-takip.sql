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

NOTIFY pgrst, 'reload schema';
