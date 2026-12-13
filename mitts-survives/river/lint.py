"""Visual + gravity lint. python3 lint.py lint.json   (lint.json from `node render.js lint 1.5`)
Flags: characters overlapping, figures cut by the frame edge in non-close shots, heads under the caption band, a figure's ground
contact off its set's ground line, wrong relative scale (dog / people)."""
import json, sys
d = json.load(open(sys.argv[1])); bad = []
GROUND = {"basement": 900, "street": 880, "underpass": 860, "depot": 880, "stadium": 880, "field": 880, "infirmary": 880, "gen": 880, "radioroom": 880}
for fr in d:
    figs = [f for f in fr["figs"] if f.get("id") in ("M", "T", "O", "P", "B")]
    for i, a in enumerate(figs):
        for b in figs[i + 1:]:
            if "B" in (a["id"], b["id"]): continue
            if abs(a["x"] - b["x"]) < .3 * min(a["s"], b["s"]) and abs(a["y"] - b["y"]) < 60 and "lie" not in (a["pose"], b["pose"]): bad.append((fr["t"], f'{a["id"]}+{b["id"]} overlap (dx {abs(a["x"]-b["x"])})'))
        c = a["cam"]
        if c:
            hw = .34 * a["s"] * c["z"]; sx = 960 + (a["x"] - c["x"]) * c["z"]; hy = 540 + (a["y"] - .88 * a["s"] - c["y"]) * c["z"]; fy = 540 + (a["y"] - c["y"]) * c["z"]
            if c["cam"] in ("wide", "follow", "reveal") and (sx - hw < -10 or sx + hw > 1930) and -300 < sx < 2200: bad.append((fr["t"], f'{a["id"]} cut by frame edge in {c["cam"]} (sx {int(sx)})'))
            if c["cam"] in ("wide", "follow", "med", "two") and 880 < hy < 1010 and a["pose"] not in ("lie",): bad.append((fr["t"], f'{a["id"]} head under caption band (y {int(hy)})'))
            g = GROUND.get(c["set"])
            if g and a["pose"] in ("stand", "walk", "run", "push", "crouch", "point", "shush", "cough") and a["id"] != "P" and abs(a["y"] - g) > 1 and c["set"] != "infirmary": bad.append((fr["t"], f'{a["id"]} feet at y={a["y"]}, ground is {g} in {c["set"]}'))
    sizes = {f["id"]: f["s"] for f in figs}
    if "B" in sizes and "M" in sizes and not .38 < sizes["B"] / sizes["M"] < .5: bad.append((fr["t"], "dog scale off"))
print(len(bad), "issues in", len(d), "samples")
seen = {}
for t, m in bad:
    k = m.split(" (")[0]; seen.setdefault(k, []).append(t)
for k, v in sorted(seen.items(), key=lambda kv: -len(kv[1])): print(f"{len(v):4d}  {k}   e.g. t={', '.join(str(round(x)) for x in v[:6])}")
