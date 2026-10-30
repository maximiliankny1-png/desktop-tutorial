"""Part 4: "Water" (LOOK path). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

SCENES = [
    dict(id="recap", vo=[("Last time, they hid from the stranger.", 1.12, 0), ("Then something scraped in the dark behind them.", 1.02, -1), ("You voted look.", 1.0, 1)], lead=0.3),
    dict(id="title4", vo=[], min=2.4),
    dict(id="look", vo=[("So Mitts turns around, and looks.", 1.05, 0), ("Two tiny eyes, staring back.", .95, -1), ("It's a rat. Just a cave rat.", 1.12, 1), ("Biscuit wants to chase it. Mitts doesn't let him.", 1.15, .5)], lead=0.3),
    dict(id="thirst", vo=[("But now there's a new problem.", 1.05, 0), ("Mitts hasn't had water in hours.", 1.08, -.5), ("His lips are cracking. His head is pounding.", 1.1, -.5)]),
    dict(id="pool", vo=[("Then the tunnel opens up, into a chamber.", 1.08, 0), ("In the middle, a pool. Perfectly still.", 1.0, -.5), ("And black. Like ink.", .92, -1.5)], tail=0.4),
    dict(id="choice", vo=[("The journal said, don't drink from it.", 1.08, 0), ("But he's so thirsty.", .95, -1), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1)]),
    dict(id="drip", vo=[("Then he hears it. Drip. Drip.", 1.0, 0), ("Water, dripping from the ceiling. Clean water.", 1.08, .5), ("He catches it in his hands, one drop at a time.", 1.1, 0)],
         tip="Dripping or moving water beats still water. Never drink from a still, dark pool."),
    dict(id="lapping", vo=[("It takes forever. But it's safe.", 1.05, 0), ("And then he hears another sound.", 1.0, -1), ("Lapping.", .9, -1.5), ("Biscuit is drinking from the black pool.", .95, -1.5)], tail=2.2),
    dict(id="end", vo=[("Is Biscuit going to be okay?", 1.1, .5), ("Part five drops later today. Follow, so you don't miss it.", 1.15, 0)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=4, voted="LOOK", vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"])
M.add(scrape(1.4), S["recap"] + M.cap("recap", "scraped")["start"] + .3, .7)
voted_pop(M, S["recap"] + M.cap("recap", "You voted")["start"])
title_hit(M, S["title4"])
# look: the turn, two eyes, squeaks and scurrying, Biscuit's bark held back
M.add(whoosh(.4), S["look"] + .5, .2)
c = M.cap("look", "Two tiny"); M.add(sting(1.2, 3), S["look"] + c["start"], .12)
c = M.cap("look", "rat."); 
for k in range(3): M.add(squeak(), S["look"] + c["start"] + .1 + k * .35, .08)
k = S["look"] + c["start"] + .2
while k < S["look"] + c["start"] + 2.2: M.add(step(), k, .15); k += .09
c = M.cap("look", "chase"); M.add(growl(.8), S["look"] + c["start"] + .4, .6)
# thirst: footsteps, heavy breathing, a pounding pulse
footsteps(M, S["thirst"] + .1, S["pool"] + 1.2, .5, .45)
heartbeat(M, S["thirst"] + M.cap("thirst", "pounding")["start"] - .3, S["pool"], .4, .8)
# pool: the chamber opens (a wide low swell), dead still
M.add(swell(2.0, 150), S["pool"] - .5, .8)
M.add(thump(45, 2.5, 2.5), S["pool"] + M.cap("pool", "Like ink")["start"], .5)
M.add(sting(1.8, 1.8), S["pool"] + M.cap("pool", "Like ink")["start"], .12)
# drip: clear, regular drops
for k in range(14): M.add(drip(1700), S["drip"] + .3 + k * .75, .22)
# lapping: soft lapping that grows, the sting
c = M.cap("lapping", "Lapping"); M.add(lap(D["lapping"] - c["start"] + .3), S["lapping"] + c["start"] - .8, .5)
R = S["lapping"] + M.caps["lapping"][-1]["end"] + .2
M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
drips(M, S["look"], S["end"], 26)
ticks(M, S["look"], S["end"])
end_hit(M, S["end"])
M.finish()
