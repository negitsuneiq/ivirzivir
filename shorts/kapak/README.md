# Küçük resimler (1080x1920)

`cek.js`: bir sahneden yazısız, saydam PNG çeker (`G=1080 node cek.js <video klasörü> <modül.js> <fonksiyon> '<ifade>' <t,..> cikti%.png`).
`kapak.js`: çekilen katmanları (`kab0`, `dip0`, `leg0`, `leg1`, `a0`) yazı ve ışıkla birleştirir.
`kapak_nisanci.js`: aynı iş, nişancı videosu için (`nn0`, `nd0`).
Çıktılar: `01-internet-kablosu/kapak.jpg`, `04-bacak-sallama/kapak.jpg`, `05-keskin-nisanci/kapak.jpg`.
`kapak_uc.js`: baraj (`kb.jpg`, 65. sn), yapay zekâ (`ky.jpg`, 3,3. sn) ve vantilatör (`kv.jpg`, 5,8. sn) kapakları. Kareler, `main.js` içindeki `c.hud(t);caption(t);begen(g,t);` satırı çıkarılmış kopyadan alınır.
