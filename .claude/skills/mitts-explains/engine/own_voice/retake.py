# Cut false starts / restarts out of finished voice clips (12 Nov 2026).
# Why: medium.en with beam search "cleans up" repeats when it transcribes, so fix.py passed clips that still held
# "but what is actually, but what is actually going on". base.en transcribes the repeats faithfully, so this script
# uses base.en word times, walks the heard words along the script, and when the speaker jumps BACK in the script
# (a bigram that matches earlier script text while nothing matches ahead) it deletes everything from the first
# attempt of that phrase up to the restart, cutting in the quietest point between words. It also trims stray words
# before the first and after the last script word. A cut is kept only if the clip matches the script at least as
# well afterwards. Originals are copied to <backup> first.
#   python3 retake.py <episode>/build_audio.py <episode>/vo_cb <backup_dir> [--apply] [--only 03_1,05_2]
# Then delete <episode>/vo_cb/words.json, re-mix, and ALWAYS transcribe the final mix with base.en to check.
import sys, os, re, json, shutil, difflib, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

ba, vo, bk = sys.argv[1:4]; APPLY = '--apply' in sys.argv
ONLY = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
src = open(ba).read()
scenes = re.findall(r'dict\(id="(\w+)".*?vo=\[(.*?)\]\)', src, re.S)
SCR = {f"{si:02d}_{li}": t for si, (sid, body) in enumerate(scenes) for li, t in enumerate(re.findall(r'\(\s*"(.+?)",\s*[\d.]+,\s*-?[\d.]+', body))}
NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point percent".split())
def tok(w):
    w = w.lower().replace('’', "'"); w = re.sub(r"[^a-z0-9']", '', w); w = re.sub(r"'(s|t|re|ve|ll|d|m)$", '', w).replace("'", '')
    if not w or any(ch.isdigit() for ch in w) or w in NUMW: return None
    w = w.replace('ou', 'o'); w = re.sub(r'(.)\1', r'\1', w); return w
def stoks(s): return [t for t in (tok(x) for x in re.split(r"[\s\-]+", s)) if t]
def sim(a, b): return a == b or (len(a) > 3 and len(b) > 3 and difflib.SequenceMatcher(a=a, b=b).ratio() >= .75)

M = WhisperModel('base.en', device='cpu', compute_type='int8')
def valley(x, sr, t0, t1):
    i0, i1 = int(max(0, t0) * sr), int(min(len(x) / sr, t1) * sr); f = int(.01 * sr)
    if i1 - i0 < 2 * f: return (t0 + t1) / 2
    e = [np.mean(x[i:i + f] ** 2) for i in range(i0, i1 - f, f // 2)]; return (i0 + int(np.argmin(e)) * (f // 2) + f // 2) / sr
def heard1(x, sr, off=0.):
    a = librosa.resample(x, orig_sr=sr, target_sr=16000)
    segs, _ = M.transcribe(a, beam_size=5, word_timestamps=True, condition_on_previous_text=False, language='en')
    return [dict(w=w.word.strip(), t=tok(w.word), s=w.start + off, e=w.end + off) for s in segs for w in s.words]
def heard(x, sr):
    # base.en sometimes swallows a whole repeated take into one 'word' lasting seconds ('.7@2.06-6.94'):
    # re-transcribe from just after that word's start so the hidden take shows up
    H = heard1(x, sr)
    for _ in range(4):
        i = next((i for i, h in enumerate(H) if h['e'] - h['s'] > 1.0), None)
        if i is None: break
        t0 = valley(x, sr, H[i]['s'] + .15, min(H[i]['e'], H[i]['s'] + 1.0)); H[i]['e'] = t0
        H = H[:i + 1] + heard1(x[int(t0 * sr):], sr, t0)
    return H
def ratio(S, H): return difflib.SequenceMatcher(a=S, b=[h['t'] for h in H if h['t']], autojunk=False).ratio()

def plan(S, H):
    """returns (time spans to delete as heard-index ranges [k, i)), head index, tail index"""
    Hs = [i for i, h in enumerate(H) if h['t']]; m = {}; pos = 0; cuts = []; run0 = 0
    for n, i in enumerate(Hs):
        h = H[i]['t']; nxt = H[Hs[n + 1]]['t'] if n + 1 < len(Hs) else None
        fw = next((j for j in range(pos, min(len(S), pos + 4)) if sim(S[j], h)), None)
        if fw is not None and not (fw > pos and nxt and any(sim(S[j], h) and j + 1 < len(S) and sim(S[j + 1], nxt) for j in range(0, pos))):
            m[i] = fw; pos = fw + 1; continue
        back = [j for j in range(0, pos) if sim(S[j], h) and nxt and j + 1 < len(S) and sim(S[j + 1], nxt)]
        if back:
            j = back[-1]; k = next((q for q in Hs if q >= run0 and q < i and m.get(q) is not None and m[q] >= j), None)
            if k is not None and sum(1 for q in Hs if k <= q < i) >= 2: cuts.append((k, i)); run0 = i   # one-word 'restarts' are mishearings
            m[i] = j; pos = j + 1; continue
        m[i] = None
    first = next((i for i in Hs if m.get(i) is not None and m[i] <= 2), None)
    last = max((i for i in Hs if m.get(i) is not None), default=None)
    return cuts, first, last, m

def apply(x, sr, H, cuts, first, last):
    keep = np.ones(len(x), bool); note = []
    for k, i in cuts:
        a = valley(x, sr, H[k - 1]['e'] if k else 0, H[k]['s'] + .02) if k else 0
        b = valley(x, sr, H[i - 1]['e'] - .02, H[i]['s'] + .02); keep[int(a * sr):int(b * sr)] = False
        note.append('cut "' + ' '.join(h['w'] for h in H[k:i]) + '"')
    if first is not None and first > 0 and H[first]['s'] - H[first - 1]['e'] >= .2:   # only with a real pause (else 'An albatross' -> 'and')
        b = valley(x, sr, H[first - 1]['e'], H[first]['s'] + .02); keep[:int(b * sr)] = False; note.append('head "' + ' '.join(h['w'] for h in H[:first]) + '"')
    if last is not None and last < len(H) - 1 and any(h['t'] for h in H[last + 1:]) and H[last + 1]['s'] - H[last]['e'] >= .2:
        a = valley(x, sr, H[last]['e'] - .02, H[last + 1]['s']); keep[int(a * sr):] = False; note.append('tail "' + ' '.join(h['w'] for h in H[last + 1:]) + '"')
    if keep.all(): return x, note
    idx = np.nonzero(keep)[0]; y = x[idx].copy(); f = int(.008 * sr)
    for p in np.nonzero(np.diff(idx) > 1)[0]:
        y[max(0, p - f):p + 1] *= np.linspace(1, 0, len(y[max(0, p - f):p + 1])); y[p + 1:p + 1 + f] *= np.linspace(0, 1, len(y[p + 1:p + 1 + f]))
    return y, note

os.makedirs(bk, exist_ok=True)
for k in sorted(SCR):
    if ONLY and k not in ONLY: continue
    f = os.path.join(vo, f'{k}.wav')
    if not os.path.exists(f): print(k, 'MISSING'); continue
    x, sr = sf.read(f, dtype='float32'); S = stoks(SCR[k]); H = heard(x, sr)
    cuts, first, last, m = plan(S, H)
    if not cuts and (first in (None, 0)) and (last is None or last == len(H) - 1 or not any(h['t'] for h in H[last + 1:])): continue
    y, note = apply(x, sr, H, cuts, first, last); r0 = ratio(S, H); H2 = heard(y, sr); r1 = ratio(S, H2)
    ok = r1 >= r0 - .01 and r1 >= .8
    print(k, f'{r0:.2f}->{r1:.2f}', 'OK' if ok else 'KEPT ORIGINAL', '|', '; '.join(note), '|', ' '.join(h['w'] for h in H2)[:160], flush=True)
    if ok and APPLY:
        if not os.path.exists(os.path.join(bk, f'{k}.wav')): shutil.copy(f, bk)
        sf.write(f, y, sr)
