"use client";

import Link from "next/link";

export const GIRDI = "w-full rounded-xl border border-white/15 bg-gece-yuzey px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-turkuaz";

export function paraYaz(sayi) {
  return `${Number(sayi).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
}

// "33.030,00", "33030", "33030,5", "33030.5" biçimlerini sayıya çevirir. Geçersizse NaN.
export function sayiOku(metin) {
  let s = String(metin ?? "").trim().replace(/\s/g, "");
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export function Alan({ etiket, ipucu, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-white">{etiket}</span>
      <div className="mt-1.5">{children}</div>
      {ipucu && <span className="mt-1 block text-xs leading-relaxed text-white/50">{ipucu}</span>}
    </label>
  );
}

export function Uyari({ children }) {
  return <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">{children}</p>;
}

export function Sonuc({ satirlar, not }) {
  return (
    <div className="rounded-2xl border border-turkuaz/30 bg-turkuaz/5 p-5">
      <dl className="space-y-2.5">
        {satirlar.map(([ad, deger, vurgu]) => (
          <div key={ad} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-white/70">{ad}</dt>
            <dd className={vurgu ? "text-lg font-extrabold text-turkuaz" : "text-sm font-bold text-white"}>{deger}</dd>
          </div>
        ))}
      </dl>
      {not && <p className="mt-4 text-xs leading-relaxed text-white/50">{not}</p>}
    </div>
  );
}

export function AvukatButonu({ href, alanAdi }) {
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
      <p className="text-sm font-bold text-white">Sonucu doğrulatmak veya durumunu anlatmak ister misin?</p>
      <p className="mt-1 text-xs leading-relaxed text-white/60">
        {alanAdi} alanında çalışan baro kayıtlı bağımsız avukatları gör, talebini gönder. Ücret ödeme öncesinde gösterilir.
      </p>
      <Link href={href} className="mt-3 inline-flex rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak">
        Durumunu bir avukata anlat
      </Link>
    </div>
  );
}

export function BilgiNotu() {
  return (
    <p className="mt-4 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/50">
      Bu hesaplama bilgilendirme amaçlıdır, hukuki görüş değildir. Hukukim hukuki hizmet vermez; hukuki hizmeti platformdaki bağımsız avukatlar sunar.
      Gerçek tutar, somut olayın ayrıntılarına göre değişebilir.
    </p>
  );
}
