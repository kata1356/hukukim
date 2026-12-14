import "server-only";
import { randomBytes } from "crypto";
import { supabaseAdmin } from "./supabaseAdmin";
import { epostaGonder } from "./eposta";
import { kodHashle, kodUret } from "./telefonKodu";
import {
  EPOSTA_KOD_BEKLEME_SANIYE,
  EPOSTA_KOD_DENEME_LIMIT,
  EPOSTA_KOD_GECERLILIK_DAKIKA,
  EPOSTA_KOD_SAATLIK_LIMIT,
  EPOSTA_ONEKI,
} from "./epostaKodu";

// Açılış sayfasındaki kısa form ("Sorununuzu kısaca yazın"): hesap arka planda oluşturulur, şifre sonra belirlenir.
// Oturum yalnızca e-posta kodu doğrulandıktan sonra verilir; böylece başkasının e-postasıyla hesap açıp içeri girmek mümkün olmaz.
export const HIZLI_KAYIT_ISARETI = "hizli_kayit"; // app_metadata: yalnızca sunucudan yazılabilir

export const rastgeleSifre = () => randomBytes(24).toString("base64url");

// Müvekkil kaydı bulunan e-posta adresinin hesap bilgisini döndürür (yoksa null).
export async function hesapBul(eposta) {
  const { data: profil } = await supabaseAdmin.from("muvekkiller").select("id").eq("email", eposta).maybeSingle();
  if (!profil) return null;
  const { data } = await supabaseAdmin.auth.admin.getUserById(profil.id);
  return data?.user ?? null;
}

// 6 haneli kodu e-postaya gönderir (saatte 5, 60 sn arayla). Dönüş: { ok } ya da { hata, durum }.
export async function kodGonder(kullanici) {
  const birSaatOnce = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: sonKodlar } = await supabaseAdmin
    .from("telefon_kodlari")
    .select("created_at")
    .eq("user_id", kullanici.id)
    .like("telefon", `${EPOSTA_ONEKI}%`)
    .gte("created_at", birSaatOnce)
    .order("created_at", { ascending: false });

  if ((sonKodlar?.length ?? 0) >= EPOSTA_KOD_SAATLIK_LIMIT) {
    return { hata: "Çok fazla deneme yaptın, bir saat sonra tekrar dene.", durum: 429 };
  }
  if (sonKodlar?.length) {
    const gecen = (Date.now() - new Date(sonKodlar[0].created_at).getTime()) / 1000;
    if (gecen < EPOSTA_KOD_BEKLEME_SANIYE) {
      return { hata: `Yeni kod için ${Math.ceil(EPOSTA_KOD_BEKLEME_SANIYE - gecen)} saniye bekle.`, durum: 429, bekleme: Math.ceil(EPOSTA_KOD_BEKLEME_SANIYE - gecen) };
    }
  }

  const kod = kodUret();
  const { error } = await supabaseAdmin.from("telefon_kodlari").insert({
    user_id: kullanici.id,
    telefon: `${EPOSTA_ONEKI}${kullanici.email}`,
    kod_hash: kodHashle(kullanici.id, kod),
    bitis: new Date(Date.now() + EPOSTA_KOD_GECERLILIK_DAKIKA * 60 * 1000).toISOString(),
  });
  if (error) return { hata: "Kod oluşturulamadı.", durum: 500 };

  try {
    const sonuc = await epostaGonder({
      tur: "eposta_dogrulama",
      aliciId: kullanici.id,
      to: kullanici.email,
      konu: `Hukukim doğrulama kodun: ${kod}`,
      metin: `Hukukim doğrulama kodun: ${kod}\n\nKod ${EPOSTA_KOD_GECERLILIK_DAKIKA} dakika geçerlidir. Kimseyle paylaşma.\n\nHukukim · hukukim.com`,
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111827;">
  <h2 style="margin:0 0 12px;">Doğrulama kodun</h2>
  <p style="font-size:15px;line-height:1.6;">Talebini kaydetmek için aşağıdaki kodu gir:</p>
  <p style="font-size:32px;font-weight:800;letter-spacing:8px;margin:16px 0;color:#0E7490;">${kod}</p>
  <p style="font-size:13px;color:#6B7280;">Kod ${EPOSTA_KOD_GECERLILIK_DAKIKA} dakika geçerlidir. Bu kodu kimseyle paylaşma. Bu işlemi sen başlatmadıysan e-postayı yok sayabilirsin.</p>
</div>`,
    });
    if (sonuc?.atlandi) return { hata: "E-posta gönderilemedi, lütfen sonra tekrar dene.", durum: 502 };
  } catch {
    return { hata: "E-posta gönderilemedi, lütfen sonra tekrar dene.", durum: 502 };
  }
  return { ok: true, bekleme: EPOSTA_KOD_BEKLEME_SANIYE };
}

// Kodu doğrular. Başarılıysa kullanıcının e-postası doğrulanmış işaretlenir. Dönüş: { ok } ya da { hata, durum }.
export async function kodDogrula(kullanici, kod) {
  const { data: kayit } = await supabaseAdmin
    .from("telefon_kodlari")
    .select("*")
    .eq("user_id", kullanici.id)
    .like("telefon", `${EPOSTA_ONEKI}%`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!kayit || new Date(kayit.bitis) < new Date()) return { hata: "Kodun süresi doldu, yeni kod iste.", durum: 400 };
  if (kayit.deneme >= EPOSTA_KOD_DENEME_LIMIT) return { hata: "Çok fazla hatalı deneme, kod kilitlendi. Yeni kod iste.", durum: 429 };
  if (kayit.kod_hash !== kodHashle(kullanici.id, kod)) {
    await supabaseAdmin.from("telefon_kodlari").update({ deneme: kayit.deneme + 1 }).eq("id", kayit.id);
    return { hata: "Kod hatalı.", durum: 400 };
  }

  const { error } = await supabaseAdmin.auth.admin.updateUserById(kullanici.id, {
    email_confirm: true,
    app_metadata: { ...(kullanici.app_metadata ?? {}), eposta_dogrulandi: true },
  });
  if (error) return { hata: "Doğrulama kaydedilemedi.", durum: 500 };
  await supabaseAdmin.from("telefon_kodlari").delete().eq("user_id", kullanici.id).like("telefon", `${EPOSTA_ONEKI}%`);
  return { ok: true };
}

// İstemcinin oturum açabilmesi için tek kullanımlık giriş belirteci (magic link) üretir.
export async function girisBelirteci(eposta, yonlendirme) {
  const { data, error } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email: eposta,
    ...(yonlendirme ? { options: { redirectTo: yonlendirme } } : {}),
  });
  if (error || !data?.properties) return null;
  return { tokenHash: data.properties.hashed_token, link: data.properties.action_link };
}
