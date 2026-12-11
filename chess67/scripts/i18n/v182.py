# v1.8.2 UI strings (quick setup, download section, Friends tab, puzzle skip, Sev + chess.com, Esc) for all 40
# translations, builder-written. Keys: scripts/i18n/v182/keys.json (English, in order); values: v182/a.json + b.json.
# Run: python scripts/i18n/v182.py
import json, os
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, "..", "..")
K = json.load(open(os.path.join(HERE, "v182", "keys.json"), encoding="utf8"))
T = {}
for f in ("a.json", "b.json"):
    T.update(json.load(open(os.path.join(HERE, "v182", f), encoding="utf8")))
GONE = ("F11 switches between fullscreen and a window; Esc leaves fullscreen.", "Focus mode: board only (Esc leaves)", "Leave focus mode (Esc)")
done = 0
for code, vals in sorted(T.items()):
    assert len(vals) == len(K), (code, len(vals), len(K))
    p = os.path.join(ROOT, "public", "locales", f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    for k, v in zip(K, vals):
        d[k] = v
    for g in GONE:
        d.pop(g, None)
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    done += 1
print("v1.8.2 locales updated:", done)
