"""Sound of the like/subscribe break, then splice it into the episode's audio at the cut.  python likesub/audio.py audio.wav out.wav   (needs plan.json from render.js info)"""
import json, os, sys
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D); SR = 48000; P = json.load(open(D + '/plan.json')); rng = np.random.default_rng(3)
f0, nf = round(P['cut'] * P['fps']), round(P['dur'] * P['fps']); N = round(nf / P['fps'] * SR); C = round(f0 / P['fps'] * SR)
t_ = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, k): b, a = butter(2, np.array(f) / (SR / 2), k); return lfilter(b, a, x)
voc, fx, mus = np.zeros(N), np.zeros(N), np.zeros(N)
def put(b, t, x, g=1.):
    i = int(t * SR); a = max(0, -i); x = x[a:]; i = max(0, i); x = x[:N - i]; b[i:i + len(x)] += x * g
for l in P['lines']:
    y, sr = sf.read(os.path.join(R, l['wav'])); y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=SR); put(voc, l['start'], y * np.clip(.19 / np.sqrt(np.mean(y[np.abs(y) > .02] ** 2)), .75, 2.2))
def pluck(f, d=.5): t = t_(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .15 * np.sin(6 * np.pi * f * t) * np.exp(-t * 16)) * np.exp(-t * 8) * np.minimum(1, t / .003)
def pop(f=420, up=2.2): t = t_(.12); return np.sin(2 * np.pi * f * (t + up * t * t * 4)) * np.exp(-t * 34)
def ding(f, d=1.4): t = t_(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in ((1, 1, 3), (2.0, .4, 5), (2.76, .3, 7), (5.4, .12, 14)))
def click(): t = t_(.05); return filt(rng.standard_normal(len(t)), [900, 5000], 'band') * np.exp(-t * 130) + .8 * np.sin(2 * np.pi * 170 * t) * np.exp(-t * 60)
def whoosh(d, up=True): t = t_(d); n = rng.standard_normal(len(t)); u = t / d; lo, hi = filt(n, [250, 900], 'band'), filt(n, [900, 4200], 'band'); k = u if up else 1 - u; return (lo * (1 - k) + hi * k) * np.sin(np.pi * u) ** 2
A, sr = sf.read(sys.argv[1], dtype='float32'); assert sr == SR; m = A.mean(1) if A.ndim > 1 else A
# the story winds down like a tape, and winds up again
src = m[C:C + SR]; n = int(.42 * SR); sp = np.linspace(1, 0, n) ** 1.2; x = np.interp(np.cumsum(sp), np.arange(len(src)), src) * np.linspace(1, .2, n); put(fx, 0, x)
put(fx, .05, np.sin(2 * np.pi * np.cumsum(np.linspace(420, 60, int(.4 * SR))) / SR) * np.linspace(.8, 0, int(.4 * SR)), .22); put(fx, .06, click(), .5); put(fx, .15, whoosh(.45), .22)
end = P['play'] + .16; put(fx, P['play'], click(), .5); put(fx, end, whoosh(.42, True), .25); n = int(.36 * SR); put(fx, end + .05, np.sin(2 * np.pi * np.cumsum(np.linspace(70, 460, n)) / SR) * np.linspace(0, .8, n), .18)
# a small, cheeky plucked tune while the story waits
b = 60 / 132 / 2; seq = [0, None, 4, 7, None, 4, 9, 7, 5, None, 9, 12, None, 9, 7, 4]; t = .62; i = 0
while t < P['play'] - .1:
    s = seq[i % 16]
    if s is not None: put(mus, t, pluck(392 * 2 ** (s / 12)), .3)
    if i % 4 == 0: put(mus, t, pluck(98 * 2 ** ([0, 5][(i // 8) % 2] / 12), .7), .5)
    if i % 2: put(mus, t, filt(rng.standard_normal(int(.04 * SR)), 6000, 'high') * np.exp(-t_(.04) * 90), .16)
    t += b; i += 1
put(fx, P['lines'][2]['start'] - .25, pop(), .3); put(fx, P['like'], click(), .7); put(fx, P['like'] + .02, pop(620), .4); put(fx, P['like'] + .04, ding(1047, .9), .13)
put(fx, P['sub'] - .05, pop(360), .3); put(fx, P['press'] - .6, whoosh(.5), .2); put(fx, P['press'], click(), .9); put(fx, P['press'], np.sin(2 * np.pi * 70 * t_(.25)) * np.exp(-t_(.25) * 16), .6)
for k, f in enumerate((1319, 1568, 2093)): put(fx, P['press'] + .05 + k * .09, ding(f, 1.2), .13)
r = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
for l in P['lines']:   # every spoken line at least 7 dB above music and effects
    a, b_ = int((l['start'] - .05) * SR), int((l['end'] + .04) * SR); g = min(1, r(voc[a:b_]) / 2.24 / r(mus[a:b_] + fx[a:b_])); mus[a:b_] *= g; fx[a:b_] *= g
clip = np.tanh((voc + mus * .8 + fx) * 1.05) * .95; k = int(.004 * SR); fo = np.ones(k); clip[-k:] *= np.linspace(1, 0, k); head, tail = m[:C].copy(), m[C:].copy(); tail[:k * 3] *= np.linspace(0, 1, k * 3)
out = np.concatenate([head, clip.astype(np.float32), tail]); sf.write(sys.argv[2], np.stack([out, out], 1).astype(np.float32), SR); sf.write(D + '/clip.wav', clip.astype(np.float32), SR)
print('clip', round(N / SR, 2), 's; total', round(len(out) / SR, 2), '; voice', round(20 * np.log10(r(voc[voc != 0])), 1), 'dB; story voice', round(20 * np.log10(r(m[int(407.8 * SR):int(409.7 * SR)])), 1))
