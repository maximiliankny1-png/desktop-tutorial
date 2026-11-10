# python3 tools/when.py "regex" ...  -> start/end of matching lines
import json, re, sys
tl = json.load(open('timeline.json'))
for pat in sys.argv[1:]:
    for s in tl['scenes']:
        for l in s['lines']:
            if re.search(pat, l['t']): print(f"{s['id']:8s} {l['start']:7.1f}-{l['end']:7.1f}  {l['w']} {l['t'][:70]}")
