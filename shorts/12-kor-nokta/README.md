# 12 · Gözündeki kör nokta (seri: Vücudun Seni Kandırıyor)

İzleyici telefonu yüzüne yaklaştırır, Kürdan gözünün önünde kaybolur. 49,8 sn. Ses: Fatih Yıldırım (`eleven_v4`), testteki sessizlikler sonradan uzatıldı.

## Dosyalar
- `metin.txt`, `ses/okuma.txt`: metin. `ses/ham.mp3`: ElevenLabs çıktısı; son satır `ses/ham2.mp3` (yorum çağrısı sonradan eklendi). `ses/zaman.py`: sessizlikleri ekler; `el.mp3`, `voice.wav`, `timing.json` üretir (`hiza.py` kullanılmadı)
- `cati.js` içindeki `test()`: test ekranı. `kurdan_test.png`: oradaki Kürdan (`testresim.js` üretir)
- `s1.js` açılış ve hazırlık, `s2.js` gözün içi, `s3.js` beyin ve final, `kurgu.js` kurgu, `mix.py` müzik, `PLAN.md` çekim planı

## Test ekranı (10,15 - 24,89 sn)
- Artı merkezi (130, 700), 90x90 px. Kürdan merkezi (900, 700), 106x136 px. Zemin düz #f3f1ec. Çizilen karede ölçüldü; bütün kareler birebir aynı.
- Yazı, altyazı, işaret, gölge, kamera hareketi yok. Bu yüzden beğeni işareti 10. saniyede değil, 36,9. saniyede çıkar.
- Hesap: aralık 770 px. Görüntü eni 7 cm olan telefonda 5 cm eder; kör nokta bakılan yerin yaklaşık 15-16 derece yanında olduğundan Kürdan yaklaşık 18 cm'de kaybolur. Ekran boyuna ve kişiye göre değişir. Gerçek telefonda denenmedi.

## Doğruluk
- Kör nokta: görme sinirinin gözden çıktığı yer, ışık algılayan hücre yok. Yeri yaklaşık 12-16 derece yanda, boyu yaklaşık 5-7 x 7-10 derece.
- "Beynin boyuyor": dolgu (filling-in) olayının benzetmesi. Çevredeki desen ve renkle doldurulur.
- "Biri diğerinin açığını kapatıyor": iki gözün kör noktaları görüş alanında farklı yerlere düşer.
- Kaynakların yalnız arama özetleri görüldü: https://en.wikipedia.org/wiki/Blind_spot_(vision) , https://pmc.ncbi.nlm.nih.gov/articles/PMC8568268 , https://www.yorku.ca/eye/blndspo2.htm
- Göz kesiti, hücreler ve beyin karakteri çizgi film ölçeğindedir.
