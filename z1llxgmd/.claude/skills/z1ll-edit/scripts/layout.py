#!/usr/bin/env python3
"""Where is everything on the stream? (camera, handcam, gameplay, chat, GD % counter)

  python3 layout.py <id> grab [--at 0:20:00,1:10:00,2:30:00]
        -> frames/layout_1.jpg ... full-size frames with a labelled 100 px grid. Look at ONE of them.
        -> layout.json (template, if missing). Fill in rectangles as [x, y, w, h] in source pixels.
  python3 layout.py <id> check
        -> frames/layout_check.jpg: the rectangles drawn on a frame + the vertical Short built from them.
           Look at it. Fix layout.json until every box sits exactly on its thing.

layout.json keys:
  game     the gameplay area (16:9). Required.
  cam      Z1LL's facecam (null if not shown)      handcam   the handcam (null if not shown)
  swayycam Swayy's cam (null if not shown)          chat      the chat box (null if not shown)
  percent  the GD progress % text at the top of the gameplay (for OCR of deaths/new bests; null to skip)
  short_top "handcam" or "cam": which camera goes on top of the Shorts (default handcam, fallback cam)
  changes  optional: [{"from": "1:20:00", "game": [...], ...}] if the layout changes mid-stream
"""
import argparse
from zl import *
from compose import short_filter

ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('cmd', choices=['grab', 'check'])
ap.add_argument('--at'); a = ap.parse_args()
d = vod_dir(a.id); meta = load(d / 'meta.json'); src = d / meta['source']; W, H = meta['width'], meta['height']
F = FONTS / 'Montserrat800.ttf'

def grid():
    g = [f'drawgrid=w=100:h=100:t=1:c=yellow@0.35']
    for x in range(0, W, 200): g.append(f"drawtext=fontfile={F}:text='{x}':x={x+3}:y=3:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6")
    for y in range(200, H, 200): g.append(f"drawtext=fontfile={F}:text='{y}':x=3:y={y+3}:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6")
    return ','.join(g)

if a.cmd == 'grab':
    times = [tsec(x) for x in a.at.split(',')] if a.at else [meta['duration'] * f for f in (.15, .5, .85)]
    for i, t in enumerate(times, 1):
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.2f}', '-i', str(src), '-frames:v', '1', '-vf', grid(), '-q:v', '3', str(d / 'frames' / f'layout_{i}.jpg')])
    if not (d / 'layout.json').exists():
        save(d / 'layout.json', {'game': [0, 0, W, H], 'cam': None, 'handcam': None, 'swayycam': None, 'chat': None,
                                 'percent': None, 'short_top': 'handcam', 'changes': []})
    print(f'frames: {d/"frames"}/layout_1..{len(times)}.jpg (grid every 100 px, labels every 200). Fill {d/"layout.json"}, then run: layout.py {a.id} check')
else:
    L = load(d / 'layout.json'); t = meta['duration'] * .5
    box = []
    colors = {'game': 'lime', 'cam': 'cyan', 'handcam': 'orange', 'swayycam': 'magenta', 'chat': 'yellow', 'percent': 'red'}
    for k, c in colors.items():
        r = L.get(k)
        if r: box.append(f"drawbox=x={r[0]}:y={r[1]}:w={r[2]}:h={r[3]}:color={c}:t=5,drawtext=fontfile={F}:text='{k}':x={r[0]+8}:y={r[1]+8}:fontsize=30:fontcolor={c}:box=1:boxcolor=black@0.7")
    fc = f"[0:v]split=2[a][b];[a]{','.join(box) or 'null'},scale=1280:-2[left];[b]{short_filter(L, W, H)}[s];[s]scale=-2:720[right];[left]pad=1280:720[l2];[l2][right]hstack[out]"
    run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.2f}', '-i', str(src), '-frames:v', '1', '-filter_complex', fc, '-map', '[out]', '-q:v', '3', str(d / 'frames' / 'layout_check.jpg')])
    print(f'look at {d/"frames"/"layout_check.jpg"}: left = boxes on the stream, right = the Short layout')
