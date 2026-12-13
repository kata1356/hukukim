import Link from "next/link";
import { notFound } from "next/navigation";
import YasalSayfaShell from "@/components/YasalSayfaShell";
import { REHBERLER, REHBER_TARIHI, rehberBul } from "@/lib/rehberler";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return REHBERLER.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const rehber = rehberBul(slug);
  if (!rehber) return {};
  return {
    title: rehber.baslik,
    description: rehber.ozet,
    alternates: { canonical: `/rehber/${rehber.slug}` },
    openGraph: { title: rehber.baslik, description: rehber.ozet, url: `${SITE_URL}/rehber/${rehber.slug}` },
  };
}

export default async function RehberSayfasi({ params }) {
  const { slug } = await params;
  const rehber = rehberBul(slug);
  if (!rehber) notFound();

  const diger = REHBERLER.filter((r) => r.slug !== rehber.slug);

  const yapilandirilmisVeri = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: rehber.baslik,
    description: rehber.ozet,
    datePublished: "2026-12-12",
    dateModified: "2026-12-12",
    inLanguage: "tr",
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/rehber/${rehber.slug}` },
    image: `${SITE_URL}/opengraph-image`,
    author: { "@type": "Organization", name: "Hukukim", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "Hukukim",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-full.png` },
    },
  };

  return (
    <YasalSayfaShell baslik={rehber.baslik} guncellemeTarihi={REHBER_TARIHI}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(yapilandirilmisVeri) }} />

      <p className="rounded-lg bg-white/5 px-4 py-3 text-xs text-white/60">
        Bu yazı genel bilgilendirme amaçlıdır, hukuki görüş değildir. Her olayın koşulları farklıdır. Hukukim hukuki
        hizmet vermez; hukuki hizmeti platformda yer alan bağımsız avukatlar sunar.
      </p>

      {rehber.bolumler.map((bolum) => (
        <section key={bolum.baslik}>
          <h2>{bolum.baslik}</h2>
          {(bolum.paragraflar ?? []).map((p) => (
            <p key={p}>{p}</p>
          ))}
          {bolum.liste && (
            <ul>
              {bolum.liste.map((madde) => (
                <li key={madde}>{madde}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div className="mt-10 rounded-2xl border border-turkuaz/30 bg-turkuaz/5 p-5">
        <p className="!mt-0 text-base font-bold text-white">Durumunu bir avukata anlatmak ister misin?</p>
        <p className="!mt-2 text-sm text-white/70">
          Baro kayıtlı bağımsız avukatlarla tarayıcından görüntülü görüşebilirsin. Ücret ve süre görüşmeden önce
          gösterilir.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {rehber.alanSlug ? (
            <Link
              href={`/hukuk-alanlari/${rehber.alanSlug}`}
              className="rounded-full bg-turkuaz px-5 py-2.5 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
            >
              Durumunu bir avukata anlat
            </Link>
          ) : (
            <Link
              href="/muvekkil/kayit"
              className="rounded-full bg-turkuaz px-5 py-2.5 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
            >
              Ücretsiz kaydol ve avukata sor
            </Link>
          )}
          {rehber.arac && (
            <Link
              href={rehber.arac.href}
              className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
            >
              {rehber.arac.ad}
            </Link>
          )}
          <Link
            href="/acil-avukat"
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
          >
            Acil talep aç
          </Link>
        </div>
      </div>

      <h2>Diğer rehberler</h2>
      <ul>
        {diger.map((r) => (
          <li key={r.slug}>
            <Link href={`/rehber/${r.slug}`} className="text-turkuaz hover:underline">
              {r.baslik}
            </Link>
          </li>
        ))}
      </ul>
    </YasalSayfaShell>
  );
}
