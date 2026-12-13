"""v1.9.3 move-sound sets, synthesized here (no recordings): glass, woodblock, hand drum, droplet.
Writes public/sounds/<set>/{move1-3,capture,check,castle,end}.mp3, levelled like the older sets
(RMS of the first 150 ms). Needs numpy + imageio-ffmpeg.  python design/sounds/options/make_v193.py
"""
import os, subprocess
import numpy as np
import imageio_ffmpeg

SR = 44100
FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "sounds")
rng = np.random.default_rng(193)


def modes(f0, partials, dur, bend=0.0, noise=0.0, noise_ms=2.0):
    """struck object: decaying partials (ratio, amp, decay s); `bend` glides the pitch up (+) or down"""
    t = np.arange(int(dur * SR)) / SR
    glide = 1 + bend * (1 - np.exp(-t / 0.018))
    phase = 2 * np.pi * f0 * np.cumsum(glide) / SR
    y = sum(a * np.sin(phase * r) * np.exp(-t / d) for r, a, d in partials)
    y += noise * rng.standard_normal(len(t)) * np.exp(-t / (noise_ms / 1000))
    y[:44] *= np.linspace(0, 1, 44)
    y[-441:] *= np.linspace(1, 0, 441)
    return y


def mix(*parts):
    """(sound, offset s, gain)"""
    y = np.zeros(max(int(o * SR) + len(s) for s, o, _ in parts))
    for s, o, g in parts:
        i = int(o * SR)
        y[i : i + len(s)] += g * s
    return y


GLASS = [(1, 1, 0.09), (2.32, 0.55, 0.06), (4.25, 0.3, 0.035), (6.63, 0.12, 0.02)]
BLOCK = [(1, 1, 0.045), (1.51, 0.5, 0.025), (2.77, 0.28, 0.014), (5.1, 0.1, 0.008)]
DRUM = [(1, 1, 0.09), (1.59, 0.45, 0.05), (2.14, 0.25, 0.03)]
DROP = [(1, 1, 0.04), (2, 0.12, 0.02)]
SETS = {  # hit(pitch factor, hardness 0..1)
    "10_glass": lambda p, h: modes(1180 * p, GLASS, 0.3, noise=0.12 + 0.3 * h),
    "11_woodblock": lambda p, h: modes(690 * p, BLOCK, 0.2, noise=0.25 + 0.4 * h, noise_ms=1.5),
    "12_hand_drum": lambda p, h: modes(175 * p, DRUM, 0.3, bend=-0.22, noise=0.18 + 0.35 * h, noise_ms=4),
    "13_droplet": lambda p, h: modes(520 * p, DROP, 0.16, bend=0.9, noise=0.02 + 0.08 * h),
}
LEVEL = {"move1": -24.5, "move2": -24.5, "move3": -24.5, "capture": -21.5, "check": -22.0, "castle": -22.0, "end": -22.0}

for name, hit in SETS.items():
    sounds = {f"move{i + 1}": hit(p, 0.2) for i, p in enumerate((1.0, 0.95, 1.05))}
    sounds["capture"] = mix((hit(0.82, 1), 0, 1), (hit(1.27, 0.7), 0.028, 0.7))
    sounds["check"] = mix((hit(1.12, 0.6), 0, 0.85), (hit(1.5, 0.6), 0.09, 1))
    sounds["castle"] = mix((hit(1.0, 0.3), 0, 1), (hit(0.9, 0.3), 0.14, 0.9))
    sounds["end"] = mix((hit(1.26, 0.3), 0, 0.9), (hit(1.0, 0.3), 0.17, 0.95), (hit(0.667, 0.5), 0.36, 1))
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    for f, y in sounds.items():
        w = y[: int(0.15 * SR)]
        y = y * 10 ** (LEVEL[f] / 20) / (np.sqrt((w * w).mean()) + 1e-9)
        ceil = 10 ** (-1 / 20)
        if np.abs(y).max() > ceil:
            y = np.tanh(y / ceil) * ceil
        subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "128k",
                        os.path.join(OUT, name, f + ".mp3")], input=y.astype(np.float32).tobytes(), check=True)
    print(name, len(sounds))
