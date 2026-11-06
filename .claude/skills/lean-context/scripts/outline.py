#!/usr/bin/env python3
"""Print a compact outline of source files: line count + definition lines with numbers."""
import re, sys

PAT = re.compile(
    r'^\s*(?:export\s+)?(?:async\s+)?(?:def|class|function|func|fn|interface|type|struct|enum|impl|module)\b'
    r'|^\s*(?:export\s+)?(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?(?:\(|function)'
    r'|^\s*(?:public|private|protected|static)\s+[\w<>\[\], ]+\s+\w+\s*\('
    r'|^#{1,3} '
)

for path in sys.argv[1:] or ['-']:
    try:
        lines = (sys.stdin if path == '-' else open(path, errors='replace')).read().splitlines()
    except OSError as e:
        print(f'{path}: {e.strerror}'); continue
    print(f'== {path} ({len(lines)} lines)')
    for i, l in enumerate(lines, 1):
        if PAT.match(l):
            print(f'{i}: {l.strip()[:120]}')
