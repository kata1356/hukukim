// Herkese açık rehber yazıları (SEO). Genel bilgilendirme amaçlıdır, hukuki görüş değildir.
// Her yazıda kanun maddeleri ve süreler yalnızca temel çerçeveyi verir; parasal sınırlar ve tavanlar her yıl değiştiği için rakam verilmez.

import { YENI_REHBERLER } from "./rehberlerYeni";

export const REHBER_TARIHI = "12 Aralık 2026";

const ESKI_REHBERLER = [
  {
    slug: "tuketici-haklari-iade-ayipli-urun",
    baslik: "Ayıplı Ürün ve İade: Tüketicinin Başlıca Hakları",
    ozet: "Online alışverişte 14 gün cayma hakkı, ayıplı mal için seçimlik haklar ve tüketici hakem heyetine başvuru.",
    alan: "Tüketici Hukuku",
    bolumler: [
      {
        baslik: "Online alışverişte cayma hakkı",
        paragraflar: [
          "İnternetten veya telefonla yapılan (mesafeli) satışlarda tüketici, ürünü teslim aldığı tarihten itibaren 14 gün içinde herhangi bir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilir. Satıcı, ödenen bedeli cayma bildiriminden itibaren 14 gün içinde iade etmek zorundadır.",
          "Kanunda sayılan bazı istisnalar vardır: kişiye özel hazırlanan ürünler, çabuk bozulan ürünler, açılmış hijyen ürünleri ve ifasına başlanmış bazı hizmetler gibi.",
        ],
      },
      {
        baslik: "Ayıplı mal ne demek?",
        paragraflar: [
          "Satılan ürünün, tüketiciye bildirilen ya da bekleneceği özellikleri taşımaması durumunda ürün ayıplıdır. Tüketici, ürünü teslim aldığı tarihten itibaren iki yıl içinde ortaya çıkan ayıplar için şu seçimlik haklardan birini kullanabilir:",
        ],
        liste: [
          "Sözleşmeden dönme ve bedelin iadesi.",
          "Ayıp oranında bedelden indirim.",
          "Ücretsiz onarım.",
          "Ayıpsız bir benzeriyle değiştirme.",
        ],
      },
      {
        baslik: "Nereye başvurulur?",
        paragraflar: [
          "Satıcıyla anlaşamazsan uyuşmazlığın parasal değerine göre il ya da ilçe tüketici hakem heyetine veya tüketici mahkemesine başvurabilirsin. Parasal sınırlar her yıl güncellendiği için başvuru öncesinde güncel sınırı kontrol etmek gerekir. Başvuruyu çoğunlukla e-Devlet üzerinden yapabilirsin.",
        ],
      },
      {
        baslik: "Ne yapmalısın?",
        liste: [
          "Fatura, sipariş onayı, kargo kaydı ve yazışmaları sakla.",
          "Ayıbı fotoğraf ya da video ile belgele.",
          "Talebini satıcıya yazılı olarak (e-posta, noter ya da platform mesajı) ilet.",
          "Sonuç alamazsan bir avukatla kısa bir görüşme yapıp hangi başvuru yolunun uygun olduğunu sor.",
        ],
      },
    ],
  },
];

// taslak: true olan yazılar avukat onayına kadar yayınlanmaz (sayfa, sitemap ve listede görünmez).
export const TASLAK_REHBERLER = YENI_REHBERLER.filter((r) => r.taslak);
export const REHBERLER = [...ESKI_REHBERLER, ...YENI_REHBERLER].filter((r) => !r.taslak);

export function rehberBul(slug) {
  return REHBERLER.find((r) => r.slug === slug) ?? null;
}
