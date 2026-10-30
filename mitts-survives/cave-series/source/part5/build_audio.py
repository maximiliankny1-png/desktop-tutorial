"""Part 5: "The Squeeze" (no vote before it; released the same day as Part 4). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

SCENES = [
    dict(id="recap", vo=[("Last time, Mitts found clean water.", 1.12, 0), ("But Biscuit drank from the black pool.", 1.0, -1)], lead=0.3),
    dict(id="title5", vo=[], min=2.4),
    dict(id="check", vo=[("Mitts checks him. Nose. Eyes. Gums.", 1.12, 0), ("He seems fine. Wagging, even.", 1.05, .5), ("But Mitts is going to keep a very close eye on him.", 1.12, 0)]),
    dict(id="wall", vo=[("They move on. Seven percent battery.", 1.08, -.5), ("Then the tunnel just ends. Solid rock.", 1.05, -1), ("Except for one gap near the floor. Barely wider than his shoulders.", 1.12, 0)]),
    dict(id="air", vo=[("And air is moving through it.", 1.05, .5), ("Air means an opening. It leads somewhere.", 1.1, .5)]),
    dict(id="through", vo=[("Biscuit goes first. No problem.", 1.15, .5), ("Then it's Mitts's turn.", 1.0, -.5)], tail=0.4),
    dict(id="stuck", vo=[("Halfway in, he stops.", 1.0, -1), ("He's stuck.", .92, -1.5), ("Rock on his back. Rock on his chest. He can't move.", 1.15, 0), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1)]),
    dict(id="breathe", vo=[("He breathes out, all the way.", 1.0, -.5), ("Arms forward. Toes pushing. Inch by inch.", 1.05, 0)],
         tip="Stuck in a squeeze? Breathe out, arms forward, and never force it."),
    dict(id="roll", vo=[("Then the flashlight slips out of his mitten.", 1.1, 0), ("It rolls down the slope, out of reach.", 1.05, -.5), ("Six percent.", .95, -1), ("And it starts to flicker.", .92, -1.5)], tail=2.2),
    dict(id="end", vo=[("Part six drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=5, voted=None, vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"])
M.add(lap(2.0), S["recap"] + M.cap("recap", "black pool")["start"], .4)
title_hit(M, S["title5"])
c = M.cap("check", "Wagging"); M.add(lap(.1) * 0, 0)
footsteps(M, S["wall"] + .1, S["wall"] + M.cap("wall", "ends")["start"] + .4, .45, .45)
M.add(thump(45, 2.0, 3), S["wall"] + M.cap("wall", "Solid")["start"], .5)
# air: a thin whistle of moving air
n = secs(D["air"] + 1.5); x = np.arange(n) / SR
M.add(bp(noise(n), 900, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * .4 * x)) * env(n, .6, .8), S["air"] - .3, .12)
# through: Biscuit scrabbles in; Mitts scrapes his way in
M.add(scrape(1.0), S["through"] + .4, .4)
M.add(scrape(1.6), S["through"] + M.cap("through", "turn")["start"] + .4, .6)
# stuck: grinding rock, heartbeat, tight breathing
M.add(scrape(.8), S["stuck"] + .2, .7)
M.add(sting(1.4, 2.5), S["stuck"] + M.cap("stuck", "stuck")["start"], .15)
heartbeat(M, S["stuck"] + .5, S["roll"], .5, .7)
# breathe: a long exhale, then scrape-scrape progress
n = secs(2.2); M.add(bp(noise(n), 300, 2000) * env(n, .2, 1.2), S["breathe"] + .2, .25)
for k in range(4): M.add(scrape(.5), S["breathe"] + M.cap("breathe", "Arms")["start"] + k * .7, .35)
# roll: clatter of the torch rolling away, flicker clicks, sting
r0 = S["roll"] + M.cap("roll", "slips")["start"] + .9
for k in range(9): M.add(click() * 0 + bp(noise(secs(.04)), 1500, 5000) * np.exp(-np.linspace(0, 8, secs(.04))), r0 + k * (.18 + .03 * k), .5 * (1 - k / 12))
R = S["roll"] + M.caps["roll"][-1]["end"] + .2
M.add(sting(), R - .6, .2); M.add(rumble(1.6, 3), R - .6, 1.4)
for dt in (0, .14, .3, .42, .7, .8, 1.2):
    M.add(click(), R + dt, .6)
drips(M, S["check"], S["end"], 22)
ticks(M, S["check"], S["end"])
end_hit(M, S["end"])
M.finish()
