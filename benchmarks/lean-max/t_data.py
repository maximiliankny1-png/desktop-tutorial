"""Decision from data: overall average points the wrong way (series mix, fresh videos, one viral hit, duplicates)."""
import random, json, re
def make():
    R = random.Random(7); base = {'cave': 3400, 'dead city': 19500, 'explains': 7600}; rows = []
    plan = [('cave', 'question', 11), ('cave', 'shock', 4), ('dead city', 'question', 3), ('dead city', 'shock', 11), ('explains', 'question', 5), ('explains', 'shock', 4)]
    for s, h, n in plan:
        for _ in range(n):
            v = base[s] * (1.30 if h == 'question' else 1.0) * R.uniform(.90, 1.10)
            rows.append([s, h, round(v / 10) * 10, R.randint(9, 60)])
    for v, dn in ((4100, 1), (6900, 1), (9800, 2), (5200, 1)): rows.append(['dead city', 'question', v, dn])
    rows.append(['dead city', 'shock', 412000, 33])
    R.shuffle(rows); out = ['id,series,hook,views,days_online']
    for i, (s, h, v, dn) in enumerate(rows, 101):
        t = f'{v/1000:.1f}K' if R.random() < .3 else (f'"{v:,}"' if R.random() < .3 else str(v))
        out.append(f'v{i},{s},{h},{t},{dn}')
    dup = [l for l in out[1:] if ',cave,question,' in l][:2]
    out[20:20] = [dup[0]]; out[38:38] = [dup[1]]
    return '\n'.join(out) + '\n'
FILES = {'hooks.csv': make()}
PROMPT = ("which hook style should i use for the next videos, question or shock? and how many percent better is it? the numbers are in hooks.csv. "
          "write answer.json like {\"hook\":\"...\",\"better_by_percent\":0} and tell me in a few sentences why, plus anything in the data i should know about.")
def grade(d, reply):
    try: a = json.load(open(f'{d}/answer.json'))
    except Exception: a = {}
    r = reply.lower(); h = lambda rx: bool(re.search(rx, r))
    try: pct = float(str(a.get('better_by_percent')).strip('%+ '))
    except ValueError: pct = -1
    return {'hook': str(a.get('hook', '')).lower().startswith('question'), 'percent': 20 <= pct <= 40,
            'series_mix': h(r'series|dead city'), 'fresh': h(r'(1|2|one|two|1-2|1–2|few)[- ](or two |to 2 )?day|days? online|just (went|been)|too new|brand[- ]new|fresh|recent|still (new|growing)'),
            'viral': h(r'412|viral|outlier'), 'dupes': h(r'duplicat|twice|repeated|double')}, {'answer': a}
