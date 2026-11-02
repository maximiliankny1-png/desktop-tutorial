"""Part 14: "The Chimney" (second of the 2 Nov batch, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

SCENES = [
    dict(id="recap", vo=[("Last time, Mitts saved Theo.", 1.12, 0), ("And high above them, a crack of grey light.", 1.0, -1)], lead=0.3),
    dict(id="title14", vo=[], min=2.4),
    dict(id="shaft", vo=[("It's a chimney. A narrow shaft, straight up.", 1.05, 0), ("Fifty feet of wet rock.", .95, -1), ("Theo says he's done this before. Mitts doesn't believe him.", 1.08, 0)], tail=0.3),
    dict(id="zip", vo=[("Biscuit can't climb. So Mitts zips him inside his hoodie.", 1.08, .5), ("Just his head sticks out, under Mitts's chin.", 1.05, .5)]),
    dict(id="climb", vo=[("Theo goes first. Then Mitts.", 1.05, 0), ("Back against one wall. Feet against the other.", 1.0, 0), ("Hand. Foot. Hand. Foot.", .95, -.5), ("Don't look down. Don't look down.", 1.05, -.5)],
         tip="Climbing? Keep three points of contact on the rock. Always."),
    dict(id="higher", vo=[("Ten feet. Twenty. Thirty.", 1.0, 0), ("His legs are burning. Biscuit's heart is racing against his chest.", 1.08, -.5)]),
    dict(id="smell", vo=[("The grey light gets bigger.", 1.0, .5), ("He can smell rain. Real rain.", .95, .5), ("Okay. Okay okay okay. Almost there, Mitts.", 1.2, 1)]),
    dict(id="break", vo=[("Theo's legs disappear over the top.", 1.05, .5), ("He reaches for the next hold.", 1.0, 0), ("And it breaks.", .9, -1.5)], tail=2.4),
    dict(id="end", vo=[("The final part drops later today.", 1.12, .5), ("Follow, so you don't miss it.", 1.12, 0)], lead=0.3),
]
M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=14, voted=None, vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title14"])
M.add(swell(2.5, 160), S["shaft"], .6)
M.add(bp(noise(secs(.6)), 600, 3000) * env(secs(.6), .05, .4), S["zip"] + M.cap("zip", "zips")["start"] + .6, .4)  # zip
k = S["climb"] + M.cap("climb", "Hand.")["start"]
while k < S["break"] + 1.5: M.add(scrape(.6), k, .2); k += .9
heartbeat(M, S["higher"], S["break"] + 3, .3, .55)
n = secs(D["smell"] + D["break"]); M.add(bp(noise(n), 3000, 8000) * env(n, 2, .5), S["smell"], .04)  # rain above
c = M.cap("break", "breaks"); M.add(bp(noise(secs(.15)), 800, 5000) * np.exp(-np.linspace(0, 6, secs(.15))), S["break"] + c["start"], .9)
for dt in (.3, .5, .8, 1.3, 2.0): M.add(bp(noise(secs(.03)), 1500, 5000) * np.exp(-np.linspace(0, 8, secs(.03))), S["break"] + c["start"] + dt, .4)
M.add(sting(), S["break"] + c["start"] + .1, .22); M.add(rumble(1.6, 3), S["break"] + c["start"] + .1, 1.4)
drips(M, S["shaft"], S["end"], 16); ticks(M, S["shaft"], S["end"]); end_hit(M, S["end"])
M.finish()
