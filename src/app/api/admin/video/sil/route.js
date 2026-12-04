import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";
import { VIDEO_BUCKET } from "@/lib/videoAtolyesi";

// İşi ve dosyalarını siler (depolama alanını boşaltmak için).
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const govde = await request.json().catch(() => ({}));
  const isId = typeof govde.isId === "string" ? govde.isId : "";
  if (!/^[0-9a-f-]{36}$/i.test(isId)) return NextResponse.json({ hata: "Geçersiz iş." }, { status: 400 });

  const { data: is } = await supabaseAdmin.from("video_isleri").select("girdiler, ciktilar").eq("id", isId).maybeSingle();
  const yollar = [...(is?.girdiler ?? []), ...(is?.ciktilar ?? [])].map((d) => d.yol).filter(Boolean);
  if (yollar.length > 0) await supabaseAdmin.storage.from(VIDEO_BUCKET).remove(yollar);

  const { error } = await supabaseAdmin.from("video_isleri").delete().eq("id", isId);
  if (error) return NextResponse.json({ hata: "Silinemedi." }, { status: 500 });
  return NextResponse.json({ basarili: true });
}
