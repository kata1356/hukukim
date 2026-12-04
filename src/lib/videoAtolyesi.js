export const VIDEO_BUCKET = "video-atolyesi";
export const DOSYA_UST_SINIR = 500 * 1024 * 1024; // 500 MB
export const EN_FAZLA_DOSYA = 10;

// Sıra, panelde ilerleme çubuğu için kullanılır.
export const DURUMLAR = {
  yukleniyor: { etiket: "Yükleniyor", sinif: "text-amber-400", sira: 0 },
  yuklendi: { etiket: "Sırada (incelenmeyi bekliyor)", sinif: "text-sky-400", sira: 1 },
  inceleniyor: { etiket: "Videolar inceleniyor", sinif: "text-vurgu", sira: 2 },
  senaryo: { etiket: "Senaryo yazılıyor", sinif: "text-vurgu", sira: 3 },
  uretiliyor: { etiket: "Video üretiliyor", sinif: "text-vurgu", sira: 4 },
  hazir: { etiket: "Hazır", sinif: "text-green-400", sira: 5 },
  hata: { etiket: "Hata", sinif: "text-red-400", sira: -1 },
};

export function guvenliAd(ad) {
  return String(ad ?? "dosya")
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "_")
    .replace(/_+/g, "_")
    .slice(-80);
}

export function boyutYaz(bayt) {
  if (!bayt) return "";
  return bayt > 1024 * 1024 ? `${(bayt / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bayt / 1024)} KB`;
}
