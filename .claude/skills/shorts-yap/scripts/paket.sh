#!/usr/bin/env bash
# paket.sh KLASOR CIKIS.mp4 : f/ kareleri + mix.wav -> yayın dosyası (KLASOR içine)
set -euo pipefail
cd "$1"; N=$(ls f | wc -l); B=$(python3 -c "import json;print(round(json.load(open('timing.json'))['dur']*30))")
[ "$N" = "$B" ] || { echo "HATA: $N kare var, $B olmalı. Görüntü üretimi bitmemiş."; exit 1; }
ffmpeg -v error -y -framerate 30 -i f/%05d.jpg -i mix.wav -c:v libx264 -preset fast -crf 22 -maxrate 7M -bufsize 14M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2.yarim.mp4"
mv "$2.yarim.mp4" "$2"; ls -la "$2"
