import json, re, numpy as np, soundfile as sf, noisereduce as nr, os
from scipy.signal import butter, sosfilt
SR = 48000; y, _ = sf.read('rec48.wav', dtype='float32'); W = json.load(open('words.json')); CH = json.load(open('chosen.json'))
# 1) noise profile from the quietest stretches between words, then spectral gating over the whole take
gaps = [(W[i]['e'] + .15, W[i + 1]['s'] - .15) for i in range(len(W) - 1) if W[i + 1]['s'] - W[i]['e'] > 1.2]
noise = np.concatenate([y[int(a * SR):int(b * SR)] for a, b in gaps[:40]])
y = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), y)
yd = nr.reduce_noise(y=y, sr=SR, y_noise=noise[:SR * 20], stationary=True, prop_decrease=.88, n_fft=2048)
sf.write('rec_clean.wav', yd, SR)
def seg(a, b): return yd[int(a * SR):int(b * SR)].copy()
def fade(x, n=int(.008 * SR)): x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
def bounds(w0, w1):
    a = W[w0]['s'] - .07; b = W[w1]['e'] + .2
    if w0 > 0: a = max(a, W[w0 - 1]['e'] + .03)
    if w1 + 1 < len(W): b = min(b, W[w1 + 1]['s'] - .04)
    return a, b
def squeeze_pauses(x, max_gap=.36, thr_db=-42):
    f = int(.02 * SR); n = len(x) // f; rms = np.array([np.sqrt(np.mean(x[i * f:(i + 1) * f] ** 2) + 1e-12) for i in range(n)]); db = 20 * np.log10(rms + 1e-9)
    quiet = db < max(thr_db, db.max() - 38); out = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            run = j - i; keep = min(run, int(max_gap / .02))
            if i == 0 or j == n: keep = min(run, 3)   # trim lead / tail silence
            out.append(x[i * f:(i * f) + keep * f]); i = j
        else: out.append(x[i * f:(i + 1) * f]); i += 1
    out.append(x[n * f:]); return np.concatenate(out)
def word_audio(wi, pad=.03): return fade(seg(W[wi]['s'] - pad, W[wi]['e'] + pad))
def find(ch, pat, n=0):
    hits = [i for i in range(ch['w0'], ch['w1'] + 1) if re.search(pat, W[i]['w'], re.I)]; return hits[n]
by = {(c['si'], c['li']): c for c in CH}
out_dir = '/home/user/desktop-tutorial/mitts-survives/mitts-explains/ep5_sun/vo_cb'; os.makedirs(out_dir, exist_ok=True)
for f in os.listdir(out_dir): os.remove(os.path.join(out_dir, f))
for c in CH:
    a, b = bounds(c['w0'], c['w1']); x = None
    if (c['si'], c['li']) == (4, 3):   # Eddington: "the Earth might be fusing" -> "the Sun might be fusing"
        e = find(c, r'earth'); sun = word_audio(find(by[(4, 0)], r'\bsun')); x = np.concatenate([fade(seg(a, W[e]['s'] - .01)), sun, fade(seg(W[e]['e'] + .01, b))])
    if (c['si'], c['li']) == (9, 4):   # "this chain makes about 90% of the energy" -> "this chain makes most of the energy"
        i0 = find(c, r'^\s*about'); i1 = find(c, r'90|%', 0)
        while i1 + 1 <= c['w1'] and re.search(r'%|percent', W[i1 + 1]['w']): i1 += 1
        most = word_audio(find(by[(15, 1)], r'most')); x = np.concatenate([fade(seg(a, W[i0]['s'] - .01)), most, fade(seg(W[i1]['e'] + .02, b))])
    if x is None: x = seg(a, b)
    x = squeeze_pauses(fade(x))
    rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) if np.any(np.abs(x) > .01) else .05
    x = np.tanh(x * (10 ** (-18 / 20) / rms) * 1.4) / 1.4   # level every line to the same loudness, soft-limit the peaks
    sf.write(f"{out_dir}/{c['si']:02d}_{c['li']}.wav", x.astype(np.float32), SR)
print(len(CH), 'clips', round(sum(len(sf.read(f'{out_dir}/{c["si"]:02d}_{c["li"]}.wav')[0]) for c in CH) / SR, 1), 's of speech')
