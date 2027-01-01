# Meraklı Öğreticiniz: YouTube Shorts kanalı

Bu depo, Türkçe YouTube Shorts kanalı "Meraklı Öğreticiniz"in videolarını üretir. Günlük hayattaki ya da mühendislikteki şaşırtıcı şeyleri 1 dakikada anlatır. Maskot: **Kürdan**, bir gözü dişli çark olan gözlüklü kirpi, sarı zemin.

- Yeni video, seslendirme yenileme, kapak veya düzeltme: önce `shorts-yap` becerisini aç.
- Ne yapıldı, ne yayında, başlık ve etiketler: [shorts/VIDEOLAR.md](shorts/VIDEOLAR.md). Yeni konu önermeden önce oku, her teslimde ve yayın haberinde güncelle.

## Kanal sahibiyle konuşma

- Türkçe, kısa ve sade yaz; teknik terim kullanma.
- Fikir söylediğinde iyice düşün. Yanlış geliyorsa açıkça uyar; memnun etmek için onaylama. Tahminle veriyi ayır.
- Alt ajan çalıştırmaya izin verdi: büyük videolarda sahneleri ve müziği ajanlara böl.

## Her videoda geçerli kurallar

1. **Biçim:** Yalnız Shorts. 1080x1920, 30 fps, en fazla 1,5 dakika (tercihen 45-75 sn). Three.js animasyonu.
2. **Bize özgü:** Verilen Reels/Shorts yalnız fikir kaynağıdır. Metin, sahne sırası, benzetmeler, görüntü ve müzik baştan üretilir. Başkasının görüntüsü, sesi, müziği, logosu kullanılmaz; ayırt edici sahneleri de taklit edilmez.
3. **Ses:** ElevenLabs, Fatih Yıldırım (`7VqWGAWwo2HMrylfKrcm`), model `eleven_v4`. Başka ses kullanma.
4. **İşaretler:** 8. saniyede "Abone ol", 10. saniyede "Beğenmeyi unutma". `begen.js` ikisini de çizer. Shorts düğmelerine ve altyazıya değmez.
5. **Doğruluk:** Her sayı ve iddia kaynağa bakılarak yazılır. Tartışmalıysa metin bunu belli eder ("bazı yerlerde", "vurduğunu söyledi"). Kaynaklar ve sadeleştirmeler videonun README'sine yazılır.
6. **Uygunluk:** Kan, ceset, vurulan insan, gerçek kişi yüzü yok. Sağlık konusunda tedavi iddiası yok, kaynak açıklamaya yazılır.
7. **Teslim:** mp4 + kapak + başlık + açıklama + hashtag + etiketler birlikte, sohbete dosya olarak. Yüklerken yapay zekâ sorusuna "Evet" denmesini hatırlat.
8. **Kayıt:** Kaynaklar, `ses/el.mp3`, kapak ve README depoya; mp4 ve kareler depoya girmez.
9. **Ana dala aktarma:** Kanal sahibi, her video bitince işin ana dala aktarılmasını istedi (31 Aralık 2026). Yeni sohbetler oradan başlar.
10. **Yorum çağrısı (1 Ocak 2027):** Her videoda izleyiciye yorum yazdıracak, konudan çıkan, kısa cevaplı bir soru olsun ("Kaç santimde kayboldum?"). Videonun sonunda sonraki video için fikir istenir. Hazır örnek: `shorts/12-kor-nokta/kurgu.js` içindeki `yaz` (yazılan yorum balonu).

## Her video farklı olsun

Yeni videoya başlamadan önce son 3 videonun **anlatım, açılış, süre, görsel ve final** türüne bak ([shorts/VIDEOLAR.md](shorts/VIDEOLAR.md), "Biçim karşılaştırması"). Yenisinde bunlardan **en az ikisi** farklı olsun. Senaryo kalıbını tekrar kullanma.

## Konu ve yayın

- "Görmediğimiz dev bir şey bozulursa ne olur?" türü konular denenmeye değer: kopan internet kablosu ilk günlerin en çok izleneniydi (tek örnek, kesin kural değil).
- İlk 2 saniye soruyu ya da şaşırtıcı görüntüyü vermeli; cevap başlıkta söylenmez.
- **Kürdan (1 Ocak 2027'den beri):** Kanal sahibi, hikâyeleri Kürdan'ın anlatmasını istedi. Sesi Fatih'tir. Olayı anlatırken başına gelir: kendi dener, çuvallar, sonra doğrusunu öğreniriz. 3D hâli hazır: `kurdan.js` (`yeni.sh` her yeni videoya koyar). Rolü ve anlatım biçimi her videoda değişsin; gerçek kişileri küçük düşürmesin, şaka hep kendi üstüne olsun.
- Kanal sahibinin beğendiği hız: 1-3 saniyede bir görüntü değişimi, her bilgi bir aksilikle gelir, kısa büyük yazılar. Başka kanalların karakteri ve sahneleri taklit edilmez; örnek verilirse "geliştir, kopyalama" dedi.
- Yayın planı: günde bir video; ilk günlerde kanal dolsun diye bazen iki. Mevsimlik konu mevsimini bekler.
- "Abone ol"un 8. saniyede olması denemedir. İzleyici tutma grafiğinde 8-14. saniyede belirgin düşüş görülürse sona taşımayı öner.
- YouTube para kazanma şartları değişiyor. Söylemeden önce güncel sayfaya bak: https://support.google.com/youtube/answer/72851 . Kopya ve seri üretim içerik kuralı: https://support.google.com/youtube/answer/1311392

## Gizlilik

Bu depo **herkese açık**. API anahtarı, giriş kodu, e-posta, gelir ve Studio'nun özel verileri hiçbir dosyaya yazılmaz. Anahtar sohbette de istenmez; ElevenLabs bağlantısı claude.ai bağlayıcısıyla çalışır.
