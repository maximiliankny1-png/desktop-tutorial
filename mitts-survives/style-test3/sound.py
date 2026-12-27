# Sound + lip sync for the style-test3 trailer (10 s). Writes vo/vo.json (mouth envelope) and audio.wav.
import json, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 10.0
N = int(SR * DUR)
rng = np.random.default_rng(3)
mix = np.zeros(N)

def at(sig, t, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j > i: mix[i:j] += sig[:j - i] * gain

def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def env(n, a, r): e = np.ones(n); a, r = int(a * SR), int(r * SR); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def tone(f, d, harm=(1, .5, .25)): t = np.arange(int(d * SR)) / SR; return sum(h * np.sin(2 * np.pi * f * (k + 1) * t) for k, h in enumerate(harm))

# --- voice: one take, two sentences (no re-voicing, no pitch tricks) ---
w, sr = sf.read('vo/take1.wav'); w = librosa.resample(w.astype(np.float32), orig_sr=sr, target_sr=SR)
A, B = w[:int(2.05 * SR)], w[int(2.18 * SR):]
A *= env(len(A), .005, .08); B *= env(len(B), .01, .1)
VA, VB = 4.45, 7.92
voice = np.zeros(N); voice[int(VA * SR):int(VA * SR) + len(A)] += A; voice[int(VB * SR):int(VB * SR) + len(B)] += B
voice /= np.abs(voice).max() / .8

# mouth envelope at 100 Hz from VA to the end
hop = SR // 100; seg = voice[int(VA * SR):]
rms = np.array([np.sqrt(np.mean(seg[i:i + hop] ** 2)) for i in range(0, len(seg) - hop, hop)])
rms = np.convolve(rms, np.ones(4) / 4, 'same'); m = np.clip((rms / (rms.max() * .55)) ** .8, 0, 1); m[m < .12] = 0
json.dump({'start': VA, 'env': [round(float(x), 3) for x in m]}, open('vo/vo.json', 'w'))

# --- ambience: wind + distant crows ---
wind = filt(rng.standard_normal(N), 'bandpass', [180, 900]) * (0.5 + 0.5 * np.sin(np.arange(N) / SR * 0.7) ** 2)
at(wind / np.abs(wind).max(), 0, .10)
for t in (1.2, 2.9):
    d = .22; tt = np.arange(int(d * SR)) / SR; caw = np.sin(2 * np.pi * (900 - 500 * tt / d) * tt) * filt(rng.standard_normal(len(tt)), 'bandpass', [700, 2500])
    at(caw * env(len(tt), .02, .1), t, .05)

# --- footsteps (Mitts every .37 s, Biscuit's paws in between) until he stops at 3.55 ---
def step(g):
    d = .09; s = filt(rng.standard_normal(int(d * SR)), 'bandpass', [120, 2000]) * np.exp(-np.arange(int(d * SR)) / SR * 45); return s * g
for k in range(10): at(step(.35), .15 + k * .37)
for k in range(17): at(step(.12), .3 + k * .205)

# --- music: warm pad (shots 1), tension drone (2-3), hit + title chord ---
def pad(freqs, d, g):
    s = sum(tone(f, d, (1, .3, .1)) for f in freqs) * env(int(d * SR), .8, 1.0); return filt(s, 'lowpass', 1800) * g
at(pad([110, 164.8, 220, 277.2], 3.8, .05), 0)
at(pad([55, 82.4, 110, 116.5], 4.3, .07), 3.55)                       # dark cluster under the growl and the Pale
riser = filt(rng.standard_normal(int(1.9 * SR)), 'bandpass', [400, 6000]) * np.linspace(0, 1, int(1.9 * SR)) ** 2
at(riser, 5.85, .09)
# growl (Biscuit)
d = 1.1; tt = np.arange(int(d * SR)) / SR
gr = filt(rng.standard_normal(len(tt)), 'bandpass', [70, 500]) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tt)) * env(len(tt), .08, .3)
at(gr / np.abs(gr).max(), 3.72, .45)
# the Pale: low breathy moans
for t, f in ((5.7, 140), (6.3, 120), (7.0, 155)):
    d = 1.0; tt = np.arange(int(d * SR)) / SR
    mo = filt(rng.standard_normal(len(tt)), 'bandpass', [f, f * 3]) * env(len(tt), .3, .5)
    at(mo / np.abs(mo).max(), t, .12)
# whoosh into the flash cut, boom on it, title chord + boom
wh = filt(rng.standard_normal(int(.45 * SR)), 'bandpass', [300, 5000]) * np.linspace(0, 1, int(.45 * SR)) ** 3
at(wh, 7.3, .25)
def boom(g):
    d = 1.6; tt = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * (55 - 20 * tt) * tt) * np.exp(-tt * 3) + filt(rng.standard_normal(len(tt)), 'lowpass', 200) * np.exp(-tt * 9) * .5) * g
at(boom(.7), 7.75); at(boom(.8), 8.85)
at(pad([110, 138.6, 164.8, 220, 329.6], 1.15, .09), 8.85)

mix += voice * 1.0
mix /= np.abs(mix).max() / .9
mix *= env(N, .02, .35)
sf.write('audio.wav', mix.astype(np.float32), SR)
print('audio.wav', DUR, 's; mouth frames', len(m))
