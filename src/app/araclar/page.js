import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";

export const metadata = {
  title: "Hesaplama Araçları",
  description: "Kira artış oranı, kıdem ve ihbar tazminatı, işsizlik maaşı hesaplama araçları. Bilgilendirme amaçlıdır.",
  alternates: { canonical: "/araclar" },
};

const ARACLAR = [
  { href: "/araclar/kira-artis-orani-hesaplama", ad: "Kira artış oranı hesaplama", ac: "Yasal üst sınırla yeni kira bedelini bul." },
  { href: "/araclar/kidem-ihbar-tazminati-hesaplama", ad: "Kıdem ve ihbar tazminatı hesaplama", ac: "Çalışma süren ve ücretinle tazminatı hesapla." },
  { href: "/araclar/issizlik-maasi-hesaplama", ad: "İşsizlik maaşı hesaplama", ac: "Aylık ödenek tutarını ve süresini gör." },
];

export default function Araclar() {
  return (
    <YasalSayfaShell baslik="Hesaplama Araçları" guncellemeTarihi="12 Aralık 2026">
      <p>Bu araçlar bilgilendirme amaçlıdır, hukuki görüş değildir. Hukukim hukuki hizmet vermez; hukuki hizmeti platformdaki bağımsız avukatlar sunar.</p>
      <ul>
        {ARACLAR.map((a) => (
          <li key={a.href}>
            <Link href={a.href}><strong>{a.ad}</strong></Link>: {a.ac}
          </li>
        ))}
      </ul>
    </YasalSayfaShell>
  );
}
