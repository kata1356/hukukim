import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { telefonKullanimda } from "@/lib/talepYardimci";
import { HIZLI_KAYIT_ISARETI, girisBelirteci, hesapBul, kodGonder, rastgeleSifre } from "@/lib/hizliKayit";

function telefonuNormallestir(deger) {
  const rakamlar = String(deger ?? "").replace(/\D/g, "");
  if (rakamlar.length === 12 && rakamlar.startsWith("90")) return `0${rakamlar.slice(2)}`;
  if (rakamlar.length === 10 && rakamlar.startsWith("5")) return `0${rakamlar}`;
  return rakamlar;
}

// Açılış sayfası kısa formu. YENİ e-posta: hesap arka planda açılır (rastgele şifre, kullanıcıya verilmez), oturum hemen verilir
// ve talep kaydedilip ödemeye geçilir; e-posta ödemeden sonra panele ilk girişte doğrulanır.
// Bu e-postayla daha önce açılış formundan açılmış bir hesap varsa oturum KOD OLMADAN verilmez (hesap devralmayı önlemek için):
// e-postaya kod gönderilir ve /api/talep/hizli-dogrula ile doğrulanır.
export async function POST(request) {
  const g = await request.json().catch(() => ({}));
  const adSoyad = String(g.adSoyad ?? "").trim().slice(0, 120);
  const eposta = String(g.eposta ?? "").trim().toLowerCase().slice(0, 160);
  const telefon = telefonuNormallestir(g.telefon);
  const aciklama = String(g.aciklama ?? "").trim();

  if (g.webSitesi) return NextResponse.json({ basarili: true }); // honeypot: bot
  if (!adSoyad || adSoyad.length < 3) return NextResponse.json({ hata: "Ad soyad gerekli." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(eposta)) return NextResponse.json({ hata: "Geçerli bir e-posta adresi yaz." }, { status: 400 });
  if (!/^0\d{10}$/.test(telefon)) return NextResponse.json({ hata: "Telefon numarası 11 haneli olmalı (05XXXXXXXXX)." }, { status: 400 });
  if (aciklama.length < 10) return NextResponse.json({ hata: "Sorununu birkaç cümleyle yaz." }, { status: 400 });
  if (g.kvkk !== true) return NextResponse.json({ hata: "KVKK onayı gerekli." }, { status: 400 });

  let kullanici = await hesapBul(eposta);
  let yeniHesap = false;

  if (kullanici) {
    if (kullanici.app_metadata?.[HIZLI_KAYIT_ISARETI] !== true) {
      return NextResponse.json(
        { hata: "Bu e-posta adresiyle bir hesabın var. Giriş yaparak devam et.", kod: "hesap_var" },
        { status: 409 }
      );
    }
    // Aynı kişi formu yeniden dolduruyor: hesap yeniden kullanılır, yalnızca kod yeniden gönderilir.
  } else {
    // Sahte/otomatik kayıt dalgasına karşı devre kesici: son 1 saatte çok sayıda form gönderildiyse yeni hesap açılmaz.
    const saatOnce = new Date(Date.now() - 3600000).toISOString();
    const { count: sonSaat } = await supabaseAdmin
      .from("gorusme_olaylari")
      .select("id", { count: "exact", head: true })
      .eq("olay", "hizli_form")
      .gte("created_at", saatOnce);
    if ((sonSaat ?? 0) >= 40) {
      return NextResponse.json({ hata: "Şu an çok yoğunuz, lütfen birkaç dakika sonra tekrar dene." }, { status: 429 });
    }
    if (await telefonKullanimda(supabaseAdmin, telefon, null)) {
      return NextResponse.json({ hata: "Bu telefon numarası başka bir hesapta kayıtlı. Giriş yaparak devam et.", kod: "hesap_var" }, { status: 409 });
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: eposta,
      password: rastgeleSifre(),
      email_confirm: true, // uygulama içi doğrulama app_metadata.eposta_dogrulandi ile ayrıca tutulur
      app_metadata: { [HIZLI_KAYIT_ISARETI]: true },
      user_metadata: { rol: "muvekkil", profil: { ad_soyad: adSoyad, kvkk_onay: true, telefon } },
    });
    if (error || !data?.user) return NextResponse.json({ hata: "Kayıt oluşturulamadı, lütfen tekrar dene." }, { status: 500 });
    kullanici = data.user;
    yeniHesap = true;

    const kayit = { id: kullanici.id, email: eposta, ad_soyad: adSoyad, telefon, kvkk_onay: true };
    let { error: profilHatasi } = await supabaseAdmin.from("muvekkiller").insert(kayit);
    if (profilHatasi) {
      await supabaseAdmin.auth.admin.deleteUser(kullanici.id);
      return NextResponse.json({ hata: "Kayıt oluşturulamadı, lütfen tekrar dene." }, { status: 500 });
    }

    // Kayıt kaynağı (kişisel veri değil): sütunlar yoksa sessizce atlanır.
    const temiz = (d) => (typeof d === "string" ? d.replace(/[^\p{L}\p{N}_.\- ]/gu, "").slice(0, 80) || null : null);
    const kaynak = {
      utm_source: temiz(g.kaynak?.utm_source),
      utm_medium: temiz(g.kaynak?.utm_medium),
      utm_campaign: temiz(g.kaynak?.utm_campaign),
      kaynak: "acilis_formu",
    };
    await supabaseAdmin.from("muvekkiller").update(kaynak).eq("id", kullanici.id);
  }

  if (yeniHesap) {
    const belirtec = await girisBelirteci(eposta);
    if (!belirtec) return NextResponse.json({ hata: "Oturum açılamadı, lütfen tekrar dene." }, { status: 500 });
    return NextResponse.json({ basarili: true, kodGerekli: false, tokenHash: belirtec.tokenHash });
  }

  const sonuc = await kodGonder(kullanici);
  if (!sonuc.ok) return NextResponse.json({ hata: sonuc.hata, bekleme: sonuc.bekleme }, { status: sonuc.durum });
  return NextResponse.json({ basarili: true, kodGerekli: true, bekleme: sonuc.bekleme });
}
