# Ortak araçlar

- `hiza.py KLASÖR`: ElevenLabs'ten gelen tek parça anlatımı (`ses/el.mp3`) `metin.txt` ile eşler; `ses/voice.wav` ve `timing.json` üretir. `faster-whisper` ister.
- `ev.js KLASÖR`: görüntü üretmeden `ev.json` (sahne zamanları) yazar.
- `kur.py`: baraj ve yapay zekâ videolarının `main.js` dosyasını `kurgu.js` ile kurar; iskelet olarak keskin nişancının `main.js` dosyasını kullanır, klasör adları çalışma alanına göredir.

Kanalın sesi: ElevenLabs, Fatih Yıldırım (`7VqWGAWwo2HMrylfKrcm`), model `eleven_v4`. Metin tek seferde okutulur; `[curious]` gibi yönergeler yalnız seslendirmeye gider, `metin.txt` içine yazılmaz.

Sıra: `hiza.py` → `node render.js all 1 4 30` → `mix.py` → ffmpeg.
