"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useCerezTercihi } from "@/lib/cerezTercihi";
import { META_PIXEL_ID } from "@/lib/metaPixel";

// Oturum, ödeme ve token içeren adresler ile giriş yapmış kullanıcı panelleri Meta'ya GÖNDERİLMEZ.
// Yalnızca herkese açık sayfalar ve avukat kayıt sayfası izlenir.
function izlenebilirMi(yol) {
  if (!yol) return false;
  const engelli = ["/admin", "/muvekkil", "/odeme", "/kayit-dogrulama", "/sifre-sifirla", "/sifremi-unuttum", "/api"];
  if (engelli.some((on) => yol === on || yol.startsWith(on + "/"))) return false;
  if (yol === "/avukat" || (yol.startsWith("/avukat/") && yol !== "/avukat/kayit")) return false;
  return true;
}

const KURULUM = `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
`;

// Meta Pixel yalnızca kullanıcı çerez çubuğunda "Kabul et" derse yüklenir.
export default function MetaPixel() {
  const yol = usePathname();
  const izin = useCerezTercihi() === "kabul";

  // Kurulum betiği çalışınca fbq tanımlanır; hazır olana kadar kısa aralıklarla bekler, sonra PageView gönderir.
  useEffect(() => {
    if (!izin || !izlenebilirMi(yol)) return;
    let deneme = 0;
    let zamanlayici;
    function gonder() {
      if (typeof window.fbq === "function") {
        window.fbq("track", "PageView");
      } else if (deneme++ < 40) {
        zamanlayici = setTimeout(gonder, 250);
      }
    }
    gonder();
    return () => clearTimeout(zamanlayici);
  }, [izin, yol]);

  if (!izin) return null;

  return (
    <Script
      id="meta-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: KURULUM }}
    />
  );
}
