"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import GenelTalepFormu from "@/components/GenelTalepFormu";
import DogrulamaRozeti from "@/components/DogrulamaRozeti";

// Alan açılış sayfası: o alanda çalışan onaylı avukatlar (her yüklemede rastgele sıra) ve talep formu.
// Giriş yapmış müvekkil için form alan seçili açılır; değilse kayıt bağlantısı gösterilir.
export default function AlanAcilis({ alan, baslik }) {
  const router = useRouter();
  const [avukatlar, setAvukatlar] = useState(null);
  const [profil, setProfil] = useState(null);

  useEffect(() => {
    let iptal = false;
    async function yukle() {
      const { data } = await supabase
        .from("avukatlar")
        .select("id, ad_soyad, sehir, baro_sicil_no, uzmanlik_alanlari, dogrulanmis")
        .eq("dogrulanmis", true)
        .contains("uzmanlik_alanlari", [alan]);
      const liste = [...(data ?? [])];
      for (let i = liste.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [liste[i], liste[j]] = [liste[j], liste[i]];
      }
      if (!iptal) setAvukatlar(liste);

      const { data: oturum } = await supabase.auth.getUser();
      if (oturum?.user) {
        const { data: muvekkil } = await supabase.from("muvekkiller").select("*").eq("id", oturum.user.id).maybeSingle();
        if (!iptal && muvekkil) setProfil(muvekkil);
      }
    }
    yukle();
    return () => {
      iptal = true;
    };
  }, [alan]);

  return (
    <div className="not-prose mt-8 space-y-8">
      <section>
        <h2 className="text-lg font-bold text-white">{baslik} alanında çalışan avukatlar</h2>
        {avukatlar === null ? (
          <p className="mt-3 text-sm text-white/50">Yükleniyor...</p>
        ) : avukatlar.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">
            Bu alanda baro sicili doğrulanmış avukatlar burada listelenir. Talebini gönderdiğinde alanda çalışan avukatlar
            haberdar edilir.
          </p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {avukatlar.map((a) => (
              <li key={a.id} className="rounded-xl border border-white/10 bg-gece-yuzey p-4">
                <p className="font-semibold text-white">{a.ad_soyad}</p>
                <p className="text-xs text-white/50">{a.sehir}</p>
                {a.baro_sicil_no && <p className="mt-1 text-xs text-white/50">Baro sicil no: {a.baro_sicil_no}</p>}
                <div className="mt-1.5">
                  <DogrulamaRozeti dogrulanmis={a.dogrulanmis} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-white">Talebini gönder</h2>
        {profil ? (
          <div className="mt-3 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
            <GenelTalepFormu
              muvekkilProfil={profil}
              ilkGorusmeMi={false}
              baslangicAlan={alan}
              onKapat={() => router.push("/muvekkil/panel")}
              onBasarili={(talepId) => router.push(`/muvekkil/panel?talep=${talepId}`)}
            />
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-white/10 bg-gece-yuzey p-5">
            <p className="text-sm text-white/70">Talep göndermek için kısa bir kayıt yeterli (üç alan, bir dakika).</p>
            <Link
              href="/muvekkil/kayit"
              className="mt-4 inline-flex rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
            >
              Kaydol ve Talep Gönder
            </Link>
            <p className="mt-3 text-xs text-white/50">
              Zaten üye misin? <Link href="/giris" className="text-turkuaz">Giriş yap</Link>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
