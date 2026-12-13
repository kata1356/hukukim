import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { epostaGonder } from "@/lib/eposta";
import { istekKullanicisi, kodHashle, kodUret } from "@/lib/telefonKodu";
import {
  EPOSTA_KOD_BEKLEME_SANIYE,
  EPOSTA_KOD_GECERLILIK_DAKIKA,
  EPOSTA_KOD_SAATLIK_LIMIT,
  EPOSTA_ONEKI,
} from "@/lib/epostaKodu";

// Giriş yapmış kullanıcının kayıtlı e-posta adresine 6 haneli doğrulama kodu gönderir.
export async function POST(request) {
  const kullanici = await istekKullanicisi(request);
  if (!kullanici?.email) return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });

  const birSaatOnce = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: sonKodlar } = await supabaseAdmin
    .from("telefon_kodlari")
    .select("created_at")
    .eq("user_id", kullanici.id)
    .like("telefon", `${EPOSTA_ONEKI}%`)
    .gte("created_at", birSaatOnce)
    .order("created_at", { ascending: false });

  if ((sonKodlar?.length ?? 0) >= EPOSTA_KOD_SAATLIK_LIMIT) {
    return NextResponse.json({ hata: "Çok fazla deneme yaptın, bir saat sonra tekrar dene." }, { status: 429 });
  }
  if (sonKodlar?.length) {
    const gecen = (Date.now() - new Date(sonKodlar[0].created_at).getTime()) / 1000;
    if (gecen < EPOSTA_KOD_BEKLEME_SANIYE) {
      return NextResponse.json({ hata: `Yeni kod için ${Math.ceil(EPOSTA_KOD_BEKLEME_SANIYE - gecen)} saniye bekle.` }, { status: 429 });
    }
  }

  const kod = kodUret();
  const { error: eklemeHatasi } = await supabaseAdmin.from("telefon_kodlari").insert({
    user_id: kullanici.id,
    telefon: `${EPOSTA_ONEKI}${kullanici.email}`,
    kod_hash: kodHashle(kullanici.id, kod),
    bitis: new Date(Date.now() + EPOSTA_KOD_GECERLILIK_DAKIKA * 60 * 1000).toISOString(),
  });
  if (eklemeHatasi) return NextResponse.json({ hata: "Kod oluşturulamadı." }, { status: 500 });

  try {
    const sonuc = await epostaGonder({
      tur: "eposta_dogrulama",
      aliciId: kullanici.id,
      to: kullanici.email,
      konu: `Hukukim doğrulama kodun: ${kod}`,
      metin: `Hukukim doğrulama kodun: ${kod}\n\nKod ${EPOSTA_KOD_GECERLILIK_DAKIKA} dakika geçerlidir. Kimseyle paylaşma.\n\nHukukim · hukukim.com`,
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Doğrulama kodun</h2>
  <p style="font-size:15px;line-height:1.6;">Talep açabilmek için aşağıdaki kodu gir:</p>
  <p style="font-size:32px;font-weight:800;letter-spacing:8px;margin:16px 0;color:#0E7490;">${kod}</p>
  <p style="font-size:13px;color:#6B7280;">Kod ${EPOSTA_KOD_GECERLILIK_DAKIKA} dakika geçerlidir. Bu kodu kimseyle paylaşma. Bu işlemi sen başlatmadıysan e-postayı yok sayabilirsin.</p>
</div>`,
    });
    if (sonuc?.atlandi) return NextResponse.json({ hata: "E-posta gönderilemedi, lütfen sonra tekrar dene." }, { status: 502 });
  } catch (hata) {
    console.error("Doğrulama e-postası gönderilemedi:", hata.message);
    return NextResponse.json({ hata: "E-posta gönderilemedi, lütfen sonra tekrar dene." }, { status: 502 });
  }

  return NextResponse.json({ basarili: true, bekleme: EPOSTA_KOD_BEKLEME_SANIYE });
}
