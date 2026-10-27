#!/usr/bin/env python3
"""Compact trend feeds: one line per item (score | title | url), no HTML in context. Stdlib only.

  trends.py [SOURCES] [-n 10] [-q FILTER] [--geo US]
SOURCES (comma list, default hn,gtrends): hn, lobsters, devto, gtrends, gnews, wiki, yt:<channel_id>, all
  hn       Hacker News front page (points, comments)
  lobsters Lobste.rs hottest            devto   dev.to top articles this week
  gtrends  Google daily search trends (approx. traffic) for --geo
  gnews    Google News top stories      wiki    most-viewed English Wikipedia pages (yesterday)
"""
import json, re, sys, urllib.request, html, datetime
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET

a = sys.argv[1:]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
N, Q, GEO = int(opt('-n', 10)), opt('-q', '').lower(), opt('--geo', 'US')
pos = [x for i, x in enumerate(a) if not x.startswith('-') and (i == 0 or a[i - 1] not in ('-n', '-q', '--geo'))]
srcs = (pos[0] if pos else 'hn,gtrends').split(',')
if 'all' in srcs: srcs = ['hn', 'lobsters', 'devto', 'gtrends', 'gnews', 'wiki']


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'lean-context-trends/1.0'})
    return urllib.request.urlopen(req, timeout=15).read()


def short(u): return re.sub(r'^https?://(www\.)?', '', u or '')[:70]


def hn():
    ids = json.loads(get('https://hacker-news.firebaseio.com/v0/topstories.json'))[:max(N * 2, 20)]
    with ThreadPoolExecutor(16) as ex:
        items = list(ex.map(lambda i: json.loads(get(f'https://hacker-news.firebaseio.com/v0/item/{i}.json')), ids))
    return [(f"{it.get('score', 0)}pts {it.get('descendants', 0)}c", it.get('title', ''), it.get('url') or f"news.ycombinator.com/item?id={it['id']}") for it in items if it]


def lobsters():
    return [(f"{x['score']}pts", x['title'], x['url'] or x['short_id_url']) for x in json.loads(get('https://lobste.rs/hottest.json'))]


def devto():
    return [(f"{x['positive_reactions_count']}♥", x['title'], x['url']) for x in json.loads(get('https://dev.to/api/articles?top=7&per_page=30'))]


def rss(url, extra=None):
    root = ET.fromstring(get(url)); ns = {'ht': 'https://trends.google.com/trending/rss'}
    return [((it.findtext('ht:approx_traffic', '', ns) if extra else ''), html.unescape(it.findtext('title', '')), it.findtext('link', ''))
            for it in root.iter('item')]


def gtrends(): return rss(f'https://trends.google.com/trending/rss?geo={GEO}', True)
def gnews(): return rss(f'https://news.google.com/rss?hl=en-{GEO}&gl={GEO}&ceid={GEO}:en')


def wiki():
    d = datetime.date.today() - datetime.timedelta(days=1)
    for back in range(3):
        try:
            day = d - datetime.timedelta(days=back)
            arts = json.loads(get(f'https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/{day:%Y/%m/%d}'))['items'][0]['articles']
            break
        except Exception:
            arts = []
    skip = re.compile(r'^(Main_Page|Special:|Wikipedia:|Portal:|File:|Help:|-)')
    return [(f"{x['views']:,}v", x['article'].replace('_', ' '), 'en.wikipedia.org/wiki/' + x['article']) for x in arts if not skip.match(x['article'])]


def yt(cid):
    root = ET.fromstring(get(f'https://www.youtube.com/feeds/videos.xml?channel_id={cid}'))
    ns = {'a': 'http://www.w3.org/2005/Atom', 'm': 'http://search.yahoo.com/mrss/'}
    out = []
    for e in root.findall('a:entry', ns):
        st = e.find('.//m:statistics', ns)
        out.append((f"{int(st.get('views', 0)):,}v" if st is not None else '', e.findtext('a:title', '', ns), e.find('a:link', ns).get('href')))
    return out


FN = dict(hn=hn, lobsters=lobsters, devto=devto, gtrends=gtrends, gnews=gnews, wiki=wiki)


def run(s):
    try:
        rows = yt(s.split(':', 1)[1]) if s.startswith('yt:') else FN[s]()
        rows = [r for r in rows if not Q or Q in r[1].lower()][:N]
        return f'## {s} ({len(rows)})\n' + '\n'.join(f'{i}. {sc} | {t} | {short(u)}' for i, (sc, t, u) in enumerate(rows, 1))
    except Exception as e:
        return f'## {s}: failed ({type(e).__name__}: {str(e)[:80]})'


with ThreadPoolExecutor(8) as ex:
    print('\n'.join(ex.map(run, srcs)))
