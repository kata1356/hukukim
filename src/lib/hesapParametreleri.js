// Hesaplama araçlarının kullandığı oran ve tavanlar. Her değer dönemlik değişir: gecerliBitis geçince araç uyarı gösterir.
// Kaynaklar araç sayfalarında ve burada yazılıdır; değiştirirken kaynağı ve tarihi de güncelle.
export const HESAP_PARAMETRELERI = {
  // Kıdem tazminatı tavanı: 73.729,87 TL (bazı haberlerdeki ",84" yazım hatasıdır).
  // Kaynak: TÜRMOB 09.07.2026/98-1 bülteni ve PwC Vergi Bülteni 2026/43.
  kidemTavani: { deger: 73729.87, gecerliBaslangic: "2026-07-01", gecerliBitis: "2026-12-31", kaynak: "TÜRMOB 09.07.2026/98-1 bülteni ve PwC Vergi Bülteni 2026/43" },
  // Çalışma ve Sosyal Güvenlik Bakanlığı, 2026 yılı brüt asgari ücret.
  asgariUcretBrut: { deger: 33030, gecerliBaslangic: "2026-01-01", gecerliBitis: "2026-12-31", kaynak: "Çalışma ve Sosyal Güvenlik Bakanlığı, 2026 asgari ücret" },
  // 488 sayılı Damga Vergisi Kanunu (ücret ve tazminat ödemelerinde binde 7,59).
  damgaVergisiOrani: 0.00759,
  // 4447 sayılı Kanun: işsizlik ödeneği günlük kazancın %40'ı, aylık tutar brüt asgari ücretin %80'ini geçemez.
  issizlikOran: 0.4,
  issizlikTavanOrani: 0.8,
};

// Kira artışı: TÜFE'nin 12 AYLIK ORTALAMALARA GÖRE değişimi (%), TBK m.344. Anahtar: kira yenileme ayı (YYYY-AA).
// Değer, TÜİK'in bir önceki ay için açıkladığı orandır. Örn. "2026-12" = TÜİK Kasım 2026 bülteni (3 Aralık 2026).
// YAPILACAK: Ocak 2027 oranı TÜİK tarafından 5 Ocak 2027 civarı açıklanacak; "2027-01" satırı o zaman eklenmeli.
// Her ay TÜİK enflasyon açıklamasıyla (ayın 3'ü civarı, bazen 5'i) yeni ay eklenir. Tabloda olmayan ayda araç elle giriş ister.
export const KIRA_TUFE_12_AY_ORTALAMA = {
  "2026-11": 31.23,
  "2026-12": 31.13,
};

export function gecerlilikBitti(parametre, simdi = new Date()) {
  return simdi > new Date(`${parametre.gecerliBitis}T23:59:59`);
}
