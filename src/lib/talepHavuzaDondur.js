import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { genelTalepBildir } from "./talepBildirimi";
import { adminBildir, kullaniciOzeti } from "./adminBildirim";

import { KABUL_ZAMAN_ASIMI_DAKIKA } from "./kabulSuresi";

export { KABUL_ZAMAN_ASIMI_DAKIKA };

// Bir avukat bu kadar talebi 30 gün içinde bırakırsa yöneticiye haber gider.
const TEKRAR_ESIGI = 3;

// Üstlenilmiş ama görüşmesi henüz BAŞLAMAMIŞ (iki taraf odaya girmemiş) bir genel talebi
// avukattan alıp havuza geri koyar, diğer avukatlara haber verir. Ödeme/deneme hakkına
// dokunulmaz: talep havuzda hâlâ geçerlidir; kimse üstlenmezse mevcut 15 dk zaman aşımı
// iptal + iade işini yapar.
// avukatId verilirse yalnızca o avukatın talebi bırakılabilir (avukatın kendi isteği).
export async function talebiHavuzaDondur({ talepId, avukatId = null, neden }) {
  const { data: talep } = await supabaseAdmin
    .from("randevu_talepleri")
    .select("id, muvekkil_id, avukat_id, durum, tur, gorusme_sekli, gorusme_baslangic_zamani, konu")
    .eq("id", talepId)
    .maybeSingle();

  if (!talep) return { basarili: false, hata: "Talep bulunamadı.", kod: 404 };
  if (avukatId && talep.avukat_id !== avukatId) {
    return { basarili: false, hata: "Bu talep sana ait değil.", kod: 403 };
  }
  if (talep.tur !== "genel" || talep.gorusme_sekli !== "goruntulu") {
    return { basarili: false, hata: "Bu talep havuza döndürülemez.", kod: 400 };
  }
  if (talep.durum !== "kabul" || talep.gorusme_baslangic_zamani) {
    return { basarili: false, hata: "Görüşme başladığı veya kapandığı için talep bırakılamaz.", kod: 400 };
  }

  const eskiAvukatId = talep.avukat_id;

  // Atomik: arada görüşme başladıysa ya da durum değiştiyse hiçbir şey yapılmaz.
  // iptal_sebebi: son bırakma "avukat_birakti" olarak işaretlenir (sütun yoksa bu alan atlanır).
  const birakma = {
    durum: "bekliyor",
    avukat_id: null,
    kabul_zamani: null,
    havuza_donus_zamani: new Date().toISOString(),
  };
  const guncelle = (alanlar) =>
    supabaseAdmin
      .from("randevu_talepleri")
      .update(alanlar)
      .eq("id", talepId)
      .eq("durum", "kabul")
      .eq("avukat_id", eskiAvukatId)
      .is("gorusme_baslangic_zamani", null)
      .select("id")
      .maybeSingle();
  let { data: guncellenen, error } = await guncelle({ ...birakma, iptal_sebebi: "avukat_birakti" });
  if (error && /iptal_sebebi|randevu_iptal_sebebi_check/.test(error.message ?? "")) {
    ({ data: guncellenen, error } = await guncelle(birakma));
  }

  if (error) {
    console.error("Talep havuza döndürülemedi:", error);
    return { basarili: false, hata: "İşlem yapılamadı, lütfen tekrar dene.", kod: 500 };
  }
  if (!guncellenen) {
    return { basarili: false, hata: "Görüşme az önce başlamış olabilir, talep bırakılamadı.", kod: 409 };
  }

  await supabaseAdmin.from("talep_birakmalari").insert({ talep_id: talepId, avukat_id: eskiAvukatId, neden });

  await supabaseAdmin.from("bildirimler").insert([
    {
      kullanici_id: talep.muvekkil_id,
      baslik: "Talebin başka bir avukata açıldı",
      mesaj:
        "Üstlenen avukat görüşmeye başlayamadı. Talebin tekrar havuza alındı, yeni bir avukat üstlenir üstlenmez haber vereceğiz. Süre içinde kimse üstlenmezse ücretin otomatik iade edilir.",
      link: "/muvekkil/panel#taleplerim",
    },
    {
      kullanici_id: eskiAvukatId,
      baslik: neden === "zaman_asimi" ? "Talep havuza döndü" : "Talebi bıraktın",
      mesaj:
        neden === "zaman_asimi"
          ? `Üstlendiğin talebe ${KABUL_ZAMAN_ASIMI_DAKIKA} dakika içinde görüşme başlatılmadığı için talep havuza döndü. Tekrarlayan durumlar hesabının askıya alınmasına yol açabilir.`
          : "Talep havuza geri alındı.",
      link: "/avukat/talepler",
    },
  ]);

  // Diğer avukatlara haber ver (bırakan avukat hariç). Hata fırlatmaz.
  await genelTalepBildir(talepId, { haricAvukatIds: [eskiAvukatId] });

  await tekrarKontrolu(eskiAvukatId);

  return { basarili: true };
}

// Aynı avukat kısa sürede tekrar tekrar talep bırakıyorsa yöneticiye haber verilir (askıya alma kararı yöneticinin).
async function tekrarKontrolu(avukatId) {
  try {
    const esik = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("talep_birakmalari")
      .select("id", { count: "exact", head: true })
      .eq("avukat_id", avukatId)
      .gt("created_at", esik);

    if ((count ?? 0) < TEKRAR_ESIGI) return;

    const ozet = await kullaniciOzeti(avukatId);
    await adminBildir({
      tip: "avukat_talep_birakma",
      kullaniciId: avukatId,
      baslik: "Avukat tekrar tekrar talep bırakıyor",
      satirlar: [`${ozet.ad_soyad ?? "Avukat"}: son 30 günde ${count} talep havuza döndü.`],
      link: `/admin/avukatlar/${avukatId}`,
      tekrarDakika: 24 * 60,
    });
  } catch (hata) {
    console.error("Talep bırakma kontrolü başarısız:", hata?.message ?? hata);
  }
}
