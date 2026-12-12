// Hesaplama araçlarının kullandığı oran ve tavanlar. Her değer dönemlik değişir: gecerliBitis geçince araç uyarı gösterir.
// Kaynaklar araç sayfalarında ve burada yazılıdır; değiştirirken kaynağı ve tarihi de güncelle.
export const HESAP_PARAMETRELERI = {
  // Hazine ve Maliye Bakanlığı, 2026 ikinci yarıyıl Mali ve Sosyal Haklar Genelgesi (kıdem tazminatı tavanı).
  // Not: bazı haberlerde 73.729,87 TL, bazılarında 73.729,84 TL yazıyor; resmi genelgeyle teyit edilmeli.
  kidemTavani: { deger: 73729.84, gecerliBaslangic: "2026-07-01", gecerliBitis: "2026-12-31", kaynak: "Hazine ve Maliye Bakanlığı Mali ve Sosyal Haklar Genelgesi (2026 / 2. dönem)" },
  // Çalışma ve Sosyal Güvenlik Bakanlığı, 2026 yılı brüt asgari ücret.
  asgariUcretBrut: { deger: 33030, gecerliBaslangic: "2026-01-01", gecerliBitis: "2026-12-31", kaynak: "Çalışma ve Sosyal Güvenlik Bakanlığı, 2026 asgari ücret" },
  // 488 sayılı Damga Vergisi Kanunu (ücret ve tazminat ödemelerinde binde 7,59).
  damgaVergisiOrani: 0.00759,
  // 4447 sayılı Kanun: işsizlik ödeneği günlük kazancın %40'ı, aylık tutar brüt asgari ücretin %80'ini geçemez.
  issizlikOran: 0.4,
  issizlikTavanOrani: 0.8,
};

export function gecerlilikBitti(parametre, simdi = new Date()) {
  return simdi > new Date(`${parametre.gecerliBitis}T23:59:59`);
}
