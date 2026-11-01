"""Part 12: "Flood" (third of the 1 Nov batch, ends on the real vote SAVE / LEAVE). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, they chased the bats toward the sky.", 1.12, 0), ("Then the breeze stopped. And something started breathing.", 1.0, -1)], lead=0.3),
    dict(id="title12", vo=[], min=2.4),
    dict(id="rumble", vo=[("It isn't breathing.", .95, -1), ("It's water. Rumbling through the rock.", 1.0, -1), ("Up above, it's raining hard. And all of that rain is coming down here.", 1.08, -.5)]),
    dict(id="rise", vo=[("Water bursts from every crack.", 1.1, 0), ("Around his ankles. Then his knees.", 1.12, .5), ("Cold, and fast, and rising.", 1.0, -.5), ("Biscuit is paddling.", 1.1, .5)]),
    dict(id="think", vo=[("Okay. Okay okay okay. Think, Mitts.", 1.22, 1), ("Go up. Always go up.", 1.05, 0)],
         tip="Flash flood underground? Climb to the highest point and wait it out."),
    dict(id="climb", vo=[("He shoves Biscuit onto a ledge, then hauls himself up after him.", 1.12, 0), ("His mittens slip. He grabs again.", 1.1, .5), ("The water keeps coming.", 1.0, -1), ("It reaches the edge of the ledge, and stops. Just below their feet.", 1.0, -.5)]),
    dict(id="help", vo=[("Then, from the dark water below, someone screams.", .95, -1), ("Help me! Please!", .9, 0, THEO), ("It's Theo.", .9, -1.5), ("Clinging to a rock, his lantern gone dark.", 1.0, -1)], gap=0.3, tail=2.0),
    dict(id="end", vo=[("He stole everything. Do they save him, or leave him?", 1.15, .5), ("You decide! Comment save, or leave.", 1.15, .5)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=12, voted=None, vote=["SAVE", "LEAVE"])
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title12"])
t0 = S["rumble"]; n = secs(S["end"] - t0); x = np.arange(n) / SR
grow = np.clip((x - 1) / 8, 0, 1) * np.clip((S["climb"] + D["climb"] * .7 - t0 - x) / 2 + 1, .5, 1)
M.add(bp(noise(n), 150, 2500) * grow, t0, .05)  # flood roar, kept low under the voice
M.add(rumble(3, 1.5, 90), S["rumble"] + .3, 1.2)
n = secs(D["rumble"]); x = np.arange(n) / SR
M.add(bp(noise(n), 3000, 8000) * env(n, 1, 1), S["rumble"] + M.cap("rumble", "raining")["start"], .05)  # rain far above
for k in range(5): M.add(bp(noise(secs(.5)), 300, 3000) * np.exp(-np.linspace(0, 4, secs(.5))), S["rise"] + .2 + k * .7, .4)  # bursts
c = M.cap("rise", "paddling"); M.add(lap(1.6), S["rise"] + c["start"], .35)
heartbeat(M, S["think"] + 2.6, S["climb"] + D["climb"], .25, .65)
M.add(scrape(.8), S["climb"] + .6, .5); M.add(scrape(1.0), S["climb"] + 1.8, .5)
c = M.cap("help", "screams"); M.add(sting(1.8, 2), S["help"] + c["start"] + .3, .18)
R = S["help"] + M.caps["help"][-1]["end"] + .2
M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
ticks(M, S["rumble"], S["end"]); end_hit(M, S["end"])
M.finish()
