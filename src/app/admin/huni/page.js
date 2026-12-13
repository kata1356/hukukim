"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminShell from "@/components/AdminShell";

function yuzde(v) {
  return v === null || v === undefined ? "-" : `%${String(v).replace(".", ",")}`;
}

function dakikaYaz(d) {
  if (d === null || d === undefined) return "-";
  return d < 60 ? `${Math.round(d)} dk` : `${Math.floor(d / 60)} sa ${Math.round(d % 60)} dk`;
}

function gunYaz(donem, haftalik) {
  const [y, a, g] = donem.split("-");
  return haftalik ? `${g}.${a}.${y} haftası` : `${g}.${a}.${y}`;
}

function Tablo({ baslik, satirlar, ilkSutun, haftalik }) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-bold text-white">{baslik}</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-white/50">
            <tr>
              <th className="px-3 py-2">{ilkSutun}</th>
              <th className="px-3 py-2">Talep</th>
              <th className="px-3 py-2">Ödeme</th>
              <th className="px-3 py-2">Avukat gördü</th>
              <th className="px-3 py-2">Kabul</th>
              <th className="px-3 py-2">Tamamlandı</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-white/80">
            {satirlar.map((s) => (
              <tr key={s.donem ?? s.alan}>
                <td className="px-3 py-2 font-semibold text-white">{s.alan ?? gunYaz(s.donem, haftalik)}</td>
                <td className="px-3 py-2">{s.talep}</td>
                <td className="px-3 py-2">{s.odeme} <span className="text-white/40">({yuzde(s.odemeYuzde)})</span></td>
                <td className="px-3 py-2">{s.goruntulenen} <span className="text-white/40">({yuzde(s.goruntulenenYuzde)})</span></td>
                <td className="px-3 py-2">{s.kabul} <span className="text-white/40">({yuzde(s.kabulYuzde)})</span></td>
                <td className="px-3 py-2">{s.tamamlanan} <span className="text-white/40">({yuzde(s.tamamlananYuzde)})</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AdminHuni() {
  const [veri, setVeri] = useState(null);
  const [hata, setHata] = useState(null);

  useEffect(() => {
    let iptal = false;
    async function yukle() {
      const { data } = await supabase.auth.getSession();
      const yanit = await fetch("/api/admin/huni", { headers: { Authorization: `Bearer ${data?.session?.access_token}` } });
      const sonuc = await yanit.json().catch(() => ({}));
      if (iptal) return;
      if (!yanit.ok) setHata(sonuc.hata ?? "Veri alınamadı.");
      else setVeri(sonuc);
    }
    yukle();
    return () => {
      iptal = true;
    };
  }, []);

  return (
    <AdminShell baslik="Talep Hunisi" aciklama="Talepten tamamlanan görüşmeye dönüşüm. Yalnızca sayılar; müvekkil bilgisi ve talep içeriği gösterilmez.">
      {hata && <p className="text-sm text-red-300">{hata}</p>}
      {!veri && !hata && <p className="text-sm text-white/40">Yükleniyor...</p>}
      {veri && (
        <>
          <p className="text-xs leading-relaxed text-white/50">
            Yüzdeler: Ödeme = talebe oranı; Avukat gördü ve Kabul = ödemesi tamamlanan talebe oranı; Tamamlandı = kabul edilene oranı. Ödeme, avukatlar talebi görmeden önce alınır; bu yüzden sıralama Talep, Ödeme, Avukat gördü, Kabul, Tamamlandı biçimindedir.
          </p>

          <section className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-white/50">Ortanca ilk cevap süresi (30 gün)</p>
              <p className="mt-1 text-2xl font-extrabold text-white">{dakikaYaz(veri.genelMedyanDakika)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-white/50">2 saati geçen cevapsız (hâlâ bekleyen)</p>
              <p className="mt-1 text-2xl font-extrabold text-white">{veri.ikiSaatiGecenBekleyen}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-white/50">Üstlenilmeyip iptal edilen (30 gün)</p>
              <p className="mt-1 text-2xl font-extrabold text-white">{veri.cevapsizIptal}</p>
            </div>
          </section>

          <Tablo baslik="Günlük (son 14 gün)" satirlar={veri.gunluk} ilkSutun="Gün" />
          <Tablo baslik="Haftalık (son 8 hafta)" satirlar={veri.haftalik} ilkSutun="Hafta" haftalik />
          <Tablo baslik="Hukuk alanına göre (son 30 gün)" satirlar={veri.alanKirilimi} ilkSutun="Alan" />

          <section className="mt-8">
            <h2 className="text-base font-bold text-white">Yeni zaman kayıtları (son 30 gün)</h2>
            {veri.sutunlar?.zaman ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-white/50">Ortanca talep → ödeme süresi</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">{dakikaYaz(veri.medyanOdemeDakika)}</p>
                  <p className="mt-1 text-xs text-white/40">{veri.odemeZamaniKayitli} kayıt</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-white/50">Ortanca kabul → tamamlanma süresi</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">{dakikaYaz(veri.medyanTamamlanmaDakika)}</p>
                  <p className="mt-1 text-xs text-white/40">{veri.tamamlanmaZamaniKayitli} kayıt</p>
                </div>
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-100">
                  Sütunlar aktif: odeme_zamani, ret_zamani, tamamlanma_zamani okunuyor. Kayıtlar yalnızca SQL çalıştırıldıktan sonraki talepler için dolar.
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-amber-200">Zaman sütunları henüz yok: supabase-huni-takip.sql çalıştırılmamış.</p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-base font-bold text-white">İptal sebebine göre (son 30 gün, iptal ve reddedilen {veri.iptalToplam})</h2>
            {veri.sutunlar?.iptal ? (
              <ul className="mt-3 divide-y divide-white/5 rounded-xl border border-white/10">
                {veri.iptalKirilimi.map((s) => (
                  <li key={s.sebep} className="flex justify-between px-4 py-2.5 text-sm text-white/80">
                    <span>{s.sebep.replaceAll("_", " ")}</span>
                    <span className="font-semibold text-white">{s.sayi}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-amber-200">İptal sebebi sütunu yok: supabase-iptal-sebebi.sql çalıştırılmamış.</p>
            )}
          </section>

          <section className="mt-2">
            {veri.sutunlar?.kaynak ? (
              <Tablo baslik="Kaynağa göre (son 30 gün)" satirlar={veri.kaynakKirilimi} ilkSutun="Kaynak" />
            ) : (
              <p className="mt-6 text-sm text-amber-200">Kaynak sütunları henüz yok: supabase-talep-kaynak.sql çalıştırılmamış.</p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-base font-bold text-white">Avukat bazında ortanca ilk cevap süresi (son 30 gün)</h2>
            {veri.avukatBazinda.length === 0 ? (
              <p className="mt-2 text-sm text-white/40">Henüz üstlenilen talep yok.</p>
            ) : (
              <ul className="mt-3 divide-y divide-white/5 rounded-xl border border-white/10">
                {veri.avukatBazinda.map((a) => (
                  <li key={a.avukat} className="flex justify-between px-4 py-2.5 text-sm text-white/80">
                    <span>{a.avukat} <span className="text-white/40">({a.talepSayisi} talep)</span></span>
                    <span className="font-semibold text-white">{dakikaYaz(a.medyanDakika)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </AdminShell>
  );
}
