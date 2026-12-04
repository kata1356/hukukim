import { useSyncExternalStore } from "react";

// Çerez tercihi: "kabul" (reklam ve ölçüm çerezlerine izin) ya da "ret" (yalnızca zorunlu).
// Tercih yoksa reklam/ölçüm araçları yüklenmez.
export const CEREZ_TERCIH_ANAHTARI = "hukukim-cerez-tercih";
export const CEREZ_TERCIH_OLAYI = "hukukim-cerez-tercih-degisti";

export function cerezTercihiniOku() {
  try {
    const deger = localStorage.getItem(CEREZ_TERCIH_ANAHTARI);
    return deger === "kabul" || deger === "ret" ? deger : null;
  } catch {
    return null;
  }
}

export function cerezTercihiniKaydet(deger) {
  try {
    localStorage.setItem(CEREZ_TERCIH_ANAHTARI, deger);
  } catch {
    // depolama yoksa yalnızca bu oturumda geçerli olur
  }
  window.dispatchEvent(new CustomEvent(CEREZ_TERCIH_OLAYI, { detail: deger }));
}

function abone(bildir) {
  window.addEventListener(CEREZ_TERCIH_OLAYI, bildir);
  window.addEventListener("storage", bildir);
  return () => {
    window.removeEventListener(CEREZ_TERCIH_OLAYI, bildir);
    window.removeEventListener("storage", bildir);
  };
}

// "kabul" | "ret" | "yok" (henüz seçilmedi). Sunucuda "sunucu" döner, böylece çubuk ve Pixel sunucuda hiç çıkmaz.
export function useCerezTercihi() {
  return useSyncExternalStore(
    abone,
    () => cerezTercihiniOku() ?? "yok",
    () => "sunucu"
  );
}
