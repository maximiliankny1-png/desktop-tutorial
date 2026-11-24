# python3 tools/shorts.py <road.mp4> <outdir>  -> 18 YouTube Shorts / TikTok parts at 1080x1920, every part over 60 s (user, 24 Nov)
# 16:9 video centred on black, MITTS SURVIVES label + PART N/18 + title above, next-part line below. Cuts in the gap right after each spec's "end" line.
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FONT = os.path.join(HERE, '../../dead-city/source/engine/fonts/Poppins-Bold.ttf')
SC = json.load(open(os.path.join(HERE, '../timeline.json')))['scenes']; SPEC = json.load(open(os.path.join(HERE, 'shorts_spec.json')))
END = SC[-1]['start'] + SC[-1]['dur']
LINES = [(l, sc, i) for sc in SC for i, l in enumerate(sc['lines'])]
def after(pat):
    hits = [(l, sc, i) for l, sc, i in LINES if pat in l['t']]; assert len(hits) == 1, (pat, len(hits)); l, sc, i = hits[0]
    nxt = sc['lines'][i + 1]['start'] if i + 1 < len(sc['lines']) else sc['start'] + sc['dur']; return (l['end'] + nxt) / 2
CUTS = [0] + [after(s['end']) if s['end'] else END for s in SPEC]; NP = len(SPEC)
LENS = [CUTS[i + 1] - CUTS[i] for i in range(NP)]
assert all(60 < d < 180 for d in LENS), [round(d, 1) for d in LENS]
W, H, BW, BH = 1080, 1920, 1080, 608; VY = 656
def f(sz): return ImageFont.truetype(FONT, sz)
def ctext(d, y, s, sz, col, box=None):
    ft = f(sz); w = d.textlength(s, font=ft)
    if box: d.rounded_rectangle([W / 2 - w / 2 - sz * .4, y - sz * .72, W / 2 + w / 2 + sz * .4, y + sz * .72], radius=int(sz * .25), fill=box)
    d.text((W / 2, y), s, font=ft, fill=col, anchor='mm', stroke_width=0 if box else max(2, sz // 12), stroke_fill='#000')
only = set(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
for i, sp in enumerate(SPEC):
    n = i + 1; t0, dur = CUTS[i], LENS[i]
    if only and n not in only: continue
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 255)); ov.paste((0, 0, 0, 0), (0, VY, W, VY + BH)); d = ImageDraw.Draw(ov)
    ctext(d, 340, 'MITTS SURVIVES · THE ROAD TO THE SEA', 36, '#f4f2ea'); ctext(d, 448, f'PART {n}/{NP}', 66, '#fff', box='#e8483f')
    ctext(d, 565, sp['title'], 74 if len(sp['title']) < 13 else 62, '#f2c230')
    ctext(d, 1372, f'FOLLOW FOR PART {n + 1}' if n < NP else 'TO BE CONTINUED', 52, '#fff'); ctext(d, 1448, 'FULL VIDEO ON YOUTUBE @mitts_survives', 34, '#c9c9d4')
    png = os.path.join(OUT, f'_ov{n}.png'); ov.save(png); out = os.path.join(OUT, f'road_part{n:02d}.mp4')
    vf = f"[0:v]scale={BW}:{BH}:flags=lanczos,pad={W}:{H}:0:{VY}:black,setsar=1,fade=in:st=0:d=0.25,fade=out:st={dur - .35:.2f}:d=0.35[v];[v][1:v]overlay=0:0[o]"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', SRC, '-i', png, '-filter_complex', vf, '-map', '[o]', '-map', '0:a',
        '-af', f'afade=in:d=0.3,afade=out:st={dur - .25:.2f}:d=0.25', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '8000k', '-bufsize', '16000k', '-pix_fmt', 'yuv420p',
        '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    os.remove(png); print(out, round(t0, 2), round(dur, 1), flush=True)
