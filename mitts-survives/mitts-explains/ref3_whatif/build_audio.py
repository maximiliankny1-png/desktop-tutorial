"""Ref 3 style test (11 Nov): 10 s "What if the Earth spun twice as fast?" preview in the user's third reference style.
Narration: British Fable voice, same warm settings as ep1 (calm_style + -1 semitone resample). Bed: light, bright music
like the reference (soft pad + plucky arpeggio), whooshes on transitions, pops on labels, clicks on the remote."""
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
    dict(id="hook", lead=.35, gap=.2, min=2.9, vo=[
        ("What if the Earth spun twice as fast?", 1.0, 0)]),
    dict(id="day", lead=.15, gap=.2, vo=[
        ("A single day would last just twelve hours.", 1.0, 0)]),
    dict(id="mitts", lead=.25, gap=.2, min=3.6, tail=.7, vo=[
        ("Mitts would barely finish breakfast before the Sun set again.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=0, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]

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
CH = [[146.8, 185, 220, 277.2], [123.5, 146.8, 185, 220], [110, 138.6, 164.8, 220], [130.8, 164.8, 196, 246.9]]  # Dmaj7 Bm7 A C
t, k, BAR, BEAT = 0.0, 0, 2.4, .3
while t < m.total + 1:
    m.add(pad(BAR + .9, CH[k % 4]) * env(secs(BAR + .9), .4, .9), t, .2)
    for j in range(8): m.add(pluck(CH[k % 4][(j * 2 + k) % 4] * 2 * (2 if j % 4 == 3 else 1)), t + j * BEAT, .045)
    t += BAR; k += 1
# remote: click 1x -> 2x, the globe whooshes faster
m.add(click(), m.word("hook", "twice") - .05, .5); m.add(bloop(700), m.word("hook", "twice"), .2)
m.add(whoosh(.5), S("day") - .4, .25)                     # zoom-through into the globe
for i in range(12): m.add(tick(), m.word("day", "single") + i * .12, .12)   # gauge counting 24 -> 12
m.add(bloop(620), m.word("day", "twelve"), .2)
m.add(whoosh(.45), S("mitts") - .35, .22)                  # iris into Mitts's garden
m.add(whoosh(.9), m.word("mitts", "Sun") - .4, .12)        # the Sun races across the sky
m.add(bloop(880), E("mitts") - 1.1, .22)                   # "Night AGAIN?!" bubble
m.finish()
