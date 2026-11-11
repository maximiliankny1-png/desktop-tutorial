# python3 tools/tiktok.py haven.mp4 outdir  -> part1..7 at 1440x2560: the 16:9 video centred on black, title on top, next-part line below
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FONT = os.path.join(HERE, '../../dead-city/source/engine/fonts/Poppins-Bold.ttf')
T = {s['id']: s for s in json.load(open(os.path.join(HERE, '../timeline.json')))['scenes']}
END = T['end']['start'] + T['end']['dur']
PARTS = [('THE RADIO', 'flash'), ('THE SUN RULE', 'sun'), ('UNDER THE HIGHWAY', 'under'), ('HAVEN', 'bedside'),
         ('PIER ROAD', 'gen'), ('FIRELIGHT', 'dusk'), ('LIGHTS OUT', 'signal')]
W, H, VY = 1440, 2560, 875   # video band 1440x810 at y 875..1685
def f(sz): return ImageFont.truetype(FONT, sz)
def ctext(d, y, s, sz, col, box=None):
    ft = f(sz); w = d.textlength(s, font=ft)
    if box: d.rounded_rectangle([W / 2 - w / 2 - sz * .4, y - sz * .72, W / 2 + w / 2 + sz * .4, y + sz * .72], radius=int(sz * .25), fill=box)
    d.text((W / 2, y), s, font=ft, fill=col, anchor='mm', stroke_width=0 if box else max(2, sz // 12), stroke_fill='#000')
for i, (title, sid) in enumerate(PARTS):
    n = i + 1; t0 = T[sid]['start']; t1 = T[PARTS[i + 1][1]]['start'] if n < 7 else END
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 255)); ov.paste((0, 0, 0, 0), (0, VY, W, VY + 810)); d = ImageDraw.Draw(ov)
    ctext(d, 470, 'MITTS SURVIVES · THE HAVEN', 50, '#f4f2ea'); ctext(d, 610, f'PART {n}/7', 88, '#fff', box='#e8483f'); ctext(d, 760, title, 104 if len(title) < 12 else 90, '#f2c230')
    ctext(d, 1830, 'FOLLOW FOR PART %d' % (n + 1) if n < 7 else 'THE END', 70, '#fff'); ctext(d, 1930, 'FULL VIDEO ON YOUTUBE @mitts_survives', 46, '#c9c9d4')
    png = os.path.join(OUT, f'_ov{n}.png'); ov.save(png)
    out = os.path.join(OUT, f'haven_part{n}.mp4'); dur = t1 - t0
    vf = f"[0:v]scale=1440:810:flags=lanczos,pad=1440:2560:0:{VY}:black,setsar=1,fade=in:st=0:d=0.25,fade=out:st={dur - .35:.2f}:d=0.35[v];[v][1:v]overlay=0:0[o]"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', SRC, '-i', png, '-filter_complex', vf, '-map', '[o]', '-map', '0:a',
        '-af', f'afade=in:d=0.3,afade=out:st={dur - .5:.2f}:d=0.5', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '9000k', '-bufsize', '18000k', '-pix_fmt', 'yuv420p',
        '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    os.remove(png); print(out, round(dur, 1))
