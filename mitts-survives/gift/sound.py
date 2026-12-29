"""Sound for THE GIFT: voices (Chatterbox clips) + synthesized ambience, score pad, transitions, footsteps, text-triggered SFX.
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
VG = {"Q": .9, "G": 1.0, "Y": 1.0, "N": 1.0, "M": 1.0, "T": .95, "O": 1.0, "P": 1.0, "R": .9, "H": .85, "X": .9, "K": 1.0}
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
            e = np.zeros(len(y) + int(.32 * SR)); e[:len(y)] += y; e[int(.32 * SR):] += .38 * y; n_ = hp(noise(len(e) / SR + .01), 2000)[:len(e)]; y = e + .02 * n_
        loud = np.sqrt(np.mean(y[np.abs(y) > .02] ** 2) + 1e-9); y = y * np.clip(.19 / loud, .75, 2.2)   # every line at the same speaking level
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
    elif kind in ("lane", "gatehill", "drainin", "toll"): sw = (np.sin(2 * np.pi * t / 9) * .5 + .5) ** 2; o = lp(noise(d), 500) * (.06 + .07 * sw)
    elif kind == "pipe": o = lp(noise(d), 260) * .2 + sine(44, d) * .05 * (1 + .4 * np.sin(t * .6)) + hp(noise(d), 2500) * (rng.random(len(t)) > .99988) * 1.0
    elif kind == "granny": o = hp(noise(d), 1500) * (rng.random(len(t)) > .9994) * 2.0 * .4 + lp(noise(d), 200) * .07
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
# ------------------------------------------------------------------ sound effects
def click(d=.03): return hp(noise(d), 2500) * env(d, .0005, .006)
def growl(d=1.2): t = tt(d); n = lp(noise(d), 380) * (.6 + .4 * np.sin(2 * np.pi * 26 * t)) * np.sin(np.pi * np.linspace(0, 1, len(t))); return n + sine(70, d) * .2 * np.sin(np.pi * np.linspace(0, 1, len(t)))
def clang(d=1.6): t = tt(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((410, .6), (983, .35), (1560, .22), (2310, .12))) * .3 + hp(noise(d), 3000) * env(d, .0005, .02)
def squeak(d=.4): t = tt(d); f = 1500 + 900 * np.sin(2 * np.pi * 5 * t) * np.exp(-t * 3); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * .3
def step(run, surface):
    if surface == "snow": d = .16; return bp(noise(d), 900, 4200) * env(d, .004, .05) * (1 + .6 * (rng.random(int(d * SR)) > .7)) * (.8 if run else .5)
    d = .12; x = lp(noise(d), 900 if surface != "cloth" else 450) * env(d, .002, .025) * (.9 if run else .55); x += hp(noise(d), 3500) * env(d, .0005, .008) * .2 * (surface == "gravel"); return x
NEWFX = {"hit","tick","rewind","tight","ting","breath","sneeze","slide","air","creak","glow","needles","static","engine","crack","crash","hum","alarm","zap","dark","blackout","horn","doors","doors2","cough","kick"}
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
        if nm in NEWFX: continue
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
        elif nm == "horn": w = word_t(l, "alarm"); [put(mix_sfx, w + k * .42, lp(sum(np.sign(sine(f, .26)) for f in (392, 494)) * .16, 2600) * env(.26, .005, .5), .75) for k in range(6)]
    elif nm == "doors": w = word_t(l, "opens"); [put(mix_sfx, w + k * .07 + .03 * rng.random(), thump(150 - 8 * k, .25, .05) + hp(noise(.12), 1800) * env(.12, .001, .02) * .5, .6 - .05 * k) for k in range(7)]
    elif nm == "doors2": w = word_t(l, "cars"); [put(mix_sfx, w + k * .06, thump(110 - 5 * k, .35, .07) + lp(noise(.2), 1200) * env(.2, .001, .03), .75 - .06 * k) for k in range(7)]
    elif nm == "cough": w = word_t(l, "coughs"); [put(mix_sfx, w + k * .24, lp(noise(.18), 900) * env(.18, .002, .05) * 1.6 + thump(80, .2, .06), .8 - .1 * k) for k in range(4)]; w = word_t(l, "dies"); put(mix_sfx, w, motor(.9, 60, 18), .7)
    elif nm == "kick": put(mix_sfx, word_t(l, "kicks") + .05, clang(.9) * .8 + thump(70, .5, .12), .95)
    elif nm == "blackout": put(mix_sfx, t + .8, thump(38, 2.5, .8), .9); put(mix_sfx, t + .8, whoosh(1.6, 1200, 100), .3)
    elif ty == "step":
        sf_ = "snow" if e.get("set") in ("snowfield", "lane", "gatehill", "drainin", "icedown", "pinecamp", "wall", "field", "stadium", "rail", "deck") and TL["scenes"][0]["id"] == "ghook" else "cloth" if e.get("set") == "underpass" else "gravel" if e.get("set") in ("street", "depot") else "stone"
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
# ------------------------------------------------------------------ THE GIFT: a score that changes style every scene and stops dead before the big moments
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
_nc = {}
def note(kind, n, d=.5):
    k = (kind, n, round(d, 2))
    if k in _nc: return _nc[k]
    f = hz(n)
    if kind == "pizz": L = .5; t = tt(L); x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (7 + 5 * h)) / h for h in range(1, 7)) * np.minimum(1, t / .002) * .5
    elif kind == "box": L = 1.3; t = tt(L); x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6) + .2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 14)) * np.exp(-t / .42) * .4
    elif kind == "str": t = tt(d); x = lp(sum(2 * ((t * f * r) % 1) - 1 for r in (.997, 1, 1.004)), 1900) * np.minimum(1, np.minimum(t / .012, (d - t) / .03)) * np.exp(-t * 2.2) * .22
    elif kind == "bass": t = tt(d); x = lp(2 * ((t * f) % 1) - 1, 420) * np.minimum(1, np.minimum(t / .008, (d - t) / .03)) * .75
    elif kind == "pad": t = tt(d); x = lp(sum(np.sin(2 * np.pi * f * r * t) + .3 * np.sin(4 * np.pi * f * r * t) for r in (.997, 1.003)), 1600) * np.minimum(1, np.minimum(t / .5, (d - t) / .7)) * .16
    _nc[k] = x; return x
def kick(): return np.sin(2 * np.pi * (46 + 90 * np.exp(-tt(.35) * 30)) * tt(.35)) * env(.35, .001, .1)
def snare(): return hp(lp(noise(.2), 7000), 900) * env(.2, .001, .045) * .6 + thump(190, .2, .03) * .3
def hat(): return hp(noise(.05), 7000) * env(.05, .0005, .012) * .35
KICK, SNARE, HAT = kick(), snare(), hat()
PROG = {"min": [(57, 60, 64), (53, 57, 60), (50, 53, 57), (52, 56, 59)], "warm": [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)], "dark": [(45, 51, 57), (44, 50, 56), (46, 52, 58), (45, 52, 57)]}
def score(style, t0, d, bpm, key=0, lift=0.0):
    """one scene of music on its own beat grid (16ths). lift: how much the energy grows across the scene"""
    buf = np.zeros(int((d + 2) * SR)); s16 = 60 / bpm / 4; n = int(d / s16); P = PROG["warm" if style in ("home", "toy") else "dark" if style == "dread" else "min"]
    def pl(t, x, g):
        i = int(t * SR); x = x[: max(0, len(buf) - i)]; buf[i:i + len(x)] += x * g
    for i in range(n):
        t, bar, st = i * s16, i // 16, i % 16; ch = [c + key for c in P[bar % 4]]; k = 1 + lift * i / max(1, n)
        if style == "toy":      # sneaky pizzicato with a walking bass
            if st % 4 == 0: pl(t, note("pizz", ch[(st // 4) % 3] - 12), .5)
            if st in (2, 6, 7, 10, 14): pl(t, note("pizz", ch[(i * 7 + bar) % 3] + 12), .3)
            if st in (4, 12): pl(t, HAT, .5)
        elif style == "heist":  # ticking hat, muted bass, short string stabs
            if st % 2 == 0: pl(t, HAT, .8 if st % 4 == 0 else .4)
            if st in (0, 3, 6, 10): pl(t, note("bass", ch[0] - 24, .16), .55 * k)
            if st in (4, 12): pl(t, note("pizz", ch[2] + (12 if bar % 2 else 0)), .35)
            if st == 0 and bar % 2: pl(t, note("pad", ch[1], 2.2), .4)
        elif style == "chase":  # driving string ostinato and drums
            pl(t, note("str", ch[[0, 2, 1, 2][i % 4]] + (12 if (bar % 4 > 1 and i % 2) else 0), s16 * 1.05), .5 * k)
            if st in (0, 6, 8, 14): pl(t, KICK, .75 * k)
            if st in (4, 12): pl(t, SNARE, .6 * k)
            if st % 2 == 0: pl(t, HAT, .45)
            if st % 4 == 0: pl(t, note("bass", ch[0] - 24, s16 * 3.4), .6 * k)
        elif style == "pulse":  # tension: a low pulse that tightens
            if st % 4 == 0: pl(t, note("bass", ch[0] - 24, .2), .6 * k)
            if st in (0, 3): pl(t, thump(48, .3, .07), .4 * k)
            if st % 2 == 0: pl(t, HAT, .25 * k)
            if st == 0: pl(t, note("pad", ch[2], 16 * s16 + .4), .4); pl(t, note("pad", ch[0] + 13 if bar % 2 else ch[1] + 12, 16 * s16 + .4), .2)
        elif style == "dread":  # almost nothing: a drone and a far-off broken music box
            if st == 0: pl(t, note("pad", ch[0] - 12, 16 * s16 + .6), .8); pl(t, note("pad", ch[1] - 12, 16 * s16 + .6), .4)
            if (i * 5 + bar) % 13 == 0: pl(t, note("box", ch[(i + bar) % 3] + 24), .16)
        elif style == "street": # a pretty music-box waltz that is slightly wrong
            if st % 4 == 0: pl(t, note("box", [ch[0], ch[2], ch[1], ch[2] + (1 if bar % 4 == 3 else 0)][st // 4] + 24), .4)
            if st in (6, 14): pl(t, note("box", ch[1] + 24), .2)
            if st == 0: pl(t, note("pad", ch[0], 16 * s16 + .5), .5); pl(t, note("pad", ch[2], 16 * s16 + .5), .3)
        elif style == "home":   # warm: box melody over a pad and soft bass
            if st in (0, 3, 6, 8, 12): pl(t, note("box", ch[[0, 1, 2, 1, 2][(0, 3, 6, 8, 12).index(st)]] + (24 if bar % 2 else 12)), .3)
            if st == 0: [pl(t, note("pad", c, 16 * s16 + .5), .4) for c in ch]; pl(t, note("bass", ch[0] - 24, 8 * s16), .3)
    t = tt(d + 2)[: len(buf)]; return buf * np.minimum(1, np.minimum(t / .05 + .2, np.maximum(0, (d + .5 - t) / .6)))
STY = {"ghook": ("pulse", 132, 0, .6), "gbox": ("toy", 112, 0, 0), "ghole": ("chase", 140, 2, .2), "gpipe": ("dread", 80, 0, 0), "gslope": ("chase", 168, 3, .2), "glane": ("street", 96, -2, 0),
       "groom": ("home", 84, 0, 0), "gcall": ("pulse", 100, -1, .5), "gtea": ("heist", 104, 0, .2), "gtoll": ("street", 104, 2, 0), "gfake": ("dread", 84, 1, 0), "gride": ("chase", 160, 0, .3), "gradio": ("heist", 116, 1, .5), "ggate": ("street", 88, 3, 0), "gclock": ("pulse", 120, 0, .4), "end": ("toy", 112, 0, 0)}
MARKS = [("gtoll", r"tries to lift", "heist", 112, 2), ("gtoll", r"walk past the frozen", "pulse", 104, 2), ("gtoll", r"alarm goes off", "chase", 160, 2), ("gtoll", r"get back in their", "heist", 112, 2), ("gfake", r"comes running", "pulse", 118, 1), ("gride", r"One kilometre from", "pulse", 120, 0), ("gride", r"The engine starts", "chase", 164, 2), ("gbox", r"thread goes tight", "chase", 150, 0), ("gbox", r"An alarm clock\. Set", "pulse", 104, 0), ("gpipe", r"The eyes open", "chase", 156, -2), ("glane", r"The snowman blinks", "dread", 80, 0), ("gslope", r"one second, everything goes quiet", "chase", 168, 3), ("groom", r"old radio on the shelf", "pulse", 96, 0), ("gride", r"Eleven kilometres", "heist", 120, 0), ("gride", r"Fifty-five minutes", "chase", 164, 0), ("gclock", r"And she pours", "home", 84, 0), ("gclock", r"I never sent a clock", "dread", 76, 0)]
HUSH = [r"^Back in line", r"^Your change", r"so cold that the key", r"engine coughs", r"^Then who did", r"^Wait\. Go back", r"^Ting\.$", r"in the dark breathes in", r"one second, everything goes quiet", r"snowman blinks", r"isn't even breathing", r"Biscuit sneezes", r"That's your voice", r"I'm already here", r"doesn't have any breath", r"^The hum dies", r"never sent a clock", r"own handwriting", r"wags his tail"]
for sc in TL["scenes"]:
    if sc["id"] not in STY: continue
    segs = [(sc["start"],) + STY[sc["id"]]]
    for sid, pat, st, bpm, key in MARKS:
        l = next((l for l in sc["lines"] if sid == sc["id"] and re.search(pat, l["t"])), None)
        if l: segs.append((l["start"], st, bpm, key, .2))
    segs.sort(); 
    for i, (t0, st, bpm, key, lift) in enumerate(segs):
        t1 = segs[i + 1][0] if i + 1 < len(segs) else sc["start"] + sc["dur"]
        if t1 - t0 > .5: put(mix_mus, t0, score(st, t0, t1 - t0, bpm, key, lift), {"dread": 1.0, "home": .8, "street": .8, "toy": .75}.get(st, .62))
ALL = [l for sc in TL["scenes"] for l in sc["lines"]]
for l in ALL:   # silence is the loudest cue: the music stops for these lines
    if any(re.search(p, l["t"]) for p in HUSH):
        a, b = int((l["start"] - .12) * SR), int((l["end"] + .25) * SR); g = np.ones(N); g[max(0, a):b] = 0; w = int(.05 * SR); lo, hi = max(0, a - w), min(N, b + int(.35 * SR)); g[lo:max(0, a)] = np.linspace(1, 0, max(0, a) - lo); g[b:hi] = np.linspace(0, 1, max(0, hi - b)); mix_mus *= g
# ---- effects named in the script
def ln(pat): return next((l for l in ALL if re.search(pat, l["t"])), None)
def tickc(hi=0): return click(.05) * 1.6 + thump(1900 if hi else 1500, .05, .008) * .5
def ting(): d = 1.6; t = tt(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / a) * g for f, a, g in ((2637, .5, 1), (5290, .25, .5), (7930, .12, .3))) * .3
def ring(d): t = tt(d); return (np.sin(2 * np.pi * 2093 * t) + .6 * np.sin(2 * np.pi * 3150 * t) + .3 * np.sin(2 * np.pi * 5230 * t)) * (.35 + .65 * (np.sin(2 * np.pi * 15 * t) > 0)) * np.minimum(1, (d - t) / .1) * .22
def icecrack(d=1.4): x = hp(noise(d), 900) * (rng.random(int(d * SR)) > .985) * env(d, .002, .5) * 2.5; return x + thump(70, d, .2) * .7 + np.sin(2 * np.pi * np.cumsum(np.linspace(1800, 300, int(d * SR))) / SR) * env(d, .001, .09) * .4
def humm(d): t = tt(d); return lp(np.tanh((np.sin(2 * np.pi * 55 * t) + .7 * np.sin(2 * np.pi * 110.6 * t) + .4 * np.sin(2 * np.pi * 220.9 * t)) * 1.6), 900) * (.8 + .2 * np.sin(2 * np.pi * 3 * t)) * np.minimum(1, np.minimum(t / .6, (d - t) / .15)) * .4
def motor(d, f0=52, f1=96): t = tt(d); f = np.linspace(f0, f1, len(t)) * (1 + .03 * np.sin(2 * np.pi * 5 * t)); ph = np.cumsum(f) / SR; return lp(2 * (ph % 1) - 1 + .5 * (2 * ((2.01 * ph) % 1) - 1), 850) * .4 * np.minimum(1, np.minimum(t / .1, (d - t) / .3)) + lp(noise(d), 500) * .08
for e in EV:
    if e.get("type") != "fx" or e["name"] not in NEWFX: continue
    nm, t = e["name"], e["t"]; l = min(ALL, key=lambda l: abs(l["start"] - t)); d = max(.8, l["end"] - l["start"])
    if nm == "hit": put(mix_sfx, t, thump(46, 1.4, .4), .85); put(mix_sfx, t, lp(noise(.4), 2600) * env(.4, .001, .08), .5); put(mix_sfx, t - .28, whoosh(.32, 400, 4200), .3)
    elif nm == "tick":
        for k in range(int(d / .5) + 1): put(mix_sfx, t + k * .5, tickc(k % 2), .5)
    elif nm == "rewind": f = np.linspace(500, 3200, int(1.1 * SR)) * (1 + .15 * np.sign(np.sin(2 * np.pi * 21 * tt(1.1)))); put(mix_sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * .12 + bp(noise(1.1), 800, 5000) * .25 * (np.sin(2 * np.pi * 21 * tt(1.1)) > 0), .6)
    elif nm == "tight": w = word_t(l, "tight|catches|twitches|pulls"); [put(mix_sfx, w + k, note("pizz", 40 - j * 2), .9) for j, k in enumerate((0, .28, .56) if "witch" in l["t"] else (0,))]; put(mix_sfx, w, creak(.6), .35)
    elif nm == "ting": put(mix_sfx, word_t(l, "ting"), ting(), .7)
    elif nm == "breath": x = bp(noise(1.7), 500, 2400) * swell(1.7, .75); put(mix_sfx, word_t(l, "breathes"), x, .55); put(mix_sfx, l["end"] + .35, x[::-1] * .7, .5)
    elif nm == "sneeze": put(mix_sfx, t + .05, bp(noise(.35), 900, 5000) * swell(.35, .8), .25); put(mix_sfx, t + .42, hp(noise(.25), 1500) * env(.25, .002, .05) * 1.4 + thump(520, .25, .04) * .5, .7); put(mix_sfx, t + .5, ting(), .5)
    elif nm == "slide": put(mix_sfx, t, bp(noise(d + 1), 500, 3500) * swell(d + 1, .5), .4); put(mix_sfx, t, squeak(.5), .15)
    elif nm == "air": put(mix_sfx, t, bp(noise(d + .4), 300, 1200) * swell(d + .4, .5), .25)
    elif nm == "creak": put(mix_sfx, word_t(l, "opens|turns"), creak(1.5), .6)
    elif nm == "glow": [put(mix_sfx, t + k * .09, note("box", n), .25) for k, n in enumerate((72, 76, 79, 84, 88))]
    elif nm == "needles": [put(mix_sfx, word_t(l, "somebody") + k * .24, click(.04) * 1.2 + thump(2600, .04, .006) * .4, .45) for k in range(8)]
    elif nm == "static": put(mix_sfx, t, hp(lp(noise(d + .5), 4500), 600) * (.5 + .5 * (rng.random(int((d + .5) * SR)) > .5)) * swell(d + .5, .15), .22); put(mix_sfx, t, click(.04) * 4, .5)
    elif nm == "engine": [put(mix_sfx, t + .5 + k * .5, motor(.35, 40, 52), .5) for k in range(2)]; put(mix_sfx, t + 1.6 if "dig" in l["t"] else t, motor(max(1.2, d - 1), 45, 90), .5)
    elif nm == "crack": put(mix_sfx, word_t(l, "crack"), icecrack(), .9); put(mix_sfx, word_t(l, "crack") + .5, icecrack(1.0), .5)
    elif nm == "crash": [put(mix_sfx, t + .6 + k * .3, icecrack(1.6), .7) for k in range(5)]; put(mix_sfx, t + .9, lp(noise(3), 900) * swell(3, .2), .8)
    elif nm == "alarm": put(mix_sfx, t, ring(d + .9), .7)
    elif nm == "zap": w = word_t(l, "pours"); put(mix_sfx, w, lp(noise(.5), 1500) * swell(.5, .5), .4); x = hp(noise(1.1), 1500) * (rng.random(int(1.1 * SR)) > .7) * env(1.1, .002, .35) + np.sign(sine(120, 1.1)) * env(1.1, .002, .3) * .3; put(mix_sfx, w + .35, x, .8); put(mix_sfx, w + .35, thump(60, 1, .2), .8)
    elif nm == "dark": f = np.linspace(110, 28, int(1.4 * SR)); put(mix_sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(.7, 0, int(1.4 * SR)), .7)
    elif nm == "blackout": put(mix_sfx, l["end"] + .1, thump(36, 3, .9), 1.0)
# the transmitter hum runs from the button to the tea
a, b = ln(r"^He pushes the button"), ln(r"^And she pours")
if a and b: put(mix_sfx, a["start"] + .3, humm(b["end"] - a["start"]) , .34)
# engines under the snowmobile ride and the sign under the slope
a, b = ln(r"^Fifty-five minutes"), ln(r"falls in behind them")
st0, st1 = ln(r"engine coughs"), ln(r"^The engine starts")
if a and b: put(mix_amb, a["start"], motor(st0["start"] + .5 - a["start"], 78, 104), .42); put(mix_amb, st1["start"] + .7, motor(next(q["start"] + q["dur"] for q in TL["scenes"] if q["id"] == "gride") - st1["start"] - .9, 60, 104), .42)
a, b = ln(r"^Down the hill"), ln(r"It's a ramp")
if a and b: x = bp(noise(b["end"] - a["start"]), 350, 2600); put(mix_amb, a["start"], x * np.minimum(1, tt(len(x) / SR)), .3)
for l in ALL:   # Biscuit's bell and the ticking countdown sprinkled where the picture shows them
    if re.search(r"^Merry Christmas", l["t"]) and l["w"] != "N": put(mix_sfx, l["start"] - .1, ting(), .15)
    if re.search(r"^They land on", l["t"]): put(mix_sfx, l["start"] + .15, clang(.8), .6)
    if re.search(r"boom|car alarm|lands? hard", l["t"], re.I): put(mix_sfx, l["start"] + .2, thump(50, 1, .25), .7)
put(mix_sfx, 0.0, thump(40, 1.6, .5), .9)

# ------------------------------------------------------------------ final mix
venv = lp(np.abs(mix_voc), 6, 1); talk = np.clip(venv / .035, 0, 1); talk = np.maximum.reduce([talk, np.roll(talk, int(.08 * SR)), np.roll(talk, -int(.12 * SR))]); talk = lp(talk, 5, 1).clip(0, 1)   # 1 while somebody speaks
bg = mix_amb * .9 + mix_mus * .8; g_ = np.ones(N); stemg = np.ones(N); fxx = mix_sfx * (1 - .25 * talk)
def lev(x, a, b): return np.sqrt((x[a:b] ** 2).mean()) + 1e-6
for l in ALL:   # each spoken line sits at least 7 dB above everything else
    if l["w"] == "-": continue
    a, b = int(max(0, l["start"] - .06) * SR), int((l["end"] + .04) * SR); q = lev(mix_voc, a, b) / 2.24
    g_[a:b] = np.minimum(.6, q / lev(bg + fxx, a, b)); stemg[a:b] = np.minimum(.8, q / lev(mix_amb * .7 + fxx * .9, a, b))
g_ = 1 + lp(g_ - 1, 5, 1); stemg = 1 + lp(stemg - 1, 5, 1)
out = mix_voc + (bg + fxx) * g_
if os.environ.get("SNR"):
    for l in ALL:
        if l["w"] != "-":
            a, b = int(l["start"] * SR), int(l["end"] * SR); r = lambda x: 20 * np.log10(np.sqrt((x[a:b] ** 2).mean()) + 1e-6); o = r(mix_voc) - r((mix_amb * .9 + mix_mus * .8) * duck + mix_sfx * .75); n = r(mix_voc) - r((bg + fxx) * g_); print("SNR", round(n, 1), round(o, 1), round(l["start"]), l["w"], l["t"][:50])
fade = np.minimum(1, (N / SR - np.arange(N) / SR) / 1.2); out = np.tanh(out * 1.05) * .95 * fade
sf.write(sys.argv[1], np.stack([out, out], 1).astype(np.float32), SR)
if os.environ.get("STEM"): sf.write(os.environ["STEM"], (np.tanh((mix_voc + (mix_amb * .7 + fxx * .9) * stemg) * 1.05) * .95).astype(np.float32), SR)   # voices + effects without the score, for the promos
print("audio", round(N / SR, 1), "s")
