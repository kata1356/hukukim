import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { talebiHavuzaDondur } from "@/lib/talepHavuzaDondur";

// Avukat, üstlendiği ama görüşmesi henüz başlamamış talebi bırakır; talep havuza döner.
export async function POST(request) {
  const yetkiBasligi = request.headers.get("authorization") ?? "";
  const token = yetkiBasligi.replace(/^Bearer\s+/i, "");

  if (!token) {
    return NextResponse.json({ hata: "Oturum bulunamadı." }, { status: 401 });
  }

  const { data: kullaniciVerisi, error: kullaniciHatasi } = await supabaseAdmin.auth.getUser(token);
  if (kullaniciHatasi || !kullaniciVerisi.user) {
    return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });
  }

  const { randevuTalepId } = await request.json();
  if (!randevuTalepId) {
    return NextResponse.json({ hata: "Randevu talebi belirtilmedi." }, { status: 400 });
  }

  const sonuc = await talebiHavuzaDondur({
    talepId: randevuTalepId,
    avukatId: kullaniciVerisi.user.id,
    neden: "avukat_biraktim",
  });

  if (!sonuc.basarili) {
    return NextResponse.json({ hata: sonuc.hata }, { status: sonuc.kod ?? 400 });
  }

  return NextResponse.json({ basarili: true });
}
