# rough timeline from the script (2.5 words/s) so stills can be checked before the voice is done
import re, json, importlib.util, sys, types
src = open("build_audio.py").read().split("m = Mix(")[0]
src = src.replace("import zaudio\n", "class _Z:\n    REFS = {}\n    def __getattr__(self, k): return lambda *a, **k2: None\nzaudio = _Z()\n", 1)
g = {"__file__": "build_audio.py"}; exec(src, g)
t = 0; scenes = []; words = []
for i, sc in enumerate(g["SCENES"]):
    cur = sc.get("lead", .22); lines = []
    for j, ln in enumerate(sc.get("vo", [])):
        ws = ln[0].split(); d = len(ws) / 2.5 + .3; st = t + cur
        for k, w in enumerate(ws): words.append(dict(w=w, s=round(st + k * (d - .3) / len(ws), 3), e=round(st + (k + 1) * (d - .3) / len(ws), 3), line=f"{i}_{j}", who=None))
        lines.append(dict(start=round(st, 3), end=round(st + d, 3), text=ln[0], who=None)); cur += d + sc.get("gap", .18)
    dur = max(sc.get("min", 0), cur + .25); scenes.append(dict(id=sc["id"], start=round(t, 3), dur=round(dur, 3), lines=lines, tip=sc.get("tip"))); t += dur
tl = dict(total=round(t, 3), part=1, scenes=scenes, words=words)
open("timeline.js", "w").write("window.TL=" + json.dumps(tl) + ";\n"); print("total", round(t, 1))
for s in scenes: print(s["id"], s["start"])
