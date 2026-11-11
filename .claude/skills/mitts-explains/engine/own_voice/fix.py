import json, re, difflib, numpy as np, soundfile as sf, librosa, os
from faster_whisper import WhisperModel
SR = 48000; yd, _ = sf.read('rec_clean.wav', dtype='float32'); W = json.load(open('words.json')); CH = json.load(open('chosen.json')); B = json.load(open('bounds.json'))
src = open('/home/user/desktop-tutorial/mitts-survives/mitts-explains/ep5_sun/build_audio.py').read()
scenes = re.findall(r'dict\(id="(\w+)".*?vo=\[(.*?)\]\)', src, re.S)
SCR = {f"{si:02d}_{li}": t for si, (sid, body) in enumerate(scenes) for li, t in enumerate(re.findall(r'\("(.+?)", 1\.0, 0\)', body))}
NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point percent".split())
def tok(w):
    w = w.lower().replace('’', "'"); w = {"it's": "it", "that's": "that", "there's": "there", "don't": "do", "can't": "can", "wasn't": "was", "you'd": "you"}.get(re.sub(r"[^a-z']", '', w), w)
    w = re.sub(r'[^a-z0-9]', '', w)
    if not w or any(ch.isdigit() for ch in w) or w in NUMW: return None
    w = w.replace('ou', 'o'); w = re.sub(r'(.)\1', r'\1', w); return w[:-3] + 'ter' if w.endswith('tre') else w
def stoks(s): return [t for t in (tok(x) for x in re.split(r"[\s\-]+", s)) if t]
def fade(x, k=int(.008 * SR)): x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def seg(a, b): return yd[int(a * SR):int(b * SR)].copy()
by = {f"{c['si']:02d}_{c['li']}": c for c in CH}
def wfind(k, pat): c = by[k]; return [i for i in range(c['w0'], c['w1'] + 1) if re.search(pat, W[i]['w'], re.I)][0]
def build(k):
    a, b = B[k]
    if k == '04_3':
        e = wfind(k, r'earth'); s = wfind('04_0', r'\bsun'); return np.concatenate([fade(seg(a, W[e]['s'] - .02)), fade(seg(W[s]['s'] - .03, W[s]['e'] + .05)), fade(seg(W[e]['e'] + .02, b))])
    if k == '09_4':
        i0 = wfind(k, r'^\s*about'); i1 = wfind(k, r'90|%'); c = by[k]
        while i1 + 1 <= c['w1'] and re.search(r'%|percent', W[i1 + 1]['w']): i1 += 1
        mo = wfind('15_1', r'most'); return np.concatenate([fade(seg(a, W[i0]['s'] - .02)), fade(seg(W[mo]['s'] - .03, W[mo]['e'] + .05)), fade(seg(W[i1]['e'] + .03, b))])
    return fade(seg(a, b))
M = WhisperModel('medium.en', device='cpu', compute_type='int8')
def words(x):
    a16 = librosa.resample(x, orig_sr=SR, target_sr=16000)
    segs, _ = M.transcribe(a16, beam_size=5, word_timestamps=True, language='en')
    return [dict(w=w.word, s=w.start, e=w.end) for s in segs for w in s.words]
def valley(x, t0, t1):   # quietest 10 ms point between t0 and t1 (s)
    i0, i1 = int(max(0, t0) * SR), int(min(len(x) / SR, t1) * SR); f = int(.01 * SR)
    if i1 - i0 < 2 * f: return (t0 + t1) / 2
    e = [np.mean(x[i:i + f] ** 2) for i in range(i0, i1 - f, f // 2)]; return (i0 + int(np.argmin(e)) * (f // 2) + f // 2) / SR
def fix_once(k, x):
    ws = words(x); T = stoks(SCR[k]); H = [(i, tok(w['w'])) for i, w in enumerate(ws)]; H = [(i, t) for i, t in H if t]
    sm = difflib.SequenceMatcher(a=T, b=[t for _, t in H], autojunk=False); blocks = [m for m in sm.get_matching_blocks() if m.size]
    if not blocks: return x, ws, 'nomatch'
    cuts = []; note = []
    fb, lb = blocks[0], blocks[-1]
    if fb.b > 0 and fb.a == 0:   # extra words before the script's first word
        i = H[fb.b][0]; cuts.append((0, valley(x, ws[i - 1]['e'] - .02, ws[i]['s'] + .02) - .01)); note.append('lead:' + ' '.join(w['w'].strip() for w in ws[:i]))
    last_h = lb.b + lb.size - 1
    if last_h < len(H) - 1 and lb.a + lb.size == len(T):   # extra words after the script's last word
        i = H[last_h][0]; cuts.append((valley(x, ws[i]['e'] - .02, ws[i + 1]['s'] + .02) + .03, len(x) / SR)); note.append('tail:' + ' '.join(w['w'].strip() for w in ws[i + 1:]))
    # repeats inside: the same script stretch heard twice -> drop the first attempt
    HT = [t for _, t in H]
    for nlen in range(5, 0, -1):
        for p in range(len(HT) - 2 * nlen + 1):
            if HT[p:p + nlen] == HT[p + nlen:p + 2 * nlen] and T.count(HT[p]) < 2 + 0 and ' '.join(HT[p:p + nlen]) not in ' '.join(T[i:i] for i in []):
                sc = ' '.join(T)
                if (' '.join(HT[p:p + nlen]) + ' ') * 2 in sc + ' ': continue   # the script itself repeats it
                i0, i1 = H[p][0], H[p + nlen][0]
                cuts.append((valley(x, ws[i0 - 1]['e'] - .02 if i0 else 0, ws[i0]['s'] + .02) if i0 else 0, valley(x, ws[i1 - 1]['e'] - .02, ws[i1]['s'] + .02))); note.append('rep:' + ' '.join(HT[p:p + nlen])); break
        else: continue
        break
    if not cuts: return x, ws, None
    keep = np.ones(len(x), bool)
    for a, b in cuts: keep[int(max(0, a) * SR):int(min(len(x) / SR, b) * SR)] = False
    idx = np.nonzero(keep)[0]; y = x[idx]
    # short fades at the joins
    j = np.nonzero(np.diff(idx) > 1)[0]; f = int(.006 * SR)
    for p in j: y[max(0, p - f):p + 1] *= np.linspace(1, .1, len(y[max(0, p - f):p + 1])); y[p + 1:p + 1 + f] *= np.linspace(.1, 1, len(y[p + 1:p + 1 + f]))
    return fade(y), ws, '; '.join(note)
RES = {}
for k in sorted(SCR):
    x = build(k); log = []
    for it in range(3):
        x, ws, note = fix_once(k, x)
        if not note: break
        log.append(note)
    ws = words(x); heard = ' '.join(w['w'].strip() for w in ws)
    r = difflib.SequenceMatcher(a=stoks(SCR[k]), b=stoks(heard), autojunk=False).ratio()
    RES[k] = dict(heard=heard, ratio=round(r, 3), log=log)
    sf.write(f'fixed/{k}.wav', x.astype(np.float32), SR)
    if log or r < .9: print(k, round(r, 2), '|', ' / '.join(log), '|', heard[:130], flush=True)
json.dump(RES, open('fix.json', 'w'), indent=1)
