#!/usr/bin/env python3
"""One small JSON spec -> polished animated HTML, MP4 video, or editable PPTX deck.

  motion.py SPEC.json OUT.html|OUT.mp4|OUT.pptx [--audio track.mp3] [--fps 30]
  motion.py --example            print an example spec

Spec: {"theme": "midnight|light|sunset|mono" or {bg,bg2,fg,muted,accent,accent2,font},
       "size": [1920,1080], "scenes": [ {type, dur?, notes?, ...}, ... ]}
Scene types (fields):
  title  {title, subtitle?, kicker?}        bullets {title, items[]}
  stat   {value, label, prefix?, suffix?}   quote   {text, by?}
  chart  {title, bars:[[label,num],...], unit?}
  image  {src, caption?}                    code    {title?, code}
  cta    {title, subtitle?, button?}
HTML: autoplays; add #slides to the URL for click/arrow-key presentation mode.
MP4 is rendered frame-by-frame (deterministic, no dropped frames) via render.js.
"""
import html, json, os, subprocess, sys, base64, mimetypes

HERE = os.path.dirname(os.path.abspath(__file__))
THEMES = {
    'midnight': dict(bg='#0b1020', bg2='#1b1446', fg='#f4f6ff', muted='#a9b1d6', accent='#7c5cff', accent2='#22d3ee', font='Inter'),
    'light':    dict(bg='#f7f7fb', bg2='#e7ecff', fg='#14162b', muted='#5b6078', accent='#4f46e5', accent2='#0ea5e9', font='Inter'),
    'sunset':   dict(bg='#1a0b1e', bg2='#3b0d2c', fg='#fff4ec', muted='#e6b9a6', accent='#ff6b4a', accent2='#ffc145', font='Inter'),
    'mono':     dict(bg='#0a0a0a', bg2='#1c1c1c', fg='#fafafa', muted='#a3a3a3', accent='#fafafa', accent2='#737373', font='Inter'),
}
DUR = dict(title=3.5, bullets=5, stat=3.5, quote=4.5, chart=5, image=4, code=5, cta=3.5)
EXAMPLE = {"theme": "midnight", "scenes": [
    {"type": "title", "kicker": "Introducing", "title": "shopkit", "subtitle": "Pricing & validation in one tiny toolkit"},
    {"type": "bullets", "title": "Why teams use it", "items": ["Exact cent rounding", "Coupon engine", "Email validation"]},
    {"type": "stat", "value": 42, "suffix": "%", "label": "faster checkout"},
    {"type": "chart", "title": "Orders / month", "bars": [["Jan", 120], ["Feb", 180], ["Mar", 260]]},
    {"type": "cta", "title": "pip install shopkit", "button": "Get started"}]}


def esc(s): return html.escape(str(s))


def data_uri(src):
    if src.startswith(('http:', 'https:', 'data:')) or not os.path.exists(src): return src
    return f"data:{mimetypes.guess_type(src)[0] or 'image/png'};base64,{base64.b64encode(open(src, 'rb').read()).decode()}"


def scene_html(s):
    t, d = s['type'], 0.25
    def el(tag, cls, body, delay=None):
        nonlocal d
        d = d + 0.18 if delay is None else delay
        return f'<{tag} class="{cls} a" data-d="{d:.2f}">{body}</{tag}>'
    if t == 'title':
        return (el('div', 'kicker', esc(s.get('kicker', ''))) if s.get('kicker') else '') + \
            el('h1', 'hero', esc(s['title'])) + (el('p', 'sub', esc(s['subtitle'])) if s.get('subtitle') else '') + \
            '<div class="rule a" data-d="0.9" data-x="1"></div>'
    if t == 'bullets':
        return el('h2', 'h', esc(s['title'])) + '<ul>' + ''.join(
            el('li', 'li', f'<span class="dot"></span>{esc(i)}', 0.6 + 0.45 * n) for n, i in enumerate(s['items'])) + '</ul>'
    if t == 'stat':
        return el('div', 'stat', f'{esc(s.get("prefix", ""))}<span class="count" data-to="{s["value"]}">0</span>{esc(s.get("suffix", ""))}') + \
            el('p', 'sub', esc(s['label']), 0.7)
    if t == 'quote':
        return el('blockquote', 'quote', f'&ldquo;{esc(s["text"])}&rdquo;') + (el('p', 'by', '&mdash; ' + esc(s['by']), 1.0) if s.get('by') else '')
    if t == 'chart':
        mx = max(v for _, v in s['bars']) or 1
        rows = ''.join(f'<div class="row a" data-d="{0.5 + 0.2 * n:.2f}"><span class="lab">{esc(k)}</span>'
                       f'<div class="track"><div class="bar" data-d="{0.6 + 0.2 * n:.2f}" style="--w:{v / mx * 100:.1f}%"></div></div>'
                       f'<span class="val">{esc(v)}{esc(s.get("unit", ""))}</span></div>' for n, (k, v) in enumerate(s['bars']))
        return el('h2', 'h', esc(s['title'])) + f'<div class="chart">{rows}</div>'
    if t == 'image':
        return el('div', 'imgwrap', f'<img src="{esc(data_uri(s["src"]))}">') + (el('p', 'sub', esc(s['caption'])) if s.get('caption') else '')
    if t == 'code':
        return (el('h2', 'h', esc(s['title'])) if s.get('title') else '') + el('pre', 'code', esc(s['code']))
    if t == 'cta':
        return el('h1', 'hero', esc(s['title'])) + (el('p', 'sub', esc(s['subtitle'])) if s.get('subtitle') else '') + \
            (el('div', 'btn', esc(s['button'])) if s.get('button') else '')
    raise SystemExit(f'unknown scene type {t}')


TEMPLATE = r'''<!doctype html><html><head><meta charset="utf-8"><title>__TITLE__</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--bg:__bg__;--bg2:__bg2__;--fg:__fg__;--muted:__muted__;--ac:__accent__;--ac2:__accent2__}
*{box-sizing:border-box;margin:0}html,body{height:100%;background:var(--bg);overflow:hidden}
#stage{position:absolute;left:0;top:0;width:__W__px;height:__H__px;transform-origin:0 0;overflow:hidden;
 font-family:'__font__','Inter Display','DejaVu Sans',sans-serif;color:var(--fg);background:radial-gradient(120% 120% at 20% 10%,var(--bg2),var(--bg) 60%)}
.blob{position:absolute;width:1400px;height:1400px;border-radius:50%;opacity:.55}
#b1{background:radial-gradient(closest-side,var(--ac),transparent)}#b2{background:radial-gradient(closest-side,var(--ac2),transparent);opacity:.32}
.grain{position:absolute;inset:0;opacity:.06;background-image:radial-gradient(#fff 1px,transparent 1px);background-size:4px 4px}
section{position:absolute;inset:0;padding:0 160px;display:flex;flex-direction:column;justify-content:center;opacity:0}
.a{opacity:0;will-change:transform,opacity}
.kicker{font-size:34px;letter-spacing:.32em;text-transform:uppercase;color:var(--ac2);font-weight:600;margin-bottom:28px}
.hero{font-size:150px;line-height:1;font-weight:800;letter-spacing:-.04em;
 background:linear-gradient(90deg,var(--fg),var(--fg) 40%,var(--ac2));-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:12px}
.sub{font-size:48px;color:var(--muted);margin-top:30px;font-weight:400;max-width:1400px;line-height:1.3}
.rule{height:8px;width:240px;border-radius:8px;margin-top:56px;background:linear-gradient(90deg,var(--ac),var(--ac2));transform-origin:0 50%}
.h{font-size:84px;font-weight:750;letter-spacing:-.03em;margin-bottom:60px}
ul{list-style:none;padding:0}.li{font-size:56px;margin:26px 0;display:flex;align-items:center;gap:36px;color:var(--fg)}
.dot{width:22px;height:22px;border-radius:50%;flex:none;background:linear-gradient(135deg,var(--ac),var(--ac2));box-shadow:0 0 30px var(--ac)}
.stat{font-size:300px;font-weight:800;letter-spacing:-.05em;line-height:1;color:var(--fg);font-variant-numeric:tabular-nums}
.stat .count{background:linear-gradient(90deg,var(--ac),var(--ac2));-webkit-background-clip:text;background-clip:text;color:transparent}
.quote{font-size:78px;line-height:1.25;font-weight:600;letter-spacing:-.02em;max-width:1500px}.by{font-size:44px;color:var(--muted);margin-top:44px}
.chart{display:flex;flex-direction:column;gap:34px}.row{display:grid;grid-template-columns:220px 1fr 200px;align-items:center;gap:30px;font-size:44px}
.lab{color:var(--muted)}.val{font-weight:700;font-variant-numeric:tabular-nums}
.track{height:64px;border-radius:16px;background:rgba(255,255,255,.07)}.bar{height:100%;border-radius:16px;width:0;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.imgwrap img{max-width:100%;max-height:760px;border-radius:28px;box-shadow:0 40px 120px rgba(0,0,0,.5)}
.code{font:40px/1.5 'DejaVu Sans Mono',monospace;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);padding:56px;border-radius:28px;white-space:pre-wrap}
.btn{display:inline-block;align-self:flex-start;margin-top:60px;font-size:46px;font-weight:700;padding:30px 70px;border-radius:999px;color:#fff;
 background:linear-gradient(90deg,var(--ac),var(--ac2));box-shadow:0 20px 80px color-mix(in srgb,var(--ac) 60%,transparent)}
#prog{position:absolute;left:0;bottom:0;height:6px;background:linear-gradient(90deg,var(--ac),var(--ac2));width:0}
</style></head><body><div id="stage"><div class="blob" id="b1"></div><div class="blob" id="b2"></div><div class="grain"></div>
__SCENES__<div id="prog"></div></div><script>
const W=__W__,H=__H__,DUR=__DURS__,starts=DUR.reduce((a,d,i)=>(a.push(i?a[i-1]+DUR[i-1]:0),a),[]);
window.DURATION=DUR.reduce((a,b)=>a+b,0);const S=[...document.querySelectorAll('section')],stage=document.getElementById('stage');
const cl=x=>Math.max(0,Math.min(1,x)),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function fit(){const k=Math.min(innerWidth/W,innerHeight/H);stage.style.transform=`translate(${(innerWidth-W*k)/2}px,${(innerHeight-H*k)/2}px) scale(${k})`}
function sceneAt(i,lt,d){const s=S[i];const fin=cl(lt/.45),fo=d==null?1:cl((d-lt)/.45);s.style.opacity=Math.min(fin,fo);
 s.style.transform=`scale(${1.04-.04*out(fin)}) translateY(${(1-fo)*-30}px)`;
 s.querySelectorAll('.a').forEach(e=>{const p=out(cl((lt-+e.dataset.d)/.7));e.style.opacity=p;
  e.style.transform=e.dataset.x?`scaleX(${p})`:`translateY(${(1-p)*60}px)`;e.style.filter=p>.99?'none':`blur(${(1-p)*12}px)`});
 s.querySelectorAll('.bar').forEach(e=>e.style.width=`calc(var(--w) * ${io(cl((lt-+e.dataset.d)/1.1))})`);
 s.querySelectorAll('.count').forEach(e=>{const to=+e.dataset.to,v=to*io(cl((lt-.4)/1.6));e.textContent=Number.isInteger(to)?Math.round(v).toLocaleString():v.toFixed(1)})}
window.render=function(t,slide){const b1=document.getElementById('b1'),b2=document.getElementById('b2');
 b1.style.transform=`translate(${-200+Math.sin(t*.35)*260}px,${-300+Math.cos(t*.27)*180}px)`;b2.style.transform=`translate(${1300+Math.cos(t*.3)*240}px,${400+Math.sin(t*.22)*200}px)`;
 S.forEach(s=>s.style.opacity=0);if(slide!=null){sceneAt(slide,99,null);document.getElementById('prog').style.width=(slide+1)/S.length*100+'%';return}
 let i=starts.findIndex((st,j)=>t>=st&&t<st+DUR[j]);if(i<0)i=S.length-1;
 sceneAt(i,t-starts[i],i==S.length-1&&t>=window.DURATION-.01?null:DUR[i]);document.getElementById('prog').style.width=cl(t/window.DURATION)*100+'%'};
addEventListener('resize',fit);fit();
if(location.hash=='#slides'){let k=0;const go=n=>{k=Math.max(0,Math.min(S.length-1,n));render(0,k)};go(0);
 addEventListener('keydown',e=>{if(['ArrowRight',' ','PageDown'].includes(e.key))go(k+1);if(['ArrowLeft','PageUp'].includes(e.key))go(k-1)});addEventListener('click',()=>go(k+1))}
else if(!navigator.webdriver){const t0=performance.now();(function f(){render(((performance.now()-t0)/1000)%(window.DURATION+1.5));requestAnimationFrame(f)})()}else render(0);
</script></body></html>'''


def build_html(spec):
    th = spec.get('theme', 'midnight')
    th = {**THEMES['midnight'], **(THEMES.get(th, {}) if isinstance(th, str) else th)}
    w, h = spec.get('size', [1920, 1080])
    scenes = spec['scenes']
    durs = [float(s.get('dur', DUR.get(s['type'], 4))) for s in scenes]
    body = ''.join(f'<section>{scene_html(s)}</section>' for s in scenes)
    out = TEMPLATE
    for k, v in {**th, 'W': w, 'H': h, 'DURS': json.dumps(durs), 'SCENES': body,
                 'TITLE': esc(spec.get('title') or scenes[0].get('title', 'motion'))}.items():
        out = out.replace(f'__{k}__', str(v))
    return out


def build_pptx(spec, out):
    from pptx import Presentation
    from pptx.util import Emu, Pt
    from pptx.dml.color import RGBColor
    from pptx.chart.data import CategoryChartData
    from pptx.enum.chart import XL_CHART_TYPE
    th = spec.get('theme', 'midnight')
    th = {**THEMES['midnight'], **(THEMES.get(th, {}) if isinstance(th, str) else th)}
    rgb = lambda hx: RGBColor.from_string(hx.lstrip('#')[:6])
    prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
    W, H, M = prs.slide_width, prs.slide_height, Emu(914400)

    def text(sl, x, y, w, h, s, size, color, bold=False, font=None):
        tf = sl.shapes.add_textbox(x, y, w, h).text_frame; tf.word_wrap = True
        for i, line in enumerate(s if isinstance(s, list) else [s]):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            r = p.add_run(); r.text = str(line); f = r.font
            f.size, f.bold, f.color.rgb, f.name = Pt(size), bold, rgb(color), font or th['font']
            p.space_after = Pt(size * .6)
        return tf

    for s in spec['scenes']:
        sl = prs.slides.add_slide(prs.slide_layouts[6]); t = s['type']
        sl.background.fill.solid(); sl.background.fill.fore_color.rgb = rgb(th['bg'])
        bar = sl.shapes.add_shape(1, 0, H - Emu(91440), W, Emu(91440)); bar.fill.solid(); bar.fill.fore_color.rgb = rgb(th['accent']); bar.line.fill.background()
        if t in ('title', 'cta'):
            if s.get('kicker'): text(sl, M, Emu(1700000), W - 2 * M, Emu(500000), s['kicker'].upper(), 18, th['accent2'], True)
            text(sl, M, Emu(2200000), W - 2 * M, Emu(1500000), s['title'], 66, th['fg'], True)
            if s.get('subtitle'): text(sl, M, Emu(3700000), W - 2 * M, Emu(900000), s['subtitle'], 26, th['muted'])
            if s.get('button'): text(sl, M, Emu(4700000), W - 2 * M, Emu(600000), s['button'] + '  →', 24, th['accent'], True)
        elif t == 'bullets':
            text(sl, M, Emu(700000), W - 2 * M, Emu(1000000), s['title'], 44, th['fg'], True)
            text(sl, M, Emu(1900000), W - 2 * M, Emu(4300000), ['•  ' + i for i in s['items']], 28, th['fg'])
        elif t == 'stat':
            text(sl, M, Emu(1500000), W - 2 * M, Emu(2500000), f"{s.get('prefix', '')}{s['value']:,}{s.get('suffix', '')}" if isinstance(s['value'], (int, float)) else s['value'], 140, th['accent'], True)
            text(sl, M, Emu(4300000), W - 2 * M, Emu(800000), s['label'], 30, th['muted'])
        elif t == 'quote':
            text(sl, M, Emu(1600000), W - 2 * M, Emu(3000000), f'“{s["text"]}”', 40, th['fg'], True)
            if s.get('by'): text(sl, M, Emu(4800000), W - 2 * M, Emu(600000), '— ' + s['by'], 24, th['muted'])
        elif t == 'chart':
            text(sl, M, Emu(500000), W - 2 * M, Emu(900000), s['title'], 40, th['fg'], True)
            cd = CategoryChartData(); cd.categories = [k for k, _ in s['bars']]; cd.add_series(s['title'], [v for _, v in s['bars']])
            ch = sl.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, M, Emu(1500000), W - 2 * M, Emu(4800000), cd).chart
            ch.has_legend = False; ch.has_title = False; ch.plots[0].has_data_labels = True; ch.plots[0].gap_width = 60
            ch.plots[0].series[0].format.fill.solid(); ch.plots[0].series[0].format.fill.fore_color.rgb = rgb(th['accent'])
            ch.plots[0].data_labels.font.color.rgb = rgb(th['fg']); ch.plots[0].data_labels.font.size = Pt(16)
            for ax in (ch.category_axis, ch.value_axis):
                ax.tick_labels.font.color.rgb = rgb(th['muted']); ax.tick_labels.font.size = Pt(16); ax.has_major_gridlines = False
            ch.category_axis.reverse_order = True; ch.value_axis.visible = False
        elif t == 'image':
            sl.shapes.add_picture(s['src'], M, Emu(600000), height=Emu(5000000))
            if s.get('caption'): text(sl, M, Emu(5800000), W - 2 * M, Emu(500000), s['caption'], 20, th['muted'])
        elif t == 'code':
            if s.get('title'): text(sl, M, Emu(500000), W - 2 * M, Emu(900000), s['title'], 40, th['fg'], True)
            text(sl, M, Emu(1600000), W - 2 * M, Emu(4600000), s['code'].splitlines(), 20, th['fg'], font='DejaVu Sans Mono')
        if s.get('notes'): sl.notes_slide.notes_text_frame.text = s['notes']
    prs.save(out)


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); return
    if a[0] == '--example': print(json.dumps(EXAMPLE, indent=1)); return
    spec, out = json.load(open(a[0])), a[1]
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    ext = os.path.splitext(out)[1].lower()
    if ext == '.pptx':
        build_pptx(spec, out)
    else:
        page = out if ext == '.html' else os.path.splitext(out)[0] + '.html'
        open(page, 'w').write(build_html(spec))
        if ext != '.html':
            w, h = spec.get('size', [1920, 1080])
            cmd = ['node', os.path.join(HERE, 'render.js'), page, out, '--fps', opt('--fps', '30'), '--w', str(w), '--h', str(h)]
            if opt('--audio'): cmd += ['--audio', opt('--audio')]
            subprocess.run(cmd, check=True)
    print(f'wrote {out} ({os.path.getsize(out) // 1024} KB)')


if __name__ == '__main__':
    main()
