#!/usr/bin/env bash
# Build THE GIFT:  bash make.sh out/gift.mp4      (voices must be done: python voice.py)
# chunks are cached in seg/ so a restart only redoes what is missing:  rm -rf seg  to force a full re-render
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$HERE"; OUT="$(realpath -m "$1")"; CH=4800
python3 timeline.py
node render.js events > events.json
python3 sound.py audio.wav events.json
TOTAL=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['total']*60))")
mkdir -p seg; N=$(( (TOTAL + CH - 1) / CH ))
for ((i = 0; i < N; i++)); do echo "$i"; done | xargs -P "${WORKERS:-4}" -I{} bash -c 'i={}; f=$((i*'$CH')); t=$((f+'$CH')); [ -s seg/c$(printf %03d $i).mp4 ] || node render.js range $f $t seg/c$(printf %03d $i).tmp.mp4 && mv -f seg/c$(printf %03d $i).tmp.mp4 seg/c$(printf %03d $i).mp4 2>/dev/null || true'
for ((i = 0; i < N; i++)); do echo "file '$HERE/seg/c$(printf %03d $i).mp4'"; done > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy seg/full.mp4
ffmpeg -v error -y -i seg/full.mp4 -i audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 3850k -maxrate 8000k -bufsize 16000k -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false" -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart "$OUT"
ls -la "$OUT"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
