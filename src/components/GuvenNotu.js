import Link from "next/link";

// Avukata, kimlik/baro kartı belgelerinin nasıl korunduğunu anlatan güven kutusu.
export default function GuvenNotu({ className = "" }) {
  return (
    <div className={`rounded-xl border border-green-500/25 bg-green-500/[0.06] p-4 ${className}`}>
      <p className="flex items-center gap-2 text-sm font-bold text-green-400">
        <span aria-hidden="true">🔒</span>
        Belgelerin güvende
      </p>
      <ul className="mt-2 flex flex-col gap-1.5 text-sm text-white/70">
        <li>Kimlik ve baro kartın özel, şifreli bir depoda tutulur; herkese açık bir bağlantısı yoktur.</li>
        <li>Yalnızca doğrulama ekibimiz inceleyebilir. Müvekkiller ve diğer avukatlar göremez.</li>
        <li>Sadece hesabını doğrulamak için kullanılır; reklam veya üçüncü kişilerle paylaşım için kullanılmaz.</li>
        <li>İstersen kimlik kartının yalnızca ön yüzünü yükle. Arka yüz gerekmez.</li>
      </ul>
      <p className="mt-2 text-xs text-white/40">
        Ayrıntılar için{" "}
        <Link href="/kvkk-aydinlatma-metni" className="underline hover:text-white/70">
          KVKK Aydınlatma Metni
        </Link>
        .
      </p>
    </div>
  );
}
