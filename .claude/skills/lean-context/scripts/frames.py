#!/usr/bin/env python3
"""Cheap visual QA: one small contact-sheet image instead of many screenshots (~1 image of tokens).

  frames.py IN [OUT.jpg] [--n 9] [--w 1200]
IN: video (mp4/webm/gif/mov), deck (pptx/pdf), html page (rendered via render.js), or a dir/glob of images.
Prints a one-line metadata summary; then Read OUT.jpg once to inspect.
"""
import glob, os, subprocess, sys, tempfile, math

HERE = os.path.dirname(os.path.abspath(__file__))
a = sys.argv[1:]
if not a: sys.exit(__doc__)
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
inp = a[0]
out = a[1] if len(a) > 1 and not a[1].startswith('--') else os.path.splitext(inp.rstrip('/'))[0] + '.sheet.jpg'
n, width = int(opt('--n', 9)), int(opt('--w', 1200))
cols = min(n, 3); rows = math.ceil(n / cols); tw = width // cols
ext = os.path.splitext(inp)[1].lower()
run = lambda c: subprocess.run(c, capture_output=True, text=True)
tmp = tempfile.mkdtemp()


def meta(p):
    r = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,codec_name:format=duration,size',
             '-of', 'default=nw=1', p]).stdout
    return ' '.join(r.split())


def montage(imgs):
    imgs = imgs[:n] if len(imgs) <= n else [imgs[round(i * (len(imgs) - 1) / (n - 1))] for i in range(n)]
    c = min(len(imgs), cols)
    run(['montage', *imgs, '-tile', f'{c}x', '-geometry', f'{tw}x{tw * 9 // 16}+4+4', '-background', '#222', '-quality', '80', out])


if ext in ('.mp4', '.webm', '.mov', '.mkv', '.gif'):
    m = meta(inp); print(m)
    dur = float(next((x.split('=')[1] for x in m.split() if x.startswith('duration=')), 1) or 1)
    times = [dur * (i + .5) / n for i in range(n)]
    imgs = []
    for i, t in enumerate(times):
        f = f'{tmp}/{i:02}.jpg'; run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', inp, '-frames:v', '1', '-vf', f'scale={tw}:-1', f]); imgs.append(f)
    montage([f for f in imgs if os.path.exists(f)])
    print('frames at ' + ', '.join(f'{t:.1f}s' for t in times))
elif ext in ('.pptx', '.ppt', '.key', '.odp', '.docx', '.pdf'):
    pdf = inp
    if ext != '.pdf':
        run(['libreoffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, inp]); pdf = glob.glob(f'{tmp}/*.pdf')[0]
    run(['pdftoppm', '-jpeg', '-r', '40', pdf, f'{tmp}/p'])
    imgs = sorted(glob.glob(f'{tmp}/p*.jpg'))
    if not imgs:
        run(['convert', '-density', '40', pdf, f'{tmp}/p-%02d.jpg']); imgs = sorted(glob.glob(f'{tmp}/p-*.jpg'))
    print(f'{len(imgs)} pages/slides'); montage(imgs)
elif ext in ('.html', '.htm'):
    imgs = []
    for i in range(n):
        f = f'{tmp}/{i:02}.png'
        run(['node', os.path.join(HERE, 'render.js'), inp, f, '--at', str(i), '--w', '1280', '--h', '720']); imgs.append(f)
    montage([f for f in imgs if os.path.exists(f)]); print('stills at 0..%ds' % (n - 1))
else:
    imgs = sorted(glob.glob(os.path.join(inp, '*')) if os.path.isdir(inp) else glob.glob(inp))
    print(f'{len(imgs)} images'); montage(imgs)
print(f'sheet -> {out} ({os.path.getsize(out) // 1024} KB)' if os.path.exists(out) else 'sheet FAILED')
