"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { turkceHataMesaji, emailZatenKayitliMi } from "@/lib/hataMesajlari";
import AuthShell from "@/components/AuthShell";
import TextField from "@/components/TextField";
import { kayitKaynagiGetir } from "@/lib/kayitKaynagi";
import KvkkOnay from "@/components/KvkkOnay";
import Button from "@/components/Button";
import Honeypot from "@/components/Honeypot";
import GoogleGirisButonu from "@/components/GoogleGirisButonu";
import Spinner from "@/components/Spinner";
import { IconOnay } from "@/components/icons";
import { metaOlay } from "@/lib/metaPixel";
import { googleKayitDonusumu } from "@/lib/googleEtiketi";

export default function MuvekkilKayit() {
  const router = useRouter();
  const [gonderildi, setGonderildi] = useState(false);
  const [oauthKontrolEdiliyor, setOauthKontrolEdiliyor] = useState(true);
  const [oauthTamamlaniyor, setOauthTamamlaniyor] = useState(false);
  const [oauthYukleniyor, setOauthYukleniyor] = useState(false);

  const [form, setForm] = useState({
    adSoyad: "",
    email: "",
    telefon: "",
    sifre: "",
  });
  const [kvkkOnay, setKvkkOnay] = useState(false);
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

      const { data: muvekkilKaydi } = await supabase
        .from("muvekkiller")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (iptalEdildi) return;

      if (muvekkilKaydi) {
        // Avukat listesindeki "Randevu Talebi Gönder" butonundan gelen giriş yapmış müvekkil, talep formuyla açılsın.
        const avukatListesindenGeldi = document.referrer.includes("/avukatlar");
        router.push(avukatListesindenGeldi ? "/muvekkil/panel?yeni=1" : "/muvekkil/panel");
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

  const [kod, setKod] = useState("");
  const [dogrulaniyor, setDogrulaniyor] = useState(false);
  const [dogrulamaHatasi, setDogrulamaHatasi] = useState(null);
  const [yenidenGonderiliyor, setYenidenGonderiliyor] = useState(false);
  const [yenidenGonderildi, setYenidenGonderildi] = useState(false);

  function alanGuncelle(alan, deger) {
    setForm((onceki) => ({ ...onceki, [alan]: deger }));
  }

  // "0555 123 45 67", "+90 555 123 45 67", "5551234567" -> 05XXXXXXXXX. Boşsa "" döner; geçersizse null.
  function telefonuHazirla(deger) {
    const rakamlar = String(deger ?? "").replace(/\D/g, "");
    if (!rakamlar) return "";
    let n = rakamlar;
    if (n.length === 12 && n.startsWith("90")) n = `0${n.slice(2)}`;
    else if (n.length === 10 && n.startsWith("5")) n = `0${n}`;
    return /^0\d{10}$/.test(n) ? n : null;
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

    // Reklam ölçümü: kayıt tamamlandı (kişisel veri gönderilmez, çerez onayı yoksa hiçbir şey olmaz).
    metaOlay("CompleteRegistration");
    googleKayitDonusumu();
    router.push("/muvekkil/panel");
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

    const telefon = telefonuHazirla(form.telefon);
    if (!telefon) {
      setHata("Telefon numarası zorunlu: 11 haneli, 05XXXXXXXXX biçiminde yaz.");
      return;
    }
    setOauthYukleniyor(true);

    const { error: guncelleHatasi } = await supabase.auth.updateUser({
      data: {
        rol: "muvekkil",
        profil: {
          ad_soyad: form.adSoyad,
          kvkk_onay: kvkkOnay,
          ...(telefon && { telefon }),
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

    const telefon = telefonuHazirla(form.telefon);
    if (!telefon) {
      setHata("Telefon numarası zorunlu: 11 haneli, 05XXXXXXXXX biçiminde yaz.");
      return;
    }
    setYukleniyor(true);

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.sifre,
      options: {
        emailRedirectTo: `${window.location.origin}/kayit-dogrulama`,
        data: {
          rol: "muvekkil",
          profil: {
            ad_soyad: form.adSoyad,
            kvkk_onay: kvkkOnay,
            ...(telefon && { telefon }),
            kaynak_bilgisi: kayitKaynagiGetir(),
          },
          web_sitesi: webSitesi,
        },
      },
    });

    if (error) {
      console.error("Müvekkil kayıt hatası:", error);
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
        altBaslik={`${form.email} ile giriş yaptın, son bir adım kaldı.`}
      >
        <form onSubmit={profiliTamamla} className="flex flex-col gap-5">
          <TextField
            label="Ad Soyad"
            id="oauthAdSoyad"
            type="text"
            required
            value={form.adSoyad}
            onChange={(e) => alanGuncelle("adSoyad", e.target.value)}
            placeholder="Ör. Mehmet Demir"
          />
          <TextField
            label="Telefon"
          required
            id="oauthTelefon"
            type="tel"
            value={form.telefon}
            onChange={(e) => alanGuncelle("telefon", e.target.value)}
            placeholder="05XX XXX XX XX"
          />
          <KvkkOnay checked={kvkkOnay} onChange={(e) => setKvkkOnay(e.target.checked)} />

          {hata && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
              {hata}
            </p>
          )}

          <Button type="submit" yukleniyor={oauthYukleniyor}>
            Kaydımı Tamamla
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
      baslik="Müvekkil Kaydı"
      altBaslik="Üç alan, bir dakika. İlk 5 dakikalık deneme görüşmen ücretsiz."
    >
      <div className="flex flex-col gap-4">
        <GoogleGirisButonu redirectYolu="/muvekkil/kayit" />
        <div className="flex items-center gap-3 text-xs font-semibold text-white/30">
          <span className="h-px flex-1 bg-white/10" />
          VEYA
          <span className="h-px flex-1 bg-white/10" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-5">
        <Honeypot value={webSitesi} onChange={(e) => setWebSitesi(e.target.value)} />
        <TextField
          label="Ad Soyad"
          id="adSoyad"
          type="text"
          required
          value={form.adSoyad}
          onChange={(e) => alanGuncelle("adSoyad", e.target.value)}
          placeholder="Ör. Mehmet Demir"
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
          label="Telefon"
          required
          id="telefon"
          type="tel"
          value={form.telefon}
          onChange={(e) => alanGuncelle("telefon", e.target.value)}
          placeholder="05XX XXX XX XX"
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
        <KvkkOnay checked={kvkkOnay} onChange={(e) => setKvkkOnay(e.target.checked)} />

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
          Hesabımı Oluştur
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
