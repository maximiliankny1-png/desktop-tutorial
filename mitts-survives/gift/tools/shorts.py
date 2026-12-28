# python3 tools/shorts.py <river.mp4> <outdir> [n,n]  -> 7 promotional YouTube Shorts / Reels / TikToks for THE RIVER at 1080x1920 60 fps (user, 13 Dec)
# Each promo is a self-contained moment of the episode (spec start line -> spec end line), every one over 60 s, the 16:9 video in the middle band (y 656..1264),
# its own title design above/below (tools/titles.html via titles.js) and a "watch the full episode on YouTube" plug.
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
SC = json.load(open(os.path.join(HERE, '../timeline.json')))['scenes']; SPEC = json.load(open(os.path.join(HERE, 'shorts_spec.json')))
LINES = [(l, sc, i) for sc in SC for i, l in enumerate(sc['lines'])]
def find(pat):
    hits = [(l, sc, i) for l, sc, i in LINES if pat in l['t']]; assert len(hits) == 1, (pat, len(hits)); return hits[0]
def before(pat):
    l, sc, i = find(pat); prv = sc['lines'][i - 1]['end'] if i > 0 else sc['start']; return max(prv, l['start'] - .45)
def after(pat):
    l, sc, i = find(pat); nxt = sc['lines'][i + 1]['start'] if i + 1 < len(sc['lines']) else sc['start'] + sc['dur']; return min(nxt, l['end'] + 1.2)
SEG = [(before(s['start']), after(s['end'])) for s in SPEC]; NP = len(SPEC)
LENS = [b - a for a, b in SEG]
assert all(60 < d < 180 for d in LENS), [round(d, 1) for d in LENS]
W, H, BW, BH = 1080, 1920, 1080, 608; VY = 656
only = set(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
if __name__ == '__main__':
    subprocess.run(['node', os.path.join(HERE, 'titles.js'), OUT] + ([','.join(map(str, sorted(only)))] if only else []), check=True)
    for i, sp in enumerate(SPEC):
        n = i + 1; t0, dur = SEG[i][0], LENS[i]
        if only and n not in only: continue
        png = os.path.join(OUT, f'_ov{n}.png'); out = os.path.join(OUT, f'river_promo{n}.mp4')
        vf = f"[0:v]scale={BW}:{BH}:flags=lanczos,pad={W}:{H}:0:{VY}:black,setsar=1,fade=in:st=0:d=0.25,fade=out:st={dur - .35:.2f}:d=0.35[v];[v][1:v]overlay=0:0[o]"
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', SRC, '-i', png, '-filter_complex', vf, '-map', '[o]', '-map', '0:a',
            '-af', f'afade=in:d=0.3,afade=out:st={dur - .3:.2f}:d=0.3', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '8000k', '-bufsize', '16000k', '-pix_fmt', 'yuv420p',
            '-r', '60', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
        os.remove(png); print(out, round(t0, 2), round(dur, 1), flush=True)
