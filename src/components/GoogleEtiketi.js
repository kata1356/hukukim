"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useCerezTercihi } from "@/lib/cerezTercihi";
import { GOOGLE_ADS_ID } from "@/lib/googleEtiketi";

// Oturum, ödeme ve token içeren adresler ile giriş yapmış kullanıcı panelleri Google'a GÖNDERİLMEZ (MetaPixel ile aynı kural).
function izlenebilirMi(yol) {
  if (!yol) return false;
  const engelli = ["/admin", "/muvekkil", "/odeme", "/kayit-dogrulama", "/sifre-sifirla", "/sifremi-unuttum", "/api"];
  if (engelli.some((on) => yol === on || yol.startsWith(on + "/"))) return false;
  if (yol === "/avukat" || (yol.startsWith("/avukat/") && yol !== "/avukat/kayit")) return false;
  return true;
}

const KURULUM = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GOOGLE_ADS_ID}', { send_page_view: false, allow_enhanced_conversions: false });
`;

// Google etiketi yalnızca kullanıcı çerez çubuğunda "Kabul et" derse yüklenir.
export default function GoogleEtiketi() {
  const yol = usePathname();
  const izin = useCerezTercihi() === "kabul";

  useEffect(() => {
    if (!izin || !izlenebilirMi(yol)) return;
    let deneme = 0;
    let zamanlayici;
    function gonder() {
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", { page_path: yol });
      } else if (deneme++ < 40) {
        zamanlayici = setTimeout(gonder, 250);
      }
    }
    gonder();
    return () => clearTimeout(zamanlayici);
  }, [izin, yol]);

  if (!izin) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
      <Script id="google-etiketi" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: KURULUM }} />
    </>
  );
}
