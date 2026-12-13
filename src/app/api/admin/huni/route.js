import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { huniHesapla } from "@/lib/huniHesap";

// Admin huni ekranı verisi. Yalnızca yöneticiler görebilir. Müvekkil adı, telefonu ve sorun metni SELECT'e dahil edilmez.
const TEMEL_ALANLAR = "id, created_at, tur, acil, durum, odeme_durumu, hedef_uzmanlik_alani, avukat_id, kabul_zamani, havuza_donus_zamani";
const ZAMAN_ALANLARI = "odeme_zamani, ret_zamani, tamamlanma_zamani"; // supabase-huni-takip.sql
const KAYNAK_ALANLARI = "utm_source, utm_medium, utm_campaign, gclid_var"; // supabase-talep-kaynak.sql
const IPTAL_ALANLARI = "iptal_sebebi"; // supabase-iptal-sebebi.sql

// Bir sütun grubunun veritabanında olup olmadığını yoklar (SQL dosyaları çalıştırılmadıysa sütunlar yoktur).
async function sutunVarMi(sutunlar) {
  const { error } = await supabaseAdmin.from("randevu_talepleri").select(sutunlar).limit(1);
  return !error;
}
const GUN = 60;

async function tumSatirlar(sorguFabrikasi) {
  const sonuc = [];
  for (let baslangic = 0; ; baslangic += 1000) {
    const { data, error } = await sorguFabrikasi().range(baslangic, baslangic + 999);
    if (error) throw error;
    sonuc.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return sonuc;
}

export async function GET(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const baslangic = new Date(Date.now() - GUN * 86400000).toISOString();
  try {
    const sutunlar = { zaman: await sutunVarMi(ZAMAN_ALANLARI), kaynak: await sutunVarMi(KAYNAK_ALANLARI), iptal: await sutunVarMi(IPTAL_ALANLARI) };
    const ALANLAR = [TEMEL_ALANLAR, sutunlar.zaman ? ZAMAN_ALANLARI : null, sutunlar.kaynak ? KAYNAK_ALANLARI : null, sutunlar.iptal ? IPTAL_ALANLARI : null].filter(Boolean).join(", ");
    const talepler = await tumSatirlar(() =>
      supabaseAdmin.from("randevu_talepleri").select(ALANLAR).gte("created_at", baslangic).order("created_at", { ascending: false })
    );
    const olaylar = await tumSatirlar(() =>
      supabaseAdmin.from("gorusme_olaylari").select("randevu_talep_id").eq("olay", "avukat_goruntuledi").gte("created_at", baslangic).order("created_at")
    );
    const { data: avukatlar } = await supabaseAdmin.from("avukatlar").select("id, ad_soyad");
    const avukatAdlari = Object.fromEntries((avukatlar ?? []).map((a) => [a.id, a.ad_soyad]));

    const sonuc = huniHesapla({
      talepler,
      goruntulemeIdleri: olaylar.map((o) => o.randevu_talep_id),
      avukatAdlari,
      sutunlar,
    });
    return NextResponse.json(sonuc);
  } catch (hata) {
    return NextResponse.json({ hata: hata?.message ?? "Veri alınamadı." }, { status: 500 });
  }
}
