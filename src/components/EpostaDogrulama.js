"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import TextField from "./TextField";
import Button from "./Button";

async function apiPost(yol, govde) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const yanit = await fetch(yol, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
    body: JSON.stringify(govde),
  });
  const sonuc = await yanit.json().catch(() => ({}));
  return { ok: yanit.ok, sonuc };
}

// Talep açmadan önce e-posta adresine gelen 6 haneli kodu doğrulatır (SMS kapalıyken). Başarılı olunca onTamam() çağrılır.
export default function EpostaDogrulama({ eposta, onTamam, aciklama }) {
  const [kod, setKod] = useState("");
  const [kodGonderildi, setKodGonderildi] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [kalanSaniye, setKalanSaniye] = useState(0);

  useEffect(() => {
    if (kalanSaniye <= 0) return;
    const zamanlayici = setTimeout(() => setKalanSaniye((s) => s - 1), 1000);
    return () => clearTimeout(zamanlayici);
  }, [kalanSaniye]);

  async function kodGonder(e) {
    e?.preventDefault();
    setHata(null);
    setYukleniyor(true);
    const { ok, sonuc } = await apiPost("/api/eposta/kod-gonder", {});
    setYukleniyor(false);
    if (!ok) {
      setHata(sonuc.hata ?? "Kod gönderilemedi.");
      return;
    }
    setKod("");
    setKodGonderildi(true);
    setKalanSaniye(sonuc.bekleme ?? 60);
  }

  async function kodDogrula(e) {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    const { ok, sonuc } = await apiPost("/api/eposta/dogrula", { kod });
    setYukleniyor(false);
    if (!ok) {
      setHata(sonuc.hata ?? "Kod doğrulanamadı.");
      return;
    }
    onTamam();
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-white/60">
        {kodGonderildi
          ? `${eposta ?? "E-posta adresine"} 6 haneli bir kod gönderdik. Kod 10 dakika geçerlidir.`
          : aciklama ?? "Talep açabilmek için e-posta adresini doğrulaman gerekiyor. Adresine 6 haneli bir kod göndereceğiz."}
      </p>

      {!kodGonderildi ? (
        <form onSubmit={kodGonder} className="flex flex-col gap-4">
          {hata && <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400">{hata}</p>}
          <Button type="submit" yukleniyor={yukleniyor}>
            Kod Gönder
          </Button>
        </form>
      ) : (
        <form onSubmit={kodDogrula} className="flex flex-col gap-4">
          <TextField
            label="Doğrulama Kodu"
            id="epostaKodu"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            value={kod}
            onChange={(e) => setKod(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6 haneli kod"
          />
          {hata && <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400">{hata}</p>}
          <Button type="submit" yukleniyor={yukleniyor} disabled={kod.length !== 6}>
            Doğrula
          </Button>
          <div className="text-sm">
            <button
              type="button"
              onClick={kodGonder}
              disabled={kalanSaniye > 0 || yukleniyor}
              className="font-medium text-white/50 hover:text-white disabled:opacity-40"
            >
              {kalanSaniye > 0 ? `Yeni kod (${kalanSaniye} sn)` : "Kodu tekrar gönder"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
