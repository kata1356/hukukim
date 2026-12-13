import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import { SATICI_BILGILERI } from "@/lib/saticiBilgileri";

export const metadata = {
  title: "Hakkımızda",
  description:
    "Hukukim, Türkiye'de kullanıcıları baro sicili doğrulanmış bağımsız avukatlarla online görüntülü görüşme için buluşturan bir platformdur.",
};

export default function Hakkimizda() {
  return (
    <YasalSayfaShell baslik="Hakkımızda" guncellemeTarihi="13 Aralık 2026">
      <p>
        Hukukim, Türkiye&apos;de kullanıcıları baro sicili doğrulanmış bağımsız avukatlarla online görüntülü görüşme
        için buluşturan bir platformdur.
      </p>

      <h2>Hukukim nasıl çalışır?</h2>
      <ol>
        <li>Kullanıcı hukuki sorununu kısaca yazar ve hukuk alanını seçer.</li>
        <li>Alanı uygun, doğrulanmış avukatlardan biri talebi üstlenir ve görüşme saati netleşir.</li>
        <li>Ödeme alındıktan sonra kullanıcı ve avukat tarayıcıdan, uygulama indirmeden görüntülü görüşür.</li>
      </ol>

      <h2>Hangi hukuk alanlarında görüşme yapılabilir?</h2>
      <p>
        Kira, iş, aile, icra ve diğer birçok hukuk alanında görüşme talebi oluşturulabilir. Alanlar ve örnek konular
        için <Link href="/hukuk-alanlari">Hukuk Alanları</Link> sayfasına bakabilirsin. Acil durumlar için{" "}
        <Link href="/acil-avukat">Acil Avukat</Link> seçeneği vardır.
      </p>

      <h2>Avukatlar nasıl doğrulanır?</h2>
      <p>
        Bir avukat platformda listelenmeden ve talep almadan önce baro sicil kaydı ve kimlik bilgileri kontrol edilir.
        Doğrulanmış avukatların profilinde doğrulama rozeti görünür.
      </p>

      <h2>Ödeme nasıl alınır?</h2>
      <p>
        Görüşme ücreti görüşmeden önce gösterilir. Ödeme, güvenli ödeme altyapısı iyzico üzerinden alınır; kart
        bilgileri Hukukim tarafından saklanmaz. İptal ve iade koşulları{" "}
        <a href="/iptal-iade-kosullari">İptal ve İade Koşulları</a> sayfasındadır.
      </p>

      <h2>Hukukim bir hukuk bürosu mudur?</h2>
      <p>
        Hayır. Hukukim bir hukuk bürosu değildir ve hukuki hizmet vermez. Hukuki hizmeti platformda yer alan bağımsız
        avukatlar sunar. Hukukim, kullanıcılarla avukatları buluşturan bir teknoloji platformudur.
      </p>

      <h2>Değerlerimiz</h2>
      <ul>
        <li>Güven: Avukatlar yayına alınmadan önce doğrulanır.</li>
        <li>Gizlilik: Kişisel veriler KVKK kapsamında korunur.</li>
        <li>Şeffaflık: Fiyat, iptal ve iade koşulları açıkça belirtilir.</li>
      </ul>

      <h2>İşletme Bilgileri</h2>
      <ul>
        <li>Marka adı: {SATICI_BILGILERI.markaAdi}</li>
        <li>İşletme türü: {SATICI_BILGILERI.isletmeTuru}</li>
        <li>Telefon: {SATICI_BILGILERI.telefon}</li>
        <li>E-posta: {SATICI_BILGILERI.eposta}</li>
        <li>Adres: {SATICI_BILGILERI.adres}</li>
      </ul>

      <p>
        Detaylar için <a href="/kullanim-sartlari">Kullanım Şartları</a> ve <a href="/iletisim">İletişim</a>{" "}
        sayfalarına bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
