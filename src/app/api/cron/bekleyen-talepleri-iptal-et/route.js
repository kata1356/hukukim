import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { ilkOdemeyiIadeEt } from "@/lib/iade";
import { denemeHakkiniGeriVer } from "@/lib/talepYardimci";
import { talebiHavuzaDondur, KABUL_ZAMAN_ASIMI_DAKIKA } from "@/lib/talepHavuzaDondur";
import { genelTalepHatirlat } from "@/lib/talepBildirimi";
import { musaitDegilBildir } from "@/lib/talepTakip";

// Odenip 15 dakika icinde hicbir avukat tarafindan ustlenilmeyen talepleri
// otomatik iptal edip, ucretli olanlar icin iyzico uzerinden iade baslatir.
// Ayrica ustlenilip KABUL_ZAMAN_ASIMI_DAKIKA icinde baslamayan goruntulu gorusmeleri havuza dondurur.
// Vercel Cron (gunluk) ve Supabase pg_cron (5 dakikada bir) tarafindan cagirilir.
const ZAMAN_ASIMI_DAKIKA = 15;
// Hâlâ üstlenilmemiş talep için ikinci hatırlatma SMS'i bu dakikadan sonra gider (iptal süresi 15 dk olduğu için 30. dk uygulanamaz).
const HATIRLATMA_DAKIKA = 5;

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

  // 1b) Hâlâ üstlenilmemiş taleplere (5 dk geçti, iptale 15 dk kala) tek seferlik hatırlatma SMS'i.
  const hatirlatilanlar = [];
  try {
    const hatirlatmaEsigi = new Date(Date.now() - HATIRLATMA_DAKIKA * 60 * 1000).toISOString();
    const { data: adaylar } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, created_at, havuza_donus_zamani")
      .eq("durum", "bekliyor")
      .eq("tur", "genel")
      .is("avukat_id", null)
      .in("odeme_durumu", ["odendi", "muaf"])
      .lt("created_at", hatirlatmaEsigi);

    const uygunlar = (adaylar ?? []).filter((t) => {
      const baslangic = t.havuza_donus_zamani && t.havuza_donus_zamani > t.created_at ? t.havuza_donus_zamani : t.created_at;
      return baslangic < hatirlatmaEsigi && baslangic >= esikZaman;
    });

    if (uygunlar.length > 0) {
      const { data: gonderilmis } = await supabaseAdmin
        .from("gorusme_olaylari")
        .select("randevu_talep_id")
        .eq("olay", "avukat_hatirlatma")
        .in("randevu_talep_id", uygunlar.map((t) => t.id));
      const zatenVar = new Set((gonderilmis ?? []).map((o) => o.randevu_talep_id));
      for (const t of uygunlar.filter((x) => !zatenVar.has(x.id))) {
        const sayi = await genelTalepHatirlat(t.id);
        hatirlatilanlar.push({ talepId: t.id, smsSayisi: sayi });
      }
    }
  } catch (hata) {
    console.error("Hatirlatma adimi basarisiz:", hata?.message ?? hata);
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

    // Müvekkile "müsait avukat bulunamadı" haberi: yalnızca iptal ve (varsa) iade başarılıysa, tek seferlik.
    if (durumGuncellendi && iadeBasarili) await musaitDegilBildir(talep.id);

    sonuclar.push({ talepId: talep.id, iadeBasarili, durumGuncellendi });
  }

  return NextResponse.json({ islenenSayisi: sonuclar.length, sonuclar, havuzaDonenler, hatirlatilanlar });
}
