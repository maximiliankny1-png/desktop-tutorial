#!/usr/bin/env bash
# Render a Mitts Explains episode: run from the episode folder:  bash <skill>/engine/make.sh out.mp4   (WORKERS=4)
set -euo pipefail
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)/mitts-survives/dead-city/source/render.js"
OUT="$(realpath -m "$1")"; WORKERS="${WORKERS:-4}"
TOTAL=$(node "$R" count | awk '{print $3}'); rm -rf seg; mkdir -p seg; per=$(( (TOTAL + WORKERS - 1) / WORKERS )); pids=()
for ((w = 0; w < WORKERS; w++)); do node "$R" range $((w * per)) $(((w + 1) * per)) seg/c$w.mp4 > seg/log$w.txt 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
for ((w = 0; w < WORKERS; w++)); do echo "file '$PWD/seg/c$w.mp4'"; done > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy seg/silent.mp4
ffmpeg -v error -y -i seg/silent.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=${LUFS:--14}:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
# the detail pass's film grain makes the stream very large (ep4: 269 MB for 90 s); CRF=25 re-encodes the result (ep4: 32 MB)
if [ -n "${CRF:-}" ]; then ffmpeg -v error -y -i "$OUT" -c:v libx264 -preset slow -crf "$CRF" -pix_fmt yuv420p -c:a copy -movflags +faststart seg/crf.mp4 && mv seg/crf.mp4 "$OUT"; fi
echo "done: $OUT"
