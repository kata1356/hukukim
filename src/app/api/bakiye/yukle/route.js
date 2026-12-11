import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { iyzicoOdemeBaslat, IYZICO_CANLI } from "@/lib/iyzico";
import { IYZICO_DONUS_ADRESI } from "@/lib/site";
import { BAKIYE_EN_AZ, BAKIYE_EN_COK } from "@/lib/odemeYardimci";

function istekIpAdresi(request) {
  const ileriIp = request.headers.get("x-forwarded-for");
  if (ileriIp) return ileriIp.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "85.34.78.112";
}

// Müvekkil bakiyesine para yükler: iyzico ödeme formu başlatır. Ödeme onaylanınca
// odemeIsle ("BKY" ön eki) tutarı bakiyeye ekler. Yeni talep ya da görüşme oluşturmaz.
export async function POST(request) {
  const yetkiBasligi = request.headers.get("authorization") ?? "";
  const token = yetkiBasligi.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ hata: "Oturum bulunamadı." }, { status: 401 });

  const { data: kullaniciVerisi, error: kullaniciHatasi } = await supabaseAdmin.auth.getUser(token);
  if (kullaniciHatasi || !kullaniciVerisi.user) {
    return NextResponse.json({ hata: "Oturum geçersiz." }, { status: 401 });
  }
  const kullanici = kullaniciVerisi.user;

  const { tutar } = await request.json().catch(() => ({}));
  const yuklenecek = Number(tutar);
  if (!Number.isInteger(yuklenecek) || yuklenecek < BAKIYE_EN_AZ || yuklenecek > BAKIYE_EN_COK) {
    return NextResponse.json(
      { hata: `Yüklenecek tutar ${BAKIYE_EN_AZ} ile ${BAKIYE_EN_COK} TL arasında, tam sayı olmalı.` },
      { status: 400 }
    );
  }

  const { data: muvekkil } = await supabaseAdmin
    .from("muvekkiller")
    .select("ad_soyad, email, telefon")
    .eq("id", kullanici.id)
    .maybeSingle();
  if (!muvekkil) return NextResponse.json({ hata: "Müvekkil profili bulunamadı." }, { status: 404 });

  const merchantOid = `BKY${kullanici.id.replace(/-/g, "").slice(0, 20)}${Date.now()}`.slice(0, 64);

  const { error: eklemeHatasi } = await supabaseAdmin.from("odemeler").insert({
    merchant_oid: merchantOid,
    ad_soyad: muvekkil.ad_soyad,
    email: muvekkil.email,
    tutar: yuklenecek,
    test_modu: !IYZICO_CANLI,
    durum: "basladi",
    muvekkil_id: kullanici.id,
  });
  if (eklemeHatasi) return NextResponse.json({ hata: "Ödeme kaydı oluşturulamadı." }, { status: 500 });

  const { basarili, token: iyzicoToken, icerik, hata } = await iyzicoOdemeBaslat({
    siparisNo: merchantOid,
    userIp: istekIpAdresi(request),
    kullaniciId: kullanici.id,
    email: muvekkil.email,
    adSoyad: muvekkil.ad_soyad,
    telefon: muvekkil.telefon,
    tutarKurus: yuklenecek * 100,
    sepetAdi: `Hukukim - Bakiye Yükleme (${yuklenecek} TL)`,
    donusAdresi: IYZICO_DONUS_ADRESI,
  });
  if (!basarili) return NextResponse.json({ hata: hata ?? "iyzico ödeme formu başlatılamadı." }, { status: 400 });

  await supabaseAdmin.from("odemeler").update({ iyzico_token: iyzicoToken }).eq("merchant_oid", merchantOid);

  return NextResponse.json({ icerik, tutar: yuklenecek });
}
