"""Promo Shorts for THE GIFT:  /opt/cbenv/bin/python tools/promo.py <outdir> [n,n]     PLAN_ONLY=1 writes only the plans; WORKERS=4
Rules (RETENTION.md): the strongest moment and the question on screen at frame one; no logo, no black, no part number; a cut every 1-3 s;
music that changes section with the story and stops dead before the scare; ends on the open question so the clip loops into its first line."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
ONLY = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else None; PLAN_ONLY = os.environ.get('PLAN_ONLY'); FPS = 60; SR = 48000; rng = np.random.default_rng(5)
SC = json.load(open(os.path.join(ROOT, 'timeline.json')))['scenes']; ALL = [(l, s) for s in SC for l in s['lines'] if l['w'] != '-']
_src = open(os.path.join(ROOT, 'sound.py')).read()   # borrow the episode's synths and score()
exec(_src[_src.index('def lp('):_src.index('mix_sfx = np.zeros')]); exec(_src[_src.index('hz = lambda'):_src.index('STY = {')])
def find(pat):
    if '/' in pat: sid, pat = pat.split('/', 1); return next(q for q in ALL if q[1]['id'] == sid and q[0]['t'].startswith(pat))   # 'scene/line'
    h = [q for q in ALL if q[0]['t'].startswith(pat)] or [q for q in ALL if pat in q[0]['t']]; assert len(h) >= 1, pat; return h[0]
def chunks(W, quote):
    out, cur = [], []
    for w in W:
        cur.append(w)
        if (len(cur) == 3 or re.search(r'[.,!?:]$', w['w'])) and not re.search(r'^(Mrs|Mr)\.$', w['w']): out.append(cur); cur = []
    if cur: out.append(cur)
    return [{'words': c, 's': c[0]['s'], 'e': c[-1]['e'], 'quote': quote} for c in out]
def L(pat, tr=None, hit=False, post=.16, pre=.06, z=1, cx=None, cy=None, push=0, focus=None, pop=None, pic=None, **k):
    """a whole voiced line, cut wherever the episode cuts, with its own sound and captions"""
    l, sc = find(pat); W = l['words']; t0, t1 = l['start'] - pre, W[-1]['e'] + post; cuts = [t0]
    for c in (l.get('cut') or '').split(';'):
        if ':' in c: cuts.append(l['start'] + float(c.strip().split(':')[0]) * (l['end'] - l['start']))
    cams = [str(l.get('cam', ''))] + [c.split(':', 1)[1] for c in (l.get('cut') or '').split(';') if ':' in c]; out = []
    wide = lambda c: z if z != 1 else .6 if 'insert top' in c else .72 if re.search(r'ride:|^ride|^garage|^ridecam|oldradio|insert eyes|radio|speakers|insert top|clockhud', c.strip()) else 1
    if pic: q, _ = find(pic[0]); k['pt0'] = q['start'] + pic[1]
    for i, a in enumerate(cuts):
        b = cuts[i + 1] if i + 1 < len(cuts) else t1; ins = cams[i].strip().startswith(('insert', 'ride', 'garage', 'ridecam'))
        out.append({'kind': 'shot', 't0': a, 'dur': b - a, 'speed': 1, 'audio': 1, 'focus': focus or ([l['w']] if l['w'] in 'MTOCGB' else None), 'cx': cx if cx is not None else .5 if ins else None, 'cy': cy, 'z': wide(cams[i]),
                    'hit': hit and i == 0, 'tr': tr if i == 0 else 'zoom', 'push': push, 'ghost': l['w'] in 'XY', 'caps': chunks(W, l['w'] != 'N'), 'bursts': [dict(pop, at=pop.get('at', .1))] if pop and i == pop.get('i', 0) else None, **k})
    return out
def M(style, bpm, key=0, lift=.2, g=1.): return [{'kind': 'mark', 'm': (style, bpm, key, lift, g)}]
def HUSH(): return [{'kind': 'mark', 'm': None}]
def T(d=2.0): return [{'kind': 'title', 'dur': d}]
def pop(t, **k): return dict(t=t, **k)
PL = json.load(open(os.path.join(ROOT, 'vo', 'promo_lines.json')))
def V(key, pics, tr=None, hit=False, post=.2, pre=.04):
    """a promo-only narrator line (promo_voice.py) over other moments: pics = [(start fraction, 'line', seconds into it, {z, cx, cy, focus})]"""
    W = [dict(w=w, s=a, e=b) for w, a, b in PL[key]['words']]; t0, t1 = -pre, W[-1]['e'] + post; cap = chunks(W, False); out = []
    for i, (f, pat, off, o) in enumerate(pics):
        a = t0 + f * (t1 - t0); b = t0 + pics[i + 1][0] * (t1 - t0) if i + 1 < len(pics) else t1; q, _ = find(pat)
        out.append({'kind': 'shot', 't0': a, 'dur': b - a, 'speed': 1, 'audio': 1, 'aud': key, 'pt0': q['start'] + off, 'focus': None, 'cx': None, 'cy': None, 'z': 1, 'hit': hit and i == 0, 'tr': tr if i == 0 else 'zoom', 'push': 0, 'ghost': False, 'caps': cap, 'bursts': None, **o})
    return out
# v2 (user): no titles in the picture; frame one = something everybody knows + something strange; the answer only at the end; nothing repeated; 40-60 s
P = {}; C5 = dict(cx=.5)
P[1] = dict(name='WHY IS THIS MITTEN RUNNING AWAY', pill='#ffd21e', grade=['#aef0ff', '#ff9ad8'], plan=[
    M('chase', 132, 0), V('run', [(0, 'Something is pulling', .1, C5)]), L('Nobody is touching'), M('pulse', 112, 0), L('Is that yours', 'whip'), L("No. You're wearing"), HUSH(), L('And the wool is still warm', 'zoom'),
    M('chase', 150, 2, .3), L('Then the loose thread', 'zoom'), L('And the mitten jumps', 'whip', hit=True), L('Across the field', 'whip'), L('Biscuit catches it', 'zoom', hit=True), M('heist', 108, 0), L('The thread goes behind', 'whip'), HUSH(), L('The thread twitches', 'zoom'), M('dread', 84, 0), L("It's a trap, young man", 'whip'), M('street', 104, -2), L('They follow the thread', 'whip'), L('Number seventeen', 'whip'), L('Mitts lifts his hand', 'zoom'),
    M('dread', 80, 0), L('And in the corner', 'flash'), L('The needles stop', 'zoom', hit=True), HUSH(), L('groom/Grandma?', 'zoom'), V('died', [(0, 'And in the corner', .2, dict(z=1.6, cy=.45, focus=['G'])), (.45, 'And in the corner', .3, dict(z=2.5, cy=.47, focus=['G'], psp=.6))], 'zoom', hit=True, post=.35), L("You're late", 'zoom', post=.5, cx=.42)])
P[2] = dict(name='THIS PRESENT IS TICKING', pill='#ff9a1a', grade=['#ffd0a0', '#ff6aa0'], plan=[
    M('toy', 116, 0), V('present', [(0, 'The box goes tick', .05, dict(z=.4, cx=.5)), (.5, 'Mitts. Why is it', .1, dict(focus=['T']))]), L('Nobody touch that box', 'whip'), L('Biscuit touches the box', 'zoom'), HUSH(), L('The box goes tick', 'zoom', hit=True, z=.4, cx=.5), M('heist', 112, 0), L('Everybody takes three', 'whip'), L('He pulls off', 'zoom'), M('pulse', 120, 0, .4), L('An alarm clock. Set', 'flash', hit=True), L('Be back before', 'whip'), L('Nobody knows what happens', 'zoom'), HUSH(), L("Nine o'clock, everybody", 'glitch'), M('chase', 150, 0, .4), L("There's Haven. Eight", 'whip', hit=True),
    HUSH(), L('The clock on the wall', 'zoom'), L('He pushes the button', 'flash'), M('chase', 164, 0, .3), L('The alarm clock rings', 'zoom', hit=True), L('And a low hum', 'glitch'), M('dread', 84, 0), L('All over the hill', 'zoom'), L('Hundreds of them, walking', 'zoom', hit=True), HUSH(), V('forthem', [(0, 'The alarm clock rings', .1, C5), (.5, 'Hundreds of them, walking', 1.6, {})], 'zoom', post=.6)])
P[3] = dict(name='THIS DOG CANNOT SNEEZE', pill='#5ffff0', grade=['#7af0ff', '#7a5aff'], plan=[
    HUSH(), V('sneeze', [(0, 'Biscuit sneezes', .0, dict(z=.8, cx=.6)), (.5, 'Mitts closes his hand', .7, C5)]), M('dread', 80, 0), L("It's a trap, young man", 'whip'), L("We'll block it behind"), L('The pipe is black', 'whip'), L('And with every step', 'whip'), HUSH(), L('And something in the dark breathes', 'zoom', hit=True), L("It's one of the Returned", 'zoom'), L('Mitts. The bell', 'whip'), M('heist', 88, 0), L('Mitts closes his hand', 'zoom'), L('One step past it', 'whip'),
    HUSH(), L('Biscuit sneezes', 'zoom', z=.8, cx=.6, post=.45), L('The eyes open', 'flash', hit=True), M('chase', 168, -2, .4), L("And it isn't one", 'zoom', hit=True), L('Run!', 'whip', hit=True, post=.35), L('Light! The end', 'zoom', post=.4)])
P[4] = dict(name='FROZEN AND STILL AT WORK', pill='#ff9ad8', grade=['#aee8ff', '#6a7aff'], plan=[
    M('toy', 104, -3), V('work', [(0, "And there's a man", 3.4, {}), (.52, "And there's a man", 3.5, dict(z=1.25, cy=.42, psp=.8))]), L('Two coins, please'), L('Is he serious', 'whip'), L('Nobody has had coins'), M('heist', 112, 0), L('So Theo tries', 'whip'), HUSH(), L('And in every car', 'zoom', hit=True), L('Not touching it', 'whip'), L('Two coins. Please', 'zoom'), M('dread', 84, 0), L('And a long, cold arm', 'whip'), L('Biscuit steps back', 'zoom'), HUSH(), L('The arm stops', 'zoom'), L('Oh, no. Not his'), M('home', 88, 0), L('Biscuit thinks about', 'zoom'), L('One silver bell', 'whip'), L('The barrier goes up', 'whip'), L('Have a nice day'),
    HUSH(), L('And Theo leans', 'whip'), M('chase', 160, 2, .4), L('The alarm goes off', 'flash', hit=True), L('And every door on', 'zoom', hit=True), L('gtoll/Theo!', 'whip'), L('gtoll/I know!'), HUSH(), L('Back in line, please', 'zoom'), M('toy', 104, -3), L('And all thirty of', 'whip'), HUSH(), V('last', [(0, 'They walk past the frozen', .4, {}), (.45, "And there's a man", 3.4, {})], 'zoom', post=.6)])
P[5] = dict(name="DON'T LOOK AT THIS SNOWMAN", pill='#c88aff', grade=['#ffb0e8', '#7a4aff'], plan=[
    M('street', 100, -2), V('snowman', [(0, 'Two children pat', .1, dict(cx=.5, z=1))]), L('Every house has', 'whip'), L('Who lives here'), L('Nobody. Not for three'), L('A man on a ladder', 'whip'), L('A woman holds out', 'whip'), L('Drive safe. Text me'), L('Two children pat', 'zoom'), M('pulse', 104, 0, .5), L('Then the yellow thread', 'zoom', hit=True), M('dread', 84, 0), L('So they walk', 'whip'), HUSH(), L('Mitts looks at the snowman', 'zoom', post=.4), L('The snowman blinks', 'zoom', hit=True), V('back', [(0, 'The snowman blinks', .9, dict(cx=.5, psp=.3))], post=.6)])
P[6] = dict(name='HE HAS NO BREATH', pill='#5ffff0', grade=['#ffd080', '#4a7aff'], plan=[
    HUSH(), V('breath', [(0, "It's twelve below", .3, dict(z=.6, cx=.55)), (.72, "He doesn't have any breath", .1, C5)]), M('heist', 104, 0, .3), L('And a boy walks past', 'whip'), L("Mitts! You're back"), L("He stops. He doesn't", 'zoom'), L('gtea/Okay.'), L("That's exactly what", 'zoom'), M('street', 100, -2), L('A little girl gives', 'whip'), L('Captain? The lock', 'whip'), L('Good boy. Here'), HUSH(), L('His hand is so cold', 'zoom', hit=True), M('pulse', 120, 0, .5), L('Mrs. Okafor points at', 'whip'), L('Since when does Mitts'), M('dread', 84, 0), L('The boy is sitting', 'whip'), L('Tell me something'), HUSH(), L('He thinks about it', 'zoom'), L('gradio/Mitts?'), L('Young man. I call'), L('I know all his words', 'zoom'), L('And slowly, the boy', 'zoom', hit=True), V('notmitts', [(0, 'And slowly, the boy', 1.8, dict(cx=.5, psp=.25))], post=.6)])
P[7] = dict(name='WHY IS SHE STILL KNITTING', pill='#ffd21e', grade=['#ffc0a0', '#8a5aff'], plan=[
    M('home', 88, 0), V('knits', [(0, 'And in the corner', .1, dict(z=1.6, cy=.45, focus=['G'])), (.42, 'And in the corner', .3, dict(z=2.5, cy=.47, focus=['G'], psp=.6))]), L('The needles stop', 'zoom', hit=True), HUSH(), L('groom/Grandma?'), L('And then one cold hand', 'zoom'), L("You're late", cx=.42), M('toy', 116, 0), L("And you're thin", 'zoom'), L('Under a sheet', 'whip'), L("Don't tell your mother"), M('chase', 172, 3, .4), L('Mitts drives', 'whip', hit=True), L('So she knits him', 'zoom'), L('Grandma throws out', 'whip', hit=True), L('Not the knitting', 'zoom'),
    HUSH(), V('why', [(0, 'The needles stop', .1, C5)], 'flash'), M('home', 76, -2), L('She phoned him', 'zoom', z=.4, cx=.51), L("gpipe/I'll come at Christmas", z=.4, cx=.51), HUSH(), L('He never came', post=.4), M('home', 84, 0), L('Mittens. On the lamps', 'whip'), L('Twelve hundred and twenty-one', 'zoom', z=.62, cx=.5, post=.7)])
def riser(d): n = int(d * SR); u = np.linspace(0, 1, n); return (np.sin(2 * np.pi * np.cumsum(150 + 1500 * u ** 2) / SR) * .14 + hp(rng.standard_normal(n), 900) * .14 * u) * u ** 1.6
def whsh(d=.35): n = rng.standard_normal(int(d * SR)); return hp(lp(n, 5000), 500) * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2 * .5
PRE = .5
def clip(key, EP):   # a promo-only line at the loudness the narrator has in the episode
    from scipy.signal import resample_poly
    x, sr = sf.read(os.path.join(ROOT, PL[key]['wav'])); x = resample_poly(x, SR, sr) if sr != SR else x; l, _ = find('And the wool is still warm'); r = EP[int(l['words'][0]['s'] * SR):int(l['words'][-1]['e'] * SR)]
    loud = lambda q: np.sqrt((q[np.abs(q) > .1 * np.abs(q).max()] ** 2).mean()); return np.concatenate([np.zeros(int(PRE * SR)), x * loud(r) / loud(x), np.zeros(SR * 2)])
def build(n, EP):
    p = P[n]; seq = [g for part in p['plan'] for g in part]; segs = [g for g in seq if g['kind'] != 'mark']; tot = sum(g['dur'] for g in segs); marks = []; t = 0.
    for g in seq:
        if g['kind'] == 'mark': marks.append((t, g['m'])); continue
        g['_t'] = t; t += g['dur']
    plan = {'fps': FPS, 'segs': segs, 'pill': p['pill'], 'grade': p['grade'], 'titles': False}; pj = os.path.join(OUT, f'_promo{n}.json'); json.dump(plan, open(pj, 'w'))
    cuts = len(segs); print(n, p['name'], round(tot, 1), 's', cuts, 'shots', round(tot / cuts, 2), 's/shot', flush=True); assert 40 < tot < 60, tot
    if PLAN_ONLY: return
    N = int((tot + 1) * SR); voice = np.zeros(N); mus = np.zeros(N); fx = np.zeros(N); duck = np.ones(N)
    def put(b, t0, x, g=1.):
        i = int(max(0, t0) * SR); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x * g
    for g in segs:
        if g.get('audio'):
            src, off = (clip(g['aud'], EP), PRE) if g.get('aud') else (EP, 0); i0 = int((g['t0'] + off) * SR); x = src[i0:i0 + int(g['dur'] * SR)].copy(); f = min(len(x) // 2, int(.008 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put(voice, g['_t'], x); j = int(g['_t'] * SR); duck[j:j + len(x)] = .5
        if g.get('tr') in ('whip', 'zoom'): put(fx, g['_t'] - .16, whsh(), .5)
        if g.get('tr') == 'glitch': put(fx, g['_t'], hp(lp(noise(.3), 5000), 700) * (rng.random(int(.3 * SR)) > .5), .25)
        if g.get('hit') or g['kind'] == 'title': put(fx, g['_t'], thump(44, 1.5, .4), .9); put(fx, g['_t'], lp(noise(.4), 3000) * env(.4, .001, .07), .4)
        for b in g.get('bursts') or []: put(fx, g['_t'] + b['at'], thump(150, .25, .05), .6)
    for i, (a, m) in enumerate(marks):
        b = marks[i + 1][0] if i + 1 < len(marks) else tot
        if m and b - a > .4: st, bpm, key, lift, gg = m; put(mus, a, score(st, a, b - a, bpm, key, lift), gg * {'dread': 1.1, 'home': .9, 'street': .9, 'toy': .85}.get(st, .75))
        if m and b - a > 4 and i + 1 < len(marks) and marks[i + 1][1] is None: put(mus, b - 1.6, riser(1.6), .8)
    lev = lambda x, a, b: np.sqrt((x[a:b] ** 2).mean()) + 1e-6; bg = mus + fx * .7
    for g in segs:   # the voice sits at least 7 dB above the music and hits in every shot
        if g.get('audio'):
            a = int(g['_t'] * SR); b = min(N, a + int(g['dur'] * SR))
            if b > a and lev(voice, a, b) > .02: duck[a:b] = min(.6, lev(voice, a, b) * 1.05 / 2.24 / lev(bg, a, b))
    mix = voice * 1.05 + bg * (1 + lp(duck - 1, 5, 1)); mix = np.tanh(mix / max(1e-6, np.percentile(np.abs(mix), 99.9)) * .95); wav = os.path.join(OUT, f'_promo{n}.wav'); sf.write(wav, mix[:int(tot * SR)], SR)
    sil = os.path.join(OUT, f'_promo{n}_v.mp4'); subprocess.run(['node', os.path.join(HERE, 'promo_render.js'), pj, sil, os.environ.get('WORKERS', '4')], check=True)
    out = os.path.join(OUT, f'gift_promo{n}.mp4'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sil, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True); os.remove(sil); print('->', out, flush=True)
if __name__ == '__main__':
    EP = None if PLAN_ONLY else sf.read(os.path.join(ROOT, 'stem.wav'))[0]
    for n in sorted(P):
        if not ONLY or n in ONLY: build(n, EP)
