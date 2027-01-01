# Sahne yazma kuralları

Çıktı 1080x1920, Three.js 0.188, ekran kartsız Chromium. Sahne ajanı yalnız kendi modülünü yazar; `main.js`, altyazı, etiket ve ses başkasının işidir. Git'e dokunmaz, alt ajan açmaz.

- `import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,noiseCv,V,std,mesh,glow,puff,Tube,points} from './lib.js'`. İhtiyaç varsa ortak.js, evortak.js'ten de al. Örnek kalite ve üslup: shorts/06-baraj/vadi.js, shorts/05-keskin-nisanci/orman.js, shorts/04-bacak-sallama/insan.js, shorts/03-vantilator/oda.js, shorts/07-yapay-zeka/soru.js (oku, işine yarayanı kendi modülüne kopyala).
- Her dışa açılan fonksiyon `(env)=>({s:Scene, upd..})` döndürür (env: PMREM doku; s.environment=env). upd her karede kamerayı da ayarlar (position, lookAt, fov) ve tamamen DETERMİNİSTİK olmalı: sadece argümanlarından hesapla; Math.random, saat, birikimli durum yok; kareler rastgele sırayla çizilir. t = saniye (küçük sürekli hareketler için), k'ler 0..1 (dışına taşabilir, clamp et).
- Bir sahne birden çok çekim için kullanılıyorsa aynı kurulumu paylaş; her upd kendi nesnelerini görünür/gizli yapıp HER şeyi baştan ayarlasın.
- Kadraj: ana konu ekranın üst %12-%58 bölgesinde ve yatayda ortada okunur olsun (altyazı y≈%61, 8-14. sn arasında abone ve beğeni işareti y≈%71, sağ kenar ve alt %22 YouTube düğmeleri). Alt kısım boş siyah kalmasın: zemin/devam eden sahne olsun. Üstte y≈%13-20 arasına etiket gelecek, orası sade olsun.
- Görünüş: gerçekçiye yakın, sinematik ışık, dokulu yüzeyler, yumuşak gölge, sürekli hafif kamera hareketi, okunur büyük şekiller. Telefon ekranında 1 saniyede anlaşılmalı. Düz gri kutu görünüşü, iç içe geçen/havada duran nesne, titreşen yüzey (z-fighting) istemiyoruz. Marka, logo, gerçek kişi yüzü yok. Sahne içinde yazı en az, varsa Türkçe harfler doğru (cv() ile canvas dokusu, font `Inter` 800/900).
- Hız: 1080x1920'de kare başına ≤ ~1,2 sn (540x960'ta ≤ ~0,4 sn, makine boşken). InstancedMesh kullan, saydam üst üste katmanı ve gölge ışığını sınırla (1 gölgeli ışık, 2048).
- Deneme: `node dene.js MODUL.js FONKSIYON 'o.upd(...,cam)' t1,t2,t3 cikti.jpg` (ifadede o, t, cam, THREE var; t'yi 0..1 k gibi kullanabilirsin). Çıktıyı Read ile gerçekten bak, beğenmezsen düzelt; en az 3 tur. 4 çekirdek bütün ajanlarla paylaşılıyor: tek seferde bir deneme çalıştır, en çok 5 kare, komutları 110 sn altında tut, Chromium'u açık bırakma. Ölçtüğün süre bu yüzden şişkin çıkar.
- Bitince kısa rapor: fonksiyon imzaları, her k'nin anlamı, etiket takılabilecek noktalar (`o.nokta(ad)` → Vector3, dünya konumu), bilinen kusurlar. Kısa yaz.

## Kürdan (maskot)

`import {kurdan} from './kurdan.js'`; `q=kurdan()`, her karede `q.poz(t,{...})`. Boyu 2 birim, ayak tabanı y=0, +Z'ye bakar. Poz sözlüğü dosyanın içinde yazılı (ağız, kaş, göz kapağı, bakış, kollar, diken kabarması `dik`, ezilme `esne`, kayan gözlük). Ağız sesle oynasın: `ses/voice.wav` hazır olunca `python agizver.py` → `agiz.js`, `agizAc(t)` değerini `agiz` olarak ver. Elde eşya: `q.kollar[i].el` altına ekle. Örnek kullanım: `shorts/10-sumela/s1.js`-`s4.js`; aynı klasördeki `sumela.js` kayalık, orman, taş duvar, kemer ve bulut verir.

## kurgu.js

`//---` satırının üstü import, altı kurgu. Kalıptaki örnek ile `shorts/06-baraj/kurgu.js` ve `shorts/07-yapay-zeka/kurgu.js` dosyalarına bak. `cati.js` şunları verir:

- `L[i].s`, `E(i)`: i. satırın başı ve sonu. `at(i,'kelime',n=0)`: o kelimenin söylendiği an (küçük harf, kelimenin başı yeter). Sabit saniye yazma.
- `add(t0, sahne, guncelle, yazi)`: kesme ekler. `sh[sh.length-1].sert=1`: geçişsiz kesme.
- `u(a,b,t)`: 0-1 ilerleme. `ss`, `eo`: yumuşak geçiş. `say(t,a,b,n)`: sayaç.
- `pill`, `big`, `etiket`, `okcu`/`cizgi`, `lead`: ekran yazıları ve oklar. `SR` sarı, `KZ` kırmızı, `BZ` mavi, `BY` beyaz.
- `const EV={ad:zaman,...}`: müziğin kullanacağı olaylar.

Her 2-4 saniyede görüntü değişsin ya da belirgin hareket etsin. Aynı anda en fazla bir büyük yazı.
