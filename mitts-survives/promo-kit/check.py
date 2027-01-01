"""promo-kit/check.py <dir> <n> video.mp4 : THE PROMO STANDARD as numbers (see RETENTION.md). Prints every rule with ok / FAIL."""
import sys, json, subprocess, re, numpy as np
D, n, V = sys.argv[1:4]; L = json.load(open(f'{D}/plan{n}.json'))['lines']; S = json.load(open(f'{D}/shots{n}.json')); W, H = 108, 192
a = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-threads', '2', '-i', V, '-vf', f'fps=30,scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
g = a.mean(3); d = np.abs(np.diff(g, axis=0)).mean((1, 2)); dur = len(a) / 30; ok = []
def R(t, v, good): ok.append(bool(good)); print(f"  {'ok  ' if good else 'FAIL'} {t}: {v}")
f = L[0]; ln = [s['e'] - s['s'] for s in S]; print(f'PROMO {n}')
R('length 40-60 s', f'{dur:.1f} s', 40 <= dur <= 60)
R('first word at once', f"{f['words'][0]['s']:.2f} s", f['words'][0]['s'] <= .15)
R('hook said within 3 s', f"{f['e']:.2f} s", f['e'] <= 3.05)
R('movement in the first half second', f'{d[:15].mean():.1f} (old promos 0.95-2.7)', d[:15].mean() >= 1.5)
R('first cut within 2 s', f'{ln[0]:.2f} s', ln[0] <= 2.02)
R('average shot', f'{np.mean(ln):.2f} s (reel 1.35)', np.mean(ln) <= 1.7)
R('no shot over 2.1 s', f'longest {max(ln):.2f} s', max(ln) <= 2.1)
R('no two shots of one size in a row', sum(x['size'] == y['size'] for x, y in zip(S, S[1:])), all(x['size'] != y['size'] for x, y in zip(S, S[1:])))
st = [i for i, s in enumerate(S) if int(s['s'] * 30) + 8 < len(d) and d[int(s['s'] * 30 + .5) + 1:int(s['s'] * 30 + .5) + 7].mean() < .45]; R('every shot already moves when it starts', f'{len(st)} still: {st}', len(st) <= 1)
b = g.mean((1, 2)); R('bright (mean over the film / first frame)', f'{b.mean():.0f} / {b[0]:.0f}', b.mean() > 85 and b[0] > 80)
sat = (a.max(3) - a.min(3)).mean(); R('colourful', f'{sat:.0f}', sat > 70)
m = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', V, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+)', m)[-1]); R('loudness / peak', f'{I} LUFS / {P} dB', -15.5 < I < -12.9 and P <= -.8)
gaps = [round(y['s'] - x['e'], 2) for x, y in zip([q for q in L if q['w'] != '-'], [q for q in L if q['w'] != '-'][1:]) if y['s'] - x['e'] > 2.9]; R('no long hole without a voice (a countdown with a new picture every 1.6 s is fine)', gaps, all(max(e['e'] - e['s'] for e in S if e['e'] > x['e'] + .3 and e['s'] < y['s'] - .3) <= 1.6 and y['s'] - x['e'] < 4.4 for x, y in zip([q for q in L if q['w'] != '-'], [q for q in L if q['w'] != '-'][1:]) if y['s'] - x['e'] > 2.9))
print(f'  loop seam (last frame vs first, 0 = same picture): {np.abs(a[-1] - a[0]).mean():.0f}'); print('  ALL OK' if all(ok) else f'  {ok.count(False)} TO FIX')
