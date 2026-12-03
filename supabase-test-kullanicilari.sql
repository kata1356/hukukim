-- Beta test kullanıcıları: hukukim.com/test sayfasından gelen kayıtlar.
-- Yalnızca sunucu (service role) erişir. Supabase SQL Editor'de çalıştır.
create table if not exists test_kullanicilari (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  ad text,
  platform text not null check (platform in ('android', 'ios')),
  ip_ozeti text,
  eklendi boolean not null default false, -- Play Console test listesine eklendi mi
  created_at timestamptz not null default now()
);
create unique index if not exists test_kullanicilari_email_tekil on test_kullanicilari (lower(email));
create index if not exists test_kullanicilari_ip_idx on test_kullanicilari (ip_ozeti, created_at desc);
alter table test_kullanicilari enable row level security;

-- Play Console'a eklenecek Android adreslerini almak için:
--   select email from test_kullanicilari where platform = 'android' and not eklendi order by created_at;
-- Ekledikten sonra:
--   update test_kullanicilari set eklendi = true where platform = 'android' and not eklendi;

NOTIFY pgrst, 'reload schema';
