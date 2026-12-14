import YasalSayfaShell from "@/components/YasalSayfaShell";

export const metadata = {
  title: "Çerez Politikası",
  description: "Hukukim'de kullanılan çerezler ve benzeri teknolojiler hakkında bilgilendirme.",
};

export default function CerezPolitikasi() {
  return (
    <YasalSayfaShell baslik="Çerez Politikası" guncellemeTarihi="7 Aralık 2026">
      <p>
        Bu politika, Hukukim web sitesinde çerezlerin ve benzeri tarayıcı
        depolama teknolojilerinin neden ve nasıl kullanıldığını açıklar.
        Çerezler, ziyaret ettiğin sitenin tarayıcına kaydettiği küçük metin
        dosyalarıdır.
      </p>

      <h2>1. Kullandığımız Çerezler</h2>
      <p>
        Hukukim, hizmetin çalışması için zorunlu olan çerezleri ve tarayıcı
        depolamasını her zaman kullanır. Reklam ölçüm çerezlerini
        (Meta Pixel, Google Ads etiketi ve Microsoft Clarity) yalnızca sen çerez çubuğunda &quot;Kabul et&quot; dersen
        kullanırız; &quot;Yalnızca zorunlu&quot; seçersen yüklenmez.
      </p>
      <ul>
        <li>
          <strong>Oturum bilgisi (zorunlu):</strong> Giriş yaptığında hesabını
          tanımak ve oturumunu açık tutmak için kimlik doğrulama altyapımızın
          (Supabase) tarayıcıda sakladığı bilgidir. Çıkış yaptığında silinir.
        </li>
        <li>
          <strong>Tercih bilgisi (zorunlu):</strong> Bu bilgilendirmeyi
          kapattığını hatırlamak için tarayıcıda saklanan basit bir ayardır.
        </li>
        <li>
          <strong>Ödeme sayfası (üçüncü taraf):</strong> Kart ödemesi sırasında
          iyzico, ödemenin güvenliği ve doğrulaması için kendi çerezlerini
          kullanabilir. Bu çerezler iyzico tarafından yönetilir; kart
          bilgilerin Hukukim tarafından saklanmaz.
        </li>
        <li>
          <strong>Reklam ölçümü (isteğe bağlı, onayınla):</strong> Meta
          Platforms (Facebook ve Instagram) tarafından sağlanan Meta Pixel,
          reklamlarımızın kaç kişiyi sitemize ve avukat kaydına getirdiğini
          ölçmek için kullanılır. Yalnızca herkese açık sayfalarda ve avukat
          kayıt sayfasında çalışır; giriş yapılan hesap sayfalarında, ödeme ve
          şifre sayfalarında çalışmaz. Tercihini temizleyip yeniden seçmek
          için tarayıcının site verilerini silebilirsin.
        </li>
        <li>
          <strong>Google Ads ölçümü (isteğe bağlı, onayınla):</strong> Google
          tarafından sağlanan Google etiketi, Google reklamlarımızın siteye
          ve kayıtlara katkısını ölçmek için kullanılır. Aynı kurallarla,
          yalnızca herkese açık sayfalarda çalışır; giriş yapılan hesap
          sayfalarında, ödeme ve şifre sayfalarında sayfa görüntüleme
          gönderilmez. Kişisel veri (ad, e-posta, telefon) gönderilmez.
        </li>
        <li>
          <strong>Site kullanım analizi (isteğe bağlı, onayınla):</strong>{" "}
          Microsoft tarafından sağlanan Microsoft Clarity, ziyaretçilerin
          sayfalarda nerede takılıp çıktığını (tıklama, kaydırma ve ısı
          haritaları, oturum kayıtları) anlayıp formları iyileştirmek için
          kullanılır. Yalnızca &quot;Kabul et&quot; dersen yüklenir. Sayfa
          içeriği ve tüm form alanları ile metin girişleri maskelenir (sıkı
          maskeleme); yazdığın bilgiler kaydedilmez. Giriş yapılan hesap
          sayfalarında, ödeme ve şifre sayfalarında çalışmaz.
        </li>
        <li>
          <strong>Kayıt kaynağı bilgisi:</strong> Bir reklamdan veya
          bağlantıdan geldiysen, sayfa adresindeki reklam etiketi (ör.
          utm_source) kayıt olana kadar tarayıcında küçük bir kayıt olarak
          tutulur. Avukat kaydı sırasında hangi kanaldan geldiğini anlamak
          için kullanılır; kişisel bilgi içermez, üçüncü kişilerle
          paylaşılmaz. Tarayıcının site verilerini silerek kaldırabilirsin.
        </li>
        <li>
          <strong>Ziyaret istatistikleri:</strong> Sitenin performansını
          anlamak için Vercel Analytics kullanılır. Bu hizmet çerez
          kullanmadan, ziyaretçiyi kişisel olarak tanımlamayan toplu veriler
          üretir.
        </li>
      </ul>

      <h2>2. Çerezleri Nasıl Yönetebilirsin?</h2>
      <p>
        Tarayıcı ayarlarından çerezleri silebilir veya engelleyebilirsin.
        Zorunlu çerezleri engellersen giriş yapmak gibi bazı özellikler
        çalışmayabilir.
      </p>

      <h2>3. Değişiklikler</h2>
      <p>
        Yeni bir çerez veya izleme teknolojisi kullanmaya başlarsak bu
        politikayı günceller, gerekli olduğunda onayını alırız.
      </p>

      <h2>4. İletişim</h2>
      <p>
        Çerezlerle ilgili sorular için İletişim sayfamızdan bize ulaşabilirsin.
        Kişisel verilerin işlenmesi hakkında ayrıntılı bilgiyi Gizlilik
        Politikamızda ve KVKK Aydınlatma Metnimizde bulabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
