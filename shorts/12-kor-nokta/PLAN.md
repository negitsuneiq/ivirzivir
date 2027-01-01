# 12 Kör nokta: çekim planı
Seri: "Vücudun Seni Kandırıyor". Ton: eğlenceli, komik 3D çizgi film. Kürdan izleyiciye kendini "yok ettiriyor". Renk: kanal sarısı (#f7c948), lacivert (#1b1f4b), krem, turuncu. Zaman: timing.json. Ağız: her fonksiyona gelen `ag` (0..1) `agiz` olarak verilir.
Her modül `(env)=>({s, fonk1(t,k,ag,cam), ...})` döndürür; t = video saniyesi, k = o çekimde 0..1. Fonksiyon kamerayı da kurar. Yazı ve altyazı kurgu.js'te; sahneye YAZI KOYMA. Ekranda y 230-380 px arası başlık, y~1180 altyazı, 8-10 sn ve 36-39,6 sn'de y~1365 işaret var: ana konu y 400-1080 arasında.

## s1.js `studyo` (sarı sonsuz fon, sade)
- `atla` 0-1,95: Kürdan alttan/yandan ekrana zıplar, .45'te konar, ezilip uzar, heyecanlı konuşur ("Birazdan beni, ekrana dokunmadan").
- `burun` 1,95-3,5: burnu ekrana değecek kadar yaklaşır, sonra iki kolunu açıp meydan okur ("yok edeceksin!").
- `dik` 3,5-4,55: elinde yatay telefon tutar, hop dikeye çevirir (3,6-3,95).
- `uzat` 4,55-5,66: telefonu tutan kolunu ileri, izleyiciye doğru sonuna kadar uzatır (yandan ya da 3/4 kamera; mesafe belli olsun).
- `kapat` 5,66-7,5: yüzü yakın plan, AYNA GİBİ: ekranın SOLUNDAKİ gözünü (q.goz[0]) pençesiyle kapatır (6,2'de tam kapalı), sağdaki dişli göz kocaman açık kalır. Gözler y~600-800 px'te. Yanlış gözü kapatmak videoyu bozar.
- `bak` 7,5-10,15: ekranın solunda dev siyah artı (x~230,y~700), Kürdan sağda, sol gözü hâlâ kapalı, koluyla artıyı gösterir ve açık gözüyle oraya bakar. Son 1 sn sakin.

## s2.js `goz`
- `bulundu` 25,0-27,25 ("İşte bu, senin kör noktan!"): Kürdan "puf" diye geri belirir, sevinçle zıplar; arkasında ya da altında koyu, yumuşak kenarlı oval "boşluk" var.
- `kesit` 27,25-30,85: SAĞ gözün üstten görünen yatay kesiti, kocaman ve güzel: kornea, renkli iris, mercek, içi kesik küre, iç yüzde ışıldayan renkli hücre tarlası (retina), arkadan çıkan kalın görme siniri. Kamera gözbebeğinden içeri, arka duvara süzülür; "sinirinin çıktığı" anında (29,1-30,2) sinirin çıkış yeri parlar. Sinir göz ekseninin tam ortasından değil, BURUN tarafından çıkar.
- `hucre` 30,85-33,05: retina yüzeyine yakın: yüzlerce ışıyan, sallanan çubuk ve koni hücre; ortada hücresiz yuvarlak açık renk alan (sinirlerin toplandığı yer). Küçük Kürdan oraya düşer, el feneri yakar, hiçbir hücre tepki vermez, omuz silker.

## s3.js `beyin`
- `boya` 33,05-36,02: sarı benekli duvar kâğıdında Kürdan'ın durduğu yerde boş (beyazımsı) bir delik var; küçük sevimli beyin karakteri (pembe, kıvrımlı, kollu, bacaklı; yüzü basit) rulo fırçayla deliği duvarla AYNI renge boyar, Kürdan boyanın altında kalır.
- `sus` 36,02-37,95: beyin izleyiciye döner, parmağını ağzına götürür ("şşt"), masum masum bakınır; Kürdan'ın bir pençesi ya da gözlüğü duvardan dışarı çıkar.
- `iki` 37,95-41,37: yan yana iki dev sevimli göz; her birinin görüş alanı renkli yarım daire, her birinde bir koyu boşluk, boşluklar farklı yerde; alanlar üst üste kayınca boşluklar kapanır ve Kürdan ortada net görünür.
- `kandir` 41,37-43,1: Kürdan kollarını kavuşturup beyne yan yan bakar, beyin ıslık çalar gibi.
- `basa` 43,1-46,78: Kürdan arkasında dönen dev geri-sar oku önünde parmağını çevirir; 45,9'da çömelip yukarı zıplayarak kadrajdan çıkar. Son kare boş sarı fon: video başa sarınca `atla` ile birleşir. Fon rengi 0xf7c948 düz stüdyo, yer 0xf2b93a.

## Sahne ajanları için ortak kurallar
- Yalnız kendi dosyanı yaz; git yok, alt ajan yok. Önce oku: `.claude/skills/shorts-yap/sahne.md`, bu dosya, `kurdan.js`, `lib.js`; üslup için `../10-sumela/s1.js`'e göz at.
- Her fonksiyon TÜM görünürlük, arka plan, poz ve kamerayı (position, fov, lookAt) yalnız argümanlarından kurar: kareler rastgele sırayla çizilir. `s.environment=env`, environmentIntensity ~.55, tek gölgeli ışık. Sarı stüdyo: fon ve sis 0xf7c948, yer 0xf2b93a.
- Canlı çizgi film oyunculuğu: hazırlık, ezilme-uzama, devam hareketi. Uzuv kafanın içinden geçmesin.
- Oturum her an kesilebilir: bütün fonksiyonları çalışan bir ilk sürüm olarak erkenden kaydet, sonra güzelleştir. Dosya hep çalışır durumda kalsın.
- Deneme: `node dene.js s1.js studyo 'o.kapat(t,(t-5.66)/1.84,.3,cam)' 5.7,6.3,7.4 CIKTI.jpg`. Çıktılar `/tmp/claude-0/s/625633119399/scratchpad/` içine; her birine Read ile bak. Aynı anda tek deneme, en çok 5 kare. Her fonksiyonun başına, ortasına, sonuna bak; en az iki düzeltme turu.
- Rapor: kısa, Türkçe; imzalar, neye baktın, kalan kusurlar.
