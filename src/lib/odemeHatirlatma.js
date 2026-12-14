import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { epostaGonder } from "./eposta";
import { girisBelirteci } from "./hizliKayit";
import { olayYaz } from "./talepOlay";
import { SITE_URL } from "./site";

export const ODEME_HATIRLATMA_DK = 60; // açılış formundan gelen talep, ödemesi bu süre sonra hâlâ yoksa tek e-posta
export const HIZLI_TALEP_SAKLAMA_SAAT = 24; // ödemesiz hızlı talep bu süre sonra temizlenir (cron)

// Açılış formundan gelip ödemesi tamamlanmayan talebin sahibine TEK hatırlatma e-postası (giriş bağlantılı).
// Önce olay yazılır, böylece gönderim hata verse bile ikinci kez denenmez. Dönüş: gönderildi mi.
export async function odemeHatirlat(talepId) {
  const { data: talep } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, muvekkil_id, odeme_durumu, durum, odeme_tutari")
    .eq("id", talepId)
    .maybeSingle();
  if (!talep || talep.odeme_durumu !== "gerekli" || talep.durum !== "bekliyor") return false;

  const { data: muvekkil } = await supabaseAdmin.from("muvekkiller").select("email").eq("id", talep.muvekkil_id).maybeSingle();
  if (!muvekkil?.email) return false;

  await olayYaz(talep.id, "muvekkil", "odeme_hatirlatma", talep.muvekkil_id);

  // Bağlantı gönderim anında üretilir (süresi o andan başlar). Üretilemezse giriş sayfasına yönlendirilir.
  const belirtec = await girisBelirteci(muvekkil.email, `${SITE_URL}/kayit-dogrulama?ode=${talep.id}`);
  const link = belirtec?.link ?? `${SITE_URL}/giris`;

  try {
    const sonuc = await epostaGonder({
      tur: "odeme_hatirlatma",
      aliciId: talep.muvekkil_id,
      to: muvekkil.email,
      konu: "Talebiniz kaydedildi: ödemeyi tamamlayın",
      metin: `Talebiniz kaydedildi, avukatla görüşmek için ödemeyi tamamlayın: ${link}\n\nHukukim bir hukuk bürosu değildir; hukuki hizmeti platformdaki bağımsız avukatlar sunar.\n\nHukukim · hukukim.com`,
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Talebiniz kaydedildi</h2>
  <p style="font-size:15px;line-height:1.6;">Avukatla görüşmek için ödemeyi tamamlayın. Ödeme alındığında talebiniz alanında çalışan doğrulanmış avukatlara iletilir.</p>
  <p style="margin:20px 0;"><a href="${link}" style="background:#22D3EE;color:#0B1220;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700;">Ödemeyi tamamla</a></p>
  <p style="font-size:12px;color:#6B7280;">Bağlantı yalnızca size özeldir, kimseyle paylaşmayın. Hukukim bir hukuk bürosu değildir; hukuki hizmeti platformdaki bağımsız avukatlar sunar.</p>
</div>`,
    });
    return !sonuc?.atlandi;
  } catch (hata) {
    console.error("Ödeme hatırlatma e-postası gönderilemedi:", hata?.message ?? hata);
    return false;
  }
}
