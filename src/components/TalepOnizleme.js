"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import GorusmeSekliEtiketi from "@/components/GorusmeSekliEtiketi";
import GuvenNotu from "@/components/GuvenNotu";
import { IconKonum, IconUzmanlik, IconYildirim } from "@/components/icons";

// Doğrulanmamış avukata havuzdan tek bir talebin özetini (müvekkil bilgisi olmadan) ve kilitli talep sayısını gösterir.
export default function TalepOnizleme() {
  const [veri, setVeri] = useState(null);

  useEffect(() => {
    let iptalEdildi = false;
    supabase.rpc("avukat_talep_onizleme").then(({ data }) => {
      if (!iptalEdildi) setVeri(data ?? { onizleme: null, toplam: 0 });
    });
    return () => {
      iptalEdildi = true;
    };
  }, []);

  if (!veri || !veri.onizleme) return null;

  const { onizleme: talep, toplam } = veri;
  const kilitli = Math.max(toplam - 1, 0);

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-white">Şu an havuzda bekleyen bir talep</p>

      <div className={`rounded-xl border bg-gece-yuzey p-5 ${talep.acil ? "border-red-500/40" : "border-white/10"}`}>
        {talep.acil && (
          <span className="mb-1.5 inline-flex items-center gap-1 rounded-md bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-400">
            <IconYildirim className="h-3.5 w-3.5" />
            ACİL
          </span>
        )}
        <p className="font-semibold text-white">{talep.konu}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/60">
          <span className="flex items-center gap-1">
            <IconKonum className="h-3.5 w-3.5" />
            {talep.hedef_sehir}
          </span>
          <span className="flex items-center gap-1">
            <IconUzmanlik className="h-3.5 w-3.5" />
            {talep.hedef_uzmanlik_alani}
          </span>
          <GorusmeSekliEtiketi deger={talep.gorusme_sekli} />
          {talep.paket_dakika && <span className="font-semibold text-turkuaz">{talep.paket_dakika} dk</span>}
        </p>
        {talep.aciklama_ozet && (
          <p className="mt-3 rounded-lg bg-white/5 p-3 text-sm text-white/70">{talep.aciklama_ozet}</p>
        )}
        <p className="mt-3 text-xs text-white/40">
          Müvekkilin bilgileri gizlidir. Talebi üstlenmek ve müvekkille görüşmek için hesabının doğrulanması gerekir.
        </p>
      </div>

      {kilitli > 0 && (
        <p className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-sm text-white/60">
          🔒 Havuzda {kilitli} talep daha var. Hesabını doğrulayınca hepsini görebilir ve üstlenebilirsin.
        </p>
      )}

      <GuvenNotu />

      <Link
        href="/avukat/profil#kimlik-dogrulama"
        className="w-fit rounded-md bg-turkuaz px-5 py-2.5 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
      >
        Doğrulamayı Tamamla ve Talepleri Aç
      </Link>
    </section>
  );
}
