#!/usr/bin/env python3
"""Project mind-map: a compact, queryable graph of files, symbols, imports and calls,
plus session notes that survive compaction. Stdlib only; incremental (mtime cache).

  mindmap.py show [N]              build/refresh, print MAP.md (first N lines, default 150)
  mindmap.py query TERM.. [--src] [--tree]
                                   symbol/file matches: file:line, signature, callers, callees
                                   --src: also print the body (locate+read in one call)
                                   --tree: full transitive caller tree (impact analysis in one call)
  mindmap.py note "fact" [file:ln] remember a finding/decision (listed at top of MAP.md)
  mindmap.py build                 force a full rebuild

Output: <root>/.claude/mindmap/{graph.json,MAP.md,NOTES.md}
"""
import ast, json, os, re, subprocess, sys, time
from collections import defaultdict

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip() or os.getcwd()
OUT = os.path.join(ROOT, '.claude', 'mindmap')
GRAPH, MAP, NOTES = (os.path.join(OUT, f) for f in ('graph.json', 'MAP.md', 'NOTES.md'))
SKIP_DIRS = {'.git', 'node_modules', '.venv', 'venv', '__pycache__', 'dist', 'build', '.next', '.cache', 'target'}
CODE = {'.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.go', '.rs', '.java', '.kt', '.rb', '.php', '.c', '.h',
        '.cc', '.cpp', '.hpp', '.cs', '.swift', '.sh', '.scala', '.lua'}
MEDIA = {'.mp4', '.webm', '.mov', '.mkv', '.mp3', '.wav', '.m4a', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'}
DATA = {'.json', '.csv', '.tsv', '.yaml', '.yml', '.toml'}
DEF_RE = re.compile(
    r'^\s*(?:export\s+)?(?:default\s+)?(?:pub(?:\(\w+\))?\s+)?(?:async\s+)?'
    r'(?:(function|func|fn|class|interface|struct|enum|trait|impl|type|module)\s+([A-Za-z_$][\w$]*)'
    r'|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>'
    r'|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function)')
IMPORT_RE = re.compile(r'''(?:from\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s+['"]([^'"]+)['"])''', re.M)
LOG_RE = re.compile(r'\b(ERROR|CRITICAL|FATAL|Traceback|Exception|WARN(?:ING)?)\b')


def list_files():
    r = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True)
    if r.returncode == 0:
        return [f for f in r.stdout.splitlines() if not f.startswith('.claude/mindmap/') and os.path.isfile(os.path.join(ROOT, f))]
    out = []
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith('.')]
        out += [os.path.relpath(os.path.join(d, f), ROOT) for f in files]
    return out


def py_info(src):
    t = ast.parse(src)
    info = {'doc': (ast.get_docstring(t) or '').split('\n')[0], 'syms': [], 'imports': []}
    for n in ast.walk(t):
        if isinstance(n, ast.Import):
            info['imports'] += [a.name for a in n.names]
        elif isinstance(n, ast.ImportFrom) and n.module:
            info['imports'].append('.' * n.level + n.module)

    def add(n, prefix=''):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            kind = 'class' if isinstance(n, ast.ClassDef) else 'def'
            sig = '' if kind == 'class' else '(' + ast.unparse(n.args) + ')'
            calls = sorted({(c.func.id if isinstance(c.func, ast.Name) else c.func.attr)
                            for c in ast.walk(n) if isinstance(c, ast.Call) and isinstance(c.func, (ast.Name, ast.Attribute))})
            info['syms'].append({'n': prefix + n.name, 'k': kind, 'l': n.lineno, 'e': n.end_lineno, 's': sig,
                                 'd': (ast.get_docstring(n) or '').split('\n')[0][:90], 'c': calls if kind == 'def' else []})
            if kind == 'class':
                for m in n.body:
                    add(m, n.name + '.')
        elif isinstance(n, ast.Assign) and not prefix and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name) \
                and n.targets[0].id.isupper():
            info['syms'].append({'n': n.targets[0].id, 'k': 'const', 'l': n.lineno, 'e': n.end_lineno,
                                 's': ' = ' + ast.unparse(n.value)[:100], 'd': '', 'c': []})
    for n in t.body:
        add(n)
    return info


def text_info(path, ext, lines):
    info = {'doc': '', 'syms': [], 'imports': []}
    if ext in ('.md', '.rst', '.txt'):
        for i, l in enumerate(lines, 1):
            if re.match(r'#{1,3} ', l):
                info['syms'].append({'n': l.strip('# ').strip()[:80], 'k': 'h', 'l': i, 'e': i, 's': '', 'd': '', 'c': []})
        info['doc'] = next((l.strip('# ').strip() for l in lines if l.strip()), '')[:90]
    elif ext == '.log' or ext == '' and 'log' in path:
        hits = [(i, l) for i, l in enumerate(lines, 1) if LOG_RE.search(l)]
        lv = defaultdict(int)
        for _, l in hits:
            lv[LOG_RE.search(l).group(1)] += 1
        info['doc'] = 'log; ' + ', '.join(f'{k}={v}' for k, v in lv.items())
        info['syms'] = [{'n': l.strip()[:110], 'k': 'log', 'l': i, 'e': i, 's': '', 'd': '', 'c': []} for i, l in hits[:6]]
    elif ext in DATA:
        info['doc'] = (lines[0][:100] if ext in ('.csv', '.tsv') else '') if lines else ''
    else:
        src = '\n'.join(lines)
        for i, l in enumerate(lines, 1):
            m = DEF_RE.match(l)
            if m:
                name = m.group(2) or m.group(3) or m.group(4)
                info['syms'].append({'n': name, 'k': m.group(1) or 'fn', 'l': i, 'e': i, 's': '', 'd': '', 'c': []})
        info['imports'] = [a or b or c for a, b, c in IMPORT_RE.findall(src)]
    return info


def media_info(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=width,height',
                        '-of', 'csv=p=0', p], capture_output=True, text=True)
    return ' '.join(r.stdout.split())[:60] if r.returncode == 0 else ''


def index_file(rel):
    p = os.path.join(ROOT, rel)
    ext = os.path.splitext(rel)[1].lower()
    size = os.path.getsize(p)
    if ext in MEDIA:
        return {'lines': 0, 'size': size, 'doc': 'media ' + media_info(p), 'syms': [], 'imports': []}
    if size > 3_000_000:
        return {'lines': 0, 'size': size, 'doc': 'large file', 'syms': [], 'imports': []}
    try:
        src = open(p, encoding='utf-8').read()
    except (UnicodeDecodeError, OSError):
        return {'lines': 0, 'size': size, 'doc': 'binary', 'syms': [], 'imports': []}
    lines = src.splitlines()
    info = None
    if ext == '.py':
        try:
            info = py_info(src)
        except SyntaxError:
            pass
    info = info or text_info(rel, ext, lines)
    return {'lines': len(lines), 'size': size, **info}


def build(force=False):
    os.makedirs(OUT, exist_ok=True)
    old = {} if force or not os.path.exists(GRAPH) else json.load(open(GRAPH)).get('files', {})
    files, changed = {}, 0
    for rel in sorted(list_files()):
        st = os.stat(os.path.join(ROOT, rel))
        key = [int(st.st_mtime), st.st_size]
        if rel in old and old[rel].get('key') == key:
            files[rel] = old[rel]
        else:
            files[rel] = {**index_file(rel), 'key': key}
            changed += 1
    if changed or set(old) != set(files) or not os.path.exists(MAP):
        json.dump({'root': ROOT, 'built': time.strftime('%Y-%m-%d %H:%M'), 'files': files}, open(GRAPH, 'w'), separators=(',', ':'))
        write_map(files)
    return files


def compress(syms):
    """Collapse numbered series (rule_0..rule_69) into one entry."""
    groups, out = defaultdict(list), []
    for s in syms:
        m = re.fullmatch(r'(.*?)(\d+)', s['n'])
        groups[m.group(1) if m and s['k'] in ('def', 'class', 'fn', 'function') else id(s)].append(s)
    seen = set()
    for s in syms:
        m = re.fullmatch(r'(.*?)(\d+)', s['n'])
        key = m.group(1) if m and s['k'] in ('def', 'class', 'fn', 'function') else id(s)
        if key in seen:
            continue
        seen.add(key)
        g = groups[key]
        if len(g) >= 3:
            nums = sorted(int(re.fullmatch(r'.*?(\d+)', x['n']).group(1)) for x in g)
            out.append(f"{key}{{{nums[0]}..{nums[-1]}}}@{g[0]['l']}-{g[-1]['e']}")
        else:
            out += [f"{x['n']}{x['s'][:60] if x['k'] == 'def' else ''}@{x['l']}" for x in g]
    return out


def write_map(files, budget=220):
    total = sum(f['lines'] for f in files.values())
    out = [f'# Mind-map of {os.path.basename(ROOT)}: {len(files)} files, {total} lines '
           f'(query: mindmap.py query NAME [--src])']
    if os.path.exists(NOTES):
        out += ['## Session notes'] + open(NOTES).read().strip().splitlines()[-25:]
    out.append('## Files  (path lines - doc | symbols@line | -> imports)')
    detail = []
    for rel, f in files.items():
        parts = [f"{rel} {f['lines']}L" if f['lines'] else f"{rel} {f['size'] // 1024}KB"]
        if f.get('doc'):
            parts.append('- ' + f['doc'][:90])
        syms = [s for s in f['syms'] if s['k'] in ('log', 'h') or '.' not in s['n']]
        if syms:
            c = compress(syms) if syms[0]['k'] != 'log' else [f"L{s['l']}: {s['n']}" for s in syms]
            parts.append('| ' + ('; ' if syms[0]['k'] == 'log' else ', ').join(c[:25]) + (f' (+{len(c) - 25})' if len(c) > 25 else ''))
        if f.get('imports'):
            parts.append('-> ' + ', '.join(sorted(set(f['imports']))[:12]))
        detail.append((rel, ' '.join(parts)))
    if len(detail) + len(out) > budget:   # roll up by directory for big repos
        dirs = defaultdict(lambda: [0, 0, []])
        for rel, f in files.items():
            d = dirs[os.path.dirname(rel) or '.']
            d[0] += 1; d[1] += f['lines']; d[2] += [s['n'] for s in f['syms'] if s['k'] in ('class', 'def', 'fn', 'function')][:3]
        out += [f"{d}/ {n} files {l}L | {', '.join(s[:8])}" for d, (n, l, s) in sorted(dirs.items())]
    else:
        out += [line for _, line in detail]
    open(MAP, 'w').write('\n'.join(out) + '\n')


def query(terms, src=False, tree=False):
    files = build()
    callers = defaultdict(list)
    for rel, f in files.items():
        for s in f['syms']:
            for c in s.get('c', []):
                callers[c].append(f"{s['n']}@{rel}:{s['l']}")
    shown = 0
    for t in terms:
        tl = t.lower()
        for rel, f in files.items():
            if tl in rel.lower() and shown < 30:
                print(f"FILE {rel} {f['lines']}L - {f.get('doc', '')[:80]} ({len(f['syms'])} symbols)"); shown += 1
            for s in f['syms']:
                if tl in s['n'].lower() and shown < 30:
                    shown += 1
                    short = s['n'].split('.')[-1]
                    print(f"{rel}:{s['l']}-{s['e']} {s['k']} {s['n']}{s['s']}" + (f"  # {s['d']}" if s['d'] else ''))
                    known = {x['n'].split('.')[-1] for g in files.values() for x in g['syms']}
                    cs = [c for c in s.get('c', []) if c in known]
                    if cs: print('   calls: ' + ', '.join(cs[:15]))
                    if callers.get(short) and not tree: print('   called by: ' + ', '.join(callers[short][:15]))
                    if tree:
                        def walk(name, depth, seen):
                            for c in callers.get(name, []):
                                print('   ' + '  ' * depth + '<- ' + c)
                                n = c.split('@')[0].split('.')[-1]
                                if n not in seen and depth < 8: walk(n, depth + 1, seen | {n})
                        walk(short, 0, {short})
                    if src and s['k'] != 'log':
                        ls = open(os.path.join(ROOT, rel)).read().splitlines()[s['l'] - 1:min(s['e'], s['l'] + 80)]
                        print('\n'.join(f'{s["l"] + i}\t{x}' for i, x in enumerate(ls)))
        if os.path.exists(NOTES):
            for l in open(NOTES):
                if tl in l.lower(): print('NOTE ' + l.rstrip())
    if not shown:
        print('no match; try a shorter term or Grep')


if __name__ == '__main__':
    a = sys.argv[1:] or ['show']
    cmd, rest = a[0], a[1:]
    if cmd == 'build':
        print(f'{len(build(force=True))} files indexed -> {MAP}')
    elif cmd == 'show':
        build()
        n = int(rest[0]) if rest else 150
        print(''.join(open(MAP).readlines()[:n]), end='')
    elif cmd == 'query':
        query([x for x in rest if not x.startswith('--')], '--src' in rest, '--tree' in rest)
    elif cmd == 'note':
        os.makedirs(OUT, exist_ok=True)
        open(NOTES, 'a').write(f"- {time.strftime('%m-%d %H:%M')} {rest[0]}" + (f' ({rest[1]})' if len(rest) > 1 else '') + '\n')
        if os.path.exists(GRAPH):
            write_map(json.load(open(GRAPH))['files'])
        print('noted')
    else:
        print(__doc__)
