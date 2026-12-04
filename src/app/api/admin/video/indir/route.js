import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { VIDEO_BUCKET } from "@/lib/videoAtolyesi";

// Yönetici için 1 saatlik imzalı izleme ya da indirme adresi. indir=true ise tarayıcı dosyayı kaydeder.
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const govde = await request.json().catch(() => ({}));
  const yol = typeof govde.yol === "string" ? govde.yol : "";
  // Yalnızca "<iş-id>/girdi|cikti/<dosya>" biçimindeki yollar.
  if (!/^[0-9a-f-]{36}\/(girdi|cikti)\/[^/]+$/i.test(yol)) {
    return NextResponse.json({ hata: "Geçersiz dosya yolu." }, { status: 400 });
  }

  const secenek = govde.indir === true ? { download: yol.split("/").pop() } : undefined;
  const { data, error } = await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUrl(yol, 3600, secenek);
  if (error || !data) return NextResponse.json({ hata: "Dosya bulunamadı." }, { status: 404 });
  return NextResponse.json({ url: data.signedUrl });
}
