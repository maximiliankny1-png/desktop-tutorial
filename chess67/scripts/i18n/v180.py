# v1.8 UI strings (accounts, friends, challenges, live games) for all 40 translations, builder-written.
# keys: scripts/i18n/v180/keys.json (English, in order); one JSON array per language: scripts/i18n/v180/<code>.json
# Run: python scripts/i18n/v180.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
D = os.path.join(os.path.dirname(__file__), "v180")
K = json.load(open(os.path.join(D, "keys.json"), encoding="utf8"))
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
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    done += 1
print("v1.8 locales updated:", done)
