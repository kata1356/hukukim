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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-xl border border-white/10 bg-gece/95 p-4 text-sm text-white/80 shadow-2xl backdrop-blur sm:flex-row sm:items-center"
    >
      <p className="flex-1 leading-relaxed">
        Sitemiz zorunlu çerezleri kullanır. İzin verirsen reklam performansını ölçmek için Meta (Facebook/Instagram)
        ölçüm çerezlerini de kullanırız.{" "}
        <Link href="/cerez-politikasi" className="underline hover:text-white">
          Çerez Politikası
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => sec("ret")}
          className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"
        >
          Yalnızca zorunlu
        </button>
        <button
          type="button"
          onClick={() => sec("kabul")}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gece hover:bg-white/90"
        >
          Kabul et
        </button>
      </div>
    </div>
  );
}
