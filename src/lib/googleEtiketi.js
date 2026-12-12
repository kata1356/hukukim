export const GOOGLE_ADS_ID = "AW-18631114417";

// Google Ads'te "Kayıt" dönüşümü oluşturulunca etiketi (AW-.../ETIKET kısmındaki ETIKET) buraya yaz.
// Boşken yalnızca "sign_up" olayı gönderilir.
export const GOOGLE_KAYIT_DONUSUM_ETIKETI = "DjJ3CKqL98odELH9gLRF";

// Google etiketi yüklüyse olay gönderir. Çerez onayı yoksa hiçbir şey yapmaz. Kişisel veri GÖNDERİLMEZ.
export function googleOlay(ad) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", ad);
}

export function googleKayitDonusumu() {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "sign_up");
  if (GOOGLE_KAYIT_DONUSUM_ETIKETI) {
    window.gtag("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${GOOGLE_KAYIT_DONUSUM_ETIKETI}` });
  }
}
