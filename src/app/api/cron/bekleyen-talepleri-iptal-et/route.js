import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { ilkOdemeyiIadeEt } from "@/lib/iade";
import { denemeHakkiniGeriVer } from "@/lib/talepYardimci";
import { talebiHavuzaDondur, KABUL_ZAMAN_ASIMI_DAKIKA } from "@/lib/talepHavuzaDondur";

// Odenip 15 dakika icinde hicbir avukat tarafindan ustlenilmeyen talepleri
// otomatik iptal edip, ucretli olanlar icin iyzico uzerinden iade baslatir.
// Ayrica ustlenilip KABUL_ZAMAN_ASIMI_DAKIKA icinde baslamayan goruntulu gorusmeleri havuza dondurur.
// Vercel Cron (gunluk) ve Supabase pg_cron (5 dakikada bir) tarafindan cagirilir.
const ZAMAN_ASIMI_DAKIKA = 15;

export async function GET(request) {
  const yetkiBasligi = request.headers.get("authorization") ?? "";
  // CRON_SECRET tanımsızsa "Bearer undefined" ile geçilmesin diye önce varlığı kontrol edilir.
  if (!process.env.CRON_SECRET || yetkiBasligi !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ hata: "Yetkisiz." }, { status: 401 });
  }

  const esikZaman = new Date(Date.now() - ZAMAN_ASIMI_DAKIKA * 60 * 1000).toISOString();

  // 1) Ustlenilip belirli surede baslamayan gorusmeleri havuza dondur. Bu adim hata verse
  // (orn. supabase-talep-birakma.sql henuz calistirilmadiysa) asagidaki iptal/iade akisi etkilenmez.
  const havuzaDonenler = [];
  try {
    const kabulEsigi = new Date(Date.now() - KABUL_ZAMAN_ASIMI_DAKIKA * 60 * 1000).toISOString();
    const { data: takilanlar, error: takilanHatasi } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id")
      .eq("durum", "kabul")
      .eq("tur", "genel")
      .eq("gorusme_sekli", "goruntulu")
      .is("gorusme_baslangic_zamani", null)
      .not("avukat_id", "is", null)
      .lt("kabul_zamani", kabulEsigi);

    if (takilanHatasi) throw takilanHatasi;

    for (const { id } of takilanlar ?? []) {
      const sonuc = await talebiHavuzaDondur({ talepId: id, neden: "zaman_asimi" });
      havuzaDonenler.push({ talepId: id, basarili: sonuc.basarili });
    }
  } catch (hata) {
    console.error("Takilan talepler havuza dondurulemedi:", hata?.message ?? hata);
  }

  // Havuza yeni donen talepler icin 15 dk sayaci donus anindan baslar.
  let yeniDonenIdler = new Set();
  try {
    const { data: yeniDonenler } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id")
      .eq("durum", "bekliyor")
      .gt("havuza_donus_zamani", esikZaman);
    yeniDonenIdler = new Set((yeniDonenler ?? []).map((t) => t.id));
  } catch {
    // Sutun yoksa eski davranis surer.
  }

  // 2) Hic ustlenilmeyen talepleri iptal et ve iade et.
  const { data: bekleyenlerTumu, error } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, muvekkil_id, odeme_tutari, odeme_durumu")
    .eq("durum", "bekliyor")
    .is("avukat_id", null)
    .lt("created_at", esikZaman);

  if (error) {
    return NextResponse.json({ hata: "Sorgu başarısız." }, { status: 500 });
  }

  const bekleyenler = (bekleyenlerTumu ?? []).filter((t) => !yeniDonenIdler.has(t.id));
  const sonuclar = [];

  for (const talep of bekleyenler) {
    // Once atomik iptal: arada bir avukat ustlendiyse (satir donmez) iade
    // baslatilmaz, para ve gorusme birlikte gitmez.
    const { data: iptalEdilen, error: guncelleHatasi } = await supabaseAdmin
      .from("randevu_talepleri")
      .update({ durum: "iptal" })
      .eq("id", talep.id)
      .eq("durum", "bekliyor")
      .is("avukat_id", null)
      .select("id")
      .maybeSingle();

    const durumGuncellendi = !guncelleHatasi && Boolean(iptalEdilen);
    let iadeBasarili = true;

    if (durumGuncellendi && talep.odeme_durumu === "muaf") {
      await denemeHakkiniGeriVer(supabaseAdmin, talep.muvekkil_id);
    }

    if (durumGuncellendi && Number(talep.odeme_tutari || 0) > 0 && talep.odeme_durumu === "odendi") {
      iadeBasarili = (await ilkOdemeyiIadeEt(talep.id)).basarili;

      if (!iadeBasarili) {
        // Iade olmadiysa talep tekrar bekliyor olsun, sonraki calismada yeniden denenir.
        await supabaseAdmin
          .from("randevu_talepleri")
          .update({ durum: "bekliyor" })
          .eq("id", talep.id)
          .eq("durum", "iptal");
      }
    }

    sonuclar.push({ talepId: talep.id, iadeBasarili, durumGuncellendi });
  }

  return NextResponse.json({ islenenSayisi: sonuclar.length, sonuclar, havuzaDonenler });
}
