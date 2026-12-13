import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { istekKullanicisi, kodHashle } from "@/lib/telefonKodu";
import { EPOSTA_KOD_DENEME_LIMIT, EPOSTA_ONEKI } from "@/lib/epostaKodu";

// E-posta kodunu doğrular; başarılıysa kullanıcının app_metadata.eposta_dogrulandi alanı true yapılır
// (app_metadata yalnızca sunucudan yazılabilir, kullanıcı değiştiremez).
export async function POST(request) {
  const kullanici = await istekKullanicisi(request);
  if (!kullanici) return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });

  const { kod } = await request.json().catch(() => ({}));
  if (typeof kod !== "string" || !/^\d{6}$/.test(kod)) {
    return NextResponse.json({ hata: "6 haneli kodu gir." }, { status: 400 });
  }

  const { data: kayit } = await supabaseAdmin
    .from("telefon_kodlari")
    .select("*")
    .eq("user_id", kullanici.id)
    .like("telefon", `${EPOSTA_ONEKI}%`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!kayit || new Date(kayit.bitis) < new Date()) {
    return NextResponse.json({ hata: "Kodun süresi doldu, yeni kod iste." }, { status: 400 });
  }
  if (kayit.deneme >= EPOSTA_KOD_DENEME_LIMIT) {
    return NextResponse.json({ hata: "Çok fazla hatalı deneme, kod kilitlendi. Yeni kod iste." }, { status: 429 });
  }
  if (kayit.kod_hash !== kodHashle(kullanici.id, kod)) {
    await supabaseAdmin.from("telefon_kodlari").update({ deneme: kayit.deneme + 1 }).eq("id", kayit.id);
    return NextResponse.json({ hata: "Kod hatalı." }, { status: 400 });
  }

  const { error } = await supabaseAdmin.auth.admin.updateUserById(kullanici.id, {
    app_metadata: { ...(kullanici.app_metadata ?? {}), eposta_dogrulandi: true },
  });
  if (error) return NextResponse.json({ hata: "Doğrulama kaydedilemedi." }, { status: 500 });

  await supabaseAdmin.from("telefon_kodlari").delete().eq("user_id", kullanici.id).like("telefon", `${EPOSTA_ONEKI}%`);
  return NextResponse.json({ basarili: true });
}
