"""Spacing lint: python3 space.py lint.json  (from `node render.js lint 0.5`).
Flags two figures on the same ground line closer than: human-human 330 px, dog-human 150 px (scaled by size), at any sample."""
import json, sys
d = json.load(open(sys.argv[1])); bad = {}
TL = json.load(open("timeline.json"))["scenes"]
def scene_at(t):
    for S in TL:
        if S["start"] <= t < S["start"] + S["dur"]: return S["id"]
    return "?"
MAIN = ("M", "T", "O", "C", "B", "P", "K", "G", "Z")
for fr in d:
    seen = set(); figs = []
    for f in fr["figs"]:
        if f.get("id") in MAIN and f.get("pose") not in ("off",) and f.get("a", 1) > .3 and f["id"] not in seen: seen.add(f["id"]); figs.append(f)
    for i, a in enumerate(figs):
        for b in figs[i + 1:]:
            if abs(a["y"] - b["y"]) > 40: continue
            k = min(a["s"], b["s"]) / 520
            need = (150 if "B" in (a["id"], b["id"]) else 330) * max(k, .45) if "B" not in (a["id"], b["id"]) else 150 * (max(a["s"], b["s"]) / 520)
            dx = abs(a["x"] - b["x"])
            if "lie" in (a["pose"], b["pose"]) and "B" in (a["id"], b["id"]): need *= .8
            if dx < need:
                sc = scene_at(fr["t"])
                key = f'{sc} ' + "+".join(sorted((a["id"], b["id"])))
                bad.setdefault(key, []).append((fr["t"], dx, a["x"], b["x"]))
print(len(bad), "pair groups")
for k, v in bad.items():
    print(f'{k:28s} n={len(v):3d}  t={v[0][0]:.1f}..{v[-1][0]:.1f}  min dx {min(x[1] for x in v)}  e.g. {v[0][2]},{v[0][3]}')
