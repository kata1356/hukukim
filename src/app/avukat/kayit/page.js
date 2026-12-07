"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { SEHIRLER } from "@/lib/sehirler";
import { UZMANLIK_ALANLARI } from "@/lib/uzmanlikAlanlari";
import { turkceHataMesaji, emailZatenKayitliMi } from "@/lib/hataMesajlari";
import AuthShell from "@/components/AuthShell";
import TextField from "@/components/TextField";
import KvkkOnay from "@/components/KvkkOnay";
import SozlesmeOnay from "@/components/SozlesmeOnay";
import Button from "@/components/Button";
import Honeypot from "@/components/Honeypot";
import GoogleGirisButonu from "@/components/GoogleGirisButonu";
import Spinner from "@/components/Spinner";
import BelgeYukleme from "@/components/BelgeYukleme";
import TelefonDogrulama from "@/components/TelefonDogrulama";
import { SMS_DOGRULAMA } from "@/lib/smsAyar";
import { IconOnay } from "@/components/icons";
import { metaOlay } from "@/lib/metaPixel";
import { kayitKaynagiGetir, KAYNAK_SECENEKLERI } from "@/lib/kayitKaynagi";

export default function AvukatKayit() {
  const router = useRouter();
  const [gonderildi, setGonderildi] = useState(false);
  const [oauthKontrolEdiliyor, setOauthKontrolEdiliyor] = useState(true);
  const [oauthTamamlaniyor, setOauthTamamlaniyor] = useState(false);
  const [oauthYukleniyor, setOauthYukleniyor] = useState(false);

  const [form, setForm] = useState({
    adSoyad: "",
    email: "",
    sifre: "",
    telefon: "",
    baroSicilNo: "",
    sehir: "",
    biyografi: "",
    kaynak: "",
  });
  const [uzmanlikSecimi, setUzmanlikSecimi] = useState([]);
  const [kvkkOnay, setKvkkOnay] = useState(false);
  const [sozlesmeOnay, setSozlesmeOnay] = useState(false);
  const [webSitesi, setWebSitesi] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [zatenKayitli, setZatenKayitli] = useState(false);

  useEffect(() => {
    let iptalEdildi = false;

    async function oauthDurumunuKontrolEt() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!iptalEdildi) setOauthKontrolEdiliyor(false);
        return;
      }

      const { data: avukatKaydi } = await supabase
        .from("avukatlar")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (iptalEdildi) return;

      if (avukatKaydi) {
        router.push("/avukat/panel");
        return;
      }

      setForm((onceki) => ({
        ...onceki,
        adSoyad: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "",
        email: user.email ?? "",
      }));
      setOauthTamamlaniyor(true);
      setOauthKontrolEdiliyor(false);
    }

    oauthDurumunuKontrolEt();
    return () => {
      iptalEdildi = true;
    };
  }, [router]);

  const [belgeProfili, setBelgeProfili] = useState(null);
  const [telefonAdimi, setTelefonAdimi] = useState(false);
  const [kod, setKod] = useState("");
  const [dogrulaniyor, setDogrulaniyor] = useState(false);
  const [dogrulamaHatasi, setDogrulamaHatasi] = useState(null);
  const [yenidenGonderiliyor, setYenidenGonderiliyor] = useState(false);
  const [yenidenGonderildi, setYenidenGonderildi] = useState(false);

  function alanGuncelle(alan, deger) {
    setForm((onceki) => ({ ...onceki, [alan]: deger }));
  }

  function uzmanlikDegistir(alan) {
    setUzmanlikSecimi((onceki) =>
      onceki.includes(alan)
        ? onceki.filter((a) => a !== alan)
        : [...onceki, alan]
    );
  }

  async function oturumuTamamla(session) {
    const tamamlaYaniti = await fetch("/api/kayit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
    });
    const tamamlaSonucu = await tamamlaYaniti.json();

    if (!tamamlaYaniti.ok) {
      return { basarili: false, hata: turkceHataMesaji(tamamlaSonucu.hata) };
    }

    // Profil oluştu; kimlik ve baro kartı kayıt akışında zorunlu bir adımdır.
    setBelgeProfili({ id: session.user.id, belge_durumu: "yok" });
    setTelefonAdimi(SMS_DOGRULAMA);
    return { basarili: true };
  }

  async function handleKodDogrula(e) {
    e.preventDefault();
    setDogrulamaHatasi(null);
    setDogrulaniyor(true);

    const { data, error } = await supabase.auth.verifyOtp({
      email: form.email,
      token: kod,
      type: "signup",
    });

    if (error || !data.session) {
      setDogrulamaHatasi("Kod geçersiz ya da süresi dolmuş. Tekrar dene ya da yeni kod iste.");
      setDogrulaniyor(false);
      return;
    }

    const sonuc = await oturumuTamamla(data.session);
    if (!sonuc.basarili) {
      setDogrulamaHatasi(sonuc.hata);
      setDogrulaniyor(false);
    }
  }

  async function handleKoduTekrarGonder() {
    setYenidenGonderiliyor(true);
    setDogrulamaHatasi(null);
    await supabase.auth.resend({ type: "signup", email: form.email });
    setYenidenGonderiliyor(false);
    setYenidenGonderildi(true);
  }

  async function profiliTamamla(e) {
    e.preventDefault();
    setHata(null);

    if (uzmanlikSecimi.length === 0) {
      setHata("En az bir uzmanlık alanı seçmelisin.");
      return;
    }

    setOauthYukleniyor(true);

    const { error: guncelleHatasi } = await supabase.auth.updateUser({
      data: {
        rol: "avukat",
        profil: {
          ad_soyad: form.adSoyad,
          telefon: form.telefon,
          baro_sicil_no: form.baroSicilNo,
          sehir: form.sehir,
          uzmanlik_alanlari: uzmanlikSecimi,
          biyografi: form.biyografi,
          kvkk_onay: kvkkOnay,
          sozlesme_kabul: sozlesmeOnay,
          kaynak: form.kaynak,
          kaynak_bilgisi: kayitKaynagiGetir(),
        },
      },
    });

    if (guncelleHatasi) {
      setHata(turkceHataMesaji(guncelleHatasi));
      setOauthYukleniyor(false);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const sonuc = await oturumuTamamla(session);
    if (!sonuc.basarili) {
      setHata(sonuc.hata);
      setOauthYukleniyor(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setHata(null);
    setZatenKayitli(false);

    if (uzmanlikSecimi.length === 0) {
      setHata("En az bir uzmanlık alanı seçmelisin.");
      return;
    }

    setYukleniyor(true);

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.sifre,
      options: {
        emailRedirectTo: `${window.location.origin}/kayit-dogrulama`,
        data: {
          rol: "avukat",
          profil: {
            ad_soyad: form.adSoyad,
            telefon: form.telefon,
            baro_sicil_no: form.baroSicilNo,
            sehir: form.sehir,
            uzmanlik_alanlari: uzmanlikSecimi,
            biyografi: form.biyografi,
            kvkk_onay: kvkkOnay,
          sozlesme_kabul: sozlesmeOnay,
            kaynak: form.kaynak,
            kaynak_bilgisi: kayitKaynagiGetir(),
          },
          web_sitesi: webSitesi,
        },
      },
    });

    if (error) {
      console.error("Avukat kayıt hatası:", error);
      setHata(turkceHataMesaji(error));
      setZatenKayitli(emailZatenKayitliMi(error));
      setYukleniyor(false);
      return;
    }

    // Supabase, e-posta zaten kayıtlı ve onaylanmışsa hata dönmez;
    // bunun yerine "identities" boş bir dizi olan sahte bir başarı
    // yanıtı döner (hesap numaralandırmayı önlemek için kasıtlı).
    if (data.user && data.user.identities?.length === 0) {
      setHata("Bu e-posta adresi zaten kayıtlı.");
      setZatenKayitli(true);
      setYukleniyor(false);
      return;
    }

    // Reklam ölçümü: kayıt tamamlandı (kişisel veri gönderilmez, çerez onayı yoksa hiçbir şey olmaz).
    metaOlay("CompleteRegistration");

    if (data.session) {
      const sonuc = await oturumuTamamla(data.session);
      if (!sonuc.basarili) {
        setHata(sonuc.hata);
        setYukleniyor(false);
      }
      return;
    }

    setYukleniyor(false);
    setGonderildi(true);
  }

  if (belgeProfili && telefonAdimi) {
    return (
      <AuthShell
        baslik="Telefonunu Doğrula"
        altBaslik="Kaydın tamamlanıyor: önce telefon numaranı SMS koduyla doğrula."
      >
        <TelefonDogrulama baslangicTelefon={form.telefon} onTamam={() => setTelefonAdimi(false)} />
      </AuthShell>
    );
  }

  if (belgeProfili) {
    return (
      <AuthShell
        baslik="Kimliğini Doğrula"
        altBaslik="Son adım: kimlik ön yüzünü ve baro kartını yükle. Onaylanınca profilin müvekkillere açılır."
        genis
      >
        <BelgeYukleme
          profil={belgeProfili}
          onGuncel={() => router.push("/avukat/panel")}
        />
        <p className="mt-4 text-xs leading-relaxed text-white/40">
          Belgeler yalnızca doğrulama ekibimiz tarafından görülür, özel bir klasörde saklanır
          ve kimlik doğrulaması dışında kullanılmaz. Doğrulanana kadar tüm talepleri göremez ve
          üstlenemezsin; panelde havuzdan bir talebin özetini görebilirsin.
        </p>
        <Link
          href="/avukat/talepler"
          className="mt-3 inline-block text-sm font-semibold text-turkuaz underline underline-offset-4 hover:text-turkuaz-parlak"
        >
          Şimdilik atla, panele geç
        </Link>
      </AuthShell>
    );
  }

  if (oauthKontrolEdiliyor) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center bg-gece">
        <Spinner className="h-8 w-8 text-white" />
      </div>
    );
  }

  if (oauthTamamlaniyor) {
    return (
      <AuthShell
        baslik="Profilini Tamamla"
        altBaslik={`${form.email} ile giriş yaptın, avukat profilini tamamlamak için birkaç bilgi daha lazım.`}
        genis
      >
        <form onSubmit={profiliTamamla} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField
              label="Ad Soyad"
              id="oauthAdSoyad"
              type="text"
              required
              value={form.adSoyad}
              onChange={(e) => alanGuncelle("adSoyad", e.target.value)}
              placeholder="Ör. Ayşe Yılmaz"
            />
            <TextField
              label="Telefon"
              id="oauthTelefon"
              type="tel"
              required
              value={form.telefon}
              onChange={(e) => alanGuncelle("telefon", e.target.value)}
              placeholder="05XXXXXXXXX"
            />
            <TextField
              label="Baro Sicil Numarası"
              id="oauthBaroSicilNo"
              type="text"
              required
              value={form.baroSicilNo}
              onChange={(e) => alanGuncelle("baroSicilNo", e.target.value)}
              placeholder="Ör. 12345"
            />
            <TextField
              label="Şehir"
              id="oauthSehir"
              as="select"
              required
              value={form.sehir}
              onChange={(e) => alanGuncelle("sehir", e.target.value)}
            >
              <option value="" disabled>
                Şehir seç
              </option>
              {SEHIRLER.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </TextField>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-white">
              Uzmanlık Alanları
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-white/15 p-4 sm:grid-cols-3">
              {UZMANLIK_ALANLARI.map((alan) => (
                <label
                  key={alan}
                  className="flex items-center gap-2 text-sm text-white/70"
                >
                  <input
                    type="checkbox"
                    checked={uzmanlikSecimi.includes(alan)}
                    onChange={() => uzmanlikDegistir(alan)}
                    className="h-4 w-4 shrink-0 rounded border-white/20 bg-white/5 text-turkuaz focus:ring-turkuaz/40"
                  />
                  {alan}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <TextField
              label="Biyografi"
              id="oauthBiyografi"
              as="textarea"
              rows={4}
              required
              minLength={100}
              value={form.biyografi}
              onChange={(e) => alanGuncelle("biyografi", e.target.value)}
              placeholder="Deneyimlerinden ve çalışma alanlarından en az 100 karakter olacak şekilde bahset."
            />
            <p className={`text-xs ${form.biyografi.length < 100 ? "text-white/40" : "text-turkuaz"}`}>
              En az 100 karakter gerekli · şu an {form.biyografi.length}
            </p>
          </div>

          <KvkkOnay checked={kvkkOnay} onChange={(e) => setKvkkOnay(e.target.checked)} />
          <SozlesmeOnay checked={sozlesmeOnay} onChange={(e) => setSozlesmeOnay(e.target.checked)} />

          {hata && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
              {hata}
            </p>
          )}

          <Button type="submit" yukleniyor={oauthYukleniyor}>
            Kaydı Tamamla
          </Button>
        </form>
      </AuthShell>
    );
  }

  if (gonderildi) {
    return (
      <AuthShell baslik="E-postanı Kontrol Et" altBaslik="Kaydını tamamlamak için sana bir kod gönderdik.">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-400 ring-1 ring-green-500/20">
            <IconOnay className="h-7 w-7" />
          </span>
          <p className="text-sm text-white/60">
            <span className="font-semibold text-white">{form.email}</span>{" "}
            adresine bir doğrulama kodu (ve bağlantı) gönderdik. Kodu aşağıya
            girerek buradan devam edebilirsin.
          </p>
        </div>

        <form onSubmit={handleKodDogrula} className="mt-6 flex flex-col gap-4">
          <TextField
            label="Doğrulama Kodu"
            id="kod"
            type="text"
            required
            value={kod}
            onChange={(e) => setKod(e.target.value)}
            placeholder="6 haneli kod"
          />

          {dogrulamaHatasi && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
              {dogrulamaHatasi}
            </p>
          )}

          <Button type="submit" yukleniyor={dogrulaniyor}>
            Kodu Doğrula
          </Button>

          <button
            type="button"
            onClick={handleKoduTekrarGonder}
            disabled={yenidenGonderiliyor}
            className="text-center text-sm font-semibold text-turkuaz disabled:opacity-60"
          >
            {yenidenGonderiliyor
              ? "Gönderiliyor..."
              : yenidenGonderildi
              ? "Kod tekrar gönderildi"
              : "Kodu tekrar gönder"}
          </button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      baslik="Avukat Kaydı"
      altBaslik="Profilini oluştur, müvekkillerden randevu talebi almaya başla."
      genis
    >
      <div className="flex flex-col gap-4">
        <GoogleGirisButonu redirectYolu="/avukat/kayit" />
        <div className="flex items-center gap-3 text-xs font-semibold text-white/30">
          <span className="h-px flex-1 bg-white/10" />
          VEYA
          <span className="h-px flex-1 bg-white/10" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-5">
        <Honeypot value={webSitesi} onChange={(e) => setWebSitesi(e.target.value)} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField
            label="Ad Soyad"
            id="adSoyad"
            type="text"
            required
            value={form.adSoyad}
            onChange={(e) => alanGuncelle("adSoyad", e.target.value)}
            placeholder="Ör. Ayşe Yılmaz"
          />
          <TextField
            label="Telefon"
            id="telefon"
            type="tel"
            required
            value={form.telefon}
            onChange={(e) => alanGuncelle("telefon", e.target.value)}
            placeholder="05XXXXXXXXX"
          />
          <TextField
            label="E-posta"
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => alanGuncelle("email", e.target.value)}
            placeholder="ornek@eposta.com"
          />
          <TextField
            label="Şifre"
            id="sifre"
            type="password"
            required
            minLength={6}
            value={form.sifre}
            onChange={(e) => alanGuncelle("sifre", e.target.value)}
            placeholder="En az 6 karakter"
          />
          <TextField
            label="Baro Sicil Numarası"
            id="baroSicilNo"
            type="text"
            required
            value={form.baroSicilNo}
            onChange={(e) => alanGuncelle("baroSicilNo", e.target.value)}
            placeholder="Ör. 12345"
          />
          <TextField
            label="Şehir"
            id="sehir"
            as="select"
            required
            value={form.sehir}
            onChange={(e) => alanGuncelle("sehir", e.target.value)}
          >
            <option value="" disabled>
              Şehir seç
            </option>
            {SEHIRLER.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </TextField>
          <TextField
            label="Bizi nereden duydun? (isteğe bağlı)"
            id="kaynak"
            as="select"
            value={form.kaynak}
            onChange={(e) => alanGuncelle("kaynak", e.target.value)}
          >
            <option value="">Seçmek istersen</option>
            {KAYNAK_SECENEKLERI.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </TextField>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-white">
            Uzmanlık Alanları
          </span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-white/15 p-4 sm:grid-cols-3">
            {UZMANLIK_ALANLARI.map((alan) => (
              <label
                key={alan}
                className="flex items-center gap-2 text-sm text-white/70"
              >
                <input
                  type="checkbox"
                  checked={uzmanlikSecimi.includes(alan)}
                  onChange={() => uzmanlikDegistir(alan)}
                  className="h-4 w-4 shrink-0 rounded border-white/20 bg-white/5 text-turkuaz focus:ring-turkuaz/40"
                />
                {alan}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <TextField
            label="Biyografi"
            id="biyografi"
            as="textarea"
            rows={4}
            required
            minLength={100}
            value={form.biyografi}
            onChange={(e) => alanGuncelle("biyografi", e.target.value)}
            placeholder="Deneyimlerinden ve çalışma alanlarından en az 100 karakter olacak şekilde bahset."
          />
          <p className={`text-xs ${form.biyografi.length < 100 ? "text-white/40" : "text-turkuaz"}`}>
            En az 100 karakter gerekli · şu an {form.biyografi.length}
          </p>
        </div>

        <KvkkOnay checked={kvkkOnay} onChange={(e) => setKvkkOnay(e.target.checked)} />
          <SozlesmeOnay checked={sozlesmeOnay} onChange={(e) => setSozlesmeOnay(e.target.checked)} />

        {hata && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
            {hata}
            {zatenKayitli && (
              <>
                {" "}
                <Link href="/giris" className="font-semibold underline">
                  Giriş yapmak için tıkla
                </Link>
                .
              </>
            )}
          </p>
        )}

        <Button type="submit" yukleniyor={yukleniyor}>
          Kayıt Ol
        </Button>

        <p className="text-center text-sm text-white/60">
          Zaten hesabın var mı?{" "}
          <Link href="/giris" className="font-semibold text-turkuaz">
            Giriş yap
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
