import { NextResponse, after } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { iyzicoOdemeBaslat, IYZICO_CANLI } from "@/lib/iyzico";
import { IYZICO_DONUS_ADRESI } from "@/lib/site";
import { paketHesapla, DENEME_DAKIKA } from "@/lib/odemeYardimci";
import { ilkGorusmeMi, telefonKullanimda, denemeHakkiniAl, denemeHakkiniGeriVer } from "@/lib/talepYardimci";
import { SMS_DOGRULAMA, EPOSTA_DOGRULAMA } from "@/lib/smsAyar";
import { epostaDogrulandiMi } from "@/lib/epostaKodu";
import { adminBildir } from "@/lib/adminBildirim";
import { DENEME_ACIK } from "@/lib/denemeAyari";
import { genelTalepBildir } from "@/lib/talepBildirimi";
import { olayYaz } from "@/lib/talepOlay";

const BUGUN = () => new Date().toISOString().split("T")[0];

// "0555 123 45 67", "+90 555 123 45 67", "5551234567" gibi girişleri 05XXXXXXXXX biçimine çevirir.
function telefonuNormallestir(deger) {
  const rakamlar = String(deger).replace(/\D/g, "");
  if (rakamlar.length === 12 && rakamlar.startsWith("90")) return `0${rakamlar.slice(2)}`;
  if (rakamlar.length === 10 && rakamlar.startsWith("5")) return `0${rakamlar}`;
  return rakamlar;
}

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

  // SMS kapalıyken talep açmadan önce e-posta doğrulaması gerekir (Google/Apple girişi doğrulanmış sayılır).
  // Açılış formundan açılan hesap (hizli_kayit) bu aşamada muaftır: e-posta, ödemeden sonra panele ilk girişte doğrulanır.
  if (EPOSTA_DOGRULAMA && !epostaDogrulandiMi(kullanici) && kullanici.app_metadata?.hizli_kayit !== true) {
    return NextResponse.json({ hata: "Talep açmak için önce e-posta adresini doğrulamalısın.", kod: "eposta_dogrulama" }, { status: 403 });
  }
  const { hedefSehir, hedefUzmanlikAlani, konu, aciklama, gorusmeSekli, paketDakika, acil, telefon, kaynak } =
    await request.json();

  // Uygulama içi mesajlaşma yok: yalnızca görüntülü görüşme talebi açılabilir (eski sekme/sürümlerden gelen "mesaj" reddedilir).
  if (gorusmeSekli !== "goruntulu") {
    return NextResponse.json({ hata: "Şu an yalnızca görüntülü görüşme sunuyoruz. Sayfayı yenileyip tekrar dene." }, { status: 400 });
  }

  const denemeMi = paketDakika === "deneme";
  if (denemeMi && !DENEME_ACIK) {
    return NextResponse.json({ hata: "Lütfen bir görüşme süresi seç." }, { status: 400 });
  }
  const paket = denemeMi ? { dakika: DENEME_DAKIKA, tutar: 0 } : paketHesapla(paketDakika);
  if (!paket || !hedefSehir || !hedefUzmanlikAlani || !konu || !gorusmeSekli) {
    return NextResponse.json({ hata: "Eksik veya geçersiz bilgi." }, { status: 400 });
  }

  const { data: muvekkilProfili } = await supabaseAdmin
    .from("muvekkiller")
    .select("ad_soyad, email, telefon, telefon_dogrulandi, sehir")
    .eq("id", kullanici.id)
    .maybeSingle();

  if (!muvekkilProfili) {
    return NextResponse.json({ hata: "Müvekkil profili bulunamadı." }, { status: 404 });
  }

  if (SMS_DOGRULAMA) {
    // Talep (ve ücretsiz deneme) için telefon numarası SMS koduyla doğrulanmış olmalı.
    if (!muvekkilProfili.telefon || !muvekkilProfili.telefon_dogrulandi) {
      return NextResponse.json(
        { hata: "Talep açmak için önce telefon numaranı doğrulamalısın." },
        { status: 403 }
      );
    }
  } else {
    // SMS doğrulaması kapalıyken (acil kapatma anahtarı): telefon eskisi gibi doğrulamasız alınır.
    const yeniTelefon = typeof telefon === "string" ? telefonuNormallestir(telefon) : "";
    // Biçim yalnızca hesapta henüz numara yokken kontrol edilir; kayıtlı numarası olan müvekkil
    // formdan gelen (kullanılmayacak) değer yüzünden engellenmez.
    if (!muvekkilProfili.telefon && yeniTelefon && !/^0\d{10}$/.test(yeniTelefon)) {
      return NextResponse.json({ hata: "Telefon numarası 11 haneli olmalı (05XXXXXXXXX)." }, { status: 400 });
    }
    if (!muvekkilProfili.telefon && yeniTelefon) {
      if (await telefonKullanimda(supabaseAdmin, yeniTelefon, kullanici.id)) {
        return NextResponse.json({ hata: "Bu telefon numarası başka bir hesapta kayıtlı." }, { status: 409 });
      }
      const { error: telefonHatasi } = await supabaseAdmin
        .from("muvekkiller")
        .update({ telefon: yeniTelefon })
        .eq("id", kullanici.id);
      if (telefonHatasi) {
        return NextResponse.json({ hata: "Bu telefon numarası başka bir hesapta kayıtlı." }, { status: 409 });
      }
      muvekkilProfili.telefon = yeniTelefon;
    }
    if (!muvekkilProfili.telefon) {
      return NextResponse.json({ hata: "Telefon numarası gerekli." }, { status: 400 });
    }
  }

  if (!muvekkilProfili.sehir) {
    await supabaseAdmin.from("muvekkiller").update({ sehir: hedefSehir }).eq("id", kullanici.id);
  }

  // Çift gönderim koruması: son 15 dakikada aynı müvekkilin aynı metinle açtığı, avukata iletilmiş talep varsa yenisi açılmaz.
  {
    const { data: tekrar } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, odeme_durumu")
      .eq("muvekkil_id", kullanici.id)
      .eq("durum", "bekliyor")
      .eq("aciklama", aciklama)
      .in("odeme_durumu", ["muaf", "odendi"])
      .gte("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString())
      .limit(1)
      .maybeSingle();
    if (tekrar) {
      return NextResponse.json({ talepId: tekrar.id, ucretsiz: true, tekrar: true });
    }
  }

  // Ücretsiz deneme: numara başına bir kez, ödeme alınmaz. Hakkı önce alıyoruz
  // ki aynı numarayla eşzamanlı iki istek ikisi de deneme kullanamasın.
  if (denemeMi) {
    const hakVar =
      (await ilkGorusmeMi(supabaseAdmin, kullanici.id)) &&
      (await denemeHakkiniAl(supabaseAdmin, kullanici.id, muvekkilProfili.telefon));

    if (!hakVar) {
      return NextResponse.json(
        { hata: "Ücretsiz deneme hakkını daha önce kullanmışsın. Bir paket seçerek devam edebilirsin." },
        { status: 409 }
      );
    }
  }

  // Talep kaynağı (kişisel veri içermez): istemciden gelen utm etiketleri ve Google Ads tıklaması var/yok.
  const temizEtiket = (d) => (typeof d === "string" ? d.replace(/[^\p{L}\p{N}_.\- ]/gu, "").slice(0, 80) || null : null);
  const kaynakBilgisi = {
    utm_source: temizEtiket(kaynak?.utm_source),
    utm_medium: temizEtiket(kaynak?.utm_medium),
    utm_campaign: temizEtiket(kaynak?.utm_campaign),
    gclid_var: kaynak?.gclid_var === true,
  };

  const talepKaydi = {
      muvekkil_id: kullanici.id,
      avukat_id: null,
      tur: "genel",
      acil: !!acil,
      hedef_sehir: hedefSehir,
      hedef_uzmanlik_alani: hedefUzmanlikAlani,
      muvekkil_ad_soyad: muvekkilProfili.ad_soyad,
      konu,
      aciklama,
      gorusme_sekli: gorusmeSekli,
      tarih: BUGUN(),
      paket_dakika: paket.dakika,
      paket_tutari: paket.tutar,
      odeme_tutari: paket.tutar,
      odeme_durumu: denemeMi ? "muaf" : "gerekli",
  };

  let { data: yeniTalep, error: eklemeHatasi } = await supabaseAdmin
    .from("randevu_talepleri")
    .insert({ ...talepKaydi, ...kaynakBilgisi })
    .select()
    .single();

  // Kaynak sütunları henüz yoksa (supabase-talep-kaynak.sql çalıştırılmadıysa) talep kaynaksız oluşturulur.
  if (eklemeHatasi && /utm_|gclid_var/.test(eklemeHatasi.message ?? "")) {
    ({ data: yeniTalep, error: eklemeHatasi } = await supabaseAdmin.from("randevu_talepleri").insert(talepKaydi).select().single());
  }

  if (eklemeHatasi || !yeniTalep) {
    if (denemeMi) await denemeHakkiniGeriVer(supabaseAdmin, kullanici.id);
    return NextResponse.json({ hata: "Talep oluşturulamadı." }, { status: 500 });
  }

  // Açılış sayfası kısa formundan gelen talep (sunucuda işaretli hesap): ödeme bekleme hatırlatması için olay kaydı.
  if (kullanici.app_metadata?.hizli_kayit === true && !denemeMi) {
    after(() => olayYaz(yeniTalep.id, "muvekkil", "hizli_form", kullanici.id));
  }

  // Yönetici bildirimi: her yeni talepte (ödeme tamamlansın ya da tamamlanmasın). Müvekkil adı, telefonu ve sorun metni YOK.
  after(() =>
    adminBildir({
      tip: "yeni_talep",
      baslik: `Yeni talep: ${hedefUzmanlikAlani} (${acil ? "ACİL" : "normal"})`,
      satirlar: [
        `Alan: ${hedefUzmanlikAlani}`,
        `Tür: ${acil ? "ACİL" : "Normal"}`,
        `Ödeme: ${denemeMi ? "ücretsiz deneme (ödeme gerekmez)" : `ödeme bekleniyor (${paket.tutar} TL)`}`,
        `Oluşturulma: ${new Date(yeniTalep.created_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "medium", timeStyle: "short" })}`,
      ],
      link: `/admin/talepler/${yeniTalep.id}`,
      sadeceOzelAdres: true,
    })
  );

  if (denemeMi) {
    // Ücretsiz denemede ödeme beklenmez; talep havuza düştüğü anda uygun avukatlara haber verilir.
    after(() => genelTalepBildir(yeniTalep.id));
    return NextResponse.json({ talepId: yeniTalep.id, ucretsiz: true });
  }

  const merchantOid = `TLP${yeniTalep.id.replace(/-/g, "").slice(0, 20)}${Date.now()}`.slice(0, 64);
  const tutarKurus = Math.round(paket.tutar * 100);
  const userIp = istekIpAdresi(request);

  const { error: odemeEklemeHatasi } = await supabaseAdmin.from("odemeler").insert({
    merchant_oid: merchantOid,
    ad_soyad: muvekkilProfili.ad_soyad,
    email: muvekkilProfili.email,
    tutar: paket.tutar,
    test_modu: !IYZICO_CANLI,
    durum: "basladi",
    muvekkil_id: kullanici.id,
    randevu_talep_id: yeniTalep.id,
  });

  if (odemeEklemeHatasi) {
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
    sepetAdi: `Hukukim - ${paket.dakika} dk Görüşme Paketi`,
    donusAdresi: IYZICO_DONUS_ADRESI,
  });

  if (!basarili) {
    return NextResponse.json({ hata: hata ?? "iyzico ödeme formu başlatılamadı." }, { status: 400 });
  }

  await supabaseAdmin.from("odemeler").update({ iyzico_token: iyzicoToken }).eq("merchant_oid", merchantOid);

  return NextResponse.json({ talepId: yeniTalep.id, icerik });
}
