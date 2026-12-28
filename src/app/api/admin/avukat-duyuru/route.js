import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { epostaGonder } from "@/lib/eposta";

const SIGMA = (d) => String(d ?? "").replace(/[<>&"']/g, " ").trim();
const KACIS = (d) => String(d).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function alicilar() {
  const { data } = await supabaseAdmin
    .from("avukatlar")
    .select("id, ad_soyad, email")
    .eq("dogrulanmis", true)
    .not("email", "is", null);
  return (data ?? []).filter((a) => a.email);
}

// GET: duyurunun gideceği doğrulanmış avukat sayısı (gönderim yapmaz).
export async function GET(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });
  return NextResponse.json({ sayi: (await alicilar()).length });
}

// POST { konu, metin, test }: test=true ise yalnızca oturumdaki yöneticiye, değilse tüm doğrulanmış avukatlara gider.
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const { konu, metin, test } = await request.json().catch(() => ({}));
  const temizKonu = String(konu ?? "").trim().slice(0, 150);
  const temizMetin = String(metin ?? "").trim().slice(0, 5000);
  if (!temizKonu || !temizMetin) {
    return NextResponse.json({ hata: "Konu ve mesaj boş olamaz." }, { status: 400 });
  }

  const hedefler = test
    ? [{ id: null, ad_soyad: yetki.yonetici?.ad_soyad ?? "Yönetici", email: yetki.kullanici.email }]
    : await alicilar();
  if (!hedefler.length || !hedefler[0].email) {
    return NextResponse.json({ hata: "Alıcı bulunamadı." }, { status: 404 });
  }

  let gonderilen = 0;
  let basarisiz = 0;
  for (const a of hedefler) {
    const ad = SIGMA(a.ad_soyad);
    const govde = `Merhaba ${ad},\n\n${temizMetin}\n\nHukukim Ekibi`;
    const html =
      `<div style="font-family:Arial,sans-serif;max-width:540px;line-height:1.6;color:#111">` +
      `<p>Merhaba ${KACIS(ad)},</p>` +
      temizMetin
        .split(/\n{2,}/)
        .map((p) => `<p>${KACIS(p).replace(/\n/g, "<br>")}</p>`)
        .join("") +
      `<p>Hukukim Ekibi</p></div>`;
    try {
      await epostaGonder({ to: a.email, konu: temizKonu, metin: govde, html, tur: "avukat_duyuru", aliciId: a.id });
      gonderilen += 1;
    } catch (hata) {
      basarisiz += 1;
      console.error("Avukat duyurusu gönderilemedi:", hata?.message);
    }
  }

  return NextResponse.json({ basarili: true, test: !!test, gonderilen, basarisiz });
}
