# /opt/cbenv/bin/python tools/trailer.py <outdir> [n,n]  -> Silent Night promo trailers (23 Dec: same research rules as The River promos v2,
# plus Christmas effects (snow, frost, string lights, calendar pages, ghost split on the Returned's voices, push-ins, punch + shake on hits)
# and a new score on the Silent Night melody: music box, sleigh bells, choir, church bells, timpani; a different key and tempo per promo).
# Original header (The River promo trailers v2 (user, 14 Dec: "research famous promotional videos for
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
def shot(t0, t1, focus=None, cx=None, z=1, audio=True, caps=None, hit=False, flash=False, speed=1, cy=None, fadein=None, fadeout=None, pic=None, ghost=False, push=None, frost=None, snow=None, cx1=None):
    g = {'cx1': cx1, 'ghost': ghost, 'push': push if push is not None else (.02 if hit else .06), 'frost': frost, 'snow': snow, 'kind': 'shot', 't0': t0, 'dur': (t1 - t0) / speed, 'speed': speed, 'focus': focus, 'cx': cx, 'z': z, 'audio': audio and speed == 1, 'hit': hit, 'flash': flash or hit, 'cy': cy}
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
    k.setdefault('ghost', l['w'] == 'X')
    return shot(t0, t1, focus=focus if focus is not None else speaker_focus(l), cx=cx, caps=chunks(W, l['w'] != 'N'), **k)
def At(pat, off, dur, audio=False, **k):
    """a piece of picture from a line (montage): music only unless audio=True"""
    l, sc = find(pat); t0 = l['start'] + off
    if audio: k['caps'] = chunks([w for w in l['words'] if t0 - .05 <= w['s'] < t0 + dur], l['w'] != 'N')
    if 'cx' not in k and str(l.get('cam', '')).startswith('insert'): k['cx'] = .5
    return shot(t0, t0 + dur, audio=audio, **k)
def C(*lines, dur=1.6, sub=None, hl=None, size=None, style=None): return {'kind': 'card', 'style': style, 'lines': list(lines), 'dur': dur, 'sub': sub, 'hl': hl, 'size': size or (170 if max(len(x) for x in lines) < 9 else 140)}
def B(dur=.8, snow=None): return {'kind': 'black', 'dur': dur, 'snow': snow}
def Cal(day, sub, frm=None, dur=2.0, subc=None): return {'kind': 'cal', 'day': day, 'from': frm, 'sub': sub, 'subc': subc, 'dur': dur}
def T(dur=2.6): return {'kind': 'title', 'dur': dur}
def E(dur=3.6, bg=None, bgx=.5, nxt='SILENT NIGHT  ·  FULL EPISODE'): return {'kind': 'cta', 'dur': dur, 'bg': bg, 'bgx': bgx, 'next': nxt}
def M(name): return {'kind': 'mark', 'music': name, 'dur': 0}

# ------------------------------------------------------------------------------------------------ the 7 promos
# (name, kind, plan, score) - score = (key shift in semitones, eighth-note length in s): every promo has its own key and tempo
P = {}
P[1] = ('THEY KNOW THE WORDS', 'teaser', [
    M('cold'), L('Silent night. Holy night. All is calm.', cx=.82), B(.6, snow=.6),
    M('calm'), Cal(15, '9 DAYS TO CHRISTMAS'), L('There is frost on the deck.'), L('Biscuit sniffs the frost, sneezes'), L('It means nine days to Christmas, young man.'),
    L('Then something small and white drifts down'), L('The first snow of the year is falling'), L('Mitts laughs. Out loud.'),
    M('tension'), C('THEN THE', 'HUMMING', 'STARTED', hl=1), L('Nothing. And then, very faintly, under the static, somebody humming.'), L("That's it. That's the tune."),
    L('And then he sees a face.', cx=.32), L("They're under us. They're walking under the ice."), L("They don't need to breathe. They don't need to stop."),
    M('drive'), At('Then more voices join in.', .3, 1.3, hit=True), At('The railcar rattles past them.', 1.2, 1.2, hit=True), At('Below, in the snow, under the floodlights', 1.0, 1.2, hit=True, cx=.84),
    L('Mitts. Theo. Little Mitts.', hit=True), At('And all at once, every face down there turns', .4, 1.2, hit=True, cx=.84), At('Mrs. Okafor drops her candle in the snow.', .3, 1.3, hit=True, focus=['O']),
    M('silent'), B(1.0), M('title'), T(), M('stinger'), L("Mitts. Little Mitts. It's cold out here. Let us in.", cx=.42), M('cta'), E(bg=1040, bgx=.55)], (0, .24))
P[2] = ('THE MITTENS', 'character spot: Theo', [
    M('cold'), L('I can still hear them. Very far away now. Like a radio in another house.'), B(.5, snow=.6),
    M('calm'), C('THEO', sub='HE STILL HEARS THEM', size=230), L("They're not saying anything. They're humming."), L('These were my favourite.'), L('My mum used to cut paper stars'),
    L("It's the first thing Theo has remembered"),
    M('tension'), C('A CHRISTMAS', 'GIFT', hl=1, style='lights'), L('Across the fire, Theo is holding his hands over the flames.'), L('Then he pulls them off, walks round the fire'),
    L('No. Mitts, no. Those are your grandma'), L("She made them for keeping somebody's hands warm."), L('Nobody has given me anything in a long time.'),
    M('drive'), L("Because that's what Haven is practising.", hit=True), At('But Theo pushes past them.', .2, 1.6, hit=True, focus=['T']), L('Theo! Theo, get back!', hit=True),
    L("They're not here to hurt anybody, Mitts. Listen to them.", hit=True), At('Ines. It\'s Christmas, Ines. Let us in.', .3, 1.2, hit=True, ghost=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L("I'd forgotten they were this big."), M('cta'), E(bg=860, bgx=.5)], (-2, .26))
P[3] = ('TOMAS', 'character spot: Captain Varga', [
    M('cold'), L("Ines. It's Christmas, Ines. Let us in.", cx=.6), B(.5, snow=.6),
    M('calm'), C('CAPTAIN', 'INES VARGA', sub='ONE RULE ON HER SHIP', hl=1), L('Up in the wheelhouse, Captain Varga'), L("If the river stays open, we're there in two days."),
    L('The captain taps the thermometer', cx=.5), L('Then it freezes. And we walk.'), L('One rule on my ship. Remember?'), L('Nobody answers them.'), L("Full speed. We're not waiting for the ice."),
    M('tension'), L('The last one in the line stops right under Mitts.', cx=.5), L('It has a red beard.', cx=.5), L('Tomas lifts one hand', cx=.5), L("They don't need to breathe. They don't need to stop."), L("My brother is out there. I'm bringing him home."),
    M('drive'), L("Don't slow down. Whatever happens, don't slow down.", hit=True), At("At the front of the line, there's a big man with a red beard", .6, 1.6, hit=True), L('Ines.', hit=True, post=.5),
    At('Then, down at the gate, somebody knocks.', .3, 1.4, hit=True), L('Tomas. Please. Go away.', hit=True), L('She said it. She answered him.', hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('He always laughed too early, and gave the game away.'), M('cta'), E(bg=1056, bgx=.5)], (3, .23))
P[4] = ('THE CHOIR', 'character spot: Mrs. Okafor and Biscuit', [
    M('cold'), L('Is that bad? That sounds bad.'), L("That's bad.", post=.5), B(.4, snow=.6),
    M('calm'), C('MRS. OKAFOR', sub='40 YEARS IN A CHOIR', size=150, style='lights'), L('Fifteenth of December. Do you know what that means?'), L("We're still alive?"), L('It means nine days to Christmas, young man.'),
    L('Sixty kilometres to Haven. On foot.'), L('I heard that.'), L('Mrs. Okafor. Your sleigh.'), L("I'm not getting in that."), L('Help me in, then. And mind the cane.'), L('Left a bit. Left. Mind the bump.'), L("There's no bump. It's all bump."),
    M('tension'), C('AND', 'BISCUIT', sub='WHEN HE GROWLS, RUN', hl=1), L('Biscuit jumps and snaps at the snowflakes'), L('Biscuit growls at the ice. Low, and long.'),
    M('drive'), L('All together now. Nice and gentle.', hit=True), L('And Haven sings.', w=(0, 2), tight=True, hit=True), L('Mitts sings too. Badly. Biscuit howls along', hit=True),
    L('And from outside the wall, out in the dark, the song begins again.', hit=True), L('Mrs. Okafor drops her candle in the snow.', hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('Who made this gravy? Nobody touches the gravy but me.'), M('cta'), E(bg=990, bgx=.5)], (-3, .25))
P[5] = ('ON THIN ICE', 'action spot: the ice and the railcar', [
    M('cold'), L('Then the ship shudders, and slows, and with a long, low groan, it stops.'), B(.4, snow=.6),
    M('calm'), C('60 KM', 'ON FOOT', 'IN THE SNOW', hl=0), L('The road to Haven is buried.'), L('There are footprints. Bare footprints. Dozens', cx=.5), L("They're a day ahead of us."), L("Their feet don't get cold. Mine do."),
    L('I know these. We rode one of these to the sea.'), L('Mitts and Theo grab the pump handle.'),
    M('tension'), L('The railcar starts to roll'), L('The Returned. Hundreds of them.'), L("Don't slow down. Whatever happens, don't slow down."),
    M('drive'), L('The railcar rattles past them.', hit=True), L('Mitts. Theo. Little Mitts.', hit=True), At('The forest flies past.', .3, 1.3, hit=True),
    L("We passed them. We're ahead.", hit=True), L('Not by much.', hit=True), At('Mitts pumps harder.', .2, 1.6, hit=True), At('Behind them, far away in the white valley', 1.5, 1.6, hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L('Like a queen. I told you.'), M('cta'), E(bg=700, bgx=.5)], (2, .21))
P[6] = ('THE RADIO', 'mystery spot: Ridley\'s', [
    M('cold'), L("Come home. We've saved you a seat.", cx=.5), B(.5, snow=.6),
    M('calm'), Cal(21, '3 DAYS TO CHRISTMAS', frm=20), L("Ridley's Christmas Trees and Gas. Open every day.", cx=.5), L("Christmas trees. Now that's a sign."), L("On the roof, there's a plastic Santa"),
    L('Nothing moves. Just dust, and tinsel'), L("Behind the counter, there's an old radio"),
    M('tension'), L('Mitts winds it up', cx=.5), L("This is Haven. Christmas Eve, eight o'clock", cx=.5), L("Marlow! That's Marlow!"), L("But it's only a recording."), L('Then the message stops. And another voice', cx=.5),
    M('drive'), L('Mitts turns it off. Fast.', hit=True), L("They're learning his voice.", hit=True), L("They're learning the party.", hit=True), At('Then, far away across the snow', .4, 1.4, hit=True),
    At('Hundreds of pale faces, standing in the snow.', .5, 1.4, hit=True, cx=.84), L('Mitts. Theo. Little Mitts.', hit=True),
    M('silent'), B(.9), M('title'), T(), M('stinger'), L("Take them. We're bringing them to Haven."), M('cta'), E(bg=470, bgx=.5)], (-5, .27))
P[7] = ('SILENT NIGHT', 'official trailer', [
    M('cold'), L('Christmas Eve. Snow is falling on Haven'), L('And outside the wall, in the dark, somebody is singing it back.'), B(.4, snow=.6),
    M('calm'), Cal(15, '9 DAYS TO CHRISTMAS'), L('The first snow of the year is falling'), L('Mitts laughs. Out loud.'), C('ONE', 'FROZEN', 'RIVER', hl=1),
    L('All around them, the river is white.'), L('A pale face, right under the ice.', w=(0, 6), tight=True, cx=.45, cx1=.78), L("They're under us. They're walking under the ice."), C('60 KM', 'TO HAVEN', hl=0),
    L('And Haven is shining.'), L('There are Christmas lights along the top of the walls.'),
    M('tension'), L("They've taken enough from us. They don't get Christmas too. It goes ahead."), L('Up on the wall, the captain lifts her binoculars.'), L("They're here.", post=.6), Cal(24, 'CHRISTMAS EVE', frm=23, subc='#e8483f'), L('And Haven sings.', w=(0, 2), tight=True),
    M('drive'), L('Then the song ends. And the field goes quiet.', hit=True), L('Silent night. Holy night.', hit=True), At('Below, in the snow, under the floodlights', 1.0, 1.2, hit=True, cx=.84),
    At('Then, down at the gate, somebody knocks.', .3, 1.2, hit=True), L("Ines. It's Christmas, Ines. Let us in.", hit=True), L('Theo! Theo, get back!', hit=True),
    M('silent'), B(1.0), M('title'), T(2.8), M('stinger'), L('Mitts sings too. Badly. Biscuit howls along'), M('cta'), E(bg=1040, bgx=.55)], (0, .25))

# ------------------------------------------------------------------------------------------------ sound
def lp(x, f, o=2): b, a = butter(o, min(.99, f / (SR / 2)), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, max(.001, f / (SR / 2)), 'high'); return lfilter(b, a, x)
def bp(x, f, q=4): b, a = butter(2, [max(.001, f * (1 - 1 / (2 * q)) / (SR / 2)), min(.99, f * (1 + 1 / (2 * q)) / (SR / 2))], 'band'); return lfilter(b, a, x)
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(d * SR)) / SR
def saw(f, d): t = tt(d); return 2 * ((t * f) % 1) - 1
def env(d, a, dec): t = tt(d); return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / dec)
def put(buf, t0, x, g=1.):
    i = int(t0 * SR)
    if i >= len(buf) or i < 0: return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)
def braam(d=2.2):
    x = sum(lp(saw(NOTE(n) * (1 + dt), d), 700) for n in (33, 45, 40) for dt in (-.003, .003)) * env(d, .01, .7) * .22
    return x + np.sin(2 * np.pi * 38 * tt(d)) * env(d, .002, .5) * .9 + lp(rng.standard_normal(int(d * SR)), 300) * env(d, .001, .08) * .5
def boom(d=4.0): return np.sin(2 * np.pi * (34 + 20 * np.exp(-tt(d) * 6)) * tt(d)) * env(d, .002, 1.1) * 1.1 + lp(rng.standard_normal(int(d * SR)), 220) * env(d, .001, .6) * .6
def whoosh(d=.45): n = rng.standard_normal(int(d * SR)); t = np.linspace(0, 1, len(n)); return hp(lp(n, 3000), 300) * np.sin(np.pi * t ** 1.6) ** 2 * .35
def tick(): return hp(rng.standard_normal(int(.04 * SR)), 5000) * env(.04, .0005, .006)
# Christmas instruments
def mbox(f, d=1.4):   # music box tine: bright fundamental + inharmonic partials, quick decay, a little detune
    t = tt(d); return (np.sin(2 * np.pi * f * t) * env(d, .002, .55) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * env(d, .001, .12) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * env(d, .001, .05)
                       + .3 * np.sin(2 * np.pi * f * 1.004 * t) * env(d, .002, .5))
def bell(f, d=4.0):   # church bell: hum, prime, tierce (minor third), quint, nominal
    t = tt(d); P_ = [(.5, .9, 2.2), (1, 1, 1.6), (1.19, .5, 1.2), (1.5, .35, 1.0), (2, .6, .8), (2.74, .2, .4)]
    return sum(a * np.sin(2 * np.pi * f * r * t) * env(d, .002, dc) for r, a, dc in P_) * .4
def jingle(d=.18):    # one shake of sleigh bells
    n = int(d * SR); x = np.zeros(n)
    for k in range(5): f = 5200 + 2600 * rng.random(); x += np.sin(2 * np.pi * f * tt(d)) * env(d, .001, .03 + .03 * rng.random()) * rng.random()
    return (x * .25 + hp(rng.standard_normal(n), 6000) * env(d, .001, .02) * .3)
def choir(notes, d, vowel=(730, 1090)):   # "aah" pad: detuned saws through two formants, slow vibrato, soft attack
    t = tt(d); vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t)
    x = sum(2 * ((np.cumsum(NOTE(n) * (1 + dt) * vib) / SR) % 1) - 1 for n in notes for dt in (-.006, 0, .006))
    y = bp(x, vowel[0], 3) + .6 * bp(x, vowel[1], 4)
    a = np.minimum(1, t / min(1.2, d / 3)) * np.minimum(1, (d - t) / min(1.0, d / 3)); return y * a * .05
def timp(f=55, d=1.2): t = tt(d); return np.sin(2 * np.pi * f * (1 + .25 * np.exp(-t * 18)) * t) * env(d, .003, .35) * .9 + lp(rng.standard_normal(len(t)), 400) * env(d, .001, .04) * .4
def heart(d=.8): t = tt(d); return (np.sin(2 * np.pi * 48 * t) * env(d, .004, .07) + .7 * np.roll(np.sin(2 * np.pi * 44 * t) * env(d, .004, .08), int(.24 * SR))) * .8
def wind(d): n = rng.standard_normal(int(d * SR)); m = .5 + .5 * np.sin(2 * np.pi * .13 * tt(d) + 1.3) * np.sin(2 * np.pi * .07 * tt(d)); return bp(n, 500, 1.5) * m * .12

# Silent Night (Gruber, 1818, public domain): (midi, eighths) in C
SN = [(67, 3), (69, 1), (67, 2), (64, 6), (67, 3), (69, 1), (67, 2), (64, 6), (74, 4), (74, 2), (71, 6), (72, 4), (72, 2), (67, 6),
      (69, 4), (69, 2), (72, 3), (71, 1), (69, 2), (67, 3), (69, 1), (67, 2), (64, 6), (69, 4), (69, 2), (72, 3), (71, 1), (69, 2), (67, 3), (69, 1), (67, 2), (64, 6),
      (74, 4), (74, 2), (77, 3), (74, 1), (71, 2), (72, 6), (76, 6), (72, 3), (67, 1), (64, 2), (67, 3), (65, 1), (62, 2), (60, 12)]
MINOR = {64: 63, 76: 75, 69: 68, 71: 70}
def melody(buf, a, b, key, e8, minor=False, oct_=12, g=.11, start=0, slow=1.):
    x, i = a, start
    while x < b - .2:
        n, d = SN[i % len(SN)]; n = (MINOR.get(n, n) if minor else n) + key + oct_; put(buf, x, mbox(NOTE(n), min(2.0, d * e8 * slow + .8)) * g); x += d * e8 * slow; i += 1
    return i
CH_MAJ = [[48, 55, 64, 67], [53, 57, 65, 72], [43, 55, 62, 71], [48, 55, 64, 72]]
CH_MIN = [[45, 52, 60, 64], [41, 48, 57, 65], [43, 50, 59, 62], [40, 47, 55, 64]]

def music(plan, total, score):
    key, e8 = score
    buf = np.zeros(int((total + 1) * SR)); sec = []
    cur, t = 'cold', 0.
    for g in plan:
        if g['kind'] == 'mark': cur = g['music']; continue
        sec.append((cur, t, t + g['dur'], g)); t += g['dur']
    spans = []
    for name, a, b, g in sec:
        if spans and spans[-1][0] == name: spans[-1][2] = b
        else: spans.append([name, a, b])
    beat = e8 * 3   # dotted quarter (6/8)
    for name, a, b in spans:
        d = b - a
        if d <= 0: continue
        drone = (lp(saw(NOTE(33 + key), d) + saw(NOTE(33 + key) * 1.004, d) + .6 * saw(NOTE(40 + key), d), 260) * .13)
        fade = np.clip(np.minimum(tt(d) / .6, (d - tt(d)) / .4), 0, 1)
        if name == 'cold':   # wind + the first notes of the carol, slow, in minor, like a broken music box
            put(buf, a, wind(d) * 1.4); put(buf, a, drone * .5 * fade); melody(buf, a + .1, b, key, e8, minor=True, g=.09, slow=1.6)
        elif name == 'calm':   # warm: the carol on a music box, sleigh bells on the beat, a soft choir underneath
            put(buf, a, wind(d) * .5); k = 0; x = a
            while x < b - .5: put(buf, x, choir(CH_MAJ[k % 4], min(beat * 4 + .6, b - x), (600, 1000))); k += 1; x += beat * 4
            melody(buf, a + .15, b, key, e8, g=.12); x = a + .15
            while x < b - .3: put(buf, x, jingle() * .9); put(buf, x + beat / 2, jingle(.1) * .45); x += beat
        elif name == 'tension':   # the same carol slowed and in minor, a dark choir, a heartbeat and ticks
            ramp = np.linspace(.6, 1.1, int(d * SR)); put(buf, a, drone * 1.2 * ramp * fade); k = 0; x = a
            while x < b - .5: put(buf, x, choir(CH_MIN[k % 4], min(beat * 4 + .6, b - x), (500, 850)) * 1.3); k += 1; x += beat * 4
            melody(buf, a + .1, b, key, e8, minor=True, g=.09, slow=1.35, oct_=0); x = a; k = 0
            while x < b - .2: put(buf, x, heart() * (.35 + .35 * (x - a) / d)); x += .82 - .25 * (x - a) / d
            x = a
            while x < b: put(buf, x, tick() * .45); x += beat / 3
        elif name == 'drive':   # timpani, driving strings, sleigh bells double time, the carol on bells, riser
            ramp = np.linspace(.8, 1.4, int(d * SR)); put(buf, a, drone * 1.3 * ramp); x = a; k = 0; st = e8 * .5
            while x < b - .05:
                put(buf, x, lp(saw(NOTE(45 + key if (k // 12) % 2 == 0 else 46 + key), st), 900) * env(st, .003, .05) * .28)
                if k % 6 == 0: put(buf, x, timp(NOTE(33 + key)) * .55)
                if k % 6 == 3: put(buf, x, timp(NOTE(40 + key)) * .35)
                if k % 2 == 0: put(buf, x, jingle(.08) * .5)
                k += 1; x += st
            melody(buf, a, b, key, e8 * .75, minor=True, g=.08, oct_=24)
            rd = min(d, 6.); u = np.linspace(0, 1, int(rd * SR)); f = 180 + 1400 * u ** 2
            rise = (np.sin(2 * np.pi * np.cumsum(f) / SR) * .12 + hp(rng.standard_normal(len(u)), 800) * .12 * u) * u ** 1.5
            put(buf, b - rd, rise); put(buf, b - rd, choir([57 + key, 64 + key, 69 + key, 76 + key], rd, (800, 1200)) * 1.2)
        elif name == 'silent':   # one music-box note dying
            put(buf, a + .05, mbox(NOTE(79 + key), 1.2) * .06)
        elif name == 'title':
            put(buf, a, boom() * .9); put(buf, a + .02, braam(3.0) * .55); put(buf, a, bell(NOTE(48 + key), 4.5) * .9); put(buf, a, choir([48 + key, 55 + key, 64 + key, 72 + key], min(4, d + 1.2), (700, 1100)) * 1.6)
        elif name == 'stinger': put(buf, a, wind(d) * .8); put(buf, a, drone * .35 * fade); melody(buf, a + .1, b, key, e8, minor=True, g=.06, slow=1.8, start=8)
        elif name == 'cta':
            put(buf, a, bell(NOTE(55 + key), 4.0) * .6); put(buf, a, choir([48 + key, 52 + key, 55 + key, 60 + key], d, (650, 1050)) * 1.2)
            x = a + .1
            while x < b - .3: put(buf, x, jingle() * .6); x += beat
            melody(buf, a + .2, b, key, e8, g=.1, start=40)
    for name, a, b, g in sec:
        if g['kind'] == 'shot' and g.get('hit'): put(buf, a, braam(1.6) * (.5 if name == 'drive' else .65)); put(buf, a, bell(NOTE(60 + key), 2.0) * .25)
        if g['kind'] == 'shot' and g.get('ghost'): put(buf, a, hp(rng.standard_normal(int(g['dur'] * SR)), 3000) * .03)
        if g['kind'] in ('card', 'cal'): put(buf, max(0, a - .4), whoosh()); put(buf, a, np.sin(2 * np.pi * 50 * tt(1.2)) * env(1.2, .002, .3) * .5); put(buf, a, mbox(NOTE(84 + key), 1.6) * .12)
    return buf

def build(n):
    name, kind, plan, score = P[n]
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
    mus = music(plan, total, score)[:len(voice)]
    mix = voice + mus * duck
    mix /= max(1e-6, np.abs(mix).max()) / .9
    wav = os.path.join(OUT, f'_promo{n}.wav'); sf.write(wav, mix[:int(total * SR)], SR)
    pj = os.path.join(OUT, f'_promo{n}.json'); json.dump({'fps': FPS, 'segs': segs}, open(pj, 'w'))
    sil = os.path.join(OUT, f'_promo{n}_v.mp4')
    subprocess.run(['node', os.path.join(HERE, 'trailer_render.js'), pj, sil, os.environ.get('WORKERS', '4')], check=True)
    out = os.path.join(OUT, f'silent_promo{n}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sil, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
    os.remove(sil); print(n, name, kind, round(total, 1), 's ->', out, flush=True)

if __name__ == '__main__':
    for n in sorted(P):
        if ONLY and n not in ONLY: continue
        if os.environ.get('PLAN_ONLY'):
            segs = [g for g in P[n][2] if g['kind'] != 'mark']; print(n, P[n][0], round(sum(g['dur'] for g in segs), 1)); json.dump({'fps': FPS, 'segs': segs}, open(os.path.join(OUT, f'_promo{n}.json'), 'w')); continue
        build(n)
