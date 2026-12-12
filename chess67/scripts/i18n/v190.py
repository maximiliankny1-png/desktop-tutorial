# v1.9.0 UI strings (Plus, ads, one-page review, Lichess, licences, course skips) for all 40 translations, builder-written.
# keys: scripts/i18n/v190/keys.json (English, in order); one JSON array per language: scripts/i18n/v190/<code>.json
# Run: python scripts/i18n/v190.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
D = os.path.join(os.path.dirname(__file__), "v190")
K = json.load(open(os.path.join(D, "keys.json"), encoding="utf8"))
# keys whose English text changed in v1.9.0 (their new versions are in keys.json)
OLD = ["Answer from what the video taught. You pass with 4 out of 5 (80%).", "Human bots: Maia chess networks by the CSSLab, University of Toronto (GPLv3)."]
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
print("v1.9.0 locales updated:", done)
