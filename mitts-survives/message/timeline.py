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
GAP = {"N": .17, "M": .2, "T": .2, "O": .2, "X": .3, "C": .2, "G": .32, "Y": .35}   # tighter than before (.28-.5): see ../RETENTION.md
BEAT = {"Nothing.": 1.1, "Nobody moves.": .8, "The needles stop.": .8, "Grandma?": .5, "He never came.": .6, "Ting.": .5, "The hum dies.": .7, "Biscuit sneezes.": .5, "The snowman blinks.": .8, "Mitts looks at the snowman.": .4, "Thanks for leaving.": .7, "Biscuit touches the box.": .7, "He pushes the button.": .7, "And she pours!": .9, "You're late.": .7, "Not the knitting.": .4, "Young man. I call you young man.": .4, "Nobody is touching it.": .25, "What clock?": .7, "He doesn't have any breath.": .5, "Don't worry, Mitts. I'm already here.": .9, "Mitts. That's your voice.": .5, "And for one second, everything goes quiet.": .5}   # silence only where it means something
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
    scenes.append(dict(id=sc["id"], set=sc["set"], title=sc["title"], clock=sc["clock"], mood=sc["mood"], cast=sc["cast"], start=round(t, 3), dur=round(dur_total, 3), lines=lines, **{k: sc[k] for k in ("day", "day2", "tod", "bus", "rail", "winter", "xmas", "night") if k in sc}))
    t += dur_total
tl = dict(total=round(t, 3), scenes=scenes)
json.dump(tl, open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
open(os.path.join(HERE, "timeline.js"), "w").write("window.TL=" + json.dumps(tl) + ";\n")
print(f"total {t:.1f}s = {int(t // 60)}:{int(t % 60):02d}   voiced {voiced}, estimated {missing}")
for s in scenes: print(f'  {s["id"]:8s} {s["start"]:7.1f} {s["dur"]:6.1f}  {s["title"]}')
