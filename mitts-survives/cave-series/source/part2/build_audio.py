"""Narration (Kokoro TTS) + synthesized sound design -> timeline.json, audio.wav"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
rng = np.random.default_rng(3)

# Whole sentences are voiced in one pass so the delivery flows: (text, speed, pitch in semitones).
# Pitch moves by resampling (no phase vocoder), kept within +/-1.5 semitones so it stays clean.
SCENES = [
    dict(id="recap", vo=[("Last time, Mitts and Biscuit were buried alive.", 1.12, 0), ("Twelve percent battery. And footprints, leading into the dark.", 1.08, -1), ("You voted follow.", 1.0, 1)], lead=0.3),
    dict(id="title2", vo=[], min=2.4),
    dict(id="tunnel", vo=[("So they follow.", 1.05, 0), ("Every step, the tunnel gets tighter, and colder.", 1.1, -.5), ("Mitts scratches arrows into the wall, so they can find the way back.", 1.15, 0)],
         tip="Lost underground? Mark your path. Arrows pointing back to the exit."),
    dict(id="stop", vo=[("Then Biscuit stops dead. Ears up.", 1.1, .5), ("There's something up ahead.", .95, -1)], lead=0.4),
    dict(id="camp", vo=[("It's a camp.", 1.0, 1), ("Someone has been living down here.", 1.05, -1), ("A sleeping bag. Empty cans. A backpack.", 1.12, 0), ("And on the wall, tally marks.", 1.05, -.5), ("Forty one of them.", .92, -1.5)], tail=0.6),
    dict(id="journal", vo=[("Then Mitts finds a journal.", 1.1, .5), ("The last page says:", 1.05, 0), ("Day forty one. Don't drink from the black pool. Don't follow the", 1.0, -1), ("That's it. It just stops.", 1.05, -1)], lead=0.5),
    dict(id="lantern", vo=[("Mitts reaches for the lantern.", 1.1, 0), ("It's still warm.", .9, -1.5)], tail=0.6),
    dict(id="behind", vo=[("Whoever was here, left minutes ago.", 1.1, -.5), ("And Biscuit isn't looking at the lantern.", 1.1, .5), ("He's looking behind them.", .92, -1.5)], tail=2.7),
    dict(id="end", vo=[("Do they hide, or call out?", 1.15, 1), ("You decide! Comment hide, or call out.", 1.15, .5)], lead=0.3),
]

from kokoro_onnx import Kokoro
import soundfile as sf
import librosa
_K = None
def tts(text, speed, semis, path):
    global _K
    if not os.path.exists(path):
        if _K is None: _K = Kokoro("/tmp/claude-0/tts/kokoro-v1.0.onnx", "/tmp/claude-0/tts/voices-v1.0.bin")
        r = 2 ** (semis / 12)
        a, sr = _K.create(text, voice="am_michael", speed=speed / r, lang="en-us")
        if semis:  # play back r times faster: pitch up by `semis`, tempo lands back on `speed`
            a = librosa.resample(a.astype(np.float32), orig_sr=int(round(sr * r)), target_sr=sr, res_type="soxr_hq")
        sf.write(path, a, sr)
    x, sr = sf.read(path)
    x = x / max(1e-9, np.max(np.abs(x))) * 0.9
    t_new = np.arange(int(len(x) * SR / sr)) / SR
    return np.interp(t_new, np.arange(len(x)) / sr, x)

def chunks(line, maxw=5):
    words = [w for w in line.replace("...", "… ").split() if w != "…"]
    out, cur = [], []
    for word in words:
        cur.append(word)
        if len(cur) >= maxw or word[-1] in ".?!…":
            out.append(cur); cur = []
    if cur: out.append(cur)
    merged = []
    for c in out:
        if merged and len(c) <= 2 and len(merged[-1]) + len(c) <= 7 and merged[-1][-1][-1] not in ".?!":
            merged[-1] += c
        else:
            merged.append(c)
    return [" ".join(c) for c in merged]

os.makedirs(os.path.join(HERE, "vo_p2"), exist_ok=True)
timeline, voice_clips, t = [], [], 0.0
for i, sc in enumerate(SCENES):
    lead = sc.get("lead", 0.22); cur = lead; caps = []
    for j, (line, speed, semis) in enumerate(sc["vo"]):
        clip = tts(line, speed, semis, os.path.join(HERE, "vo_p2", f"{i:02d}_{j}.wav"))
        dur = len(clip) / SR
        voice_clips.append((t + cur, clip))
        parts = chunks(line); total = sum(len(p) for p in parts); c0 = cur
        for p in parts:
            d = dur * len(p) / total
            caps.append(dict(text=p, start=round(c0, 3), end=round(c0 + d, 3))); c0 += d
        cur += dur + 0.16
    dur = max(sc.get("min", 0), cur + sc.get("tail", 0.25))
    timeline.append(dict(id=sc["id"], start=round(t, 3), dur=round(dur, 3), caps=caps, tip=sc.get("tip")))
    t += dur
TOTAL = t
json.dump(dict(total=TOTAL, part=2, voted="FOLLOW", vote=["HIDE", "CALL OUT"], scenes=timeline), open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
start = {s["id"]: s["start"] for s in timeline}
sdur = {s["id"]: s["dur"] for s in timeline}

# ---------- sound design ----------
N = int(TOTAL * SR) + SR
mix = np.zeros(N)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), "high"); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return lfilter(b, a, x)
def add(x, at, gain=1.0):
    i = int(at * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * gain
def env(n, a=0.05, r=0.5):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def secs(s): return int(s * SR)
caps = {s["id"]: s["caps"] for s in timeline}

tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 82.4 * tt) + .3 * np.sin(2 * np.pi * 103.8 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt))
mix += drone * 0.035

# recap: a muffled echo of the collapse, a UI pop on "you voted"
n = secs(2.0); add(lp(rng.standard_normal(n), 300) * np.exp(-np.linspace(0, 4, n)), start["recap"] + .2, 1.6)
v = [c for c in caps["recap"] if c["text"].startswith("You voted")][0]
n = secs(.18); x = np.arange(n) / SR; add(np.sin(2 * np.pi * (880 + 2400 * x) * x) * np.exp(-x * 14), start["recap"] + v["start"], .3)
n = secs(.8); add(bp(rng.standard_normal(n), 300, 3000) * np.linspace(0, 1, n) ** 2, start["title2"] - .6, .25)
n = secs(1.5); add(np.sin(2 * np.pi * 45 * np.arange(n) / SR) * np.exp(-np.linspace(0, 4, n)), start["title2"], .6)

# footsteps through the tunnel, two scratches as Mitts marks the wall
tt0 = start["tunnel"] + .1
while tt0 < start["stop"] + .7:
    n = secs(.07); add(lp(rng.standard_normal(n), 900) * np.exp(-np.linspace(0, 6, n)), tt0, .5); tt0 += .42
sc3 = caps["tunnel"][-1]["start"] if caps["tunnel"] else 2
for dt in (.3, 1.3):
    n = secs(.4); x = np.arange(n) / SR
    add(bp(rng.standard_normal(n), 1500, 4500) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * x)) * env(n, .03, .1), start["tunnel"] + sc3 + dt, .35)

# tension swell while Biscuit listens, a low hit on the camp reveal
n = secs(sdur["stop"]); add(lp(rng.standard_normal(n), 200) * np.linspace(0, 1, n) ** 2, start["stop"], .9)
n = secs(2.2); add(np.sin(2 * np.pi * 50 * np.arange(n) / SR) * np.exp(-np.linspace(0, 3.5, n)), start["camp"], .8)

# page flip, and the pen trailing off
n = secs(.3); add(bp(rng.standard_normal(n), 800, 5000) * np.exp(-np.linspace(0, 7, n)), start["journal"] + .25, .4)
fc = [c for c in caps["journal"] if "follow the" in c["text"]][0]
n = secs(.5); add(bp(rng.standard_normal(n), 2000, 6000) * env(n, .02, .3), start["journal"] + fc["end"], .18)

# lantern: a metal tink when the mitten touches it
n = secs(.7); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 2100 * x) + .6 * np.sin(2 * np.pi * 3320 * x) + .3 * np.sin(2 * np.pi * 5230 * x)) * np.exp(-x * 7), start["lantern"] + 1.1, .12)

# behind them: heartbeat, growl, sting on the reveal, the flashlight dying
b0 = start["behind"]; bc = caps["behind"]; R = b0 + bc[-1]["end"] + .35
for k in range(int((R + 1.6 - b0) / .8)):
    for off, gg in ((0, 1), (.22, .7)):
        n = secs(.18); x = np.arange(n) / SR
        add(np.sin(2 * np.pi * 50 * x) * np.exp(-x * 25), b0 + .2 + k * .8 + off, .6 * gg)
tc = [c for c in bc if "isn't looking" in c["text"]][0]
gn = secs(R - (b0 + tc["start"] + .3) + .8)
add(bp(rng.standard_normal(gn), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(gn) / SR)) * env(gn, .3, .4), b0 + tc["start"] + .3, 1.3)
n = secs(1.6); x = np.arange(n) / SR
sting = (np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x) + .5 * np.sin(2 * np.pi * 466 * x)) * np.exp(-x * 2.2) * (1 + .3 * np.sin(2 * np.pi * 7 * x))
add(sting, R, .22); add(lp(rng.standard_normal(n), 120) * np.exp(-x * 3), R, 1.8)
for dt in (1.2, 1.32, 1.46, 1.56, 1.64):
    n = secs(.015); add(hp(rng.standard_normal(n), 3000) * np.exp(-np.linspace(0, 6, n)), R + dt, .9)

# water drips, the clock ticking, and the hit on the end card
for k in range(30):
    at = start["tunnel"] + rng.uniform(0, start["end"] - start["tunnel"]); f = rng.uniform(1300, 2100); n = secs(.25); x = np.arange(n) / SR
    d = np.sin(2 * np.pi * (f + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 22); add(d, at, .07); add(d, at + .18, .025)
def tick(at, g):
    n = secs(.03); add(hp(rng.standard_normal(n), 2500) * np.exp(-np.linspace(0, 9, n)), at, g)
tt0 = start["tunnel"]
while tt0 < start["end"]: tick(tt0, .15); tt0 += 1.0
n = secs(3)
add(np.sin(2 * np.pi * 40 * np.arange(n) / SR) * np.exp(-np.linspace(0, 3, n)), start["end"], .7)
add(lp(rng.standard_normal(n), 200) * np.exp(-np.linspace(0, 4, n)), start["end"], 1.2)

# narration on top, with a little duck of the bed
sfx = mix.copy(); voice = np.zeros(N)
for at, clip in voice_clips:
    i = int(at * SR); voice[i:i + len(clip)] += clip[: N - i]
mix = sfx * 0.9 + voice * 1.0
mix /= max(1e-9, np.max(np.abs(mix))) / 0.92
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(HERE, "audio.wav"), "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("total %.2fs" % TOTAL)
for s in timeline: print(s["id"], s["start"], s["dur"])
