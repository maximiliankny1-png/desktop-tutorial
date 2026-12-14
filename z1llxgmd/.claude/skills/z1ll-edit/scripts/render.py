#!/usr/bin/env python3
"""Step 7. Render an edit (EDL json) into a finished video. Format: reference/EDL_SPEC.md

  python3 render.py <edl.json> [--preview] [--only 3-7] [--allow-untranslated]

  --preview   540p, fast encode, for checking cuts/zooms/captions quickly (always do this first)
  --only a-b  render only clips a..b (1-based) - for checking one part
Output: <work>/<id>/out/<edl "out">  (+ .srt next to it, + _preview suffix for previews)

Pipeline: each clip -> segment (trim, layout, zooms, speed, freeze) -> concat ->
          final pass (captions/memes/HUD burned in via ASS, SFX + bleeps mixed, loudnorm -14 LUFS).
"""
import argparse, math, re, tempfile, shutil
from zl import *
from compose import short_filter, SHORT_W, SHORT_H, ROWS

ap = argparse.ArgumentParser(); ap.add_argument('edl'); ap.add_argument('--preview', action='store_true')
ap.add_argument('--only'); ap.add_argument('--allow-untranslated', action='store_true'); a = ap.parse_args()
E = load(a.edl); d = vod_dir(E['id']); meta = load(d / 'meta.json'); L = load(d / 'layout.json', {})
T = {s['id']: s for s in load(d / 'transcript.json', [])}
src = d / meta['source']; SW, SH = meta['width'], meta['height']
SHORT = E.get('kind', 'main') == 'short'
W, H = (SHORT_W, SHORT_H) if SHORT else (1920, 1080)
FPS = 60 if meta.get('fps', 60) >= 50 else 30
mix_idx = next((t['index'] for t in meta['tracks'] if t['role'] == 'mix'), 0)
out_dir = d / 'out'; out_dir.mkdir(exist_ok=True)
name = E.get('out') or Path(a.edl).stem + '.mp4'
if a.preview: name = name.replace('.mp4', '_preview.mp4')
OUT = out_dir / name
clips = E['clips']
if a.only:
    i0, i1 = map(int, a.only.split('-')); clips = clips[i0 - 1:i1]
warn = []

# ---------- regions (in OUTPUT pixels) for zooms ----------
def region(r):
    if isinstance(r, list): return r
    if SHORT:
        y = 0
        for k, h in ROWS:
            if k == r or (r in ('cam', 'handcam', 'swayycam') and k == 'top'): return [0, y, W, h]
            y += h
        sys.exit(f'error: unknown short region {r}')
    if not L.get(r): sys.exit(f'error: region "{r}" is not set in layout.json')
    x, y, w, h = L[r]; k = W / SW
    return [x * k, y * k, w * k, h * k]

# ---------- timeline map: source time -> output time ----------
TL = []; o = 0.0
for c in clips:
    s0, s1 = tsec(c['in']), tsec(c['out']); sp = float(c.get('speed', 1)); fr = float(c.get('freeze', 0))
    if s1 <= s0: sys.exit(f'error: clip {c} has out <= in')
    dur = (s1 - s0) / sp
    TL.append({'o': o, 's0': s0, 's1': s1, 'sp': sp, 'dur': dur, 'fr': fr, 'c': c}); o += dur + fr
TOTAL = o

def omap(t, clip=None):
    t = tsec(t)
    for seg in ([clip] if clip else TL):
        if seg['s0'] - 1e-3 <= t <= seg['s1'] + 1e-3: return seg['o'] + (min(t, seg['s1']) - seg['s0']) / seg['sp']
    return None

def onext(t):
    """output time of a source time, or of the next clip start if that moment was cut"""
    t = tsec(t); m = omap(t)
    if m is not None: return m
    for seg in TL:
        if seg['s0'] > t: return seg['o']
    return None

# ---------- 1. segments ----------
tmp = Path(tempfile.mkdtemp(dir=d, prefix='render_'))
seg_files = []
SCALE = 0.5 if a.preview else 1.0
for i, seg in enumerate(TL, 1):
    c = seg['c']; s0, s1, sp = seg['s0'], seg['s1'], seg['sp']
    v = [f'setpts=PTS-STARTPTS', f'fps={FPS}']
    zooms = c.get('zoom', [])
    if isinstance(zooms, dict): zooms = [zooms]
    rowfx = {}
    if zooms:
        # Shorts: a zoom works INSIDE one row (top/game/chat), the other rows stay put. Main: zoom on the whole frame.
        groups = {}
        for z in zooms:
            on = z.get('on', 'game')
            if SHORT:
                row = 'top' if on in ('cam', 'handcam', 'swayycam', 'top') else on
                if row not in dict(ROWS): sys.exit(f'error: short zoom "on" must be top/cam/game/chat, got {on}')
                groups.setdefault(row, []).append((z, [0, 0, W, dict(ROWS)[row]] if not isinstance(on, list) else on))
            else:
                groups.setdefault('frame', []).append((z, region(on)))
        for key, zs in groups.items():
            FW, FH = (W, dict(ROWS)[key]) if SHORT else (W, H)
            zt, cx, cy = [], [], []
            for z, (rx, ry, rw, rh) in zs:
                za = tsec(z.get('at', s0)) - s0; zb = tsec(z['to']) - s0 if z.get('to') else (s1 - s0)
                amt = float(z.get('amount') or min(3.0, 0.92 * min(FW / rw, FH / rh)))
                if SHORT and not z.get('amount'): amt = 1.35
                style = z.get('style', 'punch')
                if style == 'push':   # slow push-in over the window (ease-out), drops back at the end
                    f = f"(1-pow(1-clip((T-{za:.3f})/{max(.1, zb - za):.3f},0,1),2))*lt(T,{zb:.3f}+0.001)"
                else:                  # punch: snap in 0.08 s, hold, snap out ('smooth' = 0.2 s ramps)
                    r = 0.08 if style == 'punch' else 0.2
                    f = f"clip((T-{za:.3f})/{r},0,1)*clip(({zb:.3f}-T)/{r},0,1)"
                zt.append(f"({amt - 1:.3f})*{f}")
                win = f"between(T,{za - .3:.3f},{zb + .3:.3f})"
                cx.append((win, rx + rw / 2)); cy.append((win, ry + rh / 2))
            Z = '1+' + '+'.join(zt)
            def pick(lst, dflt):
                e = f'{dflt}'
                for w_, val in reversed(lst): e = f'if({w_},{val:.1f},{e})'
                return e
            sub = lambda e: e.replace('T', f'(in/{FPS})')
            zp = (f"zoompan=z='{sub(Z)}':x='clip({sub(pick(cx, FW / 2))}-iw/zoom/2,0,iw-iw/zoom)':"
                  f"y='clip({sub(pick(cy, FH / 2))}-ih/zoom/2,0,ih-ih/zoom)':d=1:s={FW}x{FH}:fps={FPS}")
            rowfx[key] = zp
    if SHORT: v.append(short_filter(L, SW, SH, None, rowfx))
    else:
        if (SW, SH) != (W, H): v.append(f'scale={W}:{H}:flags=lanczos,setsar=1')
        if rowfx.get('frame'): v.append(rowfx['frame'])
    if sp != 1: v.append(f'setpts=PTS/{sp}')
    if seg['fr']: v.append(f"tpad=stop_mode=clone:stop_duration={seg['fr']}")
    if SCALE != 1: v.append(f'scale={int(W * SCALE) // 2 * 2}:{int(H * SCALE) // 2 * 2}')
    v.append('format=yuv420p')
    au = ['asetpts=PTS-STARTPTS']
    if c.get('mute'): au.append('volume=0')
    sp_left = sp
    while sp_left > 2.0: au.append('atempo=2.0'); sp_left /= 2
    while sp_left < 0.5: au.append('atempo=0.5'); sp_left /= .5
    if sp_left != 1: au.append(f'atempo={sp_left:.4f}')
    au.append('aresample=48000,aformat=channel_layouts=stereo')
    if seg['fr']: au.append(f"apad=pad_dur={seg['fr']}")
    au.append(f"atrim=0:{seg['dur'] + seg['fr']:.4f}")
    L_ = seg['dur'] + seg['fr']; au.append(f'afade=t=in:st=0:d=0.03,afade=t=out:st={max(0, L_ - 0.03):.4f}:d=0.03')   # no clicks at cuts
    fo = tmp / f'seg{i:03d}.mp4'
    fc = f"[0:v]{','.join(v)}[v];[0:a:{mix_idx}]{','.join(au)}[a]"
    run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{s0:.3f}', '-to', f'{s1:.3f}', '-i', str(src), '-filter_complex', fc,
         '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'ultrafast' if a.preview else 'veryfast', '-crf', '28' if a.preview else '16',
         '-c:a', 'pcm_s16le', '-t', f"{seg['dur'] + seg['fr']:.4f}", str(fo).replace('.mp4', '.mkv')])
    seg_files.append(str(fo).replace('.mp4', '.mkv'))
    print(f'  segment {i}/{len(TL)}  {ts(s0)}-{ts(s1)}', flush=True)

lst = tmp / 'list.txt'; lst.write_text(''.join(f"file '{f}'\n" for f in seg_files))
joined = tmp / 'joined.mkv'
run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(joined)])

# ---------- 2. captions + memes + HUD as ASS ----------
PW, PH = int(W * SCALE) // 2 * 2, int(H * SCALE) // 2 * 2
k = SCALE
def ass_t(s):
    s = max(0, s); return f'{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}'
cap = E.get('captions', {}) if isinstance(E.get('captions'), dict) else {}
cap_on = E.get('captions', True) is not False
CAP_SIZE = int((cap.get('size') or (80 if SHORT else 72)) * k)
CAP_Y = int((cap.get('y') or (1250 if SHORT else int(H * .86))) * k)   # baseline (bottom) of caption text
CAPS = cap.get('upper', SHORT)
MAXW = cap.get('words', 3 if SHORT else 6)
styles = [
    f"Style: Cap,Montserrat ExtraBold,{CAP_SIZE},&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,{max(2, int(7 * k))},{max(1, int(3 * k))},2,40,40,{PH - CAP_Y},1",
    f"Style: Meme,Lilita One,{int(130 * k)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,{max(3, int(10 * k))},{max(1, int(4 * k))},5,40,40,40,1",
    f"Style: Label,Montserrat ExtraBold,{int(46 * k)},&H00FFFFFF,&H00FFFFFF,&H00000000,&HB4000000,-1,0,0,0,100,100,0,0,3,{max(2, int(10 * k))},0,5,40,40,40,1",
    f"Style: Hud,Lilita One,{int(64 * k)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,{max(2, int(6 * k))},{max(1, int(3 * k))},7,40,40,40,1",
]
ev = []
POS = {'center': (W / 2, H * .42), 'top': (W / 2, H * .16), 'bottom': (W / 2, H * .7), 'left': (W * .25, H * .4), 'right': (W * .75, H * .4)}
if SHORT: POS.update({'center': (W / 2, 1004), 'top': (W / 2, 350), 'bottom': (W / 2, 1600), 'game': (W / 2, 1004)})

def esc(t): return t.replace('{', '(').replace('}', ')').replace('\n', '\\N')

# bleeps (source times) -> output windows
bleeps = []
for b in E.get('bleeps', []):
    m = omap(b['at'])
    if m is None: warn.append(f"bleep at {b['at']} is not inside any clip"); continue
    sp = next(s['sp'] for s in TL if omap(b['at'], s) is not None)
    bleeps.append((m, m + float(b.get('dur', .45)) / sp))
def censored(o0, o1): return any(o0 < b1 and o1 > b0 for b0, b1 in bleeps)
def censor(w): return w[0] + '*' * max(2, len(re.sub(r'\W', '', w)) - 1) if w else w

# captions
srt = []
if cap_on:
    drop = set(E.get('drop_lines', [])); fixes = {int(k_): v for k_, v in E.get('fix', {}).items()}
    for seg in TL:
        for line in T.values():
            if line['id'] in drop or line['end'] < seg['s0'] or line['start'] > seg['s1']: continue
            words = [w for w in line.get('words', []) if seg['s0'] - .05 <= w['s'] <= seg['s1']]
            if not words: continue
            text = fixes.get(line['id'])
            if text is None:
                if line.get('lang') == 'de':
                    text = line.get('en')
                    if not text:
                        if not a.allow_untranslated: sys.exit(f"error: line #{line['id']} is German with no translation. Run translate.py (or pass --allow-untranslated).")
                        text = line['text']
                else: text = line.get('en') or line['text']
            # English words with timings: reuse whisper timings if counts match, else spread over the spoken span
            ew = text.split()
            if not ew: continue
            if len(ew) == len(words) and line.get('lang') != 'de' and line['id'] not in fixes:
                times = [(w['s'], w['e']) for w in words]
            else:
                a0, a1 = words[0]['s'], words[-1]['e']; wl = [len(x) + 2 for x in ew]; tot = sum(wl); acc = 0; times = []
                for x in wl: times.append((a0 + (a1 - a0) * acc / tot, a0 + (a1 - a0) * (acc + x) / tot)); acc += x
                # if line partly outside the clip, keep only words inside
            pairs = [(w, t0, t1) for w, (t0, t1) in zip(ew, times) if seg['s0'] - .05 <= t0 <= seg['s1']]
            if not pairs: continue
            spk = E.get('spk', {}).get(str(line['id']), line['speaker'])
            col = ass_color(SPEAKERS.get(spk, SPEAKERS['unknown'])['rgb'])
            # chunk: break on punctuation or MAXW words or 30 chars
            chunks, cur = [], []
            for p in pairs:
                cur.append(p)
                if len(cur) >= MAXW or re.search(r'[.!?]$', p[0]) or (re.search(r'[,;:]$', p[0]) and len(cur) >= 2) or len(' '.join(x[0] for x in cur)) > (22 if SHORT else 34):
                    chunks.append(cur); cur = []
            if cur: chunks.append(cur)
            for ci, ch in enumerate(chunks):
                o0 = omap(ch[0][1], seg);
                nxt = chunks[ci + 1][0][1] if ci + 1 < len(chunks) else ch[-1][2] + .35
                o1 = omap(min(nxt, seg['s1']), seg)
                if o0 is None or o1 is None or o1 - o0 < .08: continue
                o1 = min(o1, seg['o'] + seg['dur'])
                ws = []
                for (w, t0, t1) in ch:
                    wo0, wo1 = omap(t0, seg) or o0, omap(min(t1, seg['s1']), seg) or o1
                    ws.append(censor(w) if censored(wo0, wo1) else w)
                if CAPS: ws = [w.upper() for w in ws]
                srt.append((o0, o1, ' '.join(ws), spk))
                if SHORT:   # word-by-word pop: current word bigger
                    for wi, (w, t0, t1) in enumerate(ch):
                        w0 = max(o0, omap(t0, seg) or o0); w1 = omap(ch[wi + 1][1], seg) if wi + 1 < len(ch) else o1
                        if w1 is None or w1 <= w0: continue
                        txt = ' '.join((f"{{\\c&H003BD4FF&\\fscx115\\fscy115}}{esc(x)}" if j == wi else f"{{\\c{col}\\fscx100\\fscy100}}{esc(x)}") for j, x in enumerate(ws))
                        ev.append(f"Dialogue: 1,{ass_t(w0)},{ass_t(w1)},Cap,,0,0,0,,{txt}")
                else:
                    ev.append(f"Dialogue: 1,{ass_t(o0)},{ass_t(o1)},Cap,,0,0,0,,{{\\c{col}\\fad(40,0)}}{esc(' '.join(ws))}")

# meme texts / labels (source time or "o:" output time)
def when(x):
    if isinstance(x, str) and x.startswith('o:'): return tsec(x[2:])
    return onext(x)
for tx in E.get('text', []):
    o0 = when(tx['at'])
    if o0 is None: warn.append(f"text '{tx['txt']}' at {tx['at']} is outside the edit"); continue
    o1 = o0 + float(tx.get('dur', 1.2)); style = tx.get('style', 'meme')
    x, y = POS.get(tx.get('pos', 'center'), POS['center']) if isinstance(tx.get('pos', 'center'), str) else tx['pos']
    x, y = x * k, y * k
    colr = tx.get('color'); ctag = f"\\c{ass_color(colr)}" if colr else ''
    rot = tx.get('rot', 0 if style != 'meme' else -4)
    if style == 'meme':
        anim = f"\\fscx40\\fscy40\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)"
    elif style == 'shake':
        anim = '\\fscx100\\fscy100' + ''.join(f"\\t({i * 60},{i * 60 + 60},\\frz{(-1) ** i * 4})" for i in range(int((o1 - o0) * 16)))
        style = 'Meme'
    else: anim = '\\fad(80,80)'
    sty = {'meme': 'Meme', 'label': 'Label', 'big': 'Meme', 'Meme': 'Meme'}.get(style, 'Meme')
    size = f"\\fs{int(float(tx['size']) * k)}" if tx.get('size') else ''
    ev.append(f"Dialogue: 3,{ass_t(o0)},{ass_t(o1)},{sty},,0,0,0,,{{\\pos({x:.0f},{y:.0f})\\frz{rot}{ctag}{size}{anim}}}{esc(tx['txt'])}")

# HUD: e.g. {"pos":"tl","items":[{"at":"1:02:00","text":"DEATHS: 3"}, ...]}
hud = E.get('hud')
if hud and hud.get('items'):
    hx, hy = {'tl': (40, 40), 'tr': (W - 40, 40), 'bl': (40, H - 140)}.get(hud.get('pos', 'tl'))
    if SHORT: hy = ROWS[0][1] + ROWS[1][1] + 24   # Shorts: top of the chat row, never over the gameplay or face
    an = 9 if hud.get('pos') == 'tr' else 7
    items = sorted(((when(it['at']) if it.get('at') is not None else 0.0, it['text']) for it in hud['items']), key=lambda x: x[0] or 0)
    for j, (o0, txt) in enumerate(items):
        if o0 is None: continue
        o1 = items[j + 1][0] if j + 1 < len(items) and items[j + 1][0] is not None else TOTAL
        pop = '\\t(0,80,\\fscx125\\fscy125)\\t(80,200,\\fscx100\\fscy100)' if j else ''
        ev.append(f"Dialogue: 2,{ass_t(o0)},{ass_t(o1)},Hud,,0,0,0,,{{\\an{an}\\pos({hx * k:.0f},{hy * k:.0f}){pop}}}{esc(txt)}")

ass = tmp / 'subs.ass'
ass.write_text('[Script Info]\nScriptType: v4.00+\nWrapStyle: 0\nScaledBorderAndShadow: yes\n'
               f'PlayResX: {PW}\nPlayResY: {PH}\n\n[V4+ Styles]\n'
               'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
               + '\n'.join(styles) + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(ev) + '\n')

# ---------- 3. final pass: subs + sfx + bleeps + loudness ----------
inputs = ['-i', str(joined)]; amix = []; fa = []
for j, s in enumerate(E.get('sfx', [])):
    f = SFX / f"{s['name']}.wav"
    if not f.exists(): f = Path(s['name'])
    if not f.exists(): warn.append(f"sfx '{s['name']}' not found (see assets/sfx)"); continue
    o0 = when(s['at'])
    if o0 is None: warn.append(f"sfx {s['name']} at {s['at']} is outside the edit"); continue
    inputs += ['-i', str(f)]; n = len(inputs) // 2 - 1
    fa.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={float(s.get('vol', .8))},adelay={int(o0 * 1000)}:all=1[x{n}]"); amix.append(f'[x{n}]')
base = '[0:a]'
if bleeps:
    cond = '+'.join(f'between(t,{b0:.3f},{b1:.3f})' for b0, b1 in bleeps)
    fa.append(f"[0:a]volume=0:enable='{cond}'[m]")
    fa.append(f"aevalsrc='0.25*sin(2*PI*1000*t)*gt({cond},0)':s=48000:d={TOTAL:.3f},aformat=channel_layouts=stereo[bp]")
    base = '[m]'; amix.append('[bp]')
if amix: fa.append(f"{base}{''.join(amix)}amix=inputs={len(amix) + 1}:normalize=0:duration=first[mx]"); base = '[mx]'
fa.append(f"{base}loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[aout]")
vf = f"[0:v]ass={ass}:fontsdir={FONTS}[vout]"
run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join([vf] + fa), '-map', '[vout]', '-map', '[aout]',
     '-c:v', 'libx264', '-preset', 'ultrafast' if a.preview else 'medium', '-crf', '26' if a.preview else '19', '-pix_fmt', 'yuv420p',
     '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(OUT)])

# srt (English captions, for uploading as subtitles)
if srt and not a.preview:
    def st(s): return f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(s % 1 * 1000):03d}'
    with open(OUT.with_suffix('.srt'), 'w') as f:
        for i, (o0, o1, t, spk) in enumerate(srt, 1):
            nm = SPEAKERS.get(spk, SPEAKERS['unknown'])['name']
            f.write(f'{i}\n{st(o0)} --> {st(o1)}\n{(nm + ": ") if nm and not SHORT else ""}{t}\n\n')
shutil.copy(ass, OUT.with_suffix('.ass'))
shutil.rmtree(tmp)
print(f'\nOK {OUT}  ({ts(TOTAL)}, {len(TL)} clips, {len(srt)} caption chunks, {len(bleeps)} bleeps)')
for w in warn: print('WARNING:', w)
if TOTAL > 60 and SHORT: print('WARNING: Short is longer than 60 s - YouTube allows up to 3 min, but aim for 20-45 s')
