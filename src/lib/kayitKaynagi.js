// Avukat kaydının hangi kanaldan geldiğini izlemek için reklam etiketlerini (UTM) saklar.
// Çerez kullanmaz: yalnızca tarayıcının localStorage'ında, kayıt tamamlanana kadar tutulur.
const ANAHTAR = "hukukim_kaynak";
const ALANLAR = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

// Adres çubuğundaki etiketleri okuyup ilk temas olarak saklar (varsa üzerine yazmaz).
export function kaynagiYakala() {
  try {
    const params = new URLSearchParams(window.location.search);
    const yeni = {};
    for (const alan of ALANLAR) {
      const deger = params.get(alan);
      if (deger) yeni[alan] = deger.slice(0, 100);
    }
    if (params.get("fbclid")) yeni.utm_source = yeni.utm_source ?? "facebook";
    // Google Ads tıklaması (otomatik etiketleme): yalnızca "var" bilgisi saklanır, tıklama kimliğinin kendisi saklanmaz.
    if (params.get("gclid") || params.get("gbraid") || params.get("wbraid")) {
      yeni.gclid_var = "1";
      yeni.utm_source = yeni.utm_source ?? "google";
      yeni.utm_medium = yeni.utm_medium ?? "cpc";
    }
    if (Object.keys(yeni).length === 0) return;

    const mevcut = JSON.parse(window.localStorage.getItem(ANAHTAR) ?? "null");
    if (mevcut?.utm_source) return;
    window.localStorage.setItem(ANAHTAR, JSON.stringify(yeni));
  } catch {
    // localStorage kapalıysa sessizce geç.
  }
}

// Kayıt sırasında profile eklenecek etiketleri döndürür.
export function kayitKaynagiGetir() {
  try {
    const kayit = JSON.parse(window.localStorage.getItem(ANAHTAR) ?? "null");
    return kayit && typeof kayit === "object" ? kayit : {};
  } catch {
    return {};
  }
}

// Talep oluştururken gönderilecek kaynak bilgisi (kişisel veri içermez): utm etiketleri ve Google Ads tıklaması var/yok.
export function talepKaynagiGetir() {
  const k = kayitKaynagiGetir();
  return {
    utm_source: k.utm_source ?? null,
    utm_medium: k.utm_medium ?? null,
    utm_campaign: k.utm_campaign ?? null,
    gclid_var: k.gclid_var === "1",
  };
}

export const KAYNAK_SECENEKLERI = [
  "Instagram / Facebook reklamı",
  "LinkedIn",
  "WhatsApp mesajı",
  "Bir meslektaşım önerdi",
  "Google araması",
  "Diğer",
];
