import { NextResponse } from "next/server";
import { HIZLI_KAYIT_ISARETI, girisBelirteci, hesapBul, kodDogrula, kodGonder } from "@/lib/hizliKayit";

// Açılış sayfası kısa formu, 2. adım: e-posta kodunu doğrular ve tek kullanımlık giriş belirteci verir
// (istemci supabase.auth.verifyOtp ile oturum açar, sonra /api/talep/olustur çağrılır).
export async function POST(request) {
  const g = await request.json().catch(() => ({}));
  const eposta = String(g.eposta ?? "").trim().toLowerCase();

  // Kod yeniden gönderme isteği.
  if (g.yenidenGonder === true) {
    const hesap = await hesapBul(eposta);
    if (!hesap || hesap.app_metadata?.[HIZLI_KAYIT_ISARETI] !== true) return NextResponse.json({ hata: "Hesap bulunamadı." }, { status: 404 });
    const sonuc = await kodGonder(hesap);
    if (!sonuc.ok) return NextResponse.json({ hata: sonuc.hata, bekleme: sonuc.bekleme }, { status: sonuc.durum });
    return NextResponse.json({ basarili: true, bekleme: sonuc.bekleme });
  }

  if (typeof g.kod !== "string" || !/^\d{6}$/.test(g.kod)) return NextResponse.json({ hata: "6 haneli kodu gir." }, { status: 400 });

  const hesap = await hesapBul(eposta);
  // Yalnızca açılış formuyla oluşturulmuş hesaplar bu yoldan oturum alabilir.
  if (!hesap || hesap.app_metadata?.[HIZLI_KAYIT_ISARETI] !== true) return NextResponse.json({ hata: "Kod hatalı." }, { status: 400 });

  const sonuc = await kodDogrula(hesap, g.kod);
  if (!sonuc.ok) return NextResponse.json({ hata: sonuc.hata }, { status: sonuc.durum });

  const belirtec = await girisBelirteci(eposta);
  if (!belirtec) return NextResponse.json({ hata: "Oturum açılamadı, lütfen tekrar dene." }, { status: 500 });
  return NextResponse.json({ basarili: true, tokenHash: belirtec.tokenHash });
}
