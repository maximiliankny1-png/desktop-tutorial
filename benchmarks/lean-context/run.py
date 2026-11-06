"""python3 run.py TASK MODE REP -> appends a JSON line to results.jsonl"""
import json, os, shutil, subprocess, sys, tempfile, time
from tasks import TASKS
here = os.path.dirname(os.path.abspath(__file__))
task, mode, rep = sys.argv[1:4]
prompt, check = TASKS[task]
os.makedirs(os.path.join(here, 'runs'), exist_ok=True)
d = tempfile.mkdtemp(prefix=f'{task}-{mode}-', dir=os.path.join(here, 'runs'))
subprocess.run([sys.executable, os.path.join(here, 'make_fixture.py'), d], check=True)
if mode == 'skill':
    shutil.copytree(os.environ['SKILL_SRC'], f'{d}/.claude/skills/lean-context')
    prompt = '/lean-context ' + prompt
env = {k: v for k, v in os.environ.items() if not any(s in k for s in
       ('SESSION_ID', 'SESSION_INGRESS', 'CLAUDE_CODE_REMOTE', 'CLAUDECODE', 'MESSAGING', 'CLAUDE_PID'))}
cmd = ['claude', '-p', prompt, '--output-format', 'stream-json', '--verbose', '--model', os.environ.get('MODEL', 'opus'),
       '--permission-mode', 'dontAsk', '--allowedTools', 'Bash Read Edit Write Grep Glob Skill Agent']
t = time.time()
out = subprocess.run(cmd, cwd=d, env=env, capture_output=True, text=True, timeout=900).stdout
calls, seen, result = [], set(), {}
for line in out.splitlines():
    try: ev = json.loads(line)
    except ValueError: continue
    if ev.get('type') == 'assistant' and not ev.get('parent_tool_use_id'):
        m = ev['message']
        if m['id'] in seen: continue
        seen.add(m['id']); u = m['usage']
        calls.append(u['input_tokens'] + u.get('cache_read_input_tokens', 0) + u.get('cache_creation_input_tokens', 0))
    if ev.get('type') == 'result': result = ev
u = result.get('usage', {})
rec = dict(task=task, mode=mode, rep=rep, ok=bool(check(d, result.get('result', ''))),
           api_calls=len(calls), first_ctx=calls[0] if calls else 0, final_ctx=calls[-1] if calls else 0,
           cumulative_in=sum(calls), output=u.get('output_tokens', 0), cost=result.get('total_cost_usd', 0),
           secs=round(time.time() - t), answer=result.get('result', '')[:400])
open(os.path.join(here, 'results.jsonl'), 'a').write(json.dumps(rec) + '\n')
print(json.dumps({k: v for k, v in rec.items() if k != 'answer'}))
