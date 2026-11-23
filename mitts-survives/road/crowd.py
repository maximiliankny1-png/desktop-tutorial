"""Background crowd for the cold open: people shouting for a torch, parents hushing, children crying (far off, in the dark east stand).
Shouts and hushes are Kokoro voices (not the cast's); the children's crying is synthesized (pitched sobs through vowel formants).
python3 crowd.py  -> sfx/crowd.wav (48 kHz mono, ~14 s), cached"""
import os, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; OUT = os.path.join(HERE, "sfx", "crowd.wav")
rng = np.random.default_rng(3)
def bp(x, f0, f1): b, a = butter(2, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, f): b, a = butter(2, f / (SR / 2), 'low'); return lfilter(b, a, x)
def sob(d, f0, seed):  # one child's crying: "waa-aa" phrases with pitch falling, catches of breath between
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n); p = 0.0
    while p < d - .4:
        L = r.uniform(.6, 1.4); a, b = int(p * SR), min(n, int((p + L) * SR)); tt = t[a:b] - p
        f = f0 * (1.15 - .3 * tt / L) * (1 + .03 * np.sin(2 * np.pi * 7 * tt)) * (1 + .04 * r.standard_normal() )
        ph = 2 * np.pi * np.cumsum(f) / SR; src = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 18)) + .3 * r.standard_normal(len(tt))
        v = .55 * bp(src, 850, 1300) + .35 * bp(src, 1500, 2300) + .2 * bp(src, 2900, 3600)
        env = np.sin(np.pi * np.clip(tt / L, 0, 1)) ** .6 * (1 - .4 * (np.sin(2 * np.pi * r.uniform(2, 4) * tt) > .7)); y[a:b] += v * env
        g = int((p + L) * SR); gl = int(.25 * SR)
        if g + gl < n: y[g:g + gl] += bp(r.standard_normal(gl), 1500, 5000) * np.sin(np.pi * np.linspace(0, 1, gl)) * .12   # a gasp
        p += L + r.uniform(.3, .7)
    return y / (np.abs(y).max() + 1e-6)
def kokoro_lines():
    from kokoro_onnx import Kokoro
    k = Kokoro('/tmp/claude-0/tts/kokoro-v1.0.onnx', '/tmp/claude-0/tts/voices-v1.0.bin')
    L = [("Torch! Somebody get a torch!", "am_adam", 1.15, .2), ("Shh, shh. It's okay, sweetheart.", "af_bella", .95, 1.6), ("Where's the light? I can't see!", "bm_george", 1.15, 3.4),
         ("Hush now. Hush. I've got you.", "bf_emma", .9, 5.2), ("Any torch! Anyone!", "am_fenrir", 1.2, 6.6), ("Mum? Mum!", "af_sky", 1.1, 8.4), ("Stay where you are!", "am_eric", 1.1, 10.2), ("It's okay, it's okay.", "af_nicole", .95, 11.6)]
    out = []
    for text, v, sp, at in L:
        y, sr = k.create(text, voice=v, speed=sp, lang="en-us"); y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=SR); out.append((at, y / (np.abs(y).max() + 1e-6)))
    return out
if not os.path.exists(OUT):
    D = 14.0; n = int(D * SR); mix = np.zeros(n)
    for i, (f0, at, g) in enumerate([(430, .4, .5), (520, 2.5, .38), (390, 6.0, .42), (470, 9.0, .35)]):
        s = sob(D - at, f0, i + 1); a = int(at * SR); mix[a:a + len(s)] += s[: n - a] * g
    for at, y in kokoro_lines():
        a = int(at * SR); y = y[: n - a]; mix[a:a + len(y)] += y * (.55 if "Shh" in "" else .5)
    # far away, in a concrete stand: lowpass + a slap of echo + a little room
    mix = lp(mix, 2600); e = np.zeros(n); d1, d2 = int(.11 * SR), int(.27 * SR); e[d1:] += .45 * mix[:-d1]; e[d2:] += .28 * mix[:-d2]; mix = mix + e
    mix = mix / (np.abs(mix).max() + 1e-6) * .9; sf.write(OUT, mix.astype(np.float32), SR)
print("crowd", OUT)
