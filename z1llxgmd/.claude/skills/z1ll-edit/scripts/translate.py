#!/usr/bin/env python3
"""Step 3. German -> English. YOU (Claude) do the translating; this script moves the lines in and out.

  python3 translate.py <id> export          -> translate/todo_01.json, todo_02.json ... (120 lines each)
  (write translate/done_01.json etc: [{"id": 12, "en": "..."}, ...]  - same ids, English only)
  python3 translate.py <id> merge           -> puts every "en" into transcript.json, reports what is still missing
  python3 translate.py <id> export --only 300-420   (re-export a range, e.g. after fixing speakers)

Translation rules: reference/CAPTIONS.md ("Translating German"). Casual, short, gamer English. Keep names.
"""
import argparse
from zl import *

ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('cmd', choices=['export', 'merge'])
ap.add_argument('--only'); a = ap.parse_args()
d = vod_dir(a.id); T = load(d / 'transcript.json'); td = d / 'translate'; td.mkdir(exist_ok=True)

if a.cmd == 'export':
    lo, hi = map(int, a.only.split('-')) if a.only else (0, 10**9)
    todo = [{'id': s['id'], 'spk': s['speaker'], 't': ts(s['start']), 'de': s['text']}
            for s in T if s['lang'] != 'en' and (s['en'] is None or a.only) and lo <= s['id'] <= hi]
    for f in td.glob('todo_*.json'): f.unlink()
    for i in range(0, len(todo), 120):
        save(td / f'todo_{i//120+1:02d}.json', todo[i:i+120])
    print(f'{len(todo)} German lines -> {(len(todo)+119)//120} file(s) in {td}. Write done_NN.json for each, then run merge.')
else:
    by = {s['id']: s for s in T}; n = 0
    for f in sorted(td.glob('done_*.json')):
        for r in load(f):
            if r.get('id') in by and r.get('en'): by[r['id']]['en'] = r['en'].strip(); n += 1
    save(d / 'transcript.json', T)
    miss = [s['id'] for s in T if not s['en']]
    tag = {'z1ll': 'Z', 'swayy': 'S', 'unknown': '?'}
    with open(d / 'transcript_en.txt', 'w') as f:      # English-only view, handy for picking moments
        for s in T: f.write(f"#{s['id']} {ts(s['start'])} {tag[s['speaker']]}| {s['en'] or '['+s['text']+']'}\n")
    print(f'merged {n} translations. still missing: {len(miss)}' + (f' (ids {miss[:20]}...)' if miss else '') + f'\nEnglish view: {d/"transcript_en.txt"}')
