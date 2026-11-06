import json, sys, statistics as st, os
rows = [json.loads(l) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results.jsonl'))]
M = ['cumulative_in', 'final_ctx', 'api_calls', 'output', 'cost']
def agg(rs): return {k: st.mean(r[k] for r in rs) for k in M} | {'ok': f"{sum(r['ok'] for r in rs)}/{len(rs)}"}
pct = lambda b, s: f"{(s - b) / b * 100:+.0f}%" if b else 'n/a'
print('| task | mode | pass | API calls | final context | context growth* | cumulative input | output | cost $ |')
print('|---|---|---|---|---|---|---|---|---|')
tot = {'base': [], 'skill': []}
for t in dict.fromkeys(r['task'] for r in rows):
    a = {m: [r for r in rows if r['task'] == t and r['mode'] == m] for m in ('base', 'skill')}
    if not all(a.values()): continue
    g = {m: agg(a[m]) | {'growth': st.mean(r['final_ctx'] - r['first_ctx'] for r in a[m])} for m in a}
    for m in ('base', 'skill'):
        tot[m] += a[m]; x = g[m]; d = m == 'skill'
        f = lambda k, fmt='{:,.0f}': fmt.format(x[k]) + (f" ({pct(g['base'][k], x[k])})" if d else '')
        print(f"| {t} | {m} | {x['ok']} | {f('api_calls','{:.1f}')} | {f('final_ctx')} | {f('growth')} | {f('cumulative_in')} | {f('output')} | {f('cost','{:.3f}')} |")
b, s = agg(tot['base']), agg(tot['skill'])
print(f"\n**Overall** pass {b['ok']} -> {s['ok']}; " + ', '.join(f"{k} {pct(b[k], s[k])}" for k in M))
