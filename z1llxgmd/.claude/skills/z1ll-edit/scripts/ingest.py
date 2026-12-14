#!/usr/bin/env python3
"""Step 1. Get a VOD into a work folder and prepare it.

  python3 ingest.py <google-drive-link | twitch-vod-link | local-file> --id 2026-12-19
  (--id: a short name for this VOD; default = today's date)

Makes  ~/z1ll-work/<id>/ with:
  source.<ext>          the VOD (Drive/Twitch download, or a link to the local file)
  meta.json             duration, fps, size, audio tracks and what each one is
  audio/<track>.wav     16 kHz mono per track for transcription (mix / z1ll / swayy / game)
  frames/overview.jpg   a contact sheet: one frame every ~6 min, with timestamps
  chat.json             Twitch chat replay (only for Twitch links)

OBS track plan (PLAN.md section 4): 1 = everything, 2 = Z1LL mic, 3 = Discord (Swayy), 4 = game.
If the file has only one audio track, everything is 'mix' and speakers are guessed later.
"""
import argparse, datetime, glob, os, sys
from pathlib import Path
from zl import *

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('--id', default=datetime.date.today().isoformat())
ap.add_argument('--tracks', help='override track roles, e.g. "mix,z1ll,swayy,game"')
a = ap.parse_args()
d = vod_dir(a.id, make=True); (d / 'audio').mkdir(exist_ok=True); (d / 'frames').mkdir(exist_ok=True)

# 1. fetch
have = glob.glob(str(d / 'source.*'))
if have: src = Path(have[0]); print(f'source already here: {src.name}')
elif 'drive.google.com' in a.src or 'docs.google.com' in a.src:
    import gdown
    print('downloading from Google Drive (big files take a while)...')
    out = gdown.download(a.src, str(d / 'source_dl'), fuzzy=True, quiet=False)
    if not out: sys.exit('error: Drive download failed. The file must be shared as "Anyone with the link".')
    ext = Path(out).suffix or '.mp4'
    probe_ext = ffprobe(out)['format'].get('format_name', '')
    if 'matroska' in probe_ext: ext = '.mkv'
    elif 'mp4' in probe_ext or 'mov' in probe_ext: ext = '.mp4'
    src = d / f'source{ext}'; os.rename(out, src)
elif 'twitch.tv' in a.src:
    need('yt-dlp')
    run(['yt-dlp', '-q', '-f', 'best', '-o', str(d / 'source.%(ext)s'), '--write-subs', '--sub-langs', 'all', a.src], check=True)
    src = Path(glob.glob(str(d / 'source.*[!json]'))[0])
    for f in glob.glob(str(d / 'source*.json')): os.rename(f, d / 'chat.json')
else:
    p = Path(a.src).expanduser().resolve()
    if not p.exists(): sys.exit(f'error: {p} not found')
    src = d / f'source{p.suffix}'
    if not src.exists(): os.symlink(p, src)

# 2. probe
info = ffprobe(src)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
auds = [s for s in info['streams'] if s['codec_type'] == 'audio']
num, den = map(int, v.get('avg_frame_rate', '60/1').split('/'))
dur = float(info['format']['duration'])
roles = a.tracks.split(',') if a.tracks else (['mix', 'z1ll', 'swayy', 'game'][:len(auds)] if len(auds) >= 3 else ['mix'] + [f'extra{i}' for i in range(1, len(auds))])
meta = {'id': a.id, 'source': src.name, 'duration': dur, 'width': v['width'], 'height': v['height'],
        'fps': round(num / den, 3) if den else 60, 'tracks': [{'index': i, 'role': roles[i] if i < len(roles) else f'extra{i}',
        'title': s.get('tags', {}).get('title', '')} for i, s in enumerate(auds)]}
save(d / 'meta.json', meta)

# 3. audio per track (16k mono) for transcription and loudness analysis
for t in meta['tracks']:
    out = d / 'audio' / f"{t['role']}.wav"
    if not out.exists():
        print(f"extracting audio track {t['index']} ({t['role']})...")
        run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-map', f"0:a:{t['index']}", '-ac', '1', '-ar', '16000', str(out)])

# 4. overview contact sheet: a frame every ~6 min (max 30), with timestamps
n = max(4, min(30, int(dur // 360)))
tiles = []
for i in range(n):
    t = dur * (i + .5) / n; f = d / 'frames' / f'ov_{i:02d}.jpg'
    if not f.exists():
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.2f}', '-i', str(src), '-frames:v', '1', '-vf',
             f"scale=480:-2,drawtext=fontfile={FONTS/'Montserrat800.ttf'}:text='{ts(t).replace(':', chr(92)+':')}':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6", str(f)])
    tiles.append(f)
cols = 5; rows = (n + cols - 1) // cols
inputs = sum([['-i', str(f)] for f in tiles], [])
pad = ''.join(f'[{i}:v]' for i in range(n))
layout = '|'.join(f'{(i % cols) * 480}_{(i // cols) * 270}' for i in range(n))
run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', f'{pad}xstack=inputs={n}:layout={layout}:fill=black', str(d / 'frames' / 'overview.jpg')])

print(f"\nOK {a.id}: {ts(dur)} long, {meta['width']}x{meta['height']} @ {meta['fps']} fps")
print('audio tracks: ' + ', '.join(f"{t['index']}={t['role']}" for t in meta['tracks']))
if len(auds) < 3: print('NOTE: only one voice track -> speakers will be guessed (white captions where unsure). Ask Z1LL to set up OBS tracks (PLAN.md section 4).')
print(f"next: look at {d/'frames'/'overview.jpg'}, then run transcribe.py {a.id} (in the background) and layout.py {a.id}")
