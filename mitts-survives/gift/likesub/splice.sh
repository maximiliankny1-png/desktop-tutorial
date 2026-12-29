#!/usr/bin/env bash
# Put the like/subscribe break into the finished episode:  bash likesub/splice.sh out/gift.mp4     (after make.sh; needs seg/full.mp4 and audio.wav)
set -euo pipefail; cd "$(dirname "$0")/.."; OUT="$1"; T="${TMPDIR:-/tmp}"
[ -f likesub/lines.json ] || python likesub/voice.py
node likesub/render.js video likesub/clip.mp4 4
python likesub/audio.py audio.wav "$T/audio_like.wav"
F=$(python -c "import json;p=json.load(open('likesub/plan.json'));print(round(p['cut']*p['fps']))")
ffmpeg -v error -y -i seg/full.mp4 -i likesub/clip.mp4 -i "$T/audio_like.wav" -filter_complex "[0:v]split[a][b];[a]trim=end_frame=$F,setpts=PTS-STARTPTS[h];[b]trim=start_frame=$F,setpts=PTS-STARTPTS[t];[1:v]setpts=PTS-STARTPTS[m];[h][m][t]concat=n=3:v=1:a=0,fps=60[v]" -map "[v]" -map 2:a -c:v libx264 -preset medium -b:v 3850k -maxrate 8000k -bufsize 16000k -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false" -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart "$OUT"
ls -la "$OUT"
