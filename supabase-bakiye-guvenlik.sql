-- Bakiye fonksiyonları yalnızca sunucudan (service_role) çağrılabilir.
-- Aksi halde herhangi bir kullanıcı tarayıcıdan bakiye_ekle çağırıp kendine para ekleyebilir.
-- Bu dosyayı Supabase SQL Editor'de BİR KEZ çalıştır (supabase-bakiye-sistemi.sql'den sonra).
revoke execute on function bakiye_ekle(uuid, numeric) from public, anon, authenticated;
revoke execute on function bakiye_dakika_dus(uuid, numeric) from public, anon, authenticated;
grant execute on function bakiye_ekle(uuid, numeric) to service_role;
grant execute on function bakiye_dakika_dus(uuid, numeric) to service_role;
