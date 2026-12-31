#!/usr/bin/env bash
# kur.sh : yeni oturumda bir kez. shorts/.ortam içine three.js, Python (hizalama, müzik) ve yt-dlp kurar. Tekrar çalıştırmak zararsız.
set -euo pipefail
R="$(cd "$(dirname "$0")/../../../.." && pwd)"; O="$R/shorts/.ortam"; mkdir -p "$O"; cd "$O"
[ -d node_modules/three ] || { [ -f package.json ] || echo '{"private":true}' > package.json; npm i --silent three@0.188.0; }
[ -x py/bin/python ] || python3 -m venv py
py/bin/python -c 'import faster_whisper,numpy,scipy' 2>/dev/null || py/bin/pip -q install faster-whisper numpy scipy
py/bin/python -c 'import yt_dlp' 2>/dev/null || py/bin/pip -q install "yt-dlp[default,curl-cffi]"
I=/usr/share/fonts/opentype/inter
[ -f $I/Inter-Black.otf ] || { echo "Inter yazı tipi yok, kuruluyor"; apt-get install -y -q fonts-inter >/dev/null; }
cp "$(find /usr/share/fonts -name Inter-Black.otf | head -1)" font.otf; cp "$(find /usr/share/fonts -name Inter-ExtraBold.otf | head -1)" font8.otf
echo "TAMAM: $O"
