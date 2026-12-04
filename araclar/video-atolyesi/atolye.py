#!/usr/bin/env python3
"""Video Atölyesi yardımcı aracı (Claude bu aracı oturumda çalıştırır).

Panelden yüklenen videoları indirir, üretim aşamasını panele yazar, üretilen videoyu panele yükler.
Anahtarları .env.local dosyasından okur; hiçbir yere yazdırmaz.

Kullanım:
  python atolye.py liste                          # bitmemiş işleri listeler
  python atolye.py indir <is_id> <klasor>         # işin referans videolarını indirir
  python atolye.py durum <is_id> <durum> <yuzde> "mesaj"   # panelde canlı görünür
  python atolye.py yukle <is_id> <dosya.mp4>      # üretilen videoyu panele ekler
Durumlar: yuklendi, inceleniyor, senaryo, uretiliyor, hazir, hata
"""
import json, os, sys, urllib.request, urllib.parse, mimetypes

BUCKET = "video-atolyesi"
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


def env_oku():
    ortam = {}
    yol = os.path.join(KOK, ".env.local")
    for satir in open(yol, encoding="utf-8"):
        satir = satir.strip()
        if satir and not satir.startswith("#") and "=" in satir:
            k, v = satir.split("=", 1)
            ortam[k.strip()] = v.strip().strip('"').strip("'")
    return ortam["NEXT_PUBLIC_SUPABASE_URL"].rstrip("/"), ortam["SUPABASE_SERVICE_ROLE_KEY"]


URL, ANAHTAR = env_oku()
# Yeni tip gizli anahtarlar (sb_secret_...) yalnızca apikey başlığıyla kabul edilir; eski JWT anahtarları Bearer da ister.
BASLIK = {"apikey": ANAHTAR} if ANAHTAR.startswith("sb_") else {"apikey": ANAHTAR, "Authorization": f"Bearer {ANAHTAR}"}


def istek(yontem, yol, govde=None, baslik=None, ham=None):
    h = {**BASLIK, **(baslik or {})}
    veri = ham
    if govde is not None:
        veri = json.dumps(govde).encode()
        h["Content-Type"] = "application/json"
    r = urllib.request.Request(URL + yol, data=veri, headers=h, method=yontem)
    with urllib.request.urlopen(r, timeout=600) as y:
        icerik = y.read()
        return json.loads(icerik) if icerik and y.headers.get_content_type() == "application/json" else icerik


def is_getir(is_id):
    s = istek("GET", f"/rest/v1/video_isleri?id=eq.{is_id}&select=*")
    if not s:
        sys.exit("İş bulunamadı.")
    return s[0]


def liste():
    for i in istek("GET", "/rest/v1/video_isleri?durum=neq.hazir&select=id,baslik,durum,yuzde,notlar,girdiler&order=created_at.asc"):
        print(f"{i['id']} | {i['durum']} %{i['yuzde']} | {i['baslik']} | {len(i['girdiler'])} video")
        if i.get("notlar"):
            print(f"   not: {i['notlar']}")


def indir(is_id, klasor):
    os.makedirs(klasor, exist_ok=True)
    for g in is_getir(is_id)["girdiler"]:
        imza = istek("POST", f"/storage/v1/object/sign/{BUCKET}/{urllib.parse.quote(g['yol'])}", {"expiresIn": 600})
        adres = URL + "/storage/v1" + imza["signedURL"]
        hedef = os.path.join(klasor, os.path.basename(g["yol"]))
        with urllib.request.urlopen(adres, timeout=600) as y, open(hedef, "wb") as f:
            f.write(y.read())
        print("indirildi:", hedef)


def durum(is_id, d, yuzde, mesaj):
    yuzde = int(yuzde)
    istek("PATCH", f"/rest/v1/video_isleri?id=eq.{is_id}", {"durum": d, "yuzde": yuzde, "mesaj": mesaj}, {"Prefer": "return=minimal"})
    istek("POST", "/rest/v1/video_is_olaylari", {"is_id": is_id, "durum": d, "yuzde": yuzde, "mesaj": mesaj}, {"Prefer": "return=minimal"})
    print("güncellendi:", d, yuzde, mesaj)


def yukle(is_id, dosya):
    ad = os.path.basename(dosya)
    yol = f"{is_id}/cikti/{ad}"
    tur = mimetypes.guess_type(dosya)[0] or "video/mp4"
    with open(dosya, "rb") as f:
        istek("POST", f"/storage/v1/object/{BUCKET}/{urllib.parse.quote(yol)}", baslik={"Content-Type": tur, "x-upsert": "true"}, ham=f.read())
    is_ = is_getir(is_id)
    ciktilar = [c for c in is_["ciktilar"] if c["yol"] != yol] + [{"yol": yol, "ad": ad, "boyut": os.path.getsize(dosya)}]
    istek("PATCH", f"/rest/v1/video_isleri?id=eq.{is_id}", {"ciktilar": ciktilar}, {"Prefer": "return=minimal"})
    print("yüklendi:", yol)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    {"liste": lambda: liste(), "indir": lambda: indir(a[1], a[2]), "durum": lambda: durum(a[1], a[2], a[3], a[4]),
     "yukle": lambda: yukle(a[1], a[2])}[a[0]]()
