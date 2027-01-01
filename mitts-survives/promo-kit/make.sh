#!/usr/bin/env bash
# promo-kit/make.sh <dir> <n> [workers] : plan, pictures, sound, mux, check -> <dir>/out/promo<n>.mp4
set -euo pipefail; D=$1; n=$2; PY=/opt/cbenv/bin/python; export NODE_PATH=$(npm root -g); K="$(dirname "$0")"; mkdir -p $D/out
$PY $K/plan.py $D $n; [ -n "${SKIPV:-}" ] || node $K/render.js video $D $n $D/out/v$n.mp4 ${3:-3}; $PY $K/mix.py $D $n $D/out/a$n.wav
ffmpeg -nostdin -v error -y -i $D/out/v$n.mp4 -i $D/out/a$n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart $D/out/promo$n.mp4
$PY $K/check.py $D $n $D/out/promo$n.mp4
