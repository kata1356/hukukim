export const GOOGLE_ADS_ID = "AW-18631114417";

// Google Ads'te "Kayıt" dönüşümü oluşturulunca etiketi (AW-.../ETIKET kısmındaki ETIKET) buraya yaz.
// Boşken yalnızca "sign_up" olayı gönderilir.
export const GOOGLE_KAYIT_DONUSUM_ETIKETI = "DjJ3CKqL98odELH9gLRF";

// Google Ads'te "Görüşme talebi" dönüşümü oluşturulunca etiketi (AW-.../ETIKET kısmındaki ETIKET) buraya yaz.
// Boşken yalnızca "generate_lead" olayı gönderilir.
export const GOOGLE_TALEP_DONUSUM_ETIKETI = "IxiXCNKCgssdELH9gLRF";

// Google Ads'te "Ödeme tamamlandı" dönüşümü oluşturulunca etiketi buraya yaz. Boşken yalnızca "purchase" olayı gönderilir.
export const GOOGLE_ODEME_DONUSUM_ETIKETI = "sRCNCNWCgssdELH9gLRF";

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

// Müvekkil görüşme talebini başarıyla kaydettiğinde çağrılır. Yalnızca olay adı ve send_to gönderilir;
// ad, telefon, e-posta, talep metni veya avukat bilgisi GÖNDERİLMEZ. Çerez onayı yoksa hiçbir şey olmaz.
export function googleTalepDonusumu() {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "generate_lead");
  if (GOOGLE_TALEP_DONUSUM_ETIKETI) {
    window.gtag("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${GOOGLE_TALEP_DONUSUM_ETIKETI}` });
  }
}

// Ödeme başarıyla tamamlanıp müvekkil panele döndüğünde çağrılır. Yalnızca olay adı ve send_to gönderilir;
// tutar, talep numarası ve kişisel veri GÖNDERİLMEZ. Etiket henüz yüklenmediyse kısa süre bekler; onay yoksa hiçbir şey olmaz.
export function googleOdemeDonusumu() {
  if (typeof window === "undefined") return;
  let deneme = 0;
  function gonder() {
    if (typeof window.gtag === "function") {
      window.gtag("event", "purchase");
      if (GOOGLE_ODEME_DONUSUM_ETIKETI) {
        window.gtag("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ODEME_DONUSUM_ETIKETI}` });
      }
    } else if (deneme++ < 20) {
      setTimeout(gonder, 250);
    }
  }
  gonder();
}
