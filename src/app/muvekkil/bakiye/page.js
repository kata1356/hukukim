"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { tarihFormatla } from "@/lib/gorusmeSekli";
import { useMuvekkilProfili } from "@/lib/useMuvekkilProfili";
import MuvekkilShell from "@/components/MuvekkilShell";
import Spinner from "@/components/Spinner";
import Modal from "@/components/Modal";
import IyzicoOdemeFormu from "@/components/IyzicoOdemeFormu";
import { BAKIYE_EN_AZ, BAKIYE_EN_COK, BAKIYE_HAZIR_TUTARLAR } from "@/lib/odemeYardimci";
import { IconOnay, IconCuzdan } from "@/components/icons";

function ayAdi(anahtar) {
  const [yil, ay] = anahtar.split("-");
  return new Date(Number(yil), Number(ay) - 1, 1).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
}

export default function MuvekkilOdemelerim() {
  const { profil, yukleniyor } = useMuvekkilProfili();
  const [kayitlar, setKayitlar] = useState([]);
  const [yuklendi, setYuklendi] = useState(false);
  const [bakiye, setBakiye] = useState(0);
  const [yuklemeAcik, setYuklemeAcik] = useState(false);
  const [yuklenecekTutar, setYuklenecekTutar] = useState(500);
  const [odemeIcerigi, setOdemeIcerigi] = useState(null);
  const [yuklemeBaslatiliyor, setYuklemeBaslatiliyor] = useState(false);
  const [yuklemeHatasi, setYuklemeHatasi] = useState(null);
  const [yuklemeSonucu, setYuklemeSonucu] = useState(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("yukleme");
  });
  // Ödeme formu bir çerçevede açılır; ödeme bitince iyzico çerçeveyi bu sayfaya yönlendirir.
  const cerceveIcinde = typeof window !== "undefined" && window.self !== window.top;

  async function bakiyeGetir(id) {
    const { data } = await supabase.from("muvekkil_bakiyeleri").select("bakiye_miktari").eq("muvekkil_id", id).maybeSingle();
    setBakiye(Number(data?.bakiye_miktari || 0));
  }

  useEffect(() => {
    if (!cerceveIcinde || !yuklemeSonucu) return;
    window.parent.postMessage({ tip: "bakiye-yukleme", sonuc: yuklemeSonucu }, window.location.origin);
  }, [cerceveIcinde, yuklemeSonucu]);

  useEffect(() => {
    if (cerceveIcinde) return;
    function mesajAl(olay) {
      if (olay.origin !== window.location.origin || olay.data?.tip !== "bakiye-yukleme") return;
      setYuklemeSonucu(olay.data.sonuc);
      setOdemeIcerigi(null);
      setYuklemeAcik(false);
      if (profil?.id) bakiyeGetir(profil.id);
    }
    window.addEventListener("message", mesajAl);
    return () => window.removeEventListener("message", mesajAl);
  }, [cerceveIcinde, profil?.id]);

  useEffect(() => {
    if (!profil?.id) return;
    supabase
      .from("muvekkil_bakiyeleri")
      .select("bakiye_miktari")
      .eq("muvekkil_id", profil.id)
      .maybeSingle()
      .then(({ data }) => setBakiye(Number(data?.bakiye_miktari || 0)));
  }, [profil?.id]);

  async function yuklemeyiBaslat() {
    setYuklemeHatasi(null);
    setYuklemeBaslatiliyor(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const yanit = await fetch("/api/bakiye/yukle", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ tutar: Number(yuklenecekTutar) }),
    });
    const sonuc = await yanit.json().catch(() => ({}));
    setYuklemeBaslatiliyor(false);
    if (!yanit.ok) {
      setYuklemeHatasi(sonuc.hata ?? "Ödeme başlatılamadı.");
      return;
    }
    setOdemeIcerigi(sonuc.icerik);
  }

  useEffect(() => {
    if (!profil?.id) return;
    supabase
      .from("randevu_talepleri")
      .select("*, avukatlar(ad_soyad)")
      .eq("muvekkil_id", profil.id)
      .in("odeme_durumu", ["odendi", "muaf"])
      .neq("durum", "iptal")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setKayitlar(data ?? []);
        setYuklendi(true);
      });
  }, [profil?.id]);

  if (cerceveIcinde && yuklemeSonucu) {
    return (
      <div className="flex min-h-[200px] items-center justify-center bg-white p-6 text-center text-sm font-semibold text-gece">
        {yuklemeSonucu === "basarili" ? "Ödeme alındı. Bakiyen güncelleniyor..." : "Ödeme tamamlanamadı."}
      </div>
    );
  }

  if (yukleniyor || !yuklendi) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center bg-gece">
        <Spinner className="h-8 w-8 text-white" />
      </div>
    );
  }

  const odemeler = kayitlar.filter((k) => k.odeme_durumu === "odendi");
  const denemeler = kayitlar.filter((k) => k.odeme_durumu === "muaf");
  const tutar = (k) => Number(k.odeme_tutari || 0);
  const toplam = odemeler.reduce((t, k) => t + tutar(k), 0);
  const buAy = new Date().toISOString().slice(0, 7);
  const buAyToplam = odemeler.filter((k) => String(k.tarih).slice(0, 7) === buAy).reduce((t, k) => t + tutar(k), 0);
  const ortalama = odemeler.length > 0 ? Math.round(toplam / odemeler.length) : 0;

  const aylik = {};
  for (const k of odemeler) {
    const anahtar = String(k.tarih).slice(0, 7);
    aylik[anahtar] = (aylik[anahtar] ?? 0) + tutar(k);
  }
  const aylar = Object.entries(aylik).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6);
  const enYuksek = Math.max(1, ...aylar.map(([, d]) => d));

  return (
    <MuvekkilShell profil={profil} baslik="Ödemelerim" aciklama="Görüşme paketlerin ve harcamalarının özeti.">
      {yuklemeSonucu === "basarili" && (
        <p className="rounded-xl bg-green-500/10 px-4 py-3 text-sm font-semibold text-green-400">
          Ödemen alındı, bakiyen güncellendi.
        </p>
      )}
      {yuklemeSonucu === "basarisiz" && (
        <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400">
          Ödeme tamamlanamadı. Tekrar deneyebilirsin.
        </p>
      )}

      <section className="flex flex-col gap-4 rounded-xl border border-turkuaz/30 bg-gece-yuzey p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-turkuaz/10 text-turkuaz">
            <IconCuzdan className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs text-white/50">Bakiyen</p>
            <p className="font-heading text-3xl font-bold text-white">{bakiye.toLocaleString("tr-TR")} TL</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <button
            onClick={() => {
              setYuklemeHatasi(null);
              setYuklemeAcik(true);
            }}
            className="rounded-full bg-turkuaz px-6 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak"
          >
            Para yükle
          </button>
        </div>
      </section>
      <p className="flex items-start gap-2 rounded-xl bg-turkuaz/5 px-4 py-3 text-sm leading-relaxed text-white/70">
        <IconOnay className="mt-0.5 h-4 w-4 shrink-0 text-turkuaz" />
        Görüşme yarıda kesilmesin diye bakiyende yeterli tutar bulundur. Görüşmen biterken ek süreyi tek dokunuşla
        bakiyenden alabilir, ödeme ekranıyla uğraşmadan konuşmaya devam edebilirsin.
      </p>

      {yuklemeAcik && (
        <Modal baslik="Bakiye yükle" onKapat={() => { setYuklemeAcik(false); setOdemeIcerigi(null); }}>
          {odemeIcerigi ? (
            <IyzicoOdemeFormu icerik={odemeIcerigi} baslik="Bakiye yükleme ödemesi" className="h-[70vh] w-full rounded-lg bg-white" />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-2">
                {BAKIYE_HAZIR_TUTARLAR.map((t) => (
                  <button
                    key={t}
                    onClick={() => setYuklenecekTutar(t)}
                    className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${
                      Number(yuklenecekTutar) === t
                        ? "border-turkuaz bg-turkuaz/10 text-turkuaz"
                        : "border-white/10 text-white hover:border-white/30"
                    }`}
                  >
                    {t} TL
                  </button>
                ))}
              </div>
              <label className="flex flex-col gap-1 text-xs text-white/60">
                Ya da başka bir tutar yaz ({BAKIYE_EN_AZ} - {BAKIYE_EN_COK} TL)
                <input
                  type="number"
                  min={BAKIYE_EN_AZ}
                  max={BAKIYE_EN_COK}
                  step="1"
                  value={yuklenecekTutar}
                  onChange={(e) => setYuklenecekTutar(e.target.value)}
                  className="rounded-lg border border-white/10 bg-gece px-3 py-2 text-base text-white outline-none focus:border-turkuaz"
                />
              </label>
              {yuklemeHatasi && <p className="text-sm text-red-400">{yuklemeHatasi}</p>}
              <button
                onClick={yuklemeyiBaslat}
                disabled={yuklemeBaslatiliyor}
                className="flex items-center justify-center gap-2 rounded-full bg-turkuaz px-5 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak disabled:opacity-60"
              >
                {yuklemeBaslatiliyor && <Spinner className="h-4 w-4" />}
                {Number(yuklenecekTutar) || 0} TL yükle
              </button>
              <p className="text-xs leading-relaxed text-white/40">
                Ödeme iyzico güvenli ödeme altyapısıyla alınır. Kart bilgilerin Hukukim&apos;de saklanmaz. Kullanmadığın
                bakiye için İptal ve İade Koşulları geçerlidir.
              </p>
            </div>
          )}
        </Modal>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { etiket: "Toplam ödenen", deger: `${toplam.toLocaleString("tr-TR")} TL`, vurgu: true },
          { etiket: "Bu ay", deger: `${buAyToplam.toLocaleString("tr-TR")} TL` },
          { etiket: "Ücretli görüşme", deger: odemeler.length },
          { etiket: "Ortalama paket tutarı", deger: `${ortalama} TL` },
        ].map(({ etiket, deger, vurgu }) => (
          <div key={etiket} className="rounded-xl border border-white/10 bg-gece-yuzey p-4">
            <p className="text-xs text-white/50">{etiket}</p>
            <p className={`mt-1 font-heading text-2xl font-bold ${vurgu ? "text-turkuaz" : "text-white"}`}>{deger}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="mb-3 text-sm font-bold text-white">Ödeme geçmişi</h2>
          {kayitlar.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center text-sm text-white/50">
              Henüz bir ödemen veya ücretsiz denemen yok.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {kayitlar.map((k) => (
                <div
                  key={k.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-gece-yuzey p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{k.avukatlar?.ad_soyad ?? "Eşleşme bekleniyor"}</p>
                    <p className="truncate text-xs text-white/40">
                      {tarihFormatla(k.tarih)} · {k.paket_dakika ? `${k.paket_dakika} dk` : "—"} · {k.konu}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-bold text-turkuaz">
                      {k.odeme_durumu === "muaf" ? "Ücretsiz" : `${tutar(k).toLocaleString("tr-TR")} TL`}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        k.odeme_durumu === "muaf" ? "bg-turkuaz/10 text-turkuaz" : "bg-green-500/10 text-green-400"
                      }`}
                    >
                      {k.odeme_durumu === "muaf" ? "Ücretsiz deneme" : "Ödendi"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4 lg:col-span-2">
          <div className="rounded-xl border border-white/10 bg-gece-yuzey p-5">
            <h2 className="text-sm font-bold text-white">Aylara göre harcama</h2>
            {aylar.length === 0 ? (
              <p className="mt-3 text-sm text-white/50">Henüz veri yok.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {aylar.map(([anahtar, deger]) => (
                  <li key={anahtar}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize text-white/60">{ayAdi(anahtar)}</span>
                      <span className="font-semibold text-white">{deger.toLocaleString("tr-TR")} TL</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-turkuaz" style={{ width: `${Math.round((deger / enYuksek) * 100)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-white/10 bg-gece-yuzey p-5">
            <h2 className="text-sm font-bold text-white">Görüşme paketleri</h2>
            <p className="mt-2 text-sm text-white/60">
              {denemeler.length > 0
                ? "Daha önce deneme görüşmesi kullandın. Yeni görüşmeler için süre seçerek talep açabilirsin."
                : "Talep açarken görüşme süresini seçersin; ücret ödeme öncesinde gösterilir."}
            </p>
          </div>

          <p className="flex items-start gap-2 rounded-xl bg-gece-yuzey px-4 py-3 text-xs leading-relaxed text-white/40">
            <IconOnay className="mt-0.5 h-4 w-4 shrink-0 text-turkuaz" />
            Ödemelerin iyzico güvenli ödeme altyapısı üzerinden alınır. Kart bilgilerin Hukukim&apos;de saklanmaz. İade
            koşulları için İptal ve İade Koşulları sayfasına bakabilirsin.
          </p>
        </aside>
      </div>
    </MuvekkilShell>
  );
}
