# 13 Tıkalı burun: çekim planı
Seri: "Vücudun Seni Kandırıyor", bölüm 2. Ton: komik 3D çizgi film + kara film (film noir) dedektif parodisi. Kürdan (kirpi maskot) burnunun neden "açıldığını" sandığını araştırır; suçlu, kendi beynidir.
Zaman: timing.json. Toplam 52,16 sn.

## Görsel dil (önceki videolardan BİLEREK farklı: sarı stüdyo yok)
- Büro/sorgu: gece laciverti 0x10142e, mor-mavi gölge, jaluziden vuran sıcak sarı ışık çizgileri, tek masa lambası. Karanlık ama konu HER ZAMAN aydınlık ve net okunur; yüz asla gölgede kalmaz.
- Ev (geri dönüş): sabah mutfağı, sıcak şeftali/krem, turkuaz dolap, pencere ışığı.
- Burnun içi: pembe-mercan mağara, yumuşak, parlak, sevimli; iğrenç ya da tıbbi değil, kan yok.
- Beyin odası: turkuaz-lacivert kontrol odası, düğmeler, ekranlar.
- Nane = canlı yeşil-turkuaz ışık. Tıkalı/alarm = kırmızı 0xff5a4a. Açık = yeşil 0x4fd37a.
- Kürdan'ın boyu 2 birim. Dedektif şapkası (kahverengi fötr, lacivert kuşak) yalnız büro, burun içi ve beyin sahnelerinde var; ev sahnelerinde YOK. Şapka `esya.js`'ten gelir.

## Ortak eşya: esya.js (HAZIR, değiştirme)
`sapka()` → Group; `q.kafa.add(h)` yap, konumu kendi ayarlar. `buyutec()` → Group (sap aşağıda, mercek yukarıda, ~.9 boy). `olcer(env)` → burun ölçer: Group; `o.set(v)` v 0=TIKALI(kırmızı, sol) .. 1=AÇIK(yeşil, sağ); yuvarlak kadran, önü +Z, çapı ~1. `beyin()` → pembe kollu bacaklı beyin karakteri, boyu ~1,7, ayak tabanı y=0, +Z'ye bakar; poz sözlüğü esya.js içinde `b.poz` üstündeki yorumda (eller konumla verilir: `el:[sol,sağ]={p:[x,y,z],r:[x,y,z],m:'ac'|'yum'|'isaret'}`, ağız 'gul'|'duz'|'o'|'ac'). esya.js ayrıca yardımcı verir: `cizili` (lacivert çizgili gövde), `parlak`, `duzM`, `kadra` (konuyu ekranda istenen yere koyan kamera), `sonen`, `tepe`. Büyüteci ele takma örneği: `vitrin` içinde.

## Modül kalıbı
`export function AD(env){...; return {s, fonk1(t,k,ag,cam){...}, ...}}`. t = video saniyesi, k = o çekimde 0..1, ag = ağız açıklığı 0..1 (Kürdan konuşurken `agiz:ag`). Her fonksiyon kamerayı, görünürlüğü, pozu, ışığı HER kare baştan kurar. Kare sırası rastgele. Aşağıdaki saniyeler kesin; hareketleri söylenen kelimeye oturt.
Ekran yerleşimi: y 200-400 px başlık, y~1180 altyazı, 8-13 sn arası y~1365 işaret. ANA KONU y 430-1080 px ve x 120-900 px arasında. Kadraj dolu olsun: karakter ekranın en az yarısını kaplasın. SAHNEYE YAZI KOYMA (kadrandaki hazır yazılar hariç).

## s1.js `buro` (dedektif bürosu + sorgu duvarı)
- `kanca` 0-3,6: burnuna hortumla bağlı ölçer elinde/yanında, yüz yakın plan. 0-1,7 burnundan derin nefes alır, mutlu, kollar açık ("Burnum açıldı"). 1,78'de kamera hafif kayar, ölçer öne girer, ibre kırmızıda ZONK diye durur, titrer; Kürdan'ın gülüşü donar, gözleri ibreye kayar, ağzı açık kalır (2,5 "tıkalı").
- `suphe` 3,6-5,1: çok yakın plan, kısık gözler sağa sola bakar, şapkayı alnına indirir, jaluzi ışığı yüzünden geçer.
- `dedektif` 5,1-7,05: masa lambası yanar; Kürdan şapkalı, büyüteci kaldırıp gözünün önüne getirir, mercekteki göz DEV görünür (gözü ölçekle), havalı poz.
- `sira` 36,58-39,45: teşhis sırası gibi duvar (boy çizgileri): 62 minik kirpi/insanımsı sevimli kişi InstancedMesh, sıra sıra, kırmızı burunlu, hafif sallanan, ara sıra hapşırıp zıplayan; kamera önden geriye açılır. Tam 62 tane.
- `nane62` 39,45-41,6: kalabalığın SOL yarısına yeşil pastil düşer, onlar sevinçle zıplar, etraflarında mavi-yeşil serin halkalar; sağ yarı (sade pastil, krem renk) öylece durur.
- `olcum62` 41,6-43,6: önlerine iki dev ölçer iner, soldakinin ve sağdakinin ibresi İKİSİ DE kırmızıda, aynı yerde titrer. Sol gruptakiler şaşırır.
- `soru` 45,3-48,4: Kürdan masaya dayanır, kameraya eğilir, pençesiyle izleyiciyi gösterir, tek kaş kalkık, büyüteçle izleyiciye bakar.
- `kapanis` 48,4-52,16: dosyayı açar, elindeki kalemle not almaya hazır, heyecanlı; 50,6'da burnu gıdıklanır, 51,0-51,4 kocaman HAPŞIRIR: şapka kameraya doğru uçar ve 51,8'de ekranı kaplar (kararma yerine şapkanın içi).

## s2.js `ev` (geri dönüş, şapkasız, burun kıpkırmızı)
- `geri` 7,05-8,1: geri sarma: bürodaki gibi değil, mutfakta her şey tersine savrulur; Kürdan dönerek gelir, koltuğa/sandalyeye düşer.
- `tas` 8,1-9,95: yüz yakın, burnu şiş ve kırmızı (burnun üstüne büyük kırmızı burun), burnunun önünde iki minik taş tıkaç; burnundan nefes almaya çalışır, yanakları şişer, taşlar kıpırdamaz, kulaklarından buhar çıkar.
- `telefon` 9,95-11,3: telefona bakar, yüzü ekran ışığıyla aydınlanır, gözler büyür. Ekranda basit karanfil çizimi (yazı/logo yok).
- `karanfil` 11,3-13,0: gerçek biçimli DEV kuru karanfil (baharat: kahverengi çivi gibi sap, dört dişli taç, yuvarlak tomurcuk; ÇİÇEK DEĞİL), iki patisiyle tutar, dilinin altına sokar (12,3 "koydum").
- `yandi` 13,0-14,0: yüz aşağıdan yukarı kızarır, ağzından çizgi film alevi fışkırır, zıplar.
- `uyustu` 14,0-15,0: dili lastik gibi dışarı sarkar, sallanır, gözler şaşı.
- `tinmadi` 15,0-16,45: buruna yakın: taş tıkaçlar hâlâ yerinde, biri esner gibi; Kürdan bıkkın bakar.
- `pastil` 16,45-18,45: parlayan yeşil naneli pastili havaya atar, ağzıyla yakalar.
- `serin` 18,45-20,1: gözler faltaşı; yüzünden buz mavisi rüzgâr, kar taneleri, dikenler geriye yatar, kirpiklerde kırağı, derin "oh".
- `acildi` 20,1-21,0: havaya zıplar, kollar yukarı, konfeti gibi nane yaprakları.
- `alet` 21,0-23,45: masadaki ölçere bakar: ibre kırmızıda. Parmağıyla tık tık vurur, sallar; ibre kımıldayıp yine kırmızıya döner.

## s3.js `burunici` (Kürdan minicik, şapkalı, elinde fener)
- `gir` 23,45-24,85: dev kırmızı burnun deliğine doğru Kürdan fenerle yürür, içeri dalar; kamera peşinden.
- `sumuk` 24,85-26,85: pembe mağarada yolun kenarında küçük, sevimli, gözlü yeşil jöle; Kürdan feneri ona tutar ("suçlu sen misin?"), jöle masum omuz silker/başını sallar (26,2 "değilmiş").
- `damar` 26,85-28,15: fener yana döner, mağaranın iki yanındaki dev pembe yastık duvarlar şişip kabararak (üstünde kalın kırmızı-mor damarlar nabız gibi atar) yolu kapatır, Kürdan arada sıkışır, yanakları ezilir.
- `nane` 28,15-30,3: gözlüklü havalı yeşil nane yaprağı karakteri (kollu bacaklı) ıslık çalarak şişmiş duvarların önünden geçer, duvarlara dokunmaz bile; duvarlar hiç değişmez. Kürdan sıkıştığı yerden bakakalır.
- `alarm` 30,3-32,45: nane yaprağı duvardaki dev mavi düğmeye (üzerinde kar tanesi) zıplayıp basar (31,7 "basmış"); mavi ışıklar döner, kar taneleri yağar, oda buz mavisi olur.

## s4.js `beyinoda`
- `panel` 32,45-34,2: beyin kontrol odasında, sandalyede, ayaklar masada; önündeki mavi kar tanesi lambası yanıp söner, arkadaki ekrandan serin rüzgâr okları; beyin heyecanla doğrulur ("serin hava geliyor").
- `onay` 34,2-35,55: beyin dev yeşil kolu/düğmeyi sevinçle indirir (34,6 "açık"), tepedeki dev burun şeklindeki lamba yeşil yanar, beyin kendini alkışlar.
- `yakala` 35,55-36,58: karanlık; Kürdan'ın feneri beyni yakalar, beyin eller yukarı donakalır, ter damlası; Kürdan şapkalı, elinde fener, muzaffer.
- `itiraf` 43,6-45,3: sabıka fotoğrafı gibi: beyin boy çizgili duvar önünde, elinde boş levha, flaş patlar (44,3), beyin masum sırıtıp omuz silker; yanda Kürdan kollarını kavuşturmuş, başını sallar.

## Ajan kuralları
- Yalnız KENDİ dosyanı yaz (s1.js / s2.js / ...). Başka dosyayı değiştirme. git yok, internet yok, paket kurma yok, alt ajan yok.
- Önce oku: `SAHNE_REHBERI.md`, bu dosya, `kurdan.js`, `lib.js`, `esya.js`; üslup ve kalite örneği `ornek_s1.js`, `ornek_s3.js` (12. bölümden; kopyalama, öğren).
- Bütün fonksiyonları çalışan bir ilk sürüm olarak ERKEN kaydet, sonra güzelleştir. Dosya hep çalışır kalsın.
- Çizgi film oyunculuğu: hazırlık, hızlı hareket, aşma, yerine oturma. Durağan poz yok. Uzuv kafadan geçmesin. Eşya elde dursun, havada değil.
- Deneme (540x960): `node dene.js s2.js ev 'o.tas(t,(t-8.1)/1.85,.3,cam)' 8.2,9,9.8 deneme_s2.jpg`. Çıkan jpg'yi AÇIP GERÇEKTEN BAK, beğenmediğini düzelt. Aynı anda tek deneme, en çok 5 kare. Her fonksiyonun başına, ortasına, sonuna bak; en az iki düzeltme turu. Kare süresi makine boşken 400 ms altı.
- Bitince kısa Türkçe rapor: fonksiyonlar, neye baktın, kalan kusurlar.
