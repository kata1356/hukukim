import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { smsGonder } from "./sms";
import { epostaGonder } from "./eposta";
import { SITE_URL } from "./site";
import { sessizSaatMi } from "./sessizSaat";
import { SMS_AKTIF } from "./smsAyar";
import { olayYaz } from "./talepOlay";

// Hiçbir avukat talebi üstlenmeden süre dolup talep iptal edilince müvekkile haber verir.
// Müvekkil, aynı alandaki onaylı avukatları rastgele sırayla görür ve talebini (ilk metniyle) yeniden gönderir.
// Talep başka bir avukata OTOMATİK ATANMAZ. E-posta her zaman gider; SMS yalnızca sessiz saat (23:00-08:00) dışında.
export async function musaitDegilBildir(talepId) {
  try {
    const { data: talep } = await supabaseAdmin
      .from("randevu_talepleri")
      .select("id, muvekkil_id, odeme_durumu, odeme_tutari")
      .eq("id", talepId)
      .maybeSingle();
    if (!talep?.muvekkil_id) return false;

    const { data: muvekkil } = await supabaseAdmin
      .from("muvekkiller")
      .select("id, ad_soyad, email, telefon, telefon_dogrulandi")
      .eq("id", talep.muvekkil_id)
      .maybeSingle();
    if (!muvekkil) return false;

    const link = `${SITE_URL}/avukatlar?tekrar=${talep.id}`;
    const iadeVar = talep.odeme_durumu === "odendi" && Number(talep.odeme_tutari || 0) > 0;
    const ad = String(muvekkil.ad_soyad ?? "").replace(/[<>&"']/g, " ").trim().slice(0, 60);
    const iadeMetni = iadeVar ? " Ödemen iade ediliyor." : "";

    const gonderimler = [];
    if (muvekkil.email) {
      gonderimler.push(
        epostaGonder({
          tur: "talep_musait_degil",
          aliciId: muvekkil.id,
          to: muvekkil.email,
          konu: "Talebin için müsait avukat bulunamadı",
          metin: `Merhaba ${ad},\n\nSeçtiğin alanda talebini şu an üstlenebilecek müsait bir avukat bulunamadı.${iadeMetni}\nAynı alandaki diğer avukatları görmek ve talebini ilk yazdığın metinle yeniden göndermek için: ${link}\n\nHukukim · hukukim.com`,
          html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Müsait avukat bulunamadı</h2>
  <p style="font-size:15px;line-height:1.6;">Merhaba ${ad},</p>
  <p style="font-size:15px;line-height:1.6;">Talebini şu an üstlenebilecek müsait bir avukat bulunamadı.${iadeMetni}</p>
  <p style="font-size:15px;line-height:1.6;">Aynı alandaki diğer avukatları görebilir ve talebini ilk yazdığın metinle yeniden gönderebilirsin; metni baştan yazman gerekmez.</p>
  <p style="margin:24px 0;"><a href="${link}" style="background:#0E7490;color:#fff;text-decoration:none;font-weight:700;padding:12px 28px;border-radius:8px;display:inline-block;">Diğer Avukatları Gör</a></p>
  <p style="font-size:12px;color:#6B7280;">Hukukim · hukukim.com</p>
</div>`,
        })
      );
    }
    if (SMS_AKTIF && muvekkil.telefon && muvekkil.telefon_dogrulandi !== false && !sessizSaatMi()) {
      gonderimler.push(smsGonder(muvekkil.telefon, `Hukukim: Talebini şu an üstlenen avukat olmadı. Diğer avukatlar: ${link}`, { bilgilendirme: true }));
    }

    await Promise.allSettled(gonderimler);
    await olayYaz(talepId, "muvekkil", "musait_degil_bildirimi");
    return true;
  } catch (hata) {
    console.error("Müsait değil bildirimi başarısız:", hata?.message ?? hata);
    return false;
  }
}

// Normal talep sessiz saatte (23:00-08:00) alındığında müvekkile bilgi: avukatlara sabah iletilir, süre 08:00'de başlar.
// Tek seferliktir (olay kaydı); e-posta gider, SMS yalnızca SMS açıksa ve sessiz saat dışında gider.
export async function geceTalebiBilgisi(talepId) {
  try {
    const { data: var_ } = await supabaseAdmin
      .from("gorusme_olaylari")
      .select("id")
      .eq("randevu_talep_id", talepId)
      .eq("olay", "gece_talebi_bilgisi")
      .limit(1);
    if ((var_ ?? []).length > 0) return false;

    const { data: talep } = await supabaseAdmin.from("randevu_talepleri").select("id, muvekkil_id").eq("id", talepId).maybeSingle();
    if (!talep?.muvekkil_id) return false;
    const { data: muvekkil } = await supabaseAdmin
      .from("muvekkiller")
      .select("id, ad_soyad, email")
      .eq("id", talep.muvekkil_id)
      .maybeSingle();
    if (!muvekkil?.email) return false;

    const ad = String(muvekkil.ad_soyad ?? "").replace(/[<>&"']/g, " ").trim().slice(0, 60);
    await epostaGonder({
      tur: "talep_gece_bilgisi",
      aliciId: muvekkil.id,
      to: muvekkil.email,
      konu: "Talebin alındı: avukatlara sabah 08:00'de iletilecek",
      metin: `Merhaba ${ad},\n\nTalebin gece saatlerinde (23:00-08:00) alındı. Avukatlar bu saatlerde çevrimiçi olmadığı için talebin sabah 08:00'den itibaren değerlendirilecek; üstlenme süresi 08:00'de başlayacak. Talebin kaybolmaz, 08:00'den sonra bir avukat üstlendiğinde sana haber vereceğiz.\n\nHukukim · hukukim.com`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Talebin alındı</h2>
  <p style="font-size:15px;line-height:1.6;">Merhaba ${ad},</p>
  <p style="font-size:15px;line-height:1.6;">Talebin gece saatlerinde (23:00-08:00) alındı. Avukatlar bu saatlerde çevrimiçi olmadığı için talebin <strong>sabah 08:00'den itibaren</strong> değerlendirilecek; üstlenme süresi 08:00'de başlayacak.</p>
  <p style="font-size:15px;line-height:1.6;">Talebin kaybolmaz. 08:00'den sonra bir avukat üstlendiğinde sana haber vereceğiz.</p>
  <p style="font-size:12px;color:#6B7280;">Hukukim · hukukim.com</p>
</div>`,
    });
    await olayYaz(talepId, "muvekkil", "gece_talebi_bilgisi");
    return true;
  } catch (hata) {
    console.error("Gece talebi bilgisi başarısız:", hata?.message ?? hata);
    return false;
  }
}
