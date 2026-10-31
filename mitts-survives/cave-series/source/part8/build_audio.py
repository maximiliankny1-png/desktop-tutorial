"""Part 8: "The Deal" (second of the 31 Oct batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, Mitts met Theo.", 1.12, 0), ("He's been trapped for six weeks. And he says he knows the way out.", 1.05, -.5)], lead=0.3),
    dict(id="title8", vo=[], min=2.4),
    dict(id="deal", vo=[("I'll get you out. But I want half of your food.", .82, -.5, THEO), ("Half. Of almost nothing.", 1.0, -1)], gap=0.3, tail=0.4),
    dict(id="count", vo=[("Mitts counts it. Three cans. Two bars. One bag of jerky.", 1.1, 0), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1), ("He says yes.", 1.0, 0)]),
    dict(id="watch", vo=[("Biscuit doesn't like it. He won't stop watching Theo.", 1.08, -.5), ("And every time Theo moves, Biscuit growls.", 1.05, -1)]),
    dict(id="ration", vo=[("Theo eats his share in about a minute.", 1.08, 0), ("Mitts breaks his bar into tiny pieces. One now. One later.", 1.05, 0)],
         tip="Ration food early, before you're desperate. Small bites, spread out."),
    dict(id="walk", vo=[("They follow Theo deeper. The lantern swings. The shadows move.", 1.05, -.5)], tail=0.4),
    dict(id="whisper", vo=[("That night, Mitts wakes up to whispering.", .95, -1), ("Theo is sitting by the lantern, talking to someone.", 1.0, -1),
                            ("Not yet. They're not ready yet.", .85, -1.5, THEO), ("But there's nobody there.", .9, -1.5)], gap=0.3, tail=2.2),
    dict(id="end", vo=[("Who is Theo talking to? Part nine drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=8, voted=None, vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title8"])
n = secs(S["walk"] + D["walk"] - S["deal"]); x = np.arange(n) / SR
M.add(lp(noise(n), 300) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * x)), S["deal"], .05)  # lantern hiss
M.add(thump(48, 1.6, 3), S["deal"] + M.cap("deal", "Half.")["start"], .4)
c = M.cap("count", "Three cans")
for k in range(3): M.add(bp(noise(secs(.12)), 600, 3000) * np.exp(-np.linspace(0, 8, secs(.12))), S["count"] + c["start"] + .7 + k * .3, .35)
for k in range(2): M.add(bp(noise(secs(.2)), 1500, 6000) * np.exp(-np.linspace(0, 6, secs(.2))), S["count"] + c["start"] + 2.0 + k * .35, .25)
M.add(growl(1.2), S["watch"] + M.cap("watch", "growls")["start"], 1.1)
M.add(growl(.8), S["watch"] + M.cap("watch", "watching")["start"] + .2, .7)
for k in range(5): M.add(bp(noise(secs(.15)), 300, 1500) * np.exp(-np.linspace(0, 7, secs(.15))), S["ration"] + .4 + k * .4, .3)  # chewing
c = M.cap("ration", "breaks"); M.add(bp(noise(secs(.08)), 1500, 6000) * np.exp(-np.linspace(0, 9, secs(.08))), S["ration"] + c["start"] + .9, .5)
footsteps(M, S["walk"] + .1, S["walk"] + D["walk"], .5, .45)
n = secs(D["walk"]); x = np.arange(n) / SR
M.add(np.sin(2 * np.pi * 1400 * x) * np.clip(np.sin(2 * np.pi * .8 * x), 0, None) ** 30 * .3, S["walk"], .2)  # lantern creak
c = M.cap("whisper", "talking"); n = secs(4.5); x = np.arange(n) / SR
syl = np.clip(np.sin(2 * np.pi * 4.3 * x + 2 * np.sin(2 * np.pi * .7 * x)), 0, 1) ** 2
M.add(bp(noise(n), 2500, 6000) * syl * env(n, .3, .6), S["whisper"] + .2, .08)
R = S["whisper"] + M.caps["whisper"][-1]["end"] + .2
M.add(sting(), R, .22); M.add(rumble(1.6, 3), R, 1.6)
drips(M, S["deal"], S["end"], 22); ticks(M, S["deal"], S["end"]); end_hit(M, S["end"])
M.finish()
