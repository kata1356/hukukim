import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { epostaGonder } from "@/lib/eposta";
import { SITE_URL } from "@/lib/site";

// Avukat bir talebi üstlendikten sonra çağrılır; talebi açan müvekkile "görüşmeye başlayabilirsiniz" bildirimi gönderir.
// Güvenlik: yalnızca talebin gerçekten bu avukata atanmış olması ve durumun "kabul" olması halinde çalışır.
export async function POST(request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ hata: "Oturum bulunamadı." }, { status: 401 });

  const { data: kullaniciVerisi, error: kullaniciHatasi } = await supabaseAdmin.auth.getUser(token);
  if (kullaniciHatasi || !kullaniciVerisi.user) {
    return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });
  }

  const { randevuTalepId } = await request.json();
  if (!randevuTalepId) return NextResponse.json({ hata: "Talep belirtilmedi." }, { status: 400 });

  const { data: talep } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, muvekkil_id, avukat_id, durum")
    .eq("id", randevuTalepId)
    .maybeSingle();

  if (!talep || talep.avukat_id !== kullaniciVerisi.user.id || talep.durum !== "kabul" || !talep.muvekkil_id) {
    return NextResponse.json({ hata: "Talep bulunamadı." }, { status: 404 });
  }

  const { data: muvekkil } = await supabaseAdmin
    .from("muvekkiller")
    .select("id, ad_soyad, email")
    .eq("id", talep.muvekkil_id)
    .maybeSingle();

  const mesaj = "Avukat talebinizi üstlendi, görüşmeye başlayabilirsiniz.";
  const link = "/muvekkil/panel";

  const { error: bildirimHatasi } = await supabaseAdmin.from("bildirimler").insert({
    kullanici_id: talep.muvekkil_id,
    baslik: "Avukat talebinizi üstlendi",
    mesaj,
    link,
  });
  if (bildirimHatasi) console.error("Üstlenme bildirimi eklenemedi:", bildirimHatasi.message);

  if (muvekkil?.email) {
    const ad = String(muvekkil.ad_soyad ?? "").replace(/[<>&"']/g, " ").trim().slice(0, 60);
    const adres = `${SITE_URL}${link}`;
    try {
      await epostaGonder({
        tur: "talep_ustlenildi",
        aliciId: muvekkil.id,
        to: muvekkil.email,
        konu: "Avukatınız hazır: görüşmeye başlayabilirsiniz",
        metin: `Merhaba ${ad},\n\nAvukat talebinizi üstlendi, görüşmeye başlayabilirsiniz.\n\nPanel: ${adres}\n\nHukukim · hukukim.com`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Avukatınız hazır</h2>
  <p style="font-size:15px;line-height:1.6;">Merhaba ${ad},</p>
  <p style="font-size:15px;line-height:1.6;">Avukat talebinizi üstlendi, <strong>görüşmeye başlayabilirsiniz.</strong></p>
  <p style="margin:24px 0;"><a href="${adres}" style="background:#0E7490;color:#fff;text-decoration:none;font-weight:700;padding:12px 28px;border-radius:8px;display:inline-block;">Görüşmeye Git</a></p>
  <p style="font-size:12px;color:#6B7280;">Hukukim · hukukim.com</p>
</div>`,
      });
    } catch (hata) {
      console.error("Üstlenme e-postası gönderilemedi:", hata?.message ?? hata);
    }
  }

  return NextResponse.json({ basarili: true });
}
