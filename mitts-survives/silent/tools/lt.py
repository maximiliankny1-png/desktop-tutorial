# prints the mid time of chosen lines: python3 tools/lt.py scene:idx,idx scene:all  -> comma list (and a legend on stderr)
import json, sys
TL = json.load(open('timeline.json')); out = []
for arg in sys.argv[1:]:
    sid, idx = arg.split(':'); S = next(s for s in TL['scenes'] if s['id'] == sid)
    ids = range(len(S['lines'])) if idx == 'all' else [int(i) for i in idx.split(',')]
    for i in ids:
        L = S['lines'][i]; t = round(L['start'] + (L['end'] - L['start']) * .6, 1); out.append(str(t)); print(f"{t:7.1f} {sid}:{i} {L['t'][:70]}", file=sys.stderr)
print(','.join(out))
