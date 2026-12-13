// SMS anahtarı. Netgsm SMS başlığı onaylanana kadar SMS_AKTIF tanımlanmaz ya da "false" olur:
//   - SMS_AKTIF=false (varsayılan): talep öncesi doğrulama e-posta koduyla yapılır; hiçbir SMS gönderilmez
//     (doğrulama ve bildirim SMS'leri sessizce atlanır; e-posta ve uygulama içi bildirim gider).
//   - SMS_AKTIF=true: SMS ile telefon doğrulaması ve SMS bildirimleri açılır (e-posta doğrulaması kapanır).
// Değeri Vercel'de SMS_AKTIF olarak tanımla ve yeniden yayınla (next.config.mjs bunu istemciye de aktarır).
export const SMS_AKTIF = process.env.NEXT_PUBLIC_SMS_AKTIF === "true";

// SMS ile telefon doğrulaması: yalnızca SMS açıkken. Acil durumda NEXT_PUBLIC_SMS_KAPALI=1 ile doğrulamasız moda alınabilir.
export const SMS_DOGRULAMA = SMS_AKTIF && process.env.NEXT_PUBLIC_SMS_KAPALI !== "1";

// SMS kapalıyken talep açmadan önce e-posta ile 6 haneli kod doğrulaması istenir.
export const EPOSTA_DOGRULAMA = !SMS_AKTIF;
