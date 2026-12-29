import { sessizSaatMi } from "./sessizSaat";

// Üstlenme süreleri ve hatırlatma zamanları (dakika). Süre dolunca talep iptal edilir, ücretli ise iade yapılır.
export const USTLENME_SURESI_NORMAL_DK = 60;
export const USTLENME_SURESI_ACIL_DK = 15;
export const HATIRLATMA_NORMAL_DK = 20;
export const HATIRLATMA_ACIL_DK = 5;
// Ödemesi tamamlanmamış (terk edilmiş ödeme) talepler eski kuralla 15 dakikada temizlenir.
export const ODEMESIZ_TEMIZLEME_DK = 15;

// Ücretsiz deneme talebinde iade edilecek para yok: avukat bulunana kadar 24 saat havuzda kalır.
export const USTLENME_SURESI_UCRETSIZ_DK = 24 * 60;

export const ustlenmeSuresi = (acil, odemeDurumu) =>
  odemeDurumu === "muaf" ? USTLENME_SURESI_UCRETSIZ_DK : acil ? USTLENME_SURESI_ACIL_DK : USTLENME_SURESI_NORMAL_DK;
export const hatirlatmaSuresi = (acil) => (acil ? HATIRLATMA_ACIL_DK : HATIRLATMA_NORMAL_DK);

const ISTANBUL_FARKI_MS = 3 * 3600000; // UTC+3, yaz saati uygulaması yok

// Verilen andan sonraki (ya da aynı güne denk geliyorsa o günkü) 08:00 (Türkiye saati) anını döndürür.
export function sonrakiSabah8(an) {
  const yerel = new Date(an.getTime() + ISTANBUL_FARKI_MS); // UTC alanları Türkiye yerel saatini taşır
  const sabah = new Date(Date.UTC(yerel.getUTCFullYear(), yerel.getUTCMonth(), yerel.getUTCDate(), 8, 0, 0));
  if (yerel.getUTCHours() >= 8) sabah.setUTCDate(sabah.getUTCDate() + 1);
  return new Date(sabah.getTime() - ISTANBUL_FARKI_MS);
}

// Sürenin başladığı an: talep (ya da havuza dönüş) zamanı; normal talep sessiz saatte (23:00-08:00) oluştuysa 08:00.
// Acil talepler sessiz saat kuralından muaftır.
export function talepBaslangicZamani(talep) {
  const olusma = new Date(talep.created_at);
  const donus = talep.havuza_donus_zamani ? new Date(talep.havuza_donus_zamani) : null;
  const temel = donus && donus > olusma ? donus : olusma;
  if (!talep.acil && sessizSaatMi(temel)) return sonrakiSabah8(temel);
  return temel;
}
