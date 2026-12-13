# python3 tools/shorts.py <harbor.mp4> <outdir> [n,n]  -> 16 YouTube Shorts at 1080x1920 60 fps, every part over 60 s (user, 7 Dec: an even number of parts)
# 16:9 video in the middle band (y 656..1264); every part has its own title design above/below (tools/titles.html via titles.js). Cuts in the gap right after each spec's "end" line.
import json, os, subprocess, sys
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
assert NP % 2 == 0, NP
only = set(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
subprocess.run(['node', os.path.join(HERE, 'titles.js'), OUT] + ([','.join(map(str, sorted(only)))] if only else []), check=True)
for i, sp in enumerate(SPEC):
    n = i + 1; t0, dur = CUTS[i], LENS[i]
    if only and n not in only: continue
    png = os.path.join(OUT, f'_ov{n}.png'); out = os.path.join(OUT, f'harbor_part{n:02d}.mp4')
    vf = f"[0:v]scale={BW}:{BH}:flags=lanczos,pad={W}:{H}:0:{VY}:black,setsar=1,fade=in:st=0:d=0.25,fade=out:st={dur - .35:.2f}:d=0.35[v];[v][1:v]overlay=0:0[o]"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', SRC, '-i', png, '-filter_complex', vf, '-map', '[o]', '-map', '0:a',
        '-af', f'afade=in:d=0.3,afade=out:st={dur - .25:.2f}:d=0.25', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '8000k', '-bufsize', '16000k', '-pix_fmt', 'yuv420p',
        '-r', '60', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    os.remove(png); print(out, round(t0, 2), round(dur, 1), flush=True)
