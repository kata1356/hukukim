"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useCerezTercihi } from "@/lib/cerezTercihi";

// Microsoft Clarity (oturum kaydı ve ısı haritası): yalnızca çerez çubuğunda "Kabul et" denirse ve proje kimliği tanımlıysa yüklenir.
// Proje kimliği NEXT_PUBLIC_CLARITY_ID ortam değişkeninden okunur. Tüm sayfa içeriği ve form alanları maskelidir
// (layout'taki data-clarity-mask="True"; ayrıca Clarity panelinde Ayarlar > Maskeleme > Strict seçilmelidir).
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

// Giriş yapmış kullanıcı panelleri, ödeme ve token içeren adresler izlenmez. Kayıt ve giriş sayfaları (alanlar maskeli) izlenir.
function izlenebilirMi(yol) {
  if (!yol) return false;
  if (yol === "/muvekkil/kayit" || yol === "/giris") return true;
  const engelli = ["/admin", "/muvekkil", "/odeme", "/kayit-dogrulama", "/sifre-sifirla", "/sifremi-unuttum", "/api"];
  if (engelli.some((on) => yol === on || yol.startsWith(on + "/"))) return false;
  if (yol === "/avukat" || yol.startsWith("/avukat/")) return false;
  return true;
}

export default function ClarityEtiketi() {
  const yol = usePathname();
  const izin = useCerezTercihi() === "kabul";
  if (!CLARITY_ID || !izin || !izlenebilirMi(yol)) return null;

  const kurulum = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});
window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});`;

  return <Script id="clarity-etiketi" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: kurulum }} />;
}
