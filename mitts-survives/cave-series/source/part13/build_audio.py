"""Part 13: "Theo Again" (SAVE path; first of the 2 Nov batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, the cave flooded.", 1.12, 0), ("And Theo, the man who stole everything, screamed for help.", 1.05, -1), ("You voted save.", 1.0, 1)], lead=0.3),
    dict(id="title13", vo=[], min=2.4),
    dict(id="reach", vo=[("Mitts doesn't think. He just moves.", 1.05, 0), ("He lies flat on the ledge and reaches down into the water.", 1.08, 0), ("Biscuit growls. But he doesn't let go of Mitts's hoodie.", 1.05, -.5)]),
    dict(id="pull", vo=[("Theo grabs his mitten. Mitts pulls. The current pulls back harder.", 1.1, 0), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1), ("He jams his sneakers against a rock, and heaves.", 1.1, .5)],
         tip="Saving someone? Brace yourself first, so they can't pull you in."),
    dict(id="saved", vo=[("Theo flops onto the ledge, coughing up black water.", 1.05, -.5), ("For a long time, nobody says anything.", .95, -1)], tail=0.4),
    dict(id="sorry", vo=[("I took your food. I'm sorry.", .85, -1, THEO), ("He pulls the soggy bag out of his coat, and hands it back. Most of it.", 1.08, 0)], gap=0.3),
    dict(id="crack", vo=[("When the water drops, Theo points straight up.", 1.0, 0), ("A crack in the ceiling.", .95, -.5), ("And in it, the faintest grey light.", .9, -1), ("Biscuit's tail starts to wag.", 1.05, .5)], tail=2.0),
    dict(id="end", vo=[("Is that the way out? Part fourteen drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]
M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=13, voted="SAVE", vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); voted_pop(M, S["recap"] + M.cap("recap", "You voted")["start"]); title_hit(M, S["title13"])
t0 = S["reach"]; n = secs(S["saved"] + 1 - t0); x = np.arange(n) / SR
M.add(bp(noise(n), 150, 2500) * env(n, .5, 1.5), t0, .05)  # water, low
c = M.cap("reach", "growls"); M.add(growl(1.2), S["reach"] + c["start"] + .3, .9)
M.add(scrape(.8), S["pull"] + M.cap("pull", "heaves")["start"] + .5, .5)
heartbeat(M, S["pull"] + M.cap("pull", "Okay.")["end"], S["saved"], .3, .6)
M.add(bp(noise(secs(1.2)), 300, 4000) * np.exp(-np.linspace(0, 5, secs(1.2))), S["saved"] + .2, .45)
for k in range(3): M.add(bp(noise(secs(.25)), 200, 1200) * np.exp(-np.linspace(0, 6, secs(.25))), S["saved"] + 1.2 + k * .5, .4)
c = M.cap("crack", "grey light"); M.add(sting(2.2, 1.2) * .7, S["crack"] + c["start"], .18)
n = secs(4); x = np.arange(n) / SR; M.add(np.sin(2 * np.pi * 440 * x) * np.sin(2 * np.pi * 554 * x) * env(n, 1.5, 1.5), S["crack"] + c["start"], .03)
drips(M, S["reach"], S["end"], 22); ticks(M, S["reach"], S["end"]); end_hit(M, S["end"])
M.finish()
