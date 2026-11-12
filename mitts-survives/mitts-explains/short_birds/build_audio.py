"""Mitts Explains short: "How do birds actually fly?" (~70 s, vertical, the user's own voice)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "dead-city", "source"))
import zaudio
import numpy as np
from zaudio import *  # noqa
zaudio.REFS["am_michael"] = "british_ref.wav"
def calm_style(speed, voice):   # user, 11 Nov: "has to sound intriguing, not monotone" -> more expressive than ep1's .6/.4
    return .85, .3
zaudio.cb_style = calm_style
_cb = zaudio.tts_cb
R = 2 ** (1 / 12)
def deeper(text, speed, semis, path, voice="am_michael"):
    x = _cb(text, speed, semis, path, voice)
    return np.interp(np.arange(int(len(x) * R)) / R, np.arange(len(x)), x)
# zaudio.tts_cb = deeper   # the user's own voice: no pitch change


SCENES = [
    dict(id="hook", lead=0.35, gap=0.2, min=2.6, vo=[
        ("How do birds actually fly?", 1.0, 0)]),
    dict(id="wing", lead=0.3, gap=0.35, vo=[
        ("A bird's wing is curved, and tilted slightly upward as it moves through the air.", 1.0, 0),
        ("That shape pushes air down behind the wing. And when you push air down, the air pushes you up.", 1.0, 0),
        ("That push is called lift. It's the same trick that keeps a jumbo jet in the sky.", 1.0, 0)]),
    dict(id="flap", lead=0.3, gap=0.35, vo=[
        ("But birds don't have engines. So they flap.", 1.0, 0),
        ("On the downstroke, the wing pushes air down and back, lifting the bird and driving it forward.", 1.0, 0),
        ("On the upstroke, the wing folds in and the feathers part slightly, so air slips through instead of pushing it back down.", 1.0, 0)]),
    dict(id="body", lead=0.3, gap=0.35, vo=[
        ("To make that work, birds are built for flight from the inside out.", 1.0, 0),
        ("Many of their bones are hollow, braced with tiny struts, like a bridge.", 1.0, 0),
        ("Their chest muscles can make up a quarter of their whole body weight.", 1.0, 0),
        ("And their lungs work in one direction, with air sacs that keep fresh air flowing even while they breathe out.", 1.0, 0)]),
    dict(id="masters", lead=0.3, gap=0.35, vo=[
        ("Some birds have perfected it.", 1.0, 0),
        ("A hummingbird beats its wings up to eighty times a second, and can even fly backwards.", 1.0, 0),
        ("An albatross can glide for hours, barely flapping at all, riding the wind over the waves.", 1.0, 0)]),
    dict(id="end", lead=0.35, gap=0.35, min=3.2, tail=1.3, vo=[
        ("Mitts has been flapping for twenty minutes.", 1.0, 0),
        ("He's still on the ground.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=0, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
m.voice_clips = [(at, x * .6) for at, x in m.voice_clips]   # the user's voice sits a little lower in the mix
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
W_ = lambda sc, w, n=0: m.word(sc, w, n)

def pad(d, notes, g=1.0):
    n = secs(d); x = np.arange(n) / SR; y = np.zeros(n)
    for f in notes:
        for det in (-.7, .7): y += np.sin(2 * np.pi * (f + det) * x + det) * (.6 + .4 * np.sin(2 * np.pi * .1 * x + f))
    return lp(y, 1800) / len(notes) * g
def pluck(f, d=.7):
    n = secs(d); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * 2 * f * x) + .15 * np.sin(2 * np.pi * 3 * f * x)) * np.exp(-x * 7) * np.minimum(1, x * 300)
def bloop(f=520): n = secs(.22); x = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 900 * x) * x) * np.exp(-x * 18)
def tick(): n = secs(.05); x = np.arange(n) / SR; return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 120)
def ticks(t0, t1, step=.12, g=.1):
    t = t0
    while t < t1: m.add(tick(), t, g); t += step
CH = [[146.8, 185, 220, 277.2], [123.5, 146.8, 185, 220], [110, 138.6, 164.8, 220], [130.8, 164.8, 196, 246.9]]  # Dmaj7 Bm7 A C
t, k, BAR, BEAT = 0.0, 0, 2.4, .3
while t < m.total + 1:
    m.add(pad(BAR + .9, CH[k % 4]) * env(secs(BAR + .9), .4, .9), t, .2)
    for j in range(8): m.add(pluck(CH[k % 4][(j * 2 + k) % 4] * 2 * (2 if j % 4 == 3 else 1)), t + j * BEAT, .045)
    t += BAR; k += 1
A = lambda sc, i=0, f=0.0: m.at(sc, i, f)
def rumble_bed(d, f=90): n = secs(d); return lp(noise(n), f) * env(n, .5, .8)
def boil(d):
    n = secs(d); x = np.zeros(n); R = np.random.default_rng(3)
    for k in range(int(d * 14)): i = int(R.random() * (n - secs(.08))); x[i:i + secs(.08)] += np.sin(2 * np.pi * (300 + R.random() * 500) * np.arange(secs(.08)) / SR) * np.exp(-np.arange(secs(.08)) / SR * 60) * .5
    return x
def zap(f0=1800, d=.35): n = secs(d); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (f0 - 1400 * tt / d) * tt) * np.exp(-tt * 9)
def boom(): return thump(45, 1.6, 3.5) + np.pad(rumble(1.2, 5, 400), (0, secs(1.6) - secs(1.2))) * .8
# ---------- Kurzgesagt-style sound layer: soft pops on appearances, shimmers, risers into reveals, sub hits, ambience per world ----------
RG = np.random.default_rng(7)
def pop2(f=600):
    n = secs(.12); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * (f * 1.6 - f * .8 * tt / .12) * tt) * np.exp(-tt * 38)
    x[:secs(.004)] += RG.standard_normal(secs(.004)) * .3; return x
def shimmer(d=1.2):
    n = secs(d); x = np.zeros(n)
    for k in range(14):
        f = 1800 + RG.random() * 2600; i = int(RG.random() * (n - secs(.5))); tt = np.arange(secs(.5)) / SR; x[i:i + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * .5
    return x * env(n, .1, .4)
def riser(d=1.4):
    n = secs(d); tt = np.arange(n) / SR; u = tt / d; return (bp(noise(n), 300, 6000) * u ** 2 * .6 + np.sin(2 * np.pi * (200 + 900 * u ** 2) * tt) * u ** 3 * .4) * np.minimum(1, (d - tt) * 30)
def hit(): return thump(42, 1.4, 4) * 1.2 + np.pad(lp(noise(secs(.6)), 500) * np.exp(-np.linspace(0, 6, secs(.6))), (0, secs(1.4) - secs(.6))) * .5
def space_bed(d):
    n = secs(d); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 82.4 * tt + 1) * .3 + lp(noise(n), 160) * .8) * (.8 + .2 * np.sin(2 * np.pi * .07 * tt))
def plasma_bed(d):
    n = secs(d); x = lp(noise(n), 300) * .9
    for k in range(int(d * 22)): i = int(RG.random() * (n - secs(.03))); x[i:i + secs(.03)] += hp(noise(secs(.03)), 2500) * np.exp(-np.linspace(0, 8, secs(.03))) * (.3 + RG.random() * .5)
    return x
def waves_bed(d):
    n = secs(d); tt = np.arange(n) / SR; return lp(noise(n), 900) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * tt / 6.5)) ** 2)
def gulls(d):
    n = secs(d); x = np.zeros(n)
    for k in range(max(1, int(d / 5))):
        i = int(RG.random() * max(1, n - secs(.6))); tt = np.arange(secs(.5)) / SR; f = 1500 + 500 * np.sin(2 * np.pi * 3 * tt); x[i:i + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * .4
    return x
def birds(d):
    n = secs(d); x = np.zeros(n)
    for k in range(int(d * 1.5)):
        i = int(RG.random() * max(1, n - secs(.2))); tt = np.arange(secs(.12)) / SR; f = 3000 + 1500 * np.sin(2 * np.pi * 25 * tt); x[i:i + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 20) * .35
    return x
for sc in [s["id"] for s in SCENES][1:]: m.add(whoosh(.45), S(sc) - .35, .2); m.add(shimmer(1.0), S(sc) - .15, .05)
for sc in [s["id"] for s in SCENES]:
    for i in range(len(m.sc[sc]["lines"])): m.add(pop2(500 + 90 * ((i * 3 + len(sc)) % 7)), A(sc, i) + .3, .07)
def wind_bed2(d): n = secs(d); tt = np.arange(n) / SR; return bp(noise(n), 200, 1800) * (.6 + .4 * np.sin(2 * np.pi * .15 * tt))
def flap(): n = secs(.18); return bp(noise(n), 300, 2500) * env(n, .02, .14)
m.bed(wind_bed2(E("end") + 1), S("wing"), E("masters"), .1, .8); m.add(birds(E("end") - S("wing")), S("wing"), .05)
for k in range(10): m.add(flap(), A("flap", 0) + .2 + k * .42, .18)
for k in range(30): m.add(flap() * .5, A("masters", 1) + k * .07, .06)
m.bed(waves_bed(8), A("masters", 2), E("masters"), .14, .6)
for k in range(12): m.add(flap(), A("end", 0) + .2 + k * .35, .14)
m.add(riser(1.2), A("wing", 2) - .9, .1); m.add(hit(), A("wing", 2) + .3, .25)
m.finish()
