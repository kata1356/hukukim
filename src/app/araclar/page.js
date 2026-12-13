import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";

export const metadata = {
  title: "Hesaplama Araçları",
  description: "Kira artış oranı, kıdem ve ihbar tazminatı, işsizlik maaşı hesaplama araçları. Bilgilendirme amaçlıdır.",
  alternates: { canonical: "/araclar" },
};

const ARACLAR = [
  {
    href: "/araclar/kira-artis-orani-hesaplama",
    ad: "Kira artış oranı hesaplama",
    ac: "Ev sahibi kirayı ne kadar artırabilir? Kira yenileme ayını seç, yasal üst sınırla yeni kira bedelini gör.",
    alan: "Kira Hukuku",
  },
  {
    href: "/araclar/kidem-ihbar-tazminati-hesaplama",
    ad: "Kıdem ve ihbar tazminatı hesaplama",
    ac: "İşe giriş ve çıkış tarihin ile ücretinle kıdem ve ihbar tazminatını hesapla.",
    alan: "İş Hukuku",
  },
  {
    href: "/araclar/issizlik-maasi-hesaplama",
    ad: "İşsizlik maaşı hesaplama",
    ac: "Son 4 aylık kazancın ve prim gününle aylık işsizlik ödeneği tutarını ve süresini gör.",
    alan: "İş Hukuku",
  },
];

export default function Araclar() {
  return (
    <YasalSayfaShell baslik="Hesaplama Araçları" guncellemeTarihi="12 Aralık 2026">
      <p>
        Hukuki konularda sık sorulan hesaplamaları buradan yapabilirsin. Araçlar bilgilendirme amaçlıdır, hukuki
        görüş değildir. Hukukim hukuki hizmet vermez; hukuki hizmeti platformdaki bağımsız avukatlar sunar.
      </p>
      <ul className="!list-none !pl-0">
        {ARACLAR.map((a) => (
          <li key={a.href} className="!mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-turkuaz">{a.alan}</p>
            <Link href={a.href} className="mt-1 block text-lg font-bold text-white hover:underline">
              {a.ad}
            </Link>
            <p className="!mt-1 text-sm text-white/60">{a.ac}</p>
            <Link
              href={a.href}
              className="mt-3 inline-flex rounded-full bg-turkuaz px-5 py-2 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
            >
              Hesapla
            </Link>
          </li>
        ))}
      </ul>
      <p>
        Konunla ilgili okuma yapmak için <Link href="/rehber">hukuki rehberlere</Link> da bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
