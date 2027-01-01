"""promo-kit/mix.py <dir> <n> out.wav : voices + its own score + effects on words. Cues come from <dir>/fx.py (FX[n], MUSIC[n]).
A cue is (line, when, effect, gain); when = 0 | 'word' | 'word#2' | 'word+0.2' | '+0.6' | '50%' | 'end'. Every spoken line ends up at least 7 dB over everything else."""
import sys, os, re, json, importlib.util, subprocess
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
D, n, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; SR = 48000; rng = np.random.default_rng(int(n) * 7)
P = json.load(open(f'{D}/plan{n}.json')); LN = P['lines']; TOT = P.get('total') or P.get('dur') or max(l['e'] for l in LN); N = int(TOT * SR)
sp = importlib.util.spec_from_file_location('fx', f'{D}/fx.py'); C = importlib.util.module_from_spec(sp); sp.loader.exec_module(C)
def flt(x, f, kind, o=2): b, a = butter(o, np.array(f) / (SR / 2), kind); return lfilter(b, a, x)
lp = lambda x, f, o=2: flt(x, min(f, 23000), 'low', o)
hp = lambda x, f, o=2: flt(x, f, 'high', o)
bp = lambda x, a, b, o=2: flt(x, [a, min(b, 23000)], 'band', o)
T = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
def ad(d, a, k): t = T(d); return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / k) * np.minimum((d - t) / .01, 1).clip(0, 1)
def gl(f0, f1, d, p=1): u = np.linspace(0, 1, int(d * SR)) ** p; return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR)
def sweep(d, f0, f1, q=1.7):
    x = nz(d); y = np.zeros_like(x); k = 24
    for i in range(k):
        a, b = len(x) * i // k, len(x) * (i + 1) // k; f = f0 * (f1 / f0) ** (i / k); s = max(0, a - 2000); y[a:b] = bp(x[s:b], max(50, f / q), min(21000, f * q))[a - s:]
    return y
def cat(*q): L_ = max(int(a * SR) + len(x) for a, x in q); y = np.zeros(L_); [y.__setitem__(slice(int(a * SR), int(a * SR) + len(x)), y[int(a * SR):int(a * SR) + len(x)] + x) for a, x in q]; return y
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
tone = lambda f, d, k, h=(1, .4, .2): sum(a * np.sin(2 * np.pi * f * (i + 1) * T(d)) for i, a in enumerate(h)) * ad(d, .004, k)
bellt = lambda f, d=1.4, k=.45: sum(a * np.sin(2 * np.pi * f * r * T(d)) * ad(d, .002, k / (1 + i * .6)) for i, (r, a) in enumerate([(1, 1), (2.76, .45), (5.4, .22)]))
pizz = lambda f, d=.45: (np.sin(2 * np.pi * f * T(d)) + .5 * np.sin(4 * np.pi * f * T(d)) + .2 * np.sin(6 * np.pi * f * T(d))) * ad(d, .003, .11)
keys = lambda f, d=1.6: (np.sin(2 * np.pi * f * T(d)) + .35 * np.sin(2 * np.pi * 2 * f * T(d)) + .12 * np.sin(2 * np.pi * 4 * f * T(d))) * ad(d, .005, .5)
def strg(f, d): t = T(d); v = 1 + .004 * np.sin(2 * np.pi * 5.2 * t); ph = 2 * np.pi * np.cumsum(f * v) / SR; return lp(sum(np.sin(k * ph + k) / k for k in range(1, 9)), 1900) * np.minimum(t / .22, 1) * np.minimum((d - t) / .3, 1).clip(0, 1) * .5
kick = lambda: gl(130, 45, .3, .4) * ad(.3, .001, .1)
hat = lambda: hp(nz(.06), 6500) * ad(.06, .001, .014)
shk = lambda: bp(nz(.09), 3500, 9000) * ad(.09, .012, .025)
rim = lambda: bp(nz(.05), 900, 2600) * ad(.05, .001, .012) * 2
# ------------------------------------------------------------------ effects
def ring(d=1.0): t = T(d); g = (np.sin(2 * np.pi * 24 * t) > -.2) * 1.; g = lp(g, 300); return (np.sin(2 * np.pi * 2093 * t) + .7 * np.sin(2 * np.pi * 2637 * t) + .4 * np.sin(2 * np.pi * 5230 * t)) * g * np.minimum((d - t) / .15, 1) * .4
def crack(d=.6): y = np.zeros(int(d * SR)); [y.__setitem__(slice(i, i + 900), y[i:i + 900] + hp(nz(900 / SR + .001)[:900], 1200) * np.exp(-np.arange(900) / 130) * g) for i, g in ((int(rng.random() ** 2 * (d - .05) * SR), rng.random()) for _ in range(26))]; return y + np.pad(gl(160, 55, .3) * ad(.3, .001, .08), (0, len(y) - int(.3 * SR)))
def steps(n_, per, f=900): return cat(*[(i * per, (bp(nz(.09), f * .5, f * 3) * ad(.09, .002, .022) + .6 * gl(140, 70, .09) * ad(.09, .001, .03)) * (.8 + .4 * (i % 2))) for i in range(n_)])
def sneeze(): return cat((0, sweep(.16, 2500, 900, 2) * ad(.16, .002, .06) * 2), (.03, (gl(420, 190, .28) + .5 * gl(840, 380, .28)) * ad(.28, .004, .09)), (.02, bp(nz(.5), 1500, 7000) * ad(.5, .005, .12)), (0, gl(110, 40, .6) * ad(.6, .001, .2)))
def choir(f, d): return sum(strg(f * r, d) for r in (1, 1.498, 2.003)) * .4
FXL = dict(
  whoosh=lambda: sweep(.34, 500, 3600) * np.sin(np.pi * np.linspace(0, 1, int(.34 * SR))) ** 2 * 1.3, swish=lambda: sweep(.2, 1500, 6000) * np.sin(np.pi * np.linspace(0, 1, int(.2 * SR))) ** 2,
  boom=lambda: gl(95, 32, 1.1, .5) * ad(1.1, .002, .34) * 1.5 + .25 * lp(nz(1.1), 300) * ad(1.1, .002, .2), thud=lambda: gl(150, 50, .35, .5) * ad(.35, .001, .1) + .3 * bp(nz(.35), 200, 900) * ad(.35, .001, .04),
  tick=lambda: bp(nz(.03), 2500, 7000) * ad(.03, .0005, .006) * 2.4, ticks=lambda: cat(*[(i * .25, bp(nz(.03), (2600, 1900)[i % 2], 7000) * ad(.03, .0005, .007) * 2.2) for i in range(8)]), ticktock=lambda: cat(*[(i * .5, (bellt((1850, 1480)[i % 2], .12, .025) + bp(nz(.12), 2000, 7000) * ad(.12, .0005, .008))) for i in range(3)]),
  ring=ring, ring2=lambda: ring(1.5), brr=lambda: ring(.45), crack=crack, icebreak=lambda: cat((0, crack(.9) * 1.3), (.05, hp(nz(.8), 3500) * ad(.8, .005, .16)), (.1, bellt(3100, .5, .1) * .4), (.17, bellt(3900, .5, .08) * .3)),
  boing=lambda: np.sin(2 * np.pi * np.cumsum(190 + 130 * np.sin(2 * np.pi * 9 * T(.7)) * np.exp(-T(.7) * 4) + 90 * T(.7)) / SR) * ad(.7, .003, .2), pop=lambda: gl(300, 950, .09) * ad(.09, .002, .035), plop=lambda: gl(900, 260, .12) * ad(.12, .001, .04), pops=lambda: cat(*[(i * .09, gl(300 + 60 * i, 900 + 90 * i, .08) * ad(.08, .002, .03)) for i in range(7)]),
  drip=lambda: cat((0, gl(700, 1900, .07) * ad(.07, .001, .03)), (.18, .35 * gl(800, 2000, .07) * ad(.07, .001, .03)), (.36, .15 * gl(800, 2000, .07) * ad(.07, .001, .03))), squeak=lambda: (gl(1100, 2100, .24) + .5 * gl(2200, 4200, .24)) * ad(.24, .02, .12) * (1 + .5 * np.sin(2 * np.pi * 40 * T(.24))),
  sneeze=sneeze, echo=lambda: cat(*[(i * .26, lp(sneeze(), 2600 - i * 450) * (.6 ** i)) for i in range(5)]), sniff=lambda: cat((0, sweep(.12, 2200, 4200) * ad(.12, .03, .05)), (.17, sweep(.14, 2200, 4800) * ad(.14, .03, .05))), inhale=lambda: sweep(1.1, 900, 3800) * np.linspace(0, 1, int(1.1 * SR)) ** 2,
  stamp=lambda: cat(*[(i * .285, gl(170, 60, .2) * ad(.2, .001, .06) + .6 * bp(nz(.2), 600, 3000) * ad(.2, .001, .018)) for i in range(5)]), coin=lambda: cat((0, bellt(2640, .8, .22)), (.11, bellt(3520, .9, .3)), (.34, .4 * bellt(2640, .5, .12))), bell=lambda: cat((0, bellt(1976, 1.3, .4)), (.19, .6 * bellt(1976, 1, .3)), (.33, .35 * bellt(1976, .8, .25))), ding=lambda: bellt(1568, 1.6, .5), buzz=lambda: np.tanh(4 * np.sin(2 * np.pi * 118 * T(.34))) * ad(.34, .004, .6) * .5,
  creak=lambda: np.sin(2 * np.pi * np.cumsum(210 + 170 * np.linspace(0, 1, int(.9 * SR)) + 40 * np.sin(2 * np.pi * 7 * T(.9))) / SR) ** 9 * ad(.9, .08, .7) * 1.2, slam=lambda: gl(120, 38, .8, .4) * ad(.8, .001, .2) * 1.6 + bp(nz(.8), 150, 2200) * ad(.8, .001, .05), knock=lambda: cat(*[(i * .27, gl(190, 90, .16) * ad(.16, .001, .045) * 1.5 + .5 * bp(nz(.16), 400, 1800) * ad(.16, .001, .015)) for i in range(3)]), rattle=lambda: cat(*[(i * .07, bp(nz(.05), 1200, 4000) * ad(.05, .001, .012) * 1.6 + .5 * bellt(900 + 60 * (i % 3), .06, .02)) for i in range(11)]),
  steps=lambda: steps(4, .33), run=lambda: steps(9, .155), tiptoe=lambda: steps(4, .36, 1600) * .6, crunch=lambda: cat(*[(i * .34, bp(nz(.16), 1200, 5200) * ad(.16, .02, .05)) for i in range(4)]), heart=lambda: cat(*[(i * .62 + j * .17, gl(75, 40, .2) * ad(.2, .003, .07) * (1.5 if j == 0 else 1)) for i in range(3) for j in range(2)]),
  slide=lambda: sweep(1.2, 700, 2600) * np.minimum(T(1.2) / .1, 1) * .8, splash=lambda: lp(nz(1), 3000) * ad(1, .02, .25), knit=lambda: cat(*[(i * .105, bellt(2300 + 250 * (i % 2), .07, .012) + .5 * bp(nz(.07), 3000, 8000) * ad(.07, .001, .008)) for i in range(14)]), flump=lambda: cat(*[(rng.random() * 1.7, lp(nz(.16), 700) * ad(.16, .006, .04) * (1 + rng.random())) for _ in range(44)]) * 1.5, rustle=lambda: bp(nz(.6), 1500, 6000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 7 * T(.6)))) * ad(.6, .03, .4) * .6,
  sting=lambda: sum(strg(mid(m), 1.5) for m in (50, 51, 57, 62, 63)) * .5 * ad(1.5, .003, .6) + gl(80, 36, 1.5, .5) * ad(1.5, .002, .4), eerie=lambda: sum(strg(mid(m) * (1 + .002 * i), 2.4) for i, m in enumerate((74, 75, 81))) * .35, tada=lambda: cat(*[(i * .09, keys(mid(m), 1.2)) for i, m in enumerate((67, 72, 76, 79, 84))]), glint=lambda: cat(*[(i * .05, bellt(mid(m), .9, .25) * .7) for i, m in enumerate((84, 88, 91, 96))]), awoke=lambda: choir(98, 2.2) * ad(2.2, .12, 1.4), rise=lambda: sweep(1.6, 250, 5000) * np.linspace(0, 1, int(1.6 * SR)) ** 2.4 * 1.2, rev=lambda: bellt(880, 1.1, .35)[::-1],
  wind=lambda: bp(nz(2.6), 300, 1100) * np.sin(np.pi * np.linspace(0, 1, int(2.6 * SR))) * 1.1, breath=lambda: sweep(.7, 2600, 1100) * np.sin(np.pi * np.linspace(0, 1, int(.7 * SR))) ** 2 * .8, laugh=lambda: cat(*[(i * .14, (gl(330 - 14 * i, 250 - 10 * i, .11) + .4 * gl(660 - 28 * i, 500 - 20 * i, .11)) * ad(.11, .008, .05)) for i in range(7)]), munch=lambda: cat(*[(i * .17, bp(nz(.09), 900, 4200) * ad(.09, .003, .03) * 1.6) for i in range(4)]), snore=lambda: np.sin(2 * np.pi * 62 * T(1)) ** 7 * np.sin(np.pi * np.linspace(0, 1, SR)) + .3 * bp(nz(1), 300, 1200) * np.sin(np.pi * np.linspace(0, 1, SR)), scream=lambda: gl(600, 1300, .5) * ad(.5, .02, .3) * (1 + .4 * np.sin(2 * np.pi * 14 * T(.5))), blink=lambda: cat((0, gl(300, 120, .08) * ad(.08, .002, .03)), (.06, sweep(.12, 2500, 900) * ad(.12, .01, .04))), whip=lambda: sweep(.16, 900, 7000) * ad(.16, .05, .05) * 1.6, fire=lambda: lp(nz(1.5), 900) * .25 + cat(*[(rng.random() * 1.4, hp(nz(.02), 2000) * ad(.02, .0005, .004)) for _ in range(16)], (1.49, np.zeros(480))))
# ------------------------------------------------------------------ time of a cue
def at(i, w):
    L = LN[i]
    if isinstance(w, (int, float)): return L['s'] + w
    if w == 'end': return L['e']
    if w[0] in '+-': return L['s'] + float(w)
    if w[-1] == '%': return L['s'] + (L['e'] - L['s']) * float(w[:-1]) / 100
    m = re.match(r"^(.*?)(?:#(\d))?([+-][\d.]+)?$", w); q = [x for x in L['words'] if re.sub(r"[^a-z']", '', x['w'].lower()).startswith(m[1].lower())]
    if not q: print('  cue word not found:', i, w); return L['s']
    return q[int(m[2] or 1) - 1]['s'] + float(m[3] or 0)
buf = {k: np.zeros(N + SR * 4) for k in ('voc', 'fx', 'mus')}
def put(b, t, x, g=1.): i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); j = min(len(buf[b]), i + len(x)); buf[b][i:j] += x[:j - i] * g
seg = []
for L in LN:
    if L['w'] == '-' or not L.get('wav'): continue
    y, sr = sf.read(f"{D}/vo/{L['wav']}.wav"); y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=SR)
    if L['w'] in 'AXY':   # not human: a cold double and a little tunnel echo, same pitch and length, every word clear
        e = np.zeros(len(y) + int(.5 * SR)); e[:len(y)] += y; q = bp(y, 400, 3800)
        for dl, g in ((.019, .34), (.17, .2), (.34, .09)) if L['w'] != 'Y' else ((.013, .3), (.12, .12)): a = int(dl * SR); e[a:a + len(q)] += g * q
        y = e
    y = hp(y, 80); loud = np.sqrt(np.mean(y[np.abs(y) > .02] ** 2) + 1e-9); q = L.get('mood') == 'whisper'; y = y * np.clip((.15 if q else .19) / loud, .5, 4)
    put('voc', L['s'], np.tanh(y * 1.15) / 1.1); seg.append((L['s'], L['s'] + min(len(y) / SR, L['e'] - L['s']), L.get('t')))
for i, w, name, g in C.FX[int(n)]:
    for k, nm in enumerate(name.split('+')): x = FXL[nm](); put('fx', at(i, w), x / (np.max(np.abs(x)) + 1e-9) * .32, g)
SH = json.load(open(f'{D}/shots{n}.json')); loud_cut = {'XL', 'XS'}
for a, b in zip(SH, SH[1:]):   # quiet air on the big size jumps only
    if a['size'] in loud_cut and b['size'] in ('S', 'XS') or a['size'] in ('S', 'XS') and b['size'] == 'XL': x = FXL['swish'](); put('fx', b['s'] - .1, x / np.max(np.abs(x)) * .05)
# ------------------------------------------------------------------ score: (line, when, style, bpm, chords)  style None = silence
def score(st, bpm, ch, t0, t1, lev):
    b = 60 / bpm; k = 0; g = lev
    while t0 + k * b / 2 < t1 - .02:
        t = t0 + k * b / 2; h = k % 8; bar = k // 8; root, tri = ch[bar % len(ch)]; m = [root + 12 + x for x in tri]; on = lambda x, gg, tt=0: put('mus', t + tt, x[: int(max(.05, t1 - t - tt + .05) * SR)] * 1., gg * g)
        if st == 'clock':
            on(bp(nz(.03), (3000, 2000)[k % 2], 8000) * ad(.03, .0005, .006), .5); on(pizz(mid(m[[0, 1, 2, 1, 0, 2, 1, 2][h]] + 12)), .22 + .03 * min(bar, 5))
            if h in (0, 3, 6): on(pizz(mid(root)), .5)
            if bar > 1 and h % 4 == 0: on(kick(), .6)
        elif st == 'sneak':
            if h in (0, 4): on(pizz(mid(root)), .6)
            if h in (2, 5, 7): on(pizz(mid(m[(k * 7) % 3] + (12 if h == 7 else 0))), .32)
            if h == 6: on(shk(), .12)
        elif st == 'run':
            on(pizz(mid(root)), .5); on(hat(), .2 if k % 2 else .1); on(pizz(mid(m[k % 3] + 12)), .25)
            if h % 2 == 0: on(kick(), .7)
            if h in (2, 6): on(rim(), .35)
        elif st == 'muzak':   # elevator bossa: the happiest music in the world
            if h in (0, 3, 4, 7): on(keys(mid(root), .5), .34)
            if h in (0, 3, 6): [on(keys(mid(x), .6), .11) for x in m]
            on(shk(), .13 if k % 2 == 0 else .07)
            if h in (1, 4, 6): on(rim(), .12)
            mel = [12, None, 7, 9, None, 11, None, 7, 9, None, 7, 4, None, 2, 4, None][k % 16]
            if mel is not None: on(bellt(mid(root + 24 + mel), .8, .2), .1)
        elif st == 'oompah':
            if h in (0, 4): on(tone(mid(root), .3, .14, (1, .5, .3, .2)), .42)
            if h in (2, 6): [on(pizz(mid(x), .25), .17) for x in m]
            mel = [0, None, 3, 2, 0, None, -1, 0, 3, None, 7, 6, 3, None, 2, None][k % 16]
            if mel is not None: on(tone(mid(root + 24 + mel), .3, .12, (1, .05, .35)), .13)
        elif st == 'waltz':
            q = k % 6
            if q == 0: on(keys(mid(root), .9), .4)
            if q in (2, 4): [on(pizz(mid(x), .4), .14) for x in m]
            on(bellt(mid(m[(k * 5) % 3] + 12), 1, .3), .09)
        elif st == 'mystery':
            if h == 0: on(strg(mid(root), b * 4.2), .3); [on(strg(mid(x), b * 4.2), .1) for x in m]
            if h in (0, 1): on(kick(), .5 if h == 0 else .3)
            if h in (2, 4, 7): on(bellt(mid(m[(k * 5) % 3] + 24), 1.4, .4), .08)
        elif st in ('heart', 'epic'):
            on(keys(mid(m[[0, 1, 2, 1][k % 4]] + (12 if h > 3 else 0))), .2)
            if h == 0: on(keys(mid(root), 2), .4); [on(strg(mid(x + 12), b * 4.2), .16 if st == 'epic' else .08) for x in m]
            if st == 'epic':
                if h % 2 == 0: on(kick(), .8)
                on(hat(), .12)
        elif st == 'drone':
            if h == 0: on(strg(mid(root - 12), b * 4.3), .5); on(strg(mid(root + 1), b * 4.3), .08)
        k += 1
MU = C.MUSIC[int(n)]
for j, m in enumerate(MU):
    t0 = at(m[0], m[1]); t1 = at(MU[j + 1][0], MU[j + 1][1]) if j + 1 < len(MU) else TOT
    if m[2]: score(m[2], m[3], m[4], t0, t1, m[5] if len(m) > 5 else 1)
voc, fx, mus = (buf[k][:N] for k in ('voc', 'fx', 'mus')); tail = buf['fx'][N:N + SR] + buf['mus'][N:N + SR]; fx[:len(tail)] += tail[:N] * .5   # what rings past the end comes back at the start: no seam in the loop
mus = mus / (np.sqrt(np.mean(mus[np.abs(mus) > 1e-4] ** 2)) + 1e-9) * .05
ev = np.zeros(N)
for a, b, _ in seg: ev[int(a * SR):int(b * SR)] = 1
k = int(.05 * SR); ev = np.convolve(ev, np.ones(k) / k, 'same'); mus *= 1 - .4 * ev; fx *= 1 - .25 * ev
K = lambda x: hp(x, 150); worst = 99; VK, BK = K(voc), K(fx + mus)
for a, b, t in seg:   # every line at least 7.5 dB over the bed, in the band where speech lives
    i, j = int(a * SR), int(b * SR); v, q = np.sqrt(np.mean(VK[i:j] ** 2)), np.sqrt(np.mean(BK[i:j] ** 2)) + 1e-9; s = 20 * np.log10(v / q)
    if s < 7.5: g = 10 ** ((s - 7.5) / 20); w = np.ones(N); w[i:j] = g; w = np.convolve(w, np.ones(k) / k, 'same'); fx *= w; mus *= w
    worst = min(worst, max(s, 7.5))
y = voc + fx + mus; y = np.tanh(y * 1.1) / 1.1; sf.write(OUT + '.raw.wav', y, SR)
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', OUT + '.raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; q = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', OUT + '.raw.wav', '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}", '-ar', '48000', '-ac', '2', OUT], check=True); os.remove(OUT + '.raw.wav')
print(f'promo {n}: {TOT:.1f} s, {len(C.FX[int(n)])} effects, quietest gap voice over bed {worst:.1f} dB')
