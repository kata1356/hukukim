import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import KidemHesap from "@/components/hesap/KidemHesap";

export const metadata = {
  title: "Kıdem ve İhbar Tazminatı Hesaplama (2026 Tavan)",
  description: "İşe giriş ve çıkış tarihin ile brüt ücretinle kıdem tazminatı ve ihbar tazminatını hesapla. Kıdem tazminatı tavanı, damga vergisi ve ihbar süresi dikkate alınır.",
  alternates: { canonical: "/araclar/kidem-ihbar-tazminati-hesaplama" },
};

export default function Sayfa() {
  return (
    <YasalSayfaShell baslik="Kıdem ve İhbar Tazminatı Hesaplama" guncellemeTarihi="12 Aralık 2026">
      <p>Kıdem tazminatı, belirli koşullarla işten ayrılan ve en az bir yıl çalışmış işçiye her tam yıl için 30 günlük brüt ücreti tutarında ödenir; ödeme tutarı dönemsel olarak belirlenen tavanla sınırlıdır. İhbar tazminatı ise ihbar süresine uyulmadan yapılan fesihlerde, bu sürenin ücreti kadardır.</p>
      <h2>İhbar süreleri</h2>
      <ul><li>6 aydan az çalışma: 2 hafta</li><li>6 ay - 1,5 yıl: 4 hafta</li><li>1,5 - 3 yıl: 6 hafta</li><li>3 yıldan fazla: 8 hafta</li></ul>
      <h2>Kullanılan değerler</h2>
      <p>Kıdem tazminatı tavanı: Hazine ve Maliye Bakanlığı Mali ve Sosyal Haklar Genelgesi (2026 / 2. dönem, 1 Temmuz - 31 Aralık 2026). Damga vergisi: binde 7,59. Tavan her dönem değiştiği için güncel tutarı kontrol et; araçta tavanı değiştirebilirsin.</p>
      <KidemHesap />
      <p>
        Diğer araçlar için <Link href="/araclar">hesaplama araçları</Link> sayfasına bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
