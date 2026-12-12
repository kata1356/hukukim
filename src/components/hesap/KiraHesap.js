"use client";

import { useState } from "react";
import { Alan, GIRDI, Sonuc, AvukatButonu, BilgiNotu, paraYaz, sayiOku, Uyari } from "./HesapOrtak";
import { KIRA_TUFE_12_AY_ORTALAMA } from "@/lib/hesapParametreleri";

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
function ayAdi(anahtar) {
  const [y, a] = anahtar.split("-");
  return `${AYLAR[Number(a) - 1]} ${y}`;
}

export default function KiraHesap() {
  const [kira, setKira] = useState("");
  const [oran, setOran] = useState("");
  const [ay, setAy] = useState("");
  const tablodaVar = ay && ay !== "diger" && ay in KIRA_TUFE_12_AY_ORTALAMA;
  const elleGir = ay === "diger";
  const [sonuc, setSonuc] = useState(null);
  const [hata, setHata] = useState("");

  function hesapla(e) {
    e.preventDefault();
    const k = sayiOku(kira);
    const o = tablodaVar ? KIRA_TUFE_12_AY_ORTALAMA[ay] : sayiOku(oran);
    if (!(k > 0) || !(o >= 0)) {
      setHata(ay ? "Mevcut kirayı ve TÜFE oranını sayı olarak gir." : "Kira yenileme ayını seç.");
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
        <Alan etiket="Kira yenileme ayı" ipucu="Oran her ay TÜİK'in enflasyon açıklamasıyla (ayın 3'ü civarı) güncellenir.">
          <select className={GIRDI} value={ay} onChange={(e) => setAy(e.target.value)}>
            <option value="">Ay seç</option>
            {Object.keys(KIRA_TUFE_12_AY_ORTALAMA).map((k) => (
              <option key={k} value={k}>{ayAdi(k)}</option>
            ))}
            <option value="diger">Başka bir ay (oranı kendim gireceğim)</option>
          </select>
        </Alan>
        {tablodaVar && (
          <Alan etiket="TÜFE 12 aylık ortalama değişim oranı (%)" ipucu="TÜİK Tüketici Fiyat Endeksi bülteninden, 12 aylık ortalamalara göre değişim oranı.">
            <input className={GIRDI} value={String(KIRA_TUFE_12_AY_ORTALAMA[ay]).replace(".", ",")} readOnly />
          </Alan>
        )}
        {elleGir && (
          <Alan
            etiket="TÜFE 12 aylık ortalama değişim oranı (%)"
            ipucu="Bu ay tabloda yok. Kira yenileme ayından bir önceki ay için TÜİK'in açıkladığı 'TÜFE 12 aylık ortalamalara göre değişim' oranını gir (tuik.gov.tr)."
          >
            <input className={GIRDI} inputMode="decimal" value={oran} onChange={(e) => setOran(e.target.value)} placeholder="Örn. 31,13" />
          </Alan>
        )}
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
