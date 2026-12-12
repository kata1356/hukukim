"use client";

import { useState } from "react";
import { Alan, GIRDI, Sonuc, AvukatButonu, BilgiNotu, paraYaz, sayiOku, Uyari } from "./HesapOrtak";

export default function KiraHesap() {
  const [kira, setKira] = useState("");
  const [oran, setOran] = useState("");
  const [sonuc, setSonuc] = useState(null);
  const [hata, setHata] = useState("");

  function hesapla(e) {
    e.preventDefault();
    const k = sayiOku(kira);
    const o = sayiOku(oran);
    if (!(k > 0) || !(o >= 0)) {
      setHata("Mevcut kirayı ve TÜFE oranını sayı olarak gir.");
      setSonuc(null);
      return;
    }
    setHata("");
    const yeni = k * (1 + o / 100);
    setSonuc({ yeni, artis: yeni - k, o });
  }

  return (
    <div className="not-prose space-y-4">
      <form onSubmit={hesapla} className="space-y-4 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
        <Alan etiket="Mevcut aylık kira (TL)">
          <input className={GIRDI} inputMode="decimal" value={kira} onChange={(e) => setKira(e.target.value)} placeholder="Örn. 20.000" />
        </Alan>
        <Alan
          etiket="TÜFE 12 aylık ortalama değişim oranı (%)"
          ipucu="Kira yenileme ayından bir önceki ay için TÜİK'in açıkladığı '12 aylık ortalamalara göre değişim' oranını gir (tüik.gov.tr, Tüketici Fiyat Endeksi bülteni)."
        >
          <input className={GIRDI} inputMode="decimal" value={oran} onChange={(e) => setOran(e.target.value)} placeholder="Örn. 30,12" />
        </Alan>
        {hata && <Uyari>{hata}</Uyari>}
        <button type="submit" className="rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak">
          Hesapla
        </button>
      </form>

      {sonuc && (
        <>
          <Sonuc
            satirlar={[
              ["Mevcut kira", paraYaz(kira ? sayiOku(kira) : 0)],
              ["Uygulanan oran", `%${sonuc.o.toLocaleString("tr-TR")}`],
              ["Artış tutarı", paraYaz(sonuc.artis)],
              ["Yasal üst sınır ile yeni kira", paraYaz(sonuc.yeni), true],
            ]}
            not="Bu tutar, kiranın artırılabileceği en yüksek tutardır. Kira sözleşmesinde daha düşük bir artış oranı yazıyorsa o oran geçerlidir."
          />
          <AvukatButonu href="/hukuk-alanlari/kira" alanAdi="Kira hukuku" />
        </>
      )}
      <BilgiNotu />
    </div>
  );
}
