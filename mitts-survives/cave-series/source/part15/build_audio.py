"""Part 15: "Daylight" (series finale, no vote). Narration + sound -> timeline.json, audio.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from audio_common import *

THEO = "bm_lewis"
SCENES = [
    dict(id="recap", vo=[("Last time, halfway up the chimney, a handhold broke.", 1.12, 0)], lead=0.3),
    dict(id="title15", vo=[], min=2.4),
    dict(id="catch", vo=[("A hand catches his wrist.", 1.0, 0), ("Not today.", .85, -1, THEO), ("Theo pulls. Mitts climbs. Biscuit whimpers.", 1.1, .5)], gap=0.3),
    dict(id="out", vo=[("Mitts claws over the edge, and falls onto wet grass.", 1.05, 0), ("Daylight.", .9, 1), ("He just lies there, laughing, with rain on his face.", 1.05, .5)], tail=0.6),
    dict(id="sky", vo=[("Grey sky. Cold rain. The most beautiful thing he's ever seen.", 1.0, .5), ("Biscuit wriggles out of the hoodie and runs circles in the rain.", 1.1, 1)],
         tip="Made it out? Get warm and dry first. Then water. Then food."),
    dict(id="free", vo=[("Sixteen hours underground.", .95, 0), ("Mitts and Biscuit survived.", .95, 1)], tail=0.4),
    dict(id="thanks", vo=[("Theo sits down beside him in the grass, shaking.", 1.0, -.5), ("Thank you. For not leaving me.", .85, -.5, THEO), ("Then Theo looks down the hill, at the overgrown city.", 1.0, -.5),
                          ("You don't know what's down there now, do you?", .85, -1, THEO)], gap=0.3),
    dict(id="city", vo=[("Mitts looks at the city.", .95, -.5), ("Something is moving in the streets.", .9, -1.5), ("Lots of somethings.", .85, -1.5)], tail=2.0),
    dict(id="end", vo=[("Mitts survived the cave. But can he survive what's next?", 1.08, .5), ("Follow, so you don't miss the next story.", 1.1, 0)], lead=0.3),
]
M = Mix(os.path.dirname(os.path.abspath(__file__)), SCENES, part=15, voted=None, vote=None)
S, D = M.start, M.dur
recap_open(M, S["recap"]); title_hit(M, S["title15"])
M.add(thump(55, .6, 8), S["catch"] + .2, .6)
k = S["catch"] + M.cap("catch", "Theo pulls")["start"]
for i in range(4): M.add(scrape(.4), k + i * .6, .35)
t0 = S["out"]; n = secs(S["end"] - t0); x = np.arange(n) / SR
M.add(bp(noise(n), 2500, 8000) * env(n, 1.5, 2), t0, .06)  # rain
n = secs(3); M.add(sum(np.sin(2 * np.pi * f * np.arange(n) / SR) for f in (262, 330, 392)) / 3 * env(n, 1, 1.5), S["out"] + M.cap("out", "Daylight")["start"], .06)
c = M.cap("sky", "Biscuit"); M.add(jingle(), S["sky"] + c["start"] + .5, .25); M.add(jingle(), S["sky"] + c["start"] + 1.2, .25)
n = secs(D["free"] + 1); M.add(sum(np.sin(2 * np.pi * f * np.arange(n) / SR) for f in (196, 247, 294)) / 3 * env(n, .8, 1.2), S["free"], .07)
c = M.cap("thanks", "know what"); M.add(swell(3, 150), S["thanks"] + c["start"] - .5, .6)
R = S["city"] + M.caps["city"][-1]["end"] + .2
M.add(sting(), R - 1.2, .2); M.add(rumble(1.6, 3), R - 1.2, 1.2)
end_hit(M, S["end"])
M.finish()
