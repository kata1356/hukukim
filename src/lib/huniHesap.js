// Admin huni ekranı hesapları. Yalnızca sayılar üretir; müvekkil adı, telefonu ve sorun metni işlenmez.
// Girdi alanları: randevu_talepleri (id, created_at, tur, acil, durum, odeme_durumu, hedef_uzmanlik_alani, avukat_id,
// kabul_zamani, havuza_donus_zamani) ve gorusme_olaylari (randevu_talep_id, olay).

export const ALAN_GRUPLARI = ["Kira", "İş", "Aile", "İcra", "Diğer"];

export function alanGrubu(alan) {
  switch (alan) {
    case "Gayrimenkul Hukuku":
      return "Kira";
    case "İş Hukuku":
      return "İş";
    case "Aile Hukuku":
    case "Boşanma Hukuku":
      return "Aile";
    case "İcra ve İflas Hukuku":
      return "İcra";
    default:
      return "Diğer";
  }
}

function istanbulGunu(tarih) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(tarih)); // YYYY-AA-GG
}

function haftaBasi(gun) {
  const d = new Date(`${gun}T00:00:00Z`);
  const g = (d.getUTCDay() + 6) % 7; // Pazartesi = 0
  d.setUTCDate(d.getUTCDate() - g);
  return d.toISOString().slice(0, 10);
}

function adimlar(talepler, goruntulenenIdler) {
  const odenen = talepler.filter((t) => ["odendi", "muaf"].includes(t.odeme_durumu));
  const kabul = talepler.filter((t) => t.kabul_zamani || ["kabul", "tamamlandi"].includes(t.durum));
  const tamam = talepler.filter((t) => t.durum === "tamamlandi");
  const goruntulenen = odenen.filter((t) => goruntulenenIdler.has(t.id));
  const yuzde = (pay, payda) => (payda > 0 ? Math.round((pay / payda) * 1000) / 10 : null);
  return {
    talep: talepler.length,
    odeme: odenen.length,
    odemeYuzde: yuzde(odenen.length, talepler.length),
    goruntulenen: goruntulenen.length,
    goruntulenenYuzde: yuzde(goruntulenen.length, odenen.length),
    kabul: kabul.length,
    kabulYuzde: yuzde(kabul.length, odenen.length),
    tamamlanan: tamam.length,
    tamamlananYuzde: yuzde(tamam.length, kabul.length),
  };
}

export function medyan(sayilar) {
  if (sayilar.length === 0) return null;
  const s = [...sayilar].sort((a, b) => a - b);
  const o = Math.floor(s.length / 2);
  return s.length % 2 ? s[o] : (s[o - 1] + s[o]) / 2;
}

// simdi: test edilebilirlik için dışarıdan verilir.
export function huniHesapla({ talepler, goruntulemeIdleri, avukatAdlari = {}, simdi = new Date(), gunSayisi = 14, haftaSayisi = 8, alanGunu = 30, sutunlar = { zaman: false, kaynak: false, iptal: false } }) {
  const goruntulenen = new Set(goruntulemeIdleri);
  const bugun = istanbulGunu(simdi);

  const gunler = [];
  for (let i = 0; i < gunSayisi; i++) {
    const d = new Date(`${bugun}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - i);
    gunler.push(d.toISOString().slice(0, 10));
  }

  const haftalar = [];
  for (let i = 0; i < haftaSayisi; i++) {
    const d = new Date(`${haftaBasi(bugun)}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 7 * i);
    haftalar.push(d.toISOString().slice(0, 10));
  }

  const gunluk = gunler.map((gun) => ({ donem: gun, ...adimlar(talepler.filter((t) => istanbulGunu(t.created_at) === gun), goruntulenen) }));
  const haftalik = haftalar.map((hafta) => ({
    donem: hafta,
    ...adimlar(talepler.filter((t) => haftaBasi(istanbulGunu(t.created_at)) === hafta), goruntulenen),
  }));

  const alanBaslangic = new Date(simdi.getTime() - alanGunu * 86400000);
  const sonDonem = talepler.filter((t) => new Date(t.created_at) >= alanBaslangic);
  const alanKirilimi = ALAN_GRUPLARI.map((grup) => ({
    alan: grup,
    ...adimlar(sonDonem.filter((t) => alanGrubu(t.hedef_uzmanlik_alani) === grup), goruntulenen),
  }));

  // İlk cevap süresi: talebin oluşturulmasından avukatın üstlenmesine kadar (dakika).
  const dakika = (t) => (new Date(t.kabul_zamani) - new Date(t.created_at)) / 60000;
  const cevaplananlar = sonDonem.filter((t) => t.kabul_zamani && dakika(t) >= 0);
  const genelMedyan = medyan(cevaplananlar.map(dakika));
  const avukatSureleri = {};
  for (const t of cevaplananlar) {
    if (!t.avukat_id) continue;
    (avukatSureleri[t.avukat_id] ??= []).push(dakika(t));
  }
  const avukatBazinda = Object.entries(avukatSureleri)
    .map(([id, liste]) => ({ avukat: avukatAdlari[id] ?? "Avukat", talepSayisi: liste.length, medyanDakika: medyan(liste) }))
    .sort((a, b) => a.medyanDakika - b.medyanDakika);

  // Cevapsız talepler: 2 saati geçip hâlâ bekleyen ve süre içinde (normal 60 dk, acil 15 dk) üstlenilmediği için iptal edilen.
  const ikiSaatOnce = new Date(simdi.getTime() - 2 * 3600000);
  const ikiSaatiGecenBekleyen = talepler.filter(
    (t) => t.durum === "bekliyor" && !t.avukat_id && ["odendi", "muaf"].includes(t.odeme_durumu) && new Date(t.created_at) < ikiSaatOnce
  ).length;
  const cevapsizIptal = sonDonem.filter((t) => t.durum === "iptal" && !t.avukat_id && !t.kabul_zamani && ["odendi", "muaf"].includes(t.odeme_durumu)).length;

  // Yeni sütunlardan (supabase-huni-takip.sql): ödeme süresi ve görüşmenin tamamlanma süresi (dakika).
  const fark = (bas, bit) => (new Date(bit) - new Date(bas)) / 60000;
  const odemeSureleri = sonDonem.filter((t) => t.odeme_zamani).map((t) => fark(t.created_at, t.odeme_zamani)).filter((d) => d >= 0);
  const tamamlanmaSureleri = sonDonem.filter((t) => t.tamamlanma_zamani && t.kabul_zamani).map((t) => fark(t.kabul_zamani, t.tamamlanma_zamani)).filter((d) => d >= 0);

  // Kaynak kırılımı (supabase-talep-kaynak.sql): utm_source ve Google Ads tıklaması var/yok. Bilinmeyenler "bilinmiyor".
  const kaynakAdi = (t) => (t.gclid_var ? "Google Ads (gclid)" : t.utm_source ? String(t.utm_source) : "bilinmiyor");
  const kaynaklar = [...new Set(sonDonem.map(kaynakAdi))].sort();
  const kaynakKirilimi = kaynaklar.map((ad) => ({ alan: ad, ...adimlar(sonDonem.filter((t) => kaynakAdi(t) === ad), goruntulenen) }));

  // İptal sebebine göre kırılım (supabase-iptal-sebebi.sql): iptal ve reddedilen talepler, son 30 gün.
  const SEBEPLER = ["sure_doldu", "odeme_tamamlanmadi", "avukat_reddetti", "avukat_birakti", "musteri_iptal", "manuel"];
  const iptalEdilenler = sonDonem.filter((t) => t.durum === "iptal" || t.durum === "red");
  const iptalKirilimi = [...SEBEPLER, "belirtilmemiş"]
    .map((s) => ({ sebep: s, sayi: iptalEdilenler.filter((t) => (t.iptal_sebebi ?? "belirtilmemiş") === s).length }))
    .filter((x) => x.sayi > 0 || x.sebep !== "belirtilmemiş");

  return {
    gunluk,
    haftalik,
    alanKirilimi,
    kaynakKirilimi,
    iptalKirilimi,
    iptalToplam: iptalEdilenler.length,
    genelMedyanDakika: genelMedyan,
    medyanOdemeDakika: medyan(odemeSureleri),
    medyanTamamlanmaDakika: medyan(tamamlanmaSureleri),
    odemeZamaniKayitli: sonDonem.filter((t) => t.odeme_zamani).length,
    tamamlanmaZamaniKayitli: sonDonem.filter((t) => t.tamamlanma_zamani).length,
    sutunlar,
    avukatBazinda,
    ikiSaatiGecenBekleyen,
    cevapsizIptal,
  };
}
