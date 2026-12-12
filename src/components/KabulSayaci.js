"use client";

import { useEffect, useState } from "react";
import { KABUL_ZAMAN_ASIMI_DAKIKA } from "@/lib/kabulSuresi";

// Avukat talebi üstlendikten sonra görüşmenin başlaması için kalan süreyi gösterir.
// Süre dolarsa (ve görüşme başlamadıysa) talep havuza döner. Yalnızca genel havuz talepleri için geçerlidir.
export default function KabulSayaci({ talep, rol }) {
  const [simdi, setSimdi] = useState(() => Date.now());

  const gecerli = talep.tur === "genel" && talep.durum === "kabul" && !talep.gorusme_baslangic_zamani && talep.kabul_zamani;

  useEffect(() => {
    if (!gecerli) return;
    const aralik = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(aralik);
  }, [gecerli]);

  if (!gecerli) return null;

  const kalanSaniye = Math.max(0, Math.floor((Date.parse(talep.kabul_zamani) + KABUL_ZAMAN_ASIMI_DAKIKA * 60000 - simdi) / 1000));
  const dk = String(Math.floor(kalanSaniye / 60)).padStart(2, "0");
  const sn = String(kalanSaniye % 60).padStart(2, "0");
  const azKaldi = kalanSaniye <= 5 * 60;

  const metin =
    rol === "avukat"
      ? kalanSaniye === 0
        ? "Süre doldu. Görüşme başlamadıysa talep birazdan havuza döner."
        : "Müvekkile haber verildi. Görüşmeyi başlatıp müvekkilin odaya katılmasını bekle; süre içinde başlamazsa talep havuza döner."
      : kalanSaniye === 0
        ? "Süre doldu. Görüşmeye katılmadıysan talep birazdan havuza dönebilir."
        : "Avukatın hazır ve seni bekliyor. Görüşmeye hemen katıl; süre içinde başlamazsa talep başka bir avukata devredilebilir.";

  return (
    <div
      className={`mt-4 flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
        azKaldi ? "border-amber-500/30 bg-amber-500/10 text-amber-200" : "border-turkuaz/20 bg-turkuaz/5 text-white/80"
      }`}
    >
      <span className="font-mono text-lg font-bold tabular-nums">
        {dk}:{sn}
      </span>
      <span className="min-w-0 flex-1 text-xs leading-relaxed">{metin}</span>
    </div>
  );
}
