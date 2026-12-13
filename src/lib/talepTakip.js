import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { smsGonder } from "./sms";
import { epostaGonder } from "./eposta";
import { SITE_URL } from "./site";
import { sessizSaatMi } from "./sessizSaat";
import { olayYaz } from "./talepBildirimi";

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
    if (muvekkil.telefon && muvekkil.telefon_dogrulandi !== false && !sessizSaatMi()) {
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
