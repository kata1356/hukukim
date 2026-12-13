"use client";

import Link from "next/link";

// Avukat panelinde üstte görünen uyarı: üstlenilmeyi bekleyen talep varsa belirgin şekilde gösterir.
export default function CevapBekleyenUyari({ sayi, href = "/avukat/talepler" }) {
  if (!sayi || sayi < 1) return null;
  return (
    <Link
      href={href}
      role="alert"
      className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-100 transition hover:bg-red-500/25"
    >
      <span>Cevap bekleyen {sayi} talebiniz var</span>
      <span className="rounded-full bg-red-500 px-3 py-1 text-xs text-white">Görüntüle</span>
    </Link>
  );
}
