/** @type {import('next').NextConfig} */
const nextConfig = {
  // SMS_AKTIF tek ortam değişkeni: sunucuda ve istemcide aynı değer kullanılır (bkz. src/lib/smsAyar.js).
  env: { NEXT_PUBLIC_SMS_AKTIF: process.env.SMS_AKTIF ?? "false" },
  async redirects() {
    return [
      // Aynı konuyu işleyen eski rehber yazıları yenilerine kalıcı (301) yönlendirilir.
      { source: "/rehber/kiraci-tahliye-haklari", destination: "/rehber/kiraci-evi-bosaltmiyor-ne-yapmali", statusCode: 301 },
      { source: "/rehber/isten-cikarildim-haklarim", destination: "/rehber/isten-cikarildim-ne-yapmaliyim-haklarim", statusCode: 301 },
      { source: "/rehber/kira-artisi-ve-depozito", destination: "/rehber/kira-artis-orani-nasil-hesaplanir", statusCode: 301 },
      // www.hukukim.com tek adrese toplanır (Google girişi ve SEO için).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.hukukim.com" }],
        destination: "https://hukukim.com/:path*",
        permanent: true,
      },
      // PayTR dönüş adresi hukukim.vercel.app ise (bkz. src/lib/site.js), kullanıcı ödeme sonrası
      // oturumunun bulunduğu hukukim.com'a aktarılır. Sorgu parametreleri korunur.
      {
        source: "/odeme/:path*",
        has: [{ type: "host", value: "hukukim.vercel.app" }],
        destination: "https://hukukim.com/odeme/:path*",
        permanent: false,
      },
      {
        source: "/muvekkil/panel",
        has: [{ type: "host", value: "hukukim.vercel.app" }],
        destination: "https://hukukim.com/muvekkil/panel",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
