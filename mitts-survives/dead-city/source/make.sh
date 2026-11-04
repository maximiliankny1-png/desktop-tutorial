#!/usr/bin/env bash
# Build a Dead City part:  bash make.sh part1 out.mp4   (WORKERS=4, AUDIO=1 rebuilds the audio first)
set -euo pipefail
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SRC/$1"; OUT="$(realpath -m "$2")"; WORKERS="${WORKERS:-4}"
[ "${AUDIO:-0}" = 1 ] && python3 build_audio.py
[ -d map ] && [ ! -d map/frames ] && { mkdir -p map/frames; ffmpeg -v error -y -i map/okafor.map.mp4 -vf scale=720:1280 -q:v 3 map/frames/f_%03d.jpg; }
TOTAL=$(node ../render.js count | awk '{print $3}')
rm -rf seg; mkdir -p seg; per=$(( (TOTAL + WORKERS - 1) / WORKERS )); pids=()
for ((w = 0; w < WORKERS; w++)); do node ../render.js range $((w * per)) $(((w + 1) * per)) seg/c$w.mp4 > seg/log$w.txt 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
for ((w = 0; w < WORKERS; w++)); do echo "file '$PWD/seg/c$w.mp4'"; done > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy seg/silent.mp4
ffmpeg -v error -y -i seg/silent.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
echo "done: $OUT"
