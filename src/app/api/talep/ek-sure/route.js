import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { iyzicoOdemeBaslat, IYZICO_CANLI } from "@/lib/iyzico";
import { IYZICO_DONUS_ADRESI } from "@/lib/site";
import { GORUSME_PAKETLERI } from "@/lib/odemeYardimci";
import { dailyOdaSuresiniAyarla } from "@/lib/daily";
import { gorusmeBitisMs, SURE_TOLERANSI_MS } from "@/lib/gorusmeYardimci";

// İstemcinin ödeme onayını beklediği en uzun süre (VideoGorusmeButonu ile aynı: 3 dakika).
const ODEME_BEKLEME_MS = 3 * 60 * 1000;

// Gorusme sirasinda paket suresi bitmek uzereyken satin alinabilecek ek sure paketleri
// (5 ve 10 dakikalik hazir paketler). Gecersiz/eksik dakika en kucuk pakete duser.
const EK_SURE_PAKETLERI = GORUSME_PAKETLERI.slice(0, 2);

function istekIpAdresi(request) {
  const ileriIp = request.headers.get("x-forwarded-for");
  if (ileriIp) return ileriIp.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "85.34.78.112";
}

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

  const kullanici = kullaniciVerisi.user;
  const { randevuTalepId, dakika, bakiyeden } = await request.json();
  const ekSurePaketi = EK_SURE_PAKETLERI.find((p) => p.dakika === Number(dakika)) ?? EK_SURE_PAKETLERI[0];

  if (!randevuTalepId) {
    return NextResponse.json({ hata: "Randevu talebi belirtilmedi." }, { status: 400 });
  }

  const { data: talep, error: talepHatasi } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("*")
    .eq("id", randevuTalepId)
    .maybeSingle();

  if (talepHatasi || !talep) {
    return NextResponse.json({ hata: "Randevu talebi bulunamadı." }, { status: 404 });
  }

  if (talep.muvekkil_id !== kullanici.id) {
    return NextResponse.json({ hata: "Bu randevu sana ait değil." }, { status: 403 });
  }

  if (talep.durum !== "kabul") {
    return NextResponse.json({ hata: "Bu görüşme aktif değil." }, { status: 400 });
  }

  // Süresi çoktan dolmuş bir görüşmeye ek süre alınamaz.
  const planlananBitisMs = gorusmeBitisMs(talep);
  if (planlananBitisMs && Date.now() > planlananBitisMs + SURE_TOLERANSI_MS) {
    return NextResponse.json({ hata: "Görüşme süresi doldu." }, { status: 410 });
  }

  const { data: muvekkilProfili } = await supabaseAdmin
    .from("muvekkiller")
    .select("ad_soyad, email, telefon")
    .eq("id", kullanici.id)
    .maybeSingle();

  if (!muvekkilProfili) {
    return NextResponse.json({ hata: "Müvekkil profili bulunamadı." }, { status: 404 });
  }

  // Bakiyeden ödeme: iyzico formu açmadan, görüşme kesilmeden süre anında eklenir.
  if (bakiyeden) {
    const iade = (tutar) => supabaseAdmin.rpc("bakiye_ekle", { p_muvekkil_id: kullanici.id, p_tutar: tutar });
    const { data: dusum, error: dusumHatasi } = await supabaseAdmin.rpc("bakiye_dakika_dus", {
      p_muvekkil_id: kullanici.id,
      p_tutar: ekSurePaketi.tutar,
    });
    const dusulen = Number(dusum?.[0]?.dusulen_tutar ?? 0);
    if (dusumHatasi || dusulen < ekSurePaketi.tutar) {
      if (dusulen > 0) await iade(dusulen);
      return NextResponse.json({ hata: "Bakiyen yetersiz. Bakiye yükleyebilir ya da kartla ödeyebilirsin.", yetersiz: true }, { status: 402 });
    }

    const { error: guncellemeHatasi } = await supabaseAdmin
      .from("randevu_talepleri")
      .update({
        paket_dakika: Number(talep.paket_dakika || 0) + ekSurePaketi.dakika,
        paket_tutari: Number(talep.paket_tutari || 0) + ekSurePaketi.tutar,
        odeme_tutari: Number(talep.odeme_tutari || 0) + ekSurePaketi.tutar,
      })
      .eq("id", randevuTalepId);
    if (guncellemeHatasi) {
      await iade(ekSurePaketi.tutar);
      return NextResponse.json({ hata: "Ek süre eklenemedi, bakiyen iade edildi." }, { status: 500 });
    }

    // Kayıt için bakiye ödemesini odemeler tablosuna işle (iyzico belirteci yok).
    await supabaseAdmin.from("odemeler").insert({
      merchant_oid: `EKB${ekSurePaketi.dakika}X${randevuTalepId.replace(/-/g, "").slice(0, 20)}${Date.now()}`.slice(0, 64),
      ad_soyad: muvekkilProfili.ad_soyad,
      email: muvekkilProfili.email,
      tutar: ekSurePaketi.tutar,
      test_modu: !IYZICO_CANLI,
      durum: "basarili",
      muvekkil_id: kullanici.id,
      randevu_talep_id: randevuTalepId,
    });

    if (talep.gorusme_baslangic_zamani) {
      try {
        const yeniBitisMs = gorusmeBitisMs({ ...talep, paket_dakika: Number(talep.paket_dakika || 0) + ekSurePaketi.dakika });
        await dailyOdaSuresiniAyarla(`hukukim-${randevuTalepId}`, yeniBitisMs + SURE_TOLERANSI_MS);
      } catch (err) {
        console.error("Bakiyeden ek süre sonrası oda süresi uzatılamadı:", err);
      }
    }
    return NextResponse.json({ bakiyedenAlindi: true, ekDakika: ekSurePaketi.dakika });
  }

  // Sipariş numarası ek süre dakikasını taşır (EKP<dakika>X...); bildirim ucu paketi buradan çözer.
  const merchantOid = `EKP${ekSurePaketi.dakika}X${randevuTalepId.replace(/-/g, "").slice(0, 20)}${Date.now()}`.slice(0, 64);
  const tutarKurus = Math.round(ekSurePaketi.tutar * 100);
  const userIp = istekIpAdresi(request);

  const { error: eklemeHatasi } = await supabaseAdmin.from("odemeler").insert({
    merchant_oid: merchantOid,
    ad_soyad: muvekkilProfili.ad_soyad,
    email: muvekkilProfili.email,
    tutar: ekSurePaketi.tutar,
    test_modu: !IYZICO_CANLI,
    durum: "basladi",
    muvekkil_id: kullanici.id,
    randevu_talep_id: randevuTalepId,
  });

  if (eklemeHatasi) {
    return NextResponse.json({ hata: "Ödeme kaydı oluşturulamadı." }, { status: 500 });
  }

  const { basarili, token: iyzicoToken, icerik, hata } = await iyzicoOdemeBaslat({
    siparisNo: merchantOid,
    userIp,
    kullaniciId: kullanici.id,
    email: muvekkilProfili.email,
    adSoyad: muvekkilProfili.ad_soyad,
    telefon: muvekkilProfili.telefon,
    tutarKurus,
    sepetAdi: `Hukukim - Ek Süre (${ekSurePaketi.dakika} dk)`,
    donusAdresi: IYZICO_DONUS_ADRESI,
  });

  if (!basarili) {
    return NextResponse.json({ hata: hata ?? "iyzico ödeme formu başlatılamadı." }, { status: 400 });
  }

  await supabaseAdmin.from("odemeler").update({ iyzico_token: iyzicoToken }).eq("merchant_oid", merchantOid);

  // Ödeme penceresi açıkken görüşme kesilmesin: oda bitişi, ödeme bekleme süresi (istemcinin
  // ödeme sorgulama süresiyle aynı) kadar geçici olarak uzatılır. Ödeme onaylanırsa bildirim
  // ucu bitişi yeni süreye göre ayarlar; onaylanmazsa oda bu sürenin sonunda kapanır.
  const bitisMs = gorusmeBitisMs(talep);
  if (bitisMs) {
    try {
      await dailyOdaSuresiniAyarla(`hukukim-${randevuTalepId}`, bitisMs + ODEME_BEKLEME_MS);
    } catch (err) {
      console.error("Ek süre ödeme penceresi için oda uzatılamadı:", err);
    }
  }

  return NextResponse.json({ icerik, ekDakika: ekSurePaketi.dakika });
}
