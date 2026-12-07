import { defineConfig, devices } from "@playwright/test";

// Duman testi: canlı siteyi (veya TEST_URL ile verilen adresi) bir ziyaretçi gibi gezer.
// Veri değiştirmez: hesap açmaz, form göndermez. Hesap oluşturan istekler engellenir.
const CI = !!process.env.CI;
// Yerelde bilgisayardaki Chrome kullanılır (ek tarayıcı indirmek gerekmez); CI'da Playwright'ın Chromium'u.
const tarayici = CI ? {} : { channel: "chrome" };

export default defineConfig({
  testDir: "./testler",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  retries: CI ? 1 : 0,
  workers: CI ? 2 : 3,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  outputDir: "./testler/sonuc",
  use: {
    baseURL: process.env.TEST_URL || "https://hukukim.com",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    locale: "tr-TR",
    ...tarayici,
  },
  projects: [
    { name: "masaustu", use: { ...devices["Desktop Chrome"], ...tarayici } },
    { name: "mobil", use: { ...devices["Pixel 7"], ...tarayici } },
  ],
});
