"""Part 10: "Betrayal" (FLOAT path; first of the 1 Nov batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

SCENES = [
    dict(id="recap", vo=[("Last time, Mitts fell into the underground river.", 1.12, 0), ("And the current dragged him under.", 1.02, -1), ("You voted float.", 1.0, 1)], lead=0.3),
    dict(id="title10", vo=[], min=2.4),
    dict(id="float", vo=[("So Mitts stops fighting.", 1.0, -.5), ("He rolls onto his back, feet first, and lets the river carry him.", 1.08, 0)], tail=0.4),
    dict(id="shore", vo=[("The river spits him out onto a gravel bank. He crawls out, coughing.", 1.1, 0), ("Faint green fungus glows on the walls. Barely enough to see.", 1.02, -.5), ("And Biscuit is there. Soaking wet, licking his face.", 1.08, .5)]),
    dict(id="cold", vo=[("But Mitts can't stop shaking. His lips are blue.", 1.05, -.5), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1), ("He wrings out his hoodie. He sits on his backpack, off the freezing rock. He pulls Biscuit close.", 1.12, 0)],
         tip="Freezing? Huddle up, share body heat, and get off the cold ground."),
    dict(id="gone", vo=[("When the shaking stops, he looks for Theo.", 1.0, -.5), ("The lantern is gone. Theo is gone.", .95, -1)], tail=0.4),
    dict(id="food", vo=[("Mitts opens his backpack.", 1.0, 0), ("The food is gone too. Every can. Every bar.", .98, -1), ("That's what Theo was staring at.", .92, -1.5)], tail=0.5),
    dict(id="sniff", vo=[("Alone again. No light. No food.", .95, -1), ("Then Biscuit's nose goes down to the gravel. He's found something.", 1.05, 0)], tail=2.0),
    dict(id="end", vo=[("What did Biscuit find? Part eleven drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]

M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=10, voted="FLOAT", vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); voted_pop(M, S["recap"] + M.cap("recap", "You voted")["start"]); title_hit(M, S["title10"])
n = secs(D["float"] + 1); x = np.arange(n) / SR
M.add(lp(noise(n), 400) * (0.7 + 0.3 * np.sin(2 * np.pi * .5 * x)) * env(n, .5, 1), S["float"], .35)  # muffled river
M.add(bp(noise(secs(1.2)), 300, 4000) * np.exp(-np.linspace(0, 5, secs(1.2))), S["shore"] + .2, .5)  # wash up
for k in range(3): M.add(bp(noise(secs(.25)), 200, 1200) * np.exp(-np.linspace(0, 6, secs(.25))), S["shore"] + 1.4 + k * .45, .5)  # coughs
c = M.cap("shore", "licking"); M.add(lap(1.4), S["shore"] + c["start"] + .3, .3)
n = secs(D["cold"]); x = np.arange(n) / SR
M.add(bp(noise(n), 2000, 5000) * (np.sin(2 * np.pi * 14 * x) > .3) * env(n, .5, 1), S["cold"], .04)  # teeth chatter
heartbeat(M, S["gone"], S["food"] + 2, .45, .8)
M.add(bp(noise(secs(.6)), 600, 3000) * env(secs(.6), .05, .4), S["food"] + .5, .4)  # zip
c = M.cap("food", "staring"); M.add(sting(2.0, 1.6), S["food"] + c["start"], .18); M.add(thump(45, 2, 3), S["food"] + c["start"], .5)
c = M.cap("sniff", "nose")
for k in range(6): M.add(bp(noise(secs(.08)), 1500, 4000) * np.exp(-np.linspace(0, 8, secs(.08))), S["sniff"] + c["start"] + .4 + k * .2, .25)
R = S["sniff"] + M.caps["sniff"][-1]["end"] + .2
M.add(sting(), R, .2); M.add(rumble(1.6, 3), R, 1.4)
drips(M, S["shore"], S["end"], 22); ticks(M, S["float"], S["end"]); end_hit(M, S["end"])
M.finish()
