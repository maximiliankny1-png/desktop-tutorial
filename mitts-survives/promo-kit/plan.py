"""python promo-kit/plan.py gift/promo3 2 [3 ...]  -> <dir>/plan<n>.json : start/end of every line, word times, mouth envelope (60/s). Lines without a recording yet get an estimated length."""
import sys, os, json
import numpy as np, soundfile as sf, importlib.util
D = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); sys.argv[1] = D
sp = importlib.util.spec_from_file_location('pv', HERE + '/voice.py')
import hashlib
sq = importlib.util.spec_from_file_location('pscript', D + '/script.py'); ps = importlib.util.module_from_spec(sq); sq.loader.exec_module(ps)
def key(w, t, m): return hashlib.md5(f'{w}|{t}|{m}'.encode()).hexdigest()[:12]
def build(n):
    T = 0.0; out = []; miss = 0
    for l in ps.P[n]['lines']:
        if l['w'] == '-': out.append(dict(w='-', t='', s=round(T, 3), e=round(T + l['dur'], 3), words=[], env=[])); T += l['dur']; continue
        k = key('N' if l['w'] == 'A' else l['w'], l['t'], l['mood']); p = f'{D}/vo/{k}'; sl = l.get('speed', 1)
        if os.path.exists(p + '.json'):
            y, sr = sf.read(p + '.wav'); d = len(y) / sr; W = [dict(w=w, s=round(T + a, 3), e=round(T + b, 3)) for w, a, b in json.load(open(p + '.json'))]
            h = sr // 60; env = [float(np.sqrt((y[i:i + h] ** 2).mean())) for i in range(0, len(y) - h, h)]; mx = np.percentile(env, 92) + 1e-6; env = [round(min(1, e / mx), 2) for e in env]
        else:
            miss += 1; ws = l['t'].split(); tot = sum(len(w) + 2 for w in ws); d = .3 + tot * .062; c = .05; W = []
            for w in ws: q = (len(w) + 2) * .062; W.append(dict(w=w, s=round(T + c, 3), e=round(T + c + q - .03, 3))); c += q
            env = [round(.5 + .5 * np.sin(i * .5), 2) for i in range(int(d * 60))]
        out.append(dict(w=l['w'], t=l['t'], s=round(T, 3), e=round(T + d, 3), words=W, env=env, wav=k)); T += d + l['gap']
    json.dump(dict(n=n, fps=60, dur=round(T, 3), lines=out), open(f'{D}/plan{n}.json', 'w')); print(n, round(T, 1), 's', miss, 'lines estimated')
for n in map(int, sys.argv[2:]): build(n)
