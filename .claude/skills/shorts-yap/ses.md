# Müzik ve efekt (`mix.py`)

Başlangıç için en yakın havadaki `shorts/NN-*/mix.py` dosyasını kopyala (karışım ve ses düzeyi bölümü aynı kalabilir), ezgiyi, çalgıyı ve efektleri bu videoya göre yeniden yaz. Çalıştırma: `../.ortam/py/bin/python mix.py`.

Yalnız mix.py yazılır (numpy/scipy, hazır ses/örnek/indirme yok, bilinen melodi yok). Kullanım ve çıktı: `python mix.py [ev.json timing.json ses/voice.wav mix.wav]` → 48 kHz stereo mix.wav + mix_fon.wav.
- Olay zamanları ev.json'dan ADIYLA okunur (sabit saniye yazma). Anlamları kurgu.js'te. SHOTS = kesme anları. "Abone ol" 8,75. sn'de, beğeni 10,95. sn'de basılır: orada çok hafif, yumuşak bir "tık" olabilir (eski videolarda yalnız ikincisi var).
- Gerçek ses kaydı ses/voice.wav henüz yoksa `python mix.py ev.json timing.json - deneme.wav` ile sadece fon üret (bunu destekle).
- Ses anlaşılırlığı önce gelir: konuşurken müzik/efekt kısılır (yan zincir), ses-fon farkı konuşma sırasında ~17-20 dB; toplam −14 LUFS ±0,5, tepe ≤ −1 dBFS, son 1 sn yumuşak biter, satır aralarında fon hafif yükselir.
- Efektler yumuşak, gerçekçi, sahneyle uyumlu; tiz/cızırtılı/ani yok. Müzik bölüm bölüm duyguyu izlesin.
- Sen duyamazsın: ebur128 (`-nostats`, framelog=quiet), spektrogram ve bölüm bölüm düzeylerle denetle; ayrıca NEON_TIMEOUT=100 .claude/skills/neon-duyu/scripts/neon.sh ask "SORU" dosya.mp3 ile en çok 2-3 kez dinlet, dediğini ölçümle doğrula.
- mix.py 60 sn altında bitsin. Başka dosyayı değiştirme, git'e dokunma, alt ajan açma. Sonda kısa Türkçe rapor.
