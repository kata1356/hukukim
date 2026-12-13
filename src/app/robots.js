import { SITE_URL } from "@/lib/site";

// Yapay zekâ arama botları ve klasik arama motorları açıkça izinli.
// Özel yollar herkese kapalı; "/" genel olarak kapatılmaz.
const IZINLI_BOTLAR = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Googlebot",
  "Bingbot",
];

const KAPALI_YOLLAR = [
  "/api/",
  "/admin",
  "/avukat/",
  "/muvekkil/",
  "/odeme",
  "/sifre-sifirla",
  "/sifremi-unuttum",
  "/test",
];

// Kayıt sayfaları herkese açık kalır (daha özel Allow kuralı Disallow'u geçer).
const ACIK_ISTISNALAR = ["/", "/avukat/kayit", "/muvekkil/kayit"];

export default function robots() {
  return {
    rules: [
      { userAgent: IZINLI_BOTLAR, allow: ACIK_ISTISNALAR, disallow: KAPALI_YOLLAR },
      { userAgent: "*", allow: ACIK_ISTISNALAR, disallow: KAPALI_YOLLAR },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
