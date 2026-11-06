#!/usr/bin/env bash
# The full Dead City story as one 16:9 YouTube video: every part rendered WIDE (scenery extends sideways, no part tag),
# each part without its recap, title card and end card (one continuous story), then joined.   bash make_long.sh out.mp4
set -euo pipefail
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; OUT="$(realpath -m "$1")"; TMP="$SRC/_long"; mkdir -p "$TMP"
: > "$TMP/list.txt"; : > "$TMP/chapters.txt"; T=0
TITLES=("" "The Streets" "The Pharmacy" "The Bridge" "The Signal" "Theo's Secret" "The Door" "Dawn")
for n in 1 2 3 4 5 6 7; do
  [ -s "$TMP/p$n.mov" ] || WIDE=1 bash "$SRC/make.sh" part$n "$TMP/p$n.mov"
  echo "file '$TMP/p$n.mov'" >> "$TMP/list.txt"
  printf '%s Part %s: %s\n' "$(python3 -c "t=int($T);print(f'{t//60}:{t%60:02d}' if t<3600 else f'{t//3600}:{t%3600//60:02d}:{t%60:02d}')")" "$n" "${TITLES[$n]}" >> "$TMP/chapters.txt"
  T=$(python3 -c "print($T + float('$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP/p$n.mov")'))")
done
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c:v libx264 -preset slow -crf 18 -tune grain -maxrate 9M -bufsize 18M -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
cp "$TMP/chapters.txt" "${OUT%.mp4}.chapters.txt"; cat "$TMP/chapters.txt"; echo "done: $OUT"
