"use client";

import Link from "next/link";
import { cerezTercihiniKaydet, useCerezTercihi } from "@/lib/cerezTercihi";

// Zorunlu çerezler her zaman kullanılır. Reklam ölçümü (Meta Pixel) yalnızca "Kabul et" ile açılır.
export default function CerezBilgilendirme() {
  const tercih = useCerezTercihi();

  function sec(deger) {
    cerezTercihiniKaydet(deger);
  }

  if (tercih !== "yok") return null;

  return (
    <div
      role="region"
      aria-label="Çerez tercihleri"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-2xl flex-row items-center gap-2 border-t border-white/10 bg-gece/95 px-3 py-1.5 text-[11px] text-white/80 shadow-2xl backdrop-blur sm:inset-x-3 sm:bottom-3 sm:gap-3 sm:rounded-xl sm:border sm:p-4 sm:text-sm"
    >
      <p className="min-w-0 flex-1 leading-tight sm:leading-relaxed">
        <span className="sm:hidden">Reklam ölçüm çerezleri için iznin gerekir.</span>
        <span className="hidden sm:inline">
          Sitemiz zorunlu çerezleri kullanır. İzin verirsen reklam performansını ölçmek için Meta (Facebook/Instagram)
          ölçüm çerezlerini de kullanırız.
        </span>{" "}
        <Link href="/cerez-politikasi" className="underline hover:text-white">
          Çerez Politikası
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => sec("ret")}
          className="shrink-0 rounded-lg border border-white/20 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/10 sm:px-4 sm:py-2 sm:text-sm"
        >
          <span className="sm:hidden">Zorunlu</span>
          <span className="hidden sm:inline">Yalnızca zorunlu</span>
        </button>
        <button
          type="button"
          onClick={() => sec("kabul")}
          className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gece hover:bg-white/90 sm:px-4 sm:py-2 sm:text-sm"
        >
          <span className="sm:hidden">Kabul</span>
          <span className="hidden sm:inline">Kabul et</span>
        </button>
      </div>
    </div>
  );
}
