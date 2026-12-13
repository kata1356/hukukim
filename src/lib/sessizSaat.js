// Sessiz saatler: 23:00 - 08:00 (Türkiye saati). Bu aralıkta acil olmayan SMS gönderilmez.
export function istanbulSaati(tarih = new Date()) {
  const parca = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", hourCycle: "h23" }).format(tarih);
  return Number(parca);
}

export function sessizSaatMi(tarih = new Date()) {
  const saat = istanbulSaati(tarih);
  return saat >= 23 || saat < 8;
}
