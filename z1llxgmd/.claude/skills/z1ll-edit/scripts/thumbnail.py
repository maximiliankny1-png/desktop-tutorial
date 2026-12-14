#!/usr/bin/env python3
"""Step 9. Thumbnail 1280x720 (no faces). Rules: reference/PACKAGING.md

  python3 thumbnail.py <id> --frame 1:23:45 --big "66%" [--small "QUANTUM PROCESSING"] [--tag "ft. SWAYY"]
                       [--arrow 900,300] [--circle 700,420,120] [--crop game] [--accent cyan|purple|yellow|red]
                       [--out thumb_qp.png]

--frame   source time of the gameplay frame (pick a dramatic one: right before a death, a hard part, the 100% screen)
--crop    layout region to use as background (default 'game', so the cams/chat are never in it)
--big     1-3 words / a number, the main hook. Huge.
--small   optional second line (level name). Keep titles and thumbnails saying DIFFERENT things.
--arrow   x,y the arrow points to (in 1280x720 thumbnail pixels)   --circle x,y,r ring around something
Writes <work>/<id>/out/<name>.png and a phone-size check image <name>_small.png (look at that one: if you
can't read it at that size, the text is too long or too small).
"""
import argparse, base64, subprocess, json
from zl import *

ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('--frame', required=True); ap.add_argument('--big', required=True)
ap.add_argument('--small', default=''); ap.add_argument('--tag', default=''); ap.add_argument('--arrow'); ap.add_argument('--circle')
ap.add_argument('--crop', default='game'); ap.add_argument('--accent', default='cyan'); ap.add_argument('--out', default='thumb.png')
ap.add_argument('--side', default='right', choices=['left', 'right']); a = ap.parse_args()
d = vod_dir(a.id); meta = load(d / 'meta.json'); L = load(d / 'layout.json', {}); out = d / 'out'; out.mkdir(exist_ok=True)
r = L.get(a.crop) or [0, 0, meta['width'], meta['height']]
bg = d / 'out' / '_thumb_bg.jpg'
run(['ffmpeg', '-y', '-v', 'error', '-ss', str(tsec(a.frame)), '-i', str(d / meta['source']), '-frames:v', '1',
     '-vf', f'crop={r[2]}:{r[3]}:{r[0]}:{r[1]},scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,eq=saturation=1.35:contrast=1.12', '-q:v', '2', str(bg)])
ACC = {'cyan': '#3FE0FF', 'purple': '#B57BFF', 'yellow': '#FFD43B', 'red': '#FF3B4E'}[a.accent]
b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
html = (SKILL / 'templates' / 'thumb.html').read_text()
cfg = {'bg': 'data:image/jpeg;base64,' + b64(bg), 'big': a.big, 'small': a.small, 'tag': a.tag, 'acc': ACC, 'side': a.side,
       'arrow': [int(v) for v in a.arrow.split(',')] if a.arrow else None, 'circle': [int(v) for v in a.circle.split(',')] if a.circle else None,
       'lilita': 'data:font/ttf;base64,' + b64(FONTS / 'LilitaOne.ttf'), 'mont': 'data:font/ttf;base64,' + b64(FONTS / 'Montserrat900.ttf')}
page = out / '_thumb.html'; page.write_text(html.replace('/*CFG*/null', json.dumps(cfg)))
png = out / a.out
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1280,height:720}}}});
await p.goto('file://{page}');await p.waitForFunction('window.__ready===true');await p.screenshot({{path:'{png}'}});await b.close()}})()"""
p = subprocess.run(['node', '-e', js], capture_output=True, text=True)
if p.returncode: sys.exit('error: ' + p.stderr[-800:])
run(['ffmpeg', '-y', '-v', 'error', '-i', str(png), '-vf', 'scale=246:138', str(png.with_name(png.stem + '_small.png'))])
page.unlink(); bg.unlink()
print(f'OK {png}  (+ {png.stem}_small.png = how it looks in the phone feed)')
