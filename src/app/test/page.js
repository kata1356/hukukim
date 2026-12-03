import YasalSayfaShell from "@/components/YasalSayfaShell";
import TestKayitFormu from "@/components/TestKayitFormu";

export const metadata = {
  title: "Hukukim beta test",
  description: "Hukukim uygulamasını test et, takıldığın yerleri bize yaz.",
  robots: { index: false, follow: false },
};

export default function TestSayfasi() {
  return (
    <YasalSayfaShell baslik="Hukukim beta test" guncellemeTarihi="4 Aralık 2026">
      <p>
        Hukukim uygulamasını test edecek kişiler arıyoruz. 10 dakikanı ayırıp uygulamayı denersen ve takıldığın yerleri bize
        yazarsan çok yardımcı olursun.
      </p>

      <h2>Nasıl katılırsın?</h2>
      <ul>
        <li>Aşağıdan telefon türünü seç ve bilgilerini bırak.</li>
        <li>Uygulamayı indir, müvekkil olarak kayıt ol ve bir talep aç (ilk 5 dakika ücretsiz).</li>
        <li>
          Takıldığın, anlamadığın ya da bozuk çalışan bir şey olursa uygulamada Hesap, Destek taleplerim, Yeni talep
          bölümünden &quot;Teknik sorun&quot; seçip ne olduğunu yaz.
        </li>
      </ul>

      <TestKayitFormu />
    </YasalSayfaShell>
  );
}
