"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminShell from "@/components/AdminShell";
import Spinner from "@/components/Spinner";

const VARSAYILAN_KONU = "Hukukim: yeni müvekkiller ilk 5 dakika ücretsiz görüşüyor";
const VARSAYILAN_METIN =
  "Hukukim'de müvekkil tarafını yeniden kurduk. Yeni müvekkiller artık ilk 5 dakikayı ücretsiz, görüntülü olarak bir avukatla yapabiliyor.\n\n" +
  "Talep açıldığında alanına ve şehrine uyan avukatlara bildirim gidiyor; talebi ilk üstlenen avukat görüşmeye bağlanıyor. " +
  "İlk 5 dakika sana yeni bir müvekkille tanışma fırsatı: görüşme iyi giderse müvekkil seninle devam edebilir.\n\n" +
  "Panelini ve bildirimlerini açık tut. Gece gelen talepleri sabah da üstlenebilirsin.";

async function istek(yontem, govde) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const yanit = await fetch("/api/admin/avukat-duyuru", {
    method: yontem,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
    body: govde ? JSON.stringify(govde) : undefined,
  });
  return { ok: yanit.ok, sonuc: await yanit.json().catch(() => ({})) };
}

export default function AdminDuyuru() {
  const [konu, setKonu] = useState(VARSAYILAN_KONU);
  const [metin, setMetin] = useState(VARSAYILAN_METIN);
  const [sayi, setSayi] = useState(null);
  const [onayBekliyor, setOnayBekliyor] = useState(false);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [mesaj, setMesaj] = useState(null);
  const [hata, setHata] = useState(null);

  useEffect(() => {
    istek("GET").then(({ ok, sonuc }) => ok && setSayi(sonuc.sayi));
  }, []);

  async function gonder(test) {
    setHata(null);
    setMesaj(null);
    setGonderiliyor(true);
    const { ok, sonuc } = await istek("POST", { konu, metin, test });
    setGonderiliyor(false);
    setOnayBekliyor(false);
    if (!ok) {
      setHata(sonuc.hata ?? "Gönderilemedi.");
      return;
    }
    setMesaj(
      test
        ? "Test e-postası senin adresine gönderildi."
        : `${sonuc.gonderilen} avukata gönderildi${sonuc.basarisiz ? `, ${sonuc.basarisiz} gönderim başarısız` : ""}. Sonuçlar "Gönderilen E-postalar" sayfasında.`
    );
  }

  const alan = "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-turkuaz";

  return (
    <AdminShell baslik="Avukatlara Duyuru" aciklama="Doğrulanmış tüm avukatlara e-posta gönder. Önce kendine test gönder.">
      <div className="flex max-w-2xl flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/70">
          Konu
          <input className={alan} value={konu} onChange={(e) => setKonu(e.target.value)} maxLength={150} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/70">
          Mesaj (başına &quot;Merhaba [ad],&quot; ve sonuna &quot;Hukukim Ekibi&quot; otomatik eklenir)
          <textarea className={alan} rows={12} value={metin} onChange={(e) => setMetin(e.target.value)} maxLength={5000} />
        </label>

        {hata && <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">{hata}</p>}
        {mesaj && <p className="rounded-lg bg-green-500/10 px-4 py-2.5 text-sm text-green-400 ring-1 ring-green-500/20">{mesaj}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={gonderiliyor}
            onClick={() => gonder(true)}
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50"
          >
            Kendime test gönder
          </button>

          {!onayBekliyor ? (
            <button
              type="button"
              disabled={gonderiliyor || !sayi}
              onClick={() => setOnayBekliyor(true)}
              className="rounded-full bg-turkuaz px-5 py-2.5 text-sm font-bold text-gece disabled:opacity-50"
            >
              {sayi === null ? "Sayılıyor..." : `Doğrulanmış ${sayi} avukata gönder`}
            </button>
          ) : (
            <>
              <span className="text-sm text-amber-300">{sayi} avukata gerçekten gönderilsin mi?</span>
              <button
                type="button"
                disabled={gonderiliyor}
                onClick={() => gonder(false)}
                className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-gece disabled:opacity-50"
              >
                {gonderiliyor ? <Spinner className="h-4 w-4" /> : "Evet, gönder"}
              </button>
              <button type="button" onClick={() => setOnayBekliyor(false)} className="text-sm text-white/60 underline">
                Vazgeç
              </button>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
