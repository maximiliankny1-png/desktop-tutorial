#!/bin/bash
# after voice.py: real timeline, audio, stem for promos, spacing lint (two halves in parallel)
cd "$(dirname "$0")/.."; . /opt/cbenv/bin/activate; mkdir -p out
python timeline.py > timeline.log 2>&1 || exit 1; node render.js events > events.json; STEM=stem.wav python sound.py audio.wav events.json > sound.log 2>&1 || exit 1
(LT0=0 LT1=270 node render.js lint 0.5 > lintA.json & LT0=270 LT1=540 node render.js lint 0.5 > lintB.json & LT0=540 LT1=840 node render.js lint 0.5 > lintC.json & wait)
for x in A B C; do echo $x; python3 space.py lint$x.json; done
