#!/usr/bin/env bash
# render stills at the given times and tile them into one sheet:  bash tools/peek.sh 1.5,9,20 out.jpg [cols]
cd "$(dirname "$0")/.."; rm -rf stills; node render.js stills "$1" 2>&1 | grep -v "^$" | head -5
python3 - "$2" "${3:-3}" <<'P'
import sys, glob; from PIL import Image
fs = sorted(glob.glob("stills/s_*.jpg"), key=lambda f: float(f[9:-4])); cols = int(sys.argv[2]); W, H = 800, 450
g = Image.new("RGB", (W * cols, H * ((len(fs) + cols - 1) // cols)))
for i, f in enumerate(fs): g.paste(Image.open(f).resize((W, H)), ((i % cols) * W, (i // cols) * H))
g.save(sys.argv[1], quality=85)
P
