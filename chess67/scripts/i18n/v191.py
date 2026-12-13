# v1.9.1 UI strings (custom clocks, Chess960, custom positions, Elo stakes, game-in-progress bar, review, update) for
# all 40 translations, builder-written. keys: v191/keys.json; one JSON array per language: v191/<code>.json
# Run: python scripts/i18n/v191.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
D = os.path.join(os.path.dirname(__file__), "v191")
K = json.load(open(os.path.join(D, "keys.json"), encoding="utf8"))
OLD = ["Counts for your online rating", "Invalid position", "You're in a live game"]
done = 0
for f in sorted(os.listdir(D)):
    if f == "keys.json" or not f.endswith(".json"):
        continue
    code = f[:-5]
    vals = json.load(open(os.path.join(D, f), encoding="utf8"))
    assert len(vals) == len(K), (code, len(vals), len(K))
    p = os.path.join(ROOT, "public", "locales", f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    for k, v in zip(K, vals):
        d[k] = v
    for k in OLD:
        d.pop(k, None)
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    done += 1
print("v1.9.1 locales updated:", done)
