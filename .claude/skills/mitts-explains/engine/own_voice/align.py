import json, re, difflib, numpy as np, soundfile as sf, noisereduce as nr
from scipy.signal import butter, sosfilt
SR = 48000
y, _ = sf.read('rec48.wav', dtype='float32')
W = json.load(open('words.json'))
src = open('/home/user/desktop-tutorial/mitts-survives/mitts-explains/ep5_sun/build_audio.py').read()
scenes = re.findall(r'dict\(id="(\w+)".*?vo=\[(.*?)\]\)', src, re.S)
LINES = [(si, li, t) for si, (sid, body) in enumerate(scenes) for li, t in enumerate(re.findall(r'\("(.+?)", 1\.0, 0\)', body))]
NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point percent".split())
CONTR = {"it's": "it is", "there's": "there is", "don't": "do not", "can't": "can not", "wasn't": "was not", "that's": "that is", "isn't": "is not", "you'd": "you would", "we're": "we are", "they're": "they are"}
def canon(w):
    w = w.replace('ou', 'o'); w = re.sub(r'(.)\1', r'\1', w)
    if w.endswith('tre'): w = w[:-3] + 'ter'
    if w.endswith('tres'): w = w[:-4] + 'ters'
    return {'tones': 'tons', 'tone': 'ton'}.get(w, w)
def norm(s):
    out = []
    s = s.lower().replace('-', ' ').replace('’', "'")
    for k, v in CONTR.items(): s = re.sub(r"\b" + re.escape(k) + r"\b", v, s)
    for w in re.sub(r"[^a-z0-9' ]", " ", s).split():
        w = w.replace("'", "")
        if any(ch.isdigit() for ch in w) or w in NUMW: continue
        out.append(canon(w))
    return out
WN = [norm(w['w']) for w in W]
# flatten: token list with word index
toks = [(i, x) for i, ws in enumerate(WN) for x in ws]
TT = [x for _, x in toks]
pos = 0; chosen = []
for si, li, text in LINES:
    T = norm(text); n = len(T); best = []
    hi = min(len(TT), pos + 700)
    for s0 in range(pos, hi):
        if TT[s0] != T[0] and (n < 2 or TT[s0] != T[1]): continue
        for L in range(max(1, n - 4), n + 5):
            if s0 + L > len(TT): break
            r = difflib.SequenceMatcher(a=T, b=TT[s0:s0 + L], autojunk=False).ratio()
            best.append((r, s0, L))
    if not best: print('NO MATCH', si, li, text); continue
    top = max(b[0] for b in best)
    cand = [b for b in best if b[0] >= top - .03]
    r, s0, L = max(cand, key=lambda b: (b[1], b[0]))   # the latest of the best takes
    # refine inside that take: best ratio, then the earliest start and the longest span
    near = [b for b in best if abs(b[1] - s0) <= 8 and b[0] >= top - .03]
    r, s0, L = max(near, key=lambda b: (round(b[0], 3), -b[1], b[2]))
    wi0, wi1 = toks[s0][0], toks[s0 + L - 1][0]
    isnum = lambda w: bool(re.search(r'\d', w)) or re.sub(r'[^a-z]', '', w.lower()) in NUMW
    while wi0 > 0 and isnum(W[wi0 - 1]['w']) and W[wi0]['s'] - W[wi0 - 1]['e'] < .4: wi0 -= 1
    while wi1 + 1 < len(W) and isnum(W[wi1 + 1]['w']) and W[wi1 + 1]['s'] - W[wi1]['e'] < .4: wi1 += 1
    chosen.append(dict(si=si, li=li, text=text, w0=wi0, w1=wi1, score=round(r, 3), heard=' '.join(w['w'].strip() for w in W[wi0:wi1 + 1])))
    pos = s0 + L
json.dump(chosen, open('chosen.json', 'w'), indent=1)
for ch in chosen:
    flag = '' if ch['score'] >= .9 else '  <-- check'
    print(f"{ch['si']:02d}_{ch['li']} {ch['score']:.2f} {W[ch['w0']]['s']:7.1f}  {ch['heard']}{flag}")
