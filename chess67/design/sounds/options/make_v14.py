"""v1.4 move-sound sets (2 Dec 2026). Cuts single hits from CC0 Freesound previews and levels them to the
loudness of the v1.2.1 sets (RMS of the first 150 ms: moves -24.5 dB, capture -21.5, check -22, castle -22).

1. Download the previews into fs/<id>.mp3 (https://cdn.freesound.org/previews/...-hq.mp3, see README.md).
2. python make_v14.py   (needs numpy + imageio-ffmpeg, or ffmpeg on PATH)
3. Copy opts/<set>/ to public/sounds/<set>/.
"""
import os, shutil, subprocess
import numpy as np

try:
    import imageio_ffmpeg

    FF = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    FF = shutil.which("ffmpeg")
SR = 44100
TARGET = {"move1": -24.5, "move2": -24.5, "move3": -24.5, "capture": -21.5, "check": -22.0, "castle": -22.0}


def decode(p):
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def clip(x, t, dur, pre=0.004):
    """one hit starting at its onset near t, `dur` seconds long, short fade in, cosine fade out"""
    i0 = max(0, int((t - 0.03) * SR))
    seg = np.abs(x[i0 : i0 + int(0.08 * SR)])
    o = i0 + int(np.argmax(seg > seg.max() * 0.08))
    y = x[max(0, o - int(pre * SR)) : o + int(dur * SR)].copy()
    n = len(y)
    a = int(0.002 * SR)
    b = min(int(0.06 * SR), n // 2)
    y[:a] *= np.linspace(0, 1, a)
    y[n - b :] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y / (np.abs(y).max() + 1e-9)


def mix(*parts):
    n = max(int(o * SR) + len(s) for s, o, g in parts)
    y = np.zeros(n, np.float32)
    for s, o, g in parts:
        i = int(o * SR)
        y[i : i + len(s)] += s * 10 ** (g / 20)
    return y / np.abs(y).max()


def level(y, target_db, ceiling_db=-1.0):
    w = y[: int(0.15 * SR)]
    rms = np.sqrt((w * w).mean()) + 1e-9
    y = y * (10 ** (target_db / 20) / rms)
    pk = np.abs(y).max()
    ceil = 10 ** (ceiling_db / 20)
    if pk > ceil:  # soft-limit the transient instead of lowering the whole sound
        y = np.tanh(y / ceil) * ceil
    return y


def eq(y, af):
    """filter first, so the levelling below measures what ends up in the file"""
    pad = np.concatenate([y, np.zeros(int(0.05 * SR), np.float32)])
    raw = subprocess.run(
        [FF, "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af, "-f", "f32le", "-"],
        input=pad.astype(np.float32).tobytes(), capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)[: len(y)].copy()


def enc(y, path):
    subprocess.run(
        [FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "128k", path],
        input=y.astype(np.float32).tobytes(),
        check=True,
    )


EQ = {
    "wood": "highpass=f=110,equalizer=f=230:t=q:w=1:g=-2,equalizer=f=2200:t=q:w=1.2:g=2",
    "stone": "highpass=f=150,equalizer=f=7000:t=q:w=1:g=-2",
    "plastic": "highpass=f=100,afftdn=nf=-40,equalizer=f=1200:t=q:w=1:g=2",
    "click": "highpass=f=200,afftdn=nf=-45",
}

# set: (source id, eq, [move times], (capture click, capture place), check, (castle 1, castle 2), length)
SETS = {
    "6_small_wood": ("849792", "wood", [13.185, 15.470, 17.511], (15.718, 15.470), 15.470, (13.185, 17.511), 0.24),
    "7_marble": ("875428", "stone", [1.247, 1.748, 2.250], (0.721, 1.748), 0.063, (1.247, 2.250), 0.20),
    "8_soft_plastic": ("569788", "plastic", [16.502, 20.324, 19.067], (16.301, 12.622), 12.622, (16.007, 16.301), 0.16),
    "9_minimal_click": ("538236", "click", [18.731, 19.835, 11.814], (10.413, 8.928), 8.928, (18.731, 19.835), 0.12),
}

if __name__ == "__main__":
    os.makedirs("opts", exist_ok=True)
    for name, (src, eqn, mv, cap, chk, cas, L) in SETS.items():
        x = decode(f"fs/{src}.mp3")
        d = f"opts/{name}"
        os.makedirs(d, exist_ok=True)
        S = {f"move{i+1}": clip(x, t, L) for i, t in enumerate(mv)}
        S["capture"] = mix((clip(x, cap[0], 0.05), 0, -4), (clip(x, cap[1], L), 0.03, 0))
        S["check"] = clip(x, chk, L)
        S["castle"] = mix((clip(x, cas[0], 0.12), 0, 0), (clip(x, cas[1], L), 0.12, -1))
        for k, y in S.items():
            enc(level(eq(y, EQ[eqn]), TARGET[k]), f"{d}/{k}.mp3")
        print(name, "ok")
