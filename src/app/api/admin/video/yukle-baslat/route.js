import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { VIDEO_BUCKET, DOSYA_UST_SINIR, EN_FAZLA_DOSYA, guvenliAd } from "@/lib/videoAtolyesi";

// Yeni bir iş açar ve her dosya için imzalı yükleme adresi verir. Dosyalar tarayıcıdan doğrudan depolamaya
// yüklenir (sunucudan geçmez), böylece büyük videolar Vercel gövde sınırına takılmaz.
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const govde = await request.json().catch(() => ({}));
  const baslik = typeof govde.baslik === "string" ? govde.baslik.trim().slice(0, 120) : "";
  const notlar = typeof govde.notlar === "string" ? govde.notlar.trim().slice(0, 2000) : "";
  const dosyalar = Array.isArray(govde.dosyalar) ? govde.dosyalar : [];

  if (!baslik) return NextResponse.json({ hata: "Bir başlık yaz." }, { status: 400 });
  if (dosyalar.length === 0 || dosyalar.length > EN_FAZLA_DOSYA) {
    return NextResponse.json({ hata: `1 ile ${EN_FAZLA_DOSYA} arasında video seç.` }, { status: 400 });
  }
  for (const d of dosyalar) {
    const ad = String(d?.ad ?? "");
    const boyut = Number(d?.boyut ?? 0);
    const videoMu = String(d?.tur ?? "").startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv)$/i.test(ad);
    if (!videoMu) return NextResponse.json({ hata: `${ad || "Dosya"} bir video değil.` }, { status: 400 });
    if (boyut <= 0 || boyut > DOSYA_UST_SINIR) {
      return NextResponse.json({ hata: `${ad} çok büyük (en fazla 500 MB).` }, { status: 400 });
    }
  }

  const { data: is, error } = await supabaseAdmin
    .from("video_isleri")
    .insert({ baslik, notlar: notlar || null, durum: "yukleniyor", yuzde: 0, mesaj: "Videolar yükleniyor..." })
    .select("id")
    .single();
  if (error || !is) {
    console.error("Video işi oluşturulamadı:", error?.message);
    return NextResponse.json({ hata: "İş oluşturulamadı (video-atolyesi SQL dosyası çalıştırıldı mı?)." }, { status: 500 });
  }

  const yuklemeler = [];
  for (let i = 0; i < dosyalar.length; i++) {
    const yol = `${is.id}/girdi/${i + 1}-${guvenliAd(dosyalar[i].ad)}`;
    const { data, error: urlHatasi } = await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUploadUrl(yol);
    if (urlHatasi || !data) {
      console.error("İmzalı yükleme adresi alınamadı:", urlHatasi?.message);
      await supabaseAdmin.from("video_isleri").delete().eq("id", is.id);
      return NextResponse.json({ hata: "Yükleme adresi alınamadı." }, { status: 500 });
    }
    yuklemeler.push({ yol, token: data.token, ad: dosyalar[i].ad, boyut: dosyalar[i].boyut });
  }

  return NextResponse.json({ isId: is.id, yuklemeler });
}
