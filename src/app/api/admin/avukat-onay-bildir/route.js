import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { epostaGonder } from "@/lib/eposta";
import { SITE_URL } from "@/lib/site";

// Aynı avukata art arda "onaylandınız" e-postası gitmesin (doğrula/kaldır/doğrula oynamalarına karşı).
const TEKRAR_SAAT = 24;

// Yönetici bir avukatı doğruladığında avukata "onaylandınız, müvekkil talepleri artık görünüyor" e-postası gönderir.
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const { avukatId } = await request.json().catch(() => ({}));
  if (!avukatId) return NextResponse.json({ hata: "Eksik bilgi." }, { status: 400 });

  const { data: avukat } = await supabaseAdmin
    .from("avukatlar")
    .select("ad_soyad, email, dogrulanmis")
    .eq("id", avukatId)
    .maybeSingle();

  if (!avukat?.email) return NextResponse.json({ hata: "Avukatın e-posta adresi yok." }, { status: 404 });
  if (!avukat.dogrulanmis) return NextResponse.json({ hata: "Avukat doğrulanmış değil." }, { status: 400 });

  const esik = new Date(Date.now() - TEKRAR_SAAT * 60 * 60 * 1000).toISOString();
  const { data: onceki } = await supabaseAdmin
    .from("admin_bildirim_log")
    .select("id")
    .eq("tip", "avukat_onay")
    .eq("kullanici_id", avukatId)
    .gt("created_at", esik)
    .limit(1);
  if (onceki?.length) {
    return NextResponse.json({ hata: "Bu avukata son 24 saat içinde zaten onay e-postası gönderildi." }, { status: 429 });
  }

  const ad = String(avukat.ad_soyad ?? "").replace(/[<>&"']/g, " ").trim();
  const adres = `${SITE_URL}/avukat/talepler`;
  const konu = "Hukukim: profiliniz onaylandı, müvekkil talepleri artık sizde";

  const metin =
    `Merhaba ${ad},\n\n` +
    `Profiliniz onaylandı. Artık "Doğrulanmış Avukat" rozetiniz var ve müvekkil taleplerini görüp üstlenebiliyorsunuz.\n\n` +
    `Nasıl çalışıyor? Yeni bir talep açıldığında size e-posta ve panelde bildirim gelir. Talebi ilk üstlenen avukata atanır, ` +
    `bu yüzden bildirimi görür görmez panele girmenizi öneririz.\n\n` +
    `Talepler: ${adres}\n\n` +
    `Telefonunuza bildirim almak için Hukukim mobil uygulamasını indirip aynı hesapla giriş yapabilirsiniz. ` +
    `Bir sorunuz olursa panelinizdeki Canlı Destek düğmesiyle bize yazabilirsiniz.\n\n` +
    `Hukukim Ekibi`;

  const html =
    `<div style="font-family:Arial,sans-serif;max-width:540px;line-height:1.6;color:#111">` +
    `<p>Merhaba ${ad},</p>` +
    `<p><strong>Profiliniz onaylandı.</strong> Artık "Doğrulanmış Avukat" rozetiniz var ve müvekkil taleplerini görüp üstlenebiliyorsunuz.</p>` +
    `<p><strong>Nasıl çalışıyor?</strong> Yeni bir talep açıldığında size e-posta ve panelde bildirim gelir. Talebi <strong>ilk üstlenen avukata</strong> atanır, ` +
    `bu yüzden bildirimi görür görmez panele girmenizi öneririz.</p>` +
    `<p style="margin:22px 0"><a href="${adres}" style="background:#22d3ee;color:#0b1220;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Taleplere git</a></p>` +
    `<p>Telefonunuza bildirim almak için Hukukim mobil uygulamasını indirip aynı hesapla giriş yapabilirsiniz. ` +
    `Bir sorunuz olursa panelinizdeki <strong>Canlı Destek</strong> düğmesiyle bize yazabilirsiniz.</p>` +
    `<p>Hukukim Ekibi</p></div>`;

  try {
    await epostaGonder({ to: avukat.email, konu, metin, html, tur: "avukat_onay", aliciId: avukatId });
  } catch (hata) {
    console.error("Avukat onay e-postası gönderilemedi:", hata?.message);
    return NextResponse.json({ hata: "E-posta gönderilemedi." }, { status: 502 });
  }

  await supabaseAdmin.from("admin_bildirim_log").insert({ tip: "avukat_onay", kullanici_id: avukatId });
  return NextResponse.json({ basarili: true });
}
