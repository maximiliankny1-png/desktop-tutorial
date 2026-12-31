"""python3 run.py before|after EFFORT REPS task1,task2 [-j N]   (MODEL=opus by default, or MODEL=sonnet)

Runs `claude -p` on each task in a fresh folder, grades the result and appends score and usage to results.jsonl.
REPS is a number or a range such as 3-4. Transcripts go to runs/."""
import importlib, json, os, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
ver, effort, reps, tasks = sys.argv[1:5]
J = int(sys.argv[sys.argv.index('-j') + 1]) if '-j' in sys.argv else 4
name = os.path.basename(ver.rstrip("/")); MODEL = os.environ.get("MODEL", "opus")
BAD = re.compile('SESSION_ID|SESSION_INGRESS|CLAUDE_CODE_REMOTE|^CLAUDECODE$|MESSAGING|CLAUDE_PID|SYNC_PLUGINS|SYNC_SKILLS|SYNC_SESSION|CHILD_|CLAUDE_EFFORT|REPL|REQUIRED_PLUGINS|MCP_PREWAIT|APPEND_SUBAGENT|ADDITIONAL_DIRECTORIES|TEE_SDK|WORKER_EPOCH|USE_CCR|POST_FOR|ARTIFACT|HOSTED_DESKTOP|INCLUDE_PARTIAL')
env = {k: v for k, v in os.environ.items() if not BAD.search(k)}
def one(a):
    task, rep = a; t = importlib.import_module('t_' + task)
    d = tempfile.mkdtemp(prefix=f'{task}-')  # outside the repo, so its CLAUDE.md is not loaded
    for f, s in t.FILES.items():
        os.makedirs(os.path.dirname(f'{d}/{f}') or d, exist_ok=True); open(f'{d}/{f}', 'w').write(s)
    prompt = t.PROMPT if name.startswith("none") else '/lean-max:lean-max ' + t.PROMPT
    cmd = ['claude', '-p', prompt, '--model', MODEL, '--effort', effort, '--setting-sources', 'project', '--strict-mcp-config',
           '--tools', 'Bash,Read,Edit,Write', '--permission-mode', 'bypassPermissions', '--no-session-persistence', '--output-format', 'stream-json', '--verbose']
    if not name.startswith("none"): cmd += ['--plugin-dir', os.path.abspath(ver)]
    t0 = time.time()
    try: out = subprocess.run(cmd, cwd=d, env=env, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=1500).stdout
    except subprocess.TimeoutExpired as e: out = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or '')
    tag = f'{task}-{name}-{MODEL}-{effort}-{rep}'
    open(f'{here}/runs/{tag}.jsonl', 'w').write(out)
    res, calls, seen, rl = {}, [], set(), None
    for l in out.splitlines():
        try: e = json.loads(l)
        except ValueError: continue
        if e.get('type') == 'assistant' and not e.get('parent_tool_use_id') and e['message']['id'] not in seen:
            seen.add(e['message']['id']); u = e['message']['usage']
            calls.append(u['input_tokens'] + u.get('cache_read_input_tokens', 0) + u.get('cache_creation_input_tokens', 0))
        if e.get('type') == 'result': res = e
        if e.get('type') == 'rate_limit_event': rl = e['rate_limit_info']
    u = res.get('usage', {}); reply = res.get('result', '') or ''
    checks, info = t.grade(d, reply)
    rec = dict(ver=name, model=MODEL, task=task, effort=effort, rep=rep, score=sum(map(bool, checks.values())), of=len(checks), missed=[k for k, v in checks.items() if not v],
               calls=len(calls), cum_in=sum(calls), out=u.get('output_tokens', 0), think=u.get('output_tokens_details', {}).get('thinking_tokens', 0),
               cost=round(res.get('total_cost_usd', 0), 4), secs=round(time.time() - t0))
    open(f'{here}/results.jsonl', 'a').write(json.dumps(rec) + '\n')
    x = info.get('extra')
    print(f"{tag:34s} {rec['score']:>2}/{rec['of']} calls {rec['calls']:>2} in {rec['cum_in']:>7,} out {rec['out']:>6,} think {rec['think']:>6,} ${rec['cost']:.3f} {rec['secs']}s missed={rec['missed']}" + (f" extra={len(x)}" if x is not None else ''), flush=True)
    return rl
os.makedirs(f'{here}/runs', exist_ok=True)
r0, r1 = (int(x) for x in (reps.split('-') if '-' in reps else (1, reps)))
jobs = [(t, r) for r in range(r0, r1 + 1) for t in tasks.split(',')]
with ThreadPoolExecutor(J) as ex: rl = [x for x in ex.map(one, jobs) if x]
if rl: print('rate limit:', json.dumps(rl[-1])[:500])
