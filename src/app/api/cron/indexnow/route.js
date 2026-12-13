import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { INDEXNOW_ANAHTAR } from "@/lib/indexnow";
import sitemap from "@/app/sitemap";

// Son 36 saatte güncellenen/eklenen sayfaları IndexNow'a bildirir (Bing, Yandex).
export async function GET(request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ hata: "Yetkisiz" }, { status: 401 });
  }
  const sinir = Date.now() - 36 * 3600 * 1000;
  const urller = sitemap()
    .filter((s) => new Date(s.lastModified).getTime() >= sinir)
    .map((s) => s.url);
  if (urller.length === 0) return NextResponse.json({ gonderilen: 0 });

  const yanit = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE_URL).host,
      key: INDEXNOW_ANAHTAR,
      keyLocation: `${SITE_URL}/${INDEXNOW_ANAHTAR}.txt`,
      urlList: urller,
    }),
  });
  return NextResponse.json({ gonderilen: urller.length, durum: yanit.status });
}
