#!/usr/bin/env python3
"""Step 8. QA a rendered video before sending it. Checklist: reference/QA.md

  python3 check.py <video.mp4> [--every 20] [--at 0:05,0:31,...]

Prints: size, fps, length, loudness (target -14 LUFS, true peak <= -1), silent gaps > 2 s, frozen/black stretches.
Writes <video>_sheet.jpg: a contact sheet (default one frame every 20 s for main videos, every 2 s for Shorts,
max 30 frames) with timestamps. LOOK AT IT: captions readable, not covering faces/the % bar, zooms on target,
no black frames, meme text not cut off.
"""
import argparse, re
from zl import *

ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--every', type=float); ap.add_argument('--at'); a = ap.parse_args()
v = Path(a.video); info = ffprobe(v)
vs = next(s for s in info['streams'] if s['codec_type'] == 'video'); au = [s for s in info['streams'] if s['codec_type'] == 'audio']
dur = float(info['format']['duration']); w, h = vs['width'], vs['height']; n, dn = map(int, vs['r_frame_rate'].split('/'))
short = h > w
print(f'{v.name}: {w}x{h} @ {n / dn:.0f} fps, {ts(dur)} ({dur:.1f} s), {len(au)} audio, {v.stat().st_size / 1e6:.1f} MB')
problems = []
if short and not (w, h) == (1080, 1920): problems.append('Short must be 1080x1920')
if not short and not (w, h) == (1920, 1080): problems.append('main video should be 1920x1080')
if short and dur > 60: problems.append(f'Short is {dur:.0f} s; aim for 20-45 s (hard max 60 for TikTok-style pacing)')

p = run(['ffmpeg', '-v', 'info', '-i', str(v), '-af', 'ebur128=peak=true,silencedetect=n=-45dB:d=2', '-vf', 'blackdetect=d=0.5:pix_th=0.08,freezedetect=n=0.003:d=2.5',
         '-f', 'null', '-'], check=False).stderr
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', p); TP = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', p)
if I:
    li, tp = float(I[-1]), float(TP[-1]) if TP else 0
    print(f'loudness {li:.1f} LUFS (target -14), true peak {tp:.1f} dBFS (max -1)')
    if abs(li + 14) > 1.5: problems.append(f'loudness {li:.1f} LUFS, should be about -14')
    if tp > -0.5: problems.append(f'true peak {tp:.1f} dBFS (clipping risk)')
sil = re.findall(r'silence_start: ([\d.]+)', p); blk = re.findall(r'black_start:([\d.]+)', p); frz = re.findall(r'freeze_start: ([\d.]+)', p)
if sil: problems.append('silent stretches (>2 s) at ' + ', '.join(ts(float(x)) for x in sil[:8]) + ' - dead air? cut it unless it is a deliberate pause')
if blk: problems.append('black frames at ' + ', '.join(ts(float(x)) for x in blk[:8]))
if frz: print('frozen picture (>2.5 s) at ' + ', '.join(ts(float(x)) for x in frz[:8]) + ' (fine if it is a freeze-frame you put there)')

if a.at: times = [tsec(x) for x in a.at.split(',')]
else:
    step = a.every or (2 if short else 20); times = [min(dur - .1, step / 2 + i * step) for i in range(int(dur // step) + 1)]
    if len(times) > 30: times = [dur * (i + .5) / 30 for i in range(30)]
cols = 6 if short else 5; tw = 220 if short else 384; th = int(tw * h / w)
sheet = v.with_name(v.stem + '_sheet.jpg'); tmp = v.with_name('_chk'); tmp.mkdir(exist_ok=True)
F = FONTS / 'Montserrat800.ttf'
for i, t in enumerate(times):
    run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.2f}', '-i', str(v), '-frames:v', '1', '-vf',
         f"scale={tw}:{th},drawtext=fontfile={F}:text='{ts(t).replace(':', chr(92) + ':')}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7", str(tmp / f'{i:03d}.png')])
rows = (len(times) + cols - 1) // cols
run(['ffmpeg', '-y', '-v', 'error', '-framerate', '1', '-i', str(tmp / '%03d.png'), '-vf', f'tile={cols}x{rows}:padding=4:color=black', '-frames:v', '1', '-q:v', '3', str(sheet)])
for f in tmp.iterdir(): f.unlink()
tmp.rmdir()
print(f'contact sheet: {sheet}')
print('PROBLEMS:\n  - ' + '\n  - '.join(problems) if problems else 'no technical problems found - now look at the contact sheet')
