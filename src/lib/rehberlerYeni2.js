// Avukat onayı bekleyen rehber yazıları (taslak: true). Onaydan sonra taslak alanı kaldırılıp yayına alınır.

export const YENI_REHBERLER_2 = [
  {
    slug: "kira-artis-orani-nasil-hesaplanir",
    baslik: "Kira Artış Oranı Nasıl Hesaplanır?",
    ozet: "Ev sahibi kirayı ne kadar artırabilir? TÜFE 12 aylık ortalama değişim oranı, yenileme ayı, 5 yıldan uzun sözleşmeler ve fazla artışa itiraz yolları.",
    alan: "Kira Hukuku",
    alanSlug: "kira",
    arac: { href: "/araclar/kira-artis-orani-hesaplama", ad: "Kira artış oranı hesaplama aracı" },
    bolumler: [
      {
        baslik: "Kural: artış TÜFE'nin 12 aylık ortalamasını geçemez",
        paragraflar: [
          "Konut ve çatılı işyeri kiralarında, kira süresi uzadığında ya da yenilendiğinde uygulanacak yeni kira bedeli, bir önceki kira yılındaki TÜFE'nin 12 aylık ortalamalara göre değişim oranını geçemez (TBK m.344/1). Burada yıllık TÜFE değil, 12 aylık ortalamalara göre değişim oranı esas alınır. İkisi farklı rakamlardır ve çoğu zaman birbirinden farklı çıkar.",
          "Sözleşmede bu orandan daha düşük bir artış yazıyorsa, o oran geçerlidir. Ev sahibi sözleşmede yazandan fazlasını isteyemez. Sözleşmede daha yüksek bir oran yazılmış olsa bile, yasal sınırı aşan kısım geçersizdir.",
        ],
      },
      {
        baslik: "Adım adım hesaplama",
        liste: [
          "Kira sözleşmenin başlangıç tarihine ve yenileme ayına bak. Artış, kira yılının sonunda başlayan yeni dönem için uygulanır.",
          "TÜİK'in, yenileme ayından bir önceki ay için yayımladığı 'TÜFE 12 aylık ortalamalara göre değişim' oranını bul. Oran her ay TÜİK'in enflasyon açıklamasıyla (ayın 3'ü civarı) güncellenir.",
          "Yeni kira = mevcut kira × (1 + oran / 100) formülüyle yasal üst sınırı hesapla.",
          "Sözleşmedeki artış şartını kontrol et. İkisinden düşük olan tutar geçerlidir.",
        ],
      },
      {
        baslik: "Örnek hesaplama",
        paragraflar: [
          "Bu bir örnektir, güncel oran değildir. Mevcut kira 10.000 TL ve ilgili oran %10 olsun. Yeni kiranın üst sınırı 10.000 × 1,10 = 11.000 TL olur. Ev sahibi 12.000 TL isterse aradaki 1.000 TL yasal sınırı aşar.",
          "Gerçek rakamları görmek için hesaplama aracımızı kullanabilirsin. Kira yenileme ayını seçtiğinde oran otomatik gelir.",
        ],
      },
      {
        baslik: "Kira dönemi ortasında artış istenebilir mi?",
        paragraflar: [
          "Kural olarak hayır. Kira bedeli, kira yılı içinde tek taraflı olarak artırılamaz. Artış yalnızca yenilenen kira döneminde, yasal sınır içinde uygulanabilir.",
        ],
      },
      {
        baslik: "Beş yılı aşan kira sözleşmeleri",
        paragraflar: [
          "Kira süresi beş yılı geçen sözleşmelerde, uzama dönemlerinde kira bedeli hâkim tarafından, emsal kiralar ve hakkaniyet dikkate alınarak belirlenebilir (TBK m.344/3). Bu durumda ev sahibi ya da kiracı, kira bedelinin tespiti için dava açabilir. TÜFE sınırı tek başına belirleyici olmaz, mahkeme kiranın makul bir seviyeye getirilip getirilmeyeceğini değerlendirir.",
          "Kira bedelinin tespiti uyuşmazlıklarında dava açmadan önce arabulucuya başvurmak zorunludur (6325 sayılı Kanun m.18/B).",
        ],
      },
      {
        baslik: "Geçici yüzde 25 sınırı sona erdi",
        paragraflar: [
          "Konut kiralarında bir dönem uygulanan geçici yüzde 25 artış sınırı 1 Temmuz 2024 tarihinde sona ermiştir. Bugün genel kural, yukarıda anlatılan TÜFE 12 aylık ortalama sınırıdır.",
        ],
      },
      {
        baslik: "Depozito (güvence bedeli) kira artışından ayrıdır",
        paragraflar: [
          "Kanuna göre güvence bedeli üç aylık kira bedelini aşamaz. Bu bedelin kiracı adına açılacak vadeli bir banka hesabına yatırılması gerekir; hesaptaki para taraflar birlikte karar vermedikçe ya da mahkeme kararı olmadıkça çekilemez ve hesabın faizi kiracıya aittir. Kira artışı yapılması depozitonun artırılmasını gerektirmez.",
          "Kira sona erip ev teslim edildiğinde, kiracıdan kaynaklanan bir hasar ya da ödenmemiş borç yoksa depozito iade edilmelidir. Teslimde evin durumunu fotoğraf veya videoyla belgelemek ve tutanak tutmak ileride tartışmaları önler. İade sorunlarında depozito rehberine bakabilirsin.",
        ],
      },
      {
        baslik: "Ev sahibi fazla artış isterse ne yapmalısın?",
        liste: [
          "Artış talebini yazılı olarak iste (e-posta, mesaj ya da noter ihtarı) ve hangi orana dayandığını sor.",
          "Yasal üst sınırı hesapla ve farkı yazılı olarak ev sahibine bildir.",
          "Kira bedelini yine de ödemeye devam et. Ödemeyi yapmamak kira borcu doğurur ve tahliye riski yaratır.",
          "Fazla tutarı ödediysen dekontlarını sakla. Yasal sınırı aşan kısmı geri isteyebilirsin.",
          "Anlaşma olmazsa arabulucuya başvur, olmazsa kira bedelinin tespiti ya da fazla ödemenin iadesi için Sulh Hukuk Mahkemesi'nde dava açabilirsin.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Yıllık TÜFE ile 12 aylık ortalama TÜFE'yi karıştırmak.",
          "Yenileme ayını yanlış belirleyip yanlış ayın oranını kullanmak.",
          "Sözleşmedeki daha düşük artış şartını gözden kaçırmak.",
          "Artışa itiraz ederken kirayı ödemeyi bırakmak.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Yenilenen dönemde kira artışı, TÜFE'nin 12 aylık ortalamalara göre değişim oranıyla sınırlıdır. Sözleşmedeki daha düşük oran geçerlidir. Beş yılı aşan sözleşmelerde hâkim kira bedelini tespit edebilir. Fazla artışa karşı önce yazılı itiraz, sonra arabuluculuk ve gerekirse dava yoluna gidilir.",
        ],
      },
    ],
  },
  {
    slug: "isten-cikarildim-ne-yapmaliyim-haklarim",
    baslik: "İşten Çıkarıldım, Haklarım Neler? Adım Adım Rehber",
    ozet: "İşten çıkarılınca neler alınır? İhbar süresi, kıdem ve ihbar tazminatı, yıllık izin ücreti, işe iade davası ve arabuluculuk süreleri.",
    alan: "İş Hukuku",
    alanSlug: "is",
    arac: { href: "/araclar/kidem-ihbar-tazminati-hesaplama", ad: "Kıdem ve ihbar tazminatı hesaplama aracı" },
    bolumler: [
      {
        baslik: "İlk gün yapman gerekenler",
        liste: [
          "Fesih bildirimini mutlaka yazılı al. Okumadan imzalama; imzan 'tebliğ aldım' anlamına gelir.",
          "Fesih bildiriminin tarihini ve gerekçesini not et. Bu tarih, işe iade için sürelerin başlangıcıdır.",
          "İbraname (hiçbir alacağın olmadığını belirten belge) imzalama. Önce bir avukata danış.",
          "İş sözleşmeni, bordrolarını, banka dekontlarını ve SGK hizmet dökümünü topla (e-Devlet'ten indirebilirsin).",
        ],
      },
      {
        baslik: "İşveren hangi şartlarla işten çıkarabilir?",
        paragraflar: [
          "Belirsiz süreli iş sözleşmesini işveren feshedebilir; ancak ihbar süresine uyması gerekir (4857 sayılı İş Kanunu m.17). İhbar süreleri çalışma süresine göre değişir: 6 aydan az çalışmada 2 hafta, 6 ay ile 1,5 yıl arasında 4 hafta, 1,5 yıl ile 3 yıl arasında 6 hafta, 3 yıldan fazla çalışmada 8 hafta.",
          "İşveren, ihbar süresine uymadan feshederse ihbar tazminatı ödemek zorundadır. İşçinin ahlak ve iyi niyet kurallarına aykırı davranışı gibi haklı bir sebep varsa (m.25/II) işveren bu süreye uymadan da işten çıkarabilir; bu durumda ihbar ve kıdem tazminatı doğmaz. Haklı sebebin gerçekten var olup olmadığı çoğu zaman dava konusu olur.",
        ],
      },
      {
        baslik: "Alabileceğin başlıca haklar",
        liste: [
          "Kıdem tazminatı: En az 1 yıl çalışmış ve işveren tarafından haklı neden olmadan çıkarılmışsan hak kazanırsın (1475 sayılı Kanun m.14). Tazminat, her tam yıl için 30 günlük ücret esasına göre hesaplanır ve bir üst sınırı (tavan) vardır; tavan her dönem güncellendiği için güncel tutarı kontrol etmek gerekir. Hesaplama için kıdem tazminatı rehberine ve hesaplama aracına bak.",
          "İhbar tazminatı: İhbar süresine uyulmadan çıkarıldıysan (4857 m.17).",
          "Ödenmemiş ücret, fazla mesai ve diğer alacaklar.",
          "Kullanmadığın yıllık izin ücreti (4857 m.59).",
        ],
      },
      {
        baslik: "İşe iade davası",
        paragraflar: [
          "İşe iade davası, geçerli bir sebep gösterilmeden işten çıkarıldığını düşünen işçinin işine geri dönmesini sağlayan yoldur. Şartları şunlardır (4857 m.18-21): işyerinde en az 30 işçi çalışıyor olmalı, işçi en az 6 aylık kıdeme sahip olmalı ve iş sözleşmesi belirsiz süreli olmalıdır. Üst düzey yöneticiler gibi bazı işçi grupları kapsam dışındadır.",
          "İşe iade için önce, fesih bildiriminden itibaren 1 ay içinde arabulucuya başvurmak zorundasın (7036 sayılı Kanun m.3). Arabuluculukta anlaşma olmazsa, son tutanağın düzenlenmesinden itibaren 2 hafta içinde iş mahkemesinde dava açılır. Bu süreleri kaçırırsan dava hakkını kaybedebilirsin.",
          "Dava kazanılırsa işçi, karar kesinleştikten sonra 10 iş günü içinde işe başlamak için başvurmalıdır. İşveren işçiyi 1 ay içinde işe başlatmazsa, 4 ila 8 aylık ücret tutarında tazminat ödemek zorunda kalır (4857 m.21). Ayrıca en çok 4 aya kadar boşta geçen süre ücreti de ödenir.",
        ],
      },
      {
        baslik: "Alacak davası ve arabuluculuk",
        paragraflar: [
          "Kıdem tazminatı, ihbar tazminatı, ücret ve benzeri işçilik alacakları için de dava açmadan önce arabulucuya başvurmak zorunludur (7036 sayılı Kanun m.3). Arabuluculukta anlaşma olursa tutanak ilam niteliğinde olur. Anlaşma olmazsa iş mahkemesinde dava açılır.",
          "İşçilik alacaklarının zamanaşımı süresi vardır. Hak kaybı yaşamamak için işten ayrıldıktan sonra beklemeden bir avukatla görüşmen iyi olur.",
        ],
      },
      {
        baslik: "Kendi isteğiyle ayrılırsan",
        paragraflar: [
          "İşçi kendi isteğiyle istifa ederse kural olarak kıdem ve ihbar tazminatı alamaz. İstisna olarak işçinin haklı nedenle feshi (ücretin ödenmemesi, sigortasız çalıştırma, mobbing gibi) halinde kıdem tazminatına hak kazanılabilir (4857 m.24). Bu yüzden 'çıkarıldım mı, istifa mı ettim' ayrımı hukuken çok önemlidir. İşveren 'kendin istifa et' diyerek baskı yapıyorsa imza atmadan önce bir avukata danış.",
        ],
      },
      {
        baslik: "Toplaman gereken belgeler",
        liste: [
          "İş sözleşmesi ve varsa ek protokoller.",
          "Son bordrolar ve ücretin yattığını gösteren banka kayıtları.",
          "SGK hizmet dökümü (e-Devlet).",
          "Fesih bildirimi, e-posta ve mesaj yazışmaları.",
          "Fazla mesai yapıldıysa giriş-çıkış kayıtları, mesajlar, tanık isimleri.",
        ],
      },
      {
        baslik: "Özet: ne yapmalısın?",
        paragraflar: [
          "Fesih bildirimini yazılı al, ibraname imzalama, belgelerini topla. İşe iade istiyorsan 1 ay içinde arabulucuya başvur. Alacakların için de arabuluculuk zorunlu. Süreler kısa olduğu için işten çıkarıldığın gün bir avukatla kısa bir görüşme yapmak çoğu zaman en doğru ilk adımdır.",
        ],
      },
    ],
  },
  {
    slug: "kidem-tazminati-nasil-hesaplanir",
    baslik: "Kıdem Tazminatı Nasıl Hesaplanır?",
    ozet: "Kıdem tazminatına kimler hak kazanır, nasıl hesaplanır? Giydirilmiş ücret, tavan, damga vergisi ve faiz. Hesaplama aracına bağlantı.",
    alan: "İş Hukuku",
    alanSlug: "is",
    arac: { href: "/araclar/kidem-ihbar-tazminati-hesaplama", ad: "Kıdem ve ihbar tazminatı hesaplama aracı" },
    bolumler: [
      {
        baslik: "Kıdem tazminatına kimler hak kazanır?",
        paragraflar: [
          "Kıdem tazminatı için aynı işverenin işyerlerinde en az bir yıl çalışmış olmak gerekir. Ayrıca iş sözleşmesinin kanunda sayılan bir şekilde sona ermesi şarttır (1475 sayılı Kanun m.14). Başlıca haller şunlardır:",
        ],
        liste: [
          "İşveren tarafından, işçinin haklı bir kusuru bulunmaksızın işten çıkarılmak.",
          "İşçinin kanundaki haklı nedenlerle (ücretin ödenmemesi, sigortasız çalıştırılma, mobbing gibi) sözleşmeyi feshetmesi (4857 m.24).",
          "Askerlik nedeniyle ayrılmak.",
          "Emeklilik, malullük ya da yaşlılık aylığı için gerekli şartları sağlayıp ayrılmak.",
          "Kadın işçinin evlendikten sonra bir yıl içinde sözleşmeyi feshetmesi.",
          "İşçinin ölümü halinde (hak, mirasçılara geçer).",
        ],
      },
      {
        baslik: "Hesaplama formülü",
        paragraflar: [
          "Her tam çalışma yılı için işçiye 30 günlük brüt ücreti tutarında kıdem tazminatı ödenir. Bir yılı aşan süreler için ay ve gün karşılığı orantılı olarak hesaplanır. Yani 5 yıl 6 ay çalışan işçinin tazminatı, 5,5 yıl üzerinden hesaplanır.",
          "Hesaplamada esas alınan ücret, çıplak (sadece asıl) ücret değil, giydirilmiş brüt ücrettir. Giydirilmiş ücrete, sürekli ödenen ve işçiye sağlanan yol, yemek, prim ve benzeri yan ödemeler de eklenir.",
        ],
      },
      {
        baslik: "Tavan sınırı",
        paragraflar: [
          "Kıdem tazminatı tutarı, her tam yıl için belirlenen tavanı geçemez. Tavan, dönem dönem (altı ayda bir) güncellenir. Yani ücretin çok yüksekse hesapta tavan tutarı kullanılır. Güncel tavan tutarını kıdem tazminatı hesaplama aracımızda ve resmi kaynaklarda bulabilirsin; dönem değiştikçe tutar değişir.",
        ],
      },
      {
        baslik: "Vergi ve faiz",
        paragraflar: [
          "Kıdem tazminatından gelir vergisi kesilmez; yalnızca damga vergisi kesilir (binde 7,59). Bu nedenle net tutar brüt tutarın bir miktar altında olur.",
          "Tazminat zamanında ödenmezse, fesih tarihinden itibaren bankalarca mevduata uygulanan en yüksek faiz işletilir (1475 m.14). Bu faiz, tazminatı dava yoluyla alırken tutara eklenir.",
        ],
      },
      {
        baslik: "Adım adım: kendi tazminatını hesapla",
        liste: [
          "İşe giriş ve çıkış tarihini SGK hizmet dökümünden kontrol et.",
          "Toplam çalışma süresini yıl, ay ve gün olarak bul.",
          "Aylık giydirilmiş brüt ücretini belirle (yan ödemeler dahil). Ücret tavanı aşıyorsa tavanı kullan.",
          "Ücret × çalışma yılı (ay ve gün orantılı) çarpımını hesapla.",
          "Damga vergisini (binde 7,59) düş, net tutarı bul.",
        ],
      },
      {
        baslik: "İhbar tazminatından farkı",
        paragraflar: [
          "İhbar tazminatı, ihbar süresine uyulmadan yapılan fesihlerde ödenen, ihbar süresine karşılık gelen ücret tutarıdır (4857 m.17). Süre çalışma süresine göre 2, 4, 6 ya da 8 haftadır. İhbar tazminatından gelir vergisi de kesilir. Kıdem tazminatı bir yıllık çalışma şartına bağlıdır; ihbar tazminatı ise yıl şartı aramaz.",
        ],
      },
      {
        baslik: "Hakkını arama süresi",
        paragraflar: [
          "Kıdem tazminatı alacağında zamanaşımı süresi vardır. Hak kaybı yaşamamak için ödenmeyen tazminatı beklemeden talep etmek gerekir. Dava açmadan önce arabulucuya başvurmak zorunludur (7036 sayılı Kanun m.3).",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Çıplak ücretle hesaplama yapmak, yan ödemeleri hesaba katmamak.",
          "Haklı nedenle fesih hakkını kaçırmak ve istifa dilekçesi imzalamak.",
          "Çalışma süresini yanlış hesaplamak. SGK dökümü ile sözleşme tarihi her zaman aynı olmayabilir.",
          "Tavanı hesaba katmamak.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Kıdem tazminatı, her yıl için 30 günlük giydirilmiş brüt ücrettir; tavanla sınırlıdır ve yalnızca damga vergisi kesilir. Tutarı hızlıca görmek için hesaplama aracını kullanabilirsin. Hakkın doğup doğmadığı, fesih şekline göre değişir.",
        ],
      },
    ],
  },
  {
    slug: "maas-odenmiyor-ne-yapabilirim",
    baslik: "Maaşım Geç Yatıyor veya Hiç Yatmıyor, Ne Yapabilirim?",
    ozet: "Maaş ödenmediğinde işçinin hakları: ihtar, çalışmaktan kaçınma, haklı fesih ve kıdem tazminatı, arabuluculuk ve alacak davası.",
    alan: "İş Hukuku",
    alanSlug: "is",
    arac: { href: "/araclar/kidem-ihbar-tazminati-hesaplama", ad: "Kıdem ve ihbar tazminatı hesaplama aracı" },
    bolumler: [
      {
        baslik: "Önce kanunun ne dediğini bil",
        paragraflar: [
          "Ücret, en geç ayda bir ödenmelidir (4857 sayılı İş Kanunu m.32). Ücretin banka yoluyla ödenmesi esastır. Maaşını elden alıyorsan ve bunu ispatlayamıyorsan zor durumda kalırsın; bu yüzden maaşını hesaba yatırdığını gösteren kayıtlar çok önemlidir.",
          "Ücretin zamanında ödenmemesi iş sözleşmesinin ihlalidir. Gecikmenin ne kadar sürdüğü, hangi seçeneği kullanabileceğini belirler.",
        ],
      },
      {
        baslik: "1. Adım: Kaydı güçlendir",
        liste: [
          "İş sözleşmeni ve ücretinin ne kadar olduğunu gösteren belgeleri (bordro, banka kayıtları) topla.",
          "Ödenmeyen ayların listesini çıkar.",
          "İşverenle yaptığın yazışmaları (mesaj, e-posta) sakla; 'ödeme tarihi verdi' gibi ifadeler çok değerlidir.",
          "SGK hizmet dökümünü e-Devlet'ten indir. Primlerin yatıp yatmadığını kontrol et.",
        ],
      },
      {
        baslik: "2. Adım: İşverene yazılı ihtar gönder",
        paragraflar: [
          "Maaşını alamıyorsan işverene yazılı olarak (tercihen noter aracılığıyla) ödeme için süre veren bir ihtar gönder. İhtarda ödenmeyen dönemleri ve tutarı açıkça yaz; ödeme yapılmazsa yasal haklarını kullanacağını belirt. Noter ihtarı, tarih ve içeriği ispat etmek bakımından en güvenli yoldur.",
        ],
      },
      {
        baslik: "3. Adım: Çalışmaya devam edip etmeyeceğine karar ver",
        paragraflar: [
          "Ücret ödeme gününden itibaren 20 gün içinde ödenmezse, işçi iş görme borcunu yerine getirmeyebilir (4857 m.34). Bu durumda işçi işe gitmediği için işten çıkarılamaz. Ancak bu hakkı kullanmak için işverene durumu yazılı olarak bildirmen ve usulüne uygun hareket etmen gerekir. Yanlış kullanılırsa 'devamsızlık' gerekçesiyle fesihle karşılaşabilirsin. Bu nedenle uygulamadan önce bir avukata danışman yerinde olur.",
          "Diğer seçenek, çalışmaya devam ederek alacağını sonradan talep etmektir. Çalışmaya devam etmek, ücretin tamamını isteme hakkından vazgeçtiğin anlamına gelmez.",
        ],
      },
      {
        baslik: "4. Adım: Haklı nedenle iş sözleşmesini feshetmek",
        paragraflar: [
          "Ücretin kanuna veya sözleşmeye uygun olarak ödenmemesi, işçi için haklı fesih sebebidir (4857 m.24/II-e). Haklı nedenle feshettiğinde, en az 1 yıl çalışmışsan kıdem tazminatına hak kazanırsın (1475 m.14). Ancak haklı fesih hakkını kullanma süreleri ve usulü vardır; bu hakkı geç kullanırsan ya da hatalı kullanırsan hak kaybı yaşayabilirsin.",
          "Haklı nedenle feshetmeden önce, sürelerin ve şartların kendi durumunda nasıl uygulanacağını bir avukata sormanı öneririm.",
        ],
      },
      {
        baslik: "5. Adım: Alacağını talep et",
        paragraflar: [
          "İşverene yazılı ihtar sonuç vermezse, alacak davası açmadan önce arabulucuya başvurmak zorunludur (7036 sayılı Kanun m.3). Arabuluculukta anlaşma olursa tutanak ilam gibi icraya konulabilir. Anlaşma olmazsa iş mahkemesinde dava açılır. Ödenmeyen ücret için faiz işletilir.",
          "Ödenmeyen ücret konusunda Çalışma ve Sosyal Güvenlik Bakanlığı'nın ALO 170 hattına şikâyette bulunabilirsin. İş müfettişleri inceleme yapabilir; ancak bu yol, alacağını tahsil etmek yerine idari süreci başlatır.",
        ],
      },
      {
        baslik: "Dikkat etmen gerekenler",
        liste: [
          "Maaşını elden alıyorsan, aldığını gösteren belge ve banka kayıtlarını sakla.",
          "İbraname ya da 'alacağım yok' belgesi imzalama. Bu belge hakkını kaybettirebilir.",
          "Maaşın bir kısmı elden, bir kısmı bankadan ödeniyorsa, bunu mesaj ya da tanıkla ispat etmeye çalış.",
          "Alacaklar için zamanaşımı süreleri vardır. Beklemek hakkını riske atar.",
        ],
      },
      {
        baslik: "Özet: ne yapmalısın?",
        paragraflar: [
          "Belgelerini topla, işverene yazılı ihtar gönder, hangi yolu seçeceğine (çalışmaya devam, çalışmaktan kaçınma ya da haklı fesih) avukatla birlikte karar ver. Alacak için arabuluculuk zorunlu. Haklı fesihte kıdem tazminatı hakkı doğabilir, hesaplama aracıyla tutarı yaklaşık görebilirsin.",
        ],
      },
    ],
  },
  {
    slug: "issizlik-maasi-kimler-alabilir",
    baslik: "İşsizlik Maaşı Kimler Alabilir? Şartlar ve Başvuru",
    ozet: "İşsizlik ödeneği şartları, prim gün sayısı, ödenek süresi, başvuru süresi ve kimlerin alamayacağı. Hesaplama aracına bağlantı.",
    alan: "İş Hukuku",
    alanSlug: "is",
    arac: { href: "/araclar/issizlik-maasi-hesaplama", ad: "İşsizlik maaşı hesaplama aracı" },
    bolumler: [
      {
        baslik: "İşsizlik maaşı nedir?",
        paragraflar: [
          "İşsizlik ödeneği (halk arasında işsizlik maaşı), işten kendi istek ve kusuru dışında ayrılan sigortalıya, yeni iş bulana kadar İŞKUR aracılığıyla yapılan geçici bir ödemedir (4447 sayılı Kanun). Ödeme, işsizlik sigortası fonundan yapılır.",
        ],
      },
      {
        baslik: "Alabilmek için şartlar",
        liste: [
          "Kendi istek ve kusuru dışında işsiz kalmış olmak (4447 m.50).",
          "İşten ayrılma tarihinden önceki son 120 gün boyunca hizmet akdine tabi olarak (kesintisiz) çalışmış olmak.",
          "İşten ayrılma tarihinden önceki son 3 yıl içinde en az 600 gün işsizlik sigortası primi ödenmiş olmak.",
          "İşten ayrıldıktan sonra 30 gün içinde İŞKUR'a başvurmak (4447 m.51).",
        ],
      },
      {
        baslik: "Ödenek süresi",
        paragraflar: ["Ödeme süresi, son 3 yıldaki prim gün sayısına göre değişir (4447 m.50):"],
        liste: ["600 gün prim: 180 gün (6 ay).", "900 gün prim: 240 gün (8 ay).", "1080 gün prim: 300 gün (10 ay)."],
      },
      {
        baslik: "Ödenek ne kadar?",
        paragraflar: [
          "Günlük ödenek, son 4 aylık prime esas kazancın günlük ortalamasının %40'ıdır. Aylık tutar, brüt asgari ücretin %80'ini aşamaz (4447 m.51). Ödenekten yalnızca damga vergisi kesilir. Gelir vergisi ve sigorta primi kesilmez.",
          "Kendi tutarını görmek için işsizlik maaşı hesaplama aracımızı kullanabilirsin. Aracı kullanırken brüt asgari ücreti güncel değeriyle kontrol et.",
        ],
      },
      {
        baslik: "Kimler alamaz?",
        paragraflar: [
          "Kendi isteğiyle işten ayrılanlar (istifa edenler) kural olarak işsizlik ödeneği alamaz. Ancak işçinin haklı nedenle feshettiği durumlar (ücretin ödenmemesi, mobbing gibi) kendi isteğiyle ayrılma sayılmaz; bu durumda ödenek alınabilir ve ayrıca kıdem tazminatı hakkı doğabilir. Yaşlılık aylığı almaya hak kazanıp bağlananlar da genellikle bu ödenekten yararlanamaz. Hakkın olup olmadığını, ayrılış kodunu ve durumunu İŞKUR üzerinden netleştirmen gerekir.",
          "İşveren işten çıkış bildirgesinde 'istifa' kodu girmişse ödeneğe başvuruda sorun yaşayabilirsin. Bu durumda yanlış kodun düzeltilmesi için işverene yazılı başvuru yapmak ve gerekirse hukuki yola gitmek gerekebilir.",
        ],
      },
      {
        baslik: "Nasıl başvurulur?",
        liste: [
          "İşten ayrıldıktan sonra 30 gün içinde İŞKUR'un internet sitesi ya da e-Devlet üzerinden başvur. Ofise gitmek de mümkündür.",
          "İşten çıkış bildirgesinin işveren tarafından SGK'ya verilmiş olduğundan emin ol.",
          "Başvurun kabul edilirse ödenek, başvuru tarihinden sonra hesabına yatırılır.",
        ],
      },
      {
        baslik: "Ödenek alırken dikkat edilecekler",
        paragraflar: [
          "Ödenek alırken İŞKUR'un çağrılarına yanıt vermen, iş arama yükümlülüğüne uyman gerekir. İŞKUR'un uygun gördüğü bir işi sebepsiz reddedersen ya da çalışmaya başlarsan ödeme kesilebilir. Gelir getiren bir işe başladığında İŞKUR'a bildirmen gerekir; bildirmezsen haksız ödemeler geri istenebilir.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "İşsizlik maaşı için kendi isteğin dışında işsiz kalmış olmak, son 120 gün kesintisiz çalışmış olmak ve son 3 yılda en az 600 gün prim ödemiş olmak gerekir. Başvuruyu işten ayrıldıktan sonra 30 gün içinde yapmalısın. Tutarı yaklaşık görmek için hesaplama aracını kullanabilirsin. İşten çıkış kodunun yanlış girildiğini düşünüyorsan bir avukata danış.",
        ],
      },
    ],
  },
  {
    slug: "anlasmali-bosanma-nasil-yapilir",
    baslik: "Anlaşmalı Boşanma Nasıl Yapılır? Şartlar, Protokol ve Süreç",
    ozet: "Anlaşmalı boşanmanın şartları, protokolde neler yazılır, hangi mahkemeye başvurulur, duruşmada neler olur ve gerekli belgeler.",
    alan: "Aile Hukuku",
    alanSlug: "aile",
    bolumler: [
      {
        baslik: "Anlaşmalı boşanma nedir?",
        paragraflar: [
          "Anlaşmalı boşanma, eşlerin boşanma ve sonuçları üzerinde anlaşarak mahkemeye birlikte başvurduğu boşanma türüdür. Çekişmeli boşanmaya göre genellikle çok daha kısa sürer, çünkü kusur ve tazminat tartışması yapılmaz.",
        ],
      },
      {
        baslik: "Şartlar",
        paragraflar: ["Türk Medeni Kanunu'na göre anlaşmalı boşanma için şunlar gerekir (TMK m.166/3):"],
        liste: [
          "Evlilik en az 1 yıl sürmüş olmalı.",
          "Eşler birlikte başvurmalı ya da bir eş açtığı davayı diğerinin kabul etmesiyle anlaşmalı boşanmaya çevirmeli.",
          "Hâkim, eşleri bizzat dinlemeli. Eşlerin duruşmaya bizzat gelmesi gerekir; yalnızca avukatla temsil yeterli değildir.",
          "Eşlerin iradelerinin serbest olduğuna ve anlaşmanın uygun olduğuna hâkim kanaat getirmeli.",
          "Anlaşma, çocukların menfaatine uygun olmalı.",
        ],
      },
      {
        baslik: "Boşanma protokolünde neler yer alır?",
        paragraflar: ["Protokol, boşanmanın sonuçlarını yazılı olarak düzenleyen anlaşmadır. Genellikle şunları içerir:"],
        liste: [
          "Çocukların velayeti ve diğer ebeveynin çocukla kişisel ilişki (görüşme) düzeni.",
          "Çocuklar için iştirak nafakası.",
          "Eşlerden biri için yoksulluk nafakası verilip verilmeyeceği ve tutarı.",
          "Maddi ve manevi tazminat talepleri (varsa).",
          "Mal paylaşımı: ev, araç, eşyalar ve ortak borçlar.",
        ],
      },
      {
        baslik: "Hangi mahkemeye başvurulur?",
        paragraflar: [
          "Boşanma davaları Aile Mahkemesi'nde görülür. Yetkili mahkeme, eşlerden birinin yerleşim yeri mahkemesi ya da davadan önce son 6 aydan beri birlikte oturdukları yer mahkemesidir (TMK m.168).",
        ],
      },
      {
        baslik: "Adım adım süreç",
        liste: [
          "Protokolü hazırla. Her maddeyi ayrıntılı ve açık yaz; sonradan tartışma çıkmaması için önemli.",
          "Gerekli belgeleri topla: nüfus kayıt örneği, evlilik cüzdanı fotokopisi, kimlik fotokopisi, varsa vekâletname.",
          "Aile Mahkemesi'ne birlikte dava dilekçesi ver ve protokolü ekle.",
          "Duruşmaya bizzat katıl. Hâkim, eşlere boşanmak isteyip istemediklerini ve protokolün serbest iradeyle imzalandığını sorar.",
          "Hâkim ikna olursa boşanma kararı verir. Eşler kanun yoluna başvuru haklarından feragat ederse karar hemen kesinleşebilir.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Protokolü belirsiz yazmak (nafaka başlangıcı, çocukla görüşme günleri gibi konularda açık olmamak).",
          "Mal paylaşımını protokole yazmayıp 'sonra konuşuruz' demek. Sonradan ayrı dava gerekebilir.",
          "Eşlerden birinin duruşmada bulunmaması. Bu durumda anlaşmalı boşanma gerçekleşmez.",
          "Çocukların yararına aykırı hükümler yazmak. Hâkim böyle bir protokolü onaylamayabilir.",
        ],
      },
      {
        baslik: "Boşanma sonrası",
        paragraflar: [
          "Boşanan kadın, evlilik sırasında kullandığı soyadını boşanmadan sonra kullanmaya devam etmek isterse mahkemeden izin alabilir (TMK m.173). Aksi halde kız soyadına döner. Kesinleşmiş boşanma kararı nüfus müdürlüğüne işlenir. Nafaka, velayet ve mal paylaşımıyla ilgili hükümler protokoldeki gibi uygulanır.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Anlaşmalı boşanma için evliliğin en az 1 yıl sürmesi, eşlerin boşanma ve sonuçları üzerinde anlaşması ve hâkim önünde bizzat bulunmaları gerekir. İyi hazırlanmış bir protokol süreci hızlandırır. Protokolü imzalamadan önce, çocuk ve mal paylaşımı gibi önemli maddeleri bir avukata gözden geçirtmek sonradan çıkabilecek sorunları azaltır.",
        ],
      },
    ],
  },
  {
    slug: "cekismeli-bosanma-sureci-nasil-isler",
    baslik: "Çekişmeli Boşanma Süreci Nasıl İşler?",
    ozet: "Çekişmeli boşanma sebepleri, dava aşamaları, tedbir nafakası, kusur, tazminat, velayet ve mal rejimi. Şiddet halinde neler yapılır?",
    alan: "Aile Hukuku",
    alanSlug: "aile",
    bolumler: [
      {
        baslik: "Çekişmeli boşanma nedir?",
        paragraflar: [
          "Eşler boşanma konusunda ya da boşanmanın sonuçlarında (velayet, nafaka, tazminat, mal paylaşımı) anlaşamıyorsa, dava çekişmeli olarak görülür. Bu dava Aile Mahkemesi'nde açılır ve anlaşmalı boşanmaya göre genellikle çok daha uzun sürer.",
        ],
      },
      {
        baslik: "Boşanma sebepleri",
        paragraflar: ["Türk Medeni Kanunu'nda belirli boşanma sebepleri sayılmıştır:"],
        liste: [
          "Zina (TMK m.161).",
          "Hayata kast ve pek kötü ya da onur kırıcı davranış (m.162).",
          "Suç işleme ve haysiyetsiz hayat sürme (m.163).",
          "Terk (m.164).",
          "Akıl hastalığı (m.165).",
          "Evlilik birliğinin temelinden sarsılması: ortak hayatın sürdürülmesi beklenemeyecek derecede geçimsizlik (m.166/1-2). En sık kullanılan sebep budur.",
        ],
      },
      {
        baslik: "Adım adım dava süreci",
        liste: [
          "Dava dilekçesi hazırlanır ve Aile Mahkemesi'ne verilir. Dilekçede boşanma sebepleri ve talepler (nafaka, tazminat, velayet) yazılır.",
          "Dilekçe karşı tarafa tebliğ edilir. Karşı taraf 2 hafta içinde cevap dilekçesi verir (HMK m.127).",
          "Ön inceleme duruşması yapılır. Hâkim, tarafların iddialarını ve delilleri belirler.",
          "Tahkikat aşamasında tanıklar dinlenir, belgeler incelenir. Çocuk varsa uzman görüşü alınabilir.",
          "Mahkeme karar verir: boşanma, velayet, nafaka ve tazminat hükümleri belirlenir.",
          "Karar tebliğ edildikten sonra 2 hafta içinde istinaf yoluna başvurulabilir (HMK m.345).",
        ],
      },
      {
        baslik: "Dava sürerken geçim ve çocuk için tedbir",
        paragraflar: [
          "Dava devam ederken hâkim, eşlerin ve çocukların geçimi için geçici olarak tedbir nafakası takdir edebilir (TMK m.169). Çocukların kimde kalacağı gibi konularda da geçici düzenleme yapılabilir. Bu nafaka, dava sonuçlanana kadar devam eder.",
        ],
      },
      {
        baslik: "Kusur, tazminat ve nafaka",
        paragraflar: [
          "Boşanmaya sebep olan olaylarda kimin ne kadar kusurlu olduğu mahkemece belirlenir. Kusur, tazminat ve nafakayı etkiler. Boşanma yüzünden menfaatleri zarar gören ve kusuru ağır olmayan eş, maddi tazminat isteyebilir; kişilik hakları saldırıya uğrayan eş manevi tazminat isteyebilir (TMK m.174). Boşanma yüzünden yoksulluğa düşecek olan ve daha ağır kusurlu olmayan eş yoksulluk nafakası isteyebilir (m.175).",
        ],
      },
      {
        baslik: "Velayet ve mal paylaşımı",
        paragraflar: [
          "Velayet, çocuğun üstün yararı gözetilerek belirlenir. Velayeti almayan eş, çocuğun bakım ve eğitim giderlerine iştirak nafakası ile katılır (TMK m.182). Kişisel ilişki (görüşme) düzeni de hâkim tarafından belirlenir.",
          "Mal paylaşımı genellikle boşanma davasında değil, ayrı bir mal rejiminin tasfiyesi davasında görülür. Eşler arasında ayrı bir mal rejimi sözleşmesi yoksa yasal mal rejimi olan edinilmiş mallara katılma rejimi uygulanır (TMK m.202). Evlilik süresince edinilen mallar, belirli kurallara göre paylaşılır.",
        ],
      },
      {
        baslik: "Şiddet varsa",
        paragraflar: [
          "Aile içi şiddet yaşıyorsan ya da tehdit altındaysan beklemeden güvenli bir yere git ve 112 acil hattını ara. 6284 sayılı Kanun kapsamında koruma ve uzaklaştırma kararları, mahkeme ya da kolluk kuvvetleri tarafından hızla alınabilir. ALO 183 Sosyal Destek Hattı'ndan bilgi ve yönlendirme alabilirsin. Boşanma davası, şiddetin kayda geçmesi ve delil toplanması bakımından önemlidir.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Delilleri (mesaj, rapor, fotoğraf, tanık) toplamadan dava açmak.",
          "Dava sürerken tedbir nafakasını ve çocuk düzenini talep etmemek.",
          "Kanuni sürelere (cevap, istinaf) uymamak.",
          "Mal paylaşımının ayrı bir dava olduğunu bilmemek.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Çekişmeli boşanma, kanundaki sebeplere dayanılarak Aile Mahkemesi'nde açılan, aylar hatta yıllar sürebilen bir dava sürecidir. Sürelere dikkat edilmesi, delillerin düzenli toplanması ve tedbir taleplerinin zamanında yapılması önemlidir. Durumuna özel strateji için bir avukatla görüşmeni öneririm.",
        ],
      },
    ],
  },
  {
    slug: "nafaka-turleri-ve-nafaka-davasi",
    baslik: "Nafaka Türleri ve Nafaka Davası",
    ozet: "Tedbir, iştirak, yoksulluk ve yardım nafakası arasındaki farklar. Nafaka davası nasıl açılır, nasıl artırılır ya da kaldırılır, ödenmezse ne olur?",
    alan: "Aile Hukuku",
    alanSlug: "aile",
    bolumler: [
      {
        baslik: "Nafaka nedir?",
        paragraflar: [
          "Nafaka, kanundan doğan bir bakım borcudur. Belirli kişilerin geçimini sağlamak için ödenen düzenli paradır. Türk Medeni Kanunu'nda farklı durumlar için farklı nafaka türleri düzenlenmiştir.",
        ],
      },
      {
        baslik: "Nafaka türleri",
        liste: [
          "Tedbir nafakası: Boşanma ya da ayrılık davası sürerken, eşlerin ve çocukların geçimi için hâkimin geçici olarak takdir ettiği nafakadır (TMK m.169).",
          "İştirak nafakası: Velayet kendisine verilmeyen eşin, ortak çocuğun bakım ve eğitim giderlerine katılmak için ödediği nafakadır (TMK m.182).",
          "Yoksulluk nafakası: Boşanma yüzünden yoksulluğa düşecek olan ve boşanmaya sebep olan olaylarda daha ağır kusurlu olmayan eşin, diğer eşten isteyebildiği nafakadır (TMK m.175).",
          "Yardım nafakası: Alt soy, üst soy ve kardeşler arasında, yoksulluğa düşenin diğerinden isteyebildiği nafakadır (TMK m.364).",
        ],
      },
      {
        baslik: "Nafaka nasıl istenir?",
        paragraflar: [
          "Boşanma davası açıyorsan tedbir, iştirak ve yoksulluk nafakasını dava dilekçesinde talep edersin. Boşanma kararında nafakaya hükmedilir. Nafaka talebi, tarafların gelir ve giderleri, çocuğun ihtiyaçları ve tarafların kusur durumu gibi unsurlara göre değerlendirilir. Tutar için sabit bir oran yoktur; hâkim somut olaya göre takdir eder.",
          "Dava sırasında gelir durumunu ve giderlerini gösteren belgeleri (maaş bordrosu, kira sözleşmesi, okul ve sağlık giderleri) mahkemeye sunmak önemlidir.",
        ],
      },
      {
        baslik: "Nafaka artırılabilir, azaltılabilir ya da kaldırılabilir mi?",
        paragraflar: [
          "Nafaka alan ya da veren taraf, ekonomik durumunda önemli değişiklik olduğunda, nafakanın artırılması, azaltılması ya da kaldırılması için dava açabilir (TMK m.176). Örneğin ödeyenin geliri ciddi ölçüde düşmüşse azaltma, çocuğun gideri artmışsa artırma talep edilebilir.",
          "Yoksulluk nafakası şu hallerde sona erer: nafaka alacaklısının yeniden evlenmesi, evlenmeden fiilen birlikte yaşaması ya da haysiyetsiz hayat sürmesi (TMK m.176). Alacaklının ya da borçlunun ölümü de nafaka yükümlülüğünü etkiler.",
        ],
      },
      {
        baslik: "Nafaka ödenmezse ne olur?",
        paragraflar: [
          "Nafaka alacağını tahsil etmek için ilamlı icra takibi başlatabilirsin; mahkeme kararı icra dairesine verilir. Nafakayı ödemeyen borçlu hakkında, alacaklının şikâyeti üzerine 3 aya kadar tazyik hapsi uygulanabilir (İİK m.344). Ayrıca borçlunun maaşı, hesapları ve malları üzerinde haciz uygulanabilir.",
        ],
      },
      {
        baslik: "Hazırlaman gereken belgeler",
        liste: [
          "Boşanma kararı ya da nafaka ilamı (varsa).",
          "Gelir ve gider belgeleri: bordro, SGK dökümü, banka kayıtları.",
          "Çocukla ilgili giderler: okul, sağlık, kira, ulaşım.",
          "Ödenmeyen nafaka dönemlerini gösteren kayıtlar.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Gelir durumunu belgesiz anlatmak. Hâkim belgeye bakar.",
          "Nafaka kararı varken, ödemeyi anlaşarak değiştirip yazıya dökmemek.",
          "Evlenmeden birlikte yaşamanın yoksulluk nafakasının kalkmasına yol açabileceğini bilmemek.",
          "Nafaka alacağında zamanaşımı ve hak düşürücü sürelere dikkat etmemek.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Nafaka; tedbir, iştirak, yoksulluk ve yardım nafakası olarak farklı sebeplerle ödenir. Tutar, tarafların gelir ve ihtiyaçlarına göre belirlenir ve durum değişirse artırılabilir ya da kaldırılabilir. Ödenmeyen nafaka için icra takibi ve tazyik hapsi yoluna gidilebilir. Mevzuat değişebildiği için, nafaka konusunda karar vermeden önce bir avukatla görüşmek yerinde olur.",
        ],
      },
    ],
  },
  {
    slug: "odeme-emri-geldi-ne-yapmali",
    baslik: "Ödeme Emri Geldi, Ne Yapmalıyım?",
    ozet: "İcradan ödeme emri tebliği alınca neler yapılır? 7 günlük itiraz süresi, borcu ödeme, itiraz etme, kambiyo senedi ve kira takipleri.",
    alan: "İcra Hukuku",
    alanSlug: "icra",
    bolumler: [
      {
        baslik: "Önce sakin ol, tarihe bak",
        paragraflar: [
          "Ödeme emri, bir alacaklının hakkında icra takibi başlattığını bildiren resmî yazıdır. Tebligat PTT ile adrese gelebilir ya da e-tebligat adresine düşebilir. Ödeme emrini aldığında yapman gereken ilk şey, tebliğ tarihini not etmektir. Süreler tebliğ ile başlar.",
          "Hangi tür takip olduğunu anlamak için ödeme emrinin başlığına bak. İlamsız takip, kambiyo senedine (çek, bono, poliçe) dayalı takip ve kira takibi farklı sürelere ve usullere tabidir.",
        ],
      },
      {
        baslik: "İlamsız takipte: 7 gün",
        paragraflar: [
          "Mahkeme kararına dayanmayan takiplerde (genel haciz yoluyla ilamsız takip), borçlu ödeme emrinin tebliğinden itibaren 7 gün içinde borcu ödemelidir ya da takibe itiraz etmelidir (İİK m.58, m.60 ve m.62). İtiraz için gerekçe göstermek zorunlu değildir. İtiraz edilirse takip durur (İİK m.66).",
          "Hiçbir şey yapmazsan takip kesinleşir. Alacaklı, haciz işlemlerini başlatabilir. Bu yüzden 7 günlük süreyi kaçırmamak çok önemlidir.",
        ],
      },
      {
        baslik: "Adım adım: ne yapmalıyım?",
        liste: [
          "Tebliğ tarihini ve ödeme emrinin tüm sayfalarını kaydet. Alacaklının kim olduğunu, alacağın neye dayandığını ve tutarını oku.",
          "Borcun var mı, tutarı doğru mu, zamanaşımına uğramış mı, daha önce ödendi mi diye kontrol et.",
          "Borç doğruysa ve ödeyeceksen, ödemeyi icra dairesine ya da alacaklıya yap ve makbuz al. Ödemeyi belgelendir.",
          "Borç yoksa, eksikse ya da hatalıysa 7 gün içinde itiraz et. İtirazı icra dairesine yazılı ya da sözlü olarak yapabilirsin.",
          "Tebligatın usule uygun yapılıp yapılmadığını kontrol et. Hatalı tebligat varsa sürenin başlangıcı değişebilir; bu durumda bir avukata danış.",
        ],
      },
      {
        baslik: "İtiraz edersen ne olur?",
        paragraflar: [
          "İtiraz edildiğinde takip durur. Alacaklı, itirazın kaldırılması ya da iptali için harekete geçebilir. Borç imzalı bir belgeye dayanıyorsa itirazın kaldırılmasını icra mahkemesinden isteyebilir (İİK m.68). Aksi halde genel mahkemede itirazın iptali davası açabilir (İİK m.67). Alacaklı itirazın iptali davasını kazanırsa, borçlu aleyhine icra inkâr tazminatına hükmedilebilir. Bu yüzden haksız yere itiraz etmek, ek bir mali yük getirebilir.",
        ],
      },
      {
        baslik: "Çek, bono ve senet takibi (kambiyo senetleri)",
        paragraflar: [
          "Kambiyo senetlerine mahsus takipte süreler farklıdır. Ödeme emrinde genellikle ödeme için 10 gün süre verilir; imzaya itiraz ve borca itiraz için kısa süreler (5 gün) söz konusudur (İİK m.168-169). Bu takiplerde itiraz usulü ve sonuçları daha sıkıdır. Böyle bir ödeme emri aldıysan beklemeden bir avukata danışmanı öneririm.",
        ],
      },
      {
        baslik: "Kira alacağı ve tahliye takibi",
        paragraflar: [
          "Kira borcuna dayalı icra takibinde de ödeme emrine itiraz süresi 7 gündür. İtiraz edilirse takip durur. Takip hem kira alacağını hem de tahliyeyi kapsıyorsa, ödeme emrinde yazan ödeme süresine uymamak tahliye talebine yol açabilir. Kira takibi aldıysan ödeme emrindeki süreleri dikkatle oku.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Ödeme emrini görmezden gelmek ya da açmamak. Tebligat yapılmış sayılır.",
          "Süreyi yanlış hesaplamak. Süre, tebliğ tarihinden başlar.",
          "Borcun bir kısmını ödeyip 'itiraz ettim' sanmak. Kısmi ödeme itiraz yerine geçmez.",
          "Çek ya da bono takibini genel takip gibi düşünmek.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Ödeme emri aldığında tebliğ tarihini not et, borcu kontrol et ve 7 gün içinde ya öde ya da itiraz et. Çek ve bono takiplerinde süreler farklıdır. İtirazın sonuçlarını bilmek ve süreyi kaçırmamak için bir avukatla hızlıca görüşmek en güvenli yoldur.",
        ],
      },
    ],
  },
  {
    slug: "maas-haczi-ne-kadari-kesilebilir",
    baslik: "Maaş Haczi: Ne Kadarı Kesilebilir?",
    ozet: "Maaşa haciz konulduğunda ne kadarı kesilir? Haczedilemeyen kısım, haciz yazısı, şikâyet yolları, nafaka borcu ve yapılması gerekenler.",
    alan: "İcra Hukuku",
    alanSlug: "icra",
    bolumler: [
      {
        baslik: "Maaş haczi nedir?",
        paragraflar: [
          "Borcunu ödemeyen kişinin maaşının bir kısmına icra dairesi aracılığıyla el konulmasına maaş haczi denir. İcra dairesi, işverene bir yazı (maaş haciz müzekkeresi) gönderir. İşveren de borçlunun maaşından belirli bir kısmı keserek icra dosyasına yatırır. Borçlunun bu konuda işlem yapması gerekmez; işveren kesinti yapmak zorundadır.",
        ],
      },
      {
        baslik: "Maaşın ne kadarı haczedilebilir?",
        paragraflar: [
          "Maaş ve ücretlerin tamamı haczedilemez. Borçlunun ve ailesinin geçimi için gerekli kısım korunur (İİK m.83 ve ilgili hükümler). Uygulamada genel borçlar için maaşın dörtte biri (%25) haczedilebilir. Hangi kalemlerin (net maaş, ikramiye, yol ve yemek yardımı gibi) hesaba katıldığı, ayrıca borcun türüne göre değişebilir.",
          "Asgari ücret düzeyindeki gelirlerin korunması gibi özel kurallar da söz konusu olabilir. Kesin oranın ve tutarın senin durumunda nasıl uygulandığını bilmek için icra dosyasına bakmak ve bir avukata danışmak yararlı olur.",
        ],
      },
      {
        baslik: "Nafaka borcunda durum farklı mı?",
        paragraflar: [
          "Nafaka alacakları için uygulanan haciz kuralları genel borçlardan farklıdır. Nafaka borcu bulunan kişinin maaşından daha büyük bir kısım kesilebilir ve nafaka borcunu ödemeyen kişi hakkında tazyik hapsi de uygulanabilir (İİK m.344). Nafaka, çocuğun ve eşin geçimine yönelik olduğu için kanun alacaklıyı daha güçlü korur.",
        ],
      },
      {
        baslik: "Maaşına haciz geldiyse: adım adım",
        liste: [
          "İşverenden ya da icra dairesinden haciz yazısını iste ve hangi icra dosyası için, ne kadar kesileceğini öğren.",
          "UYAP üzerinden (e-Devlet) ya da icra dairesinden dosyayı sorgula. Alacaklının kim olduğunu ve borcun tutarını kontrol et.",
          "Borç doğruysa, icra dairesiyle ya da alacaklıyla anlaşarak ödeme planı yap. Alacaklıyla yaptığın anlaşmayı yazılı belgele.",
          "Ödeme emrine süresinde itiraz etmediysen, borcun kendisine itiraz yolları sınırlıdır. Haciz yöntemine ya da usule aykırılık varsa şikâyet yoluna gidebilirsin.",
          "Haczedilemez bir kısım haczedildiyse, icra mahkemesine şikâyet başvurusu yapabilirsin. Şikâyet süresi kısadır (öğrenme tarihinden itibaren 7 gün; İİK m.16), bu yüzden beklememek gerekir.",
        ],
      },
      {
        baslik: "Haciz kalkar mı?",
        paragraflar: [
          "Borç tamamen ödendiğinde, alacaklı takipten vazgeçtiğinde ya da mahkeme haczin kaldırılmasına karar verdiğinde haciz kalkar. Borç ödendiğinde mutlaka icra dairesinden haczin kaldırıldığına dair yazı almalı ve işverene teslim etmelisin; aksi halde işveren kesintiyi sürdürebilir.",
        ],
      },
      {
        baslik: "Banka hesabındaki maaş",
        paragraflar: [
          "Maaş doğrudan hesaba yatıyorsa, banka hesabına konulan haciz ile maaş haczi birbirinden farklı kurallara bağlıdır. Hesaptaki maaşın ne kadarının korunduğu ve hangi koşullarda haczedilebileceği konusunda ayrıca bir avukata danışmak faydalı olur. Hesap hacizlerinde şikâyet ve itiraz süreleri de kısadır.",
        ],
      },
      {
        baslik: "Sık yapılan hatalar",
        liste: [
          "Haciz yazısını görmezden gelip kesintiyi sorgulamamak.",
          "Ödeme yaptığını belgelendirmemek ve haczin kaldırılma yazısını almamak.",
          "Borcu ödemek yerine hesabı ya da maaşı gizlemeye çalışmak. Bu, ayrı hukuki sorumluluk doğurur.",
          "Süreleri (itiraz, şikâyet) kaçırmak.",
        ],
      },
      {
        baslik: "Özet",
        paragraflar: [
          "Maaş haczinde maaşın tamamı değil, belirli bir kısmı kesilir; genel borçlarda maaşın dörtte biri haczedilebilir. Nafaka gibi borçlarda kurallar farklıdır. Haciz geldiğinde dosyayı sorgula, borcu doğrula, anlaşma ya da şikâyet yolunu süreler kaçmadan değerlendir. Durumuna özel hesaplama için bir avukata danışmak iyi olur.",
        ],
      },
    ],
  },
];
