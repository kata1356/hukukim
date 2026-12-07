# Hukukim test ortamı (Aşama 2)

Canlı veriyi kirletmeden, sahte hesaplarla giriş gerektiren akışları denemek için ayrı bir Supabase projesi kullanılır.
Test sunucusu bilgisayarında (`localhost:3100`) çalışır, e-posta/SMS/ödeme servisleri KAPALIDIR.

## 1. Test projesini aç (yaklaşık 5 dk)
1. supabase.com > **New project** > ad: `hukukim-test`, ücretsiz plan, bir bölge seç, güçlü bir veritabanı şifresi belirle.
2. Proje hazır olunca **Authentication > Providers > Email** bölümünde **"Confirm email"** seçeneğini **KAPAT** (testlerde e-posta onayı beklenmesin).
3. **Project Settings > API** sayfasından şu 3 değeri kopyala: Project URL, `anon` anahtarı, `service_role` anahtarı.

## 2. Veritabanını kur (yaklaşık 10 dk)
Supabase **SQL Editor**'de `kurulum-1.sql`, `kurulum-2.sql`, … `kurulum-5.sql` dosyalarını SIRAYLA çalıştır
(her birinin içeriğini yapıştırıp Run). Hata alırsan hata metnini ve hangi dosya olduğunu yaz.

## 3. Anahtarları yerleştir
`env.test.ornek` dosyasını projenin ana klasörüne `.env.test` adıyla kopyala, 3 değeri yapıştır.

## 4. Test sunucusunu başlat
```
node araclar/test-ortami/baslat.mjs
```
Betik, `.env.test` canlı veritabanını gösteriyorsa kendini durdurur.
