#!/usr/bin/env python3
"""One small JSON spec -> polished animated HTML, MP4 video, or designed, editable PPTX deck.

  motion.py SPEC.json OUT.mp4|OUT.html|OUT.pptx [--audio a.mp3] [--fps 30]   (comma-list OUTs ok: a.mp4,a.pptx)
  motion.py --example            print an example spec using every scene type
  motion.py --icons              list built-in icon names

Spec: {"title": "deck/footer name", "theme": "midnight|ocean|light|sunset|mono" or {bg,bg2,fg,muted,accent,accent2},
       "size": [1920,1080], "scenes": [ {type, dur?, notes?, align?: "center"|"left", ...} ]}
Scene types:
  title   {title, subtitle?, kicker?, logo?: icon, meta?}
  bullets {title, kicker?, items: [str | {icon, text}]}
  cards   {title, kicker?, items: [{icon, title, text, code?}]}       2-6 feature cards
  steps   {title, kicker?, items: [{icon, title, text}]}              process flow, 3-5 steps
  stats   {title?, items: [[value, label], ...]}                      2-4 big numbers (count-up if numeric)
  stat    {value, label, prefix?, suffix?}       quote {text, by?}
  chart   {title, bars: [[label, num], ...], unit?, stats?: [[value, label]]}
  code    {title?, code}                         image {src, caption?}
  cta     {title, subtitle?, logo?, command?, button?, items?: [{icon, title, text}]}
Video/HTML: autoplay; URL#slides = click/arrow-key presentation. MP4 is rendered frame-exact (render.js) and
layout-linted (prints WARN on overflow). Every output also gets OUT.sheet.jpg: one image of all scenes/slides for QA. PPTX: dark title/closing slides, light content slides, native charts, footers.
"""
import base64, html, json, mimetypes, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
THEMES = {
    'midnight': dict(bg='#0b1020', bg2='#1b1446', fg='#f4f6ff', muted='#a9b1d6', accent='#7c5cff', accent2='#22d3ee'),
    'ocean':    dict(bg='#06141f', bg2='#0b3a4a', fg='#f0fbff', muted='#9fc3cf', accent='#14b8a6', accent2='#38bdf8'),
    'light':    dict(bg='#f7f7fb', bg2='#e4e9ff', fg='#14162b', muted='#5b6078', accent='#4f46e5', accent2='#0ea5e9'),
    'sunset':   dict(bg='#1a0b1e', bg2='#3b0d2c', fg='#fff4ec', muted='#e6b9a6', accent='#ff6b4a', accent2='#ffc145'),
    'mono':     dict(bg='#0a0a0a', bg2='#1f1f1f', fg='#fafafa', muted='#a3a3a3', accent='#e5e5e5', accent2='#737373'),
}
DUR = dict(title=3.5, bullets=5, cards=6, steps=6, stats=4, stat=3.5, quote=4.5, chart=5, image=4, code=5.5, cta=4)
CENTER = {'title', 'cta', 'stat', 'stats', 'steps', 'quote'}
ICONS = {  # 24x24 stroke icons (original geometry)
    'cart': '<path d="M3 4h2l2.4 11h11.2L21 7H6.2"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
    'tag': '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    'zap': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    'code': '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
    'check': '<path d="M5 12l5 5 9-10"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'rocket': '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 4-8 9-9h6v6c-1 5-5 8-9 9z"/><circle cx="15" cy="9" r="1.5"/>',
    'star': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-3-1.5-5-4-5.7"/>',
    'box': '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
    'terminal': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M12 15h6"/>',
    'layers': '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    'sparkles': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 3v4M17 5h4"/>',
    'heart': '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    'settings': '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    'receipt': '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
    'percent': '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    'alert': '<path d="M12 3l10 18H2zM12 10v5M12 18v.01"/>',
    'cloud': '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>',
    'calculator': '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h8"/>',
    'bag': '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    'database': '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    'target': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    'trend': '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    'bulb': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
}
EXAMPLE = {"title": "shopkit", "theme": "midnight", "scenes": [
    {"type": "title", "logo": "bag", "kicker": "Introducing", "title": "shopkit", "subtitle": "Pricing, checkout & validation in one tiny toolkit"},
    {"type": "cards", "kicker": "What you get", "title": "Everything checkout needs", "items": [
        {"icon": "calculator", "title": "Exact pricing", "text": "Discounts and tax rounded to the cent.", "code": "cart_total(items, 10)"},
        {"icon": "tag", "title": "Coupons", "text": "WELCOME10, VIP25 out of the box."},
        {"icon": "shield", "title": "Validation", "text": "Emails and fields checked before checkout."}]},
    {"type": "steps", "title": "How it works", "items": [
        {"icon": "cart", "title": "Cart", "text": "(price, qty) pairs"}, {"icon": "percent", "title": "Discount", "text": "coupon applied"},
        {"icon": "receipt", "title": "Receipt", "text": "validated & totalled"}]},
    {"type": "stats", "title": "In production", "items": [[8998, "requests served"], ["~200 ms", "median latency"], [99.9, "% uptime"]]},
    {"type": "chart", "title": "Orders / month", "bars": [["Jan", 120], ["Feb", 180], ["Mar", 260]]},
    {"type": "code", "title": "One call", "code": "from shopkit.checkout import receipt\nreceipt([(10, 2)], \"a@b.co\", \"VIP25\")"},
    {"type": "cta", "logo": "bag", "title": "Ship checkout in minutes", "command": "pip install shopkit", "button": "Get started"}]}


def esc(s): return html.escape(str(s))
def svg(name, cls=''): return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICONS.get(name, ICONS["sparkles"])}</svg>'
def lum(hx): r, g, b = (int(hx.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)); return .2126 * r + .7152 * g + .0722 * b
def mix(a, b, t): return '#' + ''.join(f'{round(int(a.lstrip("#")[i:i+2], 16) * (1 - t) + int(b.lstrip("#")[i:i+2], 16) * t):02x}' for i in (0, 2, 4))
def theme(spec):
    th = spec.get('theme', 'midnight')
    return {**THEMES['midnight'], **(THEMES.get(th, {}) if isinstance(th, str) else th)}


def data_uri(src):
    if src.startswith(('http:', 'https:', 'data:')) or not os.path.exists(src): return src
    return f"data:{mimetypes.guess_type(src)[0] or 'image/png'};base64,{base64.b64encode(open(src, 'rb').read()).decode()}"


def num_html(v, pre='', suf=''):
    if isinstance(v, (int, float)):
        return f'{esc(pre)}<span class="count" data-to="{v}">0</span>{esc(suf)}'
    return f'<span class="count-s">{esc(pre)}{esc(v)}{esc(suf)}</span>'


def scene_html(s):
    t, d = s['type'], 0.15
    def el(tag, cls, body, delay=None, extra=''):
        nonlocal d
        d = d + 0.18 if delay is None else delay
        return f'<{tag} class="{cls} a" data-d="{d:.2f}"{extra}>{body}</{tag}>'
    head = lambda: (el('div', 'kicker', esc(s['kicker'])) if s.get('kicker') else '') + (el('h2', 'h', esc(s['title'])) if s.get('title') else '')
    if t == 'title':
        return (el('div', 'logo', svg(s['logo'])) if s.get('logo') else '') + (el('div', 'kicker', esc(s['kicker'])) if s.get('kicker') else '') + \
            el('h1', 'hero', esc(s['title'])) + (el('p', 'sub', esc(s['subtitle'])) if s.get('subtitle') else '') + \
            f'<div class="rule a" data-d="{d + .3:.2f}" data-x="1"></div>' + (el('p', 'meta', esc(s['meta'])) if s.get('meta') else '')
    if t == 'bullets':
        lis = ''
        for n, i in enumerate(s['items']):
            ic, tx = (i.get('icon'), i['text']) if isinstance(i, dict) else (None, i)
            mark = f'<span class="ic sm">{svg(ic)}</span>' if ic else '<span class="dot"></span>'
            lis += el('li', 'li', f'{mark}<span>{esc(tx)}</span>', 0.6 + 0.4 * n)
        return head() + f'<ul>{lis}</ul>'
    if t == 'cards':
        cards = ''.join(el('div', 'card', f'<span class="num">{n + 1:02}</span><span class="ic">{svg(c.get("icon"))}</span><h3>{esc(c["title"])}</h3>'
                           f'<p>{esc(c.get("text", ""))}</p>' + (f'<code>{esc(c["code"])}</code>' if c.get('code') else ''), 0.6 + 0.3 * n)
                        for n, c in enumerate(s['items']))
        return head() + f'<div class="cards" style="--n:{min(len(s["items"]), 3 if len(s["items"]) > 4 else 4)}">{cards}</div>'
    if t == 'steps':
        st = ''.join(el('div', 'step', f'<span class="ic lg">{svg(c.get("icon"))}</span><h3>{n + 1}. {esc(c["title"])}</h3><p>{esc(c.get("text", ""))}</p>',
                        0.6 + 0.45 * n) for n, c in enumerate(s['items']))
        return head() + f'<div class="steps"><div class="line a" data-d="0.5" data-x="1" data-slow="1"></div>{st}</div>'
    if t == 'stats':
        cells = ''.join(el('div', 'cell', f'<div class="sv">{num_html(v)}</div><div class="sl">{esc(l)}</div>', 0.5 + 0.25 * n)
                        for n, (v, l) in enumerate(s['items']))
        fs = min(156, int(1560 / len(s['items']) / (.6 * max(len(f'{v:,}' if isinstance(v, (int, float)) else str(v)) for v, _ in s['items']))))
        return head() + f'<div class="stats" style="--n:{len(s["items"])};--fs:{fs}px">{cells}</div>'
    if t == 'stat':
        return el('div', 'stat', num_html(s['value'], s.get('prefix', ''), s.get('suffix', ''))) + el('p', 'sub', esc(s['label']), 0.7)
    if t == 'quote':
        return el('blockquote', 'quote', f'&ldquo;{esc(s["text"])}&rdquo;') + (el('p', 'by', '&mdash; ' + esc(s['by']), 1.0) if s.get('by') else '')
    if t == 'chart':
        mx = max(v for _, v in s['bars']) or 1
        rows = ''.join(f'<div class="row a" data-d="{0.5 + 0.2 * n:.2f}"><span class="lab">{esc(k)}</span>'
                       f'<div class="track"><div class="bar" data-d="{0.6 + 0.2 * n:.2f}" style="--w:{v / mx * 100:.1f}%"></div></div>'
                       f'<span class="val">{esc(v)}{esc(s.get("unit", ""))}</span></div>' for n, (k, v) in enumerate(s['bars']))
        side = ''.join(el('div', 'cell', f'<div class="sv sm">{num_html(v)}</div><div class="sl">{esc(l)}</div>', 1.0 + .25 * n)
                       for n, (v, l) in enumerate(s.get('stats', [])))
        return head() + f'<div class="chartwrap"><div class="chart">{rows}</div>' + (f'<div class="side">{side}</div>' if side else '') + '</div>'
    if t == 'image':
        return head() + el('div', 'imgwrap', f'<img src="{esc(data_uri(s["src"]))}">') + (el('p', 'sub', esc(s['caption'])) if s.get('caption') else '')
    if t == 'code':
        return head() + el('div', 'term', f'<div class="dots"><i></i><i></i><i></i></div><pre data-type="{esc(s["code"])}" data-d="{d + .4:.2f}"></pre>')
    if t == 'cta':
        items = ''.join(el('div', 'crow', f'<span class="ic sm">{svg(c.get("icon"))}</span><div><b>{esc(c["title"])}</b><span>{esc(c.get("text", ""))}</span></div>')
                        for c in s.get('items', []))
        return (el('div', 'logo', svg(s['logo'])) if s.get('logo') else '') + el('h1', 'hero cta', esc(s['title'])) + \
            (el('p', 'sub', esc(s['subtitle'])) if s.get('subtitle') else '') + (f'<div class="crows">{items}</div>' if items else '') + \
            (el('div', 'pill', f'<span class="pr">$</span><span data-type="{esc(s["command"])}" data-d="{d + .3:.2f}"></span>') if s.get('command') else '') + \
            (el('div', 'btn', esc(s['button'])) if s.get('button') else '')
    raise SystemExit(f'unknown scene type {t}')


TEMPLATE = r'''<!doctype html><html><head><meta charset="utf-8"><title>__TITLE__</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--bg:__bg__;--bg2:__bg2__;--fg:__fg__;--muted:__muted__;--ac:__accent__;--ac2:__accent2__;--glass:__glass__;--line:__line__}
*{box-sizing:border-box;margin:0}html,body{height:100%;background:var(--bg);overflow:hidden}
#stage{position:absolute;left:0;top:0;width:__W__px;height:__H__px;transform-origin:0 0;overflow:hidden;
 font-family:'Inter','Inter Display','DejaVu Sans',sans-serif;color:var(--fg);background:radial-gradient(120% 120% at 20% 10%,var(--bg2),var(--bg) 60%)}
.blob{position:absolute;width:1400px;height:1400px;border-radius:50%;opacity:.5}
#b1{background:radial-gradient(closest-side,var(--ac),transparent)}#b2{background:radial-gradient(closest-side,var(--ac2),transparent);opacity:.3}
.grid{position:absolute;inset:0;opacity:.5;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);
 background-size:96px 96px;-webkit-mask-image:radial-gradient(70% 60% at 50% 45%,#000,transparent)}
section{position:absolute;inset:0;padding:0 150px;display:flex;flex-direction:column;justify-content:center;opacity:0}
section.center{align-items:center;text-align:center}
.a{opacity:0;will-change:transform,opacity}
h1,h2,h3,p,blockquote,li{text-wrap:balance}
.kicker{font-size:30px;letter-spacing:.3em;text-transform:uppercase;color:var(--ac2);font-weight:650;margin-bottom:26px}
.hero{font-size:156px;line-height:1.02;font-weight:800;letter-spacing:-.045em;padding-bottom:14px;
 background:linear-gradient(100deg,var(--fg) 30%,color-mix(in srgb,var(--fg) 40%,var(--ac2)));-webkit-background-clip:text;background-clip:text;color:transparent}
.hero.cta{font-size:118px;max-width:1500px}
.sub{font-size:46px;color:var(--muted);margin-top:28px;line-height:1.35;max-width:1400px}.meta{font-size:28px;color:var(--muted);margin-top:40px;opacity:.8}
.rule{height:8px;width:220px;border-radius:8px;margin-top:54px;background:linear-gradient(90deg,var(--ac),var(--ac2));transform-origin:0 50%}
.center .rule{transform-origin:50% 50%}
.logo{width:150px;height:150px;border-radius:42px;display:grid;place-items:center;margin-bottom:48px;color:#fff;
 background:linear-gradient(135deg,var(--ac),var(--ac2));box-shadow:0 30px 90px color-mix(in srgb,var(--ac) 55%,transparent)}.logo svg{width:80px;height:80px}
.h{font-size:86px;font-weight:780;letter-spacing:-.035em;margin-bottom:64px;line-height:1.05}
.ic{width:92px;height:92px;border-radius:26px;display:grid;place-items:center;flex:none;color:var(--fg);
 background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 38%,transparent),color-mix(in srgb,var(--ac2) 22%,transparent));border:1px solid var(--line)}
.ic svg{width:48px;height:48px}.ic.sm{width:72px;height:72px;border-radius:20px}.ic.sm svg{width:38px;height:38px}
.ic.lg{width:150px;height:150px;border-radius:50%;color:#fff;background:linear-gradient(135deg,var(--ac),var(--ac2));border:none;
 box-shadow:0 0 0 14px var(--bg),0 24px 70px color-mix(in srgb,var(--ac) 45%,transparent)}.ic.lg svg{width:70px;height:70px}
ul{list-style:none;padding:0}.li{font-size:54px;margin:26px 0;display:flex;align-items:center;gap:36px}
.dot{width:22px;height:22px;border-radius:50%;flex:none;background:linear-gradient(135deg,var(--ac),var(--ac2));box-shadow:0 0 30px var(--ac)}
.cards{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:40px}
.card{position:relative;overflow:hidden;padding:52px 48px;border-radius:34px;background:var(--glass);border:1px solid var(--line);box-shadow:0 30px 80px rgba(0,0,0,.28)}
.card::before{content:'';position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.card h3{font-size:48px;margin:36px 0 16px;font-weight:720;letter-spacing:-.02em}.card p{font-size:32px;line-height:1.42;color:var(--muted)}
.card code{display:inline-block;margin-top:28px;font:26px 'JetBrains Mono','DejaVu Sans Mono',monospace;padding:12px 18px;border-radius:12px;background:rgba(0,0,0,.3);color:var(--ac2)}
.num{position:absolute;right:44px;top:50px;font-size:28px;color:var(--muted);font-weight:600;letter-spacing:.1em}
.steps{position:relative;display:flex;gap:50px;width:100%}.steps .line{position:absolute;left:12%;right:12%;top:74px;height:4px;
 background:linear-gradient(90deg,var(--ac),var(--ac2));transform-origin:0 50%}.step{flex:1;position:relative;display:flex;flex-direction:column;align-items:center}
.step h3{font-size:46px;margin-top:44px;font-weight:720}.step p{font-size:32px;color:var(--muted);margin-top:14px;max-width:420px;line-height:1.35}
.stats{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:70px;width:100%}
.sv{font-size:var(--fs,156px);white-space:nowrap;font-weight:800;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}.sv.sm{font-size:96px}
.sv .count,.sv .count-s,.stat .count,.stat .count-s{background:linear-gradient(90deg,var(--ac),var(--ac2));-webkit-background-clip:text;background-clip:text;color:transparent}
.sl{font-size:38px;color:var(--muted);margin-top:20px}
.stat{font-size:300px;font-weight:800;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}
.quote{font-size:80px;line-height:1.22;font-weight:650;letter-spacing:-.025em;max-width:1500px}.by{font-size:44px;color:var(--muted);margin-top:44px}
.chartwrap{display:flex;gap:90px;align-items:center}.chart{flex:1;display:flex;flex-direction:column;gap:34px}.side{display:flex;flex-direction:column;gap:60px;width:440px}
.row{display:grid;grid-template-columns:220px 1fr 190px;align-items:center;gap:30px;font-size:44px}.lab{color:var(--muted)}.val{font-weight:700;font-variant-numeric:tabular-nums}
.track{height:66px;border-radius:18px;background:var(--glass)}.bar{height:100%;border-radius:18px;width:0;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.imgwrap img{max-width:100%;max-height:720px;border-radius:28px;box-shadow:0 40px 120px rgba(0,0,0,.5)}
.term{border-radius:30px;background:#0d1117;border:1px solid rgba(255,255,255,.12);box-shadow:0 40px 120px rgba(0,0,0,.45);overflow:hidden;max-width:1620px}
.dots{display:flex;gap:14px;padding:26px 30px;background:rgba(255,255,255,.04)}.dots i{width:20px;height:20px;border-radius:50%;background:#ff5f57}
.dots i:nth-child(2){background:#febc2e}.dots i:nth-child(3){background:#28c840}
.term pre{font:40px/1.6 'JetBrains Mono','DejaVu Sans Mono',monospace;color:#e6edf3;padding:40px 56px 56px;white-space:pre-wrap;min-height:200px}
.caret{display:inline-block;width:.55em;height:1.1em;vertical-align:-.15em;background:var(--ac2);margin-left:4px}
.crows{display:flex;gap:56px;margin-top:56px}.crow{display:flex;gap:24px;align-items:center;text-align:left}.crow b{display:block;font-size:36px}.crow span{font-size:28px;color:var(--muted)}
.pill{margin-top:56px;font:44px 'JetBrains Mono','DejaVu Sans Mono',monospace;padding:28px 48px;border-radius:24px;background:#0d1117;color:#e6edf3;border:1px solid rgba(255,255,255,.14)}
.pr{color:var(--ac2);margin-right:22px}
.btn{display:inline-block;margin-top:50px;font-size:44px;font-weight:700;padding:30px 72px;border-radius:999px;color:#fff;
 background:linear-gradient(90deg,var(--ac),var(--ac2));box-shadow:0 20px 80px color-mix(in srgb,var(--ac) 55%,transparent)}
#prog{position:absolute;left:0;bottom:0;height:6px;background:linear-gradient(90deg,var(--ac),var(--ac2));width:0}
</style></head><body><div id="stage"><div class="blob" id="b1"></div><div class="blob" id="b2"></div><div class="grid"></div>
__SCENES__<div id="prog"></div></div><script>
const W=__W__,H=__H__,DUR=__DURS__,starts=DUR.reduce((a,d,i)=>(a.push(i?a[i-1]+DUR[i-1]:0),a),[]);
window.DURATION=DUR.reduce((a,b)=>a+b,0);const S=[...document.querySelectorAll('section')],stage=document.getElementById('stage');
const cl=x=>Math.max(0,Math.min(1,x)),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function fit(){const k=Math.min(innerWidth/W,innerHeight/H);stage.style.transform=`translate(${(innerWidth-W*k)/2}px,${(innerHeight-H*k)/2}px) scale(${k})`}
function sceneAt(i,lt,d){const s=S[i];const fin=cl(lt/.45),fo=d==null?1:cl((d-lt)/.45);s.style.opacity=Math.min(fin,fo);
 s.style.transform=`scale(${1.035-.035*out(fin)}) translateY(${(1-fo)*-30}px)`;
 s.querySelectorAll('.a').forEach(e=>{const p=out(cl((lt-+e.dataset.d)/(e.dataset.slow?1.6:.7)));e.style.opacity=p;
  e.style.transform=e.dataset.x?`scaleX(${p})`:`translateY(${(1-p)*60}px)`;e.style.filter=p>.99?'none':`blur(${(1-p)*12}px)`});
 s.querySelectorAll('.bar').forEach(e=>e.style.width=`calc(var(--w) * ${io(cl((lt-+e.dataset.d)/1.1))})`);
 s.querySelectorAll('.count').forEach(e=>{const to=+e.dataset.to,v=to*io(cl((lt-.5)/1.6));e.textContent=Number.isInteger(to)?Math.round(v).toLocaleString('en-US'):v.toFixed(1)});
 s.querySelectorAll('[data-type]').forEach(e=>{const full=e.dataset.type,n=Math.round(full.length*cl((lt-+e.dataset.d)/Math.max(.8,full.length/38)));
  e.innerHTML='';e.append(full.slice(0,n));const c=document.createElement('span');c.className='caret';c.style.opacity=(n<full.length||Math.floor(lt*2)%2==0)?1:0;e.append(c)})}
window.render=function(t,slide){const b1=document.getElementById('b1'),b2=document.getElementById('b2');
 b1.style.transform=`translate(${-300+Math.sin(t*.35)*260}px,${-500+Math.cos(t*.27)*180}px)`;b2.style.transform=`translate(${1100+Math.cos(t*.3)*240}px,${200+Math.sin(t*.22)*200}px)`;
 S.forEach(s=>s.style.opacity=0);if(slide!=null){sceneAt(slide,99,null);document.getElementById('prog').style.width=(slide+1)/S.length*100+'%';return}
 let i=starts.findIndex((st,j)=>t>=st&&t<st+DUR[j]);if(i<0)i=S.length-1;
 sceneAt(i,t-starts[i],i==S.length-1&&t>=window.DURATION-.01?null:DUR[i]);document.getElementById('prog').style.width=cl(t/window.DURATION)*100+'%'};
window.lint=function(){const r=[],k=stage.getBoundingClientRect().width/W,sr=stage.getBoundingClientRect();S.forEach((s,i)=>{render(0,i);
 s.querySelectorAll('h1,h2,h3,p,pre,li,.card,.step,.cell,.row,.term,.pill,.btn,.crow,img').forEach(e=>{const b=e.getBoundingClientRect();
 if(b.width&&(b.right>sr.right+2||b.bottom>sr.bottom+2||b.left<sr.left-2||b.top<sr.top-2))r.push(`scene ${i+1} (${s.dataset.t}): ${e.tagName.toLowerCase()}.${e.className.split(' ')[0]} out of frame`);
 else if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2&&getComputedStyle(e).overflow=='hidden')r.push(`scene ${i+1}: ${e.tagName.toLowerCase()} text overflows`)})});
 render(0);return [...new Set(r)].slice(0,12)};
addEventListener('resize',fit);fit();
if(location.hash=='#slides'){let k=0;const go=n=>{k=Math.max(0,Math.min(S.length-1,n));render(0,k)};go(0);
 addEventListener('keydown',e=>{if(['ArrowRight',' ','PageDown'].includes(e.key))go(k+1);if(['ArrowLeft','PageUp'].includes(e.key))go(k-1)});addEventListener('click',()=>go(k+1))}
else if(!navigator.webdriver){const t0=performance.now();(function f(){render(((performance.now()-t0)/1000)%(window.DURATION+1.5));requestAnimationFrame(f)})()}else render(0);
</script></body></html>'''


def build_html(spec):
    th = theme(spec)
    dark = lum(th['bg']) < .5
    th.update(glass='rgba(255,255,255,.06)' if dark else 'rgba(20,22,60,.05)', line='rgba(255,255,255,.10)' if dark else 'rgba(20,22,60,.10)')
    w, h = spec.get('size', [1920, 1080])
    scenes = spec['scenes']
    durs = [float(s.get('dur', DUR.get(s['type'], 4))) for s in scenes]
    body = ''.join(f'<section data-t="{s["type"]}" class="{"center" if s.get("align", "center" if s["type"] in CENTER else "left") == "center" else ""}">'
                   f'{scene_html(s)}</section>' for s in scenes)
    out = TEMPLATE
    for k, v in {**th, 'W': w, 'H': h, 'DURS': json.dumps(durs), 'SCENES': body,
                 'TITLE': esc(spec.get('title') or scenes[0].get('title', 'motion'))}.items():
        out = out.replace(f'__{k}__', str(v))
    return out


def icon_pngs(names, color='#ffffff'):
    """Rasterize icons once via headless Chromium -> {name: png path}."""
    names = sorted(set(n for n in names if n))
    if not names: return {}
    d = tempfile.mkdtemp()
    page = ''.join(f'<div id="i{k}" style="width:256px;height:256px;color:{color}">{svg(n)}</div>' for k, n in enumerate(names))
    js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.setContent({json.dumps('<body style="margin:0;background:transparent">' + page.replace('<svg ', '<svg width="256" height="256" ') + '</body>')});
for(let k=0;k<{len(names)};k++)await p.locator('#i'+k).screenshot({{path:{json.dumps(d)}+'/'+k+'.png',omitBackground:true}});await b.close()}})()"""
    subprocess.run(['node', '-e', js], check=True)
    return {n: f'{d}/{k}.png' for k, n in enumerate(names)}


def build_pptx(spec, out):
    from pptx import Presentation
    from pptx.util import Inches, Pt
    from pptx.dml.color import RGBColor
    from pptx.chart.data import CategoryChartData
    from pptx.enum.chart import XL_CHART_TYPE
    from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
    th = theme(spec)
    dark_bg = th['bg'] if lum(th['bg']) < .5 else '#14162b'
    ink, inkm = dark_bg, '#5b6078'
    tint = mix(th['accent'], '#ffffff', .9)
    rgb = lambda hx: RGBColor.from_string(hx.lstrip('#')[:6])
    icons = icon_pngs([c.get('icon') for s in spec['scenes'] for c in s.get('items', []) if isinstance(c, dict)] +
                      [s.get('logo') for s in spec['scenes']])
    prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    name = spec.get('title') or spec['scenes'][0].get('title', '')
    I = Inches

    def box(sl, x, y, w, h, fill, shape=5, line=None):
        b = sl.shapes.add_shape(shape, I(x), I(y), I(w), I(h)); b.fill.solid(); b.fill.fore_color.rgb = rgb(fill)
        if line: b.line.color.rgb = rgb(line)
        else: b.line.fill.background()
        b.shadow.inherit = False
        if shape == 5: b.adjustments[0] = 0.12
        return b

    def text(sl, x, y, w, h, s, size, color, bold=False, font='Inter', align=None, anchor=None, spacing=None):
        tf = sl.shapes.add_textbox(I(x), I(y), I(w), I(h)).text_frame; tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        if anchor: tf.vertical_anchor = anchor
        for i, line in enumerate(s if isinstance(s, list) else [s]):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            if align: p.alignment = align
            r = p.add_run(); r.text = str(line); f = r.font
            f.size, f.bold, f.color.rgb, f.name = Pt(size), bold, rgb(color), font
            if spacing: p.space_after = Pt(spacing)
        return tf

    def icon(sl, name, x, y, d, fill=th['accent']):
        box(sl, x, y, d, d, fill, shape=9)
        if name in icons: sl.shapes.add_picture(icons[name], I(x + d * .25), I(y + d * .25), I(d * .5), I(d * .5))

    def fmt(v): return f'{v:,}' if isinstance(v, int) else (f'{v:,.1f}' if isinstance(v, float) else str(v))

    n_slides = len(spec['scenes'])
    for idx, s in enumerate(spec['scenes'], 1):
        sl = prs.slides.add_slide(prs.slide_layouts[6]); t = s['type']
        dark = t in ('title', 'cta', 'quote', 'stat') or s.get('dark')
        bg, fg, mu = (dark_bg, '#ffffff', th['muted'] if lum(th['bg']) < .5 else '#b8bdd6') if dark else ('#ffffff', ink, inkm)
        sl.background.fill.solid(); sl.background.fill.fore_color.rgb = rgb(bg)
        if dark:
            box(sl, 0, 7.38, 13.333, .12, th['accent'], shape=1)
        else:
            text(sl, .8, 6.95, 6, .3, name, 10, inkm)
            text(sl, 11.5, 6.95, 1.03, .3, f'{idx} / {n_slides}', 10, inkm, align=PP_ALIGN.RIGHT)
        y0 = .65
        if t not in ('title', 'cta', 'quote', 'stat'):
            if s.get('kicker'): text(sl, .8, .5, 11, .35, s['kicker'].upper(), 12, th['accent'], True); y0 = .85
            if s.get('title'):
                text(sl, .8, y0, 11.7, .9, s['title'], 34, fg, True)
                box(sl, .82, y0 + .85, .7, .06, th['accent'], shape=1)
        top = y0 + 1.35
        if t in ('title', 'cta'):
            if s.get('logo'):
                icon(sl, s['logo'], 9.9, 1.0, 2.2) if t == 'title' else icon(sl, s['logo'], .8, .9, .9)
            yy = 2.2 if t == 'title' else 2.0
            if s.get('kicker'): text(sl, .8, yy - .55, 9, .4, s['kicker'].upper(), 14, th['accent2'], True)
            text(sl, .8, yy, 9 if s.get('logo') and t == 'title' else 11.7, 1.6, s['title'], 60 if t == 'title' else 44, fg, True, anchor=MSO_ANCHOR.TOP)
            yy += 1.25 if t == 'title' else 1.0
            if s.get('subtitle'): text(sl, .8, yy, 8.8, 1, s['subtitle'], 22, mu); yy += .9
            if s.get('meta'): text(sl, .8, 6.6, 9, .4, s['meta'], 12, mu)
            for k, c in enumerate(s.get('items', [])[:4]):
                icon(sl, c.get('icon'), .8, yy + .2 + k * .95, .62)
                text(sl, 1.65, yy + .2 + k * .95, 9, .35, c['title'], 18, fg, True)
                text(sl, 1.65, yy + .55 + k * .95, 9, .35, c.get('text', ''), 13, mu)
            if s.get('items'): yy += .95 * len(s['items'][:4]) + .2
            if s.get('command'):
                box(sl, .8, yy + .2, min(7, .5 + .17 * len(s['command'])), .7, '#0d1117')
                text(sl, 1.05, yy + .2, 8, .7, '$  ' + s['command'], 18, '#e6edf3', font='DejaVu Sans Mono', anchor=MSO_ANCHOR.MIDDLE); yy += 1.05
            if s.get('button'):
                b = box(sl, .8, yy + .25, .9 + .14 * len(s['button']), .65, th['accent'])
                b.adjustments[0] = .5
                text(sl, .8, yy + .25, .9 + .14 * len(s['button']), .65, s['button'], 16, '#ffffff', True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        elif t == 'bullets':
            for k, i in enumerate(s['items'][:6]):
                ic, tx = (i.get('icon'), i['text']) if isinstance(i, dict) else (None, i)
                yy = top + k * .78
                if ic: icon(sl, ic, .8, yy, .55)
                else: box(sl, .95, yy + .2, .16, .16, th['accent'], shape=9)
                text(sl, 1.6, yy, 10.8, .55, tx, 22, fg, anchor=MSO_ANCHOR.MIDDLE)
        elif t == 'cards':
            items = s['items'][:6]; cols = len(items) if len(items) <= 4 else 3; rows = -(-len(items) // cols)
            gw, gh = 11.73, 6.7 - top
            w, h = (gw - (cols - 1) * .3) / cols, min(3.3 + any(c.get('code') for c in items) * .6, (gh - (rows - 1) * .3) / rows)
            for k, c in enumerate(items):
                x, y = .8 + (k % cols) * (w + .3), top + (k // cols) * (h + .3)
                box(sl, x, y, w, h, tint)
                box(sl, x, y, w, .07, th['accent'], shape=1)
                icon(sl, c.get('icon'), x + .35, y + .4, .7)
                text(sl, x + w - .9, y + .45, .6, .3, f'{k + 1:02}', 11, inkm, True, align=PP_ALIGN.RIGHT)
                text(sl, x + .35, y + 1.3, w - .7, .45, c['title'], 19, ink, True)
                text(sl, x + .35, y + 1.75, w - .7, h - 2.4, c.get('text', ''), 13, inkm)
                if c.get('code'):
                    box(sl, x + .35, y + h - .75, w - .7, .45, ink)
                    text(sl, x + .5, y + h - .75, w - 1, .45, c['code'], 11, '#e6edf3', font='DejaVu Sans Mono', anchor=MSO_ANCHOR.MIDDLE)
        elif t == 'steps':
            items = s['items'][:5]; n = len(items); w = 11.73 / n
            box(sl, .8 + w / 2, top + .45, 11.73 - w, .05, mix(th['accent'], '#ffffff', .5), shape=1)
            for k, c in enumerate(items):
                cx = .8 + k * w + w / 2
                box(sl, cx - .65, top - .2, 1.3, 1.3, '#ffffff', shape=9)
                icon(sl, c.get('icon'), cx - .55, top - .1, 1.1)
                text(sl, cx - w / 2 + .1, top + 1.35, w - .2, .45, f'{k + 1}. {c["title"]}', 18, ink, True, align=PP_ALIGN.CENTER)
                text(sl, cx - w / 2 + .15, top + 1.85, w - .3, 1.5, c.get('text', ''), 13, inkm, align=PP_ALIGN.CENTER)
        elif t == 'stats':
            items = s['items'][:4]; n = len(items); w = 11.73 / n
            for k, (v, l) in enumerate(items):
                x = .8 + k * w
                box(sl, x + .05, top + .3, w - .3, 3.2, tint)
                text(sl, x + .35, top + .8, w - .8, 1.2, fmt(v), 48, th['accent'], True)
                text(sl, x + .35, top + 2.1, w - .8, 1, l, 16, inkm)
        elif t == 'chart':
            side = s.get('stats', [])
            cw = 7.6 if side else 11.7
            cd = CategoryChartData(); cd.categories = [k for k, _ in s['bars']]; cd.add_series(s['title'], [v for _, v in s['bars']])
            ch = sl.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, I(.7), I(top), I(cw), I(6.6 - top), cd).chart
            ch.has_legend = False; ch.has_title = False; pl = ch.plots[0]; pl.gap_width = 55; pl.has_data_labels = True
            pl.series[0].format.fill.solid(); pl.series[0].format.fill.fore_color.rgb = rgb(th['accent'])
            pl.data_labels.font.size = Pt(13); pl.data_labels.font.color.rgb = rgb(ink); pl.data_labels.font.bold = True
            ch.category_axis.tick_labels.font.size = Pt(13); ch.category_axis.tick_labels.font.color.rgb = rgb(inkm)
            ch.category_axis.format.line.fill.background(); ch.category_axis.reverse_order = True
            ch.value_axis.visible = False; ch.value_axis.has_major_gridlines = False
            for k, (v, l) in enumerate(side[:3]):
                y = top + k * 1.55
                text(sl, 9.0, y, 3.6, .8, fmt(v), 40, ink, True)
                text(sl, 9.0, y + .75, 3.6, .5, l, 13, inkm)
        elif t == 'code':
            box(sl, .8, top, 11.73, min(6.6 - top, 1.3 + .42 * len(s['code'].splitlines())), '#0d1117')
            for k, c in enumerate(('#ff5f57', '#febc2e', '#28c840')): box(sl, 1.1 + k * .3, top + .25, .16, .16, c, shape=9)
            text(sl, 1.1, top + .7, 11.2, 6 - top, s['code'].splitlines(), 18, '#e6edf3', font='DejaVu Sans Mono', spacing=4)
        elif t == 'stat':
            text(sl, .8, 1.6, 11.7, 2.4, f"{s.get('prefix', '')}{fmt(s['value'])}{s.get('suffix', '')}", 130, th['accent'], True)
            text(sl, .8, 4.3, 11.7, .8, s['label'], 28, mu)
        elif t == 'quote':
            text(sl, .8, 1.5, 11.7, 3.5, f'“{s["text"]}”', 38, fg, True)
            if s.get('by'): text(sl, .8, 5.3, 11.7, .6, '— ' + s['by'], 20, mu)
        elif t == 'image':
            pic = sl.shapes.add_picture(s['src'], I(.8), I(top), height=I(6.4 - top - (.4 if s.get('caption') else 0)))
            if pic.width > I(11.73): r = I(11.73) / pic.width; pic.width, pic.height = I(11.73), int(pic.height * r)
            if s.get('caption'): text(sl, .8, 6.45, 11.7, .4, s['caption'], 14, inkm)
        if s.get('notes'): sl.notes_slide.notes_text_frame.text = s['notes']
    prs.save(out)


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); return
    if a[0] == '--example': print(json.dumps(EXAMPLE, indent=1)); return
    if a[0] == '--icons': print(' '.join(ICONS)); return
    spec = json.load(open(a[0]))
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    for out in a[1].split(','):
        ext = os.path.splitext(out)[1].lower()
        if ext != '.pptx':
            page = out if ext == '.html' else os.path.splitext(out)[0] + '.html'
            open(page, 'w').write(build_html(spec))
            w, h = spec.get('size', [1920, 1080])
            cmd = ['node', os.path.join(HERE, 'render.js'), page, out, '--fps', opt('--fps', '30'), '--w', str(w), '--h', str(h)]
            if opt('--audio'): cmd += ['--audio', opt('--audio')]
            sheet = os.path.splitext(out)[0] + '.sheet.jpg'
            subprocess.run(cmd + ['--sheet', sheet] + (['--lint-only'] if ext == '.html' else []), check=True)
        else:
            build_pptx(spec, out)
            sheet = os.path.splitext(out)[0] + '.sheet.jpg'
            subprocess.run([sys.executable, os.path.join(HERE, 'frames.py'), out, sheet, '--n', str(min(9, len(spec['scenes'])))],
                           check=True, stdout=subprocess.DEVNULL)
        print(f'wrote {out} ({os.path.getsize(out) // 1024} KB); QA sheet (Read once): {sheet}')


if __name__ == '__main__':
    main()
