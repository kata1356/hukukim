import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { ilkOdemeyiIadeEt } from "@/lib/iade";
import { denemeHakkiniGeriVer } from "@/lib/talepYardimci";
import { talebiHavuzaDondur, KABUL_ZAMAN_ASIMI_DAKIKA } from "@/lib/talepHavuzaDondur";
import { genelTalepHatirlat, genelTalepSabahSms } from "@/lib/talepBildirimi";
import {
  talepBaslangicZamani,
  ustlenmeSuresi,
  hatirlatmaSuresi,
  ODEMESIZ_TEMIZLEME_DK,
} from "@/lib/talepSureleri";
import { musaitDegilBildir } from "@/lib/talepTakip";
import { odemeHatirlat, ODEME_HATIRLATMA_DK, HIZLI_TALEP_SAKLAMA_SAAT } from "@/lib/odemeHatirlatma";
import { iptalGuncelle } from "@/lib/talepIptal";

// Odenip 15 dakika icinde hicbir avukat tarafindan ustlenilmeyen talepleri
// otomatik iptal edip, ucretli olanlar icin iyzico uzerinden iade baslatir.
// Ayrica ustlenilip KABUL_ZAMAN_ASIMI_DAKIKA icinde baslamayan goruntulu gorusmeleri havuza dondurur.
// Vercel Cron (gunluk) ve Supabase pg_cron (5 dakikada bir) tarafindan cagirilir.
// Ustlenme suresi normal talepte 60 dk, acil talepte 15 dk, ucretsiz deneme (muaf) talepte 24 saat; hatirlatma normal talepte 20., acil talepte 5. dk
// (src/lib/talepSureleri.js). Normal talep sessiz saatte (23:00-08:00) olustuysa sure 08:00'de baslar.
// Odemesi tamamlanmamis (terk edilmis odeme) talepler 15 dakikada temizlenir.

export async function GET(request) {
  const yetkiBasligi = request.headers.get("authorization") ?? "";
  // CRON_SECRET tanımsızsa "Bearer undefined" ile geçilmesin diye önce varlığı kontrol edilir.
  if (!process.env.CRON_SECRET || yetkiBasligi !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ hata: "Yetkisiz." }, { status: 401 });
  }

  const simdi = new Date();
  const odemesizEsik = new Date(simdi.getTime() - ODEMESIZ_TEMIZLEME_DK * 60 * 1000).toISOString();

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

  // Odenmis ve ustlenilmeyi bekleyen havuz talepleri (sure hesabi talepBaslangicZamani ile yapilir).
  const { data: havuzTalepleri, error: havuzHatasi } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, acil, created_at, havuza_donus_zamani, odeme_durumu")
    .eq("durum", "bekliyor")
    .eq("tur", "genel")
    .is("avukat_id", null)
    .in("odeme_durumu", ["odendi", "muaf"]);
  if (havuzHatasi) {
    return NextResponse.json({ hata: "Sorgu başarısız." }, { status: 500 });
  }

  // 1b) Hatirlatma (normal 20. dk, acil 5. dk) ve gece talepleri icin 08:00 SMS'i. Her biri talep basina tek seferdir.
  const hatirlatilanlar = [];
  const sabahSmsler = [];
  try {
    const havuzIdleri = (havuzTalepleri ?? []).map((t) => t.id);
    let olaylar = [];
    if (havuzIdleri.length > 0) {
      const { data } = await supabaseAdmin
        .from("gorusme_olaylari")
        .select("randevu_talep_id, olay")
        .in("olay", ["avukat_hatirlatma", "avukat_sabah_sms"])
        .in("randevu_talep_id", havuzIdleri);
      olaylar = data ?? [];
    }
    const varMi = (id, olay) => olaylar.some((o) => o.randevu_talep_id === id && o.olay === olay);

    for (const t of havuzTalepleri ?? []) {
      const baslangic = talepBaslangicZamani(t);
      if (baslangic > simdi) continue; // sure henuz baslamadi (gece talebi, 08:00 bekleniyor)
      const gecenDk = (simdi - baslangic) / 60000;

      // Gece (sessiz saat) talebi: sure 08:00'de basladiginda avukatlara tek seferlik SMS (SMS acikken).
      if (!t.acil && baslangic > new Date(t.created_at) && !varMi(t.id, "avukat_sabah_sms")) {
        const sayi = await genelTalepSabahSms(t.id);
        sabahSmsler.push({ talepId: t.id, smsSayisi: sayi });
        continue;
      }
      if (gecenDk >= hatirlatmaSuresi(t.acil) && gecenDk < ustlenmeSuresi(t.acil, t.odeme_durumu) && !varMi(t.id, "avukat_hatirlatma")) {
        const sayi = await genelTalepHatirlat(t.id);
        hatirlatilanlar.push({ talepId: t.id, smsSayisi: sayi });
      }
    }
  } catch (hata) {
    console.error("Hatirlatma adimi basarisiz:", hata?.message ?? hata);
  }

  // 1c) Acilis formundan gelen (hizli_form olayli) odemesiz talepler: 1 saat sonra TEK hatirlatma e-postasi,
  // 15 dk yerine 24 saat saklanir. Baska hatirlatma gonderilmez.
  const hizliIdleri = new Set();
  const odemeHatirlatilanlar = [];
  try {
    const saklamaBaslangici = new Date(simdi.getTime() - (HIZLI_TALEP_SAKLAMA_SAAT + 1) * 3600000).toISOString();
    const { data: hizliOlaylar } = await supabaseAdmin
      .from("gorusme_olaylari")
      .select("randevu_talep_id")
      .eq("olay", "hizli_form")
      .gte("created_at", saklamaBaslangici);
    for (const o of hizliOlaylar ?? []) hizliIdleri.add(o.randevu_talep_id);

    if (hizliIdleri.size > 0) {
      const hatirlatmaEsigi = new Date(simdi.getTime() - ODEME_HATIRLATMA_DK * 60000).toISOString();
      const { data: adaylar } = await supabaseAdmin
        .from("randevu_talepleri")
        .select("id")
        .in("id", [...hizliIdleri])
        .eq("durum", "bekliyor")
        .eq("odeme_durumu", "gerekli")
        .is("avukat_id", null)
        .lt("created_at", hatirlatmaEsigi);
      const adayIdleri = (adaylar ?? []).map((t) => t.id);
      if (adayIdleri.length > 0) {
        const { data: gonderilmis } = await supabaseAdmin
          .from("gorusme_olaylari")
          .select("randevu_talep_id")
          .eq("olay", "odeme_hatirlatma")
          .in("randevu_talep_id", adayIdleri);
        const gonderilenSet = new Set((gonderilmis ?? []).map((o) => o.randevu_talep_id));
        for (const id of adayIdleri.filter((i) => !gonderilenSet.has(i))) {
          if (await odemeHatirlat(id)) odemeHatirlatilanlar.push(id);
        }
      }
    }
  } catch (hata) {
    console.error("Odeme hatirlatma adimi basarisiz:", hata?.message ?? hata);
  }

  // 2) Hic ustlenilmeyen talepleri iptal et ve iade et: odenmis olanlar ustlenme suresi dolunca, odemesizler 15 dk sonra
  // (acilis formundan gelen odemesiz talepler 24 saat sonra).
  const hizliSaklamaEsigi = new Date(simdi.getTime() - HIZLI_TALEP_SAKLAMA_SAAT * 3600000).toISOString();
  const { data: odemesizAdaylar } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, muvekkil_id, odeme_tutari, odeme_durumu, created_at")
    .eq("durum", "bekliyor")
    .is("avukat_id", null)
    .not("odeme_durumu", "in", "(odendi,muaf)")
    .lt("created_at", odemesizEsik);
  const odemesizler = (odemesizAdaylar ?? []).filter((t) => !hizliIdleri.has(t.id) || t.created_at < hizliSaklamaEsigi);

  const suresiDolanIdler = new Set(
    (havuzTalepleri ?? [])
      .filter((t) => (simdi - talepBaslangicZamani(t)) / 60000 >= ustlenmeSuresi(t.acil, t.odeme_durumu))
      .map((t) => t.id)
  );
  const suresiDolanlar = (havuzTalepleri ?? []).filter((t) => suresiDolanIdler.has(t.id));
  const bekleyenler = [
    ...(odemesizler ?? []),
    ...suresiDolanlar.map((t) => ({ id: t.id, odeme_durumu: t.odeme_durumu })),
  ];
  // Odenmis talepler icin iade tutari ve muvekkil gerekli: tam satirlari cek.
  if (suresiDolanlar.length > 0) {
    const { data: tamSatirlar } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, muvekkil_id, odeme_tutari, odeme_durumu")
      .in("id", suresiDolanlar.map((t) => t.id));
    const harita = new Map((tamSatirlar ?? []).map((x) => [x.id, x]));
    for (let i = 0; i < bekleyenler.length; i++) {
      const tam = harita.get(bekleyenler[i].id);
      if (tam) bekleyenler[i] = tam;
    }
  }
  const sonuclar = [];

  for (const talep of bekleyenler) {
    // Once atomik iptal: arada bir avukat ustlendiyse (satir donmez) iade
    // baslatilmaz, para ve gorusme birlikte gitmez.
    const sebep = ["odendi", "muaf"].includes(talep.odeme_durumu) ? "sure_doldu" : "odeme_tamamlanmadi";
    const { data: iptalEdilen, error: guncelleHatasi } = await iptalGuncelle(
      (guncelleme) =>
        supabaseAdmin
          .from("randevu_talepleri")
          .update(guncelleme)
          .eq("id", talep.id)
          .eq("durum", "bekliyor")
          .is("avukat_id", null)
          .select("id")
          .maybeSingle(),
      sebep
    );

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

  return NextResponse.json({ islenenSayisi: sonuclar.length, sonuclar, havuzaDonenler, hatirlatilanlar, sabahSmsler, odemeHatirlatilanlar });
}
