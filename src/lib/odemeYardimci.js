export const AVUKAT_KOMISYON_ORANI = 0.6;

// tutar: müvekkilden tahsil edilen (kampanyalı) fiyat. listeTutar: üstü çizili gösterilen normal fiyat.
export const GORUSME_PAKETLERI = [
  { dakika: 5, tutar: 149, listeTutar: 200 },
  { dakika: 15, tutar: 399, listeTutar: 499 },
  { dakika: 20, tutar: 499, listeTutar: 600 },
];

export function avukatPayiHesapla(tutar) {
  return Math.round(Number(tutar || 0) * AVUKAT_KOMISYON_ORANI);
}

// Her müvekkile (telefon numarası başına bir kez) tanınan ücretsiz deneme süresi.
export const DENEME_DAKIKA = 5;

// "Kendi süreni seç" seçeneği: hazır paketlerin dışındaki dakikalar bu oranla
// ücretlendirilir (en küçük paketle aynı oran, hazır paketler hep daha ucuz kalır).
export const OZEL_DAKIKA_UCRETI = 40;
export const OZEL_DAKIKA_EN_AZ = 5;
export const OZEL_DAKIKA_EN_FAZLA = 60;

export function paketHesapla(dakika) {
  const sayi = Number(dakika);
  const hazirPaket = GORUSME_PAKETLERI.find((p) => p.dakika === sayi);
  if (hazirPaket) return hazirPaket;
  if (!Number.isInteger(sayi) || sayi < OZEL_DAKIKA_EN_AZ || sayi > OZEL_DAKIKA_EN_FAZLA) return null;
  return { dakika: sayi, tutar: sayi * OZEL_DAKIKA_UCRETI };
}

// Bakiyeye tek seferde yüklenebilecek tutar aralığı (TL, tam sayı).
export const BAKIYE_EN_AZ = 100;
export const BAKIYE_EN_COK = 5000;
export const BAKIYE_HAZIR_TUTARLAR = [200, 500, 1000];
