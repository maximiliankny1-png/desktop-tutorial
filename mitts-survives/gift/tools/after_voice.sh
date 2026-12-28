#!/bin/bash
# after voice.py: real timeline, audio, stem for promos, spacing lint (two halves in parallel)
cd "$(dirname "$0")/.."; . /opt/cbenv/bin/activate; mkdir -p out
python timeline.py > timeline.log 2>&1 || exit 1; node render.js events > events.json; STEM=stem.wav python sound.py audio.wav events.json > sound.log 2>&1 || exit 1
(LT0=0 LT1=300 node render.js lint 0.5 > lintA.json & LT0=300 LT1=700 node render.js lint 0.5 > lintB.json & wait)
echo A; python3 space.py lintA.json; echo B; python3 space.py lintB.json
