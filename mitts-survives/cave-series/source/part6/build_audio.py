"""Part 6: "Lights Out" (released the same day as Parts 4-5; ends on the real vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, Mitts got stuck in a crack in the rock.", 1.12, 0), ("And the flashlight rolled away.", 1.02, -1)], lead=0.3),
    dict(id="title6", vo=[], min=2.4),
    dict(id="free", vo=[("He pushes. He breathes out. And he slides free.", 1.1, .5), ("He grabs the flashlight.", 1.05, 0), ("Three percent. Two. One.", .95, -1)]),
    dict(id="out", vo=[("And then, nothing.", .92, -1.5), ("Total darkness.", .9, -1.5)], lead=0.6, tail=0.9),
    dict(id="touch", vo=[("No light. No map. Just Biscuit's breathing.", 1.05, -.5), ("Mitts puts one hand on the wall, and doesn't let go.", 1.08, 0)],
         tip="No light? Keep one hand on the wall. Not sure where you are? Stay put."),
    dict(id="move", vo=[("Step. Feel. Step.", .95, -.5), ("He counts every step. Ten. Twenty. Thirty.", 1.05, -.5), ("Biscuit's tag jingles up ahead, so Mitts follows the sound.", 1.12, 0)]),
    dict(id="stop", vo=[("Then the jingling stops.", 1.0, -1), ("Biscuit whines.", .95, -1)], tail=0.5),
    dict(id="voice", vo=[("Don't move.", .85, -1, THEO), ("A voice. Right next to him.", 1.0, -1), ("You're standing on the edge.", .85, -1, THEO), ("Mitts freezes. The toe of his sneaker is hanging over nothing.", 1.05, -1)], lead=0.4, gap=0.35),
    dict(id="watching", vo=[("Somebody has been down here, in the dark, watching them.", .95, -1.5)], tail=2.0),
    dict(id="end", vo=[("Do they obey the voice, or move?", 1.15, 1), ("You decide! Comment obey, or move.", 1.15, .5)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=6, voted=None, vote=["OBEY", "MOVE"])
S, D = M.start, M.dur
recap_open(M, S["recap"])
for k in range(5): M.add(bp(noise(secs(.04)), 1500, 5000) * np.exp(-np.linspace(0, 8, secs(.04))), S["recap"] + M.cap("recap", "rolled")["start"] + .3 + k * .22, .4)
title_hit(M, S["title6"])
# free: scrape out, grab, the dying torch clicking
M.add(scrape(1.4), S["free"] + .3, .6)
for dt in (0, .2, .5, .7, 1.1, 1.3, 1.9): M.add(click(), S["free"] + M.cap("free", "Three")["start"] + dt, .5)
# out: the switch, dead air, then a slow swell of nothing
M.add(click(), S["out"] + .1, .8); M.add(click(), S["out"] + .5, .6); M.add(click(), S["out"] + .8, .5)
M.add(sting(2.5, 1.2), S["out"] + .3, .1)
# touch/move: breathing dog, hand sliding on rock, slow steps, jingles
n = secs(D["touch"]); x = np.arange(n) / SR
M.add(bp(noise(n), 400, 1800) * np.clip(np.sin(2 * np.pi * 1.6 * x), 0, None) ** 2, S["touch"], .12)
M.add(scrape(D["touch"] - 1.5) * .5, S["touch"] + 1.2, .3)
footsteps(M, S["move"] + .3, S["stop"] + .3, .95, .45)
j0 = S["move"] + M.cap("move", "jingles")["start"]
for k in range(7): M.add(jingle(), j0 + k * .55, .2)
# stop: whine
n = secs(1.0); x = np.arange(n) / SR
M.add(np.sin(2 * np.pi * np.cumsum(900 + 300 * np.sin(2 * np.pi * 1.2 * x)) / SR) * env(n, .1, .5), S["stop"] + M.cap("stop", "whines")["start"] + .2, .12)
heartbeat(M, S["stop"] + .5, S["watching"] + D["watching"], .5, .75)
# voice: the sting under "Don't move", pebbles dropping into a deep drop
M.add(sting(2.0, 1.5), S["voice"] + .3, .2); M.add(rumble(2, 2.5), S["voice"] + .3, 1.2)
c = M.cap("voice", "edge"); p0 = S["voice"] + c["end"] + .3
for k, dt in enumerate((0, .25, 1.6, 2.4)): M.add(bp(noise(secs(.03)), 1500, 5000) * np.exp(-np.linspace(0, 8, secs(.03))), p0 + dt, .4 * (.4 if dt > 1 else 1))
R = S["watching"] + M.caps["watching"][-1]["end"] + .2
M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
drips(M, S["free"], S["end"], 24)
ticks(M, S["free"], S["end"])
end_hit(M, S["end"])
M.finish()
