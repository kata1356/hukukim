import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";

// Talep takibi için olay kaydı (gorusme_olaylari). Tablo yoksa ya da hata olursa akış etkilenmez.
export async function olayYaz(talepId, rol, olay, kullaniciId = null) {
  try {
    await supabaseAdmin.from("gorusme_olaylari").insert({ randevu_talep_id: talepId, rol, olay, kullanici_id: kullaniciId });
  } catch {
    // takip kaydı bildirimi engellemez
  }
}
