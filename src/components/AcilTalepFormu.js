"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { SEHIRLER } from "@/lib/sehirler";
import { UZMANLIK_ALANLARI } from "@/lib/uzmanlikAlanlari";
import { GORUSME_PAKETLERI } from "@/lib/odemeYardimci";
import PaketSecici from "./PaketSecici";
import IyzicoOdemeFormu from "./IyzicoOdemeFormu";
import TextField from "./TextField";
import Button from "./Button";
import Modal from "./Modal";
import { IconYildirim } from "./icons";
import TelefonDogrulama from "./TelefonDogrulama";
import { SMS_DOGRULAMA, EPOSTA_DOGRULAMA } from "@/lib/smsAyar";
import EpostaDogrulama from "./EpostaDogrulama";
import { googleTalepDonusumu } from "@/lib/googleEtiketi";
import { talepKaynagiGetir } from "@/lib/kayitKaynagi";

export default function AcilTalepFormu({ muvekkilProfil, ilkGorusmeMi, onBasarili }) {
  const [form, setForm] = useState({
    sehir: muvekkilProfil.sehir ?? "",
    telefon: muvekkilProfil.telefon ?? "",
    uzmanlikAlani: "",
    aciklama: "",
    paketDakika: ilkGorusmeMi ? "deneme" : GORUSME_PAKETLERI[0].dakika,
  });
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [odemeToken, setOdemeToken] = useState(null);
  // null: kontrol ediliyor. Google/Apple girişi ya da kodla doğrulanmış kullanıcı doğrulanmış sayılır.
  const [epostaTamam, setEpostaTamam] = useState(EPOSTA_DOGRULAMA ? null : true);
  useEffect(() => {
    if (!EPOSTA_DOGRULAMA) return;
    supabase.auth.getUser().then(({ data }) => {
      const meta = data?.user?.app_metadata ?? {};
      setEpostaTamam(meta.eposta_dogrulandi === true || Boolean(meta.provider && meta.provider !== "email"));
    });
  }, []);
  const [telefonTamam, setTelefonTamam] = useState(!SMS_DOGRULAMA || Boolean(muvekkilProfil.telefon_dogrulandi));

  function alanGuncelle(alan, deger) {
    setForm((onceki) => ({ ...onceki, [alan]: deger }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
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
        konu: `Acil: ${form.uzmanlikAlani}`,
        aciklama: form.aciklama,
        gorusmeSekli: "goruntulu",
        paketDakika: form.paketDakika,
        kaynak: talepKaynagiGetir(),
        acil: true,
      }),
    });
    const sonuc = await yanit.json();

    if (!yanit.ok) {
      setHata(sonuc.hata ?? "Talep oluşturulamadı.");
      setYukleniyor(false);
      return;
    }

    setYukleniyor(false);
    googleTalepDonusumu();

    if (sonuc.ucretsiz) {
      onBasarili(sonuc.talepId);
      return;
    }

    setOdemeToken(sonuc.icerik);
  }

  // SMS kapalıyken talep öncesi e-posta kodu doğrulaması (telefon numarası zorunlu kalır ama doğrulanmaz).
  if (EPOSTA_DOGRULAMA && epostaTamam === null) {
    return <p className="text-sm text-white/50">Kontrol ediliyor...</p>;
  }
  if (EPOSTA_DOGRULAMA && !epostaTamam) {
    return <EpostaDogrulama eposta={muvekkilProfil.email} onTamam={() => setEpostaTamam(true)} />;
  }

  // Acil talepte de telefon numarası önce SMS koduyla doğrulanır (bir numara, bir hesap).
  if (!telefonTamam) {
    return (
      <TelefonDogrulama
        baslangicTelefon={form.telefon}
        onTamam={(telefon) => {
          alanGuncelle("telefon", telefon);
          setTelefonTamam(true);
        }}
      />
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-400 ring-1 ring-red-500/20">
          <IconYildirim className="mt-0.5 h-4 w-4 shrink-0" />
          Talebin, şehrine ve çalışma alanına uygun tüm avukatlara ACİL olarak
          gösterilir. İlk kabul eden avukatla görüşmen hemen başlar.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Şehir"
            id="acilSehir"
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
            id="acilUzmanlik"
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

        {!SMS_DOGRULAMA && !muvekkilProfil.telefon && (
          <TextField
            label="Telefon"
            id="acilTelefon"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={form.telefon}
            onChange={(e) => alanGuncelle("telefon", e.target.value)}
            placeholder="05XXXXXXXXX"
          />
        )}

        <TextField
          label="Ne oldu? Kısaca anlat"
          id="acilAciklama"
          as="textarea"
          rows={4}
          required
          value={form.aciklama}
          onChange={(e) => alanGuncelle("aciklama", e.target.value)}
          placeholder="Durumunu birkaç cümleyle özetle, avukatlar bunu görecek."
        />

        <p className="-mt-2 text-xs text-white/50">
          Telefon, e-posta gibi iletişim bilgisi yazma. Görüşme Hukukim üzerinden yapılır, avukat bilgilerini görmez.
        </p>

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

        <Button type="submit" variant="acil" yukleniyor={yukleniyor}>
          <IconYildirim className="h-4 w-4" />
          {form.paketDakika === "deneme" ? "Acil Avukatımı Çağır (Ücretsiz Deneme)" : "Ödeyip Acil Avukatımı Çağır"}
        </Button>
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
