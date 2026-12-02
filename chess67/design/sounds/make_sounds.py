"""Cut Chess 67 move sounds from CC0 Freesound recordings (real wood, no synthesis).

Sources (both CC0 1.0):
  629181 "Chess_foley" by Amatsuuu  - chess pieces hitting a wooden table and board
  555190 "Board Game Pieces" by taure - wooden pieces rattling in their box
"""
import subprocess, sys, os
import numpy as np
from analyse import decode, SR, FF

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
A = decode("hq_629181.mp3")
B = decode("hq_555190.mp3")


def onset_near(x, t, look=0.04):
    """exact onset: first sample within `look` s before the peak where |x| exceeds 8% of the local peak."""
    i0 = int((t - look) * SR)
    seg = np.abs(x[i0:i0 + int(look * 2 * SR)])
    pk = seg.max()
    return i0 + int(np.argmax(seg > pk * 0.08))


def clip(x, t, dur, pre=0.004):
    o = onset_near(x, t)
    return x[o - int(pre * SR):o + int(dur * SR)].copy()


def fade(y, fin=0.002, fout=0.06):
    n = len(y)
    a = int(fin * SR)
    b = min(n, int(fout * SR))
    y[:a] *= np.linspace(0, 1, a)
    y[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


def mix(*parts):
    """parts: (signal, offset_seconds, gain_db)"""
    n = max(int(o * SR) + len(s) for s, o, g in parts)
    y = np.zeros(n, dtype=np.float32)
    for s, o, g in parts:
        i = int(o * SR)
        y[i:i + len(s)] += s * 10 ** (g / 20)
    return y


def write(name, y, peak_db):
    y = y / (np.abs(y).max() + 1e-9) * 10 ** (peak_db / 20)
    raw = y.astype(np.float32).tobytes()
    # tone: cut rumble, tame the boomy low end, add a little presence so it reads on phone speakers
    af = "highpass=f=95:p=2,equalizer=f=170:t=q:w=1.1:g=-5,equalizer=f=2400:t=q:w=1.2:g=3.5,alimiter=limit=0.95:attack=1:release=30"
    subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af,
                    "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "96k", os.path.join(OUT, name + ".mp3")], input=raw, check=True)
    print(name, round(len(y) / SR, 3), "s")


# move: three single placements so repeated moves don't sound identical
write("move1", fade(clip(A, 9.027, 0.26)), -4)
write("move2", fade(clip(A, 17.131, 0.26)), -4)
write("move3", fade(clip(A, 23.564, 0.21, ), fout=0.05), -4)
# capture: the sharp piece-on-piece click, then a firm placement
write("capture", fade(mix((fade(clip(A, 13.875, 0.05), fout=0.03), 0, -5), (fade(clip(A, 22.584, 0.28)), 0.032, 0))), -2.5)
# castle: two placements recorded in quick succession (king, then rook)
write("castle", fade(clip(A, 24.604, 0.52), fout=0.08), -3.5)
# check: a firm, brighter placement with a light second tap
write("check", fade(mix((fade(clip(A, 19.534, 0.3)), 0, 0), (fade(clip(A, 23.8, 0.18)), 0.12, -9))), -2.5)
# game start: a soft pair of placements
write("start", fade(clip(A, 25.488, 0.5), fout=0.1), -8)
# game end: pieces swept back into their wooden box
write("end", fade(clip(B, 6.02, 0.85, pre=0.03), fin=0.03, fout=0.3), -5)
