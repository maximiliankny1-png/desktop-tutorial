"""Narration (Kokoro TTS) + synthesized sound design -> timeline.json, audio.wav"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
rng = np.random.default_rng(3)

# Each phrase is voiced on its own: (text, speed, pitch in semitones). Rising pitch and pace on the
# tense beats, dropping low and slow on the ominous ones, so the read never sits on one note.
SCENES = [
    dict(id="hook", vo=[("In six hours,", 1.08, 1), ("Mitts will be trapped under a mountain.", 1.12, 0), ("And he won't be alone.", .9, -2.5)], lead=0.3),
    dict(id="title", vo=[], min=2.2),
    dict(id="city", vo=[("Day twelve oh four after the bomb.", 1.15, -.5), ("Mitts and Biscuit are scavenging the north side,", 1.22, .5), ("when Biscuit stops dead.", 1.0, -1.5)]),
    dict(id="storm", vo=[("The sky is turning green!", 1.15, 1.5), ("Acid storm.", .95, -2), ("Get caught outside,", 1.2, .5), ("and you don't come back.", .98, -2)],
         tip="Storm coming? Shelter first. Loot later."),
    dict(id="run", vo=[("He has two minutes!", 1.3, 2), ("Maybe less.", 1.15, 0), ("Biscuit spots it first!", 1.3, 2), ("A cave!", 1.2, 2.5), ("They run!", 1.3, 2)]),
    dict(id="inside", vo=[("Mitts tells himself it's fine.", 1.15, 0), ("Twenty minutes,", 1.1, .5), ("then they leave.", 1.05, -.5)], lead=0.5),
    dict(id="rumble", vo=[("Then...", .95, -1), ("the ground starts shaking!", 1.2, 1)], lead=0.5, tail=0.3),
    dict(id="closeup", vo=[("Okay. Okay okay okay!", 1.4, 2.5), ("Think, Mitts!", 1.15, 1)], lead=0.15),
    dict(id="collapse", vo=[], min=3.2),
    dict(id="black", vo=[("Silence.", .9, -2.5), ("Total darkness.", .9, -3)], lead=0.9, min=2.6),
    dict(id="flashon", vo=[("Biscuit?", 1.0, 1), ("Biscuit!", 1.1, 2), ("He's okay!", 1.15, 1.5), ("They're both okay.", 1.1, 0)], lead=1.0),
    dict(id="rocks", vo=[("But the entrance is gone.", 1.1, -1), ("Buried under tons of rock.", 1.15, -1.5), ("And the flashlight?", 1.15, 1.5), ("Twelve percent.", .95, -2)],
         tip="Trapped? Save your light. Only turn it on when you move."),
    dict(id="prints", vo=[("Then Mitts sees something on the floor.", 1.15, 0), ("Footprints.", .95, -1), ("Fresh ones.", 1.0, -2), ("Heading deeper into the cave...", .95, -2.5)]),
    dict(id="growl", vo=[("And Biscuit starts to growl.", .9, -3)], lead=0.5, min=4.6),
    dict(id="end", vo=[("Do they follow the footprints,", 1.2, 1), ("or stay by the entrance?", 1.15, 1.5), ("You decide!", 1.15, 1), ("Comment follow, or stay.", 1.15, 0)], lead=0.3),
]

from kokoro_onnx import Kokoro
import soundfile as sf
import librosa
_K = None
def tts(text, speed, semis, path):
    global _K
    if not os.path.exists(path):
        if _K is None: _K = Kokoro("/tmp/claude-0/tts/kokoro-v1.0.onnx", "/tmp/claude-0/tts/voices-v1.0.bin")
        a, sr = _K.create(text, voice="am_michael", speed=speed, lang="en-us")
        if semis: a = librosa.effects.pitch_shift(a.astype(np.float32), sr=sr, n_steps=semis)
        idx = np.where(np.abs(a) > 0.02)[0]  # trim edge silence so phrases flow
        if len(idx): a = a[max(0, idx[0] - 400): idx[-1] + 1200]
        sf.write(path, a, sr)
    x, sr = sf.read(path)
    gain = 0.9 if semis > -2 else 0.78
    x = x / max(1e-9, np.max(np.abs(x))) * gain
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

os.makedirs(os.path.join(HERE, "vo_k3"), exist_ok=True)
timeline, voice_clips, t = [], [], 0.0
for i, sc in enumerate(SCENES):
    lead = sc.get("lead", 0.22); cur = lead; caps = []
    for j, (line, speed, semis) in enumerate(sc["vo"]):
        clip = tts(line, speed, semis, os.path.join(HERE, "vo_k3", f"{i:02d}_{j}.wav"))
        dur = len(clip) / SR
        voice_clips.append((t + cur, clip))
        parts = chunks(line); total = sum(len(p) for p in parts); c0 = cur
        for p in parts:
            d = dur * len(p) / total
            caps.append(dict(text=p, start=round(c0, 3), end=round(c0 + d, 3))); c0 += d
        cur += dur + (0.06 if line.rstrip()[-1] in ",." and line.endswith(",") else 0.16)
    dur = max(sc.get("min", 0), cur + sc.get("tail", 0.25))
    timeline.append(dict(id=sc["id"], start=round(t, 3), dur=round(dur, 3), caps=caps, tip=sc.get("tip")))
    t += dur
TOTAL = t
json.dump(dict(total=TOTAL, scenes=timeline), open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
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

# low drone under everything except the silence after the collapse
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 82.4 * tt) + .3 * np.sin(2 * np.pi * 110.3 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt))
dmask = np.ones(N)
c0, c1 = secs(start["collapse"] + 2.6), secs(start["flashon"] + 1.5)
dmask[c0:c1] = 0; dmask[c1:c1 + SR * 2] = np.linspace(0, 1, SR * 2)
mix += drone * dmask * 0.035

# wind in the city
wd = start["storm"] + sdur["storm"] - start["city"]
w = bp(rng.standard_normal(secs(wd)), 200, 900) * (0.6 + 0.4 * np.sin(np.linspace(0, 9, secs(wd))))
add(w * env(len(w), 1.0, 1.0), start["city"], 0.05)

# rain: outside (bright) then muffled inside, until the collapse seals it
r1 = start["run"]; r2 = start["inside"]; r3 = start["collapse"] + 2.4
rain = hp(rng.standard_normal(secs(r2 - r1)), 1500)
add(rain * env(len(rain), 1.5, .2), r1, 0.11)
rain2 = lp(rng.standard_normal(secs(r3 - r2)), 1200)
add(rain2 * env(len(rain2), .2, .3), r2, 0.16)

def thunder(at, g=1.0, d=3.0):
    n = secs(d); x = lp(rng.standard_normal(n), 140) * np.exp(-np.linspace(0, 4, n)) * (1 + .5 * np.sin(np.linspace(0, 30, n)))
    crack = hp(rng.standard_normal(secs(.25)), 2000) * np.exp(-np.linspace(0, 8, secs(.25)))
    add(x, at, 3.2 * g); add(crack, at, .25 * g)
thunder(start["storm"] + 2.0)
thunder(start["inside"] + 0.4, .8)
thunder(start["inside"] + sdur["inside"] - 0.8, .5)

# rumble building up
rd = sdur["rumble"] + sdur["closeup"]
ru = lp(rng.standard_normal(secs(rd)), 90) * np.linspace(.3, 1.4, secs(rd))
add(ru, start["rumble"], 2.4)
for k in range(10):  # pebbles
    p = bp(rng.standard_normal(secs(.06)), 2000, 5000) * np.exp(-np.linspace(0, 6, secs(.06)))
    add(p, start["rumble"] + .5 + k * rd / 11 + rng.uniform(0, .2), .5)

# collapse crash
n = secs(2.6)
crash = lp(rng.standard_normal(n), 400) * np.exp(-np.linspace(0, 3.5, n))
thud = np.sin(2 * np.pi * 45 * np.arange(n) / SR) * np.exp(-np.linspace(0, 5, n))
add(crash, start["collapse"] + .15, 3.0); add(thud, start["collapse"] + .15, 1.0)
for k in range(14):
    rk = lp(rng.standard_normal(secs(.3)), 600) * np.exp(-np.linspace(0, 7, secs(.3)))
    add(rk, start["collapse"] + .2 + k * .16, 1.2)

# cough in the dark
for k, dt in enumerate((0.25, 0.6)):
    c = bp(rng.standard_normal(secs(.22)), 300, 1800) * np.exp(-np.linspace(0, 5, secs(.22)))
    add(c, start["black"] + dt, .55)

# flashlight clicks (flicker) then on
for dt in (0.15, 0.45, 0.75):
    ck = hp(rng.standard_normal(secs(.015)), 3000) * np.exp(-np.linspace(0, 6, secs(.015)))
    add(ck, start["flashon"] + dt, .9)

# water drips in the cave
for k in range(26):
    at = start["flashon"] + 1.5 + rng.uniform(0, TOTAL - start["flashon"] - 4)
    f = rng.uniform(1300, 2100); n = secs(.25); x = np.arange(n) / SR
    d = np.sin(2 * np.pi * (f + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 22)
    add(d, at, .07); add(d, at + .18, .025)

# heartbeat and growl in the final scene
g0 = start["growl"]
for k in range(8):
    for off, gg in ((0, 1), (.22, .7)):
        n = secs(.18); x = np.arange(n) / SR
        add(np.sin(2 * np.pi * 50 * x) * np.exp(-x * 25), g0 + .3 + k * .85 + off, .6 * gg)
gn = secs(2.6)
growl = bp(rng.standard_normal(gn), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(gn) / SR)) * env(gn, .3, .5)
add(growl, g0 + .9 + 1.6, 1.4)

# whoosh into the title and a low hit on the end card
n = secs(.8)
add(bp(rng.standard_normal(n), 300, 3000) * np.linspace(0, 1, n) ** 2, start["title"] - .6, .25)
n = secs(3)
add(np.sin(2 * np.pi * 40 * np.arange(n) / SR) * np.exp(-np.linspace(0, 3, n)), start["end"], .7)
add(lp(rng.standard_normal(n), 200) * np.exp(-np.linspace(0, 4, n)), start["end"], 1.2)

def tick(at, g):
    n = secs(.03); x = hp(rng.standard_normal(n), 2500) * np.exp(-np.linspace(0, 9, n))
    add(x, at, g)
tt0 = start["city"]
while tt0 < start["storm"]: tick(tt0, .22); tt0 += .5
tt0 = start["storm"]
while tt0 < start["inside"]: tick(tt0, .3); tt0 += .25
tt0 = start["black"] + .5
while tt0 < start["end"]: tick(tt0, .16); tt0 += 1.0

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
