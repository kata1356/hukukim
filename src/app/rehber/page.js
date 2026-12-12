import Link from "next/link";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import { REHBERLER, REHBER_TARIHI } from "@/lib/rehberler";

export const metadata = {
  title: "Hukuki Rehberler",
  description:
    "Kira, iş hukuku ve tüketici haklarında kısa, anlaşılır rehberler. Genel bilgilendirme amaçlıdır; hukuki görüş değildir.",
  alternates: { canonical: "/rehber" },
};

export default function RehberListesi() {
  return (
    <YasalSayfaShell baslik="Hukuki Rehberler" guncellemeTarihi={REHBER_TARIHI}>
      <p>
        Günlük hayatta sık karşılaşılan hukuki konular için kısa rehberler. Bu yazılar genel bilgilendirme
        amaçlıdır ve hukuki görüş niteliği taşımaz. Hukukim hukuki hizmet vermez; hukuki hizmeti platformda yer
        alan bağımsız avukatlar sunar.
      </p>
      <ul className="!list-none !pl-0">
        {REHBERLER.map((r) => (
          <li key={r.slug} className="!mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-turkuaz">{r.alan}</p>
            <Link href={`/rehber/${r.slug}`} className="mt-1 block text-base font-bold text-white hover:underline">
              {r.baslik}
            </Link>
            <p className="!mt-1 text-sm text-white/60">{r.ozet}</p>
          </li>
        ))}
      </ul>
    </YasalSayfaShell>
  );
}
