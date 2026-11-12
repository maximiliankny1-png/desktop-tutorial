# python3 audio.py out.wav : ambience, footsteps (from the same walk timing as index.html), growl, sting, Mitts's cached line
import numpy as np, soundfile as sf, math
SR = 48000; N = SR * 10; out = np.zeros(N); rng = np.random.default_rng(3)
def put(x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x)); out[i:j] += x[:j - i] * g
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def lp(x, k=8): return np.convolve(x, np.ones(k) / k, 'same')
# wind + low drone
w = lp(rng.standard_normal(N), 60); w /= np.abs(w).max(); out += w * .05 * (1 + .4 * np.sin(np.arange(N) / SR * .7))
out += np.sin(2 * np.pi * 55 * np.arange(N) / SR) * .02 * np.clip((np.arange(N) / SR - 5) / 1.5, 0, 1)
def trav(t, t0, t1, a=.45):
    D = t1 - t0; tau = min(max(t - t0, 0), D); v = 1 / (D - a)
    return .5 * v * tau * tau / a if tau < a else v * (tau - a / 2) if tau < D - a else 1 - .5 * v * (D - tau) ** 2 / a
def steps(x0, x1, t0, t1, stride, a, g):
    last = None
    for i in range(int(t0 * 300), int(t1 * 300) + 2):
        t = i / 300; ph = .3 + (x0 + (x1 - x0) * trav(t, t0, t1, a) - x0) / stride * 2 * math.pi; k = math.floor(ph / math.pi)
        if last is not None and k != last: n = int(.09 * SR); put(lp(rng.standard_normal(n), 6) * env(n, .002, .025), t, g)
        last = k
steps(760, 1250, .35, 4.7, .8 * 520, .45, .25); steps(880, 1380, .2, 4.4, .55 * 236, .5, .08)
n = int(1.6 * SR); tt = np.arange(n) / SR; growl = lp(rng.standard_normal(n), 30) * (1 + .8 * np.sin(2 * np.pi * 26 * tt)) * np.minimum(1, tt / .2) * np.exp(-tt / 1.2); put(growl / np.abs(growl).max(), 5.2, .35)
n = int(2.5 * SR); tt = np.arange(n) / SR; sting = (np.sin(2 * np.pi * 46 * tt) + .5 * np.sin(2 * np.pi * 92 * tt * (1 + .002 * tt))) * np.exp(-tt / .9) + lp(rng.standard_normal(n), 3) * np.exp(-tt / .15) * .4; put(sting, 6.0, .45)
v, sr = sf.read('../haven/vo/c94396dbfd55.wav'); v = v if v.ndim == 1 else v.mean(1)
if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) / SR, np.arange(len(v)) / sr, v)
put(v / np.abs(v).max() * .8, 6.85)
fade = np.minimum(1, np.minimum(np.arange(N) / (.4 * SR), (N - np.arange(N)) / (.5 * SR))); out = np.tanh(out * fade * 1.1) * .9
sf.write(__import__('sys').argv[1], np.stack([out, out], 1).astype(np.float32), SR)
