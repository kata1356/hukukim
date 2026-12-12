"use client";

import { useState } from "react";
import { Alan, GIRDI, Sonuc, AvukatButonu, BilgiNotu, paraYaz, sayiOku, Uyari } from "./HesapOrtak";
import { HESAP_PARAMETRELERI as P, gecerlilikBitti } from "@/lib/hesapParametreleri";

// Başlangıç ve bitiş tarihi arasındaki süreyi tam yıl / ay / gün olarak verir.
function sureHesapla(bas, bit) {
  let y = bit.getFullYear() - bas.getFullYear();
  let a = bit.getMonth() - bas.getMonth();
  let g = bit.getDate() - bas.getDate();
  if (g < 0) {
    a -= 1;
    g += new Date(bit.getFullYear(), bit.getMonth(), 0).getDate();
  }
  if (a < 0) {
    y -= 1;
    a += 12;
  }
  return { y, a, g };
}

function ihbarHaftasi(y, a, g) {
  const ay = y * 12 + a + g / 30;
  if (ay < 6) return 2;
  if (ay < 18) return 4;
  if (ay < 36) return 6;
  return 8;
}

export default function KidemHesap() {
  const [giris, setGiris] = useState("");
  const [cikis, setCikis] = useState("");
  const [ucret, setUcret] = useState("");
  const [tavan, setTavan] = useState(String(P.kidemTavani.deger).replace(".", ","));
  const [sonuc, setSonuc] = useState(null);
  const [hata, setHata] = useState("");
  const bitti = gecerlilikBitti(P.kidemTavani);

  function hesapla(e) {
    e.preventDefault();
    const u = sayiOku(ucret);
    const t = sayiOku(tavan);
    const bas = giris ? new Date(`${giris}T00:00:00`) : null;
    const bit = cikis ? new Date(`${cikis}T00:00:00`) : null;
    if (!bas || !bit || bit < bas) {
      setHata("İşe giriş ve çıkış tarihlerini doğru gir (çıkış, girişten sonra olmalı).");
      setSonuc(null);
      return;
    }
    if (!(u > 0) || !(t > 0)) {
      setHata("Aylık brüt ücreti ve kıdem tazminatı tavanını sayı olarak gir.");
      setSonuc(null);
      return;
    }
    setHata("");
    // Çıkış günü dahil edilir (son gün de çalışılmış sayılır).
    const sonGun = new Date(bit);
    sonGun.setDate(sonGun.getDate() + 1);
    const { y, a, g } = sureHesapla(bas, sonGun);
    const yilOlarak = y + a / 12 + g / 365;
    const kidemHakki = y >= 1;
    const sinirliUcret = Math.min(u, t);
    const kidemBrut = kidemHakki ? sinirliUcret * yilOlarak : 0;
    const damga = kidemBrut * P.damgaVergisiOrani;
    const hafta = ihbarHaftasi(y, a, g);
    const ihbarBrut = (u / 30) * 7 * hafta;
    setSonuc({ y, a, g, kidemHakki, kidemBrut, damga, kidemNet: kidemBrut - damga, hafta, ihbarBrut, tavanUygulandi: u > t });
  }

  return (
    <div className="not-prose space-y-4">
      <form onSubmit={hesapla} className="space-y-4 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Alan etiket="İşe giriş tarihi">
            <input type="date" className={GIRDI} value={giris} onChange={(e) => setGiris(e.target.value)} />
          </Alan>
          <Alan etiket="İşten çıkış tarihi">
            <input type="date" className={GIRDI} value={cikis} onChange={(e) => setCikis(e.target.value)} />
          </Alan>
        </div>
        <Alan
          etiket="Aylık brüt ücret (TL)"
          ipucu="Çıplak ücretine düzenli olarak ödenen yol, yemek, ikramiye gibi yan ödemelerin aylık karşılığını ekle (giydirilmiş brüt ücret)."
        >
          <input className={GIRDI} inputMode="decimal" value={ucret} onChange={(e) => setUcret(e.target.value)} placeholder="Örn. 45.000" />
        </Alan>
        <Alan
          etiket="Kıdem tazminatı tavanı (TL)"
          ipucu={`Varsayılan: ${paraYaz(P.kidemTavani.deger)} (${P.kidemTavani.gecerliBaslangic} - ${P.kidemTavani.gecerliBitis} dönemi, kaynak: ${P.kidemTavani.kaynak}). Resmi genelgedeki tutarı kontrol edip değiştirebilirsin.`}
        >
          <input className={GIRDI} inputMode="decimal" value={tavan} onChange={(e) => setTavan(e.target.value)} />
        </Alan>
        {bitti && <Uyari>Varsayılan tavan {P.kidemTavani.gecerliBitis} tarihine kadar geçerliydi. Güncel tavanı kendin girmelisin.</Uyari>}
        {hata && <Uyari>{hata}</Uyari>}
        <button type="submit" className="rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak">
          Hesapla
        </button>
      </form>

      {sonuc && (
        <>
          <Sonuc
            satirlar={[
              ["Çalışma süresi", `${sonuc.y} yıl ${sonuc.a} ay ${sonuc.g} gün`],
              ["Kıdem tazminatı (brüt)", sonuc.kidemHakki ? paraYaz(sonuc.kidemBrut) : "1 yıldan az: kıdem tazminatı doğmaz"],
              ["Damga vergisi (binde 7,59)", sonuc.kidemHakki ? paraYaz(sonuc.damga) : "-"],
              ["Kıdem tazminatı (net)", sonuc.kidemHakki ? paraYaz(sonuc.kidemNet) : "-", true],
              ["İhbar süresi", `${sonuc.hafta} hafta`],
              ["İhbar tazminatı (brüt)", paraYaz(sonuc.ihbarBrut), true],
            ]}
            not={`Kıdem tazminatından yalnızca damga vergisi kesilir. İhbar tazminatından ayrıca gelir vergisi kesilir; tutar gelir vergisi dilimine göre değiştiği için net ihbar tazminatı gösterilmemiştir.${sonuc.tavanUygulandi ? " Ücretin tavanı aştığı için hesapta tavan tutarı esas alındı." : ""} Kıdem tazminatı her olayda doğmaz (ör. haklı neden olmadan kendi isteğiyle ayrılma); hak doğup doğmadığı somut olaya bağlıdır. İhbar tazminatı, ihbar süresine uyulmadan yapılan fesihlerde söz konusudur.`}
          />
          <AvukatButonu href="/hukuk-alanlari/is" alanAdi="İş hukuku" />
        </>
      )}
      <BilgiNotu />
    </div>
  );
}
