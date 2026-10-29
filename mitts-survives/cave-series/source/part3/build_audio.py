"""Part 3: narration (Kokoro TTS) + synthesized sound design -> timeline.json, audio.wav"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
rng = np.random.default_rng(3)

# Whole sentences are voiced in one pass so the delivery flows: (text, speed, pitch in semitones).
# Pitch moves by resampling (no phase vocoder), kept within +/-1.5 semitones so it stays clean.
SCENES = [
    dict(id="recap", vo=[("Last time, they found a camp. Forty one tally marks.", 1.15, 0), ("And something, in the dark behind them.", 1.02, -1.5), ("You voted hide.", 1.0, 1)], lead=0.3),
    dict(id="title3", vo=[], min=2.4),
    dict(id="lightsoff", vo=[("So Mitts kills the light.", 1.05, 0), ("He pulls Biscuit down behind a rock.", 1.15, 0), ("And holds his breath.", .95, -1)], tail=0.5),
    dict(id="steps", vo=[("Footsteps.", .95, -1), ("Slow ones. Coming into the camp.", 1.0, -.5), ("Okay. Okay okay okay. Think, Mitts.", 1.22, 1)], lead=0.45),
    dict(id="figure", vo=[("A match flares.", 1.0, 0), ("The stranger lights the lantern.", 1.05, -.5), ("It's pale. Thin. Whispering to itself.", 1.0, -1), ("Then it picks up the journal.", 1.08, 0)], lead=0.4),
    dict(id="growl", vo=[("And Biscuit starts to growl.", 1.0, -1), ("Mitts grabs his muzzle. Not now, buddy.", 1.18, .5)], tail=0.2),
    dict(id="freeze", vo=[("The stranger freezes.", .95, -1.5)], lead=0.2, tail=1.4),
    dict(id="leave", vo=[("Then it takes the lantern, and it's gone.", 1.08, -.5)], lead=0.3, tail=0.7),
    dict(id="canteen", vo=[("Mitts turns the light back on.", 1.08, 0), ("Eight percent.", .95, -1), ("The stranger left something behind. A canteen.", 1.1, 0), ("Stained black. Like the pool in the journal.", 1.0, -1)],
         tip="Never eat or drink anything you can't identify."),
    dict(id="scrape", vo=[("Then, behind them, something scrapes across the rock.", 1.05, -.5), ("It isn't the stranger.", 1.0, -1), ("The stranger went the other way.", .92, -1.5)], lead=0.5, tail=2.2),
    dict(id="end", vo=[("Do they run, or turn and look?", 1.15, 1), ("You decide! Comment run, or look.", 1.15, .5)], lead=0.3),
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

os.makedirs(os.path.join(HERE, "vo_p3"), exist_ok=True)
timeline, voice_clips, t = [], [], 0.0
for i, sc in enumerate(SCENES):
    lead = sc.get("lead", 0.22); cur = lead; caps = []
    for j, (line, speed, semis) in enumerate(sc["vo"]):
        clip = tts(line, speed, semis, os.path.join(HERE, "vo_p3", f"{i:02d}_{j}.wav"))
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
json.dump(dict(total=TOTAL, part=3, voted="HIDE", vote=["RUN", "LOOK"], scenes=timeline), open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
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

def click(at, g=.6):
    n = secs(.04); add(hp(rng.standard_normal(n), 1800) * np.exp(-np.linspace(0, 10, n)), at, g)
def step(at, g):
    n = secs(.09); add(lp(rng.standard_normal(n), 700) * np.exp(-np.linspace(0, 6, n)), at, g)
    n = secs(.05); add(bp(rng.standard_normal(n), 1500, 4000) * np.exp(-np.linspace(0, 8, n)), at + .03, g * .25)
def cap(scid, word): return [c for c in caps[scid] if word in c["text"]][0]

# recap: the camp hit, the reveal sting, a UI pop on "you voted"
n = secs(2.0); add(np.sin(2 * np.pi * 50 * np.arange(n) / SR) * np.exp(-np.linspace(0, 3.5, n)), start["recap"] + .2, .6)
c = cap("recap", "something"); n = secs(1.4); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x)) * np.exp(-x * 2.4), start["recap"] + c["start"], .15)
v = cap("recap", "You voted")
n = secs(.18); x = np.arange(n) / SR; add(np.sin(2 * np.pi * (880 + 2400 * x) * x) * np.exp(-x * 14), start["recap"] + v["start"], .3)
n = secs(.8); add(bp(rng.standard_normal(n), 300, 3000) * np.linspace(0, 1, n) ** 2, start["title3"] - .6, .25)
n = secs(1.5); add(np.sin(2 * np.pi * 45 * np.arange(n) / SR) * np.exp(-np.linspace(0, 4, n)), start["title3"], .6)

# lights off: the switch, a scuffle behind the rock, then heartbeat under the whole hide
c = cap("lightsoff", "kills"); OFF = start["lightsoff"] + c["end"] - .1; click(OFF, .7)
n = secs(.6); add(lp(rng.standard_normal(n), 500) * env(n, .05, .3), start["lightsoff"] + cap("lightsoff", "pulls")["start"] + .3, .5)
hb_end = start["canteen"]
k = OFF + 1.0
while k < hb_end:
    for off, gg in ((0, 1), (.22, .7)):
        n = secs(.18); x = np.arange(n) / SR; add(np.sin(2 * np.pi * 50 * x) * np.exp(-x * 25), k + off, .45 * gg)
    k += .85

# slow footsteps into the camp and across it (silent while the stranger freezes)
k = start["steps"] + .15
while k < start["growl"] + sdur["growl"]:
    step(k, .55 if k < start["steps"] + sdur["steps"] else .4); k += .95
k = start["leave"] + .2
while k < start["leave"] + sdur["leave"]:
    step(k, .45 * (1 - (k - start["leave"]) / sdur["leave"])); k += .8

# match strike and flare, the lantern catching, whispering, the page
m0 = start["figure"] + cap("figure", "match")["start"] - .15
n = secs(.25); add(bp(rng.standard_normal(n), 2000, 7000) * np.exp(-np.linspace(0, 5, n)), m0, .5)
n = secs(1.2); add(bp(rng.standard_normal(n), 300, 2500) * env(n, .03, .8), m0 + .2, .18)
c = cap("figure", "lantern"); n = secs(1.0); add(lp(rng.standard_normal(n), 400) * env(n, .2, .6), start["figure"] + c["start"] + .4, .6)
c = cap("figure", "Whispering"); w0 = start["figure"] + c["start"] - .2; n = secs(2.6); x = np.arange(n) / SR
syl = np.clip(np.sin(2 * np.pi * 4.3 * x + 2 * np.sin(2 * np.pi * .7 * x)), 0, 1) ** 2
add(bp(rng.standard_normal(n), 2500, 6000) * syl * env(n, .2, .5), w0, .1)
c = cap("figure", "journal"); n = secs(.3); add(bp(rng.standard_normal(n), 800, 5000) * np.exp(-np.linspace(0, 7, n)), start["figure"] + c["end"], .4)

# the growl, muffled by a mitten; the freeze: everything drops out to a sting
c = cap("growl", "growl"); gn = secs(sdur["growl"] - c["start"] + .2); x = np.arange(gn) / SR
gr = bp(rng.standard_normal(gn), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) * env(gn, .3, .4)
mf = start["growl"] + cap("growl", "muzzle")["start"] + .3 - (start["growl"] + c["start"])
gr[int(mf * SR):] *= np.linspace(1, .25, gn - int(mf * SR))
add(gr, start["growl"] + c["start"], 1.3)
n = secs(2.0); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x) + .5 * np.sin(2 * np.pi * 466 * x)) * np.exp(-x * 1.8), start["freeze"], .18)
add(lp(rng.standard_normal(n), 120) * np.exp(-x * 2.5), start["freeze"], 1.4)

# canteen: the switch back on, a metal clank
click(start["canteen"] + .35, .7)
c = cap("canteen", "behind"); n = secs(.7); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 1300 * x) + .6 * np.sin(2 * np.pi * 2210 * x)) * np.exp(-x * 9), start["canteen"] + c["start"] + .2, .12)

# the scrape behind them, pebbles, growl, sting, flicker
s0 = start["scrape"] + .1; n = secs(1.6); x = np.arange(n) / SR
am = np.clip(np.sin(2 * np.pi * 3.1 * x) + .4 * np.sin(2 * np.pi * 7.7 * x), 0, None)
add(bp(rng.standard_normal(n), 250, 1800) * am * env(n, .1, .4), s0, .9)
for dt in (1.7, 1.85, 1.97, 2.2, 2.32):
    n = secs(.03); add(bp(rng.standard_normal(n), 1500, 5000) * np.exp(-np.linspace(0, 8, n)), s0 + dt, .5)
c = cap("scrape", "isn't"); gn = secs(sdur["scrape"] - c["start"] - .3); x = np.arange(gn) / SR
add(bp(rng.standard_normal(gn), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) * env(gn, .3, .4), start["scrape"] + c["start"], 1.0)
R = start["scrape"] + caps["scrape"][-1]["end"] + .3
n = secs(1.8); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x) + .5 * np.sin(2 * np.pi * 466 * x)) * np.exp(-x * 2.2) * (1 + .3 * np.sin(2 * np.pi * 7 * x)), R, .22)
add(lp(rng.standard_normal(n), 120) * np.exp(-x * 3), R, 1.8)
n = secs(2.4); add(bp(rng.standard_normal(n), 250, 1800) * env(n, .2, .8), R + .2, .5)

# water drips, the clock ticking, and the hit on the end card
for k in range(30):
    at = start["lightsoff"] + rng.uniform(0, start["end"] - start["lightsoff"]); f = rng.uniform(1300, 2100); n = secs(.25); x = np.arange(n) / SR
    d = np.sin(2 * np.pi * (f + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 22); add(d, at, .06); add(d, at + .18, .02)
def tick(at, g):
    n = secs(.03); add(hp(rng.standard_normal(n), 2500) * np.exp(-np.linspace(0, 9, n)), at, g)
tt0 = start["lightsoff"]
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
