// Test sunucusunu başlatır: TEST Supabase projesine bağlanır, e-posta/SMS/ödeme servislerini KAPALI tutar.
// Kullanım:  node araclar/test-ortami/baslat.mjs     (varsayılan adres: http://localhost:3100)
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

function envOku(dosya) {
  const sonuc = {};
  if (!existsSync(dosya)) return sonuc;
  for (const satir of readFileSync(dosya, "utf8").split(/\r?\n/)) {
    const m = satir.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !satir.trim().startsWith("#")) sonuc[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return sonuc;
}

const test = envOku(".env.test");
const canli = envOku(".env.local");

for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) {
  if (!test[k] || test[k].includes("TEST-PROJE") || test[k].includes("TEST_PROJENIN")) {
    console.error(`HATA: .env.test içinde ${k} doldurulmamış. araclar/test-ortami/env.test.ornek dosyasına bak.`);
    process.exit(1);
  }
}

// GÜVENLİK: Test sunucusu, canlı veritabanına bağlıysa hiçbir şey başlatma.
if (canli.NEXT_PUBLIC_SUPABASE_URL && test.NEXT_PUBLIC_SUPABASE_URL === canli.NEXT_PUBLIC_SUPABASE_URL) {
  console.error("HATA: .env.test, CANLI veritabanının adresini içeriyor. Test için ayrı bir Supabase projesi kullanılmalı.");
  process.exit(1);
}

// Canlı servis anahtarları .env.local'dan yüklenmesin diye bilerek BOŞ olarak tanımlanır.
const kapali = [
  "RESEND_API_KEY", "RESEND_FROM", "ADMIN_BILDIRIM_EPOSTA",
  "NETGSM_USERCODE", "NETGSM_PASSWORD", "NETGSM_HEADER", "NETGSM_IYS_FILTER",
  "IYZICO_API_KEY", "IYZICO_SECRET_KEY", "IYZICO_CANLI",
  "DAILY_API_KEY", "DAILY_DOMAIN", "ANTHROPIC_API_KEY", "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
];
const env = { ...process.env };
for (const k of kapali) env[k] = "";
Object.assign(env, test, {
  NEXT_PUBLIC_SMS_KAPALI: "true",
  SMS_KOD_TUZU: "test-ortami",
  CRON_SECRET: "test-ortami",
});

const port = process.env.PORT || "3100";
console.log(`Test sunucusu başlıyor: http://localhost:${port}  (Supabase: ${test.NEXT_PUBLIC_SUPABASE_URL})`);
const sunucu = spawn("npx", ["next", "dev", "--webpack", "-p", port], { env, stdio: "inherit", shell: true });
sunucu.on("exit", (kod) => process.exit(kod ?? 0));
