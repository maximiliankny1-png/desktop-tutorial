"""Mitts Explains Ep 3: "What if the Earth suddenly spun twice as fast?" (~90 s, Ref 3 house style). Fable narrator, light music bed."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "dead-city", "source"))
import zaudio
import numpy as np
from zaudio import *  # noqa
zaudio.REFS["am_michael"] = "british_ref.wav"
def calm_style(speed, voice):
    if speed >= 1.15: return .9, .3
    if speed >= 1.08: return .65, .42
    if speed <= .96: return .55, .35
    return .6, .4
zaudio.cb_style = calm_style
_cb = zaudio.tts_cb
R = 2 ** (1 / 12)
def deeper(text, speed, semis, path, voice="am_michael"):
    x = _cb(text, speed, semis, path, voice)
    return np.interp(np.arange(int(len(x) * R)) / R, np.arange(len(x)), x)
zaudio.tts_cb = deeper


SCENES = [
    dict(id="hook", lead=.35, gap=.2, min=3.0, vo=[
        ("What if the Earth suddenly spun twice as fast?", 1.0, 0)]),
    dict(id="today", lead=.2, gap=.25, vo=[
        ("Right now, the Earth turns once every twenty four hours.", 1.0, 0),
        ("At the equator, the ground moves at about seventeen hundred kilometres an hour.", 1.0, 0),
        ("You don't feel a thing, because the air, the oceans and you all move with it.", 1.0, 0)]),
    dict(id="switch", lead=.2, gap=.25, vo=[
        ("Now, double it. The ground suddenly races at over three thousand kilometres an hour.", 1.0, 0),
        ("But the air and the oceans don't speed up. They keep their old speed.", 1.0, 0)]),
    dict(id="wind", lead=.25, gap=.25, vo=[
        ("So, compared to the ground, the whole sky rushes west, at up to seventeen hundred kilometres an hour.", 1.0, 0),
        ("That's about five times faster than the strongest hurricane winds ever recorded.", 1.0, 0),
        ("Anything not bolted down goes with it.", 1.0, 0)]),
    dict(id="ocean", lead=.25, gap=.25, vo=[
        ("The oceans rush west too, and crash into every east facing coast.", 1.0, 0),
        ("Cities like New York and Rio would be hit by walls of water.", 1.0, 0)]),
    dict(id="day", lead=.2, gap=.25, vo=[
        ("Once things calm down, a day lasts just twelve hours.", 1.0, 0),
        ("Six hours of sunlight, then six of night.", 1.0, 0)]),
    dict(id="mitts", lead=.25, gap=.2, min=4.2, vo=[
        ("Mitts would barely finish breakfast before the Sun set again.", 1.0, 0)]),
    dict(id="weight", lead=.3, gap=.25, vo=[
        ("Spinning faster also flings everything outward, just a little.", 1.0, 0),
        ("At the equator, you'd weigh about one percent less.", 1.0, 0)]),
    dict(id="bulge", lead=.25, gap=.25, vo=[
        ("Over time, the oceans would pile up around the equator.", 1.0, 0),
        ("The tropics would flood, while seas near the poles drain away, revealing new land.", 1.0, 0)]),
    dict(id="storm", lead=.25, gap=.25, vo=[
        ("Storms would spin harder too.", 1.0, 0),
        ("The force that twists hurricanes, the Coriolis effect, would double.", 1.0, 0)]),
    dict(id="sat", lead=.25, gap=.3, vo=[
        ("And satellites that hover over one spot would slowly drift across the sky.", 1.0, 0),
        ("Say goodbye to satellite TV.", 1.0, 0)]),
    dict(id="end", lead=.3, gap=.2, min=4.0, tail=1.2, vo=[
        ("On the bright side, Biscuit now gets dinner twice a day.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=0, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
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
# hook: remote click 1x -> 2x
m.add(click(), W_("hook", "twice") - .05, .5); m.add(bloop(700), W_("hook", "twice"), .2)
for sc in ["today", "wind", "ocean", "mitts", "bulge", "storm", "sat", "end"]: m.add(whoosh(.45), S(sc) - .35, .22)
m.add(bloop(620), W_("today", "twenty"), .18); m.add(bloop(760), W_("today", "seventeen"), .18)
for j, w in enumerate(["air", "oceans", "you"]): m.add(bloop(560 + 120 * j), W_("today", w), .18)
m.add(click(), W_("switch", "double") - .05, .5); ticks(W_("switch", "double"), W_("switch", "three") + .3)
m.add(bloop(520), W_("switch", "keep"), .18)
# wind: roaring bed through the scene
m.bed(lp(bp(noise(secs(E("wind") - S("wind"))), 200, 2500), 1500) * (1 + .3 * np.sin(np.arange(secs(E("wind") - S("wind"))) / SR * 2 * np.pi * .7)), S("wind"), E("wind"), .25, .5)
m.add(bloop(500), W_("wind", "hurricane"), .18); m.add(bloop(800), W_("wind", "five"), .2)
m.add(whoosh(.6), W_("wind", "bolted"), .3)
# ocean: surf crashes on the city names
for w in ["York", "Rio", "walls"]: m.add(lp(noise(secs(1.2)), 900) * env(secs(1.2), .02, 1.0), W_("ocean", w), .25); m.add(bloop(600), W_("ocean", w), .15)
ticks(W_("day", "day"), W_("day", "twelve") + .2)
m.add(bloop(760), W_("day", "sunlight"), .2); m.add(bloop(540), W_("day", "night"), .2)
m.add(whoosh(.9), W_("mitts", "Sun") - .4, .12); m.add(bloop(880), E("mitts") - 1.3, .22)
ticks(W_("weight", "equator"), W_("weight", "percent") + .2, .1, .08); m.add(bloop(500), W_("weight", "percent"), .2)
m.add(bloop(640), W_("bulge", "flood"), .18); m.add(bloop(760), W_("bulge", "land"), .18)
m.add(whoosh(1.2), S("storm") + .1, .15); m.add(click(), W_("storm", "double") - .05, .4); m.add(bloop(800), W_("storm", "double"), .2)
m.add(bloop(500), W_("sat", "drift"), .15); m.add(bloop(380), W_("sat", "goodbye"), .2)
m.add(bloop(900), W_("end", "twice"), .22)
m.finish()
