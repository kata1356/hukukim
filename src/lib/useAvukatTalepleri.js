"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// true: havuzda yalnızca şehri/uzmanlığı uyan talepler görünür. false: tüm talepler görünür (uyanlar üstte).
const SADECE_UYGUN_TALEPLER = false;

// Açık havuzda görülen taleplerin görüntülenme kaydı (cevap süresi takibi). Her talep oturum başına bir kez bildirilir.
const bildirilenTalepler = new Set();
async function goruntulemeBildir(talepIdleri) {
  const yeni = talepIdleri.filter((id) => !bildirilenTalepler.has(id));
  if (yeni.length === 0) return;
  yeni.forEach((id) => bildirilenTalepler.add(id));
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return;
    await fetch("/api/talep/goruntulendi", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ talepIds: yeni }),
    });
  } catch {
    // takip kaydı arayüzü etkilemez
  }
}

// Avukatın kendi talepleri ile açık havuz taleplerini yükler ve gerçek zamanlı olarak günceller.
export function useAvukatTalepleri(profil) {
  const [talepler, setTalepler] = useState([]);
  const [acikTalepler, setAcikTalepler] = useState([]);

  useEffect(() => {
    if (!profil?.id) return;
    let iptalEdildi = false;

    async function talepleriYenile() {
      const { data } = await supabase
        .from("randevu_talepleri")
        .select("*")
        .eq("avukat_id", profil.id)
        .order("created_at", { ascending: false });
      if (!iptalEdildi) setTalepler(data ?? []);
    }

    async function acikTalepleriYenile() {
      if (!profil.dogrulanmis) return;
      const { data } = await supabase
        .from("randevu_talepleri")
        .select("*")
        .eq("tur", "genel")
        .eq("durum", "bekliyor")
        .is("avukat_id", null)
        .in("odeme_durumu", ["odendi", "muaf"])
        .order("created_at", { ascending: false });

      const uygunAlanlar = profil.uzmanlik_alanlari ?? [];
      const uyumPuani = (t) =>
        (t.hedef_sehir === profil.sehir ? 1 : 0) + (uygunAlanlar.includes(t.hedef_uzmanlik_alani) ? 1 : 0);

      // Avukat sayısı azken talep sahipsiz kalmasın diye havuzdaki tüm talepler her doğrulanmış
      // avukata gösterilir. Önce acil, sonra şehir/alan uyumu yüksek olanlar, sonra en yeniler gelir.
      // Avukat sayısı artınca SADECE_UYGUN_TALEPLER = true yapılarak eski filtre geri açılabilir.
      const liste = SADECE_UYGUN_TALEPLER ? (data ?? []).filter((t) => uyumPuani(t) > 0) : (data ?? []);
      const sirali = [...liste].sort(
        (a, b) => Number(b.acil) - Number(a.acil) || uyumPuani(b) - uyumPuani(a)
      );
      if (!iptalEdildi) {
        setAcikTalepler(sirali);
        goruntulemeBildir(sirali.map((t) => t.id));
      }
    }

    talepleriYenile();
    acikTalepleriYenile();

    const kanal = supabase
      .channel(`avukat-talepleri-${profil.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "randevu_talepleri", filter: `avukat_id=eq.${profil.id}` },
        talepleriYenile
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "randevu_talepleri", filter: "tur=eq.genel" },
        acikTalepleriYenile
      )
      .subscribe();

    return () => {
      iptalEdildi = true;
      supabase.removeChannel(kanal);
    };
  }, [profil]);

  return { talepler, setTalepler, acikTalepler, setAcikTalepler };
}
