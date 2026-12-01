-- Üstlenilen talebin avukat tarafından bırakılması / 30 dk içinde başlatılmaması
-- durumunda talebin havuza dönmesi için gerekli alanlar. Supabase SQL Editor'de çalıştır.
-- ÖNEMLİ: Kodu canlıya (Vercel) çıkarmadan ÖNCE bu SQL çalıştırılmalı.

alter table randevu_talepleri add column if not exists kabul_zamani timestamptz;
alter table randevu_talepleri add column if not exists havuza_donus_zamani timestamptz;

-- Mevcut kabul edilmiş talepler için kabul zamanı bilinmiyor; şimdiyi yazarak
-- eski taleplerin bir anda toplu havuza dönmesini önlemek yerine, 30 dk sonra
-- dönmelerini kabul ediyoruz (bilinçli: takılı kalan eski talepleri de toparlar).
update randevu_talepleri set kabul_zamani = now() where durum = 'kabul' and kabul_zamani is null;

-- durum 'kabul'e geçtiği anda kabul_zamani otomatik yazılır.
-- İsim "zz_" ile başlıyor: randevu_korumali_alanlar_trigger'dan SONRA çalışmalı
-- (aksi halde avukatın kendi güncellemesi "bu alanlar değiştirilemez" hatası alır).
create or replace function randevu_kabul_zamani_yaz()
returns trigger
language plpgsql
as $$
begin
  if new.durum = 'kabul' and (old.durum is distinct from 'kabul') then
    new.kabul_zamani := now();
  end if;
  return new;
end;
$$;

drop trigger if exists zz_randevu_kabul_zamani on randevu_talepleri;
create trigger zz_randevu_kabul_zamani
  before update on randevu_talepleri
  for each row execute function randevu_kabul_zamani_yaz();

-- Bırakma kayıtları (avukat bazlı sayaç ve denetim). Yalnızca sunucu (service role) erişir.
create table if not exists talep_birakmalari (
  id uuid primary key default gen_random_uuid(),
  talep_id uuid not null references randevu_talepleri(id) on delete cascade,
  avukat_id uuid not null references avukatlar(id) on delete cascade,
  neden text not null check (neden in ('avukat_biraktim', 'zaman_asimi')),
  created_at timestamptz not null default now()
);
create index if not exists talep_birakmalari_avukat_idx on talep_birakmalari (avukat_id, created_at desc);
alter table talep_birakmalari enable row level security;

NOTIFY pgrst, 'reload schema';
