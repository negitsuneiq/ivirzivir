#!/usr/bin/env bash
# ekle.sh GIRIS.mp4 CIKIS.mp4 [beğeni saniyesi=10, abone 2 sn önce] [yatay=0] [dikey=0]   (yatay/dikey: 1080x1920'ye göre piksel kaydırma)
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2p "$0"; exit 2; }
G=$1; C=$2; T=${3:-10}; X=${4:-0}; Y=${5:-0}; M="$(cd "$(dirname "$0")/.." && pwd)/begeni.mov"
[ "$(realpath -m "$G")" != "$(realpath -m "$C")" ] || { echo "HATA: çıkış dosyası girişle aynı olamaz"; exit 2; }
IFS=, read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$G")
S=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$G")
awk -v w="$W" -v h="$H" 'BEGIN{r=w/h;exit !(r>.55&&r<.575)}' || { echo "HATA: video 9:16 dikey değil (${W}x${H})"; exit 1; }
awk -v s="$S" -v t="$T" 'BEGIN{exit !(t>=2&&s>=t+3.6)}' || { echo "HATA: video ${S} sn, işaret ${T}. saniyede sığmıyor"; exit 1; }
A=$(awk -v t="$T" 'BEGIN{print t-2}')  # abone işareti beğeniden 2 sn önce başlar
ffmpeg -v error -y -i "$G" -itsoffset "$A" -i "$M" -filter_complex "[1:v]scale=$W:$H[b];[0:v][b]overlay=x=$X*$W/1080:y=$Y*$H/1920:eof_action=pass:format=auto,format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -preset fast -crf 19 -maxrate 16M -bufsize 32M -c:a copy -movflags +faststart "$C"
echo "TAMAM: $C"
