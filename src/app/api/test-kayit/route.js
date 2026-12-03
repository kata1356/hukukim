import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Beta test kaydı (herkese açık uç). Kötüye kullanıma karşı: bot tuzağı alanı, IP başına saatlik sınır
// ve toplam kayıt üst sınırı. IP düz yazılmaz, yalnızca özeti tutulur.
const IP_SAATLIK_LIMIT = 5;
const TOPLAM_LIMIT = 500;
const EPOSTA_KALIBI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  const govde = await request.json().catch(() => ({}));

  // Bot tuzağı: gerçek kullanıcı bu alanı görmez ve boş bırakır. Bot doldurduysa sessizce başarılı say.
  if (typeof govde.website === "string" && govde.website.trim() !== "") {
    return NextResponse.json({ basarili: true });
  }

  const email = typeof govde.email === "string" ? govde.email.trim().toLowerCase() : "";
  const ad = typeof govde.ad === "string" ? govde.ad.trim().slice(0, 60) : "";
  const platform = govde.platform === "ios" || govde.platform === "android" ? govde.platform : "";

  if (!EPOSTA_KALIBI.test(email) || email.length > 120) {
    return NextResponse.json({ hata: "Geçerli bir e-posta adresi yaz." }, { status: 400 });
  }
  if (!platform) {
    return NextResponse.json({ hata: "Telefon türünü seç." }, { status: 400 });
  }
  if (govde.onay !== true) {
    return NextResponse.json({ hata: "Devam etmek için onay kutusunu işaretlemelisin." }, { status: 400 });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "bilinmiyor";
  const ipOzeti = createHash("sha256").update(ip).digest("hex").slice(0, 16);

  const birSaatOnce = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const [{ count: ipSayisi }, { count: toplam }] = await Promise.all([
    supabaseAdmin
      .from("test_kullanicilari")
      .select("id", { count: "exact", head: true })
      .eq("ip_ozeti", ipOzeti)
      .gte("created_at", birSaatOnce),
    supabaseAdmin.from("test_kullanicilari").select("id", { count: "exact", head: true }),
  ]);

  if ((ipSayisi ?? 0) >= IP_SAATLIK_LIMIT) {
    return NextResponse.json({ hata: "Çok fazla deneme yaptın, biraz sonra tekrar dene." }, { status: 429 });
  }
  if ((toplam ?? 0) >= TOPLAM_LIMIT) {
    return NextResponse.json({ hata: "Test kontenjanı doldu, ilgin için teşekkürler." }, { status: 409 });
  }

  const { error } = await supabaseAdmin
    .from("test_kullanicilari")
    .insert({ email, ad: ad || null, platform, ip_ozeti: ipOzeti });

  if (error) {
    // 23505: bu e-posta zaten kayıtlı. Kullanıcıya aynı sonucu göster.
    if (error.code === "23505") return NextResponse.json({ basarili: true, tekrar: true });
    console.error("Test kaydı eklenemedi:", error.message);
    return NextResponse.json({ hata: "Kaydın alınamadı, lütfen tekrar dene." }, { status: 500 });
  }

  return NextResponse.json({ basarili: true });
}
