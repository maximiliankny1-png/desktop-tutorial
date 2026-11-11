# 1) re-cut every line with boundaries snapped to real silence (not whisper's rough word times)
import json, re, numpy as np, soundfile as sf, os
exec(open('align.py').read().split("WN = [norm")[0].split("SR = 48000")[0])   # imports
SR = 48000; yd, _ = sf.read('rec_clean.wav', dtype='float32'); W = json.load(open('words.json')); CH = json.load(open('chosen.json'))
f = int(.01 * SR); n = len(yd) // f; rms = np.array([np.sqrt(np.mean(yd[i * f:(i + 1) * f] ** 2) + 1e-12) for i in range(n)]); db = 20 * np.log10(rms + 1e-9)
floor = np.percentile(db, 12); thr = floor + 10
def silent_run(i, step, need=6):   # walk from frame i in direction step until `need` consecutive quiet frames; return the boundary frame
    run = 0; k = i
    while 0 <= k < n:
        run = run + 1 if db[k] < thr else 0
        if run >= need: return k - step * (need - 1) if step > 0 else k + (need - 1)
        k += step
    return k
def bounds(c):
    w0, w1 = c['w0'], c['w1']
    s0 = int(W[w0]['s'] * 100); e0 = int(W[w1]['e'] * 100)
    a = silent_run(s0 + 5, -1)            # back from inside the first word to silence
    b = silent_run(e0 - 5, +1)            # forward from inside the last word to silence
    a = max(a - 4, 0); b = min(b + 8, n)   # 40 ms before, 80 ms tail after
    return a * f / SR, b * f / SR
OUT = {}
for c in CH:
    a, b = bounds(c); OUT[f"{c['si']:02d}_{c['li']}"] = [round(a, 3), round(b, 3)]
json.dump(OUT, open('bounds.json', 'w'), indent=0)
print(len(OUT), 'bounds; floor', round(floor, 1), 'dB')
