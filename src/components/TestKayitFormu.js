"use client";

import { useState } from "react";

const APP_STORE = "https://apps.apple.com/tr/app/hukukim-online-avukat/id6839245598";
const PLAY_TEST = "https://play.google.com/apps/testing/com.hukukim.mobile";

const GIRDI =
  "w-full rounded-md border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-turkuaz focus:outline-none";

// iPhone kullanıcısı kayıt olmadan App Store'dan indirir. Android kullanıcısı Gmail adresini bırakır,
// Hukukim ekibi adresi Play test listesine ekler ve katılım bağlantısı çalışır.
export default function TestKayitFormu() {
  const [platform, setPlatform] = useState("ios");
  const [email, setEmail] = useState("");
  const [ad, setAd] = useState("");
  const [onay, setOnay] = useState(false);
  const [bot, setBot] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [bitti, setBitti] = useState(false);

  async function gonder(e) {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    try {
      const yanit = await fetch("/api/test-kayit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ad, platform, onay, website: bot }),
      });
      const sonuc = await yanit.json().catch(() => ({}));
      if (!yanit.ok) {
        setHata(typeof sonuc.hata === "string" ? sonuc.hata : "Kaydın alınamadı, lütfen tekrar dene.");
      } else {
        setBitti(true);
      }
    } catch {
      setHata("Bağlantı hatası. İnternetini kontrol edip tekrar dene.");
    }
    setYukleniyor(false);
  }

  if (bitti) {
    return (
      <div className="mt-6 rounded-xl border border-turkuaz/30 bg-turkuaz/5 p-5 text-sm text-white/80">
        <p className="font-semibold text-white">Teşekkürler, kaydın alındı.</p>
        {platform === "ios" ? (
          <p className="mt-2">
            Uygulamayı App Store&apos;dan indir:{" "}
            <a href={APP_STORE} className="text-turkuaz underline">
              Hukukim: Online Avukat
            </a>
          </p>
        ) : (
          <p className="mt-2">
            E-posta adresini test listesine ekleyeceğiz (genelde 24 saat içinde). Eklendikten sonra bu bağlantıdan katılıp
            uygulamayı indirebilirsin:{" "}
            <a href={PLAY_TEST} className="text-turkuaz underline">
              Android test bağlantısı
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={gonder} className="mt-6 space-y-4">
      <div className="flex gap-2">
        {[
          ["ios", "iPhone (iOS)"],
          ["android", "Android"],
        ].map(([deger, etiket]) => (
          <button
            key={deger}
            type="button"
            onClick={() => setPlatform(deger)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              platform === deger ? "bg-turkuaz text-gece" : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            {etiket}
          </button>
        ))}
      </div>

      {platform === "ios" && (
        <p className="text-sm text-white/70">
          iPhone için kayıt gerekmiyor. Uygulamayı doğrudan indirebilirsin:{" "}
          <a href={APP_STORE} className="text-turkuaz underline">
            App Store&apos;da Hukukim
          </a>
          . İstersen yine de adresini bırak, test hakkında haber verelim.
        </p>
      )}
      {platform === "android" && (
        <p className="text-sm text-white/70">
          Android&apos;de test için Google (Gmail) adresini test listesine eklememiz gerekiyor. Telefonda Play Store&apos;da
          kullandığın Gmail adresini yaz.
        </p>
      )}

      <input
        type="text"
        value={ad}
        onChange={(e) => setAd(e.target.value)}
        placeholder="Adın (isteğe bağlı)"
        maxLength={60}
        className={GIRDI}
      />
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={platform === "android" ? "Gmail adresin" : "E-posta adresin"}
        maxLength={120}
        className={GIRDI}
      />

      {/* Bot tuzağı: gerçek kullanıcıya görünmez. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={bot}
        onChange={(e) => setBot(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
        name="website"
      />

      <label className="flex items-start gap-2 text-xs text-white/60">
        <input type="checkbox" checked={onay} onChange={(e) => setOnay(e.target.checked)} className="mt-0.5" />
        <span>
          E-posta adresimin yalnızca beta test daveti ve test sürecindeki bilgilendirme için kullanılmasını kabul ediyorum.
          Detaylar için <a href="/kvkk-aydinlatma-metni" className="underline">KVKK Aydınlatma Metni</a>.
        </span>
      </label>

      {hata && <p className="text-sm text-red-400">{hata}</p>}

      <button
        type="submit"
        disabled={yukleniyor}
        className="rounded-md bg-turkuaz px-5 py-2.5 text-sm font-semibold text-gece transition hover:bg-turkuaz-parlak disabled:opacity-60"
      >
        {yukleniyor ? "Gönderiliyor..." : "Test kullanıcısı ol"}
      </button>
    </form>
  );
}
