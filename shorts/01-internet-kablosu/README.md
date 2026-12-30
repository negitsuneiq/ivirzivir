# Short 01: Okyanusun dibinde kopan internet kablosu

58 saniye, 1080x1920, 30 fps. Three.js animasyonu, Chatterbox seslendirme, kodla üretilmiş müzik ve efekt.

## Yeniden üretme

1. `npm install`. Inter yazı tipini kopyala: `Inter-Black.otf` → `font.otf`, `Inter-ExtraBold.otf` → `font8.otf`.
2. Python ortamı: `torch torchaudio` (CPU), `chatterbox-tts`, `faster-whisper`, `scipy`.
3. Ses: `python tts.py` (belirli cümleler için `python tts.py 2 6`), `python clip.py 1.05`, `python timing.py`.
4. Görüntü: `node render.js all 1 3 30` (GPU olmadan yaklaşık 15 dk). Deneme karesi: `node render.js test 5,12 .5`.
5. Miks ve birleştirme: `python mix.py`, sonra
   `ffmpeg -framerate 30 -i f/%05d.jpg -i mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest internet_kablosu.mp4`

`render.js` var olan kareleri atlar; bir sahneyi değiştirince o sahnenin `f/` içindeki karelerini sil.

## Dosyalar

- `metin.txt`: anlatım, satır başına bir cümle grubu. Sahne zamanları kelimelere bağlıdır (`main.js` içindeki `at(satır, 'kelime')`).
- `deep.js` okyanus dibi, `side.js` kesit görünüm ve gemi, `macro.js` kablo, fiber kaynağı, dünya. `main.js` kurgu, yazılar, altyazı.

## Doğruluk notları

- Onarım sırası sadeleştirildi: gerçekte ilk ek, ikinci uç alınmadan önce yapılabilir. Kopmamış ama hasarlı kablo önce dipte kesilir.
- 1.200 km örnek mesafedir; 11,8 ms, camda ışık hızı yaklaşık 204.000 km/s alınarak hesaplandı.
- Dünyadaki kablo hatları temsilidir.

Kaynaklar: [TeleGeography](https://www2.telegeography.com/submarine-cable-faqs-frequently-asked-questions) (hortum kalınlığı, saç teli lif, yılda yaklaşık 200 arıza, trafiğin başka kablolara dağıtılması), [ICPC](https://www.iscpc.org/news/media-enquiries/) (yılda 150-200 arıza, yeniden yönlendirme), [Hackaday](https://hackaday.com/2024/07/30/undersea-cable-repair) (kanca, şamandıra, ek), [EXFO](https://www.exfo.com/contentassets/e43c7ee0d6f74b0cbbdb03d80ca5d984/exfo_anote252_otdr-submarine-cable-deployment_en.pdf) (ışıkla arıza yeri bulma).
