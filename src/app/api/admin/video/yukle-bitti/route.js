import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { yoneticiIstegi } from "@/lib/adminYetki";

// Tarayıcı tüm dosyaları yükledikten sonra işi "yüklendi" durumuna alır.
export async function POST(request) {
  const yetki = await yoneticiIstegi(request);
  if (yetki.hata) return NextResponse.json({ hata: yetki.hata }, { status: yetki.durum });

  const govde = await request.json().catch(() => ({}));
  const isId = typeof govde.isId === "string" ? govde.isId : "";
  const girdiler = (Array.isArray(govde.girdiler) ? govde.girdiler : [])
    .filter((g) => typeof g?.yol === "string" && g.yol.startsWith(`${isId}/girdi/`))
    .map((g) => ({ yol: g.yol, ad: String(g.ad ?? "").slice(0, 200), boyut: Number(g.boyut ?? 0) }));

  if (!isId || girdiler.length === 0) return NextResponse.json({ hata: "Eksik bilgi." }, { status: 400 });

  const mesaj = "Videolar yüklendi, incelenmeyi bekliyor.";
  const { error } = await supabaseAdmin
    .from("video_isleri")
    .update({ girdiler, durum: "yuklendi", yuzde: 5, mesaj })
    .eq("id", isId);
  if (error) return NextResponse.json({ hata: "İş güncellenemedi." }, { status: 500 });

  await supabaseAdmin.from("video_is_olaylari").insert({ is_id: isId, durum: "yuklendi", yuzde: 5, mesaj });
  return NextResponse.json({ basarili: true });
}
