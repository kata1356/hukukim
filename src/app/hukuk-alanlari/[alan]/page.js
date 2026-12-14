import Link from "next/link";
import { notFound } from "next/navigation";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import AlanAcilis from "@/components/AlanAcilis";
import AlanTalepKutusu from "@/components/AlanTalepKutusu";
import { ACILIS_ALANLARI } from "@/lib/acilisAlanlari";

export function generateStaticParams() {
  return Object.keys(ACILIS_ALANLARI).map((alan) => ({ alan }));
}

export async function generateMetadata({ params }) {
  const { alan } = await params;
  const veri = ACILIS_ALANLARI[alan];
  if (!veri) return {};
  return {
    title: `${veri.baslik} | Avukata Danış`,
    description: veri.aciklama,
    alternates: { canonical: `/hukuk-alanlari/${alan}` },
  };
}

export default async function AlanSayfasi({ params }) {
  const { alan } = await params;
  const veri = ACILIS_ALANLARI[alan];
  if (!veri) notFound();

  return (
    <YasalSayfaShell baslik={veri.baslik} guncellemeTarihi="12 Aralık 2026">
      {/* Talep kutusu sayfanın en üstünde: mobilde kaydırmadan görünür. */}
      <AlanTalepKutusu alan={veri.alan} baslik={veri.baslik} />

      <p>{veri.aciklama}</p>

      <ul>
        {veri.konular.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      <p>
        Hukukim bir hukuk bürosu değildir, hukuki hizmet vermez; hukuki hizmeti platformdaki bağımsız
        avukatlar sunar. Görüşme tarayıcından görüntülü yapılır, ücret ödeme öncesinde gösterilir.
      </p>

      <AlanAcilis alan={veri.alan} baslik={veri.baslik} />

      <p>
        Diğer alanlar için <Link href="/hukuk-alanlari">hukuk alanları</Link> sayfasına bakabilirsin.
      </p>
    </YasalSayfaShell>
  );
}
