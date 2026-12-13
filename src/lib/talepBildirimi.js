import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { smsGonder } from "./sms";
import { epostaGonder } from "./eposta";
import { talepEpostasiOlustur } from "./talepEpostasi";
import { SITE_URL } from "./site";
import { sessizSaatMi } from "./sessizSaat";
import { SMS_AKTIF } from "./smsAyar";
import { geceTalebiBilgisi } from "./talepTakip";
import { olayYaz } from "./talepOlay";

// Bir talepte en fazla kaç avukata bildirim gider (bildirim seli ve SMS maliyeti için sınır).
const EN_FAZLA_AVUKAT = 30;

// true: e-posta ve SMS yalnızca ACİL taleplerde gider; tüm genel taleplerde uygulama içi bildirim gider.
// false: e-posta tüm genel taleplerde de gider (avukatlar talebi ilk görsün). SMS yalnızca ACİL taleplerde gider.
const EPOSTA_VE_SMS_SADECE_ACIL = false;

// Kullanıcıdan gelen metin e-posta/SMS'e girmeden önce güvenli hale getirilir.
function temizle(metin) {
  return String(metin ?? "")
    .replace(/[<>&"'\r\n]/g, " ")
    .trim()
    .slice(0, 60);
}

// true: yalnızca şehri/alanı uyan avukatlara bildirim gider. false: tüm baro onaylı avukatlar bildirim alır
// (uyanlar önce, EN_FAZLA_AVUKAT sınırıyla). Avukat panelindeki aynı ada sahip ayarla (useAvukatTalepleri) tutarlı tutulmalı.
const SADECE_UYGUN_AVUKATLAR = false;

// Baro doğrulaması onaylı avukatlar; talebin şehrine ve/veya uzmanlık alanına uyanlar önce gelir.
// sadeceAvukatIds: yalnızca test için; doluysa bildirim yalnızca bu avukatlara gider.
async function uygunAvukatlar(talep, haricAvukatIds = [], sadeceAvukatIds = null) {
  const { data: avukatlar, error } = await supabaseAdmin.from("avukatlar").select("*").eq("dogrulanmis", true);
  if (error) throw error;

  return (avukatlar ?? [])
    .filter((avukat) => !haricAvukatIds.includes(avukat.id))
    .filter((avukat) => !sadeceAvukatIds || sadeceAvukatIds.includes(avukat.id))
    .map((avukat) => {
      const sehirUyar = Boolean(talep.hedef_sehir) && avukat.sehir === talep.hedef_sehir;
      const alanUyar = (avukat.uzmanlik_alanlari ?? []).includes(talep.hedef_uzmanlik_alani);
      return { avukat, puan: (sehirUyar ? 1 : 0) + (alanUyar ? 1 : 0) };
    })
    .filter((x) => !SADECE_UYGUN_AVUKATLAR || x.puan > 0)
    .sort((a, b) => b.puan - a.puan)
    .slice(0, EN_FAZLA_AVUKAT)
    .map((x) => x.avukat);
}

// Ödemesi tamamlanmış (ya da ücretsiz denemeli) bir genel havuz talebi için uygun avukatlara haber verir.
// KVKK: mesajlara müvekkilin adı, konusu ve açıklaması yazılmaz; yalnızca şehir ve uzmanlık alanı.
// Hata olursa talep akışı etkilenmesin diye hiçbir şey fırlatmaz.
// haricAvukatIds: bildirim gitmeyecek avukatlar (örn. talebi az önce bırakan avukat).
export async function genelTalepBildir(talepId, { haricAvukatIds = [], sadeceAvukatIds = null } = {}) {
  try {
    const { data: talep } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, tur, acil, durum, avukat_id, hedef_sehir, hedef_uzmanlik_alani, odeme_durumu")
      .eq("id", talepId)
      .maybeSingle();

    if (!talep || talep.tur !== "genel" || talep.durum !== "bekliyor" || talep.avukat_id) return;
    if (!["odendi", "muaf"].includes(talep.odeme_durumu)) return;

    const avukatlar = await uygunAvukatlar(talep, haricAvukatIds, sadeceAvukatIds);
    if (avukatlar.length === 0) return;

    const sehir = temizle(talep.hedef_sehir) || "—";
    const alan = temizle(talep.hedef_uzmanlik_alani) || "Genel";
    const acil = Boolean(talep.acil);
    const panelAdresi = `${SITE_URL}/avukat/talepler`;

    // 1) Uygulama içi bildirim (tüm genel taleplerde).
    const { error: bildirimHatasi } = await supabaseAdmin.from("bildirimler").insert(
      avukatlar.map((avukat) => ({
        kullanici_id: avukat.id,
        baslik: acil ? "ACİL talep: yanıt bekliyor" : "Yeni açık havuz talebi",
        mesaj: acil ? `${alan} · ${sehir}. En kısa sürede dönüş yapmanız gerekmektedir.` : `${alan} · ${sehir}`,
        link: "/avukat/talepler",
      }))
    );
    if (bildirimHatasi) console.error("Talep bildirimi eklenemedi:", bildirimHatasi.message);

    if (EPOSTA_VE_SMS_SADECE_ACIL && !acil) return;
    // SMS: acil talepler her saatte gider; normal talepler yalnızca alanı uyan avukatlara ve sessiz saat (23:00-08:00) dışında.
    // Sessiz saatte normal talep için yalnızca e-posta gider. Mesajda kişisel veri yoktur (müvekkil adı, telefonu, sorun metni).
    const sessiz = sessizSaatMi();
    const smsMetni = acil
      ? `Hukukim ACIL talep: ${alan}. En kisa surede donus yapmaniz gerekmektedir. ${panelAdresi}`
      : `Hukukim: ${alan} alanında yeni görüşme talebiniz var. Görüntülemek için: ${panelAdresi}`;

    const gonderimler = avukatlar.flatMap((avukat) => {
      const isler = [];

      if (avukat.email) {
        const { konu, metin, html } = talepEpostasiOlustur({
          acil,
          ad: temizle(avukat.ad_soyad),
          alan,
          panelAdresi,
        });
        isler.push(
          epostaGonder({
            tur: "talep_bildirimi",
            aliciId: avukat.id,
            to: avukat.email,
            gonderen: acil ? "Hukukim Acil Talep <bildirim@hukukim.com>" : undefined,
            konu,
            metin,
            html,
          })
        );
      }

      // SMS yalnızca doğrulanmış telefona gönderilir.
      const alanUyar = (avukat.uzmanlik_alanlari ?? []).includes(talep.hedef_uzmanlik_alani);
      const smsIzni = SMS_AKTIF && (acil || (!sessiz && alanUyar));
      if (smsIzni && avukat.telefon && avukat.telefon_dogrulandi !== false) {
        isler.push(smsGonder(avukat.telefon, smsMetni, { bilgilendirme: true }));
      }

      return isler;
    });

    const sonuclar = await Promise.allSettled(gonderimler);
    await olayYaz(talepId, "avukat", "avukat_bildirimi");
    // Normal talep sessiz saatte (23:00-08:00) geldiyse müvekkile bilgi verilir: süre 08:00'de başlar.
    if (!acil && sessiz) await geceTalebiBilgisi(talepId);
    const basarisiz = sonuclar.filter((s) => s.status === "rejected");
    if (basarisiz.length > 0) {
      console.error(
        `Talep bildirimi: ${basarisiz.length}/${sonuclar.length} gönderim başarısız.`,
        basarisiz[0].reason?.message
      );
    }
  } catch (hata) {
    console.error("Talep bildirimi başarısız:", hata?.message ?? hata);
  }
}

// Hâlâ üstlenilmemiş bir talep için ikinci hatırlatma SMS'i (yalnızca SMS; kişisel veri yok).
// Normal talepte sessiz saat (23:00-08:00) kuralı geçerlidir; yalnızca alanı uyan avukatlara gider.
// Talebi bırakmış avukatlara gönderilmez. Dönüş: gönderilen SMS sayısı.
export async function genelTalepHatirlat(talepId, { sadeceAvukatIds = null } = {}) {
  try {
    const { data: talep } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, tur, acil, durum, avukat_id, hedef_sehir, hedef_uzmanlik_alani, odeme_durumu")
      .eq("id", talepId)
      .maybeSingle();

    if (!talep || talep.tur !== "genel" || talep.durum !== "bekliyor" || talep.avukat_id) return 0;
    if (!["odendi", "muaf"].includes(talep.odeme_durumu)) return 0;

    if (!SMS_AKTIF) return 0;
    const acil = Boolean(talep.acil);
    if (!acil && sessizSaatMi()) return 0;

    let haric = [];
    try {
      const { data: birakanlar } = await supabaseAdmin.from("talep_birakmalari").select("avukat_id").eq("talep_id", talepId);
      haric = (birakanlar ?? []).map((b) => b.avukat_id);
    } catch {
      // tablo yoksa dışlama yapılmaz
    }

    const avukatlar = await uygunAvukatlar(talep, haric, sadeceAvukatIds);
    const alan = temizle(talep.hedef_uzmanlik_alani) || "Genel";
    const metin = `Hukukim: Cevap bekleyen ${alan} talebi var. Görüntülemek için: ${SITE_URL}/avukat/talepler`;

    const hedefler = avukatlar.filter(
      (a) => a.telefon && a.telefon_dogrulandi !== false && (acil || (a.uzmanlik_alanlari ?? []).includes(talep.hedef_uzmanlik_alani))
    );
    const sonuclar = await Promise.allSettled(hedefler.map((a) => smsGonder(a.telefon, metin, { bilgilendirme: true })));
    await olayYaz(talepId, "avukat", "avukat_hatirlatma");
    return sonuclar.filter((s) => s.status === "fulfilled").length;
  } catch (hata) {
    console.error("Talep hatırlatması başarısız:", hata?.message ?? hata);
    return 0;
  }
}

// Sessiz saatte gelen normal talep için, sabah 08:00 olunca alanı uyan avukatlara tek seferlik SMS (SMS açıksa).
export async function genelTalepSabahSms(talepId, { sadeceAvukatIds = null } = {}) {
  try {
    if (!SMS_AKTIF) return 0;
    const { data: talep } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, tur, acil, durum, avukat_id, hedef_sehir, hedef_uzmanlik_alani, odeme_durumu")
      .eq("id", talepId)
      .maybeSingle();
    if (!talep || talep.tur !== "genel" || talep.durum !== "bekliyor" || talep.avukat_id) return 0;
    if (!["odendi", "muaf"].includes(talep.odeme_durumu)) return 0;
    if (talep.acil || sessizSaatMi()) return 0;

    const avukatlar = await uygunAvukatlar(talep, [], sadeceAvukatIds);
    const alan = temizle(talep.hedef_uzmanlik_alani) || "Genel";
    const metin = `Hukukim: ${alan} alanında yeni görüşme talebiniz var. Görüntülemek için: ${SITE_URL}/avukat/talepler`;
    const hedefler = avukatlar.filter(
      (a) => a.telefon && a.telefon_dogrulandi !== false && (a.uzmanlik_alanlari ?? []).includes(talep.hedef_uzmanlik_alani)
    );
    const sonuclar = await Promise.allSettled(hedefler.map((a) => smsGonder(a.telefon, metin, { bilgilendirme: true })));
    await olayYaz(talepId, "avukat", "avukat_sabah_sms");
    return sonuclar.filter((x) => x.status === "fulfilled").length;
  } catch (hata) {
    console.error("Sabah SMS'i başarısız:", hata?.message ?? hata);
    return 0;
  }
}
