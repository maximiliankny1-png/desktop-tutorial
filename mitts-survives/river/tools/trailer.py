# /opt/cbenv/bin/python tools/trailer.py <outdir> [n,n]  -> The River promo trailers v2 (user, 14 Dec: "research famous promotional videos for
# animated series, then make the 7 promos only with what you learned"). Rendered natively in 9:16 from the engine (tools/trailer.html).
# What the research said, and how it is used here:
#  1. Hook in the first 1-3 s: open cold on the most arresting moment (an audio line, out of context).        -> every promo opens on a line, no logo
#  2. A trailer is a story in miniature, usually three acts: set-up, complication, accelerating montage.      -> M('calm') / M('tension') / M('drive')
#  3. Music bed first, built from three cues; hits accent cuts, risers build to the peak.                     -> music() below, hit=True on cuts
#  4. At the peak: silence, cut to black, then the title card.                                                -> B() then T()
#  5. A stinger after the title (one last line, often a joke or a twist).                                     -> the line after T()
#  6. Graphics/text cards guide the viewer and skip exposition.                                               -> C() cards between acts
#  7. Withhold: raise questions, never show the ending.                                                       -> nothing from the dawn scene
#  8. Show off the art and introduce characters memorably (campaigns use character spots).                    -> promos 2-4 are character spots
#  9. Design for vertical, don't crop a 16:9 frame into a box.                                                -> full-bleed 9:16 renders, framed on characters
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ONLY = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else None
SC = json.load(open(os.path.join(ROOT, 'timeline.json')))['scenes']
LINES = [(l, sc) for sc in SC for l in sc['lines'] if l.get('words')]
EP, SR = sf.read(os.path.join(ROOT, 'audio.wav')); EP = EP.mean(1) if EP.ndim > 1 else EP
FPS = 60

def find(pat):
    h = [(l, sc) for l, sc in LINES if pat in l['t']]
    if len(h) > 1: h = [q for q in h if q[0]['t'] == pat] or [q for q in h if q[0]['t'].startswith(pat)]
    assert len(h) == 1, (pat, len(h)); return h[0]
def chunks(words, quote):  # caption chunks of <= 3 words, broken after punctuation
    out, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or re.search(r'[.,!?]$', w['w']): out.append(cur); cur = []
    if cur: out.append(cur)
    return [{'words': c, 's': c[0]['s'], 'e': c[-1]['e'], 'quote': quote} for c in out]
def shot(t0, t1, focus=None, cx=None, z=1, audio=True, caps=None, hit=False, flash=False, speed=1, cy=None, fadein=None, fadeout=None, pic=None):
    g = {'kind': 'shot', 't0': t0, 'dur': (t1 - t0) / speed, 'speed': speed, 'focus': focus, 'cx': cx, 'z': z, 'audio': audio and speed == 1, 'hit': hit, 'flash': flash or hit, 'cy': cy}
    if fadein: g['fadein'] = fadein
    if fadeout: g['fadeout'] = fadeout
    if caps: g['caps'] = caps
    if pic is not None: g['pt0'] = pic   # voice over a different picture (J-cut / VO montage)
    return g
def speaker_focus(l): return [l['w']] if l['w'] in 'MTCOB' else None
def L(pat, w=None, pre=.12, post=.32, focus=None, cx=None, tight=False, **k):
    """a whole voiced line (or words w=(i,j)), with its own audio and captions"""
    l, sc = find(pat); W = l['words'][w[0]:w[1] + 1] if w else l['words']
    if tight and w[1] + 1 < len(l['words']): post = min(post, max(0, l['words'][w[1] + 1]['s'] - W[-1]['e'] - .03))  # don't leak the next word
    t0, t1 = W[0]['s'] - pre, W[-1]['e'] + post
    if cx is None and str(l.get('cam', '')).startswith('insert'): cx = .5
    return shot(t0, t1, focus=focus if focus is not None else speaker_focus(l), cx=cx, caps=chunks(W, l['w'] != 'N'), **k)
def At(pat, off, dur, audio=False, **k):
    """a piece of picture from a line (montage): music only unless audio=True"""
    l, sc = find(pat); t0 = l['start'] + off
    if audio: k['caps'] = chunks([w for w in l['words'] if t0 - .05 <= w['s'] < t0 + dur], l['w'] != 'N')
    if 'cx' not in k and str(l.get('cam', '')).startswith('insert'): k['cx'] = .5
    return shot(t0, t0 + dur, audio=audio, **k)
def C(*lines, dur=1.6, sub=None, hl=None, size=None): return {'kind': 'card', 'lines': list(lines), 'dur': dur, 'sub': sub, 'hl': hl, 'size': size or (170 if max(len(x) for x in lines) < 9 else 140)}
def B(dur=.8): return {'kind': 'black', 'dur': dur}
def T(dur=2.6): return {'kind': 'title', 'dur': dur}
def E(dur=3.6, bg=None, bgx=.5, nxt='THE RIVER  ·  FULL EPISODE'): return {'kind': 'cta', 'dur': dur, 'bg': bg, 'bgx': bgx, 'next': nxt}
def M(name): return {'kind': 'mark', 'music': name, 'dur': 0}

# ------------------------------------------------------------------------------------------------ the 7 promos
P = {}
P[1] = ('THE HOLD', 'teaser', [   # teaser: mystery only, minimal dialogue, one rule
    M('cold'), L('Mitts. Little Mitts. Open the door.', cx=.5), B(.5),
    M('calm'), C('DAY 6', 'THE CORMORANT', sub='SOMEWHERE ON THE COAST'),
    L('Inside, the ship is all steel and pipes', cx=.2), L('They climb down the ladder, two decks down', focus=['M']),
    L("At the end of a long corridor, there's a heavy steel door", cx=.5), L('Look. Just look.'), L('The captain stays back. Mitts walks up', focus=['M']),
    M('tension'), L("The hold is huge and dark. And it's full of people."), L('Their skin is pale. Their eyes are open.'), L('Towards Mitts.', focus=['M']),
    C('SHE HAS', 'ONE RULE', hl=1), L("That's my one rule on this ship. Nobody answers them. Not ever.", hit=True), L('How does he know my name?'),
    M('drive'), At('And as Mitts watches, the big man slowly lifts one hand', 4.2, 1.6, hit=True), At('Their skin is pale. Their eyes are open.', 1.6, 1.1, hit=True),
    At('And another. And another.', 1.0, 1.0, hit=True, cx=.88, z=1.7, cy=.36), At('Down the steep streets of Greyford, the Pale come running.', 1.2, 1.0, hit=True, cx=.84, z=1.6, cy=.42),
    At('Theo is last. A pale hand catches', 1.6, .8, hit=True, cx=.82), At('Mitts jumps back from the door so fast', .2, .8, hit=True, focus=['M']),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('Mitts. Mitts, please. We can hear you breathing.', cx=.5, pic=129.2), M('cta'), E(bg=140, bgx=.68)])
P[2] = ('COME HOME, THEO', 'character spot: Theo', [
    M('cold'), L("Theo. Come home, Theo. We kept your place.", pic=654.9, focus=['T']), B(.5),
    M('calm'), C('THEO', sub='SIX WEEKS IN A CAVE', size=230), L("At the railing, Theo is watching the sea.", focus=['T']), L("You heard them again last night. Didn't you?"),
    L('All night. Not words. Just a hum.'), L('In the cave, it was the same.'), L('Does it tell you to do anything?'), L('Not yet.', post=.6),
    M('tension'), L("Returned. That's what Doctor Pell wrote next to my name."), L('Yes.', w=(0, 0)), L('Then I belong in there. With them.'), L('Lock me in, Captain.'),
    C('HE PROMISED', 'TO TELL MITTS', 'FIRST', hl=2), L('Then Theo stops.'), L("He's standing very still, hands on the wheel", focus=['T']),
    M('drive'), L("They're saying my name. All of them.", hit=True), At('Theo lets go of the wheel.', .2, 2.2, hit=True, focus=['T']),
    At('Mitts lets go too, runs after him', .3, 1.4, hit=True), At('Theo is kneeling next to the hatch', 1.0, 1.0, hit=True, focus=['T']),
    At('Three short. Three long. Three short.', .2, .9, hit=True), At('Theo is last. A pale hand catches', 1.8, .8, hit=True, cx=.82),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L("I think they're ready now."), M('cta'), E(bg=252, bgx=.55)])
P[3] = ('ONE RULE', 'character spot: Captain Varga', [
    M('cold'), L("Don't answer them. Whatever they say. Whatever voice they use."), B(.4),
    M('calm'), C('CAPTAIN', 'INES VARGA', sub='THE CORMORANT', hl=1), L('A steel door opens at the bottom of the bridge', focus=['C']),
    L('They were my crew. Every month'), L('Most boats came back in two days.'), L('Then, one by one, they started hearing voices.'),
    M('tension'), L('Because one of them is my brother. Tomas.'), L("That's my one rule on this ship. Nobody answers them. Not ever.", hit=True),
    C('100 KM', 'UP A RIVER', 'FULL OF THEM', hl=2), L('Every gate on this river is closed.'),
    M('drive'), L('Gates are open! Everybody back to the ship! Now!', hit=True), L('Jump! Jump now!', hit=True, cx=.5),
    At('Up on the bridge, the captain pushes the throttle', .2, 1.6, hit=True, cx=.38), At('On the wall, the Pale skid to a stop', .3, 1.3, hit=True, cx=.55),
    At('The gates are open just wide enough.', .5, 1.0, hit=True), At('The horn booms out over the town.', .2, .9, hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L("And if you ever have to fire the green one, son"), M('cta'), E(bg=432, bgx=.5)])
P[4] = ('THE HORN', 'character spot: Mrs. Okafor and Biscuit', [
    M('cold'), L('Porridge is not grey, young man. Porridge is cream.'), B(.4),
    M('calm'), C('MRS. OKAFOR', sub='70 YEARS OLD  ·  ZERO FEAR', size=150), L('Benny nods, very fast', focus=['O']), L("He'll learn. They always learn."),
    L('And what am I doing while you\'re all out there? Knitting?'), L("You're staying up here with me, with your hand on the ship's horn."), L('Finally. A job with some responsibility.'),
    M('tension'), C('AND', 'BISCUIT', sub='WHEN HE GROWLS, RUN', hl=1), L('Biscuit growls one more time at the hatch.', focus=['B']), L('Biscuit growls, low and long.', cx=.6),
    L('Biscuit stops, turns round, and barks at him.', focus=['B']),
    M('drive'), L('On the bridge of the Cormorant, Mrs. Okafor leans on the horn', hit=True), At('Biscuit jumps first, straight into a sailor', 0, 2.0, hit=True),
    At('Mitts and Theo run along the top of the wall', .4, 1.2, hit=True, focus=['M']), At('Theo is last. A pale hand catches', 1.8, .8, hit=True, cx=.82),
    L('Did you see me on that horn? Forty years of choir.', hit=True),
    M('silent'), B(.8), M('title'), T(), M('stinger'), L("Then you'll borrow mine. Theo Okafor."), L('Theo Okafor.', focus=['T']), M('cta'), E(bg=845, bgx=.55)])
P[5] = ('THEY HEARD', 'action spot: Greyford Lock', [
    M('cold'), At("They pull again, with everything they've got.", 2.6, 3.0, audio=True, focus=['M', 'T']), B(.4),
    M('calm'), C('GREYFORD LOCK', sub='SUNSET  ·  DAY 6', size=150), L('Two concrete walls. A huge pair of steel gates.', w=(0, 7)), L('On the lock wall, everything is quiet.'),
    L('Greyford Lock. No swimming.'), L('Funny.'), L("The big iron wheel stands at the edge of the wall", w=(0, 10)), L('Okay. When I nod, we turn. Slow. Together.'), L('Across the water, on the far wall, the two sailors reach their wheel'), L('Mitts nods. He and Theo grab the handles'),
    M('tension'), L('Nothing happens. The wheel is rusted solid.'), L('The screech echoes off every wall in Greyford.'), L('They freeze. Up in the town, nothing moves.'),
    L("Maybe they didn't hear."), L('They heard.', post=.7),
    M('drive'), L('Then, at the top of the town, a door bangs open.', hit=True, cx=.82, z=1.4, cy=.36), L('And another. And another.', hit=True, cx=.86, z=1.6, cy=.36), L('Down the steep streets of Greyford, the Pale come running.', hit=True, cx=.84, z=1.6, cy=.42),
    At('Mitts and Theo run along the top of the wall', .3, 1.4, hit=True, focus=['M']), At("Halfway along, Mitts's foot slips", .8, 1.4, hit=True), At('Theo is last. A pale hand catches', 1.8, .8, hit=True, cx=.82),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('Okay. Okay okay okay. Think, Mitts.'), M('cta'), E(bg=612, bgx=.6)])
P[6] = ("THEY'RE COUNTING US", 'mystery spot: the fog', [
    M('cold'), L('Then he hears it. Tap. Tap. Tap.', w=(3, 8)), B(.4),
    M('calm'), C('2 A.M.', sub='THE FOG', size=230), L('That night, the river fills with fog.', w=(0, 6)), L('At two in the morning, something wakes him.'),
    L("Mitts sits up. The cabin door behind him is open."), L('Theo?', post=.6), L('Biscuit is already up, ears flat', cx=.6),
    M('tension'), L('Theo is kneeling next to the hatch', cx=.45), L('Three short. Three long. Three short.', cx=.45), L('And from below, something taps back.', cx=.35), L('Theo. Stop. Theo, stop it!', cx=.45),
    L("I wasn't answering them, Mitts. I was listening."), L("They're not asking for help."), L("They're counting us.", post=.8, hit=True), L('Theo looks up at him. His eyes are wet.', cx=.45),
    M('drive'), L('From under the hatch, very slowly, comes one single knock.', hit=True, cx=.25), At('Their skin is pale. Their eyes are open.', 2.0, 1.2, hit=True),
    At('And as Mitts watches, the big man slowly lifts one hand', 4.2, 1.2, hit=True), At('Mitts. Little Mitts. Open the door.', .2, 1.0, hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('Why did they stop?'), L("I don't know. They've never stopped before."), M('cta'), E(bg=925, bgx=.6)])
P[7] = ('THE RIVER', 'official trailer', [
    M('cold'), L('Mitts. Mitts, please. We can hear you breathing.', cx=.5, pic=76.5), B(.4),
    M('calm'), L('Morning. Day six.', w=(0, 2), cx=.5, tight=True, post=.0), L('There are twenty-six people on this ship.', w=(0, 6)), C('ONE SHIP', size=200),
    L("Here's the problem. A hundred kilometres upstream, there's a town called Greyford."), L('And the town?'), L('Is full.', post=.6),
    M('tension'), C('ONE RIVER', size=200), L("There's a whole town here, half underwater.", w=(0, 6)), L("They're standing in the water up to their waists."),
    L('Then why are they all looking at the hold?'), L("They're talking to each other."), L('Biscuit growls, low and long.', cx=.6), C('ONE RULE', size=200, hl=0), L("That's my one rule on this ship. Nobody answers them. Not ever.", hit=True),
    M('drive'), L("They're saying my name. All of them.", hit=True), At("They pull again, with everything they've got.", 2.6, 1.3, hit=True, focus=['M', 'T']),
    At('And another. And another.', 1.0, 1.0, hit=True, cx=.88, z=1.7, cy=.36), At('Down the steep streets of Greyford, the Pale come running.', 1.2, 1.1, hit=True, cx=.84, z=1.6, cy=.42), At("Halfway along, Mitts's foot slips", .8, 1.0, hit=True),
    At('The ship slides along the wall towards them.', 2.5, 1.0, hit=True), At('Theo is last. A pale hand catches', 1.8, .8, hit=True, cx=.82),
    At('Mitts grabs his wrist, and hauls him up', .3, .9, hit=True), At('Then he hears it. Tap. Tap. Tap.', 2.4, .8, hit=True),
    M('silent'), B(1.0), M('title'), T(2.8), M('stinger'), L('That\'s twice now. You pulled me back.'), L("Third time's free. After that, I start charging."), M('cta'), E(bg=811, bgx=.5)])

# ------------------------------------------------------------------------------------------------ sound
def lp(x, f, o=2): b, a = butter(o, min(.99, f / (SR / 2)), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, max(.001, f / (SR / 2)), 'high'); return lfilter(b, a, x)
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(d * SR)) / SR
def saw(f, d): t = tt(d); return 2 * ((t * f) % 1) - 1
def env(d, a, dec): t = tt(d); return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / dec)
def put(buf, t0, x, g=1.):
    i = int(t0 * SR);
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)
def braam(d=2.2):  # low brassy hit
    x = sum(lp(saw(NOTE(n) * (1 + dt), d), 700) for n in (33, 45, 40) for dt in (-.003, .003)) * env(d, .01, .7) * .22
    return x + np.sin(2 * np.pi * 38 * tt(d)) * env(d, .002, .5) * .9 + lp(rng.standard_normal(int(d * SR)), 300) * env(d, .001, .08) * .5
def boom(d=4.0): return np.sin(2 * np.pi * (34 + 20 * np.exp(-tt(d) * 6)) * tt(d)) * env(d, .002, 1.1) * 1.1 + lp(rng.standard_normal(int(d * SR)), 220) * env(d, .001, .6) * .6
def whoosh(d=.45): n = rng.standard_normal(int(d * SR)); t = np.linspace(0, 1, len(n)); return hp(lp(n, 3000), 300) * np.sin(np.pi * t ** 1.6) ** 2 * .35
def pluck(f, d=1.6): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * env(d, .004, .45)
def tick(): return hp(rng.standard_normal(int(.04 * SR)), 5000) * env(.04, .0005, .006)

def music(plan, total):
    buf = np.zeros(int((total + 1) * SR)); sec = []
    cur, t = 'cold', 0.
    for g in plan:
        if g['kind'] == 'mark': cur = g['music']; continue
        sec.append((cur, t, t + g['dur'], g)); t += g['dur']
    # sections as contiguous spans
    spans = []
    for name, a, b, g in sec:
        if spans and spans[-1][0] == name: spans[-1][2] = b
        else: spans.append([name, a, b])
    arp = [57, 60, 64, 59, 57, 60, 64, 62]
    for name, a, b in spans:
        d = b - a
        if d <= 0: continue
        drone = (lp(saw(NOTE(33), d) + saw(NOTE(33) * 1.004, d) + .6 * saw(NOTE(40), d), 260) * .16)
        fade = np.minimum(1, np.minimum(tt(d) / .6, (d - tt(d)) / .4 + .0))
        if name == 'cold': put(buf, a, drone * .6 * np.clip(fade, 0, 1))
        elif name == 'calm':
            put(buf, a, drone * np.clip(fade, 0, 1))
            k = 0; x = a + .2
            while x < b - .4: put(buf, x, pluck(NOTE(arp[k % 8] + 12)) * .07); k += 1; x += 1.1
        elif name == 'tension':
            ramp = np.linspace(.6, 1.1, int(d * SR))
            put(buf, a, drone * 1.2 * ramp * np.clip(fade, 0, 1)); x = a; k = 0
            while x < b - .1:
                put(buf, x, lp(saw(NOTE(45 if (k // 4) % 2 == 0 else 44), .22), 500) * env(.22, .005, .08) * .25 * (.6 + .5 * (x - a) / d))
                if k % 2 == 0: put(buf, x, tick() * .5)
                k += 1; x += .25
        elif name == 'drive':
            ramp = np.linspace(.8, 1.4, int(d * SR)); put(buf, a, drone * 1.3 * ramp); x = a; k = 0
            while x < b - .05:
                put(buf, x, lp(saw(NOTE(45 if (k // 8) % 2 == 0 else 46), .12), 700) * env(.12, .003, .05) * .3)
                if k % 4 == 0: put(buf, x, np.sin(2 * np.pi * 60 * tt(.4)) * env(.4, .002, .1) * .5)
                put(buf, x, tick() * .35); k += 1; x += .125
            # riser into the peak
            rd = min(d, 6.); u = np.linspace(0, 1, int(rd * SR)); f = 180 + 1400 * u ** 2
            rise = (np.sin(2 * np.pi * np.cumsum(f) / SR) * .12 + hp(rng.standard_normal(len(u)), 800) * .12 * u) * u ** 1.5
            put(buf, b - rd, rise)
        elif name == 'title': put(buf, a, boom() * .9); put(buf, a + .02, braam(3.0) * .7)
        elif name == 'stinger': put(buf, a, drone * .45 * np.clip(fade, 0, 1))
        elif name == 'cta': put(buf, a, braam(2.5) * .35); put(buf, a, drone * .7 * np.clip(np.minimum(1, (d - tt(d)) / 1.5), 0, 1))
    # hits on cuts, whooshes into cards
    for name, a, b, g in sec:
        if g['kind'] == 'shot' and g.get('hit'): put(buf, a, braam(1.6) * (.55 if name == 'drive' else .7))
        if g['kind'] == 'card': put(buf, max(0, a - .4), whoosh()); put(buf, a, np.sin(2 * np.pi * 50 * tt(1.2)) * env(1.2, .002, .3) * .5)
    return buf

def build(n):
    name, kind, plan = P[n]
    segs = [g for g in plan if g['kind'] != 'mark']; total = sum(g['dur'] for g in segs)
    assert 60 < total < 180, (n, total)
    voice = np.zeros(int((total + 1) * SR)); duck = np.ones_like(voice); t = 0.
    for g in segs:
        if g['kind'] == 'shot' and g.get('audio'):
            i0 = int(g['t0'] * SR); x = EP[i0:i0 + int(g['dur'] * SR)].copy(); f = min(len(x) // 2, int(.012 * SR))
            x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put(voice, t, x)
            if g.get('caps'): j = int(t * SR); duck[j:j + len(x)] = .42
        t += g['dur']
    duck = lp(duck, 6)
    mus = music(plan, total)[:len(voice)]
    mix = voice + mus * duck
    mix /= max(1e-6, np.abs(mix).max()) / .9
    wav = os.path.join(OUT, f'_promo{n}.wav'); sf.write(wav, mix[:int(total * SR)], SR)
    pj = os.path.join(OUT, f'_promo{n}.json'); json.dump({'fps': FPS, 'segs': segs}, open(pj, 'w'))
    sil = os.path.join(OUT, f'_promo{n}_v.mp4')
    subprocess.run(['node', os.path.join(HERE, 'trailer_render.js'), pj, sil, os.environ.get('WORKERS', '4')], check=True)
    out = os.path.join(OUT, f'river_promo{n}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sil, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
    os.remove(sil); print(n, name, kind, round(total, 1), 's ->', out, flush=True)

if __name__ == '__main__':
    for n in sorted(P):
        if ONLY and n not in ONLY: continue
        if os.environ.get('PLAN_ONLY'):
            segs = [g for g in P[n][2] if g['kind'] != 'mark']; print(n, P[n][0], round(sum(g['dur'] for g in segs), 1)); json.dump({'fps': FPS, 'segs': segs}, open(os.path.join(OUT, f'_promo{n}.json'), 'w')); continue
        build(n)
