"""Part 7: "Theo" (OBEY path; first of the 31 Oct batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, the flashlight died.", 1.12, 0), ("And a voice in the dark said: don't move.", 1.02, -1), ("You voted obey.", 1.0, 1)], lead=0.3),
    dict(id="title7", vo=[], min=2.4),
    dict(id="freeze", vo=[("So Mitts doesn't move. Not an inch.", 1.05, -.5), ("Biscuit presses against his leg, shaking.", 1.08, 0)], tail=0.5),
    dict(id="match", vo=[("A match scrapes. A lantern flickers on.", 1.0, 0), ("And Mitts sees it.", .95, -1), ("Half a step in front of him, the floor just ends.", 1.05, -1)], lead=0.5, tail=0.6),
    dict(id="theo", vo=[("Holding the lantern is a man. Thin. Pale.", 1.05, -.5), ("He looks like he hasn't slept in weeks.", 1.05, -.5), ("Step back. Slowly.", .85, -1, THEO)], gap=0.3),
    dict(id="talk", vo=[("His name is Theo.", 1.0, 0), ("Six weeks. I've been down here six weeks.", .9, -1, THEO), ("He came looking for supplies, and the cave took him too.", 1.1, 0)], gap=0.25),
    dict(id="way", vo=[("I know a way out.", .9, -1, THEO), ("Mitts wants to scream with relief. Instead, he sits. He breathes. He shares his water.", 1.08, 0)],
         tip="Lost with others? Rest, ration and stay together. Panic burns energy.", gap=0.25),
    dict(id="stare", vo=[("But while Mitts drinks, Theo isn't looking at him.", 1.0, -1), ("He's staring at Mitts's backpack.", .95, -1.5), ("A little too long.", .9, -1.5)], tail=2.2),
    dict(id="end", vo=[("Can they trust Theo? Part eight drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]

def match_strike(): n = secs(1.2); return bp(noise(n), 2000, 7000) * np.exp(-np.linspace(0, 6, n)) * .6 + bp(noise(n), 300, 2500) * env(n, .05, .9) * .3

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=7, voted="OBEY", vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); voted_pop(M, S["recap"] + M.cap("recap", "You voted")["start"])
title_hit(M, S["title7"])
heartbeat(M, S["freeze"], S["match"] + 1.5, .5, .75)
n = secs(1.5); x = np.arange(n) / SR
M.add(bp(noise(n), 400, 1800) * np.clip(np.sin(2 * np.pi * 2.2 * x), 0, None) ** 2, S["freeze"] + M.cap("freeze", "Biscuit")["start"], .15)
M.add(match_strike(), S["match"] + .2, .8)
M.add(rumble(1.0, 2, 400), S["match"] + M.cap("match", "lantern")["start"] + .3, .4)
c = M.cap("match", "floor"); M.add(sting(2.0, 1.5), S["match"] + c["start"], .2); M.add(thump(45, 2, 3), S["match"] + c["start"], .5)
for dt in (.4, .7, 2.1): M.add(bp(noise(secs(.03)), 1500, 5000) * np.exp(-np.linspace(0, 8, secs(.03))), S["match"] + c["end"] + dt, .25)
for k in range(3): M.add(step(), S["theo"] + M.cap("theo", "Slowly")["end"] + .2 + k * .55, .45)
n = secs(D["talk"] + D["way"]); x = np.arange(n) / SR
M.add(lp(noise(n), 300) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * x)), S["talk"], .05)  # lantern hiss
c = M.cap("way", "shares"); M.add(lap(1.2) * .6, S["way"] + c["end"], .3)
R = S["stare"] + M.caps["stare"][-1]["end"] + .2
M.add(swell(3.0, 180), S["stare"], .7); M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
drips(M, S["freeze"], S["end"], 22); ticks(M, S["freeze"], S["end"]); end_hit(M, S["end"])
M.finish()
