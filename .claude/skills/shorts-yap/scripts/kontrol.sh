#!/usr/bin/env bash
# kontrol.sh KLASOR VIDEO.mp4 : süre, ses düzeyi, kare tablosu (son.jpg) ve Neon denetimi. Neon 1-4 dk sürer, arka planda çalıştır.
set -euo pipefail
Z="$(cd "$(dirname "$0")/../.." && pwd)/neon-duyu/scripts/neon.sh"; cd "$1"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of csv=p=0 "$2"
ffmpeg -hide_banner -nostats -i "$2" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|Peak):" || true
ffmpeg -v error -y -i "$2" -vf "fps=1/2.6,scale=230:-1,tile=10x3" -frames:v 1 son.jpg
ffmpeg -v error -y -i "$2" -vf scale=720:-2 -c:v libx264 -preset veryfast -crf 27 -c:a copy neon.mp4
[ "${NEONSUZ:-}" ] || NEON_TIMEOUT=230 "$Z" ask "Bu dikey kısa videoyu yayın öncesi denetle. Saniyesiyle, kısa yaz: 1) Yazım hatası, taşan/üst üste binen yazı, 2) sesle altyazı veya görüntü uyuşmazlığı, yanlış okunan kelime, 3) görüntüde bozukluk, titreme, içinden geçen nesne, siyah kare, 4) müzik/efekt anlatımı bastırıyor mu, rahatsız eden ses var mı, 5) abone ve beğeni yazısı ne zaman çıkıyor, 6) 10 üzerinden puan ve en önemli tek düzeltme." neon.mp4
