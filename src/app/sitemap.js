import { SITE_URL } from "@/lib/site";
import { REHBERLER } from "@/lib/rehberler";
import { SAYFA_TARIHI } from "@/lib/indexnow";

export const ROTALAR = [
  { yol: "", oncelik: 1 },
  { yol: "/avukatlar", oncelik: 0.8 },
  { yol: "/mevzuat", oncelik: 0.6 },
  { yol: "/acil-avukat", oncelik: 0.7 },
  { yol: "/giris", oncelik: 0.5 },
  { yol: "/avukat/kayit", oncelik: 0.7 },
  { yol: "/muvekkil/kayit", oncelik: 0.7 },
  { yol: "/gizlilik-politikasi", oncelik: 0.3 },
  { yol: "/kullanim-sartlari", oncelik: 0.3 },
  { yol: "/cerez-politikasi", oncelik: 0.3 },
  { yol: "/kvkk-aydinlatma-metni", oncelik: 0.3 },
  { yol: "/mesafeli-satis-sozlesmesi", oncelik: 0.3 },
  { yol: "/iptal-iade-kosullari", oncelik: 0.3 },
  { yol: "/iletisim", oncelik: 0.4 },
  { yol: "/hakkimizda", oncelik: 0.4 },
  { yol: "/hukuk-alanlari", oncelik: 0.7 },
  { yol: "/rehber", oncelik: 0.7 },
  { yol: "/araclar", oncelik: 0.7 },
  ...["kira-artis-orani-hesaplama", "kidem-ihbar-tazminati-hesaplama", "issizlik-maasi-hesaplama"].map((a) => ({ yol: `/araclar/${a}`, oncelik: 0.8 })),
  ...["kira", "is", "aile", "icra"].map((a) => ({ yol: `/hukuk-alanlari/${a}`, oncelik: 0.6 })),
  ...REHBERLER.map((r) => ({ yol: `/rehber/${r.slug}`, oncelik: 0.7 })),
];

export default function sitemap() {
  return ROTALAR.map(({ yol, oncelik }) => ({
    url: `${SITE_URL}${yol}`,
    lastModified: SAYFA_TARIHI[yol] ?? SAYFA_TARIHI.varsayilan,
    changeFrequency: "weekly",
    priority: oncelik,
  }));
}
