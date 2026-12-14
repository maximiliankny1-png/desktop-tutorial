"""v1.10.0: three soft sets close to 4_soft_felt, cut from the same CC0 recording of felt-bottomed pieces
(Freesound 765866 "Chess Pieces" by MattyCauldron), each with other hits and its own tone.
Download the -hq.mp3 preview to fs/765866.mp3, then:  python design/sounds/options/make_v110.py fs/765866.mp3
"""
import os, sys
import numpy as np
from make_v14 import SR, TARGET, decode, clip, mix, eq, level, enc

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "sounds")


def deeper(y, rate=0.74):
    """slower playback: lower pitch and a longer body, like a heavier piece"""
    return np.interp(np.arange(0, len(y) - 1, rate), np.arange(len(y)), y).astype(np.float32)


# set: (filter, rate, [move hits], (capture click, capture place), check, (castle 1, castle 2), length)
SETS = {
    "14_felt_board": ("highpass=f=130,afftdn=nf=-45,equalizer=f=900:t=q:w=1:g=3,treble=g=4:f=3000",
                      1.0, [9.395, 10.735, 11.83], (8.535, 6.35), 6.35, (9.395, 11.83), 0.22),
    "15_felt_cloth": ("highpass=f=90,afftdn=nf=-45,lowpass=f=1300,lowpass=f=2200",
                      1.0, [8.535, 13.23, 3.325], (10.735, 13.23), 8.535, (13.23, 3.325), 0.22),
    "16_felt_heavy": ("highpass=f=60,afftdn=nf=-45,bass=g=6:f=220,lowpass=f=2800",
                      0.74, [2.245, 6.35, 3.325], (11.83, 2.245), 2.245, (6.35, 2.245), 0.22),
}

x = decode(sys.argv[1])
for name, (af, rate, mv, cap, chk, cas, L) in SETS.items():
    hit = lambda t, d=L: deeper(clip(x, t, d), rate) if rate != 1 else clip(x, t, d)
    S = {f"move{i + 1}": hit(t) for i, t in enumerate(mv)}
    S["capture"] = mix((hit(cap[0], 0.05), 0, -4), (hit(cap[1]), 0.03, 0))
    S["check"] = hit(chk)
    S["castle"] = mix((hit(cas[0], 0.12), 0, 0), (hit(cas[1]), 0.12, -1))
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    for k, y in S.items():
        enc(level(eq(y, af), TARGET[k]), os.path.join(OUT, name, k + ".mp3"))
    print(name, "ok")
