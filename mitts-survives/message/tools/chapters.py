"""fill the chapters into YOUTUBE.md (times after the like break are shifted by its length):  python tools/chapters.py"""
import json, re
TL = json.load(open('timeline.json')); P = json.load(open('likesub/plan.json')); S = {s['id']: s['start'] for s in TL['scenes']}
C = {'awall': 'Two of me', 'atrack': 'Bare footprints', 'afair': 'The frozen funfair', 'amirror': 'A hundred Mittses', 'aghost': 'The ghost train', 'acoast': 'The Snow Dragon', 'ahome': 'The laundry room', 'abehind': 'Behind the wall', 'abilly': "Billy's dog", 'astorm': 'Minus forty', 'aend': 'Message two',
     'bhook': 'The same six words', 'bplan': 'The red envelope', 'bsled': 'The sled', 'blodge': 'The grand hotel', 'bcable': 'The cable car', 'bice': 'The waltz on the ice', 'belev': 'The elevator', 'bstudio': 'On air', 'bmast': 'Two hundred metres up', 'bsun': 'Sunrise', 'bwake': 'Good morning', 'bend': 'The third tape'}
out = []
for k, v in C.items():
    if k in S: t = S[k] + (P['dur'] if S[k] > P['cut'] else 0); out.append((0 if not out else int(t + .999), v))
assert all(b[0] - a[0] >= 10 for a, b in zip(out, out[1:])), out
txt = '\n'.join(f'{t // 60}:{t % 60:02d} {v}' for t, v in out); y = open('YOUTUBE.md').read()
y = re.sub(r'CHAPTERS\n[\s\S]+?\n\n', lambda m: 'CHAPTERS\n' + txt + '\n\n', y, count=1); open('YOUTUBE.md', 'w').write(y); print(txt)
