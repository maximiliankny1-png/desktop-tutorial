#!/usr/bin/env python3
"""Run a test/build command; print a compact failure summary, the failing lines, and the SOURCE of the
project functions they call (via mindmap) - run + locate + read in ONE call.

  failctx.py "python3 -m unittest -q"   |  failctx.py "npx jest"  |  failctx.py "go test ./..."
Options: --ctx N (lines around each frame, default 3)  --tail N (output lines, default 20)
"""
import os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

a = sys.argv[1:]
if not a: sys.exit(__doc__)
opt = lambda k, d: int(a[a.index(k) + 1]) if k in a else d
CTX, TAIL = opt('--ctx', 3), opt('--tail', 20)
cwd = os.getcwd()
r = subprocess.run(a[0], shell=True, capture_output=True, text=True)
lines = (r.stdout + r.stderr).replace(cwd + '/', '').rstrip().splitlines()
print(f'exit={r.returncode}  ({len(lines)} output lines)')
if r.returncode == 0:
    print('\n'.join(lines[-3:])); sys.exit(0)
noise = re.compile(r'^\s*([~^]+\s*|-{5,}|={5,}|Traceback \(most recent call last\):)$')
print('\n'.join([l for l in lines if l.strip() and not noise.match(l)][-TAIL:]))

PAT = [re.compile(r'File "([^"]+)", line (\d+)'), re.compile(r'\(?((?:\.{0,2}/)?[\w./-]+\.\w+):(\d+)(?::\d+)?\)?')]
frames = {}
for l in lines:
    for p in PAT:
        for f, n in p.findall(l):
            fp = os.path.realpath(f)
            if fp.startswith(cwd) and os.path.isfile(fp) and not re.search(r'/(site-packages|node_modules|\.git)/', fp):
                frames.setdefault(os.path.relpath(fp), set()).add(int(n))
        if frames: pass
called = set()
for f, ns in frames.items():
    src = open(f, errors='replace').read().splitlines()
    spans = []
    for n in sorted(ns):
        lo, hi = max(1, n - CTX), min(len(src), n + CTX)
        if spans and lo <= spans[-1][1] + 1: spans[-1][1] = hi
        else: spans.append([lo, hi])
        called |= set(re.findall(r'([A-Za-z_]\w*)\s*\(', src[n - 1]))
    for lo, hi in spans:
        print(f'--- {f}:{lo}-{hi}')
        print('\n'.join(f'{i}{">" if i in ns else " "} {src[i - 1]}' for i in range(lo, hi + 1)))
# source of project functions called on failing lines (code under test)
try:
    import mindmap
    files = mindmap.build()
    shown = 0
    for rel, f in files.items():
        if rel in frames or re.search(r'(^|/)(tests?|spec|__tests__)/|_test\.|test_|\.spec\.', rel): continue
        for s in f['syms']:
            if s['n'].split('.')[-1] in called and s['k'] in ('def', 'fn', 'function', 'func') and shown < 4:
                shown += 1
                src = open(os.path.join(mindmap.ROOT, rel)).read().splitlines()[s['l'] - 1:min(s['e'], s['l'] + 25)]
                print(f'=== called: {rel}:{s["l"]} {s["n"]}')
                print('\n'.join(f'{s["l"] + i}  {x}' for i, x in enumerate(src)))
except Exception as e:
    print(f'(mindmap unavailable: {e})')
