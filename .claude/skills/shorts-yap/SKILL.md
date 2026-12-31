---
name: shorts-yap
description: Produce a finished Turkish YouTube Short for the channel Meraklı Öğreticiniz, from a Reels/Shorts link or an idea to mp4, cover, title and tags. Use whenever the user sends a video link or topic for a new video, says "video yap", "bize özgü yap", "sesini yenile", "kapak yap", or asks to fix, re-voice or re-render an existing channel video.
---

# Shorts üretimi

Kanal kuralları kökteki `CLAUDE.md` içinde, yapılanlar `shorts/VIDEOLAR.md` içinde: ikisini de oku. Aşağıda `A=.claude/skills/shorts-yap/scripts`, `P=shorts/.ortam/py/bin`, `D=shorts/NN-ad`; komutlar depo kökünden çalışır.

## 0. Kurulum (her yeni oturumda)

    $A/kur.sh

Neon için `neon-duyu` becerisinin `check` adımı; yeni oturumda kanal sahibinin Google girişi gerekebilir. ElevenLabs araçları yoksa ToolSearch ile yükle; bağlantı kopuksa kanal sahibinden claude.ai bağlayıcılarından yeniden bağlamasını iste, anahtar isteme.

## 1. Kaynağı izle

Bağlantı geldiyse yeni, boş bir geçici klasöre indir, karelerine bak, Neon'a dinlet:

    $P/yt-dlp --js-runtimes node -f "bv*+ba/b" --merge-output-format mp4 -o v.mp4 "URL"

Instagram bazen ilk denemede vermez, 2-3 kez dene. Fikri al; kendine has sahnelerini bir "yapma" listesine yaz.

## 2. Araştır ve metni yaz

- Önce `shorts/VIDEOLAR.md` içindeki "Biçim karşılaştırması"nın son 3 satırına bak. Anlatım, açılış, süre, görsel ve finalden en az ikisi üçünden de farklı olsun; seçimini yazmadan önce belirle. Eski senaryonun iskeletini kullanma.
- Her sayı için kaynak aç. Yalnız özet ya da arama sonucu gördüysen README'ye öyle yaz.
- Yaklaşık 2 kelime = 1 sn (60 sn için 120 kelime). Süre konuya göre değişsin, 90 sn'yi geçmesin. Her satır bir sahne.
- İlk satır kanca olsun ama türü değişsin: soru, iddia, olayın tam ortası, bir an, bir karşılaştırma. Final de değişsin: özet, ters köşe, hikâye sonu, çağrı, açık soru.
- Kısa, konuşur gibi cümleler. Sayılar yazıyla ("bin yüz tonluk"), kısaltma yok.
- Dil ve cümle uzunluğu örneği (kalıp olarak değil): `shorts/06-baraj/metin.txt`, `shorts/07-yapay-zeka/metin.txt`.

Sonra `$A/yeni.sh NN-ad` ve metni `$D/metin.txt` içine koy.

## 3. Seslendir

Aynı metni duygu yönergeleriyle `$D/ses/okuma.txt` içine yaz: `[curious]`, `[energetic]`, `[confident]`, `[surprised]`, `[warmly]`, `[serious]`, `[softly]` (örnek: `shorts/06-baraj/ses/okuma.txt`). Yönergeler `metin.txt` içine girmez, altyazıda çıkar.

1. `creative_generate_speech`: `model_id: eleven_v4`, `voice_id: 7VqWGAWwo2HMrylfKrcm`, `generations_count: 1`, `prompt`: okuma.txt'nin tamamı, tek seferde. Yaklaşık 400-600 kredi. **Yanıt gecikirse çağrıyı tekrarlama**, yeniden ücret yazar.
2. `creative_get_flow_run_status` ile bekle, `media[0].url` adresini `$D/ses/el.mp3` olarak indir.
3. `$P/python $A/hiza.py $D` → `voice.wav`, `timing.json`. Yazıyla yazılmış sayıların `tahmini:` çıkması normaldir. `oran` 0,95'in altındaysa ya da başka kelimeler tahminiyse metinle sesi karşılaştır.
4. Neon'a dinlet: yanlış okunan kelime var mı?

## 4. Sahneler

[sahne.md](sahne.md) dosyasını oku. Her modül (3-5 sahne) bir alt ajana verilebilir: ona sahne.md yolunu, doğru bilgileri, "yapma" listesini ve fonksiyon listesini ver. En fazla 5-6 ajan; bilgisayar 4 çekirdekli.

`kurgu.js` sahneleri kelimelere bağlar. Sonra:

    node $A/birlestir.js $D && node $A/ev.js $D
    (cd $D && node render.js test 1,5,9 .3)        # deneme kareleri: t/

Her satırdan en az bir kareye gözünle bak. Yazılar çakışıyor mu, ekrandaki söz anlatımla aynı mı, 8-14. saniyede işaretin altında önemli bir şey var mı?

## 5. Müzik ve efekt

[ses.md](ses.md) dosyasını oku. `mix.py` her videoya özeldir; bir ajana verilebilir. Görüntüden önce başlayabilir.

## 6. Üret

    (cd $D && node render.js all 1 4 30 > r.out 2>&1)      # arka planda; 60 sn video ~10-20 dk
    (cd $D && ../.ortam/py/bin/python mix.py)
    $A/paket.sh $D ad.mp4
    $A/kontrol.sh $D ad.mp4                                # arka planda; Neon denetimi dahil

`render.js` var olan kareleri atlar. Bir sahneyi değiştirince yalnız o saniyelerin `f/` karelerini sil (kare = saniye × 30) ve yeniden çalıştır. 4 işçi yaklaşık 10 GB bellek ister; aynı anda ikinci üretim başlatma.

## 7. Denetle

- Süre `timing.json` ile aynı, ses −14 LUFS ±0,5, tepe −1 dB altında.
- `son.jpg` tablosuna ve 8,5 / 9,3 / 10,6 / 12. saniyelere bak.
- Neon'un her iddiasını kareyle ya da ölçümle doğrula; yanılabiliyor. Hedef en az 8/10. Düzelttiğin sahneyi yeniden kontrol et.

## 8. Kapak

    (cd $D && TEMIZ=1 node render.js test 65 1)
    node $A/kapak.js $D/t/000.jpg $D/font.otf $D/kapak.jpg "İÇİ TAŞ" "DOLU!" "SU NEDEN AKIP GİTMİYOR?"

En etkileyici, tek konulu kareyi seç. En çok 2+2 kelime, telefonda küçükken okunmalı. Kapağa bak; konu yazının altında kalıyorsa yakınlık, x, y ile kaydır.

## 9. Teslim et ve kaydet

1. SendUserFile ile mp4 ve kapak. Altına başlık (merak uyandırır, cevabı vermez, 60 karakterden kısa), 1-2 cümle açıklama, 4-5 hashtag (`#shorts` dahil), 6-8 etiket. Bilinen kusurları söyle.
2. `$D/README.md`: süre, dosyalar, doğruluk notları, kaynaklar.
3. `shorts/VIDEOLAR.md`: liste satırı, biçim karşılaştırması satırı ve başlık bölümü.
4. Commit ve push. Sonra ana dala aktar (kanal sahibinin kalıcı isteği): `B=$(gh api repos/{owner}/{repo} -q .default_branch)`, `git fetch origin $B`, `git merge --no-edit FETCH_HEAD`, `git push origin HEAD:$B`. Zorla gönderme (force) yok; çakışma olursa kanal sahibine söyle. Oturum kapanınca mp4 kaybolur; kanal sahibine indirmesini hatırlat.

## Eski bir videoyu düzeltmek

- 06 ve 07: klasöre `node_modules` bağı ve yazı tiplerini koy (`ln -s ../.ortam/node_modules`, `cp ../.ortam/font*.otf`), `ses/el.mp3` ile 3.3'ten başla. `main.js` hazırdır; bu ikisinde `cati.js` yok, değişikliği `main.js`'te yap.
- 03 ve 05: aynı yol, `main.js` elle yazılmıştır; `ev.js` yerine `render.js` `ev.json` üretir.
- 01, 02, 04: eski sesle. Yeniden seslendirilecekse `okuma.txt` yazılır, sonra aynı yol.
- Yalnız hazır mp4 varsa işaretler için `begeni-isareti` becerisi.

## Bilinen tuzaklar

- Ses, metindeki sözü değiştirdiyse ekrandaki etiketi de değiştir ("çatlar" / "KIRILIR" hatası yaşandı).
- Büyük başlık ile sahne içi yazı üst üste binebilir; etiketi 1 sn geciktirmek yeter.
- Kesilmiş deneme kopyasını Neon'a verirsen "aniden bitiyor" der.
- ffmpeg bitmeden mp4'e bakma; `paket.sh` bu yüzden önce `.yarim.mp4` yazar.
