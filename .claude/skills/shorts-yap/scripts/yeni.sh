#!/usr/bin/env bash
# yeni.sh 08-asansor : shorts/08-asansor klasörünü kalıptan açar (önce kur.sh)
set -euo pipefail
[ $# = 1 ] || { sed -n 2p "$0"; exit 2; }
A="$(cd "$(dirname "$0")/.." && pwd)"; R="$(cd "$A/../../.." && pwd)"; D="$R/shorts/$1"
[ ! -e "$D" ] || { echo "HATA: $D zaten var"; exit 1; }
[ -d "$R/shorts/.ortam/node_modules/three" ] || { echo "HATA: önce kur.sh"; exit 1; }
mkdir -p "$D/ses"; cp "$A"/kalip/* "$D/"; cp "$A/../begeni-isareti/scripts/begen.js" "$D/"
ln -s ../.ortam/node_modules "$D/node_modules"; cp "$R/shorts/.ortam/"font*.otf "$D/"
echo "TAMAM: $D"
