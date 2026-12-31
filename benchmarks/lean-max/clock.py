"""How each run used the clock: thinking tokens before START, between START and 0, number of checks, edits before time was up."""
import json, sys, re, glob, os
pat = sys.argv[1] if len(sys.argv) > 1 else '*'
print(f"{'run':30s} calls  checks(left)            think-size before START / START..0 / after   edits before 0   START with file reads")
for f in sorted(glob.glob(f'runs/{pat}.jsonl')):
    phase, sz, left, early, combined, ids, calls = 0, [0, 0, 0], [], 0, False, {}, set()
    for l in open(f):
        try: e = json.loads(l)
        except ValueError: continue
        if e.get('type') == 'assistant':
            calls.add(e['message']['id'])
            for c in e['message']['content']:
                if c['type'] == 'thinking': sz[phase] += len(c.get('signature', ''))
                if c['type'] == 'tool_use':
                    cmd = json.dumps(c['input']); ids[c['id']] = (c['name'], cmd)
                    if 'START $EPOCHSECONDS' in cmd and re.search(r'cat |sed -n|head |ls |find ', cmd): combined = True
                    if phase == 1 and (c['name'] in ('Edit', 'Write') or re.search(r"write\(|<<\s*'?\w+|json\.dump|sed -i", cmd)): early += 1
        elif e.get('type') == 'user' and isinstance(e['message']['content'], list):
            for c in e['message']['content']:
                if c.get('type') != 'tool_result': continue
                s = c['content'] if isinstance(c['content'], str) else ' '.join(x.get('text', '') for x in c['content'])
                if re.search(r'^START \d{9,}', s, re.M): phase = max(phase, 1)
                for m in re.findall(r'(-?\d+) (?:seconds|s) left', s) + [str(int(x)//150) for x in re.findall(r'think (\d+) tokens more', s)] + (['0'] if phase == 1 and re.search(r'^go$', s, re.M) else []):
                    left.append(int(m))
                    if int(m) <= 0: phase = 2
    print(f"{os.path.basename(f)[:-6]:30s} {len(calls):>3}   {str(left):24s} {sz[0]:>7} {sz[1]:>7} {sz[2]:>7}   {early:>5}   {'YES' if combined else ''}")
