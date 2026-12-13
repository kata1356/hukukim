@AGENTS.md

## Test kuralları

Bu kurallar her oturumda geçerlidir (proje sahibinin kalıcı talimatı).

- Hiçbir testte **gerçek avukat veya müvekkil hesaplarına** bildirim, e-posta, SMS ya da veritabanı kaydı gidecek bir işlem çalıştırma.
- Testleri yalnızca şunlarla yap:
  - yerelde, sahte/izole verilerle, ya da
  - özel bir **test avukatı ve test müvekkili hesabıyla**, alıcı listesi **kodda bu test hesaplarına kilitlenmiş** şekilde (örn. `sadeceAvukatIds`).
- Bildirim gönderen her işlevi (örn. `genelTalepBildir`, `talebiHavuzaDondur`, cron rotaları) test ederken içinden başka bildirim işlevi çağrıldığını da hesaba kat; alıcı kilidi zincirin tamamında geçerli olmalı. Emin değilsen çalıştırma.
- Cron rotalarını canlı veritabanına karşı yalnızca başka bekleyen gerçek talep yokken ve alıcıları kilitlenmişken çalıştır; aksi halde çalıştırma.
- **Canlı veritabanında test verisi (hesap, talep, ödeme kaydı vb.) oluşturman gerekiyorsa önce proje sahibine sor.** Onay olmadan yalnızca okuma (SELECT) yap.
- Test sonrası oluşturulan her kaydı sil ve geride gerçek kullanıcıya görünen hiçbir şey (bildirim, e-posta kaydı, talep) bırakma; yaptığın temizliği raporla.
