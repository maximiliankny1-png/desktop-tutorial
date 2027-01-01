"""Sound for THE OTHER MITTS and MESSAGE TWO: voices (Chatterbox clips) + synthesized ambience, score pad, transitions, footsteps, text-triggered SFX.
python3 sound.py out.wav [events.json]      (needs timeline.json; events.json comes from `node render.js events`)"""
import json, os, re, sys
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
TL = json.load(open(os.path.join(HERE, "timeline.json")))
EV = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
EP2 = TL["scenes"][0]["id"] in ("awall", "bhook"); N = int((TL["total"] + 1.5) * SR); rng = np.random.default_rng(11)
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
VG = {"Q": .9, "G": 1.0, "Y": 1.0, "N": 1.0, "M": 1.0, "T": .95, "O": 1.0, "P": 1.0, "R": .9, "H": .85, "X": 1.0, "K": 1.0, "V": 1.0}
voice_env = np.zeros(N)
for sc in TL["scenes"]:
    for l in sc["lines"]:
        if l["w"] == "-" or "wav" not in l: continue
        y, sr = sf.read(os.path.join(HERE, l["wav"])); y = y.astype(np.float32)
        y = librosa.resample(y, orig_sr=sr, target_sr=SR)
        onair = l["w"] == "V" and re.search(r"That was message one|Thank you for waiting|Please walk", l["t"])
        if l["w"] == "R" or onair or (l["w"] == "O" and l["t"].startswith(("Mitts! Come in!", "It says, thanks"))) or (sc["id"] == "aflash" and l["w"] == "R"): y = np.tanh(bp(y, 380, 3300) * 2.6) * .85 + .012 * noise(len(y) / SR)       # small-speaker radio
        if l["w"] == "H": q = np.round(bp(y, 300, 3600) * 14) / 14; y = np.tanh(q * 2.2) * .8 * (1 + .25 * np.sin(2 * np.pi * 55 * tt(len(y) / SR))) + .02 * noise(len(y) / SR)  # automatic message
        if l["w"] == "Q":   # Theo through the fish-market horn: narrow band, overdriven, long slap echo off the warehouses
            y = np.tanh(bp(y, 500, 2600) * 3.2) * .8; e = np.zeros(len(y) + int(.75 * SR)); e[:len(y)] += y; e[int(.28 * SR):int(.28 * SR) + len(y)] += .32 * y; e[int(.62 * SR):int(.62 * SR) + len(y)] += .16 * lp(y, 1800); y = e
        if EP2 and l["w"] == "X":   # the Returned, in person: a cold double; when the whole world says it: a choir of them
            crowd = re.search(r"^Message two will|^Coming", l["t"]); e = np.zeros(len(y) + int(.6 * SR)); e[:len(y)] += y * (1 if crowd else .95)
            for k_, (dl, st) in enumerate(((.014, -.22), (.024, .2), (.037, -.12), (.05, .1)) if crowd else ((.021, -.35),)):
                q = librosa.resample(y, orig_sr=SR, target_sr=int(SR * 2 ** (st / 12))); a_ = int(dl * SR); b_ = min(len(e), a_ + len(q)); e[a_:b_] += q[: b_ - a_] * (.3 if crowd else .3)
            y = e
        elif l["w"] == "X":   # the Pale through the radio: a little lower (resample trick, -1.4 st), thin speaker, a cold echo
            y = librosa.resample(y, orig_sr=SR, target_sr=int(SR * 2 ** (1.4 / 12))); y = np.tanh(bp(y, 300, 2800) * 2.2) * .8
            e = np.zeros(len(y) + int(.32 * SR)); e[:len(y)] += y; e[int(.32 * SR):] += .38 * y; n_ = hp(noise(len(e) / SR + .01), 2000)[:len(e)]; y = e + .02 * n_
        loud = np.sqrt(np.mean(y[np.abs(y) > .02] ** 2) + 1e-9); y = y * np.clip(.19 / loud, .75, 2.2)   # every line at the same speaking level
        put(mix_voc, l["start"], y, VG.get(l["w"], 1) * (1.5 if EP2 and l["t"] == "Coming." else 1)); a = int(l["start"] * SR); voice_env[a:a + len(y)] = np.maximum(voice_env[a:a + len(y)], 1)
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
    kind = {"awall": "snowfield", "atrack": "snowfield", "afair": "lane", "amirror": "pipe", "acoast": "bridge", "alaundry": "basement", "atea": "granny", "bhook": "snowfield", "bplan": "granny", "bsled": "snowfield", "blodge": "granny", "bcable": "bridge", "belev": "lift", "bstudio": "office", "bgate": "sea", "astorm": "storm", "bmast": "storm", "bwake": "birds"}.get(kind, kind)
    t = tt(d); o = np.zeros(len(t))
    if kind == "storm": g1 = .6 + .4 * np.sin(2 * np.pi * t / 5.3) * np.sin(2 * np.pi * t / 3.1 + 1); o = lp(noise(d), 700) * .3 * g1 + bp(noise(d), 600, 1300) * .06 * (1 + np.sin(2 * np.pi * t / 4.1)) + bp(noise(d), 2500, 6000) * .02 * g1
    elif kind == "lift": o = (sine(52, d) + .5 * sine(104, d)) * .05 + lp(noise(d), 300) * .1
    elif kind == "birds":
        o = lp(noise(d), 500) * .05
        for k in range(int(d / .55)):
            f0 = 2600 + 1800 * rng.random(); L = .09 + .08 * rng.random(); x = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f0 * (1.25 if rng.random() > .5 else .8), int(L * SR))) / SR) * np.sin(np.pi * np.linspace(0, 1, int(L * SR))) * .035
            for q in range(1 + int(rng.random() * 3)):
                a = int((k * .55 + rng.random() * .4 + q * .14) * SR); b = min(len(o), a + len(x)); o[a:b] += x[: max(0, b - a)]
    elif kind == "basement": o = lp(noise(d), 260) * .35 + sine(58, d) * .05 + (sine(116, d) * .02)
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
        if EP2 or nm in NEWFX: continue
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
        if "hammer" in tx and not EP2: [put(mix_sfx, word_t(l, "hammer") + .5 + k * .45, clang(), .45 - k * .03) for k in range(5)]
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
        elif style == "organ":  # a fairground organ waltz (3/4 on 12 sixteenths)
            b3, s3 = i // 12, i % 12; ch = [c + key for c in PROG["warm"][b3 % 4]]; org = lambda n, L: lp(sum(np.sign(np.sin(2 * np.pi * hz(n) * h * tt(L))) / h ** 1.2 for h in (1, 2, 4)), 3200) * np.minimum(1, np.minimum(tt(L) / .01, (L - tt(L)) / .03)) * (1 + .15 * np.sin(2 * np.pi * 6.5 * tt(L))) * .11
            if s3 == 0: pl(t, org(ch[0] - 12, s16 * 3.4), .9)
            if s3 in (4, 8): [pl(t, org(c, s16 * 2), .5) for c in ch]
            mel = [12, None, 16, None, 19, None, 24, None, 19, None, 16, None] if b3 % 2 == 0 else [17, None, 21, None, 24, None, 23, None, 19, None, 14, None]
            if mel[s3] is not None: pl(t, org(60 + key + mel[s3], s16 * 1.8), .8)
        elif style == "waltz":  # a slow romantic waltz: pizzicato on the beats, strings and a music box on top (3/4 on 12 sixteenths)
            b3, s3 = i // 12, i % 12; ch = [c + key for c in PROG["warm"][b3 % 4]]
            if s3 == 0: pl(t, note("bass", ch[0] - 24, s16 * 3), .6); [pl(t, note("pad", c, 12 * s16 + .4), .35) for c in ch]
            if s3 in (4, 8): [pl(t, note("pizz", c), .24) for c in ch]
            mel = [19, None, None, None, 24, None, 23, None, 19, None, 16, None] if b3 % 2 == 0 else [21, None, None, None, 19, None, 17, None, 14, None, None, None]
            if mel[s3] is not None: pl(t, note("str", 60 + key + mel[s3], s16 * 3), .42); pl(t, note("box", 72 + key + mel[s3]), .3)
        elif style == "muzak":  # elevator bossa
            ch7 = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]][bar % 4]
            if st in (0, 6, 8, 14): pl(t, note("bass", ch7[0 if st in (0, 6) else 2] - 24, .22), .5)
            if st in (3, 6, 10, 13): [pl(t, note("pizz", c), .16) for c in ch7[1:]]
            if st % 2 == 0: pl(t, HAT, .35)
            if st in (0, 4, 7, 12): pl(t, note("box", ch7[(i * 3 + bar) % 4] + 12), .22)
        elif style == "epic":   # the big warm lift: pads, running strings, soft drums
            ch = [c + key for c in PROG["warm"][bar % 4]]
            if st == 0: [pl(t, note("pad", c + o_, 16 * s16 + .5), .55) for c in ch for o_ in (0, 12)]; pl(t, note("bass", ch[0] - 24, 14 * s16), .5)
            if st % 2 == 0: pl(t, note("str", ch[(i // 2) % 3] + 12, s16 * 1.9), .3 * k)
            if st in (0, 3, 6, 8, 12): pl(t, note("box", ch[(st // 3) % 3] + 24), .26)
            if st in (0, 8): pl(t, KICK, .5 * k)
            if st in (4, 12): pl(t, SNARE, .28 * k)
        elif style == "home":   # warm: box melody over a pad and soft bass
            if st in (0, 3, 6, 8, 12): pl(t, note("box", ch[[0, 1, 2, 1, 2][(0, 3, 6, 8, 12).index(st)]] + (24 if bar % 2 else 12)), .3)
            if st == 0: [pl(t, note("pad", c, 16 * s16 + .5), .4) for c in ch]; pl(t, note("bass", ch[0] - 24, 8 * s16), .3)
    t = tt(d + 2)[: len(buf)]; return buf * np.minimum(1, np.minimum(t / .05 + .2, np.maximum(0, (d + .5 - t) / .6)))
STY = {"ghook": ("pulse", 132, 0, .6), "gbox": ("toy", 112, 0, 0), "ghole": ("chase", 140, 2, .2), "gpipe": ("dread", 80, 0, 0), "gslope": ("chase", 168, 3, .2), "glane": ("street", 96, -2, 0),
       "groom": ("home", 84, 0, 0), "gcall": ("pulse", 100, -1, .5), "gtea": ("heist", 104, 0, .2), "gtoll": ("street", 104, 2, 0), "gfake": ("dread", 84, 1, 0), "gride": ("chase", 160, 0, .3), "gradio": ("heist", 116, 1, .5), "ggate": ("street", 88, 3, 0), "gclock": ("pulse", 120, 0, .4), "end": ("toy", 112, 0, 0)}
STY.update({"awall": ("pulse", 126, 0, .5), "atrack": ("heist", 108, 0, .2), "afair": ("dread", 84, 0, 0), "amirror": ("dread", 92, 1, 0), "acoast": ("heist", 116, 2, .4), "ahome": ("dread", 80, -1, 0), "aflash": ("toy", 100, 3, 0), "abehind": ("street", 84, 0, 0), "atea": ("toy", 116, 2, 0), "abilly": ("home", 80, 0, 0), "astorm": ("chase", 138, -2, .4), "aend": ("home", 92, 2, 0),
  "aghost": ("street", 126, -3, 0), "bice": ("waltz", 150, 0, 0), "bhook": ("dread", 84, -2, 0), "bplan": ("heist", 104, 0, .2), "bsled": ("toy", 132, 2, 0), "blodge": ("street", 104, 0, 0), "bcable": ("heist", 108, 1, .3), "belev": ("muzak", 118, 0, 0), "bstudio": ("dread", 80, 0, 0), "bgate": ("toy", 104, 4, 0), "bmast": ("dread", 84, -1, 0), "bsun": ("home", 72, -3, 0), "bwake": ("epic", 112, 0, .3), "bend": ("home", 96, 0, 0)})
MARKS = [("awall", r"^The boy picks him", "chase", 152, 2), ("atrack", r"^One light goes on", "street", 96, 2), ("afair", r"^And then the music starts", "organ", 150, 0), ("afair", r"^Then he jumps off", "chase", 150, 0), ("afair", r"^Hall of Mirrors", "dread", 84, 0), ("amirror", r"^Crash", "chase", 156, 0), ("amirror", r"^On the floor", "street", 84, 0),
  ("aghost", r"^Then a cold hand", "dread", 84, 0), ("aghost", r"^There's a Returned on", "toy", 112, 0), ("aghost", r"^Then the walls", "dread", 84, 0), ("aghost", r"^Under the sheets", "toy", 116, 0), ("aghost", r"^A second car", "chase", 164, 0), ("aghost", r"^It's half a cookie", "home", 80, 0), ("aghost", r"^Maybe it's pois", "toy", 112, 0),
  ("bice", r"^So they step", "dread", 84, 0), ("bice", r"^Theo\. I think", "toy", 116, 0), ("bice", r"^But Theo takes", "waltz", 172, 2), ("bice", r"^It's four", "pulse", 116, 0), ("bice", r"^And under their", "dread", 80, 0), ("bice", r"^We're too heavy", "pulse", 130, 0), ("bice", r"^So Mitts pushes", "toy", 132, 0), ("bice", r"^Forty frozen", "waltz", 196, 4), ("bice", r"^And right behind", "chase", 170, 0), ("bice", r"^The lady in the red", "home", 84, 2),
  ("acoast", r"^And then they go down", "chase", 172, 3), ("acoast", r"^Straight into six", "toy", 120, 0), ("aflash", r"^Day forty-one", "dread", 84, 0), ("aflash", r"^It's a small brown", "home", 88, 0), ("abehind", r"^They're the last words", "home", 76, 0), ("atea", r"^The cover comes off", "pulse", 112, 0),
  ("abilly", r"quarter to twelve", "pulse", 132, 0), ("astorm", r"^Ten steps", "dread", 80, 0), ("astorm", r"^One lamp in", "epic", 100, 0), ("astorm", r"^Eleven fifty-nine", "chase", 164, 0), ("aend", r"^Then every radio", "dread", 84, 0),
  ("bhook", r"^And then they all", "pulse", 116, 0), ("bplan", r"^But there are no ships", "dread", 84, 0), ("bplan", r"^So\. One tower", "pulse", 120, 0), ("bsled", r"^Over the hills", "chase", 156, 4), ("bsled", r"^Actually", "toy", 132, 2), ("bsled", r"^The red light blinks", "dread", 84, 0), ("bsled", r"^Lean! Lean", "chase", 168, 0), ("bsled", r"^Eight\. Nine", "toy", 120, 0),
  ("blodge", r"^And every guest", "dread", 84, 0), ("blodge", r"^Yes\.", "street", 112, 0), ("bcable", r"^I said something", "home", 76, 0), ("bcable", r"^The red light blinks", "pulse", 128, 0), ("bcable", r"^Then there are foot", "dread", 84, 0), ("bcable", r"^He's been fixing", "toy", 108, 0), ("bcable", r"^Avalanche", "chase", 170, 0), ("bcable", r"^So how do we", "toy", 112, 0),
  ("belev", r"^The light goes red", "dread", 84, 0), ("belev", r"^I'm taking", "muzak", 126, 0), ("bstudio", r"^And the whole window", "home", 72, 0), ("bstudio", r"^There are two tapes", "pulse", 100, 0), ("bstudio", r"^The last day", "street", 80, 0), ("bmast", r"^So he goes outside", "chase", 140, 0), ("bmast", r"^One end of the wire", "pulse", 116, 0), ("bmast", r"^They'll keep", "home", 84, 0), ("bmast", r"^He grabs", "chase", 160, 0),
  ("bsun", r"^The tape starts", "pulse", 112, 0), ("bsun", r"^It isn't Theo", "home", 80, 0), ("bsun", r"^Good morning", "epic", 96, 0), ("bend", r"^And then the machine", "dread", 84, 0), ("gtoll", r"tries to lift", "heist", 112, 2), ("gtoll", r"walk past the frozen", "pulse", 104, 2), ("gtoll", r"alarm goes off", "chase", 160, 2), ("gtoll", r"get back in their", "heist", 112, 2), ("gfake", r"comes running", "pulse", 118, 1), ("gride", r"One kilometre from", "pulse", 120, 0), ("gride", r"The engine starts", "chase", 164, 2), ("gbox", r"thread goes tight", "chase", 150, 0), ("gbox", r"An alarm clock\. Set", "pulse", 104, 0), ("gpipe", r"The eyes open", "chase", 156, -2), ("glane", r"The snowman blinks", "dread", 80, 0), ("gslope", r"one second, everything goes quiet", "chase", 168, 3), ("groom", r"old radio on the shelf", "pulse", 96, 0), ("gride", r"Eleven kilometres", "heist", 120, 0), ("gride", r"Fifty-five minutes", "chase", 164, 0), ("gclock", r"And she pours", "home", 84, 0), ("gclock", r"I never sent a clock", "dread", 76, 0)]
HUSH = [r"^Boo\.$", r"^Is it over\?", r"^And under their feet, the ice", r"^Ninety-nine", r"^But only one of them", r"^And he walks straight", r"^Nobody looks up", r"^For you\.", r"^My dog\.", r"^And they fly", r"^And an eye", r"^Hello, Biscuit", r"^Billy\.$", r"^And for the first time", r"^Coming\.", r"^For eleven", r"^He knows that voice", r"^That's my mum", r"^Then he says it again", r"^It's not dark any", r"^Nobody laughs", r"^Maintenance", r"^And it's frozen solid", r"^The cable car stops", r"^And the mountain wakes", r"^Wrong floor", r"^Mum\?$", r"^Don't ever talk", r"^So she never has", r"^He's got it", r"^Click\. A hand", r"^Morning\.", r"^He growls", r"^They all|^Message two will begin", r"^Back in line", r"^Your change", r"so cold that the key", r"engine coughs", r"^Then who did", r"^Wait\. Go back", r"^Ting\.$", r"in the dark breathes in", r"one second, everything goes quiet", r"snowman blinks", r"isn't even breathing", r"Biscuit sneezes", r"That's your voice", r"I'm already here", r"doesn't have any breath", r"^The hum dies", r"never sent a clock", r"own handwriting", r"wags his tail"]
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
    if EP2 or e.get("type") != "fx" or e["name"] not in NEWFX: continue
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

# ------------------------------------------------------------------ THE OTHER MITTS + MESSAGE TWO: every fx named in the script, on its word
def pop_(f=420): t = tt(.12); return np.sin(2 * np.pi * f * (t + 8.8 * t * t)) * np.exp(-t * 34)
def dingd(f=1319): d = 1.2; t = tt(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in ((1, 1, 3.5), (2.76, .3, 7), (5.4, .12, 14))) * .3
def shards(d=1.6): return sum(np.pad(ting()[: int(.5 * SR)] * (.3 + .5 * rng.random()), (int(rng.random() * (d - .6) * SR), 0))[: int(d * SR)] if False else np.pad(np.sin(2 * np.pi * (2500 + 5000 * rng.random()) * tt(.25)) * np.exp(-tt(.25) * 22) * .2, (lambda a: (a, int(d * SR) - a - int(.25 * SR)))(int(rng.random() ** 2 * (d - .3) * SR))) for _ in range(26)) + hp(noise(d), 3000) * env(d, .001, .12)
def rumb(d): return (lp(noise(d), 170) * 1.6 + lp(noise(d), 60) * 3) * np.minimum(1, np.minimum(tt(d) / .6, (d - tt(d)) / .5))
def zapx(d): return hp(noise(d), 1500) * (rng.random(int(d * SR)) > .72) * (.4 + .6 * np.exp(-tt(d) * 2.5)) * .7 + np.sign(sine(120, d)) * .12 * np.exp(-tt(d) * 1.2)
def steps(t0, n, per, surf, g=.4, run=0): [put(mix_sfx, t0 + k * per + .02 * rng.random(), step(run, surf), g) for k in range(n)]
WHERE = {"creak": "down|lever|stops|door", "clonk": "falls|hammer", "ting": "wonderful", "ding": "ding|open|floor|top", "glass": "crash", "gate": "closes", "dark": "out", "zap": "grabs", "tape": "starts", "doors": "open", "click": "click", "squeak": "takes", "scratch": "scratching", "rumble": "wakes", "steps": "footsteps", "blackout": "zzz"}
for e in EV:
    if not EP2 or e.get("type") != "fx": continue
    nm, t = e["name"], e["t"]; l = min(ALL, key=lambda l: abs(l["start"] - t)); d = max(.8, l["end"] - l["start"]); w = word_t(l, WHERE.get(nm, "zzz"))
    if nm == "hit" and l["w"] != "N" and l["end"] - l["start"] < .9: t = l["end"] + .12   # never on top of a one-word line
    if nm == "hit": put(mix_sfx, t, thump(46, 1.4, .4), .8); put(mix_sfx, t, lp(noise(.4), 2600) * env(.4, .001, .08), .45); put(mix_sfx, t - .28, whoosh(.32, 400, 4200), .28)
    elif nm == "tick": [put(mix_sfx, t + k * .5, tickc(k % 2), .5) for k in range(int(d / .5) + 1)]
    elif nm == "glow": [put(mix_sfx, t + k * .09, note("box", n), .25) for k, n in enumerate((72, 76, 79, 84, 88))]; [put(mix_sfx, word_t(l, "ten") + k * .06, note("box", 76 + (k * 5) % 17), .12) for k in range(24)] if "ten" in l["t"] else None
    elif nm == "squeak": put(mix_sfx, w, squeak(.35), .3); put(mix_sfx, w + .3, squeak(.25), .2)
    elif nm == "organ": put(mix_sfx, w, thump(90, .3, .08), .5)
    elif nm == "breath": x = bp(noise(1.7), 500, 2400) * swell(1.7, .35); put(mix_sfx, word_t(l, "breathe"), x, .6)
    elif nm == "glass": put(mix_sfx, w, shards(), .9); put(mix_sfx, w, thump(70, .6, .15), .6)
    elif nm == "creak": put(mix_sfx, w, creak(1.2), .55); put(mix_sfx, w + .1, clang(1.0), .25)
    elif nm == "click": [put(mix_sfx, x, clang(.25) * .6 + np.pad(click(.05) * 3, (0, int(.25 * SR) - int(.05 * SR))), .6) for x in words_t(l, "click")]
    elif nm == "slide": put(mix_sfx, t, bp(noise(d + .8), 400, 3500) * swell(d + .8, .5), .4)
    elif nm == "air": put(mix_sfx, t, bp(noise(d + 1.2), 250, 1100) * swell(d + 1.2, .5), .3)
    elif nm == "crash": put(mix_sfx, w + (.2 if w == l["start"] else 0), thump(52, 1.2, .3), .9); put(mix_sfx, w + .15, lp(noise(1.6), 1100) * env(1.6, .005, .35), .7)
    elif nm == "scratch": [put(mix_sfx, w + k * .16 + .03 * rng.random(), hp(lp(noise(.12), 4200), 1200) * swell(.12, .4), .5) for k in range(9)]
    elif nm == "alarm": put(mix_sfx, word_t(l, "rings|alarm"), ring(1.1), .6)
    elif nm == "wind": put(mix_sfx, t, bp(noise(d + 1.2), 300, 1500) * swell(d + 1.2, .3), .5); put(mix_sfx, t, door_bang(), .3)
    elif nm == "clonk": put(mix_sfx, w, clang(.9) * .8 + thump(160, .9, .04) * .5, .8)
    elif nm == "gate": put(mix_sfx, w - .1, creak(1.0), .5); put(mix_sfx, w + .6, door_bang(), .9)
    elif nm == "needles": [put(mix_sfx, word_t(l, "starts") + k * .24, click(.04) * 1.2 + thump(2600, .04, .006) * .4, .4) for k in range(8)]
    elif nm == "static": put(mix_sfx, t, hp(lp(noise(d + .6), 4500), 600) * (.5 + .5 * (rng.random(int((d + .6) * SR)) > .5)) * swell(d + .6, .15), .24); put(mix_sfx, t, click(.04) * 4, .5)
    elif nm == "hum": put(mix_sfx, t, humm(d + 1.2), .4); put(mix_sfx, t, thump(40, 1.5, .5), .5)
    elif nm == "ting": put(mix_sfx, t - .05, ting(), .6)
    elif nm == "steps": steps(w + .1, 5, .42, "stone", .9); [put(mix_sfx, w + .1 + k * .42, thump(85, .25, .06), .7) for k in range(5)]
    elif nm == "rumble": put(mix_sfx, t, rumb(d + 1.6), .9)
    elif nm == "ding": put(mix_sfx, t - .05, dingd(), .5); put(mix_sfx, t + .15, lp(noise(.8), 700) * swell(.8, .4), .25)
    elif nm == "muzak": pass
    elif nm == "dark": f = np.linspace(110, 28, int(1.4 * SR)); put(mix_sfx, w, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(.7, 0, int(1.4 * SR)), .7); [put(mix_sfx, w + k * .28, thump(60, .4, .1), .6) for k in range(3)]
    elif nm == "zap": put(mix_sfx, w + .1, zapx(2.4), .8); put(mix_sfx, w + .1, thump(55, 1.2, .3), .9)
    elif nm == "tape": put(mix_sfx, w, click(.05) * 3, .6); put(mix_sfx, w, hp(lp(noise(d + 1), 2600), 500) * swell(d + 1, .5) * (1 + .4 * np.sign(sine(6, d + 1))), .12)
    elif nm == "doors": [put(mix_sfx, w + k * .07 + .03 * rng.random(), thump(150 - 8 * k, .25, .05) + hp(noise(.25), 1800) * env(.25, .001, .02) * .5, .6 - .04 * k) for k in range(9)]
    elif nm == "blackout": put(mix_sfx, l["end"] + .1, thump(36, 3, .9), 1.0)
def boing(): d = 1.1; t = tt(d); return np.sin(2 * np.pi * (170 * t + 26 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 3) / 11)) * np.exp(-t * 3.4) * .6
def barkx(): d = .22; t = tt(d); f = 520 - 900 * t; return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .35 + bp(noise(d), 500, 2600) * .9) * np.minimum(1, t / .012) * np.exp(-t * 15)
CUES = [(r"^A skeleton jumps", "jumps", lambda t: put(mix_sfx, t - .1, boing(), .6)), (r"^A skeleton jumps", "out", lambda t: [put(mix_sfx, t + k * .09, thump(700 + 90 * (k % 3), .06, .012), .4) for k in range(9)]), (r"^A giant spider", "drops", lambda t: put(mix_sfx, t, whoosh(.35, 2600, 500), .5)), (r"^They sit down in", "up", lambda t: [put(mix_sfx, t - .5 + k * .2, clang(.3), .35) for k in range(4)]), (r"^And then, in the dark", "barks", lambda t: [put(mix_sfx, t + .25 + k * .32, barkx(), .7) for k in range(2)]), (r"^And then, in the dark", "And", lambda t: put(mix_sfx, t - .1, click(.05) * 4, .6)), (r"^Then the tracks", "split", lambda t: put(mix_sfx, t, clang(.9) + screech(.9) * .3, .5)), (r"^Theo eats it", "eats", lambda t: [put(mix_sfx, t + .2 + k * .2, hp(noise(.1), 1200) * env(.1, .002, .03), .6) for k in range(3)]), (r"^There's a Returned on the back", "ticket", lambda t: put(mix_sfx, t, click(.05) * 3, .5)), (r"^Then the walls", "white", lambda t: [put(mix_sfx, t + k * .3, whoosh(.5, 300, 1400), .4) for k in range(3)]),
  (r"^Forty Returned, on ice", "skates", lambda t: [put(mix_sfx, t - .3 + k * .45, hp(lp(noise(.4), 6000), 2200) * swell(.4, .3), .3) for k in range(4)]), (r"^So they step", "step", lambda t: put(mix_sfx, t, step(0, "stone"), .9)), (r"^Mitts dances with", "go", lambda t: [put(mix_sfx, t - .1, thump(90, .4, .1), .8), put(mix_sfx, t - .35, squeak(.3), .3)]), (r"^The red light blinks. Forty dancers", "stop", lambda t: put(mix_sfx, t, hp(lp(noise(.35), 6000), 1800) * env(.35, .002, .1), .6)), (r"^And under their feet, the ice", "says", lambda t: [put(mix_sfx, t + .1, icecrack(1.1), .9), put(mix_sfx, t + 1.0, icecrack(.7), .6)]), (r"^No\. They can't walk", "skates", lambda t: put(mix_sfx, t + .1, ting(), .5)), (r"^The first one pushes", "pushes", lambda t: [put(mix_sfx, t + k * .28 + (1.2 if k > 1 else 0), thump(150, .2, .05) + np.pad(click(.05) * 2, (0, int(.2 * SR) - int(.05 * SR))), .7) for k in range(8)]), (r"^Forty frozen dancers", "slide", lambda t: put(mix_sfx, t - .5, hp(lp(noise(3.4), 5000), 1500) * swell(3.4, .4), .3)), (r"^Forty frozen dancers", "politest", lambda t: [put(mix_sfx, t + k * .5, dingd(1319 + 200 * k), .25) for k in range(2)]), (r"^And right behind them, the ice", "breaks", lambda t: [put(mix_sfx, t - .6 + k * .35, icecrack(.9), .8) for k in range(5)]), (r"^Run, Biscuit! Run", "run", lambda t: [put(mix_sfx, t + k * .4, icecrack(.8), .6) for k in range(4)] + [steps(t, 8, .17, "stone", .5, 1)]), (r"^The lady in the red", "opens", lambda t: put(mix_sfx, t, dingd(1047), .3)),
  (r"^Mitts lifts one hand", "hops", lambda t: [put(mix_sfx, t + k * .45, thump(90, .2, .05), .5) for k in range(4)]), (r"^And he walks straight", "walks", lambda t: steps(t, 7, .2, "snow", .3)), (r"^Mitts looks over", "running", lambda t: steps(t, 6, .2, "snow", .5, 1)), (r"^Past the pines", "past", lambda t: steps(t, 14, .28, "snow", .5, 1)), (r"^Past the pines", "hedge", lambda t: put(mix_sfx, t, hp(noise(.5), 1500) * env(.5, .02, .15), .4)),
  (r"^They're standing under", "wheel", lambda t: put(mix_sfx, t, creak(1.4), .4)), (r"^Mitts jumps on", "jumps", lambda t: put(mix_sfx, t, thump(120, .3, .06), .5)), (r"^Then he jumps off", "runs", lambda t: steps(t, 9, .2, "snow", .5, 1)), (r"^And one of them isn't", "one", lambda t: put(mix_sfx, t, ting(), .3)), (r"^And the last one puts", "finger", lambda t: put(mix_sfx, t, hp(noise(.7), 3500) * swell(.7, .3), .2)), (r"^On the floor", "address", lambda t: put(mix_sfx, t, hp(noise(.3), 2500) * swell(.3, .4), .3)),
  (r"^So Theo puts his hat", "hat", lambda t: put(mix_sfx, t, pop_(), .4)), (r"^From the top", "storm", lambda t: put(mix_sfx, t, rumb(3), .4)), (r"^Because in front", "stops", lambda t: put(mix_sfx, t, screech(1.0), .4)), (r"^Through a snowdrift", "snowdrift", lambda t: put(mix_sfx, t, lp(noise(.5), 1500) * env(.5, .005, .12), .7)), (r"^Through a snowdrift", "billboard", lambda t: put(mix_sfx, t, thump(110, .4, .08) + hp(noise(.4), 1500) * env(.4, .002, .08) * .6, .8)), (r"^Through a snowdrift", "washing", lambda t: put(mix_sfx, t, whoosh(.4, 300, 1500), .5)),
  (r"^Eleven floors down", "down", lambda t: steps(t, 12, .2, "stone", .5, 1)), (r"^All the way down", "room", lambda t: put(mix_sfx, t, creak(1.1), .4)), (r"^So Mitts does the only", "cookie", lambda t: put(mix_sfx, t, pop_(520), .3)), (r"^It's a small brown dog", "cookie", lambda t: [put(mix_sfx, t + k * .16, hp(noise(.06), 1500) * env(.06, .001, .015), .5) for k in range(3)]), (r"^The cover comes off", "off", lambda t: put(mix_sfx, t, clang(.6), .5)), (r"^Then Mitts looks at", "tag", lambda t: put(mix_sfx, t, ting(), .3)), (r"^Ten steps", "falls", lambda t: put(mix_sfx, t, thump(80, .5, .12) + lp(noise(.5), 1500) * env(.5, .004, .1) * .5, .8)), (r"^Ten steps", "ten", lambda t: steps(t, 9, .3, "snow", .5)), (r"^They stand shoulder", "stand", lambda t: steps(t, 16, .12, "snow", .35)), (r"^So three boys", "walk", lambda t: steps(t, 8, .34, "snow", .5)), (r"^Billy takes a bite", "bite", lambda t: put(mix_sfx, t, hp(noise(.12), 1200) * env(.12, .002, .03), .7)), (r"^Grandma's needles stop", "drops", lambda t: put(mix_sfx, t + .3, thump(260, .15, .03), .6)),
  (r"^And then they all turned", "turned", lambda t: [put(mix_sfx, t + k * .02, step(0, "snow"), .3) for k in range(12)]), (r"^Captain Varga puts", "puts", lambda t: put(mix_sfx, t + .2, hp(noise(.2), 1800) * swell(.2, .4) + np.pad(thump(170, .1, .03), (0, int(.1 * SR))), .5)), (r"^Over the hills", "owl", lambda t: [put(mix_sfx, t + k * .24, sine(410 - 40 * k, .2) * np.sin(np.pi * np.linspace(0, 1, int(.2 * SR))), .3) for k in range(2)]), (r"^And every guest", "down", lambda t: put(mix_sfx, t, hp(noise(.5), 2000) * swell(.5, .3), .5)), (r"^Then Billy walks up", "walks", lambda t: steps(t, 5, .36, "stone", .4)), (r"^A porter comes", "comes", lambda t: steps(t, 6, .3, "stone", .4)), (r"^Billy holds the lever", "holds", lambda t: put(mix_sfx, t, clang(.6), .4)),
  (r"^Eight\. Nine\. Ten\. Billy", "grabs", lambda t: put(mix_sfx, t, clang(.7), .6)), (r"^And it's frozen", "solid", lambda t: put(mix_sfx, t, icecrack(.8), .5)), (r"^He hits it", "breaks", lambda t: put(mix_sfx, t, icecrack(1.0), .7)), (r"^The whole mountain", "mountain", lambda t: put(mix_sfx, t, rumb(8), 1.0)), (r"^The whole mountain", "first", lambda t: put(mix_sfx, t + .3, clang(1.5) + thump(50, 1.5, .4), .8)), (r"^The whole mountain", "second", lambda t: put(mix_sfx, t + .3, clang(1.5) + thump(45, 1.5, .4), .8)), (r"^They crash into", "snaps", lambda t: put(mix_sfx, t, note("pizz", 34) * 2 + np.pad(whoosh(.4, 900, 3500), (0, max(0, int(.5 * SR) - int(.4 * SR)))), .8)),
  (r"^The light goes red", "around", lambda t: [put(mix_sfx, t + k * .12, creak(.5), .35) for k in range(4)]), (r"^I'm taking the stairs", "stairs", lambda t: steps(t, 8, .2, "stone", .5, 1)), (r"^There are fifty-one", "takes", lambda t: steps(t, 10, .19, "stone", .5, 1)), (r"^The last day", "fight", lambda t: put(mix_sfx, t + 1.6, door_bang(), .5)), (r"^So Mrs", "ties", lambda t: put(mix_sfx, t, squeak(.25), .2)), (r"^Up on the mast", "snapped", lambda t: put(mix_sfx, t, note("pizz", 36) * 2, .9)), (r"^Two hundred metres of", "ice", lambda t: put(mix_sfx, t, icecrack(.8), .4)), (r"^His foot slips", "slips", lambda t: put(mix_sfx, t, shards(.8), .5)), (r"^The lights come on", "holding", lambda t: put(mix_sfx, t, zapx(6), .22)), (r"^Theo! I trust", "theo", lambda t: put(mix_sfx, t, zapx(3), .2)),
  (r"^Every head on Earth", "tight", lambda t: put(mix_sfx, t, note("pizz", 40) * 2, .9)), (r"^Every head on Earth", "step", lambda t: put(mix_sfx, t, step(0, "snow"), .8)), (r"^Please walk", "walk", lambda t: steps(t, 6, .3, "snow", .6)), (r"^Click\. A hand", "click", lambda t: put(mix_sfx, t, click(.06) * 6 + thump(120, .06, .02), .9)), (r"^You don't have to wait", "find", lambda t: put(mix_sfx, t, dingd(1047), .3)), (r"^The man in the toll", "goes", lambda t: steps(t, 6, .36, "snow", .45)), (r"^And the line for the toilet", "moves", lambda t: [steps(t + k * .05, 4, .33, "snow", .3) for k in range(4)]), (r"^Billy lets go", "lets", lambda t: put(mix_sfx, t, clang(.7), .4)), (r"^And up on the mast", "smoking", lambda t: put(mix_sfx, t, hp(noise(1.4), 3500) * env(1.4, .02, .4), .25)), (r"^There's a third tape", "third", lambda t: put(mix_sfx, t, thump(38, 2, .6), .7)), (r"^Far out over", "one", lambda t: put(mix_sfx, t, thump(200, .4, .08), .4)), (r"^Far out over", "ten", lambda t: [put(mix_sfx, t + k * .04, thump(200 + 12 * k, .3, .06), .25) for k in range(10)]), (r"^Far out over", "hundreds", lambda t: put(mix_sfx, t, rumb(3), .7))]
if EP2:
    for l in ALL:
        for pat, wd, fn in CUES:
            if re.search(pat, l["t"]): fn(word_t(l, wd))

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
