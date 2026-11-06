#!/usr/bin/env bash
# Build a Dead City part:  bash make.sh part1 out.mp4   (WORKERS=4, AUDIO=1 rebuilds the audio first)
set -euo pipefail
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SRC/$1"; OUT="$(realpath -m "$2")"; WORKERS="${WORKERS:-4}"
[ "${AUDIO:-0}" = 1 ] && python3 build_audio.py
[ -d map ] && [ ! -d map/frames ] && { mkdir -p map/frames; ffmpeg -v error -y -i map/*.map.mp4 -vf scale=720:1280 -q:v 3 map/frames/f_%03d.jpg; }
if [ "${WIDE:-0}" = 1 ]; then TOTAL=$(WIDE=1 node ../render.js storyend | awk '{print $4}'); export WIDE=1; else TOTAL=$(node ../render.js count | awk '{print $3}'); fi
SEG=seg; [ "${WIDE:-0}" = 1 ] && SEG=seg_wide; rm -rf $SEG; mkdir -p $SEG; per=$(( (TOTAL + WORKERS - 1) / WORKERS )); pids=()
for ((w = 0; w < WORKERS; w++)); do node ../render.js range $((w * per)) $(((w + 1) * per)) $SEG/c$w.mp4 > $SEG/log$w.txt 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
for ((w = 0; w < WORKERS; w++)); do echo "file '$PWD/$SEG/c$w.mp4'"; done > $SEG/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $SEG/list.txt -c copy $SEG/silent.mp4
if [ "${WIDE:-0}" = 1 ]; then  # story only: drop the recap ("last time"), the title card and the end card, picture and sound together
  KEEP=$(WIDE=1 node ../render.js keep)
  SEL=$(python3 -c "import json;print('+'.join(f'between(t,{a:.4f},{b-1/60:.4f})' for a,b in json.loads('$KEEP')))")
  KD=$(python3 -c "import json;print(sum(b-a for a,b in json.loads('$KEEP')))"); FO=$(python3 -c "print(max(0,$KD-.6))")
  ffmpeg -v error -y -i $SEG/silent.mp4 -i audio.wav -filter_complex "[0:v]select='$SEL',setpts=N/30/TB[v];[1:a]aselect='$SEL',asetpts=N/SR/TB,afade=t=out:st=$FO:d=0.6[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p -r 30 -c:a pcm_s16le "$OUT"
else
  ffmpeg -v error -y -i $SEG/silent.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
fi
echo "done: $OUT"
