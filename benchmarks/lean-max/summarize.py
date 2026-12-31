"""python3 summarize.py before after,draft8,draft9 [opus|sonnet]  -> score and usage per task, averaged over the runs of each side"""
import json, os, sys
a, b = (x.split(',') for x in sys.argv[1:3]); model = sys.argv[3] if len(sys.argv) > 3 else 'opus'
R = [json.loads(l) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results.jsonl'))]
runs = lambda vs, t: [r for r in R if r['ver'] in vs and r['task'] == t and r['model'] == model and r['effort'] == 'medium']
mean = lambda l, k: sum(r[k] for r in l) / len(l)
tasks = [t for t in ['bright', 'radio', 'subs', 'story', 'impact', 'debug', 'docs', 'data', 'holes', 'small'] if runs(a, t) and runs(b, t)]
print('| task | score before | score after | cost before | cost after |\n|---|---|---|---|---|')
for t in tasks:
    x, y = runs(a, t), runs(b, t)
    print(f"| {t} | {', '.join(str(r['score']) for r in x)} of {x[0]['of']} | {', '.join(str(r['score']) for r in y)} of {y[0]['of']} | ${mean(x, 'cost'):.3f} | ${mean(y, 'cost'):.3f} |")
for k, n in [('cost', 'cost'), ('out', 'tokens written'), ('think', 'of that thinking'), ('cum_in', 'tokens read, mostly cached'), ('calls', 'calls')]:
    p, q = (sum(mean(runs(v, t), k) for t in tasks) for v in (a, b))
    print(f'- {n}: {p:,.2f} -> {q:,.2f} ({(q / p - 1) * 100:+.1f} %)')
