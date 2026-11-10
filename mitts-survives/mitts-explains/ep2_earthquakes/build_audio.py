"""Mitts Explains, Ep 2: "Why earthquakes happen" -- narration (Chatterbox, calm Mitts voice) + sound."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "dead-city", "source"))
import zaudio
import numpy as np
from zaudio import *  # noqa
# calm, captivating delivery: low exaggeration + low cfg = slower, softer, warmer read
# human, engaging narrator (user, 6 Nov): Chatterbox's own built-in voice (from a real recording), saved as voices/human_ref.wav,
# warm delivery, then lowered 1 semitone with the resample trick (deeper + a touch slower; no phase vocoder)
zaudio.REFS["am_michael"] = "british_ref.wav"  # British narrator (user, 6 Nov): Chatterbox clone of a bm_fable reference (user picked Fable)
def calm_style(speed, voice):
    if speed >= 1.15: return .9, .3   # the hook: strong, punchy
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
L = lambda txt: (txt, 1.0, 0)
SCENES = [
    dict(id="hook", lead=.0, gap=.2, vo=[L("Right now, the ground under your feet is moving."), L("And one day, it's going to snap.")]),
    dict(id="title", min=2.7, vo=[]),
    dict(id="intro", vo=[L("Hi, I'm Mitts. Let's find out why the Earth shakes."), L("To understand earthquakes, we need to go down. Way down.")]),
    dict(id="layers", gap=.3, vo=[L("Earth is built in layers, a bit like a giant peach."),
        L("In the middle, a ball of iron, almost as hot as the surface of the Sun."),
        L("Around it, the mantle. Rock so hot it slowly flows, like thick syrup."),
        L("And on top, a thin skin of rock that we live on. The crust.")]),
    dict(id="plates", vo=[L("But the crust isn't one solid shell."), L("It's cracked into giant pieces, called tectonic plates."),
        L("There are about a dozen big ones, and they never stop moving."), L("About as fast as your fingernails grow. A few centimetres a year.")]),
    dict(id="convect", vo=[L("So what moves them? Heat."), L("Deep down, hot rock rises, cools, and sinks again, like soup in a pot."),
        L("That slow churning drags the plates along on top.")]),
    dict(id="edges", gap=.3, vo=[L("Where two plates meet, things get interesting."), L("Some pull apart, and new rock wells up between them."),
        L("Some crash head on, and push up mountains."), L("And some grind right past each other.")]),
    dict(id="stuck", vo=[L("But plates don't slide smoothly. Their edges are rough, so they get stuck."),
        L("The plates keep pushing, and the rock bends, like a ruler you're pressing on."), L("For years, sometimes centuries, the energy builds up.")]),
    dict(id="snap", vo=[L("Until the rock can't take it anymore, and it snaps."), L("All that stored energy bursts out in seconds.")]),
    dict(id="waves", vo=[L("It races through the ground as seismic waves, like ripples in a pond."),
        L("The spot underground where it breaks is called the focus."), L("The spot right above it, on the surface, is the epicentre."),
        L("When the waves reach a city, buildings sway, roads crack, and the ground shakes.")]),
    dict(id="magnitude", vo=[L("We measure earthquakes on the magnitude scale."), L("Each step up releases about thirty two times more energy."),
        L("So a magnitude seven is about a thousand times stronger than a five.")]),
    dict(id="where", vo=[L("Most big earthquakes happen along plate edges, like the Ring of Fire around the Pacific."),
        L("Japan sits right on it, and feels around fifteen hundred earthquakes every year.")]),
    dict(id="tip", tip="Earthquake? Drop to your knees, cover your head under a sturdy table, hold on until it stops.", vo=[
        L("If you ever feel one, remember three words. Drop, cover, and hold on."), L("Get under a sturdy table, and stay away from windows.")]),
    dict(id="outro", vo=[L("So the ground under your feet isn't still. It's just waiting."), L("I'm Mitts. Follow for more explained.")]),
]
m = Mix(HERE, SCENES, part=2, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
def pad(d, notes, g=1.0):
    n = secs(d); x = np.arange(n) / SR; y = np.zeros(n)
    for f in notes:
        for det in (-.6, .6): y += np.sin(2 * np.pi * (f + det) * x + det) * (.6 + .4 * np.sin(2 * np.pi * .07 * x + f))
    return lp(y, 1400) / len(notes) * g
def bell(f, d=1.4):
    n = secs(d); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x * 3.2) * np.minimum(1, x * 200)
def crack(): n = secs(.5); x = np.arange(n) / SR; return (hp(noise(n), 1500) * np.exp(-x * 14) * 1.2 + np.sin(2 * np.pi * 70 * x) * np.exp(-x * 9))
CH = [[110, 130.8, 164.8, 196], [98, 123.5, 146.8, 185], [87.3, 110, 130.8, 164.8], [98, 123.5, 146.8, 196]]  # Am7 G Fmaj7 G - curious, a bit tense
t, k, BAR = 0.0, 0, 4.0
while t < m.total:
    m.add(pad(BAR + 1.2, CH[k % 4]) * env(secs(BAR + 1.2), .9, 1.1), t, .2)
    for j in range(4): m.add(bell(CH[k % 4][(j * 3 + k) % 4] * 4, 1.6), t + j * 1.0 + .02, .03)
    t += BAR; k += 1
for sc in [x["id"] for x in SCENES][1:]: m.add(whoosh(.4), S(sc) - .32, .14)
m.add(rumble(2.5, 3, 300), S("hook") + .2, .5); m.add(crack(), m.at("hook", 1, .85), .7)
for j, f in enumerate([220, 261.6, 329.6, 392, 523.3]): m.add(bell(f, 1.8), S("title") + .15 + j * .1, .12)
m.add(crack(), S("title") + 1.3, .5)
m.add(rumble(3.5, 2, 200), m.at("convect", 1), .35)
m.add(rumble(3, 3, 250), m.at("edges", 3), .3)
for k2 in range(6): m.add(click() * .6, m.at("stuck", 1) + k2 * .45, .15)
m.add(crack(), m.at("snap", 0, .85), .9); m.add(thump(45, 1.6, 4), m.at("snap", 0, .87), .8); m.add(rumble(4, 4, 260), m.at("snap", 0, .9), .8)
m.add(rumble(5, 3, 220), m.at("waves", 3), .6)
for j in range(3): m.add(thump(60 + j * 20, .5, 8), m.at("magnitude", 1) + .3 + j * .5, .3)
m.add(rumble(2.5, 2, 200), m.at("outro", 0, .6), .3)
m.finish()
