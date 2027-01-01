"""Builds timeline.json / timeline.js from script.py + the voiced clips in vo/ (falls back to estimated durations
for clips that aren't voiced yet, so the picture can be tested while the voices are still rendering).
python3 timeline.py [--est]   --est = ignore voices and estimate everything"""
import json, os, sys, hashlib
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import script
VO = os.path.join(HERE, "vo")
EST = "--est" in sys.argv
def key(l): return hashlib.md5(f'{l["w"]}|{l["t"]}|{l["mood"]}'.encode()).hexdigest()[:12]
wj = os.path.join(VO, "words.json"); WORDS = json.load(open(wj)) if os.path.exists(wj) and not EST else {}
GAP = {"N": .17, "M": .2, "T": .2, "O": .2, "X": .35, "C": .2, "G": .28, "Y": .3, "V": .3, "P": .2, "H": .4}   # tighter than before (.28-.5): see ../RETENTION.md
BEAT = {"Nothing.": .8, "He growls.": 1.1, "Ninety-nine.": .7, "And they fly.": .95, "My dog.": .5, "Nobody looks up.": .5, "For you.": .4, "Hello, Biscuit.": .5, "And an eye looks back.": .5, "Billy.": .7, "Rat.": .4, "Coming.": .5, "For eleven seconds.": .5, "He knows that voice.": .4, "That's my mum.": 1.0, "Exactly.": .3, "Never again.": .3, "Even the snowman.": .4, "It's not dark any more.": .5, "Nobody laughs.": .7, "Are we there yet?": .3, "Sorry.": .4, "Yes.": .4, "Mitts looks down.": .3, "The cable car stops.": .5, "And it's frozen solid.": .4, "Maintenance.": .5, "And the mountain wakes up.": .6, "Nobody says anything. Nobody ever says anything in an elevator.": .8, "Cold today.": .5, "Yes. Very.": .4, "Could be worse.": .5, "Wrong floor.": .5, "Mum?": .7, "She doesn't turn around.": .3, "Don't ever talk to me again!": .5, "So she never has.": .5, "He grabs both ends!": .9, "Please walk to the...": .15, "Click. A hand stops the tape.": .4, "It isn't Theo's.": .5, "Mum.": .5, "Morning.": .5}   # silence only where it means something
t = 0.0; scenes = []; voiced = missing = 0
for sc in script.S:
    start = t; cur = t + (.12 if sc["id"] not in ("title", "end") else 0); lines = []
    for l in sc["lines"]:
        d = dict(l); d["idx"] = len(lines)
        if l["w"] == "-":
            dur = l.get("hold", 2.0); words = []
        else:
            p = os.path.join(VO, key(l) + ".wav")
            if not EST and os.path.exists(p) and key(l) in WORDS:
                info = sf.info(p); dur = info.frames / info.samplerate; words = [dict(w=w, s=round(cur + s, 3), e=round(cur + e, 3)) for w, s, e in WORDS[key(l)]]; d["wav"] = os.path.relpath(p, HERE); voiced += 1
            else:
                n = len(l["t"].split()); dur = n / 2.55 * .75 + .3; missing += 1
                ws = l["t"].split(); tot = sum(len(x) for x in ws); a = cur; words = []
                for x in ws:
                    e = a + dur * .92 * len(x) / tot; words.append(dict(w=x, s=round(a, 3), e=round(e, 3))); a = e
        d["start"] = round(cur, 3); d["end"] = round(cur + dur, 3); d["words"] = words; lines.append(d)
        cur += dur + GAP.get(l["w"], .2) + BEAT.get(l["t"], 0) + (.9 if l.get("card") else 0) + (.4 if l["w"] == "-" else 0)
    dur_total = (sc.get("hold") or 0) if not lines else max(sc.get("hold") or 0, cur - t + .1)
    if sc["id"] == "end": dur_total = sc["hold"]
    if sc["id"] in ("aghost", "bice"): dur_total = round(dur_total * 60) / 60   # added later: whole frames, so the finished render of the other scenes can be reused
    scenes.append(dict(id=sc["id"], set=sc["set"], title=sc["title"], clock=sc["clock"], mood=sc["mood"], cast=sc["cast"], start=round(t, 3), dur=round(dur_total, 3), lines=lines, **{k: sc[k] for k in ("day", "day2", "tod", "bus", "rail", "winter", "xmas", "night") if k in sc}))
    t += dur_total
tl = dict(total=round(t, 3), scenes=scenes)
json.dump(tl, open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
open(os.path.join(HERE, "timeline.js"), "w").write("window.TL=" + json.dumps(tl) + ";\n")
print(f"total {t:.1f}s = {int(t // 60)}:{int(t % 60):02d}   voiced {voiced}, estimated {missing}")
for s in scenes: print(f'  {s["id"]:8s} {s["start"]:7.1f} {s["dur"]:6.1f}  {s["title"]}')
