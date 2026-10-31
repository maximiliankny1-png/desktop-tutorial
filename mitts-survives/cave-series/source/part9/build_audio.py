"""Part 9: "The River" (third of the 31 Oct batch, ends on the real vote FIGHT / FLOAT). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, Theo made a deal. Half their food.", 1.12, 0), ("Then he whispered to someone who wasn't there.", 1.0, -1)], lead=0.3),
    dict(id="title9", vo=[], min=2.4),
    dict(id="hear", vo=[("In the morning, they hear it before they see it.", 1.05, 0), ("Rushing water.", .95, -1), ("For the first time, Theo smiles.", 1.0, -.5)]),
    dict(id="river", vo=[("An underground river. Black, fast, and freezing.", 1.0, -1), ("We have to cross. The way out is on the other side.", .9, -1, THEO)], gap=0.3),
    dict(id="stones", vo=[("There's a line of rocks across the water. Slick and wet.", 1.05, 0), ("Theo goes first. Then Biscuit, leaping rock to rock.", 1.1, .5)]),
    dict(id="cross", vo=[("Then Mitts. One rock. Two. Three.", 1.0, 0), ("The water roars right under his feet.", 1.05, -.5), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1)]),
    dict(id="slip", vo=[("And his sneaker slips.", 1.0, -1), ("Mitts goes into the river.", .95, -1.5)],
         tip="Fell into cold water? Get out, get dry, keep moving. Cold kills fast.", tail=0.6),
    dict(id="under", vo=[("The cold hits like a punch. The current drags him under.", 1.08, -.5), ("He kicks. He claws for the surface. Nothing.", 1.1, -.5), ("The last thing he sees is Theo's lantern, getting smaller.", .95, -1.5)], tail=2.0),
    dict(id="end", vo=[("Does Mitts fight the current, or float with it?", 1.15, 1), ("You decide! Comment fight, or float.", 1.15, .5)], lead=0.3),
]

def splash():
    n = secs(1.4); return bp(noise(n), 300, 5000) * np.exp(-np.linspace(0, 5, n)) + lp(noise(n), 200) * np.exp(-np.linspace(0, 4, n))

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=9, voted=None, vote=["FIGHT", "FLOAT"])
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title9"])
# the river: a rushing bed that swells from "hear" on, loudest at the crossing, muffled underwater
t0 = S["hear"]; t1 = S["end"]; n = secs(t1 - t0); x = np.arange(n) / SR
rush = bp(noise(n), 200, 3500) * (0.8 + 0.2 * np.sin(2 * np.pi * .3 * x))
ramp = np.clip(x / 4, 0, 1) * (0.5 + 0.5 * np.clip((x - (S["river"] - t0)) / 1.5, 0, 1))
uw = S["under"] - t0; ramp[int(uw * SR):] *= .0
M.add(rush * ramp, t0, .09)
n = secs(D["under"] + .5); x = np.arange(n) / SR
M.add(lp(noise(n), 350) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.5 * x)), S["under"], .45)  # underwater roar
for k in range(14): M.add(np.sin(2 * np.pi * (600 + 900 * rng.random()) * np.arange(secs(.08)) / SR) * np.exp(-np.linspace(0, 6, secs(.08))), S["under"] + rng.uniform(0, D["under"]), .1)
footsteps(M, S["hear"] + .1, S["river"], .45, .45)
c = M.cap("stones", "Biscuit");
for k in range(3): M.add(step(), S["stones"] + c["start"] + .5 + k * .5, .5)
c = M.cap("cross", "One rock")
for k in range(3): M.add(step(), S["cross"] + c["start"] + .9 + k * .55, .6)
heartbeat(M, S["cross"] + M.cap("cross", "Okay.")["start"], S["slip"] + 1, .5, .6)
M.add(scrape(.4), S["slip"] + .4, .7); M.add(splash(), S["slip"] + M.cap("slip", "goes into")["start"] + .4, 1.0)
M.add(sting(1.4, 2.5), S["slip"] + M.cap("slip", "goes into")["start"] + .4, .18)
R = S["under"] + M.caps["under"][-1]["end"] + .2
M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
ticks(M, S["hear"], S["end"]); end_hit(M, S["end"])
M.finish()
