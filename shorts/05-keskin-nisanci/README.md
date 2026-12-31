# Short 05: Dürbünsüz keskin nişancı

72 saniye, 1080x1920, 30 fps. Kurulum ve üretim adımları [ilk videoyla](../01-internet-kablosu/README.md) aynı; görüntü `node render.js all 1 4 30` (ölçek, işçi, fps).

- `orman.js`: karlı orman, asker kolu, nişancı. `tufek.js`: tüfek modeli. `detay.js`: dürbün, nişangâh, nefes, kar bulutu. `ic.js`: defter, köy, hastane, çiftlik. `main.js`: kurgu ve yazılar.
- Kan, ceset, vurulan insan ve gerçek kişinin yüzü gösterilmez.

## Doğruluk notları

- Kaynaklar: [Warfare History Network](https://warfarehistorynetwork.com/article/finnish-sniper-simo-hayha/), [Kiddle](https://kids.kiddle.co/Simo_H%C3%A4yh%C3%A4), [MTV Uutiset](https://www.mtvuutiset.fi/artikkeli/tarkka-ampuja-simo-hayhan-muistivihko-loytyi-tunnustaa-500-uhria/6535246) (son ikisi ve Vikipedi yalnızca özet veya arama sonucu olarak görüldü). Birincil kaynak incelenmedi.
- "Yaklaşık beş yüz": kendi anı defterindeki sayı. Tümen komutanının raporunda tüfekle 219 geçiyor. Sayı tartışmalıdır, video bu yüzden "vurduğunu söyledi" der.
- "En ünlü keskin nişancı" bir yorumdur, ölçülmüş bir sıralama değildir.
- Önündeki kar: kaynak, karı yığıp sıkıştırdığını ve bunun namludan kalkan karı gizlediğini söylüyor. Su dökme anlatısına kaynak bulunamadı, kullanılmadı.
- Cesetler arasında bulunması ve gazeteye mektup yazması zayıf kaynaklı olduğu için videoda yok.
- 6 Mart 1940'ta yaralandı, 13 Mart'ta (barış günü) kendine geldi. 2002'de 96 yaşında öldü.
- Defterdeki çizgiler, köy ve hastane canlandırmadır.

Fikir bir Instagram videosundan geldi; metin, görüntü, ses ve müzik baştan üretildi.

`begen.js`: 8. saniyede "Abone ol", 10. saniyede "Beğenmeyi unutma" hatırlatması. Yeni videolarda dosyayı kopyala, `main.js` içinde altyazıdan sonra `begen(g,t)` çağır.

Ses sonradan kanalın sesiyle (Fatih Yıldırım) yenilendi, bkz. [araclar](../araclar/README.md). `tts.py`, `clip.py`, `timing.py` ve `ses/` ilk sürüme aittir.
