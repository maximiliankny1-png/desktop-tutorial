#!/usr/bin/env python3
"""Step 4. Find the moments worth looking at. Does NOT decide anything: it ranks candidates for you to check.

  python3 moments.py <id> [--ocr] [--top 40]

Signals (each event gets a score; events within 25 s are merged into one candidate):
  loud      a voice track jumps 10+ dB over its own last-minute level (screams, laughing, rage)   2-8
  clip      someone says "clip that"/"clip it"                                                     12
  words     reaction words in English or German (no way, let's go, alter, digga, nein nein...)     2 each
  laugh     "haha" / (laughs) in the transcript                                                    3
  chat      Twitch chat spikes, or LUL/KEKW/W spam (only if chat.json exists)                      3-6
  gd        with --ocr and layout.json 'percent': deaths at 50%+, NEW BESTS, completions (100%)    4-25
            (OCR reads the % counter once per second: ~15-25 min per 3 h, run it in the background)

Writes moments.json (all events), candidates.md (top candidates with the English transcript around each),
and progress.json (with --ocr: every attempt as [start, end, peak%]).
"""
import argparse, re, wave, subprocess, tempfile
import numpy as np
from zl import *

ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('--ocr', action='store_true')
ap.add_argument('--top', type=int, default=40); a = ap.parse_args()
d = vod_dir(a.id); meta = load(d / 'meta.json'); T = load(d / 'transcript.json', [])
ev = []   # (t, score, kind, note)

# --- loudness spikes per voice track
def rms_db(path, win=.5):
    with wave.open(str(path)) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    n = int(sr * win); k = len(x) // n; x = x[:k * n].reshape(k, n)
    return 20 * np.log10(np.sqrt((x ** 2).mean(1)) + 1e-6)
roles = [t['role'] for t in meta['tracks']]
for role in [r for r in ('z1ll', 'swayy') if r in roles] or ['mix']:
    db = rms_db(d / 'audio' / f'{role}.wav')
    base = np.maximum(-42, np.array([np.median(db[max(0, i - 120):i + 1]) for i in range(len(db))]))  # floor: silence is not a baseline
    hot = (db - base > 10) & (db > -28)
    i = 0
    while i < len(hot):
        if hot[i]:
            j = i
            while j < len(hot) and hot[j]: j += 1
            if j - i >= 1:
                exc = float((db[i:j] - base[i:j]).max())
                ev.append((i * .5, min(8, 2 + (exc - 10) / 2 + (j - i) * .3), 'loud', f'{role} +{exc:.0f}dB {(j-i)*.5:.1f}s'))
            i = j
        else: i += 1

# --- transcript words
KW = {
    12: r'\bclip (that|it|this)\b|\bclipp?\b.*\b(das|es)\b',
    3: r'\bha(ha)+\b|\(laugh|\blol\b|\blmao\b',
    2: r"\bno way\b|\boh my god\b|\bomg\b|\blet'?s go+\b|\bwhat the\b|\bholy\b|\bno no no\b|\byes yes\b|\bi did it\b|\bgg\b|\bnew best\b|\bverified\b|\bbro what\b|\bwait what\b"
       r"|\balter\b|\bdigga\b|\bnein nein\b|\boh mein gott\b|\bwas zum\b|\bkrass\b|\bboah?\b|\bjunge\b|\bgeschafft\b|\bbruder\b|\bja ja ja\b|\bscheiße\b|\bneuer rekord\b",
}
for s in T:
    for sc, pat in KW.items():
        for txt in (s['text'], s.get('en') or ''):
            if re.search(pat, txt, re.I):
                ev.append((s['start'], sc, 'clip' if sc == 12 else 'laugh' if sc == 3 else 'words', f"{s['speaker']}: {txt[:60]}")); break

# --- chat
cj = d / 'chat.json'
if cj.exists():
    try:
        C = load(cj); C = C.get('comments', C) if isinstance(C, dict) else C
        tms = [float(c.get('content_offset_seconds', c.get('offset', 0))) for c in C]
        txt = [str(c.get('message', {}).get('body', c.get('text', ''))) for c in C]
        b = np.bincount((np.array(tms) // 15).astype(int)) if tms else np.array([])
        if len(b):
            m, sd = b.mean(), b.std() + 1e-6
            for i, c in enumerate(b):
                if c > m + 3 * sd: ev.append((i * 15, min(6, 3 + (c - m) / sd / 2), 'chat', f'{c} msgs/15s'))
        for t, x in zip(tms, txt):
            if re.search(r'\b(LUL|KEKW|OMEGALUL|LMAO|W+|POG\w*|CLIP)\b', x): ev.append((t, 1, 'chat', x[:30]))
    except Exception as e: print(f'chat skipped: {e}')

# --- GD progress OCR
L = load(d / 'layout.json', {})
if a.ocr:
    need('tesseract')
    r = L.get('percent')
    if not r: sys.exit('error: set "percent" in layout.json first (layout.py grab)')
    src = d / meta['source']; tmp = Path(tempfile.mkdtemp(dir=d))
    print('OCR: extracting the % counter once per second...')
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-vf', f'fps=1,crop={r[2]}:{r[3]}:{r[0]}:{r[1]},scale=-2:96,format=gray,negate,eq=contrast=2', str(tmp / '%06d.png')])
    files = sorted(tmp.glob('*.png')); pct = []
    for k, f in enumerate(files):
        o = subprocess.run(['tesseract', str(f), '-', '--psm', '7', '-c', 'tessedit_char_whitelist=0123456789%'], capture_output=True, text=True).stdout
        m = re.search(r'(\d{1,3})\s*%', o) or re.search(r'(\d{1,3})', o)
        v = int(m.group(1)) if m else None
        pct.append(v if v is not None and v <= 100 else None)
        if k % 600 == 0: print(f'  {ts(k)} / {ts(len(files))}')
    for f in files: f.unlink()
    tmp.rmdir()
    attempts = []; best = 0; st = 0; peak = 0; prev = None
    for t, v in enumerate(pct):
        if v is None: continue
        if prev is not None and v + 5 < prev and prev - v > 8:      # dropped -> previous attempt ended at prev
            attempts.append([st, t, peak]); st = t; peak = v
        peak = max(peak, v); prev = v
    attempts.append([st, len(pct), peak])
    for s0, e0, p in attempts:
        if p >= 100: ev.append((e0 - 3, 25, 'gd', 'COMPLETED 100%'))
        elif p > best and p >= 20: ev.append((e0 - 2, 8 + p / 20, 'gd', f'NEW BEST {p}% (was {best}%)'))
        elif p >= 50: ev.append((e0 - 2, 4 + (p - 50) / 10, 'gd', f'died at {p}%'))
        best = max(best, p)
    save(d / 'progress.json', {'attempts': attempts, 'best': best, 'count': len(attempts)})
    print(f'OCR: {len(attempts)} attempts, best {best}%')

ev.sort()
save(d / 'moments.json', [{'t': round(t, 1), 'score': round(s, 1), 'kind': k, 'note': n} for t, s, k, n in ev])

# --- merge into candidates
cands = []
for t, s, k, n in ev:
    if cands and t - cands[-1]['last'] < 25:
        c = cands[-1]; c['score'] += s; c['last'] = t; c['why'].append(f'{k}:{n}')
    else: cands.append({'first': t, 'last': t, 'score': s, 'why': [f'{k}:{n}']})
cands.sort(key=lambda c: -c['score'])
tag = {'z1ll': 'Z', 'swayy': 'S', 'unknown': '?'}
with open(d / 'candidates.md', 'w') as f:
    f.write(f'# Candidates for {a.id} (top {a.top} of {len(cands)}; score = sum of signals)\n\n')
    for i, c in enumerate(cands[:a.top], 1):
        w0, w1 = c['first'] - 20, c['last'] + 12
        f.write(f"## {i}. {ts(w0)} - {ts(w1)}  score {c['score']:.0f}\n{'; '.join(c['why'][:6])}\n")
        for s in T:
            if w0 <= s['start'] <= w1: f.write(f"  {ts(s['start'])} {tag[s['speaker']]}: {s.get('en') or '['+s['text']+']'}\n")
        f.write('\n')
print(f'{len(ev)} events -> {len(cands)} candidates. Read {d/"candidates.md"}')
