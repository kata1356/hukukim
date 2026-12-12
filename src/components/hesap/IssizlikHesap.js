"use client";

import { useState } from "react";
import { Alan, GIRDI, Sonuc, AvukatButonu, BilgiNotu, paraYaz, sayiOku, Uyari } from "./HesapOrtak";
import { HESAP_PARAMETRELERI as P, gecerlilikBitti } from "@/lib/hesapParametreleri";

export default function IssizlikHesap() {
  const [kazanc, setKazanc] = useState("");
  const [prim, setPrim] = useState("600");
  const [asgari, setAsgari] = useState(String(P.asgariUcretBrut.deger).replace(".", ","));
  const [sonuc, setSonuc] = useState(null);
  const [hata, setHata] = useState("");
  const bitti = gecerlilikBitti(P.asgariUcretBrut);

  function hesapla(e) {
    e.preventDefault();
    const k = sayiOku(kazanc);
    const a = sayiOku(asgari);
    if (!(k > 0) || !(a > 0)) {
      setHata("Aylık brüt kazancı ve brüt asgari ücreti sayı olarak gir.");
      setSonuc(null);
      return;
    }
    setHata("");
    const gunlukOdenek = (k / 30) * P.issizlikOran;
    const tavanAylik = a * P.issizlikTavanOrani;
    const aylikBrut = Math.min(gunlukOdenek * 30, tavanAylik);
    const damga = aylikBrut * P.damgaVergisiOrani;
    const gun = Number(prim) >= 1080 ? 300 : Number(prim) >= 900 ? 240 : 180;
    setSonuc({ aylikBrut, damga, aylikNet: aylikBrut - damga, gun, tavanUygulandi: gunlukOdenek * 30 > tavanAylik, tavanAylik });
  }

  return (
    <div className="not-prose space-y-4">
      <form onSubmit={hesapla} className="space-y-4 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
        <Alan etiket="Son 4 ayın ortalama aylık brüt kazancı (TL)" ipucu="İşten ayrılmadan önceki son 4 aydaki prime esas brüt kazancının ortalaması.">
          <input className={GIRDI} inputMode="decimal" value={kazanc} onChange={(e) => setKazanc(e.target.value)} placeholder="Örn. 40.000" />
        </Alan>
        <Alan etiket="Son 3 yıldaki toplam prim ödeme günü">
          <select className={GIRDI} value={prim} onChange={(e) => setPrim(e.target.value)}>
            <option value="600">600 - 899 gün</option>
            <option value="900">900 - 1079 gün</option>
            <option value="1080">1080 gün ve üzeri</option>
          </select>
        </Alan>
        <Alan
          etiket="Brüt asgari ücret (TL)"
          ipucu={`Varsayılan: ${paraYaz(P.asgariUcretBrut.deger)} (${P.asgariUcretBrut.gecerliBaslangic} - ${P.asgariUcretBrut.gecerliBitis}, kaynak: ${P.asgariUcretBrut.kaynak}). Ödenek tavanı bu tutarın %80'idir.`}
        >
          <input className={GIRDI} inputMode="decimal" value={asgari} onChange={(e) => setAsgari(e.target.value)} />
        </Alan>
        {bitti && <Uyari>Varsayılan asgari ücret {P.asgariUcretBrut.gecerliBitis} tarihine kadar geçerliydi. Güncel brüt asgari ücreti kendin girmelisin.</Uyari>}
        {hata && <Uyari>{hata}</Uyari>}
        <button type="submit" className="rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak">
          Hesapla
        </button>
      </form>

      {sonuc && (
        <>
          <Sonuc
            satirlar={[
              ["Aylık ödenek (brüt)", paraYaz(sonuc.aylikBrut)],
              ["Damga vergisi (binde 7,59)", paraYaz(sonuc.damga)],
              ["Aylık ödenek (net)", paraYaz(sonuc.aylikNet), true],
              ["Ödenek süresi", `${sonuc.gun} gün`],
            ]}
            not={`Ödenek, günlük kazancın %40'ı üzerinden hesaplanır ve aylık tutar brüt asgari ücretin %80'ini (${paraYaz(sonuc.tavanAylik)}) geçemez${sonuc.tavanUygulandi ? "; bu hesapta tavan uygulandı" : ""}. Ödenekten yalnızca damga vergisi kesilir. Ödenek için son 3 yılda en az 600 gün prim, son 120 gün kesintisiz sigortalılık, kendi istek ve kusuru dışında işsiz kalma ve ayrıldıktan sonraki 30 gün içinde İŞKUR'a başvuru gerekir.`}
          />
          <AvukatButonu href="/hukuk-alanlari/is" alanAdi="İş hukuku" />
        </>
      )}
      <BilgiNotu />
    </div>
  );
}
