"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import GenelTalepFormu from "@/components/GenelTalepFormu";
import IyzicoOdemeFormu from "@/components/IyzicoOdemeFormu";
import Modal from "@/components/Modal";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import KvkkOnay from "@/components/KvkkOnay";
import { GORUSME_PAKETLERI } from "@/lib/odemeYardimci";
import { googleTalepDonusumu } from "@/lib/googleEtiketi";
import { kayitKaynagiGetir, talepKaynagiGetir } from "@/lib/kayitKaynagi";
import { DENEME_ACIK } from "@/lib/denemeAyari";

const VARSAYILAN_PAKET = GORUSME_PAKETLERI[0];
// Reklamlar İstanbul'a yönlendirildiği için kısa formda şehir sorulmaz; talep İstanbul olarak kaydedilir.
const VARSAYILAN_SEHIR = "İstanbul";

async function apiPost(yol, govde, token) {
  const yanit = await fetch(yol, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(govde),
  });
  const sonuc = await yanit.json().catch(() => ({}));
  return { ok: yanit.ok, sonuc, durum: yanit.status };
}

// Reklam açılış sayfasının en üstündeki talep kutusu.
// Giriş yapmış müvekkil: mevcut talep formu. Giriş yapmamış ziyaretçi: kısa form (sorun, ad, telefon, e-posta, KVKK) →
// hesap arka planda açılır → e-posta kodu → talep kaydedilir (Google "Görüşme talebi" dönüşümü burada) → ödeme.
export default function AlanTalepKutusu({ alan, baslik }) {
  const router = useRouter();
  const [profil, setProfil] = useState(null);
  const [adim, setAdim] = useState("form"); // form | kod | olustur | bitti
  const [form, setForm] = useState({ aciklama: "", adSoyad: "", telefon: "", eposta: "", webSitesi: "" });
  const [kvkk, setKvkk] = useState(false);
  const [kod, setKod] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [hesapVar, setHesapVar] = useState(false);
  const [bekleme, setBekleme] = useState(0);
  const [odemeIcerigi, setOdemeIcerigi] = useState(null);
  const [ucretsizTalep, setUcretsizTalep] = useState(false);
  const [ilkGorusmeMi, setIlkGorusmeMi] = useState(false);
  const [modalAcik, setModalAcik] = useState(false);
  const kutuRef = useRef(null);
  const ilkAdimRef = useRef(true);

  // Adım değişince (ör. kod ekranı) kutu ekrana kaydırılır; başlık kesik kalmaz.
  useEffect(() => {
    if (ilkAdimRef.current) {
      ilkAdimRef.current = false;
      return;
    }
    kutuRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [adim]);

  useEffect(() => {
    let iptal = false;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data?.user) return;
      const { data: muvekkil } = await supabase.from("muvekkiller").select("*").eq("id", data.user.id).maybeSingle();
      if (iptal || !muvekkil) return;
      const { count } = await supabase
        .from("randevu_talepleri")
        .select("id", { count: "exact", head: true })
        .eq("muvekkil_id", data.user.id)
        .or("odeme_durumu.eq.odendi,and(odeme_durumu.eq.muaf,durum.neq.iptal)");
      if (iptal) return;
      setIlkGorusmeMi(DENEME_ACIK && !count);
      setProfil(muvekkil);
    });
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    if (bekleme <= 0) return;
    const z = setTimeout(() => setBekleme((s) => s - 1), 1000);
    return () => clearTimeout(z);
  }, [bekleme]);

  const guncelle = (alanAdi, deger) => setForm((o) => ({ ...o, [alanAdi]: deger }));

  async function formGonder(e) {
    e.preventDefault();
    setHata(null);
    setHesapVar(false);
    setYukleniyor(true);
    const { ok, sonuc } = await apiPost("/api/talep/hizli-baslat", {
      ...form,
      kvkk,
      kaynak: kayitKaynagiGetir(),
    });
    setYukleniyor(false);
    if (!ok) {
      setHata(sonuc.hata ?? "Bir sorun oluştu, tekrar dene.");
      setHesapVar(sonuc.kod === "hesap_var");
      if (sonuc.bekleme) setBekleme(sonuc.bekleme);
      return;
    }
    // Yeni e-posta: kod istenmez, oturum hemen açılır ve talep kaydedilip ödemeye geçilir.
    if (sonuc.kodGerekli === false && sonuc.tokenHash) {
      setYukleniyor(true);
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: sonuc.tokenHash, type: "email" });
      if (error || !data?.session) {
        setYukleniyor(false);
        setHata("Oturum açılamadı, lütfen tekrar dene.");
        return;
      }
      await talebiOlustur(data.session.access_token);
      return;
    }
    // Bu e-postayla daha önce açılmış hesap: oturum için e-posta kodu gerekir.
    setBekleme(sonuc.bekleme ?? 60);
    setAdim("kod");
  }

  async function talebiOlustur(oturumToken) {
    setYukleniyor(true);
    setHata(null);
    let token = oturumToken;
    if (!token) {
      const { data } = await supabase.auth.getSession();
      token = data?.session?.access_token;
    }
    const talepGovdesi = {
      hedefSehir: VARSAYILAN_SEHIR,
      telefon: form.telefon,
      hedefUzmanlikAlani: alan,
      konu: `${baslik}: ${form.aciklama.slice(0, 60)}`,
      aciklama: form.aciklama,
      gorusmeSekli: "goruntulu",
      kaynak: talepKaynagiGetir(),
    };
    // Önce ücretsiz deneme denenir; telefon numarası hakkını daha önce kullanmışsa (409) ücretli pakete düşülür.
    let ucretsiz = DENEME_ACIK;
    let { ok, sonuc, durum } = await apiPost(
      "/api/talep/olustur",
      { ...talepGovdesi, paketDakika: ucretsiz ? "deneme" : VARSAYILAN_PAKET.dakika },
      token
    );
    if (!ok && ucretsiz && durum === 409) {
      ucretsiz = false;
      ({ ok, sonuc } = await apiPost("/api/talep/olustur", { ...talepGovdesi, paketDakika: VARSAYILAN_PAKET.dakika }, token));
    }
    setYukleniyor(false);
    if (!ok) {
      setHata(sonuc.hata ?? "Talep kaydedilemedi, tekrar dene.");
      setAdim("olustur");
      return;
    }
    // Talep kaydedildi: Google Ads "Görüşme talebi" dönüşümü ödeme beklenmeden burada tetiklenir.
    googleTalepDonusumu();
    setAdim("bitti");
    setUcretsizTalep(sonuc.ucretsiz === true);
    if (sonuc.ucretsiz !== true) {
      setOdemeIcerigi(sonuc.icerik);
      setModalAcik(true);
    }
  }

  async function kodDogrula(e) {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    const { ok, sonuc } = await apiPost("/api/talep/hizli-dogrula", { eposta: form.eposta, kod });
    if (!ok) {
      setYukleniyor(false);
      setHata(sonuc.hata ?? "Kod doğrulanamadı.");
      return;
    }
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: sonuc.tokenHash, type: "email" });
    if (error || !data?.session) {
      setYukleniyor(false);
      setHata("Oturum açılamadı, lütfen tekrar dene.");
      return;
    }
    await talebiOlustur(data.session.access_token);
  }

  async function kodYenidenGonder() {
    setHata(null);
    const { ok, sonuc } = await apiPost("/api/talep/hizli-dogrula", { eposta: form.eposta, yenidenGonder: true });
    if (!ok) {
      setHata(sonuc.hata ?? "Kod gönderilemedi.");
      if (sonuc.bekleme) setBekleme(sonuc.bekleme);
      return;
    }
    setKod("");
    setBekleme(sonuc.bekleme ?? 60);
  }

  const kutu = "not-prose rounded-2xl border border-turkuaz/30 bg-gece-yuzey p-3 sm:p-5";

  if (profil) {
    return (
      <section id="talep" className={kutu}>
        <h2 className="text-lg font-bold text-white">Talebini gönder</h2>
        <div className="mt-3">
          <GenelTalepFormu
            muvekkilProfil={profil}
            ilkGorusmeMi={ilkGorusmeMi}
            baslangicAlan={alan}
            onKapat={() => router.push("/muvekkil/panel")}
            onBasarili={(talepId) => router.push(`/muvekkil/panel?talep=${talepId}`)}
          />
        </div>
      </section>
    );
  }

  return (
    <section id="talep" ref={kutuRef} className={`${kutu} scroll-mt-4`}>
      {adim === "form" && (
        <form onSubmit={formGonder} className="flex flex-col gap-2">
          <TextField
            label="Sorununuzu kısaca yazın"
            id="hizliAciklama"
            as="textarea"
            rows={2}
            required
            value={form.aciklama}
            onChange={(e) => guncelle("aciklama", e.target.value)}
            placeholder="Durumunuzu birkaç cümleyle anlatın."
          />
          <TextField label="Ad Soyad" etiketGizli id="hizliAd" type="text" autoComplete="name" required value={form.adSoyad} onChange={(e) => guncelle("adSoyad", e.target.value)} placeholder="Ad Soyad" />
          <TextField label="Telefon" etiketGizli id="hizliTelefon" type="tel" inputMode="tel" autoComplete="tel" required value={form.telefon} onChange={(e) => guncelle("telefon", e.target.value)} placeholder="Telefon (05XXXXXXXXX)" />
          <TextField label="E-posta" etiketGizli id="hizliEposta" type="email" autoComplete="email" required value={form.eposta} onChange={(e) => guncelle("eposta", e.target.value)} placeholder="E-posta" />
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.webSitesi} onChange={(e) => guncelle("webSitesi", e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <KvkkOnay kucuk checked={kvkk} onChange={(e) => setKvkk(e.target.checked)} />
          {hata && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400 ring-1 ring-red-500/20">
              {hata}{" "}
              {hesapVar && (
                <Link href="/giris" className="font-semibold underline">
                  Giriş yap
                </Link>
              )}
            </p>
          )}
          <p className="text-center text-xs font-semibold text-white">
            {DENEME_ACIK
              ? "İlk 5 dakika ücretsiz · Kart bilgisi gerekmez"
              : `Görüşme ücreti: ${VARSAYILAN_PAKET.tutar} TL – ödeme bir sonraki adımda`}
          </p>
          <Button type="submit" yukleniyor={yukleniyor}>
            Devam Et
          </Button>
          <p className="text-center text-xs text-white/50">
            Telefon veya e-posta bilgisini sorun metnine yazma; avukat bilgilerini görmez. Zaten üye misin? <Link href="/giris" className="text-turkuaz">Giriş yap</Link>
          </p>
        </form>
      )}

      {adim === "kod" && (
        <form onSubmit={kodDogrula} className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-white">E-postanı doğrula</h2>
          <p className="text-sm text-white/60">{form.eposta} adresine 6 haneli bir kod gönderdik. Kod 10 dakika geçerlidir.</p>
          <TextField
            label="Doğrulama Kodu"
            id="hizliKod"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            value={kod}
            onChange={(e) => setKod(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6 haneli kod"
          />
          {hata && <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">{hata}</p>}
          <Button type="submit" yukleniyor={yukleniyor} disabled={kod.length !== 6}>
            Doğrula ve Talebi Kaydet
          </Button>
          <div className="flex justify-between text-sm">
            <button type="button" onClick={kodYenidenGonder} disabled={bekleme > 0} className="font-medium text-white/50 hover:text-white disabled:opacity-40">
              {bekleme > 0 ? `Yeni kod (${bekleme} sn)` : "Kodu tekrar gönder"}
            </button>
            <button type="button" onClick={() => { setAdim("form"); setHata(null); }} className="font-medium text-white/50 hover:text-white">
              Bilgileri düzenle
            </button>
          </div>
        </form>
      )}

      {adim === "olustur" && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-white">E-postan doğrulandı</h2>
          {hata && <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">{hata}</p>}
          <Button type="button" yukleniyor={yukleniyor} onClick={() => talebiOlustur()}>
            Talebi Kaydet
          </Button>
        </div>
      )}

      {adim === "bitti" && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-white">Talebin kaydedildi</h2>
          <p className="text-sm text-white/70">
            {ucretsizTalep
              ? "Talebin alanında çalışan doğrulanmış avukatlara iletildi. Bir avukat üstlendiğinde sana haber vereceğiz; ilk 5 dakika ücretsiz. Durumu panelinden takip edebilirsin."
              : "Alanında çalışan doğrulanmış avukatlara iletilmesi için ödemeyi tamamla. Ödemeyi şimdi yapmazsan paneline girerek daha sonra tamamlayabilirsin."}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {odemeIcerigi && !ucretsizTalep && (
              <Button type="button" onClick={() => setModalAcik(true)} className="w-auto">
                Ödemeyi tamamla
              </Button>
            )}
            <Link href="/muvekkil/panel" className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Panele git
            </Link>
          </div>
        </div>
      )}

      {odemeIcerigi && modalAcik && (
        <Modal baslik="Görüşme Ödemesi" onKapat={() => setModalAcik(false)}>
          <div className="overflow-hidden rounded-xl bg-white">
            <IyzicoOdemeFormu icerik={odemeIcerigi} baslik="iyzico Ödeme" style={{ width: "100%", height: "600px" }} />
          </div>
        </Modal>
      )}
    </section>
  );
}
