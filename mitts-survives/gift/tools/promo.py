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
P = {}
P[1] = dict(name='WHO IS PULLING IT', hook=['WHO IS', 'PULLING IT?'], pill='#ffd21e', grade=['#aef0ff', '#ff9ad8'], plan=[
    M('chase', 132, 0), L('Something is pulling'), L('Nobody is touching'), M('pulse', 112, 0), L('It was a Christmas present', 'whip'), L('Is that yours'), L("No. You're wearing"), L('Only one person ever knitted', 'zoom'), HUSH(), L('And the wool is still warm'),
    M('chase', 150, 2, .3), L('Then the loose thread', 'zoom'), L('And the mitten jumps', 'whip', hit=True), L('Across the field', 'whip'), L('Biscuit catches it', 'zoom', hit=True, pop=pop('GOT IT!', at=.35, col='#00b4ff')), M('heist', 108, 0), L('The thread goes behind', 'whip'), L("So that's how it got in"), L('And if one of them'),
    HUSH(), L('The thread twitches', 'zoom'), M('pulse', 116, 0, .6), L("She's on the other end", 'flash'), L("It's a trap, young man"), L('I know. But I made'), L("Then I'm coming too"), M('dread', 80, 0), L('The pipe is black', 'whip'), HUSH(), L('And with every step', 'whip'), L('And something in the dark breathes', 'zoom'), L('The eyes open', 'flash', hit=True, post=.5)])
P[2] = dict(name="IT'S TICKING", hook=['THE GIFT', 'IS TICKING'], pill='#ff9a1a', grade=['#ffd0a0', '#ff6aa0'], timer=(540, 0), plan=[
    M('toy', 116, 0), L('Nobody touch that box'), L('Biscuit touches the box', 'whip'), HUSH(), L('The box goes tick', 'zoom', hit=True), L('Mitts. Why is it'), M('heist', 112, 0), L('Everybody takes three', 'whip'), L('Okay. Okay okay okay. Think'), L('He pulls off', 'zoom'), M('pulse', 120, 0, .4), L('An alarm clock. Set', 'flash', hit=True), L('And one small yellow', 'whip'), L('Is that yours'), L("No. You're wearing"),
    L('Be back before', 'whip'), L('Nobody knows what happens', 'zoom'), HUSH(), L("And that's when the old radio", 'glitch'), L("Nine o'clock, everybody"), M('pulse', 132, 1, .6), L("That's the boy who calls", 'flash'), L("There's a big place"), L('Haven. Four hundred', 'zoom'), L("Don't worry, Mitts", 'glitch'), HUSH(), L('The clock on the wall', 'zoom'), L('He pushes the button', 'flash'), M('chase', 160, 0, .3), L('The alarm clock rings', 'zoom', hit=True, pop=pop('RIIING!', at=.1, col='#ff1f4b')), L('And a low hum', 'glitch'), HUSH(), L('All over the hill', 'zoom', post=.6)])
P[3] = dict(name="DON'T WAKE THEM", hook=["DON'T", 'WAKE THEM'], pill='#5ffff0', grade=['#7af0ff', '#7a5aff'], notes_at=[("It's a trap, young man", 1.8, ['ONE MINUTE', 'EARLIER'])], plan=[
    M('chase', 156, -2), L('The eyes open', hit=True), L("And it isn't one", 'zoom'), M('dread', 80, 0), L("It's a trap, young man", 'glitch'), L('I know. But I made'), L('The pipe is black', 'whip'), L('And with every step', 'whip'), L('What did you promise'), L('She phoned him', 'zoom', z=.4, cx=.51), L("I'll come at Christmas, Grandma. I promise", z=.4, cx=.51), L('He never came', post=.4), HUSH(), L('Ting.', 'zoom', z=.85, cx=.62), L('And something in the dark breathes', 'zoom'), L("It's one of the Returned", 'flash'), L('Mitts. The bell'), M('heist', 88, 0), L('Mitts closes his hand', 'zoom'), L('One step past it', 'whip'),
    HUSH(), L('Biscuit sneezes', 'zoom', z=.8, cx=.6, pop=pop('ACHOO!', at=.35, col='#00b4ff')), M('chase', 168, -2, .4), L('The eyes open', 'flash', hit=True), L("And it isn't one", 'zoom', hit=True), L('Run!', 'whip', hit=True), L('Light! The end', 'zoom'), L('They land on an old', 'whip', hit=True, pop=pop('CLANG!', at=.2, col='#ff9a1a')), L('Forty Returned come', 'zoom', hit=True, post=.5)])
P[4] = dict(name="WE CAN'T STOP", hook=["WE CAN'T", 'STOP!'], pill='#ff5a8a', grade=['#ffc0e0', '#7ab8ff'], plan=[
    M('chase', 172, 3, .3), L('Down the hill', hit=True), L('No no no no no', 'zoom'), L('Forty Returned come', 'whip', hit=True), L('Left! Lean left', 'zoom'), L('A tree! A fence', 'whip', hit=True, pop=pop('CRASH!', at=1.2)), L('A buried car', 'zoom', hit=True, z=.45, cx=.6), HUSH(), L('And for one second', 'flash'), L('Biscuit loves this', 'zoom'), M('chase', 172, 3, .3), L('Bang! The sign', 'flash', hit=True, pop=pop('BANG!', at=.05)), HUSH(), L('They stop at a little', 'zoom'), L('Why did they stop'),
    M('heist', 120, 0), L('Under a sheet', 'whip'), L("Don't tell your mother"), M('chase', 176, 5, .4), L('Fifty-five minutes left', 'zoom', z=.4, cx=.53, hit=True), L('Mitts drives', 'whip', hit=True), L('Down Juniper Lane', 'zoom'), L('Over the hills', 'whip'), HUSH(), L('And the ice goes crack', 'zoom', hit=True, pop=pop('CRACK!', at=.9, col='#00b4ff')), M('chase', 184, 5, .4), L('Mitts! The ice'), L('gride/I know!', 'zoom'), L("It's getting closer", 'whip'), L('Grandma throws out', 'whip', hit=True), L('Not the knitting'), L('The crack is racing', 'zoom', hit=True, post=.6)])
P[5] = dict(name="DON'T LOOK AT HIM", hook=["DON'T LOOK", 'AT THE SNOWMAN'], pill='#c88aff', grade=['#ffb0e8', '#7a4aff'], plan=[
    M('street', 100, -2), L('So they walk'), HUSH(), L('Mitts looks at the snowman', 'zoom'), L('The snowman blinks', 'zoom', hit=True), M('street', 96, -2), L('Every house has', 'glitch'), L('Who lives here'), L('Nobody. Not for three'), L('A man on a ladder', 'whip'), L('A woman holds out', 'whip'), L('Drive safe. Text me'), L('Two children pat', 'zoom'), L("They're doing the last"), M('pulse', 104, 0, .5), L('Then the yellow thread', 'zoom', hit=True), L('Number seventeen', 'whip'), L('Mitts lifts his hand', 'zoom'),
    M('home', 84, 0), L('Inside, everything', 'flash'), L('Mittens. On the lamps', 'whip'), L('Twelve hundred and twenty-one', 'zoom', z=.62, cx=.5), M('dread', 80, 0), L('And in the corner', 'zoom'), L('Her feet are bare', 'zoom'), HUSH(), L('The needles stop', 'zoom', hit=True, post=.7)])
P[6] = dict(name="THAT'S MY VOICE", hook=["THAT'S YOUR", 'VOICE, MITTS'], pill='#5ffff0', grade=['#ffd080', '#4a7aff'], plan=[
    HUSH(), L("Nine o'clock, everybody", 'glitch', pic=("And that's when the old radio", .6)), M('pulse', 108, -1, .4), L('Theo looks at Mitts', 'zoom'), L("Mitts. That's your voice", 'zoom', hit=True), L("That's the boy who calls", 'whip'), L('Walk where'), L("There's a big place"), L('Haven. Four hundred', 'zoom'), M('chase', 140, -1, .3), L("Mrs. Okafor! Come in", 'whip', hit=True), HUSH(), L('Static.', 'glitch'), L("Don't worry, Mitts", 'glitch'), M('heist', 104, 0, .3), L('Haven. Seven forty', 'flash'), L('And a boy walks past', 'whip'), L("Mitts! You're back"), L("He stops. He doesn't", 'zoom'), L('Okay. Okay okay okay.'), L("That's exactly what", 'zoom'), HUSH(), L("It's twelve below", 'zoom', z=.6, cx=.55), L("He doesn't have any breath", 'zoom', hit=True),
    M('pulse', 116, 0, .6), L('The boy is sitting', 'whip'), L('Tell me something'), L('He thinks about it', 'zoom'), L('Mitts?'), L('Young man. I call'), HUSH(), L('And slowly, the boy', 'zoom', post=.7)])
P[7] = dict(name='THE GIFT (TRAILER)', hook=['SHE DIED 1,200', 'DAYS AGO'], pill='#ffd21e', grade=['#ffc0a0', '#8a5aff'], plan=[
    M('pulse', 120, 0, .5), L('Something is pulling'), L('It was a Christmas present', 'zoom'), M('toy', 120, 0), L('Biscuit touches the box', 'whip'), HUSH(), L('The box goes tick', 'zoom', hit=True), M('heist', 120, 0), L("She's on the other end", 'whip'), L("It's a trap, young man"), M('chase', 164, 0, .3), L("And it isn't one", 'zoom', hit=True), L('Run!', 'whip', hit=True), L('Down the hill', 'zoom', hit=True), M('street', 100, -2), L('A man on a ladder', 'flash'), HUSH(), L('The snowman blinks', 'zoom', hit=True), L("I'll come at Christmas, Grandma. I promise", 'zoom', z=.4, cx=.51), T(2.0),
    M('pulse', 124, 0, .6), L("Nine o'clock, everybody", 'glitch'), L("Mitts. That's your voice", 'zoom', hit=True), L("There's a big place", 'whip'), L("Don't worry, Mitts", 'glitch'), M('chase', 172, 0, .5), L('Fifty-five minutes left', 'flash', z=.4, cx=.53, hit=True), L('Mitts drives', 'whip', hit=True), L('The crack is racing', 'zoom', hit=True), L('Hundreds of them, walking', 'zoom', hit=True), L("Don't tell your mother", 'whip'), HUSH(), L('And slowly, the boy', 'zoom', post=.7)])
def riser(d): n = int(d * SR); u = np.linspace(0, 1, n); return (np.sin(2 * np.pi * np.cumsum(150 + 1500 * u ** 2) / SR) * .14 + hp(rng.standard_normal(n), 900) * .14 * u) * u ** 1.6
def whsh(d=.35): n = rng.standard_normal(int(d * SR)); return hp(lp(n, 5000), 500) * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2 * .5
def build(n, EP):
    p = P[n]; seq = [g for part in p['plan'] for g in part]; segs = [g for g in seq if g['kind'] != 'mark']; tot = sum(g['dur'] for g in segs); marks = []; t = 0.; notes = []
    for g in seq:
        if g['kind'] == 'mark': marks.append((t, g['m'])); continue
        g['_t'] = t; t += g['dur']
    for pat, d, lines in p.get('notes_at', []):
        l, _ = find(pat); a = next(g['_t'] for g in segs if g['kind'] == 'shot' and abs(g['t0'] - l['start']) < .1); notes.append([a, a + d, lines])
    plan = {'fps': FPS, 'segs': segs, 'hook': p['hook'], 'pill': p['pill'], 'grade': p['grade'], 'timer': p.get('timer'), 'notes': notes}; pj = os.path.join(OUT, f'_promo{n}.json'); json.dump(plan, open(pj, 'w'))
    cuts = len(segs); print(n, p['name'], round(tot, 1), 's', cuts, 'shots', round(tot / cuts, 2), 's/shot', flush=True); assert PLAN_ONLY or 60 < tot < 180, tot
    if PLAN_ONLY: return
    N = int((tot + 1) * SR); voice = np.zeros(N); mus = np.zeros(N); fx = np.zeros(N); duck = np.ones(N)
    def put(b, t0, x, g=1.):
        i = int(max(0, t0) * SR); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x * g
    for g in segs:
        if g.get('audio'):
            i0 = int(g['t0'] * SR); x = EP[i0:i0 + int(g['dur'] * SR)].copy(); f = min(len(x) // 2, int(.008 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put(voice, g['_t'], x); j = int(g['_t'] * SR); duck[j:j + len(x)] = .5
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
    out = os.path.join(OUT, f'gift_promo{n}.mp4'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sil, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True); os.remove(sil); print('->', out, flush=True)
if __name__ == '__main__':
    EP = None if PLAN_ONLY else sf.read(os.path.join(ROOT, 'stem.wav'))[0]
    for n in sorted(P):
        if not ONLY or n in ONLY: build(n, EP)
