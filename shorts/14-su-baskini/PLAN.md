# 14 Evi su basarsa yatağınla kaçabilir misin? Çekim planı
Ton: komik, hızlı 3D çizgi film macerası (felaket değil, kimse zarar görmez). Kürdan (kirpi) sular içindeki odasında yatağını gemi sanır; yatak batar, kapı açılmaz, şişme yatağı da dikenleri patlatır. Toplam 47,81 sn. Söz zamanları: timing.json.

## Ölçü (HERKES AYNI)
1 metre = 1,7 birim. Kürdan 2 birim. SU DERİNLİĞİ 50 cm = **0,85 birim** (Kürdan'ın beline gelir). Oda zemini y=0, su yüzeyi y=0,85. Kapı 0,9 m x 2 m = **1,53 x 3,4 birim**. Yatak (yalnız sünger şilte, karyola yok) 3,0 x 1,7 x 0,42 birim.
Oda: x -4..4, z -3,2 (arka duvar) .. 3,2 (kamera tarafı, duvar çizilmez), tavan yok/yüksek. Kapı SAĞ duvarda (x=4, z=0), koridor x>4 tarafında ve KURU.
**Kapı odanın İÇİNE açılır** (x=4'ten odaya doğru, yani -x yönüne döner). Kasanın dayama çıtası KORİDOR tarafındadır; su kapıyı koridora doğru, çıtaya bastırır. Kürdan oda tarafında, suyun içinde, kolu kendine çeker. Ters çizme.

## Görsel dil
- Oda: sıcak şeftali-mercan duvar 0xf4a582, krem süpürgelik, gündüz penceresi, çerçevede basit çizim. Su: parlak turkuaz 0x2ec4d6, yarı saydam, köpüklü kenar, hafif dalga. Şilte: krem-sarı 0xffe08a sünger, kenarı beyaz-lacivert çizgili kumaş. Kapı: canlı mavi-yeşil değil, **kırmızı-turuncu 0xe2583e**, sarı kol. Koridor: soluk lila, kuru halı.
- Ana nesnelerde Kürdan'daki gibi kalın lacivert çizgi (0x14173a, ters yüz kabuk).
- **Elektrik yok:** odada lamba, priz, kablo, düğme, elektrikli alet ASLA çizilmez. Işık pencereden gelir. Kan, yara, boğulma yok; Kürdan'ın başı hep su üstünde.
- Sahneye yazı koyma; yazıları kurgu ekler.

## esya.js (ortak eşya; yazan: esya ajanı. Diğerleri değiştirmez)
- `cizili(geo,mat,pos,par,kal=.02)` lacivert çizgili gövde. `kadra(cam,hedefV3,px,py,uzaklik,yon,fov)`: hedefi ekranda (px,py) pikseline (1080x1920) getiren kamera.
- `oda(s,env)` → {g, kapi, set(t)}: duvarlar, zemin, pencere, ışıklar (tek gölgeli ışık), sağ duvarda kapı. `kapi()` → Group; yerel: menteşe ekseni orijinde, `k.ac(0..1)` odanın içine açar, `k.kol(0..1)` kolu indirir; `k.kolYeri()` dünya konumu.
- `su(s,o)` → {set(t,{y=.85,dalga=.05,halka:[[x,z,guc]...]})}: su yüzeyi + altı (oda genişliğinde), dalgalar deterministik, yükseklik okuma `yuk(x,z,t)`.
- `silte()` → Group, merkez orijinde, üstü y=+.21; `m.egil(a)` ortadan bükülme. `yastik()` (kürek gibi tutulabilen, ~.9 x .55), `ordek()` (sarı oyuncak ördek ~.5), `terlik()` (~.45, mercan), `kepkagit()` kâğıttan kaptan şapkası (Kürdan'ın kafasına `q.kafa.add`; tepede, y~.55).
- `boru()` → patlak duvar borusu, `b.set(t,guc)` yay çizerek fışkıran su + damlalar.
- `sisme(o)` → şişme yatak (pembe-turkuaz boğumlu, 3 x 1,6 x .45): `m.sis(0..1)` buruşuktan dolgunaya, `m.parca(k,t)` patlayınca 24 yumuşak lastik parçası saçılır (k 0..1).
- `sicrat(s,n)` → {set(t0-dan beri geçen süre a, yer V3, guc)}: çizgi film su sıçraması (damla + halka).

## Modül kalıbı
`export function AD(env){...; return {s, fonk(t,k,ag,cam){...}, ...}}`. t = video saniyesi, k = o çekimde 0..1, ag = ağız açıklığı 0..1 (Kürdan konuşurken `agiz:ag`). Her fonksiyon kamerayı, görünürlüğü, pozu, ışığı HER kare baştan kurar; kareler rastgele sırada çizilir (birikim, Math.random, saat yok).
Ekran: y 200-400 px başlık yazısı (arka plan orada sade), y~1180 altyazı, 8-13,5 sn arasında y~1365 işaret. ANA KONU y 430-1080 px, x 120-900 px. Kadraj dolu: karakter büyük. En altta önemli şey yok ama boş da değil (su/zemin). Her çekimde kamera açıkça farklı açıdan başlar ve hareket eder.

## s1.js `macera`
- `kanca` 0-1,45: İLK KAREDE su, yüzen şilte ve havaya sıçramış Kürdan (dikenler dik, gözler faltaşı, ağzı açık, yorgan havada). Yakın, hafif alttan. Yavaş açılış YOK. Sonra şilteye düşer, sıçrama.
- `kacar` 1,45-3,05: tepeden-çapraz geniş açı, şilte odanın ortasında dönerek yüzer, Kürdan iki yana tutunur, kameraya bakar (soru).
- `boru` 3,05-4,65: Kürdan önde yakın, kendini tanıtır gibi göğsüne dokunur; arkada duvar borusu PATLAMIŞ, fışkırıyor; su kafasına gelir, silkelenir.
- `havuz` 4,65-6,1: kamera su hizasında, önden mercan terlik çifti ve sarı ördek büyük büyük yüzerek geçer; arkada şiltede Kürdan başıyla izler.
- `yuzuyor` 6,1-8,4: şiltenin kenarından eğilip suya bakar, patisini suya sokar (7,2), sonra sevinçten zıplar; şilte sallanır.
- `kurek` 14,2-16,75: kâğıt kaptan şapkasıyla, YASTIKLA kürek çeker (iki kulaç, su sıçrar), 15,9'da pençesiyle ileriyi gösterir; gemi pruvası gibi alttan kahramanca kamera, şilte bize doğru ilerler.
- `batiyor` 19,1-20,2: şilte koyulaşmış, ortadan bükülüp suyun altına iner; Kürdan dizine, beline kadar suya gömülür, panik; şapka suda yüzer.
- `kapiya` 20,2-21,4: belinde su, kollarını açıp sağdaki KAPIYA doğru hızla yürür (dalga yarar), kamera arkasından takip eder, kapı büyür.

## s2.js `sunger`
- `dalis` 8,4-10,0: şiltenin kenarı yakın; ön yüzü kesik (kesit) ve kamera süngerin içine dalar.
- `hava` 10,0-11,7: süngerin içi: sarı, yumuşak, birbirine açık yuvarlak gözenekler (açık hücreli köpük); içlerinde parlak saydam hava kabarcıkları hafif titreşir. Belirgin "minik boşluklar". Kamera arasından süzülür.
- `tasir` 11,7-14,2: yandan kesit: su çizgisi, şiltenin kesilmiş yüzünde gözenekler hava dolu (açık sarı/beyaz); üstünde Kürdan rahatça oturur, hafif zıplayıp dener, şilte yaylanıp geri çıkar. Altta yukarı iten 3 yumuşak beyaz ok.
- `dolar` 16,75-19,1: aynı kesit, yakın: su gözeneklere kenarlardan içeri, sırayla dolar (açık → koyu turkuaz), baloncuklar çıkar, şilte ağırlaşıp yavaşça iner; 18,2'de Kürdan'ın ayakları ıslanır, aşağı bakar. Tamamı aynı anda değil, dalga dalga dolsun.

## s3.js `kapisahne`
- `cekis` 21,4-23,6: Kürdan belinde su, sarı kolu iki patisiyle kendine (odaya) çeker. 21,5 ilk asılma: kapı KIPIRDAMAZ, 21,5-22,4 arası donmuş gerginlik (titreme, göz kenarı), 22,4'ten sonra bir ayağını kapıya dayar, geriye asılır, yüzü kızarır. Kapı hep kapalı.
- `iceri` 23,6-25,0: yukarıdan çapraz: kapının önündeki suda, kapının açılacağı çeyrek daire (odaya doğru) yarı saydam sarı yelpaze olarak görünür; yarı saydam "hayalet" kapı açılmaya kalkar, suya çarpıp geri kapanır. Gerçek kapı kapalı.
- `kesit` 25,0-28,4: YANDAN KESİT (kamera +z'den bakar, kapı ortada ince dik levha): SOLDA oda ve 0,85 birim su, SAĞDA koridor KURU. Kasanın çıtası sağda. Kürdan solda, belinde su, kola asılı. 27,5'te su yüzeyinden zemine ince ölçü çizgisi belirir. Kamera kapının alt yarısına yaklaşır.
- `oklar` 28,4-31,45: aynı kesit, daha yakın. 6 ok sudan KAPIYA DOĞRU (soldan sağa); yüzeyde neredeyse sıfır, aşağı indikçe düzgün (doğrusal) büyür, en altta en uzun; sırayla çıkar, nabız gibi atar. Okların UCU kapıya değer, üst üste binmez. Renk sarı-beyaz, lacivert kenar. 30,9'da kapı çıtaya gıcırdayıp titrer. Kürdan okların arkasında kalsın, oklar net görünsün.
- `adam` 31,45-34,2: sudan oluşmuş, saydam mavi, iri yarı, komik bir "su adam" (1,85 m = 3,15 birim, yüzü yalnız iki nokta göz ve sırıtma) ODA tarafında kapıya sırtını yaslar, kollarını kavuşturur (32,9); Kürdan yanında kolu çekmeye çalışıp ona bıkkın bakar.

## s4.js `son`
- `uyari` 34,2-37,4: Kürdan kameraya döner, ciddi, bel hizasında suda, pencereli duvar önünde; tek patisiyle "dikkat" der, 36,2'de başını hayır diye sallar, iki patisini geri çeker. Ekranın ÜST yarısı (y 380-760) simgelere kalacak: Kürdan'ın başı y>=780 px.
- `cikar` 37,4-39,1: sırtından buruşuk şişme yatağı çıkarır, bir nefeste üfler (38,4-39,0 şişer), gururla kaldırır.
- `atla` 39,1-40,98: şişme yatak suda; Kürdan koşup yavaş çekim havaya zıplar (39,6-40,4), dikenleri dik, sırtüstü/yüzüstü süzülür; konar, yatak esner, 40,5-40,98 balon gibi gerilir (dikenler batıyor), gözleri büyür.
- `pat` 40,98-42,6: PAT! beyaz parlama yok; lastik parçaları saçılır, su sıçrar, Kürdan havada bir an asılı kalıp suya OTURUR. 41,6'dan sonra HER ŞEY durgun: su belinde, kameraya boş boş bakar, tek göz kırpar. Kafasına bir lastik parçası konar.
- `bakis` 42,6-44,7: yakın plan, dikenlerine bakar, bir dikeninde takılı lastik parçasını iki parmağıyla alır, utangaç omuz silker.
- `soru` 44,7-47,81: kameraya eğilir, patisiyle izleyiciyi gösterir, tek kaş kalkık; arkasından ördek yüzerek gelir, 46,5'te ördeği alıp kafasına koyar / ördeğe el sallar. Son an canlı bitsin.

## Ajan kuralları
- Yalnız KENDİ dosyanı yaz. Başka dosyayı değiştirme. git, internet, paket kurma, alt ajan yok. Bu klasörün dışına çıkma.
- Önce oku: SAHNE_REHBERI.md, bu dosya, kurdan.js (q.poz sözlüğü, q.kollar[i].el), lib.js, varsa esya.js; üslup ve kalite örneği ornek_*.js (öğren, kopyalama).
- Çalışan bir ilk sürümü ERKEN kaydet, sonra güzelleştir. Dosya hep çalışır kalsın.
- Çizgi film oyunculuğu: hazırlık, hızlı hareket, aşma, yerine oturma. Durağan poz yok. Uzuv kafadan/karından geçmesin; bilek tersine dönmesin. Eşya elde dursun, havada değil. Ayaklar yere ya da şilteye bassın.
- Deneme: `node dene.js s1.js macera 'o.kanca(t,(t-0)/1.45,.3,cam)' 0.03,0.7,1.4 deneme_s1.jpg`. Çıkan jpg'yi AÇIP GERÇEKTEN BAK, beğenmediğini düzelt. Aynı anda tek deneme, en çok 5 kare. Her fonksiyonun başına, ortasına, sonuna bak; en az iki düzeltme turu. Kare süresi makine boşken 400 ms altı.
- Bitince kısa Türkçe rapor: fonksiyonlar, neye baktın, kalan kusurlar.
