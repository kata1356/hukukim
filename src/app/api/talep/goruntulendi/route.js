import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Onaylı avukat açık havuzdaki talepleri görüntülediğinde çağrılır (cevap süresi takibi).
// Yalnızca olay kaydı tutulur: hangi talep, hangi avukat, ne zaman. Talep içeriği saklanmaz.
export async function POST(request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ hata: "Oturum bulunamadı." }, { status: 401 });

  const { data: kullaniciVerisi, error: kullaniciHatasi } = await supabaseAdmin.auth.getUser(token);
  if (kullaniciHatasi || !kullaniciVerisi.user) return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });
  const avukatId = kullaniciVerisi.user.id;

  const { data: avukat } = await supabaseAdmin.from("avukatlar").select("id, dogrulanmis").eq("id", avukatId).maybeSingle();
  if (!avukat?.dogrulanmis) return NextResponse.json({ hata: "Yetkisiz." }, { status: 403 });

  const govde = await request.json().catch(() => ({}));
  const idler = Array.isArray(govde.talepIds) ? govde.talepIds.filter((x) => typeof x === "string").slice(0, 50) : [];
  if (idler.length === 0) return NextResponse.json({ kaydedilen: 0 });

  // Yalnızca hâlâ açık havuzda olan talepler sayılır.
  const { data: acik } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id")
    .in("id", idler)
    .eq("tur", "genel")
    .eq("durum", "bekliyor")
    .is("avukat_id", null);
  const acikIdler = (acik ?? []).map((t) => t.id);
  if (acikIdler.length === 0) return NextResponse.json({ kaydedilen: 0 });

  const { data: var_ } = await supabaseAdmin
    .from("gorusme_olaylari")
    .select("randevu_talep_id")
    .eq("olay", "avukat_goruntuledi")
    .eq("kullanici_id", avukatId)
    .in("randevu_talep_id", acikIdler);
  const kayitli = new Set((var_ ?? []).map((o) => o.randevu_talep_id));
  const yeni = acikIdler.filter((id) => !kayitli.has(id));

  if (yeni.length > 0) {
    await supabaseAdmin
      .from("gorusme_olaylari")
      .insert(yeni.map((id) => ({ randevu_talep_id: id, kullanici_id: avukatId, rol: "avukat", olay: "avukat_goruntuledi" })));
  }

  return NextResponse.json({ kaydedilen: yeni.length });
}
