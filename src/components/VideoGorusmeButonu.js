"use client";

import { useEffect, useRef, useState } from "react";
import DailyIframe from "@daily-co/daily-js";
import { supabase } from "@/lib/supabaseClient";
import Modal from "./Modal";
import IyzicoOdemeFormu from "./IyzicoOdemeFormu";
import Spinner from "./Spinner";
import { GORUSME_PAKETLERI } from "@/lib/odemeYardimci";
import { IconVideo, IconTelefonKapat, IconKvkk, IconEtiket } from "./icons";

// Görüşme sırasında satın alınabilecek ek süre seçenekleri (5 ve 10 dakikalık paketler).
const EK_SURE_SECENEKLERI = GORUSME_PAKETLERI.slice(0, 2);
// Teklif, süre bitmeden bu kadar saniye önce açılır; ödeme bu süre içinde, görüşme kesilmeden tamamlanır.
const EK_SURE_TEKLIF_SANIYE = 90;
const EK_SURE_POLL_MS = 3000;
const EK_SURE_POLL_SURE_MS = 3 * 60 * 1000;

function sureFormatla(saniye) {
  const dk = Math.floor(saniye / 60);
  const sn = saniye % 60;
  return `${String(dk).padStart(2, "0")}:${String(sn).padStart(2, "0")}`;
}

// ekSureAlabilir: yalnızca müvekkil tarafında true verilir; avukat ek süre satın alamaz.
export default function VideoGorusmeButonu({ randevuTalepId, paketDakika, otomatikAc, ekSureAlabilir = false }) {
  const [onayAcik, setOnayAcik] = useState(false);
  const [onayVerildi, setOnayVerildi] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [odaUrl, setOdaUrl] = useState(null);
  const [hata, setHata] = useState(null);
  const [gecenSaniye, setGecenSaniye] = useState(0);
  const [sonlandirmaOnayAcik, setSonlandirmaOnayAcik] = useState(false);
  const [sonlandiriliyor, setSonlandiriliyor] = useState(false);
  const [gorusmeBasladi, setGorusmeBasladi] = useState(false);
  const [sureDoldu, setSureDoldu] = useState(false);
  const [ekSaniye, setEkSaniye] = useState(0);
  const [ekSureYukleniyor, setEkSureYukleniyor] = useState(false);
  const [ekSureMesaji, setEkSureMesaji] = useState(null);
  const [ekSureToken, setEkSureToken] = useState(null);
  const [ayrilmaUyarisi, setAyrilmaUyarisi] = useState(false);
  const ayrilmaZamaniRef = useRef(null);
  // Süre sunucu saatiyle işler: baslangicSunucuRef sunucunun kaydettiği başlangıç anı (ms),
  // sunucuFarkRef = sunucu saati - bu cihazın saati. Sayfa yenilense de süre kaldığı yerden sürer.
  const baslangicSunucuRef = useRef(null);
  const sunucuFarkRef = useRef(0);
  const katilBilgisiRef = useRef(null);
  const iframeRef = useRef(null);
  const callFrameRef = useRef(null);
  const bittiCagrildiRef = useRef(false);
  const gorusmeBasladiRef = useRef(false);
  const otomatikAcildiRef = useRef(false);
  const sureDolduRef = useRef(false);
  const bilinenPaketDakikaRef = useRef(Number(paketDakika || 0));
  const ekSurePollRef = useRef(null);
  const [bakiye, setBakiye] = useState(0);
  const ekSureYukleniyorRef = useRef(false);

  function ekSureYukleniyorAyarla(deger) {
    ekSureYukleniyorRef.current = deger;
    setEkSureYukleniyor(deger);
  }

  const paketSaniye = Number(paketDakika || 0) * 60 + ekSaniye;

  useEffect(() => {
    if (otomatikAc && !otomatikAcildiRef.current) {
      otomatikAcildiRef.current = true;
      setOnayAcik(true);
    }
  }, [otomatikAc]);

  useEffect(() => {
    if (!odaUrl || !gorusmeBasladi || sonlandiriliyor) return;

    const zamanlayici = setInterval(() => {
      const saniye = Math.max(
        0,
        Math.floor((Date.now() + sunucuFarkRef.current - baslangicSunucuRef.current) / 1000)
      );
      setGecenSaniye(saniye);

      if (paketSaniye > 0 && saniye >= paketSaniye && !sureDolduRef.current && !ekSureYukleniyorRef.current) {
        sureDolduRef.current = true;
        setSureDoldu(true);
        if (callFrameRef.current) {
          callFrameRef.current.leave();
        } else {
          gorusmeBitince();
        }
      }
    }, 1000);

    return () => clearInterval(zamanlayici);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odaUrl, gorusmeBasladi, sonlandiriliyor, paketSaniye]);

  // Tarayıcı başka uygulamaya/sekmeye geçişi engelleyemez; ama görüşme sırasında
  // sayfadan ayrılan taraf geri döndüğünde uyarılır (görüşmeyi platform dışına
  // taşımayı caydırmak için).
  useEffect(() => {
    if (!odaUrl || !gorusmeBasladi) return;

    function gorunurlukDegisti() {
      if (document.hidden) {
        ayrilmaZamaniRef.current = Date.now();
        return;
      }
      if (ayrilmaZamaniRef.current && Date.now() - ayrilmaZamaniRef.current > 5000) {
        setAyrilmaUyarisi(true);
      }
      ayrilmaZamaniRef.current = null;
    }

    document.addEventListener("visibilitychange", gorunurlukDegisti);
    return () => document.removeEventListener("visibilitychange", gorunurlukDegisti);
  }, [odaUrl, gorusmeBasladi]);

  useEffect(() => {
    if (!odaUrl || !iframeRef.current) return;

    bittiCagrildiRef.current = false;
    gorusmeBasladiRef.current = false;
    sureDolduRef.current = false;
    ekSureYukleniyorRef.current = false;
    baslangicSunucuRef.current = null;
    setGorusmeBasladi(false);
    setGecenSaniye(0);
    setSureDoldu(false);
    setEkSureMesaji(null);
    setAyrilmaUyarisi(false);

    // Katılırken sunucu güncel paket süresini (ek süre dahil) ve varsa görüşmenin başlangıç
    // anını bildirir; sayfa yenilendiyse süre kaldığı yerden devam eder.
    const katilBilgisi = katilBilgisiRef.current;
    const guncelPaketDakika = Number(katilBilgisi?.paketDakika ?? paketDakika ?? 0);
    bilinenPaketDakikaRef.current = guncelPaketDakika;
    setEkSaniye((guncelPaketDakika - Number(paketDakika || 0)) * 60);
    if (katilBilgisi?.gorusmeBaslangicZamani) {
      sunucuFarkRef.current = Date.parse(katilBilgisi.sunucuZamani) - Date.now();
      baslangicSunucuRef.current = Date.parse(katilBilgisi.gorusmeBaslangicZamani);
      gorusmeBasladiRef.current = true;
      setGorusmeBasladi(true);
    }

    const callFrame = DailyIframe.wrap(iframeRef.current);
    callFrameRef.current = callFrame;
    callFrame.join({ url: odaUrl });
    callFrame.on("left-meeting", gorusmeBitince);
    callFrame.on("joined-meeting", katilimcilariKontrolEt);
    callFrame.on("participant-joined", katilimcilariKontrolEt);
    callFrame.on("participant-left", katilimcilariKontrolEt);
    callFrame.on("participant-updated", katilimcilariKontrolEt);

    return () => {
      callFrame.off("left-meeting", gorusmeBitince);
      callFrame.off("joined-meeting", katilimcilariKontrolEt);
      callFrame.off("participant-joined", katilimcilariKontrolEt);
      callFrame.off("participant-left", katilimcilariKontrolEt);
      callFrame.off("participant-updated", katilimcilariKontrolEt);
      callFrame.destroy();
      callFrameRef.current = null;
      clearInterval(ekSurePollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odaUrl]);

  function katilimcilariKontrolEt() {
    if (!callFrameRef.current) return;

    const durum = callFrameRef.current.meetingState();
    if (durum !== "joined-meeting") return;

    const katilimcilar = callFrameRef.current.participants();
    const sayi = katilimcilar ? Object.keys(katilimcilar).length : 0;

    if (!gorusmeBasladiRef.current && sayi >= 2) {
      gorusmeBasladiRef.current = true;
      sunuculaBaslat();
    }
  }

  // Süreyi sunucu saatiyle başlatır (iki taraf da çağırsa tek başlangıç kaydedilir).
  // Sunucuya ulaşılamazsa görüşme bu cihazın saatiyle başlar; sunucu yine de oda süresini denetler.
  async function sunuculaBaslat({ yenidenSenkron = false } = {}) {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const yanit = await fetch("/api/video/basladi", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ randevuTalepId }),
      });
      if (!yanit.ok) throw new Error("Süre başlatılamadı.");
      const sonuc = await yanit.json();
      sunucuFarkRef.current = Date.parse(sonuc.sunucuZamani) - Date.now();
      baslangicSunucuRef.current = Date.parse(sonuc.gorusmeBaslangicZamani);
    } catch (err) {
      // Ek süre sonrası yeniden senkronda mevcut başlangıç korunur; yalnızca ilk başlatmada yerel saate düşülür.
      if (yenidenSenkron) return;
      console.error("Sunucu saatiyle başlatılamadı, yerel saat kullanılıyor:", err);
      sunucuFarkRef.current = 0;
      baslangicSunucuRef.current = Date.now();
    }
    setGecenSaniye(
      Math.max(0, Math.floor((Date.now() + sunucuFarkRef.current - baslangicSunucuRef.current) / 1000))
    );
    setGorusmeBasladi(true);
  }

  async function gorusmeyiTamamla() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    await fetch("/api/talep/tamamla", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({ randevuTalepId }),
    });
  }

  function gorusmeBitince() {
    if (bittiCagrildiRef.current) return;
    bittiCagrildiRef.current = true;
    setOdaUrl(null);
    setSonlandirmaOnayAcik(false);
    setSonlandiriliyor(false);
    setGorusmeBasladi(false);
    clearInterval(ekSurePollRef.current);

    if (baslangicSunucuRef.current) {
      gorusmeyiTamamla();
    }
  }

  // Müvekkilin bakiyesi: ek süre teklifi açılınca bakiyeden tek dokunuşla ödeme seçeneği sunulur.
  useEffect(() => {
    if (!ekSureAlabilir || !odaUrl) return;
    let iptal = false;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("muvekkil_bakiyeleri")
        .select("bakiye_miktari")
        .eq("muvekkil_id", user.id)
        .maybeSingle();
      if (!iptal) setBakiye(Number(data?.bakiye_miktari || 0));
    })();
    return () => {
      iptal = true;
    };
  }, [ekSureAlabilir, odaUrl]);

  async function ekSureSatinAl(dakika, bakiyeden = false) {
    ekSureYukleniyorAyarla(true);
    setEkSureMesaji(null);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const yanit = await fetch("/api/talep/ek-sure", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({ randevuTalepId, dakika, bakiyeden }),
    });
    const sonuc = await yanit.json();

    if (!yanit.ok) {
      setEkSureMesaji(sonuc.hata ?? "Ek süre alınamadı.");
      ekSureYukleniyorAyarla(false);
      return;
    }

    if (sonuc.bakiyedenAlindi) {
      const paket = EK_SURE_SECENEKLERI.find((p) => p.dakika === sonuc.ekDakika);
      bilinenPaketDakikaRef.current += sonuc.ekDakika;
      setEkSaniye((onceki) => onceki + sonuc.ekDakika * 60);
      setBakiye((onceki) => Math.max(0, onceki - Number(paket?.tutar || 0)));
      setEkSureMesaji(`+${sonuc.ekDakika} dakika eklendi!`);
      ekSureYukleniyorAyarla(false);
      sunuculaBaslat({ yenidenSenkron: true });
      return;
    }

    setEkSureToken(sonuc.icerik);
    setEkSureMesaji(null);

    const baslangicZamani = Date.now();
    ekSurePollRef.current = setInterval(async () => {
      if (Date.now() - baslangicZamani > EK_SURE_POLL_SURE_MS) {
        clearInterval(ekSurePollRef.current);
        ekSureYukleniyorAyarla(false);
        setEkSureToken(null);
        setEkSureMesaji("Ödeme onayı gelmedi. Tamamladıysan birazdan otomatik yansıyacaktır.");
        return;
      }

      const { data } = await supabase
        .from("randevu_talepleri")
        .select("paket_dakika")
        .eq("id", randevuTalepId)
        .maybeSingle();

      const yeniDakika = Number(data?.paket_dakika || 0);
      if (yeniDakika > bilinenPaketDakikaRef.current) {
        const farkDakika = yeniDakika - bilinenPaketDakikaRef.current;
        bilinenPaketDakikaRef.current = yeniDakika;
        setEkSaniye((onceki) => onceki + farkDakika * 60);
        setEkSureMesaji(`+${farkDakika} dakika eklendi!`);
        setEkSureToken(null);
        ekSureYukleniyorAyarla(false);
        clearInterval(ekSurePollRef.current);
        sunuculaBaslat({ yenidenSenkron: true });
      }
    }, EK_SURE_POLL_MS);
  }

  async function gorusmeyeKatil() {
    setHata(null);
    setYukleniyor(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const yanit = await fetch("/api/video/katil", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({ randevuTalepId }),
    });
    const sonuc = await yanit.json();

    if (!yanit.ok) {
      setHata(sonuc.hata ?? "Görüşmeye katılırken bir hata oluştu.");
      setYukleniyor(false);
      return;
    }

    katilBilgisiRef.current = sonuc;
    setOdaUrl(sonuc.odaUrl);
    setYukleniyor(false);
  }

  function sonlandirmayiOnayla() {
    setSonlandiriliyor(true);
    if (callFrameRef.current) {
      callFrameRef.current.leave();
    } else {
      gorusmeBitince();
    }
  }

  const kalanSaniye = Math.max(0, paketSaniye - gecenSaniye);
  const sureUyari = paketSaniye > 0 && kalanSaniye > 0 && kalanSaniye <= 60;
  const ekSureGosterilsin =
    ekSureAlabilir && paketSaniye > 0 && kalanSaniye > 0 && kalanSaniye <= EK_SURE_TEKLIF_SANIYE;

  const baslikMetni = sureDoldu
    ? "Paket Süresi Doldu, Görüşme Sonlandırılıyor..."
    : sonlandiriliyor
    ? "Görüşme Sonlandırılıyor..."
    : gorusmeBasladi
    ? `Görüntülü Görüşme · ${sureFormatla(gecenSaniye)}`
    : "Görüntülü Görüşme · Diğer taraf bekleniyor...";

  return (
    <>
      <button
        onClick={() => setOnayAcik(true)}
        className="flex items-center gap-1.5 rounded-full bg-turkuaz px-4 py-2 text-xs font-bold text-gece transition hover:bg-turkuaz-parlak"
      >
        <IconVideo className="h-3.5 w-3.5" />
        Görüşmeye Katıl
      </button>

      {hata && <p className="w-full text-xs text-red-400">{hata}</p>}

      {onayAcik && (
        <Modal baslik="Görüşmeye Başlamadan Önce" onKapat={() => setOnayAcik(false)}>
          <div className="flex flex-col gap-4">
            {paketDakika > 0 && (
              <p className="rounded-lg bg-turkuaz/10 px-4 py-3 text-sm text-turkuaz">
                Bu görüşme <strong>{paketDakika} dakikalık</strong> pakete tabidir. Süre
                dolunca görüşme otomatik sona erer.
              </p>
            )}

            <p className="flex items-start gap-2 rounded-lg bg-white/5 px-4 py-3 text-sm text-white/70">
              <IconVideo className="mt-0.5 h-4 w-4 shrink-0 text-turkuaz" />
              Sağlıklı bir görüşme için internet bağlantının stabil olduğundan
              emin ol ve sessiz bir ortamda katıl.
            </p>

            <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
              <IconKvkk className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Görüşmenin tamamı bu ekranda yapılmalıdır. Görüşme sırasında WhatsApp veya başka bir
                uygulamaya geçmeyin, telefon numarası paylaşıp görüşmeyi platform dışına taşımayın.
                Süre bu ekranda işler ve platform dışı iletişim Kullanım Şartları&apos;na aykırıdır.
              </span>
            </p>

            <label className="flex items-start gap-2.5 text-sm text-white/70">
              <input
                type="checkbox"
                checked={onayVerildi}
                onChange={(e) => setOnayVerildi(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-white/5 text-turkuaz focus:ring-turkuaz/40"
              />
              <span>
                <a href="/kvkk-aydinlatma-metni" target="_blank" className="font-semibold text-turkuaz underline">
                  KVKK Aydınlatma Metni
                </a>
                &apos;ni okudum, görüşmenin kayda alınmadığını ve yalnızca
                taraflar arasında gerçekleştiğini biliyorum.
              </span>
            </label>

            <button
              onClick={() => {
                setOnayAcik(false);
                gorusmeyeKatil();
              }}
              disabled={!onayVerildi || yukleniyor}
              className="flex items-center justify-center gap-2 rounded-full bg-turkuaz px-5 py-3 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak disabled:cursor-not-allowed disabled:opacity-50"
            >
              {yukleniyor && <Spinner className="h-4 w-4" />}
              <IconKvkk className="h-4 w-4" />
              Görüşmeye Başla
            </button>
          </div>
        </Modal>
      )}

      {odaUrl && (
        <Modal baslik={baslikMetni} onKapat={() => setSonlandirmaOnayAcik(true)}>
          <div className="relative overflow-hidden rounded-xl bg-black">
            <iframe
              ref={iframeRef}
              title="Görüntülü Görüşme"
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              style={{ width: "100%", height: "70vh", border: "none" }}
            />

            {ekSureGosterilsin && !ekSureToken && (
              <div className="absolute inset-x-3 top-3 z-10 flex flex-col gap-2 rounded-xl border border-turkuaz/40 bg-gece/95 p-3 shadow-lg backdrop-blur">
                <p className="text-center text-sm font-semibold text-white">
                  Süren bitmek üzere ({sureFormatla(kalanSaniye)}). Görüşmeyi kesmeden devam edebilirsin.
                </p>
                <div className="flex gap-2">
                  {EK_SURE_SECENEKLERI.map((paket) => (
                    <button
                      key={paket.dakika}
                      onClick={() => ekSureSatinAl(paket.dakika, bakiye >= paket.tutar)}
                      disabled={ekSureYukleniyor}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-turkuaz px-3 py-2 text-sm font-bold text-gece transition hover:bg-turkuaz-parlak disabled:opacity-60"
                    >
                      {ekSureYukleniyor ? <Spinner className="h-4 w-4" /> : <IconEtiket className="h-4 w-4" />}+
                      {paket.dakika} dk · {paket.tutar} TL{bakiye >= paket.tutar ? " (bakiyeden)" : ""}
                    </button>
                  ))}
                </div>
                {bakiye > 0 && (
                  <p className="text-center text-[11px] text-white/50">
                    Bakiyen: {bakiye.toLocaleString("tr-TR")} TL. Yeterliyse süre bakiyeden anında eklenir.
                  </p>
                )}
                {ekSureMesaji && <p className="text-center text-xs text-white/60">{ekSureMesaji}</p>}
              </div>
            )}

            {ekSureToken && (
              // Ödeme paneli görüntünün alt kısmında açılır: üstteki görüntü ve ses kesilmeden görüşme sürer.
              <div className="absolute inset-x-0 bottom-0 z-20 flex h-[72%] flex-col overflow-hidden rounded-t-xl bg-white shadow-2xl">
                <p className="bg-turkuaz px-4 py-2 text-center text-xs font-semibold text-gece">
                  Ödeme sırasında görüşmen devam ediyor, süre kaybetmezsin.
                </p>
                <IyzicoOdemeFormu icerik={ekSureToken} baslik="Ek Süre Ödemesi" className="w-full flex-1" />
                <button
                  type="button"
                  onClick={() => {
                    clearInterval(ekSurePollRef.current);
                    ekSureYukleniyorAyarla(false);
                    setEkSureToken(null);
                  }}
                  className="bg-gece px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Vazgeç, görüşmeye dön
                </button>
              </div>
            )}

            {(sonlandirmaOnayAcik || sonlandiriliyor) && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-black/85 p-6 text-center">
                {sonlandiriliyor ? (
                  <>
                    <Spinner className="h-8 w-8 text-white" />
                    <p className="text-lg font-bold text-white">
                      {sureDoldu ? "Paket Süresi Doldu" : "Görüşme Sonlandırılıyor..."}
                    </p>
                    <p className="text-sm text-white/60">
                      {sureDoldu ? "Görüşme bu yüzden sona eriyor." : "Lütfen bekle."}
                    </p>
                  </>
                ) : (
                  <>
                    <IconTelefonKapat className="h-8 w-8 text-red-500" />
                    <p className="text-lg font-bold text-white">Görüşmeyi Sonlandır</p>
                    <p className="max-w-xs text-sm text-white/60">
                      Görüşmeyi sonlandırmak üzeresin.
                    </p>
                    <div className="flex w-full max-w-xs gap-3">
                      <button
                        onClick={() => setSonlandirmaOnayAcik(false)}
                        className="flex-1 rounded-full border-2 border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/40"
                      >
                        Vazgeç
                      </button>
                      <button
                        onClick={sonlandirmayiOnayla}
                        className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                      >
                        Evet, Sonlandır
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {ayrilmaUyarisi && (
            <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
              <p>
                Görüşme sırasında uygulamadan ayrıldın. Lütfen görüşmeyi bu ekranda sürdür; süre işlemeye devam ediyor.
              </p>
              <button
                type="button"
                onClick={() => setAyrilmaUyarisi(false)}
                className="shrink-0 rounded-md bg-white/10 px-3 py-1 text-xs font-semibold text-white"
              >
                Tamam
              </button>
            </div>
          )}

          <p className="mt-3 text-center text-xs text-white/40">
            Lütfen görüşme boyunca bu ekranda kal. Başka uygulamaya geçme, görüşmeyi platform dışına taşıma.
          </p>

          {paketSaniye > 0 && (
            <div
              className={`mt-4 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold ${
                sureUyari ? "bg-amber-500/10 text-amber-400" : "bg-white/5 text-white/70"
              }`}
            >
              <span>Kalan Süre</span>
              <span>{sureFormatla(kalanSaniye)}</span>
            </div>
          )}

          {/* Teklif kapalıyken de (ör. "+5 dakika eklendi!") sonuç mesajı görünsün. */}
          {ekSureMesaji && !ekSureGosterilsin && (
            <p className="mt-3 text-center text-sm font-semibold text-turkuaz">{ekSureMesaji}</p>
          )}

          <button
            onClick={() => setSonlandirmaOnayAcik(true)}
            disabled={sonlandiriliyor}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
          >
            <IconTelefonKapat className="h-4 w-4" />
            Görüşmeyi Sonlandır
          </button>
        </Modal>
      )}
    </>
  );
}
