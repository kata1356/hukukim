"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { GORUSME_SEKILLERI } from "@/lib/gorusmeSekli";
import { SEHIRLER } from "@/lib/sehirler";
import { UZMANLIK_ALANLARI } from "@/lib/uzmanlikAlanlari";
import { GORUSME_PAKETLERI } from "@/lib/odemeYardimci";
import PaketSecici from "./PaketSecici";
import IyzicoOdemeFormu from "./IyzicoOdemeFormu";
import TextField from "./TextField";
import Button from "./Button";
import Spinner from "./Spinner";
import Modal from "./Modal";
import AIKonuAsistani from "./AIKonuAsistani";
import TelefonDogrulama from "./TelefonDogrulama";
import { SMS_DOGRULAMA, EPOSTA_DOGRULAMA } from "@/lib/smsAyar";
import EpostaDogrulama from "./EpostaDogrulama";
import { googleTalepDonusumu } from "@/lib/googleEtiketi";
import { talepKaynagiGetir } from "@/lib/kayitKaynagi";

export default function GenelTalepFormu({ muvekkilProfil, ilkGorusmeMi, onKapat, onBasarili, baslangicAlan = "", oncekiTalep = null }) {
  const [form, setForm] = useState({
    sehir: oncekiTalep?.hedef_sehir ?? muvekkilProfil.sehir ?? "",
    telefon: muvekkilProfil.telefon ?? "",
    uzmanlikAlani: baslangicAlan,
    konu: oncekiTalep?.konu ?? "",
    aciklama: oncekiTalep?.aciklama ?? "",
    gorusmeSekli: "goruntulu",
    paketDakika: ilkGorusmeMi ? "deneme" : GORUSME_PAKETLERI[0].dakika,
  });
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [odemeToken, setOdemeToken] = useState(null);
  const [gonderilenTalepId, setGonderilenTalepId] = useState(null);
  const gonderiliyorRef = useRef(false);
  // null: kontrol ediliyor. Google/Apple girişi ya da kodla doğrulanmış kullanıcı doğrulanmış sayılır.
  const [epostaTamam, setEpostaTamam] = useState(EPOSTA_DOGRULAMA ? null : true);
  useEffect(() => {
    if (!EPOSTA_DOGRULAMA) return;
    supabase.auth.getUser().then(({ data }) => {
      const meta = data?.user?.app_metadata ?? {};
      // Açılış formundan açılan hesap e-postayı ödemeden sonra, panele ilk girişte doğrular.
      setEpostaTamam(meta.eposta_dogrulandi === true || meta.hizli_kayit === true || Boolean(meta.provider && meta.provider !== "email"));
    });
  }, []);
  const [telefonTamam, setTelefonTamam] = useState(!SMS_DOGRULAMA || Boolean(muvekkilProfil.telefon_dogrulandi));

  function alanGuncelle(alan, deger) {
    setForm((onceki) => ({ ...onceki, [alan]: deger }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (gonderiliyorRef.current || gonderilenTalepId) return;
    gonderiliyorRef.current = true;
    setHata(null);
    setYukleniyor(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const yanit = await fetch("/api/talep/olustur", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({
        hedefSehir: form.sehir,
        telefon: form.telefon,
        hedefUzmanlikAlani: form.uzmanlikAlani,
        konu: form.konu,
        aciklama: form.aciklama,
        gorusmeSekli: form.gorusmeSekli,
        paketDakika: form.paketDakika,
        kaynak: talepKaynagiGetir(),
      }),
    });
    const sonuc = await yanit.json();

    if (!yanit.ok) {
      setHata(sonuc.hata ?? "Talep oluşturulamadı.");
      setYukleniyor(false);
      gonderiliyorRef.current = false;
      return;
    }

    setYukleniyor(false);
    if (!sonuc.tekrar) googleTalepDonusumu();

    if (sonuc.ucretsiz) {
      // Form kilitli kalır; müvekkil tek bir onay ekranı görür, tekrar gönderemez.
      setGonderilenTalepId(sonuc.talepId);
      return;
    }

    gonderiliyorRef.current = false;
    setOdemeToken(sonuc.icerik);
  }

  // SMS kapalıyken talep öncesi e-posta kodu doğrulaması (telefon numarası zorunlu kalır ama doğrulanmaz).
  if (EPOSTA_DOGRULAMA && epostaTamam === null) {
    return <p className="text-sm text-white/50">Kontrol ediliyor...</p>;
  }
  if (EPOSTA_DOGRULAMA && !epostaTamam) {
    return <EpostaDogrulama eposta={muvekkilProfil.email} onTamam={() => setEpostaTamam(true)} />;
  }

  // Talep açmadan önce telefon numarası SMS koduyla doğrulanır (bir numara, bir hesap).
  if (!telefonTamam) {
    return (
      <div className="flex flex-col gap-4">
        <TelefonDogrulama
          baslangicTelefon={form.telefon}
          onTamam={(telefon) => {
            alanGuncelle("telefon", telefon);
            setTelefonTamam(true);
          }}
        />
        <Button type="button" variant="anahat" onClick={onKapat}>
          Vazgeç
        </Button>
      </div>
    );
  }

  if (gonderilenTalepId) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h2 className="text-lg font-bold text-white">Talebin alındı</h2>
        <p className="text-sm text-white/70">
          Talebin alınmıştır. En kısa sürede uygun bir avukatla eşleşeceksin; eşleşme olduğunda sana haber vereceğiz.
        </p>
        <Button type="button" onClick={() => onBasarili(gonderilenTalepId)}>
          Tamam
        </Button>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-sm text-white/60">
          Talebin, seçtiğin şehir ve çalışma alanına uygun tüm avukatlara
          gösterilir. İlk kabul eden avukatla görüşmen hemen başlar.
        </p>

        <TextField
          label="Açıklama"
          id="genelAciklama"
          as="textarea"
          rows={4}
          required
          value={form.aciklama}
          onChange={(e) => alanGuncelle("aciklama", e.target.value)}
          placeholder="Durumunu kısaca anlat."
        />

        <p className="-mt-2 text-xs text-white/50">
          Telefon, e-posta gibi iletişim bilgisi yazma. Görüşme Hukukim üzerinden yapılır, avukat bilgilerini görmez.
        </p>

        <AIKonuAsistani
          aciklama={form.aciklama}
          onSonuc={(sonuc) => {
            alanGuncelle("konu", sonuc.konu);
            if (sonuc.uzmanlikAlani) alanGuncelle("uzmanlikAlani", sonuc.uzmanlikAlani);
          }}
        />

        <TextField
          label="Konu"
          id="genelKonu"
          type="text"
          required
          value={form.konu}
          onChange={(e) => alanGuncelle("konu", e.target.value)}
          placeholder="Ör. Kira sözleşmesi uyuşmazlığı"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Şehir"
            id="genelSehir"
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
            label="Çalışma Alanı"
            id="genelUzmanlik"
            as="select"
            required
            value={form.uzmanlikAlani}
            onChange={(e) => alanGuncelle("uzmanlikAlani", e.target.value)}
          >
            <option value="" disabled>
              Alan seç
            </option>
            {UZMANLIK_ALANLARI.map((alan) => (
              <option key={alan} value={alan}>
                {alan}
              </option>
            ))}
          </TextField>
        </div>

        <TextField
          label="Görüşme Şekli"
          id="genelGorusmeSekli"
          as="select"
          required
          value={form.gorusmeSekli}
          onChange={(e) => alanGuncelle("gorusmeSekli", e.target.value)}
        >
          {GORUSME_SEKILLERI.filter((g) => g.value === "goruntulu").map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </TextField>

        {!SMS_DOGRULAMA && !muvekkilProfil.telefon && (
          <TextField
            label="Telefon"
            id="genelTelefon"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={form.telefon}
            onChange={(e) => alanGuncelle("telefon", e.target.value)}
            placeholder="05XXXXXXXXX"
          />
        )}

        <PaketSecici
          dakika={form.paketDakika}
          onDegis={(dakika) => alanGuncelle("paketDakika", dakika)}
          deneme={ilkGorusmeMi}
        />

        {hata && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
            {hata}
          </p>
        )}

        <div className="flex gap-3">
          <Button type="button" variant="anahat" onClick={onKapat} className="w-auto flex-1">
            Vazgeç
          </Button>
          <Button type="submit" yukleniyor={yukleniyor} className="w-auto flex-1">
            {form.paketDakika === "deneme" ? "Ücretsiz Denemeyi Başlat" : "Ödeyip Talebimi Gönder"}
          </Button>
        </div>
      </form>

      {odemeToken && (
        <Modal baslik="Görüşme Ödemesi" onKapat={() => setOdemeToken(null)}>
          <div className="overflow-hidden rounded-xl bg-white">
            <IyzicoOdemeFormu icerik={odemeToken} baslik="iyzico Ödeme" style={{ width: "100%", height: "600px" }} />
          </div>
        </Modal>
      )}
    </>
  );
}
