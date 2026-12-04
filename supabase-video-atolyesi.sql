-- Video Atölyesi: yönetim panelinden video yükleme, üretim aşamasını canlı izleme, üretilen videoyu indirme.
-- Supabase SQL Editor'de çalıştır. Yazma işlemleri sunucudan (service role) yapılır; yöneticiler yalnızca okur.

-- 1) Özel depolama alanı (herkese kapalı, imzalı bağlantıyla erişilir). 500 MB dosya sınırı.
-- Not: Supabase Free planında projenin genel dosya sınırı (genelde 50 MB) bundan önceliklidir.
insert into storage.buckets (id, name, public, file_size_limit)
values ('video-atolyesi', 'video-atolyesi', false, 524288000)
on conflict (id) do update set file_size_limit = excluded.file_size_limit;

-- 2) İşler
create table if not exists video_isleri (
  id uuid primary key default gen_random_uuid(),
  baslik text not null check (length(trim(baslik)) between 1 and 120),
  notlar text,
  durum text not null default 'yukleniyor'
    check (durum in ('yukleniyor', 'yuklendi', 'inceleniyor', 'senaryo', 'uretiliyor', 'hazir', 'hata')),
  yuzde integer not null default 0 check (yuzde between 0 and 100),
  mesaj text,
  girdiler jsonb not null default '[]'::jsonb,  -- yüklenen referans videolar: [{yol, ad, boyut}]
  ciktilar jsonb not null default '[]'::jsonb,  -- üretilen videolar: [{yol, ad, boyut}]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) Aşama geçmişi (canlı zaman çizelgesi)
create table if not exists video_is_olaylari (
  id uuid primary key default gen_random_uuid(),
  is_id uuid not null references video_isleri(id) on delete cascade,
  durum text not null,
  yuzde integer,
  mesaj text,
  created_at timestamptz not null default now()
);
create index if not exists video_is_olaylari_is_idx on video_is_olaylari (is_id, created_at);

alter table video_isleri enable row level security;
alter table video_is_olaylari enable row level security;

drop policy if exists "video_isleri_yonetici_okur" on video_isleri;
create policy "video_isleri_yonetici_okur" on video_isleri
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

drop policy if exists "video_olaylari_yonetici_okur" on video_is_olaylari;
create policy "video_olaylari_yonetici_okur" on video_is_olaylari
  for select using (exists (select 1 from yoneticiler y where y.id = auth.uid()));

-- updated_at otomatik güncellensin
create or replace function video_isleri_guncelle() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists video_isleri_guncelle_trg on video_isleri;
create trigger video_isleri_guncelle_trg before update on video_isleri
  for each row execute function video_isleri_guncelle();

-- 4) Canlı izleme (realtime)
do $$ begin alter publication supabase_realtime add table video_isleri; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table video_is_olaylari; exception when duplicate_object then null; end $$;

NOTIFY pgrst, 'reload schema';
