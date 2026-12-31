# Short 03: Vantilatör odanı soğutmaz

50 saniye, 1080x1920, 30 fps. Kurulum ve üretim adımları [ilk videoyla](../01-internet-kablosu/README.md) aynı; görüntü `node render.js all 1 4 30` (ölçek, işçi, fps).

- `evortak.js`: vantilatör modeli ve hava akışı çizgileri. `oda.js`: apartman dairesi. `yakin.js`: motor, ter, pencere yakın çekimleri. `main.js`: kurgu ve yazılar.

## Doğruluk notları

- 29° ve 22° örnek değerlerdir; ısınma miktarı da örnektir.
- Yöntem yalnızca dışarısı içeriden serinken işe yarar. Videoda söyleniyor.
- "Yarım metre geri çek": tek bir ölçüm videosunun özetine dayanıyor (yaklaşık 60 cm). En iyi mesafe vantilatöre göre değişebilir.

Kaynaklar: [energy.gov, vantilatörler](https://www.energy.gov/energysaver/fans-cooling), [energy.gov, doğal havalandırma](https://bsesc.energy.gov/energy-basics/natural-ventilation-and-cooling), [mesafe ölçümü tartışması](https://bbs.boingboing.net/t/the-best-place-to-put-a-fan/200674).

Fikir bir Instagram videosundan geldi; metin, görüntü, ses ve müzik baştan üretildi.

Abone (8. sn) ve beğeni (10. sn) işareti `main.js` içinde (`begen.js`).

Ses sonradan kanalın sesiyle (Fatih Yıldırım) yenilendi, bkz. [araclar](../araclar/README.md). `tts.py`, `clip.py`, `timing.py` ve `ses/` ilk sürüme aittir.
