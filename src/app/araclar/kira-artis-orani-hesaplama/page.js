import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import KiraHesap from "@/components/hesap/KiraHesap";

export const metadata = {
  title: "Kira Artış Oranı Hesaplama (TÜFE 12 Aylık Ortalama)",
  description: "Kira artış oranını ve yasal üst sınırla yeni kira bedelini hesapla. Mevcut kiranı ve TÜİK TÜFE 12 aylık ortalama oranını gir, ev sahibinin isteyebileceği en yüksek kirayı gör.",
  alternates: { canonical: "/araclar/kira-artis-orani-hesaplama" },
};

export default function Sayfa() {
  return (
    <YasalSayfaShell baslik="Kira Artış Oranı Hesaplama" guncellemeTarihi="12 Aralık 2026">
      <p>Konut ve çatılı işyeri kiralarında, yenilenen kira döneminde uygulanacak artış, Türk Borçlar Kanunu madde 344 uyarınca bir önceki kira yılındaki TÜFE&apos;nin 12 aylık ortalamalara göre değişim oranını geçemez (yıllık TÜFE değil, 12 aylık ortalama değişimi esas alınır). Bu araç, mevcut kiranı bu orana göre artırarak ulaşılabilecek en yüksek tutarı gösterir.</p>
      <h2>Nasıl hesaplanır?</h2>
      <p>Yeni kira = mevcut kira × (1 + TÜFE 12 aylık ortalama oranı). Kira yenileme ayını seçtiğinde oran tablodan otomatik gelir. Oran her ay TÜİK&apos;in enflasyon açıklamasıyla (ayın 3&apos;ü civarı) güncellenir; tabloda olmayan ay için TÜİK bülteninden oranı kendin girersin.</p>
      <h2>Dikkat etmen gerekenler</h2>
      <ul><li>Sözleşmede daha düşük bir artış oranı yazıyorsa o oran uygulanır.</li><li>Artış, kira yılının sonunda yenilenen dönem için istenebilir; dönem ortasında artış istenemez.</li><li>Ev sahibi yasal sınırın üzerinde artış talep ediyorsa fazla kısım için itiraz edebilirsin.</li></ul>
      <KiraHesap />
      <p>
        Diğer araçlar için <Link href="/araclar">hesaplama araçları</Link> sayfasına bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
