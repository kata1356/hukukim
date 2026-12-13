// Taslak rehber yazılarına eklenen ek bölümler (slug -> bölümler). Her bölüm özet bölümünden önce eklenir.

const HAZIRLIK = (konu, liste) => ({
  baslik: "Avukatla görüşmeden önce hazırlan",
  paragraflar: [
    `${konu} Kısa bir görüşmeden en çok verimi almak için konuyu tarih sırasıyla özetleyen birkaç cümle yaz ve belgeleri düzenli getir. Böylece hangi sürelerin işlediği ve hangi adımın uygun olduğu hızlıca değerlendirilebilir.`,
  ],
  liste,
});

export const EK_BOLUMLER = {
  "kira-artis-orani-nasil-hesaplanir": [
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Ev sahibi sana yeni kira dönemi için artış bildirdiyse, yenileme tarihine yaklaşırken harekete geçmek gerekir. Kira bedelinin tespiti davası ve arabuluculuk gibi yolların sürelerine bağlı olabileceği için, anlaşmazlık çıkar çıkmaz bir avukata danışmak faydalıdır. Ayrıca ev sahibiyle yazışırken sakin ve yazılı iletişim kurmak, ileride ispat bakımından işini kolaylaştırır. Kirayı ödemeyi bırakmak yerine, itirazını yazılı yapıp ödemeye devam etmek tahliye riskini azaltır. Hesapladığın yasal üst sınırı ve dayandığın TÜİK oranını da yazışmaya eklersen talebin daha somut olur."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Artış oranını ev sahibi mi, ben mi hesaplamalıyım? İkisi de hesaplayabilir; önemli olan doğru oranı ve doğru yenileme ayını kullanmaktır. Anlaşmazlık çıkarsa, kendi hesabını yazılı olarak ev sahibine göndermek ileride delil olarak işe yarar.",
        "Kira bedeli yabancı para cinsinden yazıldıysa ne olur? Türkiye'de yerleşik kişiler arasındaki sözleşmelerde kira bedelinin yabancı para olarak belirlenmesine ilişkin kısıtlamalar vardır (32 sayılı Karar). Sözleşmende dövizle kira yazıyorsa, durumunu bir avukata göstermen yerinde olur.",
        "Yeni bir kira sözleşmesi yapıyorsam sınır geçerli mi? TÜFE sınırı, mevcut sözleşmenin uzaması ya da yenilenmesi için geçerlidir. Yeni bir sözleşme yaparken kira bedeli taraflarca serbestçe belirlenir.",
        "Ev sahibi artışı bildirmedi, sonradan fark isteyebilir mi? Artışın nasıl ve ne zaman istenebileceği somut olaya bağlıdır. Ödemelerini düzenli yapıyor ve kira artışı konusunda yazılı bir anlaşma yoksa, geriye dönük fark talebi tartışmalı olabilir. Bunu bir avukata danışmak iyi olur.",
      ],
    },
    HAZIRLIK("Kira artışı uyuşmazlığında şunları hazır tut:", [
      "Kira sözleşmesi ve varsa sonraki protokoller.",
      "Son bir yılın kira ödeme dekontları.",
      "Ev sahibinin artış talebini gösteren mesaj ya da yazı.",
      "Hesapladığın yasal üst sınırın dökümü.",
    ]),
  ],
  "isten-cikarildim-ne-yapmaliyim-haklarim": [
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "İşveren 'şirket küçülüyor' diyerek çıkardı, tazminat alabilir miyim? İşverenin işletmesel gerekçelerle (ekonomik zorluk gibi) yaptığı fesihlerde de ihbar süresine uyulması ve kıdem tazminatının ödenmesi gerekir. Fesih gerekçesinin gerçekten geçerli olup olmadığı, işe iade davasında incelenir.",
        "Deneme süresinde çıkarıldım, haklarım var mı? Deneme süresi içinde taraflar sözleşmeyi bildirim süresine uymadan feshedebilir. Ancak deneme süresinin gerçekten yazılı olarak kararlaştırılıp kararlaştırılmadığı önemlidir. Sözleşmeni kontrol et.",
        "Belirli süreli sözleşmem vardı ve süresi dolmadan çıkarıldım, ne olur? Belirli süreli sözleşmeler haklı neden olmadan süresinden önce feshedilirse, işçi kalan süre için tazminat isteyebilir. Sözleşme türünü ve fesih gerekçesini bir avukatla gözden geçirmek iyi olur.",
        "Hamileyken ya da doğumdan sonra çıkarıldım, ne yapmalıyım? Kanun, gebe ve doğum sonrası işçiler için özel koruma getirir. Bu durumda süreler kısa olduğu için beklemeden bir avukata başvurman gerekir.",
      ],
    },
    {
      baslik: "Dikkat etmen gereken süreler",
      paragraflar: [
        "İşten çıkarıldıktan sonra en önemli süre, işe iade için fesih bildiriminden itibaren 1 aylık arabuluculuk başvuru süresidir. Bu süre kaçırılırsa işe iade hakkı kaybedilebilir. Tazminat ve alacaklar için de zamanaşımı süreleri işler. Bu yüzden 'biraz bekleyeyim' diyerek zaman kaybetmemek gerekir.",
        "Süreleri kaçırmamanın en kolay yolu, fesih tarihini ve hangi sürelerin ne zaman biteceğini bir takvime yazmaktır. Tarihleri avukatla birlikte doğrulamak, hata payını azaltır.",
      ],
    },
    HAZIRLIK("İşten çıkarılma durumunda şunları hazır tut:", [
      "Fesih bildirimi ve tebliğ tarihi.",
      "İş sözleşmesi, bordrolar ve SGK dökümü.",
      "İşten çıkarılmanın sebebine dair yazışmalar.",
    ]),
  ],
  "kidem-tazminati-nasil-hesaplanir": [
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["İşten ayrıldığın tarihten sonra tazminatını talep etmek için beklememek önemlidir. Zamanaşımı süresi işlediği gibi, işverenin durumu ve belgelerin kaybolma riski de zamanla artar. İşveren tazminatı ödemeyeceğini söylüyorsa ya da düşük bir tutar öneriyorsa, imza atmadan önce hesaplamanı yap ve bir avukata göster. İbraname imzalamak, sonradan alacak istemeni zorlaştırabilir. Arabuluculuk sürecine girmeden önce belgelerini ve hesabını hazırlamak, daha güçlü bir pozisyonla görüşme yapmanı sağlar."],
    },
    {
      baslik: "Örnek hesaplama",
      paragraflar: [
        "Bu bir örnektir, güncel tavan ve ücret rakamlarını yansıtmaz. Giydirilmiş brüt ücreti 30.000 TL olan ve 5 yıl 6 ay çalışan bir işçiyi düşün. Ücret tavanın altındaysa kıdem tazminatı brüt 30.000 × 5,5 = 165.000 TL olur. Bu tutardan binde 7,59 oranında damga vergisi (yaklaşık 1.252 TL) düşülür; net tutar yaklaşık 163.748 TL olur.",
        "Ücret tavandan yüksekse, hesapta ücret yerine tavan tutarı kullanılır. Kendi tarihlerinle ve güncel tavanla hesaplamak için hesaplama aracımızı kullanabilirsin.",
      ],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Kıdem tazminatı için işyeri değişikliği sayılır mı? Aynı işverenin farklı işyerlerinde geçen süreler birleştirilir. Farklı bir işverene geçildiyse, devir gibi özel durumlar dışında süreler birleşmez.",
        "Tazminat ne zaman ödenmeli? İşten ayrılma sonrasında tazminatın ödenmesi gerekir. Ödenmezse faiz işletilir ve alacak için arabuluculuk ve dava yoluna gidilebilir.",
        "İşverenle anlaşıp daha düşük bir tutar alabilir miyim? Taraflar anlaşabilir; ancak bu anlaşmayı imzalamadan önce, hakkın olan tutarı hesaplamak ve ibranamenin sonuçlarını bilmek önemlidir.",
      ],
    },
    HAZIRLIK("Tazminat hesaplaması ve talebi için şunları hazır tut:", [
      "SGK hizmet dökümü ve işe giriş-çıkış tarihleri.",
      "Son bordrolar ve yan ödemeleri gösteren belgeler.",
      "Fesih bildirimi ya da istifa belgesi.",
    ]),
  ],
  "maas-odenmiyor-ne-yapabilirim": [
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Maaş ödenmemesi birkaç aya yayıldıysa, işverenden gelen 'yakında ödeyeceğiz' sözlerine güvenerek beklemek hak kaybına yol açabilir. Haklı fesih, çalışmaktan kaçınma ve zamanaşımı gibi konularda süreler söz konusu olabileceği için, ilk ödeme gecikmesinden itibaren kayıtlarını tutmaya başla. Maaşın yanı sıra sigorta primlerinin de yatırılıp yatırılmadığını düzenli olarak kontrol et. Durum uzuyorsa bir avukatla görüşerek hangi yolun senin için en az risk taşıdığını belirlemek iyi olur."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "İşveren 'bu ay ödeyemiyorum, sabret' diyor, beklemek zorunda mıyım? İşverenin ödeme güçlüğü, ücret borcunu ortadan kaldırmaz. Beklemek istersen, yazılı bir ödeme takvimi ve işverenin bunu kabul ettiğini gösteren bir belge almak iyi olur.",
        "Sigortam yatırılmıyor, ne yapmalıyım? SGK dökümünü e-Devlet'ten kontrol et. Eksik ya da hiç yatmayan primler varsa, durumun hem ücret hem sigorta hakkı bakımından bir avukata gösterilmesi gerekir. Sigortasız çalıştırılma, işçi için haklı fesih sebebi olabilir.",
        "Yıl sonu ikramiyesi ve fazla mesai ödenmedi, onları da isteyebilir miyim? Sözleşmede ya da uygulamada hak kazandığın ödemeleri de alacak davasında talep edebilirsin. Bunun için belgeler ve tanık önemlidir.",
        "İşverene tek tek mesaj atıyorum, bu yeterli mi? Mesajlar delil olabilir; ancak ihtar için noter yolu, tarih ve içerik bakımından daha güçlüdür.",
      ],
    },
    {
      baslik: "Dikkat etmen gereken süreler",
      paragraflar: [
        "Ücret alacaklarında zamanaşımı vardır. Bu yüzden beklemeden harekete geçmek önemlidir. Haklı fesih hakkını kullanmak istiyorsan, sürenin ne zaman başladığını ve ne zaman biteceğini bir avukatla netleştirmen gerekir. Çalışmaktan kaçınma hakkını kullanmadan önce de yazılı bildirim yapılmalıdır.",
      ],
    },
    HAZIRLIK("Maaş alacağı için şunları hazır tut:", [
      "Ödenmeyen aylara dair bordro ve banka dökümü.",
      "İşverenle yazışmalar ve ödeme vaatleri.",
      "İş sözleşmesi ve SGK dökümü.",
    ]),
  ],
  "issizlik-maasi-kimler-alabilir": [
    {
      baslik: "Kısa kontrol listesi",
      paragraflar: ["Başvurmadan önce şunları sırayla kontrol et: işten ayrılış şeklin kendi isteğin dışında mı, son 120 gün kesintisiz çalıştın mı, son 3 yılda en az 600 gün prim yattı mı ve işten çıkış tarihinden itibaren 30 günün içinde misin? Dört cevabın da olumluysa İŞKUR başvurusunu beklemeden yap. Cevaplardan biri belirsizse, SGK hizmet dökümünü indirip prim günlerini saydıktan sonra karar ver ve gerekirse bir avukata danış."],
    },
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["İşten ayrıldıktan sonraki başvuru süresi kısadır. İşten çıkarıldıysan beklemeden İŞKUR'a başvur; hakkının olup olmadığını sonradan araştırmak süre kaçırmana yol açabilir. İşten çıkış kodunun yanlış girilmiş olabileceğini düşünüyorsan, başvuru süresi dolmadan işverene yazılı başvuru yap ve durumu belgele. İşsizlik ödeneği ile kıdem tazminatı ayrı haklardır; birini beklerken diğerinin süresini kaçırma. Her iki hak için de belgelerini toplayıp durumunu bir avukata danışabilirsin."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Ödenek alırken çalışabilir miyim? Ödenek aldığın sürede çalışmaya başlarsan bunu İŞKUR'a bildirmen gerekir. Bildirmezsen haksız yere alınan tutarlar geri istenebilir.",
        "Başvuru süresini kaçırırsam ne olur? Başvuru süresi kısadır. Süreyi kaçırdıysan hakkını yine de araştırmak için İŞKUR'a danışabilirsin; ancak süre koşulu aranan bir şarttır, bu yüzden en kısa sürede başvuru yapmak gerekir.",
        "İşten çıkış kodu yanlışsa nasıl düzeltilir? İşten çıkış kodu işveren tarafından SGK'ya bildirilir. Kod yanlışsa, işverene yazılı başvuru yapıp düzeltilmesini istemek ve gerekirse hukuki yolu denemek gerekir.",
        "İşsizlik ödeneği kıdem tazminatından kesilir mi? Hayır. İşsizlik ödeneği işsizlik sigortası fonundan yapılır; kıdem tazminatı ayrı bir haktır. İkisi birbirinin yerine geçmez.",
      ],
    },
    {
      baslik: "Tutarı nasıl görürsün?",
      paragraflar: [
        "Ödenek tutarı, son 4 aylık kazancına ve güncel brüt asgari ücrete göre belirlenir. Tahmini tutarını görmek için işsizlik maaşı hesaplama aracımızı kullanabilirsin. Araç bilgilendirme amaçlıdır; kesin tutarı İŞKUR belirler.",
      ],
    },
    HAZIRLIK("İşsizlik ödeneği başvurusu için şunları hazır tut:", [
      "İşten çıkış tarihini gösteren belge.",
      "SGK hizmet dökümü (prim gün sayısı).",
      "İşten çıkış kodunu gösteren kayıt.",
    ]),
  ],
  "anlasmali-bosanma-nasil-yapilir": [
    {
      baslik: "Kısa kontrol listesi",
      paragraflar: ["Anlaşmalı boşanmaya karar vermeden önce şunları netleştir: evliliğin en az bir yıl sürdü mü, eşinle velayet, nafaka, tazminat ve mal paylaşımında gerçekten anlaştınız mı, iki taraf da duruşmaya bizzat gelebilecek mi ve protokol yazılı hale getirildi mi? Bunlardan biri eksikse, süreç uzayabilir ya da çekişmeli davaya dönüşebilir. Eksiklikleri baştan görmek için taslağı bir avukata göstermen iyi olur."],
    },
    {
      baslik: "Protokolü hazırlarken dikkat edilecekler",
      paragraflar: ["Protokol, boşanmadan sonraki hayatın düzenini belirlediği için her maddenin açık olması gerekir. Nafakanın tutarı, ne zaman ve hangi hesaba ödeneceği, çocukla görüşme gün ve saatleri, tatil düzenlemeleri ve mal paylaşımının nasıl yapılacağı net yazılmalıdır. Belirsiz yazılan maddeler, sonradan yeni bir davaya yol açabilir. Taraflardan biri baskı altında imza atıyorsa, hâkim bunu duruşmada fark edebilir ve protokolü onaylamayabilir. Bu yüzden protokolü imzalamadan önce her iki tarafın da özgürce karar verdiğinden emin olmak gerekir."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Eşim duruşmaya gelmezse ne olur? Anlaşmalı boşanma için eşlerin ikisinin de hâkim önünde bulunması gerekir. Eşlerden biri gelmezse anlaşmalı boşanma kararı verilemez; dava çekişmeli olarak devam edebilir.",
        "Çocuk varsa anlaşmalı boşanma yapılabilir mi? Evet. Ancak protokoldeki velayet, kişisel ilişki ve nafaka düzenlemelerinin çocuğun yararına uygun olması gerekir. Hâkim bunu denetler.",
        "Anlaşmalı boşanma ne kadar sürer? Süre mahkemenin iş yüküne göre değişir. Genellikle çekişmeli davalardan çok daha kısadır. Kesin süre vermek mümkün değildir.",
        "Avukat tutmak zorunlu mu? Zorunlu değildir; ancak protokolün eksiksiz ve dengeli hazırlanması sonraki uyuşmazlıkları azaltır. Eşlerin duruşmada bizzat bulunması şarttır, avukat bunun yerine geçmez.",
        "Protokolde yazmayan bir konu sonradan dava edilebilir mi? Mal paylaşımı gibi konular protokolde düzenlenmediyse ayrı bir davayla gündeme gelebilir. Bu yüzden protokolü eksiksiz hazırlamak önemlidir.",
      ],
    },
    HAZIRLIK("Anlaşmalı boşanma için şunları hazır tut:", [
      "Kimlik, nüfus kayıt örneği ve evlilik cüzdanı.",
      "Çocukların kimlik bilgileri.",
      "Mal varlığı listesi (ev, araç, banka hesapları, borçlar).",
      "Taraflar arasında konuşulmuş protokol taslağı.",
    ]),
  ],
  "cekismeli-bosanma-sureci-nasil-isler": [
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Bazı durumlar beklemeye gelmez: şiddet, çocuğun güvenliği, mal kaçırma şüphesi ya da geçim sıkıntısı varsa, dava açmadan önce de tedbir yolları değerlendirilebilir. Dava açılmadan önce, ortak evin ve hesapların durumunu, çocukların okul ve sağlık kayıtlarını ve gelir belgelerini toplamak iyi bir hazırlıktır. Eşinin karşı dava açma ihtimalini de göz önünde bulundurmak gerekir. Bu yüzden karar vermeden önce bir avukatla strateji konuşmak, hem süreyi hem de maliyeti yönetmene yardımcı olur."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Boşanma davası ne kadar sürer? Süre mahkemeye, delil durumuna ve tarafların tutumuna göre değişir. Çekişmeli davalar genellikle aylar, bazen yıllar sürebilir. Kesin bir süre vermek mümkün değildir.",
        "Dava sürerken evden ayrılabilir miyim? Evden ayrılmanın sonuçları, durumuna göre değişir. Özellikle çocuk, ev ve nafaka bakımından hakların etkilenebileceği için ayrılmadan önce bir avukata danışman yerinde olur.",
        "Çocuğu eşimden uzak tutabilir miyim? Çocuğun babası ya da annesiyle ilişkisini engellemek, velayet değerlendirmesinde aleyhine yorumlanabilir. Çocuğun üstün yararı esas alınır.",
        "Mesaj ve ses kaydı delil olur mu? Hukuka aykırı yollarla elde edilen deliller mahkemede kullanılamayabilir. Hangi delilin kullanılabileceğini avukatla netleştirmek gerekir.",
      ],
    },
    {
      baslik: "Tanık ve delil",
      paragraflar: [
        "Çekişmeli davada iddiaların ispatı için tanıklar, mesajlar, sağlık raporları ve fotoğraflar önemlidir. Delilleri dava açılmadan önce düzenli biçimde toplamak ve hangilerinin kullanılabileceğini bir avukatla belirlemek gerekir. Tanıkların kim olacağı ve neyi bildiği önceden netleşmelidir.",
      ],
    },
    HAZIRLIK("Çekişmeli boşanma için şunları hazır tut:", [
      "Kimlik, nüfus kayıt örneği ve evlilik cüzdanı.",
      "Delil niteliğindeki mesaj, rapor ve fotoğraflar.",
      "Gelir, gider ve mal varlığı belgeleri.",
      "Çocukların okul ve sağlık kayıtları.",
    ]),
  ],
  "nafaka-turleri-ve-nafaka-davasi": [
    {
      baslik: "Kısa kontrol listesi",
      paragraflar: ["Nafaka konusunda hangi türden söz ettiğini netleştir: dava devam ediyorsa tedbir nafakası, çocuk için iştirak nafakası, boşanma sonrası kendin için yoksulluk nafakası, aile bireyleri arasında ise yardım nafakası. Sonra gelir ve gider belgelerini hazırla, mevcut bir karar varsa ödemelerin düzenli olup olmadığını kontrol et ve durum değiştiyse artırma ya da azaltma davası için süre kaybetmeden harekete geç."],
    },
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Nafaka ödenmiyorsa her ay biriken alacak büyür ve tahsil edilmesi zorlaşabilir. Bu yüzden ilk ödenmeyen aydan itibaren kayıtlarını tutmaya ve icra takibini başlatmayı değerlendirmeye başla. Ekonomik durumunda ciddi bir değişiklik olduysa (iş kaybı, gelir düşüşü ya da çocuğun giderlerinin artması gibi), nafakanın azaltılması ya da artırılması için dava açmayı geciktirme. Kararda belirlenen tutar, yeni bir mahkeme kararı olmadan kendiliğinden değişmez."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Nafaka tutarı nasıl belirlenir? Sabit bir formül yoktur. Hâkim tarafların gelirini, giderlerini, çocuğun ihtiyaçlarını ve yaşam standardını göz önünde bulundurur.",
        "Nafaka ödemesi yapmazsam ne olur? Ödenmeyen nafaka için icra takibi başlatılabilir, maaşa ve mallara haciz uygulanabilir. Ayrıca alacaklının şikâyeti üzerine tazyik hapsi söz konusu olabilir.",
        "Nafaka alan eş yeniden evlenirse? Yoksulluk nafakası, alacaklının yeniden evlenmesi halinde kendiliğinden sona erer. Evlenmeden fiilen birlikte yaşama halinde ise mahkeme kararıyla kaldırılabilir.",
        "Çocuk reşit olunca nafaka biter mi? İştirak nafakası, çocuk ergin olduğunda kural olarak sona erer; ancak çocuk eğitim görmeye devam ediyorsa, durumuna göre devam edebilir. Bunun için bir avukata danışmak yerinde olur.",
        "Nafaka borcunu yapılandırabilir miyim? Taraflar yazılı olarak anlaşabilir; ancak mahkeme kararındaki tutar, yazılı bir anlaşmayla ya da yeni bir mahkeme kararıyla değişir. Sözlü anlaşmalara güvenmemek gerekir.",
      ],
    },
    HAZIRLIK("Nafaka davası için şunları hazır tut:", [
      "Boşanma kararı ya da nafaka ilamı.",
      "Gelir, gider ve çocuk masraflarını gösteren belgeler.",
      "Ödenmeyen dönemlerin kayıtları.",
    ]),
  ],
  "odeme-emri-geldi-ne-yapmali": [
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Ödeme emrinde en kritik şey süredir. Tebliğ tarihinden itibaren geçen her gün, itiraz hakkını daraltır. Tebligat adresine gelmemişse ya da e-tebligat kutunu kontrol etmediysen, sürenin hâlâ işliyor olabileceğini unutma. İcra dosyasını UYAP üzerinden sorgulayarak hangi aşamada olduğunu öğren. Özellikle çek, bono ve kira takiplerinde süreler çok kısa olabildiği için, ödeme emrini aldığın gün bir avukata danışmak, hak kaybı riskini en aza indirir."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "Ödeme emri bana tebliğ edilmedi ama haciz geldi, ne yapmalıyım? Tebligatın usulüne uygun yapılıp yapılmadığı önemlidir. Tebligat hatalıysa süreler farklı işleyebilir. Hemen icra dosyasını öğren ve bir avukata başvur.",
        "Borcun tamamını ödeyemiyorum, taksit mümkün mü? Alacaklıyla anlaşarak ödeme planı yapabilirsin. Bu anlaşmayı yazılı belgelemek ve icra dosyasına yansıtmak önemlidir.",
        "İtiraz ettim ama alacaklı yine de devam ediyor, ne olur? İtiraz edildiğinde takip durur. Alacaklı itirazın kaldırılması ya da iptali için başvurabilir. Bu aşamada süre ve usul önemlidir.",
        "Ödeme emri aldım ama borcumu bilmiyorum, ne yapmalıyım? Alacaklıdan ya da icra dairesinden borcun dayanağını ve belgelerini isteyebilirsin. Borcu anlayamıyorsan, süre dolmadan itiraz etmek hakkını korur.",
      ],
    },
    {
      baslik: "Süre kaçarsa ne olur?",
      paragraflar: [
        "İtiraz süresi kaçırılırsa takip kesinleşir ve alacaklı haciz işlemlerini başlatabilir. Bu durumda borca dair itirazlar sınırlı hale gelir. Bu yüzden ödeme emrini aldığın gün tarihi not etmek ve beklemeden harekete geçmek çok önemlidir.",
      ],
    },
    HAZIRLIK("Ödeme emri için şunları hazır tut:", [
      "Ödeme emri ve tebliğ zarfı ya da e-tebligat bildirimi.",
      "Borca ilişkin sözleşme, fatura, senet ve ödeme dekontları.",
      "Alacaklıyla yazışmalar.",
    ]),
  ],
  "maas-haczi-ne-kadari-kesilebilir": [
    {
      baslik: "Kısa kontrol listesi",
      paragraflar: ["Maaşına haciz geldiğinde sırayla şunları yap: haciz yazısını ve icra dosya numarasını al, dosyayı UYAP ya da icra dairesinden sorgula, borcun dayanağını ve tutarını kontrol et, haczedilemeyen bir kısmın kesilip kesilmediğine bak, alacaklıyla yazılı bir ödeme planı görüşmesi yap ve şikâyet gerekiyorsa süreyi kaçırma. Her adımda yazışma ve dekontları saklamayı unutma."],
    },
    {
      baslik: "Ne zaman acele etmelisin?",
      paragraflar: ["Maaş haczi bir kez başladığında her ay kesinti devam eder ve borç, faizle birlikte büyüyebilir. Haciz yazısını aldığın gün icra dosyasını sorgulayıp borcun tutarını ve dayanağını öğrenmen gerekir. Haczedilemeyecek bir kısmın kesildiğini düşünüyorsan, şikâyet süresi kısa olduğu için beklemeden harekete geç. Alacaklıyla yapılandırma görüşmesi yapmak, bazen haczin kaldırılmasını ya da kesinti tutarının düşürülmesini sağlayabilir. Bu görüşmeyi yazılı yapmak ve icra dosyasına yansıtmak önemlidir."],
    },
    {
      baslik: "Sık sorulan sorular",
      paragraflar: [
        "İşverenim haciz kesintisini yapmazsa ne olur? İşveren, haciz yazısına uymak zorundadır. Uymazsa icra dairesi tarafından sorumlu tutulabilir.",
        "İşten ayrılırsam haciz devam eder mi? Haciz, yeni işyerine bildirilir. İşten ayrılmak borcu ortadan kaldırmaz; alacaklı haciz işlemlerini yeni işverene taşıyabilir.",
        "Haciz konulan maaşı geri alabilir miyim? Haczedilemeyecek bir kısım kesildiyse ya da hatalı kesinti yapıldıysa, icra mahkemesine şikâyet yoluyla düzeltme istenebilir. Süre kısa olduğu için beklememek gerekir.",
        "Haciz varsa kredi alabilir miyim? İcra kaydı, kredi değerlendirmelerinde olumsuz etkiler yaratabilir. Borç ödendiğinde ve haciz kaldırıldığında durum düzelir.",
      ],
    },
    {
      baslik: "Borçlu olarak haklarını bil",
      paragraflar: [
        "Maaşın tamamı haczedilemez; geçim için gerekli kısım korunur. Borç, takip ve haciz süreci boyunca hakların vardır: dosyayı inceleme, itiraz, şikâyet ve ödeme planı için alacaklıyla görüşme. Bu hakları bilmek, gereksiz kesintiyi ya da hak kaybını önler.",
      ],
    },
    HAZIRLIK("Maaş haczi için şunları hazır tut:", [
      "İşverenden gelen haciz yazısı ve maaş bordroları.",
      "İcra dosya numarası ve ödeme emri.",
      "Yaptığın ödemelerin dekontları.",
    ]),
  ],
};
