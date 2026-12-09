import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";

// Uçtan uca akış testleri. YALNIZCA yerel test sunucusunda (localhost) ve TEST Supabase projesinde çalışır.
// Çalıştırma:  node araclar/test-ortami/baslat.mjs   (bir terminalde)
//              TEST_URL=http://localhost:3100 npx playwright test testler/akis.spec.js --project=masaustu
test.skip(({ baseURL }) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(baseURL ?? ""), "Akış testleri yalnızca localhost'ta çalışır.");

// ---------- Güvenlik kilidi ----------
// Tarayıcıdan çıkan her Supabase isteği yalnızca TEST projesine gidebilir.
// Başka bir projeye (özellikle canlıya) giden istek engellenir ve test başarısız sayılır.
function envOku() {
  const sonuc = {};
  try {
    for (const satir of readFileSync(".env.test", "utf8").split(/\r?\n/)) {
      const m = satir.match(/^\s*([A-Z0-9_]+)=(.*)$/);
      if (m) sonuc[m[1]] = m[2].trim();
    }
  } catch {
    // dosya yoksa boş döner, aşağıdaki kontrol testi durdurur
  }
  return sonuc;
}
const ENV = envOku();
const TEST_PROJE = ENV.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1] ?? null;
const ihlaller = [];

test.beforeEach(async ({ page }, testInfo) => {
  testInfo.setTimeout(120_000); // geliştirme sunucusu sayfaları ilk açılışta derler, yavaş olabilir
  expect(TEST_PROJE, ".env.test içinde test projesi bulunamadı").toBeTruthy();
  ihlaller.length = 0;
  await page.route(/\.supabase\.co/, (route) => {
    if (route.request().url().includes(`//${TEST_PROJE}.supabase.co`)) return route.continue();
    ihlaller.push(route.request().url());
    return route.abort();
  });
});

test.afterEach(() => {
  expect(ihlaller, "Test projesi dışındaki Supabase'e istek gitmeye çalıştı").toEqual([]);
});

// ---------- Yardımcılar ----------
const BIYOGRAFI =
  "On yıllık deneyimimle özellikle kira, tüketici ve iş uyuşmazlıklarında müvekkillerime hızlı ve anlaşılır hukuki destek sunuyorum.";

function sahteKimlik(onEk) {
  const kod = randomBytes(4).toString("hex");
  return {
    email: `${onEk}-${kod}@hukukim-test.example`,
    sifre: `Tst-${randomBytes(6).toString("hex")}!`,
    telefon: `05${String(Math.floor(100000000 + Math.random() * 899999999))}`,
    baro: String(10000 + Math.floor(Math.random() * 89999)),
  };
}

// Tarayıcıdaki JS hataları ve (kendi sitemizden gelen) konsol hataları.
function hataTopla(page) {
  const hatalar = [];
  page.on("pageerror", (e) => hatalar.push(`JS hatası: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const konum = m.location()?.url ?? "";
    if (konum && !/localhost|127\.0\.0\.1/.test(konum)) return;
    hatalar.push(`Konsol hatası: ${m.text().slice(0, 300)}`);
  });
  return hatalar;
}

async function cerezKapat(page) {
  const zorunlu = page.getByRole("button", { name: "Yalnızca zorunlu" });
  if (await zorunlu.isVisible().catch(() => false)) await zorunlu.click();
}

async function avukatFormunuDoldurVeGonder(page, k) {
  await page.fill("#adSoyad", "Test Avukat");
  await page.fill("#telefon", k.telefon);
  await page.fill("#email", k.email);
  await page.fill("#sifre", k.sifre);
  await page.fill("#baroSicilNo", k.baro);
  await page.selectOption("#sehir", "İstanbul");
  await page.selectOption("#kaynak", { index: 1 });
  await page.getByLabel("Aile Hukuku").check();
  await page.fill("#biyografi", BIYOGRAFI);
  await page.getByLabel(/6698 sayılı/).check({ force: true });
  await page.getByLabel(/Avukat Hizmet Sözleşmesi/).check({ force: true });
  await page.locator("form button[type=submit]").first().click();
}

// Test veritabanına (service role ile) bir açık havuz talebi ekler. Yalnızca test projesinde çalışır.
async function havuzTalebiHazirla() {
  const url = ENV.NEXT_PUBLIC_SUPABASE_URL;
  const anahtar = ENV.SUPABASE_SERVICE_ROLE_KEY;
  expect(url).toContain(TEST_PROJE);
  const baslik = { apikey: anahtar, Authorization: `Bearer ${anahtar}`, "Content-Type": "application/json" };
  const mv = await (await fetch(`${url}/rest/v1/muvekkiller?select=id,ad_soyad&limit=1`, { headers: baslik })).json();
  expect(mv.length, "Test veritabanında en az bir müvekkil olmalı (önce müvekkil kaydı testi çalışmalı)").toBeGreaterThan(0);
  const yanit = await fetch(`${url}/rest/v1/randevu_talepleri`, {
    method: "POST",
    headers: { ...baslik, Prefer: "return=representation" },
    body: JSON.stringify({
      muvekkil_id: mv[0].id,
      muvekkil_ad_soyad: "Gizli Müvekkil Adı",
      tur: "genel",
      konu: "Kira artışı itirazı",
      aciklama: "Ev sahibi kirayı iki katına çıkarmak istiyor, ne yapabilirim? ".repeat(4),
      gorusme_sekli: "goruntulu",
      hedef_sehir: "İstanbul",
      hedef_uzmanlik_alani: "Gayrimenkul Hukuku",
      tarih: "2026-12-10",
      odeme_durumu: "muaf",
      durum: "bekliyor",
      paket_dakika: 5,
      acil: false,
    }),
  });
  expect(yanit.ok, "Havuz talebi eklenemedi").toBeTruthy();
  return (await yanit.json())[0].id;
}

async function avukatKaydiniOku(email) {
  const url = ENV.NEXT_PUBLIC_SUPABASE_URL;
  const anahtar = ENV.SUPABASE_SERVICE_ROLE_KEY;
  const yanit = await fetch(
    `${url}/rest/v1/avukatlar?select=kaynak,utm_source,utm_medium,utm_campaign,dogrulanmis&email=eq.${encodeURIComponent(email)}`,
    { headers: { apikey: anahtar, Authorization: `Bearer ${anahtar}` } }
  );
  return (await yanit.json())[0];
}


// Test projesinde (service role ile) yönetici hesabı oluşturur. Yalnızca test projesinde çalışır.
async function yoneticiOlustur() {
  const url = ENV.NEXT_PUBLIC_SUPABASE_URL;
  const anahtar = ENV.SUPABASE_SERVICE_ROLE_KEY;
  expect(url).toContain(TEST_PROJE);
  const k = sahteKimlik("yonetici");
  const baslik = { apikey: anahtar, Authorization: `Bearer ${anahtar}`, "Content-Type": "application/json" };
  const olustur = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: baslik,
    body: JSON.stringify({ email: k.email, password: k.sifre, email_confirm: true }),
  });
  expect(olustur.ok, "Yönetici hesabı oluşturulamadı").toBeTruthy();
  const kullanici = await olustur.json();
  const ekle = await fetch(`${url}/rest/v1/yoneticiler`, {
    method: "POST",
    headers: baslik,
    body: JSON.stringify({ id: kullanici.id, ad_soyad: "Test Yönetici", email: k.email }),
  });
  expect(ekle.ok, "yoneticiler kaydı eklenemedi").toBeTruthy();
  return k;
}

async function dbOku(yol) {
  const url = ENV.NEXT_PUBLIC_SUPABASE_URL;
  const anahtar = ENV.SUPABASE_SERVICE_ROLE_KEY;
  const yanit = await fetch(`${url}/rest/v1/${yol}`, { headers: { apikey: anahtar, Authorization: `Bearer ${anahtar}` } });
  return yanit.json();
}

async function muvekkilKaydiOl(page, k) {
  await page.goto("/muvekkil/kayit", { waitUntil: "networkidle" });
  await cerezKapat(page);
  await page.fill("#adSoyad", "Test Müvekkil");
  if (await page.locator("#telefon").count()) await page.fill("#telefon", k.telefon);
  await page.fill("#email", k.email);
  await page.fill("#sifre", k.sifre);
  const onaylar = page.locator("form input[type=checkbox]");
  for (let i = 0; i < (await onaylar.count()); i++) await onaylar.nth(i).check({ force: true });
  await page.locator("form button[type=submit]").first().click();
  await expect(page).toHaveURL(/\/muvekkil\/panel/, { timeout: 45_000 });
}

// ---------- Testler ----------
test("Avukat kaydı: form doldurulunca hesap açılıyor ve sonraki adıma geçiliyor", async ({ page }) => {
  const k = sahteKimlik("avukat");
  const konsolHatalari = hataTopla(page);
  await page.goto("/avukat/kayit", { waitUntil: "networkidle" });
  await cerezKapat(page);
  await avukatFormunuDoldurVeGonder(page, k);

  // Başarı: form ekranı kapanıp bir sonraki adım görünmeli ("Avukat Kaydı" başlığı kalıyorsa başarısızdır).
  await expect(page.getByRole("heading", { name: /Kimliğini Doğrula|Telefonunu Doğrula/i })).toBeVisible({ timeout: 45_000 });
  await page.screenshot({ path: "testler/sonuc/avukat-kayit-sonrasi.png", fullPage: true });
  expect(konsolHatalari, "Avukat kaydı sırasında tarayıcı hataları").toEqual([]);
});

test("Müvekkil kaydı: form doldurulunca hesap açılıyor ve panele geçiliyor", async ({ page }) => {
  const k = sahteKimlik("muvekkil");
  const konsolHatalari = hataTopla(page);
  await page.goto("/muvekkil/kayit", { waitUntil: "networkidle" });
  await cerezKapat(page);

  await page.fill("#adSoyad", "Test Müvekkil");
  if (await page.locator("#telefon").count()) await page.fill("#telefon", k.telefon);
  await page.fill("#email", k.email);
  await page.fill("#sifre", k.sifre);
  const onaylar = page.locator("form input[type=checkbox]");
  for (let i = 0; i < (await onaylar.count()); i++) await onaylar.nth(i).check({ force: true });
  await page.locator("form button[type=submit]").first().click();

  await expect(page).toHaveURL(/\/muvekkil\/panel/, { timeout: 45_000 });
  await expect(page.getByRole("heading", { name: /Merhaba/ })).toBeVisible();
  expect(konsolHatalari, "Müvekkil kaydı sırasında tarayıcı hataları").toEqual([]);
});

test("Reklam etiketiyle gelen avukat: etiket kaydediliyor, doğrulanmamış hâliyle havuzda tek talebin özetini görüyor", async ({ page }) => {
  await havuzTalebiHazirla();
  const k = sahteKimlik("avukat-reklam");
  const konsolHatalari = hataTopla(page);

  // Reklamdan gelmiş gibi: adreste etiket var.
  await page.goto("/avukat/kayit?utm_source=facebook&utm_medium=paid&utm_campaign=test-kampanya", { waitUntil: "networkidle" });
  await cerezKapat(page);
  await avukatFormunuDoldurVeGonder(page, k);
  await expect(page.getByRole("heading", { name: /Kimliğini Doğrula|Telefonunu Doğrula/i })).toBeVisible({ timeout: 45_000 });

  // 1) Reklam etiketi ve "nereden duydun" cevabı kaydedildi mi?
  const kayit = await avukatKaydiniOku(k.email);
  expect(kayit.kaynak).toBe("Instagram / Facebook reklamı");
  expect(kayit.utm_source).toBe("facebook");
  expect(kayit.utm_medium).toBe("paid");
  expect(kayit.utm_campaign).toBe("test-kampanya");
  expect(kayit.dogrulanmis).toBe(false);

  // 2) Belge ekranında "Şimdilik atla" ile panele geçebiliyor mu ve özet önizlemeyi görüyor mu?
  await page.getByRole("link", { name: /Şimdilik atla/ }).click();
  await expect(page).toHaveURL(/\/avukat\/talepler/);
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(/Hesabın henüz doğrulanmadı|Belgelerin inceleniyor|Belgelerin onaylanmadı/)).toBeVisible();
  await expect(page.getByText("Şu an havuzda bekleyen bir talep")).toBeVisible();
  await expect(page.getByText("Kira artışı itirazı")).toBeVisible();
  await expect(page.getByText("Belgelerin güvende")).toBeVisible();

  // 3) Müvekkilin kimliği hiçbir yerde görünmemeli.
  await expect(page.locator("body")).not.toContainText("Gizli Müvekkil Adı");
  // 4) Talebi üstlenme düğmesi doğrulanmamış avukata görünmemeli.
  await expect(page.getByRole("button", { name: /Bu Talebi Üstlen/ })).toHaveCount(0);

  await page.screenshot({ path: "testler/sonuc/avukat-onizleme.png", fullPage: true });
  expect(konsolHatalari, "Tarayıcı hataları").toEqual([]);
});

test("Müvekkil, acil avukat formundan (ücretsiz deneme) talep oluşturabiliyor", async ({ page }) => {
  const k = sahteKimlik("muvekkil-talep");
  const konsolHatalari = hataTopla(page);
  await muvekkilKaydiOl(page, k);

  await page.goto("/acil-avukat", { waitUntil: "networkidle" });
  await page.selectOption("#acilSehir", "İstanbul");
  await page.selectOption("#acilUzmanlik", "Gayrimenkul Hukuku");
  if (await page.locator("#acilTelefon").count()) await page.fill("#acilTelefon", k.telefon);
  await page.fill("#acilAciklama", "Ev sahibim depozitomu iade etmiyor, ne yapabilirim? Acil yardım lazım.");
  await page.getByRole("button", { name: /Acil Avukatımı Çağır/ }).click();

  await expect(page).toHaveURL(/\/muvekkil\/panel/, { timeout: 45_000 });
  await page.waitForTimeout(1500);
  const talepler = await dbOku(
    "randevu_talepleri?select=tur,acil,odeme_durumu,avukat_id,hedef_sehir,hedef_uzmanlik_alani&hedef_uzmanlik_alani=eq.Gayrimenkul%20Hukuku&acil=eq.true&order=created_at.desc&limit=1"
  );
  expect(talepler[0]?.tur).toBe("genel");
  expect(talepler[0]?.odeme_durumu).toBe("muaf");
  expect(talepler[0]?.avukat_id).toBeNull();
  expect(konsolHatalari, "Tarayıcı hataları").toEqual([]);
});

test("Yönetici avukatı belgesiz doğruluyor, avukat talebi üstlenebiliyor", async ({ browser }) => {
  await havuzTalebiHazirla();

  // 1) Avukat kayıt olur ve belge ekranını atlayıp panele geçer.
  const avukatBaglam = await browser.newContext();
  const avukatSayfa = await avukatBaglam.newPage();
  const avukatHatalari = hataTopla(avukatSayfa);
  const k = sahteKimlik("avukat-onay");
  await avukatSayfa.route(/\.supabase\.co/, (r) => (r.request().url().includes(`//${TEST_PROJE}.supabase.co`) ? r.continue() : r.abort()));
  await avukatSayfa.goto("/avukat/kayit", { waitUntil: "networkidle" });
  await cerezKapat(avukatSayfa);
  await avukatFormunuDoldurVeGonder(avukatSayfa, k);
  await expect(avukatSayfa.getByRole("heading", { name: /Kimliğini Doğrula/ })).toBeVisible({ timeout: 45_000 });
  await avukatSayfa.getByRole("link", { name: /Şimdilik atla/ }).click();
  await expect(avukatSayfa).toHaveURL(/\/avukat\/talepler/);
  await expect(avukatSayfa.getByText("Şu an havuzda bekleyen bir talep")).toBeVisible();
  const avukat = (await dbOku(`avukatlar?select=id,dogrulanmis&email=eq.${encodeURIComponent(k.email)}`))[0];
  expect(avukat.dogrulanmis).toBe(false);

  // 2) Yönetici giriş yapıp avukatı doğrular (belge yüklenmemiş olsa da uyarıyı onaylayarak).
  const yonetici = await yoneticiOlustur();
  const yoneticiBaglam = await browser.newContext();
  const yoneticiSayfa = await yoneticiBaglam.newPage();
  await yoneticiSayfa.route(/\.supabase\.co/, (r) => (r.request().url().includes(`//${TEST_PROJE}.supabase.co`) ? r.continue() : r.abort()));
  yoneticiSayfa.on("dialog", (d) => d.accept());
  await yoneticiSayfa.goto("/admin/giris", { waitUntil: "networkidle" });
  await cerezKapat(yoneticiSayfa);
  await yoneticiSayfa.fill("#email", yonetici.email);
  await yoneticiSayfa.fill("#sifre", yonetici.sifre);
  await yoneticiSayfa.locator("form button[type=submit]").first().click();
  await expect(yoneticiSayfa).toHaveURL(/\/admin(?!\/giris)/, { timeout: 45_000 });
  await yoneticiSayfa.goto(`/admin/avukatlar/${avukat.id}`, { waitUntil: "networkidle" });
  await yoneticiSayfa.getByRole("button", { name: /^Doğrula$/ }).click();
  await expect(yoneticiSayfa.getByRole("button", { name: /Doğrulamayı Kaldır/ })).toBeVisible({ timeout: 20_000 });
  expect((await dbOku(`avukatlar?select=dogrulanmis&id=eq.${avukat.id}`))[0].dogrulanmis).toBe(true);

  // 3) Avukat sayfayı yenileyince doğrulanmış olarak tüm havuzu görür ve talebi üstlenir.
  await avukatSayfa.goto("/avukat/talepler", { waitUntil: "networkidle" });
  await expect(avukatSayfa.getByText(/Açık Havuz/).first()).toBeVisible({ timeout: 20_000 });
  await expect(avukatSayfa.getByText("Kira artışı itirazı").first()).toBeVisible();
  await avukatSayfa.getByRole("button", { name: /Bu Talebi Üstlen/ }).first().click();
  // "Taleplerim" sekme düğmesi hep görünür; işlemin bittiğini kartın "Kabul Edildi" durumundan anlarız.
  await expect(avukatSayfa.getByText("Kabul Edildi").first()).toBeVisible({ timeout: 20_000 });

  const ustlenilen = await dbOku(`randevu_talepleri?select=avukat_id,durum&avukat_id=eq.${avukat.id}`);
  expect(ustlenilen.length, "Avukat talebi üstlenmiş olmalı").toBeGreaterThan(0);
  expect(ustlenilen[0].durum).toBe("kabul");
  expect(avukatHatalari, "Avukat tarafında tarayıcı hataları").toEqual([]);

  await avukatBaglam.close();
  await yoneticiBaglam.close();
});
