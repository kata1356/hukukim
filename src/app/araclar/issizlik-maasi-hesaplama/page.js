import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import IssizlikHesap from "@/components/hesap/IssizlikHesap";

export const metadata = {
  title: "İşsizlik Maaşı (Ödeneği) Hesaplama 2026",
  description: "Son 4 aylık brüt kazancına ve prim gününe göre işsizlik ödeneği tutarını ve süresini hesapla. Brüt asgari ücretin %80'i tavanı ve damga vergisi dikkate alınır.",
  alternates: { canonical: "/araclar/issizlik-maasi-hesaplama" },
};

export default function Sayfa() {
  return (
    <YasalSayfaShell baslik="İşsizlik Maaşı Hesaplama" guncellemeTarihi="12 Aralık 2026">
      <p>İşsizlik ödeneği, işten kendi istek ve kusuru dışında ayrılan sigortalıya İŞKUR aracılığıyla ödenir. Günlük ödenek, son dört aylık prime esas kazancın günlük ortalamasının %40&apos;ıdır; aylık tutar brüt asgari ücretin %80&apos;ini aşamaz.</p>
      <h2>Ödenek süresi</h2>
      <ul><li>600 gün prim: 180 gün</li><li>900 gün prim: 240 gün</li><li>1080 gün prim: 300 gün</li></ul>
      <h2>Kullanılan değerler</h2>
      <p>Brüt asgari ücret: Çalışma ve Sosyal Güvenlik Bakanlığı, 2026 yılı (33.030 TL). Kesinti: yalnızca damga vergisi (binde 7,59). Asgari ücret her yıl değiştiği için güncel tutarı kontrol et; araçta değiştirebilirsin.</p>
      <IssizlikHesap />
      <p>
        Diğer araçlar için <Link href="/araclar">hesaplama araçları</Link> sayfasına bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
