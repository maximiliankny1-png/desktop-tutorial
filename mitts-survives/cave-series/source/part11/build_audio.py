"""Part 11: "The Bats" (second of the 1 Nov batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

SCENES = [
    dict(id="recap", vo=[("Last time, Theo vanished with the lantern and all the food.", 1.12, 0), ("Then Biscuit found something.", 1.0, -1)], lead=0.3),
    dict(id="title11", vo=[], min=2.4),
    dict(id="page", vo=[("It's a scrap of paper. A page, torn from the journal.", 1.05, 0), ("The end of that last line.", 1.0, -.5), ("Don't follow the voice.", .88, -1.5), ("Theo's voice.", .9, -1.5)], tail=0.6),
    dict(id="breeze", vo=[("Mitts shoves it in his pocket. And then he feels it, on his wet face.", 1.08, 0), ("A breeze.", .95, .5), ("Air coming in means there's a way out.", 1.05, .5)],
         tip="Lost underground? Feel for moving air. It points toward an opening."),
    dict(id="finger", vo=[("He licks a mitten and holds it up. One side goes cold. That way.", 1.1, 0), ("Biscuit sniffs the air too, tail up.", 1.05, .5)], tail=0.3),
    dict(id="bats", vo=[("Then, a sound like rain.", .95, -.5), ("Bats! Thousands of them, pouring past.", 1.15, 1), ("Mitts ducks. Biscuit barks.", 1.12, .5)]),
    dict(id="sky", vo=[("Bats leave the cave at night to hunt.", 1.05, 0), ("Wherever they're going, there's sky.", 1.0, .5), ("They run after them.", 1.1, .5)]),
    dict(id="still", vo=[("Then the bats are gone. And the breeze just stops.", .95, -1), ("Biscuit's fur stands up.", 1.0, -1), ("And in the silence, something is breathing.", .9, -1.5)], tail=2.2),
    dict(id="end", vo=[("What's breathing in the dark? Part twelve drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]

def flutter(d):
    n = secs(d); x = np.arange(n) / SR
    return bp(noise(n), 800, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * x + 3 * np.sin(2 * np.pi * 1.3 * x)))) * env(n, .4, .8)

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=11, voted=None, vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title11"])
M.add(bp(noise(secs(.4)), 800, 5000) * np.exp(-np.linspace(0, 6, secs(.4))), S["page"] + .3, .4)  # paper
c = M.cap("page", "voice"); M.add(sting(2.0, 1.5), S["page"] + c["start"], .2); M.add(thump(45, 2, 3), S["page"] + c["start"], .5)
n = secs(D["breeze"] + D["finger"]); x = np.arange(n) / SR
M.add(bp(noise(n), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * .25 * x)) * env(n, 1.5, 1), S["breeze"] + 2.0, .12)  # wind
footsteps(M, S["sky"] + M.cap("sky", "run")["start"], S["still"] + .6, .3, .5)
M.add(flutter(D["bats"] + 2.5), S["bats"] + .1, .35)
c = M.cap("bats", "barks")
for k in range(2): M.add(bp(noise(secs(.15)), 400, 2000) * np.exp(-np.linspace(0, 5, secs(.15))), S["bats"] + c["start"] + .9 + k * .3, .6)
for k in range(12): M.add(squeak(.12), S["bats"] + 1 + rng.uniform(0, D["bats"]), .05)
c = M.cap("still", "breathing"); n = secs(D["still"] - c["start"] + .5); x = np.arange(n) / SR
M.add(lp(noise(n), 300) * np.clip(np.sin(2 * np.pi * .35 * x), 0, None) ** 2, S["still"] + c["start"], .6)  # breathing
R = S["still"] + M.caps["still"][-1]["end"] + .2
M.add(sting(), R, .2); M.add(rumble(1.6, 3), R, 1.4)
drips(M, S["page"], S["end"], 20); ticks(M, S["page"], S["end"]); end_hit(M, S["end"])
M.finish()
