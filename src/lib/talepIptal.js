import "server-only";

// Talebi iptal ederken iptal sebebini de yazar (supabase-iptal-sebebi.sql: randevu_talepleri.iptal_sebebi).
// Sebepler: sure_doldu, odeme_tamamlanmadi, avukat_reddetti, musteri_iptal, manuel.
// Sütun henüz yoksa (SQL çalıştırılmadıysa) iptal sebepsiz yapılır, akış bozulmaz.
// calistir(guncelleme): ilgili Supabase güncelleme zincirini bu nesneyle çalıştırıp { data, error } döndürmelidir.
export async function iptalGuncelle(calistir, sebep) {
  let sonuc = await calistir({ durum: "iptal", iptal_sebebi: sebep });
  if (sonuc.error && /iptal_sebebi/.test(sonuc.error.message ?? "")) {
    sonuc = await calistir({ durum: "iptal" });
  }
  return sonuc;
}
