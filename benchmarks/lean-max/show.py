import json, sys
f = sys.argv[1]; full = len(sys.argv) > 2
seen = {}
for l in open(f'runs/{f}.jsonl'):
    try: e = json.loads(l)
    except ValueError: continue
    if e.get('type') == 'assistant':
        m = e['message']; u = m['usage']
        for c in m['content']:
            if c['type'] == 'thinking':
                t = c.get('thinking', ''); print(f"  [think {len(t)} chars sig {len(c.get('signature',''))}]", (t if full else t[:300]).replace('\n', '\n    '))
            elif c['type'] == 'text': print('  TEXT:', c['text'][: 3000 if full else 300])
            elif c['type'] == 'tool_use': print('  TOOL', c['name'], json.dumps(c['input'])[: 1500 if full else 420])
        k = m['id']
        if k not in seen: print('--- call', len(seen) + 1, 'in', u['input_tokens'] + u.get('cache_read_input_tokens', 0) + u.get('cache_creation_input_tokens', 0)); seen[k] = 1
    elif e.get('type') == 'user':
        for c in e['message']['content'] if isinstance(e['message']['content'], list) else []:
            if c.get('type') == 'tool_result':
                s = c['content'] if isinstance(c['content'], str) else ' '.join(x.get('text', '') for x in c['content'])
                print('  RESULT', s[:160].replace('\n', ' | '))
