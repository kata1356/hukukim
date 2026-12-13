// Herkese açık rehber yazıları (SEO). Genel bilgilendirme amaçlıdır, hukuki görüş değildir.
// Her yazıda kanun maddeleri ve süreler yalnızca temel çerçeveyi verir; parasal sınırlar ve tavanlar her yıl değiştiği için rakam verilmez.

import { YENI_REHBERLER } from "./rehberlerYeni";

export const REHBER_TARIHI = "12 Aralık 2026";

const ESKI_REHBERLER = [
  {
    slug: "kiraci-tahliye-haklari",
    baslik: "Ev Sahibi Beni Çıkarmak İstiyor: Kiracının Hakları",
    ozet: "Ev sahibi tahliye istediğinde ne yapılır? Süreli sözleşme, konut ihtiyacı, tahliye taahhütnamesi ve dikkat edilecek süreler.",
    alan: "Kira Hukuku",
    bolumler: [
      {
        baslik: "Önce sözleşmene bak",
        paragraflar: [
          "Tahliye konusunda ilk bakılacak yer kira sözleşmesidir. Sözleşmenin belirli süreli mi, belirsiz süreli mi olduğu ve başlangıç tarihi, ev sahibinin ne yapabileceğini belirler.",
          "Belirli süreli bir sözleşmenin süresi dolduğunda sözleşme kendiliğinden sona ermez. Taraflar bildirimde bulunmazsa sözleşme aynı koşullarla bir yıl uzar. Bu uzamayı kiracı süre bitiminden en az 15 gün önce yapacağı bildirimle sona erdirebilir. Kiraya veren ise kural olarak sözleşmeyi yalnızca kanunda sayılan sebeplerle sona erdirebilir.",
        ],
      },
      {
        baslik: "Ev sahibi hangi sebeplerle tahliye isteyebilir?",
        paragraflar: ["Kanunda öngörülen başlıca sebepler şunlardır:"],
        liste: [
          "Kendisinin, eşinin, altsoyunun, üstsoyunun veya bakmakla yükümlü olduğu kişilerin konut ihtiyacı.",
          "Evin yeni bir malike geçmesi ve yeni malikin kendisi ya da yakınları için konuta ihtiyaç duyması.",
          "Evin esaslı biçimde onarılması, yeniden inşası veya yıkılması gerekmesi.",
          "Kiracının kira bedelini süresinde ödememesi ve usulüne uygun ihtara rağmen ödememesi.",
          "Uzun süre (uzama dönemleri dahil on yıl) sonunda kanunda öngörülen bildirimle sona erdirme.",
        ],
      },
      {
        baslik: "Tahliye taahhütnamesi geçerli mi?",
        paragraflar: [
          "Kira sözleşmesiyle birlikte, tarihsiz ya da boş bırakılarak imzalatılan tahliye taahhütleri Yargıtay uygulamasında genel olarak geçerli sayılmaz. Taahhüdün, kira ilişkisi başladıktan sonra, kiracının özgür iradesiyle ve belirli bir tahliye tarihi içerecek şekilde verilmiş olması aranır.",
          "Elinde böyle bir belge varsa ya da imza atman isteniyorsa, imzalamadan önce bir avukata danışman yerinde olur.",
        ],
      },
      {
        baslik: "Süreler çok önemlidir",
        paragraflar: [
          "Kira hukukunda dava açma ve itiraz süreleri kısadır. Tebliğ edilen bir ihtarname, ödeme emri veya dava dilekçesini bekletmeden değerlendirmek gerekir. Süre kaçırmak hak kaybına yol açabilir.",
        ],
      },
      {
        baslik: "Ne yapmalısın?",
        liste: [
          "Kira sözleşmesini ve ödeme dekontlarını (banka kayıtlarını) bir araya getir.",
          "Ev sahibinden gelen yazılı bildirimleri ve mesajları sakla.",
          "Tebliğ edilen her belgenin tarihini not et.",
          "Hakkında net bilgi almak için bir avukatla kısa bir görüşme yap.",
        ],
      },
    ],
  },
  {
    slug: "isten-cikarildim-haklarim",
    baslik: "İşten Çıkarıldım: Kıdem, İhbar Tazminatı ve İşe İade",
    ozet: "İşten çıkarılınca kıdem ve ihbar tazminatı, işe iade davası şartları ve zorunlu arabuluculuk süreleri.",
    alan: "İş Hukuku",
    bolumler: [
      {
        baslik: "Kıdem tazminatı kimlere ödenir?",
        paragraflar: [
          "Aynı işverenin işyerinde en az bir yıl çalışmış işçi, işveren sözleşmeyi haklı bir neden olmaksızın feshederse kıdem tazminatı alabilir. İşçi de kanunda sayılan haklı nedenlerle (örneğin ücretin ödenmemesi) sözleşmeyi kendisi feshettiğinde bu tazminata hak kazanabilir. Askerlik, emeklilik ve evlilik (kadın işçi için) gibi bazı durumlarda da ödenir.",
          "Tazminat, her tam yıl için otuz günlük ücret esasına göre hesaplanır. Bu tutarın üst sınırı (tavan) her dönem güncellendiği için hesap yaparken güncel tavanı kontrol etmek gerekir.",
        ],
      },
      {
        baslik: "İhbar tazminatı nedir?",
        paragraflar: [
          "İşveren, belirsiz süreli sözleşmeyi bildirim süresine uymadan feshederse ihbar tazminatı öder. Bildirim süreleri çalışma süresine göre değişir:",
        ],
        liste: [
          "Altı aydan az çalışmışsa 2 hafta.",
          "Altı ay ile bir buçuk yıl arasında 4 hafta.",
          "Bir buçuk yıl ile üç yıl arasında 6 hafta.",
          "Üç yıldan fazla çalışmışsa 8 hafta.",
        ],
      },
      {
        baslik: "İşe iade davası için şartlar",
        paragraflar: [
          "İşten çıkarma geçerli bir sebebe dayanmıyorsa işe iade talep edilebilir. Bunun için genel olarak şu şartlar aranır:",
        ],
        liste: [
          "İşyerinde en az 30 işçi çalışması.",
          "İşçinin en az 6 aylık kıdemi olması.",
          "Belirsiz süreli iş sözleşmesiyle çalışılması.",
          "İşverenin vekili ya da yönetici konumunda olunmaması.",
        ],
      },
      {
        baslik: "En önemli nokta: süreler",
        paragraflar: [
          "İşe iade talebinde önce zorunlu arabuluculuğa başvurmak gerekir ve fesih bildiriminin tebliğinden itibaren bir ay içinde başvurulması gerekir. Bu süre kaçırılırsa hak kaybı yaşanabilir. Diğer işçilik alacakları için de zorunlu arabuluculuk uygulanır.",
        ],
      },
      {
        baslik: "Ne yapmalısın?",
        liste: [
          "Fesih bildirimini (varsa) ve tebliğ tarihini sakla.",
          "İş sözleşmeni, maaş bordrolarını ve SGK hizmet dökümünü topla.",
          "İmzalaman istenen ibraname ya da istifa belgesini okumadan ve danışmadan imzalama.",
          "Süreler çok kısa olduğu için vakit kaybetmeden bir avukatla görüş.",
        ],
      },
    ],
  },
  {
    slug: "kira-artisi-ve-depozito",
    baslik: "Kira Artışı ve Depozito: Ev Sahibi Ne Kadar İsteyebilir?",
    ozet: "Kira artışının kanundaki sınırı, depozito (güvence bedeli) üst sınırı, hesabın nerede tutulacağı ve iade.",
    alan: "Kira Hukuku",
    bolumler: [
      {
        baslik: "Kira artışı nasıl belirlenir?",
        paragraflar: [
          "Konutlarda kira artışı, taraflar anlaşmadıkça, yenileme dönemlerinde bir önceki kira yılındaki on iki aylık TÜFE ortalamasını geçemez. Artış oranı, kira sözleşmesinde yazılı olsa bile bu sınırı aşıyorsa, aşan kısım için itiraz edilebilir.",
          "Konut kiralarında bir dönem uygulanan geçici yüzde 25 sınırı 1 Temmuz 2024 tarihinde sona ermiştir; şu anda genel kural TÜFE ortalaması sınırıdır.",
          "Kira sözleşmesinin başlangıcından itibaren beş yıl dolmuşsa, kiraya veren yeni dönem için kira bedelinin hakim tarafından belirlenmesini isteyebilir. Hakim, emsal kiraları ve hakkaniyeti dikkate alır.",
        ],
      },
      {
        baslik: "Depozito (güvence bedeli) en fazla ne kadar olabilir?",
        paragraflar: [
          "Kanuna göre güvence bedeli, üç aylık kira bedelini aşamaz. Bu sınırı aşan istek geçerli değildir.",
          "Güvence bedelinin kiracı adına açılacak, vadeli bir banka hesabına yatırılması gerekir. Hesaptaki para, taraflar birlikte karar vermedikçe ya da mahkeme kararı olmadıkça çekilemez. Hesabın faizi de kiracıya aittir.",
        ],
      },
      {
        baslik: "Depozito ne zaman iade edilir?",
        paragraflar: [
          "Kira sona erip ev teslim edildiğinde, evde kiracıdan kaynaklanan bir hasar ya da ödenmemiş borç yoksa güvence bedeli iade edilmelidir. Ev sahibi iade etmiyorsa teslim tutanağı, fotoğraflar ve ödeme kayıtlarıyla hakkını arayabilirsin.",
          "Teslimde evin durumunu fotoğraf veya video ile belgelemen ve tutanak tutman ileride tartışmaları önler.",
        ],
      },
      {
        baslik: "Ne yapmalısın?",
        liste: [
          "Ev sahibinin yazılı artış talebini sakla ve artış oranını TÜFE verileriyle karşılaştır.",
          "Depozitonun hangi hesapta tutulduğunu ve tutarın üç aylık kirayı aşıp aşmadığını kontrol et.",
          "Tahliyede teslim tutanağı ve fotoğraf al.",
          "Anlaşamıyorsan bir avukata durumunu kısaca anlatıp yol haritası iste.",
        ],
      },
    ],
  },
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
