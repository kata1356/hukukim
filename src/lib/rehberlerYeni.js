// Yeni rehber yazıları. alanSlug: /hukuk-alanlari/{alanSlug} sayfasına gider. arac: varsa ilgili hesaplama aracı.
// Genel bilgilendirme amaçlıdır; kanun maddeleri ve süreler temel çerçeveyi verir, parasal sınırlar için rakam verilmez.

import { YENI_REHBERLER_2 } from "./rehberlerYeni2";
import { EK_BOLUMLER } from "./rehberlerEk";

const ILK_IKI = [
  {
    slug: "kiraci-evi-bosaltmiyor-ne-yapmali",
    baslik: "Kiracı Evi Boşaltmıyor, Ne Yapmalıyım?",
    ozet: "Kiracı evi boşaltmadığında ev sahibinin izleyebileceği yollar: ihtar, tahliye taahhütnamesi, tahliye davası ve icra yoluyla tahliye. Adım adım rehber.",
    alan: "Kira Hukuku",
    alanSlug: "kira",
    bolumler: [
      {
        baslik: "Önce şunu bil: kiracıyı kendin çıkaramazsın",
        paragraflar: [
          "Kiracı evi boşaltmıyorsa ilk akla gelen şey, kapıyı değiştirmek, eşyaları dışarı koymak ya da elektrik ve suyu kesmektir. Bunların hiçbirini yapma. Kiracının kullandığı konut, kira sözleşmesi sürdüğü ya da tahliye mahkeme veya icra dairesi eliyle gerçekleşmediği sürece kiracının kullanım alanıdır. Bu tür müdahaleler hukuka aykırıdır, tazminat ve cezai sorumluluk doğurabilir ve elindeki haklı durumu zayıflatır.",
          "Tahliye için izlenecek yol, kiracının neden çıkmadığına bağlıdır. Aşağıdaki adımlar genel bir çerçeve sunar.",
        ],
      },
      {
        baslik: "1. Adım: Durumunu belirle",
        paragraflar: ["Kiracının evi neden boşaltmadığını şu sorularla netleştir:"],
        liste: [
          "Kira sözleşmesi belirli süreli mi, belirsiz süreli mi? Süre bitti mi?",
          "Kiracı kira bedelini ödemiyor mu?",
          "Kiracı sana daha önce yazılı bir tahliye taahhüdü verdi mi?",
          "Evi kendin ya da yakınların için mi istiyorsun, yoksa evi sattın mı?",
        ],
      },
      {
        baslik: "2. Adım: Süre bittiyse sözleşmenin kendiliğinden uzadığını unutma",
        paragraflar: [
          "Belirli süreli kira sözleşmesinin süresi dolduğunda, taraflar bir işlem yapmazsa sözleşme aynı koşullarla bir yıl uzar. Yani süre bitti diye kiracı otomatik olarak evi boşaltmak zorunda kalmaz. Bu uzamayı kiracı, süre bitiminden en az 15 gün önce yapacağı bildirimle sona erdirebilir; ev sahibi, konut kiralarında sözleşmeyi kural olarak yalnızca kanunda sayılan sebeplerle sona erdirebilir.",
          "Kanunda sayılan başlıca sebepler şunlardır: kendisinin, eşinin ya da yakınlarının konut ihtiyacı, evin yeni malikinin ihtiyacı, evin esaslı bir onarım ya da yeniden inşa nedeniyle boşaltılması gerekliliği ve kira bedelinin ödenmemesi.",
          "Bu sebeplerden biri varsa, sözleşmeyi sona erdirdiğini kiracıya yazılı olarak bildirmen ve kanundaki süreleri kaçırmaman gerekir. Süreler kısa ve kesindir; bildirimi hatalı ya da geç yapmak tahliye davasını kaybetmene yol açabilir.",
        ],
      },
      {
        baslik: "Tahliye sebepleri ve süreleri",
        paragraflar: ["Aşağıdaki sebeplerin her birinin kendi şartı ve süresi vardır. Süreyi kaçırmak, sebep doğru olsa bile hakkını kaybettirir."],
        liste: [
          "Konut ihtiyacı: İhtiyaç nedeniyle tahliye davasının, belirli süreli sözleşmede sürenin bitiminden itibaren 1 ay içinde açılması gerekir (TBK m.350).",
          "İki haklı ihtar: Kira bedeli bir kira yılı içinde iki kez haklı olarak ihtar edilmişse, bu sebebe dayanarak tahliye istenebilir (TBK m.352/2).",
          "10 yıllık uzama süresi: Sözleşme 10 yıllık uzama süresini doldurduktan sonra ev sahibi, her uzama yılının bitiminden en az 3 ay önce bildirmek şartıyla, gerekçe göstermeden sözleşmeyi sona erdirebilir (TBK m.347).",
          "Kira bedelinin ödenmemesi: Aşağıdaki 3. adımda anlatılan yazılı ihtar yoluyla (TBK m.315).",
        ],
      },
      {
        baslik: "3. Adım: Kira ödenmiyorsa ihtar çek",
        paragraflar: [
          "Kiracı kira bedelini ödemiyorsa, ödeme için en az 30 gün süre veren yazılı bir ihtar göndermen gerekir (konut ve çatılı işyeri kiralarında). Bu ihtar genellikle noter aracılığıyla yapılır, çünkü tebliğ edildiği tarih ispatlanabilir. İhtarda, bu süre içinde ödeme yapılmazsa sözleşmenin feshedileceği açıkça yazılmalıdır.",
          "Kiracı süre içinde ödeme yaparsa fesih hakkın doğmaz. Ödeme yapmazsa sözleşmeyi feshedebilir ve tahliye yoluna gidebilirsin. Kira alacağı için ayrıca icra takibi başlatmak da mümkündür. Kira borcuna dayalı icra takibinde borçlu ödeme emrine 7 gün içinde itiraz edebilir; itiraz ederse takip durur.",
        ],
      },
      {
        baslik: "4. Adım: Elinde tahliye taahhütnamesi varsa",
        paragraflar: [
          "Kiracı, kira ilişkisi başladıktan sonra, özgür iradesiyle ve belirli bir tahliye tarihi yazarak taahhütname vermişse, bu belgeye dayanarak icra dairesi aracılığıyla tahliye talep edilebilir. Kira sözleşmesinin yapıldığı gün, tarihsiz ya da boş bırakılarak imzalatılan taahhütler genellikle geçerli sayılmaz.",
          "Taahhütte yazan tahliye tarihinden itibaren 1 ay içinde icra takibi başlatılmalı veya dava açılmalıdır (TBK m.352/1). Bu süre kaçırılırsa taahhüde dayanılamaz.",
          "Taahhütnamenin geçerli olup olmadığı, hangi koşullarla düzenlendiğine göre değişir. Bu belgeye dayanarak harekete geçmeden önce bir avukata kısa bir görüşme yapman yerinde olur.",
        ],
      },
      {
        baslik: "5. Adım: Tahliye davası açmak",
        paragraflar: [
          "Yukarıdaki yollar sonuç vermezse ya da uygun değilse, kiralanan taşınmazın tahliyesi için dava açılır. Kira ilişkisinden doğan davalara Sulh Hukuk Mahkemesi bakar. Dava dilekçesinde tahliye sebebini (örneğin konut ihtiyacı ya da kira bedelinin ödenmemesi) ve bunu destekleyen belgeleri açıkça göstermen gerekir.",
          "Kira uyuşmazlıklarında dava açmadan önce arabulucuya başvurmak zorunludur (6325 sayılı Kanun m.18/B). Arabulucuya gitmeden açılan dava usulden reddedilir. Tahliye taahhüdüne veya kira borcuna dayalı icra yoluyla tahliye takiplerinde bu şart yoktur.",
          "Mahkeme tahliyeye karar verir ve kiracı yine de evi boşaltmazsa, kararı icra dairesine götürerek zorla tahliye talep edebilirsin. Fiili tahliyeyi icra memurları gerçekleştirir.",
        ],
      },
      {
        baslik: "Toplaman gereken belgeler",
        liste: [
          "Kira sözleşmesi (tüm sayfalarıyla) ve varsa ek protokoller.",
          "Kira ödeme dekontları ya da ödenmeyen dönemleri gösteren banka kayıtları.",
          "Kiracıyla yazışmalar, mesajlar ve e-postalar.",
          "Varsa noter ihtarnamesi ve tebliğ belgesi.",
          "Varsa tahliye taahhütnamesi.",
          "Evin tapu kaydı.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Kiracıyı zorla çıkarmaya çalışmak ya da evin hizmetlerini kesmek.",
          "Yazılı ihtar çekmeden yalnızca sözlü olarak tahliye istemek.",
          "Kanundaki bildirim ve dava sürelerini kaçırmak.",
          "Kira bedelini kendi eline alıp kiracıya makbuz vermemek, ödeme kayıtlarını tutmamak.",
        ],
      },
      {
        baslik: "Sık sorulan sorular",
        paragraflar: [
          "Kiracı çıkmıyorsa evine girip eşyalarını dışarı alabilir miyim? Hayır. Kiracının izni ya da mahkeme ve icra kararı olmadan konuta girmek, eşyaları dışarı çıkarmak hukuka aykırıdır. Böyle bir davranış hem tazminat hem ceza sorumluluğu doğurabilir.",
          "Kiracı kirayı ödüyor ama evi boşaltmıyorsa ne olur? Kira ödenmesi tek başına ev sahibinin hakkını ortadan kaldırmaz; ancak tahliye isteyebilmen için kanunda sayılan bir sebebin ya da geçerli bir taahhüdün bulunması gerekir. Sebebin ne olduğunu ve elindeki belgelerin yeterli olup olmadığını bir avukatla gözden geçirmek iyi olur.",
          "Kiracı kira bedelini ödemiyor, icra takibi ile tahliye aynı anda yapılabilir mi? Kira alacağı için icra takibi başlatılabilir; tahliye ise ayrı bir sebebe, ihtara ve usule dayanır. Hangi yolun senin durumuna uygun olduğu somut olaya göre belirlenir.",
        ],
      },
      {
        baslik: "Avukatla görüşmeden önce hazırlan",
        paragraflar: [
          "Kısa bir görüşmeden en çok verimi almak için konuyu özetleyen birkaç cümle yaz: sözleşmenin başlangıç tarihi, kira bedeli, kiracının evi boşaltmama sebebi, daha önce gönderdiğin bildirimler ve tebliğ tarihleri. Belgeleri tarih sırasına göre diz. Böylece avukat, hangi sürelerin işlediğini ve hangi adımın uygun olduğunu hızlıca değerlendirebilir.",
        ],
      },
      {
        baslik: "Özet: ne yapmalısın?",
        paragraflar: [
          "Önce neden tahliye istediğini ve sözleşmenin durumunu netleştir. Sonra gerekli yazılı bildirimi ya da ihtarı kanundaki süreye uyarak gönder. Sonuç alamazsan tahliye davasına ya da uygunsa icra yoluna başvur. Süreler kısa olduğu için, ihtar çekmeden önce bir avukatla kısa bir görüşme yapmak çoğu zaman hatalı bir adımı önler.",
        ],
      },
    ],
  },
  {
    slug: "ev-sahibi-depozitoyu-geri-vermiyor",
    baslik: "Ev Sahibi Depozitoyu Geri Vermiyor: Ne Yapabilirsin?",
    ozet: "Ev sahibi depozitoyu iade etmediğinde izleyebileceğin yollar: yazılı talep, ihtar, icra takibi ve dava. Depozitodan hangi kesintiler yapılabilir?",
    alan: "Kira Hukuku",
    alanSlug: "kira",
    bolumler: [
      {
        baslik: "Depozito nedir, ne kadar alınabilir?",
        paragraflar: [
          "Depozito, kanundaki adıyla güvence bedeli, kiracının kira sözleşmesinden doğan borçlarını (kira, hasar gibi) karşılamak üzere ev sahibine verilen paradır. Konut ve çatılı işyeri kiralarında ev sahibi en çok üç aylık kira bedeli kadar güvence isteyebilir. Bu tutarı aşan depozito talebi kanuna aykırıdır.",
          "Kanuna göre kiracı, güvenceyi bir bankada vadeli tasarruf hesabı olarak yatırmakla yükümlüdür. Bu hesap kiracı adına açılır ve hesaptaki paraya ev sahibi ve kiracı birlikte erişir. Depozito ev sahibine elden nakit verildiyse bile, geri alma hakkın devam eder; yeter ki ödemeyi ispatlayabilesin.",
        ],
      },
      {
        baslik: "1. Adım: Evi düzgün teslim et ve kayıt altına al",
        paragraflar: [
          "Depozito anlaşmazlıklarının çoğu, evin nasıl teslim edildiğinin ispat edilememesinden çıkar. Evi boşaltırken şunları yap:",
        ],
        liste: [
          "Evin her odasının fotoğrafını ve videosunu çek, tarihli olarak sakla.",
          "Mümkünse ev sahibiyle birlikte yazılı bir teslim tutanağı düzenle ve ikinizin de imzalamasını sağla.",
          "Anahtarın teslim edildiğini gösteren bir belge, mesaj ya da tutanak edin.",
          "Elektrik, su, doğalgaz ve internet aboneliklerini kapat ve son faturaları ödeyerek belgele.",
          "Kira ödemelerinin tamamının dekontlarını sakla.",
        ],
      },
      {
        baslik: "Aidat, fatura ve demirbaş eşyalar",
        paragraflar: [
          "Evden çıkarken ödenmemiş aidat, elektrik, su ve doğalgaz borçları ev sahibinin depozitoyu tutmasına gerekçe olabilir. Bu yüzden son faturaları kapatmak ve dekontlarını saklamak önemlidir. Evde ev sahibine ait demirbaş eşyalar (beyaz eşya, mobilya gibi) varsa, sözleşmedeki ya da teslim tutanağındaki listeyle eksiksiz olduklarını kontrol et ve durumlarını fotoğrafla.",
        ],
      },
      {
        baslik: "2. Adım: Ev sahibi hangi kesintileri yapabilir?",
        paragraflar: [
          "Depozitodan kesinti yapılabilmesi için ev sahibinin somut bir alacağı olması gerekir. Örneğin ödenmemiş kira bedeli, ödenmemiş aidat ve fatura borçları ya da kiracının kusuruyla oluşan hasar için kesinti söz konusu olabilir.",
          "Normal kullanımdan kaynaklanan eskime ve yıpranmadan (boyanın solması, hafif aşınmalar gibi) kiracı sorumlu tutulamaz. Ev sahibi hasar iddia ediyorsa bunu kanıtlamalıdır. Hiçbir gerekçe göstermeden ya da keyfi biçimde depozitoyu tutmak haklı sayılmaz.",
        ],
      },
      {
        baslik: "3. Adım: Yazılı olarak iade talep et",
        paragraflar: [
          "Önce nazik ve yazılı bir iade talebi gönder. E-posta, mesaj ya da noter kanalıyla ibraz edilebilecek bir yol seç. Mesajda kira başlangıç ve bitiş tarihini, ödediğin depozito tutarını, evi teslim ettiğin tarihi ve iade için makul bir süre (örneğin on beş gün) belirt.",
          "Sonuç alamazsan noter aracılığıyla ihtarname çekmek, talebin ciddiyetini ve tarihini ispatlamanı kolaylaştırır. İhtarnamede iade edilmezse yasal yollara başvuracağını yazman yeterlidir.",
        ],
      },
      {
        baslik: "4. Adım: İcra takibi ya da dava",
        paragraflar: [
          "İhtara rağmen depozito iade edilmezse iki yoldan gidebilirsin. Birincisi, ilamsız icra takibi başlatmaktır. Ev sahibi ödeme emrine 7 gün içinde itiraz ederse takip durur ve itirazın iptali için dava açman gerekir. İkincisi, doğrudan alacak davası açmaktır. Kira ilişkisinden doğan davalara Sulh Hukuk Mahkemesi bakar.",
          "Hangi yolun senin için uygun olduğu, elindeki belgelere ve ev sahibinin tutumuna göre değişir. Depozito bir bankada hesapta duruyorsa, bankaya yapılacak başvuru da gündeme gelebilir.",
          "Depozito bankada vadeli hesaptaysa, banka parayı ancak iki tarafın rızasıyla, kesinleşmiş icra takibiyle veya kesinleşmiş mahkeme kararıyla geri verir. Ancak ev sahibi, sözleşmenin bitiminden itibaren 3 ay içinde kiracıya karşı dava açtığını veya icra takibi başlattığını bankaya yazılı bildirmezse, banka kiracının talebi üzerine depozitoyu iade etmek zorundadır (TBK m.342/3).",
        ],
      },
      {
        baslik: "Hazırlaman gereken belgeler",
        liste: [
          "Kira sözleşmesi.",
          "Depozitoyu ödediğine dair dekont, banka kaydı ya da makbuz.",
          "Evin teslim tutanağı, fotoğraflar ve videolar.",
          "Ev sahibiyle yazışmalar (mesaj, e-posta).",
          "Gönderdiğin yazılı talep ya da noter ihtarnamesi.",
          "Son fatura ödemelerini gösteren belgeler.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Depozitoyu elden verip makbuz ya da dekont almamak.",
          "Evi tutanak ve fotoğraf olmadan teslim etmek.",
          "Depozitoya karşılık son aylarda kirayı ödememek. Bu, ev sahibine kira alacağı doğurur ve işini zorlaştırır.",
          "Sadece sözlü talep etmek ve yazılı kayıt bırakmamak.",
        ],
      },
      {
        baslik: "Sık sorulan sorular",
        paragraflar: [
          "Depozitoyu son ayın kirasına mahsup edebilir miyim? Bunu ev sahibinin onayı olmadan kendi başına yapmak riskli olabilir, çünkü ev sahibi kira borcunun ödenmediğini ileri sürerek ihtar çekebilir. Mahsup konusunda ev sahibiyle yazılı anlaşmak en güvenli yoldur.",
          "Ev sahibi hasar var diyor ama ben kabul etmiyorum, ne olacak? İddia edilen hasarı ispat yükü ev sahibindedir. Anlaşmazlık dava aşamasına gelirse mahkeme bilirkişi incelemesi yaptırabilir. Bu yüzden teslim anındaki fotoğraf ve tutanak çok önemlidir.",
          "Depozitoyu nakit verdim, makbuz yok, hakkımı kaybeder miyim? Hayır, ancak ödemeyi ispat etmen gerekir. Ev sahibinin kabul ettiği mesajlar, ortak tanıklar, banka hareketleri ve sözleşmedeki ifadeler delil olabilir. Elindeki delilleri bir araya getirip bir avukata göstermek yararlı olur.",
        ],
      },
      {
        baslik: "Avukatla görüşmeden önce hazırlan",
        paragraflar: [
          "Konuyu kısa ve tarih sırasıyla yaz: sözleşme başlangıcı ve bitişi, kira bedeli, depozito tutarı ve nasıl ödendiği, teslim tarihi, ev sahibinin verdiği gerekçe ve şimdiye kadar yaptığın yazılı talepler. Belgelerini düzenli getirdiğinde, kısa bir görüşmede bile hangi yolun sana uygun olduğunu netleştirmek kolaylaşır.",
        ],
      },
      {
        baslik: "Özet: ne yapmalısın?",
        paragraflar: [
          "Belgelerini topla, yazılı bir iade talebi gönder, sonuç alamazsan noter ihtarı çek. Hâlâ iade edilmezse icra takibi ya da dava yoluna başvur. Hangi adımın sana uygun olduğundan emin değilsen, belgelerini hazır tutarak kira hukukunda çalışan bir avukatla görüşebilirsin.",
        ],
      },
    ],
  },
];

// Ek bölümler, "Özet" bölümünden önce eklenir.
const EKLI = YENI_REHBERLER_2.map((r) => {
  const ek = EK_BOLUMLER[r.slug] ?? [];
  const bolumler = [...r.bolumler];
  const ozetIndeks = bolumler.findIndex((b) => b.baslik.startsWith("Özet"));
  bolumler.splice(ozetIndeks === -1 ? bolumler.length : ozetIndeks, 0, ...ek);
  return { ...r, bolumler };
});

export const YENI_REHBERLER = [...ILK_IKI, ...EKLI];
