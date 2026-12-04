export const META_PIXEL_ID = "1778032769942830";

// Meta Pixel olayı gönderir. Pixel yüklenmediyse (çerez onayı yoksa) hiçbir şey yapmaz.
// Kişisel veri GÖNDERİLMEZ, yalnızca olay adı.
export function metaOlay(ad) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", ad);
  }
}
