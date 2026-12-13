import "server-only";

// E-posta doğrulaması (SMS kapalıyken talep öncesi): 6 haneli kod, 10 dakika geçerli, 5 yanlış denemede kilitlenir.
// Kodlar telefon_kodlari tablosunda saklanır; "telefon" sütununa "eposta:<adres>" yazılır (yeni tablo gerekmez).
export const EPOSTA_KOD_GECERLILIK_DAKIKA = 10;
export const EPOSTA_KOD_DENEME_LIMIT = 5;
export const EPOSTA_KOD_BEKLEME_SANIYE = 60;
export const EPOSTA_KOD_SAATLIK_LIMIT = 5;
export const EPOSTA_ONEKI = "eposta:";

// Kullanıcının e-postası doğrulanmış sayılır: kodla doğrulamış (app_metadata) ya da Google/Apple ile giriş yapmış.
export function epostaDogrulandiMi(kullanici) {
  const meta = kullanici?.app_metadata ?? {};
  return meta.eposta_dogrulandi === true || (meta.provider && meta.provider !== "email");
}
