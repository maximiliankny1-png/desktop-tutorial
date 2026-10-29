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
    dict(id="recap", vo=[("Last time, Mitts and Biscuit found a camp. Forty one days old.", 1.15, 0), ("And a pale figure, right behind them.", 1.05, -1), ("You voted hide.", 1.0, 1)], lead=0.3),
    dict(id="title3", vo=[], min=2.2),
    dict(id="hide", vo=[("Mitts kills the light, scoops up Biscuit, and drops behind a rock.", 1.2, 0), ("Okay okay okay. Don't breathe.", 1.2, .5)], tail=0.3),
    dict(id="enter", vo=[("Footsteps. Slow ones.", .95, -1), ("A match flares.", 1.05, 0), ("And the lantern flickers to life.", 1.0, -.5)], lead=0.5, tail=0.3),
    dict(id="grab", vo=[("The figure is thin. Too pale.", 1.05, -1), ("He kneels down, and grabs the journal.", 1.1, 0), ("Then he freezes. Sniffing the air.", 1.05, -.5)], tail=0.4),
    dict(id="growl", vo=[("Biscuit starts to growl.", 1.05, -1), ("Mitts clamps his snout. Not now, buddy.", 1.2, .5)], tail=0.3),
    dict(id="leave", vo=[("Ten long seconds.", .95, -1), ("Then the figure blows out the lantern, and walks back into the dark.", 1.15, 0)], tail=0.8),
    dict(id="canteen", vo=[("Mitts counts to a hundred, and clicks the light on.", 1.2, 0), ("The journal is gone. But the stranger dropped something.", 1.15, 0), ("A canteen, stained black. Like it was filled from the black pool.", 1.05, -.5)],
         tip="Never eat or drink anything you can't identify.", tail=0.4),
    dict(id="scrape", vo=[("Then, behind them, something scrapes across the rock.", 1.05, -1), ("Slow. Heavy.", .92, -1.5), ("And it's not footsteps.", .92, -1.5)], lead=0.4, tail=2.3),
    dict(id="end", vo=[("Do they run, or freeze?", 1.15, 1), ("You decide! Comment run, or freeze.", 1.15, .5)], lead=0.3),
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
        if len(cur) >= maxw or word[-1] in ".?!…" or (word[-1] == "," and len(cur) >= 3):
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
json.dump(dict(total=TOTAL, part=3, voted="HIDE", vote=["RUN", "FREEZE"], clock0=2809, scenes=timeline), open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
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

# recap: low hit under the pale-figure line, UI pop on "you voted"
rc = caps["recap"]
n = secs(1.6); x = np.arange(n) / SR
add(lp(rng.standard_normal(n), 140) * np.exp(-x * 3), start["recap"] + [c for c in rc if "pale figure" in c["text"]][0]["start"], 1.4)
v = [c for c in rc if c["text"].startswith("You voted")][0]
n = secs(.18); x = np.arange(n) / SR; add(np.sin(2 * np.pi * (880 + 2400 * x) * x) * np.exp(-x * 14), start["recap"] + v["start"], .3)
n = secs(.8); add(bp(rng.standard_normal(n), 300, 3000) * np.linspace(0, 1, n) ** 2, start["title3"] - .6, .25)
n = secs(1.5); add(np.sin(2 * np.pi * 45 * np.arange(n) / SR) * np.exp(-np.linspace(0, 4, n)), start["title3"], .6)

def click(at, g=.5):
    n = secs(.04); add(hp(rng.standard_normal(n), 2000) * np.exp(-np.linspace(0, 8, n)), at, g)
def step(at, g=.5):
    n = secs(.08); add(lp(rng.standard_normal(n), 700) * np.exp(-np.linspace(0, 6, n)), at, g)

# hide: flashlight click, a scuffle down behind the rock, fast heartbeat underneath
click(start["hide"] + .7, .6)
hc = caps["hide"]
n = secs(.5); add(lp(rng.standard_normal(n), 600) * env(n, .02, .3), start["hide"] + [c for c in hc if "rock" in c["text"]][0]["start"], .6)
hb_end = start["leave"] + sdur["leave"] - .5
k = start["hide"] + 1.0
while k < hb_end:
    for off, gg in ((0, 1), (.2, .7)):
        n = secs(.16); x = np.arange(n) / SR
        add(np.sin(2 * np.pi * 52 * x) * np.exp(-x * 26), k + off, .45 * gg)
    k += .72

# enter: slow footsteps getting closer, a match strike, the lantern catching
ec = caps["enter"]
k = start["enter"] + .2; i = 0
m_line = [c for c in ec if "match" in c["text"]][0]; l_line = [c for c in ec if "lantern" in c["text"]][0]
while k < start["enter"] + m_line["start"]:
    step(k, .25 + .06 * i); k += .75; i += 1
m = start["enter"] + m_line["start"] + .15
n = secs(.35); x = np.arange(n) / SR
add(bp(rng.standard_normal(n), 2500, 8000) * np.exp(-x * 9), m, .7)
n = secs(1.2); x = np.arange(n) / SR
add(bp(rng.standard_normal(n), 300, 1500) * np.exp(-x * 2) * .5, m + .1, .5)
n = secs(1.6); x = np.arange(n) / SR
add(lp(rng.standard_normal(n), 400) * env(n, .2, .8), start["enter"] + l_line["start"] + .3, .35)
# low lantern hiss through the lit section
hs0 = start["enter"] + l_line["start"] + .3; hs1 = start["leave"] + caps["leave"][-1]["start"] + 1.6
n = secs(hs1 - hs0); add(bp(rng.standard_normal(n), 1500, 4000) * env(n, .4, .3), hs0, .05)

# grab: knees on rock, paper rustle, a sniff
gc = caps["grab"]
n = secs(.25); add(lp(rng.standard_normal(n), 500) * np.exp(-np.linspace(0, 6, n)), start["grab"] + [c for c in gc if "kneels" in c["text"]][0]["start"] + .5, .6)
n = secs(.6); x = np.arange(n) / SR
add(bp(rng.standard_normal(n), 900, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 15 * x)) * env(n, .05, .3), start["grab"] + [c for c in gc if "journal" in c["text"]][0]["start"], .35)
sn = [c for c in gc if "Sniffing" in c["text"]][0]
for dt in (.0, .22, .44):
    n = secs(.14); add(bp(rng.standard_normal(n), 1200, 5000) * env(n, .04, .08), start["grab"] + sn["end"] + .1 + dt, .35)

# growl: Biscuit's growl, muffled when the mitten goes over his snout
grc = caps["growl"]
g0 = start["growl"] + .15; g1 = start["growl"] + [c for c in grc if "clamps" in c["text"]][0]["start"] + .4; g2 = start["growl"] + sdur["growl"]
n = secs(g1 - g0); add(bp(rng.standard_normal(n), 70, 280) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)) * env(n, .3, .2), g0, 1.3)
n = secs(g2 - g1); add(bp(rng.standard_normal(n), 60, 150) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(n) / SR)) * env(n, .1, .5), g1, .7)

# leave: the lantern blown out, footsteps fading away
lc = caps["leave"]
bo = start["leave"] + lc[-1]["start"] + 1.6
n = secs(.5); x = np.arange(n) / SR
add(bp(rng.standard_normal(n), 300, 2500) * env(n, .05, .3), bo, .55)
k = bo + .6
for i in range(6): step(k, .45 - .07 * i); k += .7

# canteen: flashlight click on, metal clink, a slosh
cc = caps["canteen"]
click(start["canteen"] + cc[0]["end"] - .3, .6)
ct = start["canteen"] + [c for c in cc if "canteen" in c["text"].lower()][0]["start"]
n = secs(.8); x = np.arange(n) / SR
add((np.sin(2 * np.pi * 1600 * x) + .5 * np.sin(2 * np.pi * 2570 * x)) * np.exp(-x * 9), ct, .1)
n = secs(.9); x = np.arange(n) / SR
add(lp(rng.standard_normal(n), 900) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 2.2 * x))) * env(n, .1, .4), ct + .6, .4)
n = secs(2.2); add(np.sin(2 * np.pi * 48 * np.arange(n) / SR) * np.exp(-np.linspace(0, 3.5, n)), ct, .6)

# scrape: a long heavy scrape, Biscuit growls, sting, light flicker crackle
s0 = start["scrape"]; scc = caps["scrape"]
for k0, ln in ((s0 + .1, 1.8), (s0 + scc[1]["start"] - .1, 1.3), (s0 + scc[-1]["end"] + .2, 1.4)):
    n = secs(ln); x = np.arange(n) / SR
    add(bp(rng.standard_normal(n), 150, 1200) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * x))) * env(n, .3, .5), k0, .7)
    add(lp(rng.standard_normal(n), 120) * env(n, .3, .5), k0, .8)
n = secs(s0 + sdur["scrape"] - (s0 + scc[1]["start"])); add(bp(rng.standard_normal(n), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)) * env(n, .3, .4), s0 + scc[1]["start"], 1.0)
R = s0 + scc[-1]["end"] + .35
n = secs(1.6); x = np.arange(n) / SR
sting = (np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x) + .5 * np.sin(2 * np.pi * 466 * x)) * np.exp(-x * 2.2) * (1 + .3 * np.sin(2 * np.pi * 7 * x))
add(sting, R, .22); add(lp(rng.standard_normal(n), 120) * np.exp(-x * 3), R, 1.8)
for dt in (1.0, 1.12, 1.26, 1.36):
    n = secs(.015); add(hp(rng.standard_normal(n), 3000) * np.exp(-np.linspace(0, 6, n)), R + dt, .9)

# drips, clock ticks, end-card hit
for k in range(30):
    at = start["hide"] + rng.uniform(0, start["end"] - start["hide"]); f = rng.uniform(1300, 2100); n = secs(.25); x = np.arange(n) / SR
    d = np.sin(2 * np.pi * (f + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 22); add(d, at, .06); add(d, at + .18, .02)
def tick(at, g):
    n = secs(.03); add(hp(rng.standard_normal(n), 2500) * np.exp(-np.linspace(0, 9, n)), at, g)
tt0 = start["hide"]
while tt0 < start["end"]: tick(tt0, .13); tt0 += 1.0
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
