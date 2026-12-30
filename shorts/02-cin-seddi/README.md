# Short 02: Çin Seddi'ni ortadan kesersen

57 saniye, 1080x1920, 30 fps. Kurulum ve üretim adımları [ilk videoyla](../01-internet-kablosu/README.md) aynı; ses temposu `python clip.py 1.0`.

- `ortak.js`: gökyüzü, ışık, tuğla, toprak ve insan modelleri. `duvar.js`: kesit, kalıp, çöl. `kule.js`: kule, duman, top, kapı. `harc.js`: harç, tekne, kristaller. `main.js`: kurgu ve yazılar.
- `dene.js`: tek sahneyi hızlıca dener.
- `render.js` her işçiye ayrı tarayıcı açar. Tek tarayıcıda bütün sayfalar aynı grafik sürecini paylaşır ve tek çekirdek kullanılır. 4 işçi yaklaşık 10 GB bellek ister.

## Doğruluk notları

- "İçinden toprak çıkar": Ming döneminin tuğla kaplı birçok bölümü için doğru; moloz taş dolgulu bölümler de var. Ekranda belirtiliyor.
- Pirinçli harç her bölümde yok, bazı incelemelerde bulunmadı. Bu yüzden "bazı yerlerde", "bazı ustalar".
- Duman ve top kuralı (100, 500, 1.000 düşman) Ming dönemine ait; modern aktarımlardan alındı, asıl metin görülmedi.
- 1644: Wu Sangui, Shanhai Geçidi'ni Qing ordusuna açtı.
- Kurt tezeği iddiası doğrulanamadığı için kullanılmadı.

Kaynaklar: [Built Heritage](https://link.springer.com/article/10.1186/s43238-022-00047-z) (yapı), [ScienceDaily](https://sciencedaily.com/releases/2010/05/100530093704.htm) (pirinçli harç), [Scientific Reports](https://link.springer.com/article/10.1038/s41598-022-27071-4) (kamışlı Han duvarı), [TravelChinaGuide](https://www.travelchinaguide.com/china_great_wall/construction/tower/) (işaret kuralı), [Shanhai Geçidi Muharebesi](https://en.wikipedia.org/wiki/Battle_of_Shanhai_Pass).
