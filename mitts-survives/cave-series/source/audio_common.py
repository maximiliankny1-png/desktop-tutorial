"""Shared narration + sound helpers for the part-aware builds (Part 4 on).

A part's build_audio.py defines SCENES, calls build(...) to voice them and get the timeline,
adds its own sound design with the helpers, then calls finish().
Lines are (text, speed, semitones) or (text, speed, semitones, voice) for a character voice.
"""
import json, os, wave
import numpy as np
from scipy.signal import butter, lfilter
import soundfile as sf
import librosa

SR = 44100
rng = np.random.default_rng(3)
_K = None

def tts(text, speed, semis, path, voice="am_michael"):
    global _K
    if not os.path.exists(path):
        if _K is None:
            from kokoro_onnx import Kokoro
            _K = Kokoro("/tmp/claude-0/tts/kokoro-v1.0.onnx", "/tmp/claude-0/tts/voices-v1.0.bin")
        r = 2 ** (semis / 12)
        a, sr = _K.create(text, voice=voice, speed=speed / r, lang="en-us")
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

class Mix:
    def __init__(self, here, scenes, part, voted, vote):
        os.makedirs(os.path.join(here, "vo"), exist_ok=True)
        self.here = here
        timeline, self.voice_clips, t = [], [], 0.0
        for i, sc in enumerate(scenes):
            lead = sc.get("lead", 0.22); cur = lead; caps = []
            for j, line in enumerate(sc["vo"]):
                text, speed, semis = line[:3]; voice = line[3] if len(line) > 3 else "am_michael"
                clip = tts(text, speed, semis, os.path.join(here, "vo", f"{i:02d}_{j}.wav"), voice)
                dur = len(clip) / SR
                self.voice_clips.append((t + cur, clip * (0.85 if voice != "am_michael" else 1)))
                parts = chunks(text); total = sum(len(p) for p in parts); c0 = cur
                for p in parts:
                    d = dur * len(p) / total
                    caps.append(dict(text=p, start=round(c0, 3), end=round(c0 + d, 3), who=None if voice == "am_michael" else voice)); c0 += d
                cur += dur + sc.get("gap", 0.16)
            dur = max(sc.get("min", 0), cur + sc.get("tail", 0.25))
            timeline.append(dict(id=sc["id"], start=round(t, 3), dur=round(dur, 3), caps=caps, tip=sc.get("tip")))
            t += dur
        self.total = t
        json.dump(dict(total=t, part=part, voted=voted, vote=vote, scenes=timeline), open(os.path.join(here, "timeline.json"), "w"), indent=1)
        self.start = {s["id"]: s["start"] for s in timeline}
        self.dur = {s["id"]: s["dur"] for s in timeline}
        self.caps = {s["id"]: s["caps"] for s in timeline}
        self.N = int(t * SR) + SR
        self.mix = np.zeros(self.N)
        tt = np.arange(self.N) / SR
        drone = (np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 82.4 * tt) + .3 * np.sin(2 * np.pi * 103.8 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt))
        self.mix += drone * 0.035
        for sc in timeline:
            print(sc["id"], sc["start"], sc["dur"])
        print("total %.2fs" % t)

    def cap(self, scid, word):
        return [c for c in self.caps[scid] if word in c["text"]][0]
    def add(self, x, at, gain=1.0):
        i = int(at * SR)
        if i >= self.N: return
        x = x[: self.N - i]; self.mix[i:i + len(x)] += x * gain

    def finish(self):
        voice = np.zeros(self.N)
        for at, clip in self.voice_clips:
            i = int(at * SR); voice[i:i + len(clip)] += clip[: self.N - i]
        m = self.mix * 0.9 + voice
        m /= max(1e-9, np.max(np.abs(m))) / 0.92
        st = np.stack([m, m], 1)
        with wave.open(os.path.join(self.here, "audio.wav"), "w") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((st * 32767).astype(np.int16).tobytes())

def secs(s): return int(s * SR)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), "high"); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return lfilter(b, a, x)
def env(n, a=0.05, r=0.5):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def noise(n): return rng.standard_normal(n)

# ---- reusable sounds (each returns a signal; place it with Mix.add) ----
def click(): n = secs(.04); return hp(noise(n), 1800) * np.exp(-np.linspace(0, 10, n))
def step(): n = secs(.09); return lp(noise(n), 700) * np.exp(-np.linspace(0, 6, n))
def thump(f=50, d=2.0, k=3.5): n = secs(d); return np.sin(2 * np.pi * f * np.arange(n) / SR) * np.exp(-np.linspace(0, k, n))
def rumble(d=2.0, k=3.0, f=120): n = secs(d); return lp(noise(n), f) * np.exp(-np.linspace(0, k, n))
def swell(d, f=200): n = secs(d); return lp(noise(n), f) * np.linspace(0, 1, n) ** 2
def whoosh(d=.8): n = secs(d); return bp(noise(n), 300, 3000) * np.linspace(0, 1, n) ** 2
def pop(): n = secs(.18); x = np.arange(n) / SR; return np.sin(2 * np.pi * (880 + 2400 * x) * x) * np.exp(-x * 14)
def sting(d=1.6, k=2.2):
    n = secs(d); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 233 * x) + .5 * np.sin(2 * np.pi * 466 * x)) * np.exp(-x * k) * (1 + .3 * np.sin(2 * np.pi * 7 * x))
def growl(d):
    n = secs(d); x = np.arange(n) / SR
    return bp(noise(n), 70, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) * env(n, .3, .4)
def heartbeat(m, t0, t1, g=.45, period=.85):
    k = t0
    while k < t1:
        for off, gg in ((0, 1), (.22, .7)):
            n = secs(.18); x = np.arange(n) / SR; m.add(np.sin(2 * np.pi * 50 * x) * np.exp(-x * 25), k + off, g * gg)
        k += period
def drip(f=None):
    f = f or rng.uniform(1300, 2100); n = secs(.25); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 600 * np.exp(-x * 40)) * x) * np.exp(-x * 22)
def drips(m, t0, t1, count=30, g=.06):
    for _ in range(count):
        at = rng.uniform(t0, t1); d = drip(); m.add(d, at, g); m.add(d, at + .18, g / 3)
def ticks(m, t0, t1, g=.15):
    k = t0
    while k < t1:
        n = secs(.03); m.add(hp(noise(n), 2500) * np.exp(-np.linspace(0, 9, n)), k, g); k += 1.0
def footsteps(m, t0, t1, every=.42, g=.5):
    k = t0
    while k < t1: m.add(step(), k, g); k += every
def scrape(d=1.6):
    n = secs(d); x = np.arange(n) / SR
    am = np.clip(np.sin(2 * np.pi * 3.1 * x) + .4 * np.sin(2 * np.pi * 7.7 * x), 0, None)
    return bp(noise(n), 250, 1800) * am * env(n, .1, .4)
def squeak(d=.25):
    n = secs(d); x = np.arange(n) / SR; f = 3200 + 900 * np.sin(2 * np.pi * 9 * x)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .02, .1)
def lap(d):
    n = secs(d); x = np.arange(n) / SR
    am = np.clip(np.sin(2 * np.pi * 3.6 * x), 0, None) ** 4
    return bp(noise(n), 500, 2500) * am
def jingle():
    n = secs(.5); x = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * x + p) for f, p in ((3100, 0), (4170, 1), (5230, 2))) * np.exp(-x * 9) / 3
def end_hit(m, at):
    m.add(thump(40, 3, 3), at, .7); m.add(rumble(3, 4, 200), at, 1.2)
def recap_open(m, at):
    m.add(thump(50, 2.0, 3.5), at + .2, .6)
def voted_pop(m, at): m.add(pop(), at, .3)
def title_hit(m, at):
    m.add(whoosh(.8), at - .6, .25); m.add(thump(45, 1.5, 4), at, .6)
