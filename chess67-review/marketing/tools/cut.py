#!/usr/bin/env python3
"""cut.py: turns raw recordings into a finished 1080x1920 ad. Usage in tools/README.md.

  python cut.py probe <video_folder>            list raw files (size, length, audio)
  python cut.py frame <file> <seconds> [out]    export one frame with a pixel grid, to read crop boxes
  python cut.py new <video_folder>              write a starter edit.json
  python cut.py build <video_folder> [--stills 1,5,9] [--model base.en]
"""
import json, math, os, re, subprocess, sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1920, 30
BG = '#15171c'
FONT = next(f for f in (r'C:\Windows\Fonts\segoeuib.ttf', r'C:\Windows\Fonts\arialbd.ttf',
                        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(f))
SPLIT_FACE_Y = 1260      # face panel starts here in the 'split' layout
CAP_Y = 1440             # caption centre line: above the bottom 20% where the platform buttons sit
POS = {'top': (W // 2, 275), 'center': (W // 2, H // 2), 'bottom': (W // 2, CAP_Y), 'low': (W // 2, 1330)}


def ff(args):
    r = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y'] + args, capture_output=True, text=True)
    if r.returncode:
        sys.exit('ffmpeg failed:\n' + r.stderr[-2500:])


def probe(path):
    err = subprocess.run([FF, '-hide_banner', '-i', path], capture_output=True, text=True).stderr
    d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err)
    v = re.search(r'Video: .*?, (\d{2,5})x(\d{2,5})', err)
    return {'duration': int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]) if d else None,
            'size': (int(v[1]), int(v[2])) if v else None, 'audio': 'Audio:' in err}


# ---------- overlay images ----------

def font(px):
    return ImageFont.truetype(FONT, px)


def text_img(text, px, box=False, stroke=0, colour='white'):
    f = font(px)
    tmp = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    l, t, r, b = tmp.textbbox((0, 0), text, font=f, stroke_width=stroke)
    pad = int(px * 0.45) if box else stroke + 4
    im = Image.new('RGBA', (r - l + 2 * pad, b - t + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if box:
        d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius=im.height // 2, fill=(10, 12, 16, 190))
    d.text((pad - l, pad - t), text, font=f, fill=colour, stroke_width=stroke, stroke_fill='black')
    return im


def wrap(text, px, maxw=W - 140):
    f, words, lines, cur = font(px), text.split(), [], ''
    for w in words:
        test = (cur + ' ' + w).strip()
        if f.getlength(test) > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = test
    return lines + [cur] if cur else lines


def block_img(text, px, box=False, stroke=0):
    rows = [text_img(line, px, box, stroke) for line in wrap(text, px)]
    im = Image.new('RGBA', (max(r.width for r in rows), sum(r.height for r in rows)), (0, 0, 0, 0))
    y = 0
    for r in rows:
        im.alpha_composite(r, ((im.width - r.width) // 2, y))
        y += r.height
    return im


def timer_img(n, total, px=150):
    s = px * 2
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([8, 8, s - 8, s - 8], fill=(10, 12, 16, 200))
    d.arc([14, 14, s - 14, s - 14], -90, -90 + 360 * n / total, fill='#f5c542', width=14)
    t = text_img(str(n), int(px * 0.9))
    im.alpha_composite(t, ((s - t.width) // 2, (s - t.height) // 2))
    return im


def place(im, pos):
    cx, cy = POS[pos] if isinstance(pos, str) and pos in POS else (None, None)
    if pos == 'corner':
        return 50, 160
    if isinstance(pos, list):
        cx, cy = pos
    return int(cx - im.width / 2), int(cy - im.height / 2)


# ---------- captions ----------

def transcribe(audio, model):
    from faster_whisper import WhisperModel
    import numpy as np
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', audio, '-vn', '-ac', '1', '-ar', '16000',
                          '-f', 'f32le', '-'], capture_output=True).stdout
    m = WhisperModel(model, device='cpu', compute_type='int8')
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, vad_filter=True)
    return [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]


def chunk(words, max_words=3, max_chars=18):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        text = ' '.join(x['w'] for x in cur)
        if (not nxt or len(cur) >= max_words or len(text) >= max_chars or w['w'][-1:] in '.,?!:;'
                or nxt['s'] - w['e'] > 0.45):
            out.append({'text': text, 's': cur[0]['s'], 'e': w['e']})
            cur = []
    for i, c in enumerate(out):
        nxt = out[i + 1]['s'] if i + 1 < len(out) else c['e'] + 0.4
        c['e'] = round(min(nxt, c['e'] + 0.6), 2)
        c['text'] = re.sub(r'[,.;:]+$', '', c['text'])
    return out


# ---------- build ----------

def segment(i, c, folder, out):
    src = os.path.join(folder, c['src'])
    info = probe(src)
    t0, sp, hold = c.get('in', 0), c.get('speed', 1.0), c.get('hold', 0)
    t1 = c.get('out', info['duration'])
    dur = round((t1 - t0) / sp + hold, 3)
    lay = c.get('layout', 'board')
    args = ['-ss', str(t0), '-t', str(t1 - t0), '-i', src]
    crop = lambda cr: f'crop={cr[2]}:{cr[3]}:{cr[0]}:{cr[1]},' if cr else ''
    fc = [] if lay == 'full' else [f'color=c={BG}:s={W}x{H}:r={FPS}:d={dur}[bg]']
    main = f"[0:v]{crop(c.get('crop'))}setpts=(PTS-STARTPTS)/{sp},fps={FPS},tpad=stop_mode=clone:stop_duration={hold + 1}"
    audio_src = 0 if info['audio'] else None
    if lay == 'full':
        fc.append(main + f',scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1[v]')
    else:
        fc.append(main + f',scale={W}:-2,setsar=1[m]')
        base = '[bg]'
        if lay == 'split':
            fsrc = os.path.join(folder, c['face']['src'])
            args += ['-ss', str(c['face'].get('in', 0)), '-t', str(dur), '-i', fsrc]
            fh = H - SPLIT_FACE_Y
            fc.append(f"[1:v]{crop(c['face'].get('crop'))}setpts=PTS-STARTPTS,fps={FPS},"
                      f"tpad=stop_mode=clone:stop_duration={dur},"
                      f"scale={W}:{fh}:force_original_aspect_ratio=increase,crop={W}:{fh},setsar=1[f]")
            fc.append(f'[bg][f]overlay=0:{SPLIT_FACE_Y}[bf]')
            base = '[bf]'
            if c.get('audio') == 'face' or audio_src is None:
                audio_src = 1 if probe(fsrc)['audio'] else audio_src
        y = c.get('y', 180 if lay == 'split' else 340)
        fc.append(f'{base}[m]overlay=0:{y}:eof_action=repeat[v]')
    if c.get('audio') == 'none':
        audio_src = None
    if audio_src is None:
        fc.append(f'anullsrc=r=48000:cl=stereo,atrim=0:{dur}[a]')
    else:
        tempo = f',atempo={sp}' if sp != 1 else ''
        fc.append(f'[{audio_src}:a]asetpts=PTS-STARTPTS{tempo},aresample=48000,'
                  f'aformat=channel_layouts=stereo,apad,atrim=0:{dur}[a]')
    ff(args + ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-t', str(dur), '-r', str(FPS),
               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p',
               '-c:a', 'aac', '-b:a', '192k', out])
    return dur


def build(folder, stills=None, model='base.en'):
    folder = os.path.abspath(folder)
    spec = json.load(open(os.path.join(folder, 'edit.json'), encoding='utf-8-sig'))
    bdir = os.path.join(folder, 'build')
    os.makedirs(bdir, exist_ok=True)

    # 1. clips -> body
    segs, body_dur = [], 0
    for i, c in enumerate(spec['clips']):
        p = os.path.join(bdir, f'seg{i:02d}.mp4')
        body_dur += segment(i, c, folder, p)
        segs.append(p)
        print(f'clip {i + 1}/{len(spec["clips"])} done')
    lst = os.path.join(bdir, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{p.replace(os.sep, '/')}'\n" for p in segs))
    body = os.path.join(bdir, 'body.mp4')
    ff(['-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', body])

    voice = os.path.join(folder, spec['voice']) if spec.get('voice') else None
    voff = spec.get('voice_offset', 0)
    total = body_dur
    if voice:
        total = max(total, voff + probe(voice)['duration'] + 0.4)
    total = round(total + spec.get('tail', 0), 3)

    # 2. captions (cached in captions.json, edit that file to fix words)
    overlays = []
    if spec.get('captions', True):
        cj = os.path.join(folder, 'captions.json')
        if not os.path.exists(cj):
            src = voice or body
            print('transcribing', os.path.basename(src))
            words = transcribe(src, model)
            if voice:
                for w in words:
                    w['s'] += voff
                    w['e'] += voff
            json.dump(chunk(words, spec.get('caption_words', 3)), open(cj, 'w', encoding='utf-8'), indent=1,
                      ensure_ascii=False)
        caps = json.load(open(cj, encoding='utf-8-sig'))
        for k, v in spec.get('replace', {}).items():
            for c in caps:
                c['text'] = re.sub(rf'\b{re.escape(k)}\b', v, c['text'], flags=re.I)
        for c in caps:
            overlays.append((block_img(c['text'], 66, stroke=7), spec.get('caption_pos', 'bottom'), c['s'], c['e']))

    # 3. cards, texts, timer, end line
    for c in spec.get('cards', []):
        overlays.append((block_img(c['text'], c.get('size', 44), box=True), c.get('pos', 'corner'),
                         c.get('from', 0), c.get('to') or total))
    for t in spec.get('texts', []):
        im = block_img(t['text'], t.get('size', 72), box=t.get('box', False), stroke=0 if t.get('box') else 7)
        overlays.append((im, t.get('pos', 'top'), t['from'], t['to']))
    if spec.get('timer'):
        tm = spec['timer']
        n = tm.get('seconds', 3)
        for k in range(n):
            overlays.append((timer_img(n - k, n), tm.get('pos', 'center'), tm['at'] + k, tm['at'] + k + 1))
    if spec.get('end'):
        overlays.append((block_img(spec['end'], 40, box=True), 'low', total - spec.get('end_secs', 2.0), total))

    # 4. final pass
    args, fc = ['-i', body], [f'[0:v]tpad=stop_mode=clone:stop_duration={max(0, total - body_dur) + 0.1}[v0]']
    ai = None
    if voice:
        args += ['-i', voice]
        ai = 1
    first = len(args) // 2
    cur = 'v0'
    for k, (im, pos, a, b) in enumerate(overlays):
        p = os.path.join(bdir, f'ov{k:03d}.png')
        im.save(p)
        x, y = place(im, pos)
        args += ['-i', p]
        fc.append(f"[{cur}][{first + k}:v]overlay={x}:{y}:enable='between(t,{a:.2f},{b:.2f})'[o{k}]")
        cur = f'o{k}'
    cv = spec.get('clip_volume', 0.25 if voice else 1.0)
    fc.append(f'[0:a]volume={cv},apad[ca]')
    if voice:
        fc.append(f'[{ai}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(voff * 1000)}:all=1,apad[va]')
        fc.append('[ca][va]amix=inputs=2:normalize=0:duration=longest[mx]')
        mix = 'mx'
    else:
        mix = 'ca'
    fc.append(f'[{mix}]atrim=0:{total},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    out = os.path.join(folder, spec.get('out', 'final.mp4'))
    script = os.path.join(bdir, 'filter.txt')
    open(script, 'w', encoding='utf-8').write(';\n'.join(fc))
    ff(args + ['-/filter_complex', script, '-map', f'[{cur}]', '-map', '[a]', '-t', str(total),
               '-r', str(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
               '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', out])
    print(f'wrote {out} ({total:.1f} s, {len(overlays)} overlays)')

    if stills:
        qa = os.path.join(folder, 'qa')
        os.makedirs(qa, exist_ok=True)
        for t in stills:
            ff(['-ss', str(t), '-i', out, '-frames:v', '1', os.path.join(qa, f'still_{t:05.1f}.png')])
        print('stills in', qa)


def frame(path, t, out=None):
    out = out or os.path.splitext(path)[0] + f'_frame{t}.png'
    ff(['-ss', str(t), '-i', path, '-frames:v', '1', out])
    im = Image.open(out).convert('RGBA')
    d, step = ImageDraw.Draw(im), 100
    f = font(max(14, im.width // 90))
    for x in range(0, im.width, step):
        d.line([(x, 0), (x, im.height)], fill=(255, 0, 255, 140), width=1)
        d.text((x + 3, 3), str(x), font=f, fill='magenta')
    for y in range(0, im.height, step):
        d.line([(0, y), (im.width, y)], fill=(255, 0, 255, 140), width=1)
        d.text((3, y + 3), str(y), font=f, fill='magenta')
    im.convert('RGB').save(out)
    print(out, im.size)


STARTER = {
    "voice": "raw/voice.wav",
    "voice_offset": 0,
    "clip_volume": 0.25,
    "clips": [
        {"src": "raw/screen.mp4", "in": 0, "out": 6, "layout": "board", "crop": [0, 0, 1080, 1080]},
        {"src": "raw/screen.mp4", "in": 10, "out": 18, "layout": "split", "crop": [0, 0, 1080, 1080],
         "face": {"src": "raw/face.mp4", "in": 0}},
        {"src": "raw/desk.mp4", "in": 0, "out": 5, "layout": "full"}
    ],
    "cards": [],
    "texts": [],
    "replace": {},
    "end": "Link in bio"
}

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == 'probe':
        for root, _, files in os.walk(os.path.join(a[1], 'raw')):
            for f in sorted(files):
                print(f, probe(os.path.join(root, f)))
    elif a[0] == 'frame':
        frame(a[1], float(a[2]), a[3] if len(a) > 3 else None)
    elif a[0] == 'new':
        p = os.path.join(a[1], 'edit.json')
        if os.path.exists(p):
            sys.exit('edit.json already exists')
        json.dump(STARTER, open(p, 'w', encoding='utf-8'), indent=2)
        print('wrote', p)
    elif a[0] == 'build':
        st = model = None
        if '--stills' in a:
            st = [float(x) for x in a[a.index('--stills') + 1].split(',')]
        if '--model' in a:
            model = a[a.index('--model') + 1]
        build(a[1], st, model or 'base.en')
    else:
        sys.exit(__doc__)
