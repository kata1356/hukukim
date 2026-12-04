"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminShell from "@/components/AdminShell";
import Spinner from "@/components/Spinner";
import { DURUMLAR, VIDEO_BUCKET, DOSYA_UST_SINIR, EN_FAZLA_DOSYA, boyutYaz } from "@/lib/videoAtolyesi";

function zaman(iso) {
  return new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

async function jeton() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? "";
}

async function apiyeIstek(yol, govde) {
  const yanit = await fetch(yol, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await jeton()}` },
    body: JSON.stringify(govde),
  }).catch(() => null);
  const sonuc = await yanit?.json().catch(() => ({}));
  if (!yanit?.ok) throw new Error(sonuc?.hata ?? "İstek başarısız oldu.");
  return sonuc;
}

function IlerlemeCubugu({ yuzde, hata }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className={`h-full rounded-full transition-all duration-700 ${hata ? "bg-red-500" : "bg-vurgu"}`}
        style={{ width: `${Math.max(2, Math.min(100, yuzde ?? 0))}%` }}
      />
    </div>
  );
}

function IsKarti({ is, acik, onAc, onSil }) {
  const durum = DURUMLAR[is.durum] ?? DURUMLAR.yukleniyor;
  const [olaylar, setOlaylar] = useState([]);
  const [oynat, setOynat] = useState({});
  const [hata, setHata] = useState(null);

  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    supabase
      .from("video_is_olaylari")
      .select("id, durum, yuzde, mesaj, created_at")
      .eq("is_id", is.id)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (!iptal) setOlaylar(data ?? []);
      });
    const kanal = supabase
      .channel(`video-olay-${is.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "video_is_olaylari", filter: `is_id=eq.${is.id}` },
        (olay) => setOlaylar((onceki) => [...onceki, olay.new])
      )
      .subscribe();
    return () => {
      iptal = true;
      supabase.removeChannel(kanal);
    };
  }, [acik, is.id]);

  async function adresAl(dosya, indir) {
    setHata(null);
    try {
      const { url } = await apiyeIstek("/api/admin/video/indir", { yol: dosya.yol, indir });
      return url;
    } catch (e) {
      setHata(e.message);
      return null;
    }
  }

  async function izle(dosya) {
    const url = await adresAl(dosya, false);
    if (url) setOynat((o) => ({ ...o, [dosya.yol]: url }));
  }

  async function indirDosya(dosya) {
    const url = await adresAl(dosya, true);
    if (url) window.location.href = url;
  }

  return (
    <div className="rounded-xl border border-yonetim-kenar bg-yonetim-kutu-acik/30 p-4">
      <button type="button" onClick={onAc} className="w-full text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-white">{is.baslik}</p>
          <span className={`text-xs font-bold ${durum.sinif}`}>{durum.etiket}</span>
        </div>
        <div className="mt-3">
          <IlerlemeCubugu yuzde={is.yuzde} hata={is.durum === "hata"} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white/50">
          <span>{is.mesaj ?? ""}</span>
          <span>
            %{is.yuzde} · {zaman(is.updated_at)}
          </span>
        </div>
      </button>

      {acik && (
        <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
          {is.notlar && <p className="rounded-lg bg-white/5 p-3 text-sm text-white/70">Notun: {is.notlar}</p>}
          {hata && <p className="text-sm text-red-400">{hata}</p>}

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">Yüklediğin videolar</p>
            <ul className="space-y-1.5">
              {(is.girdiler ?? []).map((d) => (
                <li key={d.yol} className="flex items-center justify-between gap-2 text-sm text-white/70">
                  <span className="truncate">
                    {d.ad} <span className="text-white/40">{boyutYaz(d.boyut)}</span>
                  </span>
                  <button type="button" onClick={() => izle(d)} className="shrink-0 text-xs font-semibold text-vurgu hover:underline">
                    İzle
                  </button>
                </li>
              ))}
            </ul>
            {(is.girdiler ?? []).map((d) =>
              oynat[d.yol] ? <video key={d.yol} src={oynat[d.yol]} controls className="mt-3 max-h-96 rounded-lg" /> : null
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">Üretilen videolar</p>
            {(is.ciktilar ?? []).length === 0 ? (
              <p className="text-sm text-white/40">Henüz üretilmiş video yok.</p>
            ) : (
              <ul className="space-y-3">
                {is.ciktilar.map((d) => (
                  <li key={d.yol} className="text-sm text-white/80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {d.ad} <span className="text-white/40">{boyutYaz(d.boyut)}</span>
                      </span>
                      <span className="flex shrink-0 gap-3">
                        <button type="button" onClick={() => izle(d)} className="text-xs font-semibold text-vurgu hover:underline">
                          İzle
                        </button>
                        <button type="button" onClick={() => indirDosya(d)} className="text-xs font-semibold text-vurgu hover:underline">
                          İndir
                        </button>
                      </span>
                    </div>
                    {oynat[d.yol] && <video src={oynat[d.yol]} controls className="mt-2 max-h-96 rounded-lg" />}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">Aşama geçmişi (canlı)</p>
            {olaylar.length === 0 ? (
              <p className="text-sm text-white/40">Henüz kayıt yok.</p>
            ) : (
              <ol className="space-y-1.5 border-l border-white/10 pl-4">
                {olaylar.map((o) => (
                  <li key={o.id} className="text-sm text-white/70">
                    <span className="text-xs text-white/40">{zaman(o.created_at)}</span>{" "}
                    <span className={DURUMLAR[o.durum]?.sinif}>{DURUMLAR[o.durum]?.etiket ?? o.durum}</span>
                    {o.mesaj ? ` · ${o.mesaj}` : ""}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <button type="button" onClick={onSil} className="text-xs font-semibold text-red-400 hover:underline">
            Bu işi ve dosyalarını sil
          </button>
        </div>
      )}
    </div>
  );
}

export default function VideoAtolyesi() {
  const [isler, setIsler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [tabloYok, setTabloYok] = useState(false);
  const [acikId, setAcikId] = useState(null);

  const [baslik, setBaslik] = useState("");
  const [notlar, setNotlar] = useState("");
  const [dosyalar, setDosyalar] = useState([]);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [yuklemeDurumu, setYuklemeDurumu] = useState("");
  const [formHatasi, setFormHatasi] = useState(null);
  const dosyaGirdisi = useRef(null);

  const getir = useCallback(async () => {
    const { data, error } = await supabase.from("video_isleri").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) setTabloYok(true);
    else setIsler(data ?? []);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    let iptal = false;
    (async () => {
      const { data, error } = await supabase.from("video_isleri").select("*").order("created_at", { ascending: false }).limit(100);
      if (iptal) return;
      if (error) setTabloYok(true);
      else setIsler(data ?? []);
      setYukleniyor(false);
    })();
    const kanal = supabase
      .channel("video-isleri")
      .on("postgres_changes", { event: "*", schema: "public", table: "video_isleri" }, (olay) => {
        setIsler((onceki) => {
          if (olay.eventType === "DELETE") return onceki.filter((i) => i.id !== olay.old.id);
          const mevcut = onceki.some((i) => i.id === olay.new.id);
          if (mevcut) return onceki.map((i) => (i.id === olay.new.id ? olay.new : i));
          return [olay.new, ...onceki];
        });
      })
      .subscribe();
    return () => {
      iptal = true;
      supabase.removeChannel(kanal);
    };
  }, []);

  function dosyaSec(e) {
    const secilen = Array.from(e.target.files ?? []);
    setFormHatasi(null);
    if (secilen.length > EN_FAZLA_DOSYA) {
      setFormHatasi(`En fazla ${EN_FAZLA_DOSYA} video seçebilirsin.`);
      return;
    }
    const buyuk = secilen.find((d) => d.size > DOSYA_UST_SINIR);
    if (buyuk) {
      setFormHatasi(`${buyuk.name} çok büyük (en fazla 500 MB).`);
      return;
    }
    setDosyalar(secilen);
  }

  async function yukle(e) {
    e.preventDefault();
    setFormHatasi(null);
    if (!baslik.trim()) return setFormHatasi("Bir başlık yaz.");
    if (dosyalar.length === 0) return setFormHatasi("En az bir video seç.");

    setGonderiliyor(true);
    try {
      setYuklemeDurumu("İş oluşturuluyor...");
      const { isId, yuklemeler } = await apiyeIstek("/api/admin/video/yukle-baslat", {
        baslik,
        notlar,
        dosyalar: dosyalar.map((d) => ({ ad: d.name, boyut: d.size, tur: d.type })),
      });

      const yuklenenler = [];
      for (let i = 0; i < yuklemeler.length; i++) {
        setYuklemeDurumu(`Yükleniyor ${i + 1}/${yuklemeler.length}: ${dosyalar[i].name}`);
        const { error } = await supabase.storage
          .from(VIDEO_BUCKET)
          .uploadToSignedUrl(yuklemeler[i].yol, yuklemeler[i].token, dosyalar[i], { contentType: dosyalar[i].type || "video/mp4" });
        if (error) throw new Error(`${dosyalar[i].name} yüklenemedi: ${error.message}`);
        yuklenenler.push({ yol: yuklemeler[i].yol, ad: dosyalar[i].name, boyut: dosyalar[i].size });
      }

      setYuklemeDurumu("Tamamlanıyor...");
      await apiyeIstek("/api/admin/video/yukle-bitti", { isId, girdiler: yuklenenler });

      setBaslik("");
      setNotlar("");
      setDosyalar([]);
      if (dosyaGirdisi.current) dosyaGirdisi.current.value = "";
      setAcikId(isId);
      await getir();
    } catch (hata) {
      setFormHatasi(hata.message);
    }
    setYuklemeDurumu("");
    setGonderiliyor(false);
  }

  async function sil(isId) {
    if (!window.confirm("Bu iş ve tüm videoları kalıcı olarak silinsin mi?")) return;
    try {
      await apiyeIstek("/api/admin/video/sil", { isId });
      setAcikId(null);
      setIsler((onceki) => onceki.filter((i) => i.id !== isId));
    } catch (e) {
      setFormHatasi(e.message);
    }
  }

  return (
    <AdminShell
      baslik="Video Atölyesi"
      aciklama="Referans videoları yükle, üretim aşamasını canlı izle, hazır videoları izleyip indir."
    >
      {yukleniyor ? (
        <Spinner className="h-6 w-6 text-vurgu" />
      ) : tabloYok ? (
        <p className="rounded-xl border border-dashed border-yonetim-kenar p-8 text-center text-sm text-white/60">
          Video Atölyesi henüz kurulmamış. supabase-video-atolyesi.sql dosyasını SQL Editor&apos;de çalıştırın.
        </p>
      ) : (
        <div className="space-y-8">
          <form onSubmit={yukle} className="space-y-3 rounded-xl border border-yonetim-kenar bg-yonetim-kutu-acik/30 p-5">
            <p className="text-sm font-bold text-white">Yeni iş: referans video yükle</p>
            <input
              type="text"
              value={baslik}
              onChange={(e) => setBaslik(e.target.value)}
              placeholder="Başlık (örn. Depozito videosu referansları)"
              maxLength={120}
              className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-vurgu focus:outline-none"
            />
            <textarea
              value={notlar}
              onChange={(e) => setNotlar(e.target.value)}
              placeholder="Notların: ne üretmemi istiyorsun, hangi konu, süre, ton... (isteğe bağlı)"
              rows={3}
              maxLength={2000}
              className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-vurgu focus:outline-none"
            />
            <input
              ref={dosyaGirdisi}
              type="file"
              accept="video/*,.mp4,.mov,.m4v,.webm,.mkv"
              multiple
              onChange={dosyaSec}
              className="block w-full text-sm text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-vurgu file:px-4 file:py-2 file:text-sm file:font-bold file:text-yonetim"
            />
            {dosyalar.length > 0 && (
              <p className="text-xs text-white/50">
                {dosyalar.length} video seçildi ({boyutYaz(dosyalar.reduce((t, d) => t + d.size, 0))})
              </p>
            )}
            {formHatasi && <p className="text-sm text-red-400">{formHatasi}</p>}
            <button
              type="submit"
              disabled={gonderiliyor}
              className="rounded-full bg-vurgu px-5 py-2.5 text-sm font-bold text-yonetim transition hover:opacity-90 disabled:opacity-50"
            >
              {gonderiliyor ? yuklemeDurumu || "Gönderiliyor..." : "Yükle ve işi başlat"}
            </button>
            <p className="text-xs text-white/40">
              Videoları yüklediğinde iş &quot;Sırada&quot; olur. Hazırlık aşamaları burada canlı güncellenir. Üretime başlaması için
              Claude&apos;a oturumda &quot;atölyedeki işleri al&quot; demen gerekir.
            </p>
          </form>

          <div className="space-y-3">
            <p className="text-sm font-bold text-white">İşler</p>
            {isler.length === 0 ? (
              <p className="rounded-xl border border-dashed border-yonetim-kenar p-8 text-center text-sm text-white/40">
                Henüz iş yok. Yukarıdan ilk videoyu yükle.
              </p>
            ) : (
              isler.map((is) => (
                <IsKarti
                  key={is.id}
                  is={is}
                  acik={acikId === is.id}
                  onAc={() => setAcikId(acikId === is.id ? null : is.id)}
                  onSil={() => sil(is.id)}
                />
              ))
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
