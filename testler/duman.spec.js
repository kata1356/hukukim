import { test, expect } from "@playwright/test";

// Herkese açık sayfalar (sitemap ile aynı liste).
const ACIK_SAYFALAR = [
  "/",
  "/avukatlar",
  "/mevzuat",
  "/acil-avukat",
  "/giris",
  "/avukat/kayit",
  "/muvekkil/kayit",
  "/hukuk-alanlari",
  "/hakkimizda",
  "/iletisim",
  "/gizlilik-politikasi",
  "/kullanim-sartlari",
  "/cerez-politikasi",
  "/kvkk-aydinlatma-metni",
  "/mesafeli-satis-sozlesmesi",
  "/iptal-iade-kosullari",
  "/test",
];

// Giriş gerektiren sayfalar: giriş yapılmadan açılınca hata vermemeli, giriş sayfasına yönlendirmeli.
const KORUMALI_SAYFALAR = ["/avukat/panel", "/avukat/talepler", "/muvekkil/panel", "/admin"];

// Kendi alan adımız dışındaki (Meta, Vercel, Daily vb.) hataları sayma.
function kendiSitemiz(adres, baseURL) {
  try {
    return new URL(adres).origin === new URL(baseURL).origin;
  } catch {
    return false;
  }
}

function hataToplayici(page, baseURL) {
  const hatalar = [];
  page.on("pageerror", (e) => hatalar.push(`JS hatası: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const konum = m.location()?.url ?? "";
    // Üçüncü taraf betiklerin kendi hataları (engellenmiş reklam betiği vb.) bizi ilgilendirmez.
    if (konum && !kendiSitemiz(konum, baseURL)) return;
    hatalar.push(`Konsol hatası: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (kendiSitemiz(r.url(), baseURL) && r.status() >= 400 && !r.url().includes("/favicon")) {
      hatalar.push(`${r.status()} ${r.url()}`);
    }
  });
  return hatalar;
}

// Güvenlik: bu testler hiçbir koşulda hesap oluşturmamalı veya giriş yapmamalı.
test.beforeEach(async ({ page }) => {
  await page.route(/\/auth\/v1\/(signup|token|otp|recover|user)/, (route) => route.abort());
});

for (const yol of ACIK_SAYFALAR) {
  test(`Açık sayfa sağlam: ${yol}`, async ({ page, baseURL }) => {
    const hatalar = hataToplayici(page, baseURL);
    const yanit = await page.goto(yol, { waitUntil: "networkidle" });

    expect(yanit?.status(), `${yol} durum kodu`).toBeLessThan(400);
    await expect(page.locator("body")).not.toContainText(/Application error|Internal Server Error|This page could not be found/i);

    // Sayfada anlamlı içerik olmalı (boş beyaz ekran olmamalı).
    const metin = (await page.locator("body").innerText()).trim();
    expect(metin.length, `${yol} içerik uzunluğu`).toBeGreaterThan(150);

    // Mobilde yatay taşma olmamalı.
    const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma, `${yol} yatay taşma (px)`).toBeLessThanOrEqual(2);

    expect(hatalar, `${yol} hataları`).toEqual([]);
  });
}

for (const yol of KORUMALI_SAYFALAR) {
  test(`Korumalı sayfa çökmüyor: ${yol}`, async ({ page }) => {
    const yanit = await page.goto(yol, { waitUntil: "networkidle" });
    expect(yanit?.status(), `${yol} durum kodu`).toBeLessThan(500);
    await expect(page.locator("body")).not.toContainText(/Application error|Internal Server Error/i);
  });
}

test("robots.txt ve sitemap.xml açılıyor", async ({ request }) => {
  for (const yol of ["/robots.txt", "/sitemap.xml"]) {
    const yanit = await request.get(yol);
    expect(yanit.status(), yol).toBe(200);
  }
});

test("Ana sayfadaki iç bağlantıların hiçbiri kırık değil", async ({ page, request }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const baglantilar = await page.$$eval("a[href]", (as) =>
    [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/") && !h.startsWith("//")))]
  );
  expect(baglantilar.length).toBeGreaterThan(3);

  const kirik = [];
  for (const href of baglantilar) {
    const yol = href.split("#")[0];
    if (!yol || yol.startsWith("/api")) continue;
    const yanit = await request.get(yol, { maxRedirects: 5 });
    if (yanit.status() >= 400) kirik.push(`${yanit.status()} ${href}`);
  }
  expect(kirik, "Kırık bağlantılar").toEqual([]);
});

test("Çerez bilgilendirmesi görünüyor", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByText(/çerez/i).first()).toBeVisible();
});

test("Avukat kayıt formu: boş gönderim hesap oluşturmuyor", async ({ page }) => {
  const kayitIstekleri = [];
  page.on("request", (r) => {
    if (/\/auth\/v1\/signup/.test(r.url())) kayitIstekleri.push(r.url());
  });
  await page.goto("/avukat/kayit", { waitUntil: "networkidle" });
  // Gerçek kullanıcı gibi: ekranın altını örten çerez bildirimini önce kapat.
  const zorunlu = page.getByRole("button", { name: "Yalnızca zorunlu" });
  if (await zorunlu.isVisible()) await zorunlu.click();
  const gonder = page.locator("form button[type=submit]").first();
  await expect(gonder).toBeVisible();
  await gonder.click();
  await page.waitForTimeout(500);
  expect(kayitIstekleri, "Boş formla kayıt isteği gitmemeli").toEqual([]);
  await expect(page).toHaveURL(/\/avukat\/kayit/);
});

test("Giriş sayfasında e-posta ve şifre alanı var", async ({ page }) => {
  await page.goto("/giris", { waitUntil: "networkidle" });
  await expect(page.locator("input[type=email]").first()).toBeVisible();
  await expect(page.locator("input[type=password]").first()).toBeVisible();
});

test("Olmayan sayfa 404 sayfası gösteriyor, çökmüyor", async ({ page }) => {
  const yanit = await page.goto("/bu-sayfa-yok-12345");
  expect(yanit?.status()).toBe(404);
  await expect(page.locator("body")).not.toContainText(/Application error/i);
});
