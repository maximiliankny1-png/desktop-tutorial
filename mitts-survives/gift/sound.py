"""Sound for HARBOR STATION (from THE ROAD TO THE SEA (built on The Haven's mixer): voices (Chatterbox clips) + synthesized ambience, score pad, transitions, footsteps, text-triggered SFX.
python3 sound.py out.wav [events.json]      (needs timeline.json; events.json comes from `node render.js events`)"""
import json, os, re, sys
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
TL = json.load(open(os.path.join(HERE, "timeline.json")))
EV = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
N = int((TL["total"] + 1.5) * SR); rng = np.random.default_rng(11)
def lp(x, f, o=2): b, a = butter(o, min(.99, f / (SR / 2)), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, max(.001, f / (SR / 2)), 'high'); return lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = butter(o, [f0 / (SR / 2), min(.99, f1 / (SR / 2))], 'band'); return lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def tt(d): return np.arange(int(d * SR)) / SR
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def env(d, a, dec): t = tt(d); return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / dec)
def swell(d, pk=.5): t = np.linspace(0, 1, int(d * SR)); return np.sin(np.pi * np.clip(t / (pk * 2), 0, .5) * 1.0) ** 2 * np.where(t < pk, 1, np.cos((t - pk) / (1 - pk) * np.pi / 2) ** 2)
def whoosh(d, f0, f1):
    n = noise(d); y = np.zeros_like(n); st = 20
    for k in range(st):
        a, b = int(k / st * len(n)), int((k + 1) / st * len(n)); f = f0 * (f1 / f0) ** (k / st); y[a:b] = bp(n, max(60, f * .6), min(SR / 2 - 200, f * 1.7))[a:b]
    return y * swell(d, .55)
def thump(f=55, d=.8, dec=.25): return sine(f, d) * env(d, .002, dec)
mix_sfx = np.zeros(N); mix_amb = np.zeros(N); mix_mus = np.zeros(N); mix_voc = np.zeros(N)
def put(buf, t0, x, g=1.0):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0: return
    a = max(0, -i); x = x[a:]; i = max(0, i); x = x[: N - i]; buf[i:i + len(x)] += x * g
# ------------------------------------------------------------------ voices
VG = {"Q": .9, "N": 1.0, "M": 1.0, "T": .95, "O": 1.0, "P": 1.0, "R": .9, "H": .85, "X": .9, "K": 1.0}
voice_env = np.zeros(N)
for sc in TL["scenes"]:
    for l in sc["lines"]:
        if l["w"] == "-" or "wav" not in l: continue
        y, sr = sf.read(os.path.join(HERE, l["wav"])); y = y.astype(np.float32)
        y = librosa.resample(y, orig_sr=sr, target_sr=SR)
        if l["w"] == "R": y = np.tanh(bp(y, 380, 3300) * 2.6) * .85 + .012 * noise(len(y) / SR)       # small-speaker radio
        if l["w"] == "H": q = np.round(bp(y, 300, 3600) * 14) / 14; y = np.tanh(q * 2.2) * .8 * (1 + .25 * np.sin(2 * np.pi * 55 * tt(len(y) / SR))) + .02 * noise(len(y) / SR)  # automatic message
        if l["w"] == "Q":   # Theo through the fish-market horn: narrow band, overdriven, long slap echo off the warehouses
            y = np.tanh(bp(y, 500, 2600) * 3.2) * .8; e = np.zeros(len(y) + int(.75 * SR)); e[:len(y)] += y; e[int(.28 * SR):int(.28 * SR) + len(y)] += .32 * y; e[int(.62 * SR):int(.62 * SR) + len(y)] += .16 * lp(y, 1800); y = e
        if l["w"] == "X":   # the Pale through the radio: a little lower (resample trick, -1.4 st), thin speaker, a cold echo
            y = librosa.resample(y, orig_sr=SR, target_sr=int(SR * 2 ** (1.4 / 12))); y = np.tanh(bp(y, 300, 2800) * 2.2) * .8
            e = np.zeros(len(y) + int(.32 * SR)); e[:len(y)] += y; e[int(.32 * SR):] += .38 * y; y = e + .02 * hp(noise(len(e) / SR), 2000)
        put(mix_voc, l["start"], y, VG.get(l["w"], 1)); a = int(l["start"] * SR); voice_env[a:a + len(y)] = np.maximum(voice_env[a:a + len(y)], 1)
duck = 1 - .45 * lp(voice_env, 3, 1).clip(0, 1)
# ------------------------------------------------------------------ ambience per set
def rail_clack(d, per=.55):   # wheels over rail joints: a double click every joint
    t = tt(d); clk = np.zeros(len(t)); k = 0
    while k * per < d:
        for j, dt_ in enumerate((0, .09)):
            a = int((k * per + dt_) * SR); b = min(len(t), a + int(.05 * SR))
            if a < len(t): clk[a:b] += (hp(noise(.05), 900) * env(.05, .001, .012))[: b - a] * (.5 if j else .7)
        k += 1
    return clk
def amb(kind, d):
    t = tt(d); o = np.zeros(len(t))
    if kind == "basement": o = lp(noise(d), 260) * .35 + sine(58, d) * .05 + (sine(116, d) * .02)
    elif kind in ("street", "rest"): w = lp(noise(d), 900) * (.12 + .05 * np.sin(t * .3)); o = w * .9 + sine(70, d) * .015
    elif kind == "underpass": o = lp(noise(d), 420) * .3 + sine(48, d) * .06 * (1 + .3 * np.sin(t * .4))
    elif kind in ("stadium", "field"): o = lp(noise(d), 600) * .1 + sine(60, d) * .03 + hp(noise(d), 4000) * .004 * (1 + np.sin(t * 3))
    elif kind == "infirmary": o = sine(50, d) * .03 + lp(noise(d), 300) * .1
    elif kind == "gen": o = (sine(60, d) * .12 + sine(120, d) * .08 + sine(180, d) * .04) * (1 + .1 * np.sin(t * 9)) + lp(noise(d), 700) * .12
    elif kind == "depot": o = lp(noise(d), 700) * (.13 + .06 * np.sin(t * .23)) + sine(65, d) * .015
    elif kind == "radioroom": o = hp(lp(noise(d), 3000), 800) * .03 + sine(50, d) * .02
    elif kind in ("skyline", "title", "end"): o = lp(noise(d), 500) * .12 + sine(55, d) * .04
    elif kind == "road": eng = (sine(46, d) + .6 * sine(92, d) + .3 * sine(138, d)) * (1 + .08 * np.sin(t * 7)) * .07; o = eng + lp(noise(d), 1200) * .16 + bp(noise(d), 200, 600) * .05   # engine + tyre roar + wind
    elif kind == "station": o = lp(noise(d), 800) * (.08 + .04 * np.sin(t * .4)) + sine(62, d) * .012
    elif kind == "camp": o = lp(noise(d), 500) * .07 + (np.sin(2 * np.pi * 4400 * t) * (np.sin(2 * np.pi * 13 * t) > .6)) * .018 + hp(noise(d), 1500) * (rng.random(len(t)) > .9996) * 2.5 * .4
    elif kind == "bridge": o = lp(noise(d), 600) * (.2 + .12 * np.sin(t * .5)) + bp(noise(d), 900, 1600) * .03 * (1 + np.sin(t * .9))   # mountain wind, a whistle in the steel
    elif kind == "rail": o = rail_clack(d) * .5 + lp(noise(d), 900) * .12
    elif kind == "sea": o = lp(noise(d), 700) * (.15 + .12 * (np.sin(2 * np.pi * t / 6.5) * .5 + .5) ** 2) + hp(lp(noise(d), 5000), 2000) * .015
    elif kind in ("hill", "dock", "pier", "town"):
        sw = (np.sin(2 * np.pi * t / 7.5) * .5 + .5) ** 2; g = {"hill": .6, "town": .45, "dock": .8, "pier": 1.2}[kind]
        o = (lp(noise(d), 600) * (.08 + .1 * sw) + hp(lp(noise(d), 5000), 1800) * .012 * sw) * g + lp(noise(d), 300) * .06 * (kind == "hill")
        if kind in ("dock", "pier"): o += bp(noise(d), 300, 900) * .02 * (np.sin(2 * np.pi * t / 2.3) > .7)   # water slapping the piles
    elif kind == "hut": o = lp(noise(d), 350) * .1 * (1 + .5 * np.sin(2 * np.pi * t / 7.5)) + lp(noise(d), 1200) * .015
    elif kind == "office": o = lp(noise(d), 300) * .08 + hp(lp(noise(d), 3000), 800) * .012 + sine(50, d) * .015
    elif kind == "hull": o = (sine(41, d) + .6 * sine(82, d) + .3 * sine(123, d)) * .07 * (1 + .06 * np.sin(t * 4)) + lp(noise(d), 260) * .14 + hp(noise(d), 2500) * (rng.random(len(t)) > .99985) * 1.2 * .3   # engine through the steel, drips
    elif kind == "wheel": o = (sine(41, d) + .5 * sine(82, d)) * .035 + lp(noise(d), 500) * .07 + hp(lp(noise(d), 3000), 900) * .006
    elif kind == "lock": sw = (np.sin(2 * np.pi * t / 8) * .5 + .5) ** 2; o = lp(noise(d), 500) * (.07 + .06 * sw) + bp(noise(d), 300, 900) * .015 * (np.sin(2 * np.pi * t / 2.7) > .75) + (sine(41, d) + .5 * sine(82, d)) * .025
    elif kind in ("snowfield", "icedown"): sw = (np.sin(2 * np.pi * t / 9) * .5 + .5) ** 2; o = lp(noise(d), 500) * (.09 + .1 * sw) + bp(noise(d), 700, 1400) * .025 * sw
    elif kind == "shop": o = lp(noise(d), 300) * .07 + bp(noise(d), 500, 1100) * .02 * (1 + np.sin(t * .4)) + hp(noise(d), 3000) * (rng.random(len(t)) > .9998) * .8
    elif kind == "pinecamp": o = lp(noise(d), 400) * .06 + hp(noise(d), 1500) * (rng.random(len(t)) > .9994) * 2.2 * .4 + lp(noise(d), 180) * .08
    elif kind == "wall": o = lp(noise(d), 600) * (.1 + .05 * np.sin(t * .3)) + sine(100, d) * .012 + sine(50, d) * .01
    elif kind == "deck": o = (sine(41, d) + .5 * sine(82, d)) * .05 * (1 + .05 * np.sin(t * 5)) + lp(noise(d), 700) * (.1 + .05 * np.sin(2 * np.pi * t / 6)) + hp(noise(d), 3000) * .005
    return o * (.4 + .6 * np.minimum(1, np.minimum(t, d - t) / .6))
for sc in TL["scenes"]:
    seq = [(sc["start"], sc["set"])]
    for l in sc["lines"]:
        if l.get("set2") and l["set2"] != seq[-1][1]: seq.append((l["start"] - .06, l["set2"]))
    for k, (t0, s) in enumerate(seq):
        t1 = seq[k + 1][0] if k + 1 < len(seq) else sc["start"] + sc["dur"]; put(mix_amb, t0 - .2, amb(s, t1 - t0 + .4), 1.0)
    if sc["set"] == "field" or any(l.get("set2") == "field" for l in sc["lines"]):
        if sc["id"] in ("night", "signal"):  # crickets + fire crackle
            d = sc["dur"]; cr = (np.sin(2 * np.pi * 4600 * tt(d)) * (np.sin(2 * np.pi * 14 * tt(d)) > .6)) * .02; put(mix_amb, sc["start"], cr); put(mix_amb, sc["start"], hp(noise(d), 1500) * (rng.random(int(d * SR)) > .9996) * 3, .4)
# ------------------------------------------------------------------ score: a slow pad that follows the mood of each scene
CH = {"warm": [(57, 64, 69), (53, 60, 65), (48, 55, 64), (55, 62, 67)], "calm": [(57, 60, 64), (53, 57, 60), (55, 59, 62), (52, 55, 59)],
      "tense": [(57, 60, 64), (56, 60, 65), (53, 57, 62), (55, 58, 61)], "ominous": [(45, 52, 57), (46, 52, 58), (43, 50, 55), (45, 51, 57)]}
def pad(mood, d):
    t = tt(d); o = np.zeros(len(t)); ch = CH.get(mood, CH["calm"]); seglen = 9.0
    for k in range(int(d // seglen) + 1):
        a, b = int(k * seglen * SR), min(len(t), int((k + 1) * seglen * SR)); c = ch[k % 4]; tt_ = t[a:b]; ev = np.minimum(1, np.minimum((tt_ - tt_[0]) / 2.5, (tt_[-1] - tt_) / 2.5 + .3))
        for n in c: f = 440 * 2 ** ((n - 69) / 12); o[a:b] += (np.sin(2 * np.pi * f * tt_) + .35 * np.sin(2 * np.pi * f * 2.003 * tt_) + .2 * np.sin(2 * np.pi * f * .5 * tt_)) * ev * .05
    o = lp(o, 1400) * (1 + .12 * np.sin(2 * np.pi * (.12 if mood in ("calm", "warm") else .35) * t))
    if mood == "ominous": o += lp(sine(36, d) * (.5 + .5 * np.sin(2 * np.pi * .08 * t)), 120) * .09
    return o * np.minimum(1, np.minimum(t, d - t) / 1.5)
for sc in TL["scenes"]:
    if sc["id"] in ("title",): continue
    m = {"glad": "warm", "panic": "ominous", "weak": "calm", "whisper": "tense"}.get(sc["mood"], sc["mood"]); put(mix_mus, sc["start"], pad(m, sc["dur"] + .5), 1.0)
# per-line emphasis: heartbeat under panic/ominous lines, soft pulse under tense
for sc in TL["scenes"]:
    for l in sc["lines"]:
        if l["mood"] in ("panic", "ominous", "tense") and l["w"] != "-" and (l["end"] - l["start"]) > 1.2:
            bpm = 118 if l["mood"] == "panic" else 74; per = 60 / bpm; t = l["start"]
            while t < l["end"]:
                put(mix_sfx, t, thump(50, .3, .07), .22 if l["mood"] == "panic" else .13); put(mix_sfx, t + per * .28, thump(46, .25, .06), .13 if l["mood"] == "panic" else .08); t += per
# ------------------------------------------------------------------ sound effects
def click(d=.03): return hp(noise(d), 2500) * env(d, .0005, .006)
def growl(d=1.2): t = tt(d); n = lp(noise(d), 380) * (.6 + .4 * np.sin(2 * np.pi * 26 * t)) * np.sin(np.pi * np.linspace(0, 1, len(t))); return n + sine(70, d) * .2 * np.sin(np.pi * np.linspace(0, 1, len(t)))
def clang(d=1.6): t = tt(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((410, .6), (983, .35), (1560, .22), (2310, .12))) * .3 + hp(noise(d), 3000) * env(d, .0005, .02)
def squeak(d=.4): t = tt(d); f = 1500 + 900 * np.sin(2 * np.pi * 5 * t) * np.exp(-t * 3); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * .3
def step(run, surface):
    if surface == "snow": d = .16; return bp(noise(d), 900, 4200) * env(d, .004, .05) * (1 + .6 * (rng.random(int(d * SR)) > .7)) * (.8 if run else .5)
    d = .12; x = lp(noise(d), 900 if surface != "cloth" else 450) * env(d, .002, .025) * (.9 if run else .55); x += hp(noise(d), 3500) * env(d, .0005, .008) * .2 * (surface == "gravel"); return x
for e in EV:
    t, ty, nm = e["t"], e["type"], e.get("name")
    if ty == "trans":
        if nm in ("iris", "blackiris"): put(mix_sfx, t, whoosh(.9, 300, 2200), .22)
        elif nm == "tunnel": put(mix_sfx, t, whoosh(.85, 250, 4200), .4); put(mix_sfx, t + .32, thump(70, .5, .12), .5)
        elif nm == "slam": put(mix_sfx, t, noise(.3) * env(.3, .001, .08), .35); put(mix_sfx, t, thump(44, 1.1, .35), .7)
        elif nm == "whip": put(mix_sfx, t, whoosh(.3, 500, 3800), .3)
        elif nm == "punch": put(mix_sfx, t, thump(60, .4, .1), .4)
        elif nm in ("white", "amber"): put(mix_sfx, t, whoosh(.7, 800, 5000), .22)
        elif nm == "zoomout": put(mix_sfx, t, whoosh(.9, 2000, 300), .25)
    elif ty == "card":
        put(mix_sfx, t, (sine(660, .3) + .4 * sine(990, .3)) * env(.3, .002, .08), .16); put(mix_sfx, t, hp(noise(.25), 1500) * env(.25, .01, .06), .09)
    elif ty == "fx":
        if nm == "static": put(mix_sfx, t, hp(lp(noise(1.6), 4500), 600) * env(1.6, .02, .5) * (.5 + .5 * (rng.random(int(1.6 * SR)) > .5)), .22)
        elif nm == "hit": put(mix_sfx, t, thump(48, 1.2, .35), .8); put(mix_sfx, t, noise(.3) * env(.3, .001, .07), .3)
        elif nm == "dark": put(mix_sfx, t, thump(40, 1.5, .5), .7); put(mix_sfx, t, whoosh(1.2, 1500, 200), .25)
        elif nm == "squeak": put(mix_sfx, t, squeak(), .5)
        elif nm == "lights": put(mix_sfx, t, whoosh(1.5, 200, 3000), .4); put(mix_sfx, t + .2, thump(55, 1, .3), .6)
        elif nm == "lightsout":   # four floodlight banks die one after another, the hum winding down
            for k in range(4): put(mix_sfx, t + .6 + k * 1.0, thump(48, 1.0, .3), .7); put(mix_sfx, t + .6 + k * 1.0, hp(noise(.12), 2500) * env(.12, .001, .03), .3)
            d = 4.6; f = np.linspace(120, 30, int(d * SR)); put(mix_sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(.6, 0, int(d * SR)), .25)
        elif nm == "dim": d = 6.0; f = np.linspace(220, 80, int(d * SR)); put(mix_sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(.25, 0, int(d * SR)), .2)
        elif nm == "brake": put(mix_sfx, t, click(.05) * 4, .5); put(mix_sfx, t + .1, sine(55, 3) * swell(3, .2) * .3, .4)
        elif nm == "dawn": [put(mix_sfx, t + .8 + k * .7, np.sin(2 * np.pi * np.cumsum(np.linspace(2800, 3600, int(.14 * SR))) / SR) * env(.14, .01, .05), .12) for k in range(6)]
        elif nm == "drop": put(mix_sfx, t, thump(70, .6, .15), .7)
        elif nm == "cough": [put(mix_sfx, t + 2.8 + k * .45, thump(75, .3, .08), .6) for k in range(2)]
        elif nm == "steps": [put(mix_sfx, t + 1.2 + k * (1.1 - min(.75, k * .03)) + rng.random() * .2, step(0, "gravel"), min(.32, .08 + k * .012)) for k in range(26)]
        elif nm == "gull":
            for k in range(3):
                d = .55; f = np.linspace(2300, 1500, int(d * SR)) * (1 + .08 * np.sin(2 * np.pi * 30 * tt(d))); put(mix_sfx, t + .9 + k * .6, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .03, .2), .2 - k * .05)
        elif nm == "wave":
            for k in range(3 if any(abs(l["start"] - t) < .3 and l["t"].startswith("One.") for sc in TL["scenes"] for l in sc["lines"]) else 1):
                d = 3.0; put(mix_sfx, t + .6 + k * 2.6, lp(noise(d), 2500) * swell(d, .18), .7); put(mix_sfx, t + .6 + k * 2.6, thump(45, 1.2, .4), .5)
        elif nm == "engine":
            d = 9.0; tt_ = tt(d); put(mix_sfx, t + .5, (sine(38, d) + .6 * sine(76, d) + .4 * np.sign(np.sin(2 * np.pi * 9.5 * tt_)) * .3) * swell(d, .7) * .5 + lp(noise(d), 400) * swell(d, .7) * .2, .5)
        elif nm in ("knock", "clink"): pass   # placed on the words below
        elif nm == "blackout": put(mix_sfx, t + .8, thump(38, 2.5, .8), .9); put(mix_sfx, t + .8, whoosh(1.6, 1200, 100), .3)
    elif ty == "step":
        sf_ = "snow" if e.get("set") in ("snowfield", "icedown", "pinecamp", "wall", "field", "stadium", "rail", "deck") and TL["scenes"][0]["id"] == "eve" else "cloth" if e.get("set") == "underpass" else "gravel" if e.get("set") in ("street", "depot") else "stone"
        put(mix_sfx, t, step(e["run"], sf_), .3 if e["who"] != "B" else .12)
# text-triggered effects (offset from the start of the matching word)
def word_t(l, pat):
    for w in l["words"]:
        if re.search(pat, w["w"], re.I): return w["s"]
    return l["start"]
for sc in TL["scenes"]:
    for l in sc["lines"]:
        tx = l["t"].lower()
        if "growl" in tx: put(mix_sfx, word_t(l, "growl"), growl(), .5)
        if "cough" in tx: put(mix_sfx, word_t(l, "cough"), lp(noise(.35), 900) * env(.35, .01, .08) * (1 + 3 * sine(190, .35)), .6)
        if "hammer" in tx: [put(mix_sfx, word_t(l, "hammer") + .5 + k * .45, clang(), .45 - k * .03) for k in range(5)]
        if "generator coughs" in tx:
            [put(mix_sfx, word_t(l, "coughs") + k * .35, thump(75, .3, .08), .6) for k in range(3)]
            if "roars" in tx: put(mix_sfx, word_t(l, "roars"), (sine(60, 3) + .5 * sine(120, 3) + lp(noise(3), 800) * .6) * swell(3, .1), .55)
            else: [put(mix_sfx, word_t(l, "twice") + k * .5, thump(68, .4, .1), .55) for k in range(2)]
        if "scrapes" in tx: put(mix_sfx, word_t(l, "scrapes"), hp(lp(noise(.5), 3500), 800) * env(.5, .03, .15), .35)
        if "squeal" in tx: put(mix_sfx, word_t(l, "squeal"), squeak(.5), .45)
        if "screams" in tx: put(mix_sfx, word_t(l, "screams"), squeak(.6), .5)
        if "slides" in tx and "cloud" in tx: put(mix_sfx, word_t(l, "slides"), whoosh(1.4, 300, 120), .3)
        if "gate grinds" in tx or "chains rattle" in tx: [put(mix_sfx, word_t(l, "chains") + k * .12, click(.05) * 3, .4) for k in range(10)]; put(mix_sfx, word_t(l, "grinds"), lp(noise(2.0), 500) * swell(2.0, .4), .6)
        if "radio crackles" in tx: put(mix_sfx, l["start"], hp(lp(noise(1.2), 4000), 700) * env(1.2, .01, .4), .25)
        if "barks" in tx: put(mix_sfx, word_t(l, "barks"), lp(noise(.18), 1800) * env(.18, .004, .05) * 2, .5)
        if "tears" in tx: put(mix_sfx, word_t(l, "tears"), hp(noise(.5), 1200) * env(.5, .02, .18), .3)
        if "knock" in tx and "door" in tx: [put(mix_sfx, word_t(l, "knock") + .6 + k * .42, lp(noise(.2), 700) * env(.2, .001, .03) * 2 + thump(90, .2, .04), .55) for k in range(3)]
        if tx.startswith("and roars"): put(mix_sfx, l["start"], (sine(60, 3.5) + .5 * sine(120, 3.5) + lp(noise(3.5), 800) * .6) * swell(3.5, .1), .6)
        if "turns the key" in tx or "slams the bus into gear" in tx: put(mix_sfx, word_t(l, "key|gear"), (sine(48, 2.5) + .5 * sine(96, 2.5) + lp(noise(2.5), 700) * .5) * swell(2.5, .25), .45)
        if "bolt snaps" in tx: put(mix_sfx, word_t(l, "snaps"), clang(1.2), .7); put(mix_sfx, word_t(l, "scream"), squeak(.9) + hp(noise(.9), 1800) * env(.9, .01, .3) * .3, .6)
        if "pump handle" in tx or "up, down" in tx: [put(mix_sfx, l["start"] + k * .9, squeak(.3), .12) for k in range(int((l["end"] - l["start"]) / .9))]
def words_t(l, pat): return [w["s"] for w in l["words"] if re.search(pat, w["w"], re.I)]
def knock1(): return lp(noise(.2), 650) * env(.2, .001, .03) * 2 + thump(95, .2, .04)
for sc in TL["scenes"]:
    for l in sc["lines"]:
        tx = l["t"].lower()
        if "clink" in tx: [put(mix_sfx, w + .05, sum(np.sin(2 * np.pi * f * tt(.5)) * np.exp(-tt(.5) / dd) for f, dd in ((2900, .12), (4100, .08), (5300, .05))) * .4, .4) for w in words_t(l, "clink")]
        if "clack" in tx: [put(mix_sfx, w, click(.1) * 4 + thump(180, .1, .02), .45) for w in words_t(l, "clack")]
        if "slides the bolt" in tx: put(mix_sfx, word_t(l, "bolt"), hp(noise(.4), 1500) * env(.4, .02, .12) + clang(.4) * .3, .35)
        if "pulls the lever" in tx or "shutter lever" in tx: put(mix_sfx, word_t(l, "lever"), clang(.6) * .5 + np.pad(thump(120, .2, .04), (0, int(.4 * SR))), .45)
        if "pinches out" in tx: put(mix_sfx, word_t(l, "pinches"), hp(noise(.15), 3000) * env(.15, .005, .04), .2)
        if "lights a candle" in tx: put(mix_sfx, word_t(l, "lights"), hp(noise(.5), 2000) * env(.5, .01, .15), .25)
        if "something knocks" in tx: [put(mix_sfx, word_t(l, "knocks") + .3 + k * .35, knock1(), .5) for k in range(3)]
        if tx.startswith("three short. three long"):   # S O S on the hull plate, in time with the words
            ws = l["words"]; a0 = ws[0]["s"]; per = (l["end"] - a0) / 9.6; t_ = a0
            for k, g in enumerate((.32, .32, .32, .7, .7, .7, .32, .32, .32)): put(mix_sfx, t_, knock1(), .55); t_ += per * (1.5 if g > .5 else .8) + (per * .9 if k in (2, 5) else 0)
        if "seagull screams" in tx: pass
        if "loudspeaker crackles" in tx or "loudspeaker booms" in tx or "static comes out of the horn" in tx: put(mix_sfx, word_t(l, "crackles|booms|static"), hp(lp(noise(2.2), 3000), 500) * swell(2.2, .2), .18)
# ------------------------------------------------------------------ THE RIVER: knocks, taps, the horn, the screech, the doors of Greyford
def knock_seq(t0, n=3, per=.42, g=.55):
    for k in range(n): put(mix_sfx, t0 + k * per, knock1(), g)
def ship_horn(d=4.5):
    t = tt(d); f = 98 * (1 - .01 * np.exp(-t * 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * h) / h ** .8 for h in range(1, 9)) * swell(d, .08) * .35; return lp(x, 1400) + lp(noise(d), 300) * .04 * swell(d, .1)
def screech(d=2.4):
    t = tt(d); f = 1150 + 260 * np.sin(2 * np.pi * 1.7 * t) * np.exp(-t) + 120 * np.sin(2 * np.pi * 23 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .5 * np.sin(1.51 * ph) + .3 * np.sin(2.7 * ph)) * swell(d, .15) * .25 + hp(noise(d), 2500) * .05 * swell(d, .2)
def door_bang(): d = 1.6; x = thump(52, d, .3) * .8 + lp(noise(d), 1200) * env(d, .001, .06) * .9; e = np.zeros(len(x) + int(.5 * SR)); e[:len(x)] += x; e[int(.35 * SR):int(.35 * SR) + len(x)] += .3 * lp(x, 800); return e
def creak(d=1.0): t = tt(d); f = 180 + 60 * np.sin(2 * np.pi * 1.3 * t); return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * lp(noise(d), 900) * .25 * np.sin(np.pi * t / d) + lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 600) * .08 * np.sin(np.pi * t / d)
def tap(): return hp(noise(.08), 1800) * env(.08, .0005, .012) * 1.5 + thump(320, .08, .015) * .5
for e in EV:
    if e.get("type") == "fx":
        nm, t = e["name"], e["t"]
        if nm == "bang": put(mix_sfx, t + .2, door_bang(), .8)
        elif nm == "horn": put(mix_sfx, t + .3, ship_horn(5.0), .75); put(mix_sfx, t + 6.0, ship_horn(3.0), .6)
        elif nm == "screech": pass   # on the word below
for sc in TL["scenes"]:
    for l in sc["lines"]:
        tx = l["t"].lower()
        if "screech" in tx: put(mix_sfx, word_t(l, "screech"), screech(2.6), .7)
        if "clicks off" in tx: put(mix_sfx, word_t(l, "clicks"), click(.04) * 5 + thump(140, .04, .02), .5)
        if "ladder creaks" in tx or ("climb" in tx and "ladder" in tx): put(mix_sfx, word_t(l, "creaks|ladder"), creak(1.1), .35)
        if "tap. tap. tap" in tx: [put(mix_sfx, w, tap(), .6) for w in words_t(l, "^tap")]
        if "taps back" in tx: [put(mix_sfx, word_t(l, "taps") + .5 + k * .3, knock1(), .45) for k in range(3)]
        if "one single knock" in tx: put(mix_sfx, l["end"] + .1, knock1(), .7)
        if "knocks on the floor" in tx: knock_seq(word_t(l, "knocks"), 3, .35, .5)
        if "we can hear you breathing" in tx or "knocking starts" in tx or "whole town of greyford is knocking" in tx or "starts again behind them" in tx:
            t0 = l["start"] + .4
            while t0 < l["end"] + 1.5: put(mix_sfx, t0, knock1(), .35); t0 += .9 + rng.random() * .3
        if "fabric rips" in tx: put(mix_sfx, word_t(l, "rips"), hp(noise(.45), 1500) * env(.45, .01, .15), .45)
        if "rope ladder" in tx: put(mix_sfx, word_t(l, "throws"), whoosh(.6, 800, 2600), .3)
        if "round and round" in tx: [put(mix_sfx, l["start"] + k * .5, click(.06) * 3 + thump(160, .06, .02), .25) for k in range(int((l["end"] - l["start"]) / .5))]
        if "pours the whole thing" in tx: put(mix_sfx, word_t(l, "pours"), lp(noise(1.6), 700) * swell(1.6, .2) * (1 + .5 * np.sin(2 * np.pi * 9 * tt(1.6))), .25)
        if "something crackles" in tx: put(mix_sfx, word_t(l, "crackles"), hp(lp(noise(1.4), 4000), 700) * env(1.4, .01, .4), .3)
        if "barks" in tx: [put(mix_sfx, word_t(l, "barks") + k * .45, lp(noise(.18), 1800) * env(.18, .004, .05) * 2 + sine(420, .18) * env(.18, .004, .05), .5) for k in range(2)]
        if "slips" in tx: put(mix_sfx, word_t(l, "slips"), whoosh(.4, 1200, 300), .3); put(mix_sfx, word_t(l, "knee") , thump(70, .4, .08), .55)
        if "plank" in tx and "lays" in tx: put(mix_sfx, word_t(l, "plank") + .4, thump(110, .3, .05) + clang(.3) * .15, .4)
        if "door opens" in tx or "pulls the steel door" in tx: put(mix_sfx, word_t(l, "opens|pulls"), creak(1.4) + clang(1.4) * .2, .4)
        if "padlock" in tx and "snapped" in tx: put(mix_sfx, word_t(l, "snapped"), clang(.6), .3)
# ------------------------------------------------------------------ sting on frame one + the title whoosh
put(mix_sfx, 0.0, thump(40, 2.2, .7), 1.0); put(mix_sfx, 0.0, whoosh(1.4, 4000, 150), .35)
tl_ = next(sc for sc in TL["scenes"] if sc["id"] == "title"); put(mix_sfx, tl_["start"] - 3.0, whoosh(3.0, 250, 5800), .45); put(mix_sfx, tl_["start"] + .15, thump(46, 1.6, .5), .9)

# ------------------------------------------------------------------ SILENT NIGHT: the carol (Gruber, 1818, public domain), winter wind, ice, fire, gates
MEL = [(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),
       (69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(77,1.5),(74,.5),(71,1),(72,3),(76,3),(72,1.5),(67,.5),(64,1),(67,1.5),(65,.5),(62,1),(60,6)]
BASS = {64: 48, 67: 43, 62: 43, 65: 41, 60: 48, 69: 41, 71: 43, 72: 48, 74: 43, 76: 48, 77: 41}
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def carol(d, beat=.55, kind="choir", start_note=0, detune=0.0, semis=0.0):
    o = np.zeros(int(d * SR)); t0 = 0.0; i = start_note
    while t0 < d:
        n, b = MEL[i % len(MEL)]; dur = b * beat; f = hz(n + semis) * (1 + detune * (rng.random() - .5)); tt_ = tt(dur + .6)
        if kind == "box": x = (np.sin(2 * np.pi * f * tt_) + .3 * np.sin(2 * np.pi * 2 * f * tt_) + .12 * np.sin(2 * np.pi * 3.01 * f * tt_)) * np.exp(-tt_ / .5) * .22
        else:
            vib = 1 + .006 * np.sin(2 * np.pi * 5.2 * tt_); ph = 2 * np.pi * np.cumsum(f * vib) / SR; x = sum(np.sin(ph * h) * a for h, a in ((1, 1), (2, .45), (3, .25), (4, .12)))
            for dv in (.996, 1.004): x += .7 * np.sin(ph * dv)
            x = bp(x, 250, 1800) * np.minimum(1, np.minimum(tt_ / .12, np.maximum(0, (dur + .25 - tt_) / .35))) * .07
            fb = hz(BASS.get(n, 48) + semis); x += np.sin(2 * np.pi * fb * tt_) * np.minimum(1, np.minimum(tt_ / .2, np.maximum(0, (dur + .2 - tt_) / .4))) * .05
        a = int(t0 * SR); x = x[: max(0, len(o) - a)]; o[a:a + len(x)] += x; t0 += dur; i += 1
    return o * np.minimum(1, np.minimum(tt(d) / 1.0, (d - tt(d)) / 1.5))
def eerie(d, start_note=0):  # the Returned singing it back: lower, slower, many voices slightly out of step, a cold echo
    x = sum(carol(d, beat=.6 + k * .012, kind="choir", start_note=start_note, detune=.02, semis=-3) for k in range(3)) * .6; x = lp(x, 1200)
    e = np.zeros(len(x) + int(.45 * SR)); e[:len(x)] += x; e[int(.45 * SR):] += .45 * x; return e[:len(x)]
def wind(d, g=1.0): t = tt(d); sw = (np.sin(2 * np.pi * t / 8) * .5 + .5) ** 2; return (lp(noise(d), 500) * (.07 + .09 * sw) + bp(noise(d), 800, 1600) * .02 * sw) * g
def chime(): d = 2.0; return sum(np.sin(2 * np.pi * f * tt(d)) * np.exp(-tt(d) / dd) for f, dd in ((1568, .9), (2349, .6), (3136, .4))) * .12
def cheer(d=2.5): return bp(noise(d), 500, 3000) * swell(d, .25) * .5 * (1 + .3 * np.sin(2 * np.pi * 7 * tt(d)))
def mx(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def L_(sc, pat): return next((l for l in sc["lines"] if re.search(pat, l["t"])), None)
for sc in TL["scenes"]:
    w = sc.get("winter", 0)
    if w and sc["set"] in ("deck", "stadium", "field", "rail") : put(mix_amb, sc["start"], wind(sc["dur"], .4 + .8 * w), 1.0)
    if sc["set"] == "pinecamp" or any(l.get("set2") == "pinecamp" for l in sc["lines"]): d = sc["dur"]; put(mix_amb, sc["start"], hp(noise(d), 1800) * (rng.random(int(d * SR)) > .9992) * 1.6 + lp(noise(d), 300) * .05, .5)
sc_ = {sc["id"]: sc for sc in TL["scenes"]}
def at(sid, pat, word=None):
    sc = sc_.get(sid); l = L_(sc, pat) if sc else None
    if not l: return None, None
    return (word_t(l, word) if word else l["start"]), l
# cold open: Haven's choir on the field, then the song comes back from the dark
t0, l = at("eve", r"four hundred people are singing"); put(mix_mus, t0 - .4, carol(9.0), .9)
t1, l = at("eve", r"singing it back"); put(mix_mus, t1 + 1.2, eerie(17.0), 1.0)
# the title: a music box plays the first line
tl_ = sc_["title"]; put(mix_mus, tl_["start"] + .2, carol(3.2, beat=.42, kind="box"), .9)
# the first snowflake
t, l = at("xfrost", r"drifts down out of the grey sky", "drifts"); put(mix_sfx, t, chime(), .5)
t, l = at("xfrost", r"first snow of the year"); put(mix_mus, t - .3, carol(7.0, beat=.5, kind="box"), .55)
# humming under the static
t, l = at("xplan", r"under the static, somebody humming", "humming"); put(mix_sfx, t, lp(eerie(6.0), 700), .6)
t, l = at("xplan", r"switches the radio off", "Click"); put(mix_sfx, t, mx(click(.04) * 5, thump(140, .04, .02)), .6)
# ice: plates knocking the hull, the long groan when she stops, the hand on the ice
for pat in (r"as big as tables",):
    t, l = at("xice", pat)
    if l: [put(mix_sfx, w, mx(thump(70, .5, .1), lp(noise(.3), 900) * env(.3, .002, .05)), .6) for w in words_t(l, "Bump")]
t, l = at("xice", r"long, low groan", "groan"); d = 4.0; put(mix_sfx, t, creak(d) * .8 + lp(noise(d), 200) * swell(d, .3) * .6 + sine(38, d) * swell(d, .4) * .3, .7)
t, l = at("xice", r"puts it flat against the ice", "flat"); put(mix_sfx, t, mx(thump(60, .6, .12), hp(noise(.2), 2000) * env(.2, .001, .03) * .5), .7)
t, l = at("xleave", r"creaks, but it holds", "creaks"); put(mix_sfx, t, creak(1.2) + hp(noise(1.2), 2500) * env(1.2, .01, .25) * .3, .5)
# the camp: the whole tune, hummed by dozens of voices far away
t, l = at("xcamp", r"starts humming"); put(mix_mus, t + .5, lp(eerie(30.0), 900), .8)
# the railcar: they all whisper as it passes (handled by the X line); a long rattle when the pump starts
# Haven: the gate, the cheer, the lights coming on, the carol, the song sung back
t, l = at("xarrive", r"The gate opens"); put(mix_sfx, t, lp(noise(2.2), 500) * swell(2.2, .4) + np.pad(clang(.8) * .3, (0, int(1.4 * SR))), .5)
t, l = at("xarrive", r"gate closes behind her", "Clang"); put(mix_sfx, t, mx(clang(2.0), thump(50, 1.2, .3)), .8)
t, l = at("xfield", r"claps his hands", "claps"); put(mix_sfx, t, hp(noise(.1), 900) * env(.1, .001, .02) * 2, .6); put(mix_sfx, t + .5, cheer(3.0), .7)
t, l = at("xfield", r"Inside, the stadium"); put(mix_mus, t, carol(12.0, beat=.5, kind="box"), .45)
t, l = at("xprep", r"connects them to the generator", "light"); put(mix_sfx, t, mx(thump(70, .3, .05), click(.05) * 4), .5); put(mix_sfx, t + .4, cheer(3.0), .8)
t, l = at("xprep", r"kids scream with joy"); put(mix_sfx, t, cheer(2.6), .6)
t, l = at("xcarol", r"And Haven sings"); t2, l2 = at("xcarol", r"Then the song ends"); put(mix_mus, t - .3, carol(t2 - t + 2.0, beat=.55) * 1.6, 1.0)
t, l = at("xcarol", r"the song begins again"); put(mix_mus, t + .6, eerie(16.0), 1.1)
# the wall: knocks at the gate, Theo alone, then the whole of Haven
t, l = at("xwall", r"somebody knocks", "Three")
if l:
    ws = [w["s"] for w in l["words"] if re.search("short|long", w["w"])]; tt0 = ws[0] if ws else t
    for k, g in enumerate((0, .3, .6, 1.3, 1.9, 2.5, 3.2, 3.5, 3.8)): put(mix_sfx, tt0 + g, knock1(), .6)
t, l = at("xwall", r"Silent night\. Holy night\. All is calm\. All is bright"); put(mix_mus, t - .2, carol(l["end"] - t + 6, beat=.6, kind="box"), .55)
t, l = at("xwall", r"the whole of Haven"); t2, l2 = at("xwall", r"listen to the end"); put(mix_mus, t - 1.0, carol((l2["end"] if l2 else t + 20) - t + 4, beat=.58) * 1.7, 1.0)
t, l = at("xmorn", r"Christmas morning"); put(mix_mus, t, carol(14.0, beat=.5, kind="box"), .5)
t, l = at("xmorn", r"jingling", "jingling"); [put(mix_sfx, t + k * .23, sum(np.sin(2 * np.pi * f * tt(.25)) * np.exp(-tt(.25) / .06) for f in (2800, 3900, 5100)) * .3, .35) for k in range(30)]
# ------------------------------------------------------------------ final mix
out = mix_voc * 1.0 + (mix_amb * .9 + mix_mus * .8) * duck + mix_sfx * (1 - .25 * lp(voice_env, 3, 1).clip(0, 1))
fade = np.minimum(1, (N / SR - np.arange(N) / SR) / 1.2); out = np.tanh(out * 1.05) * .95 * fade
sf.write(sys.argv[1], np.stack([out, out], 1).astype(np.float32), SR)
print("audio", round(N / SR, 1), "s")
