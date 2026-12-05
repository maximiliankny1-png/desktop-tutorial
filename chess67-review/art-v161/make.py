# Generates the v1.6.1 cartoon faces (Sev x4, Coach Ellis x4) and the logo as SVG.
# python make.py  -> writes *.svg next to this file + preview.html
import os
D = os.path.dirname(os.path.abspath(__file__))
INK = '#18181c'; Y = '#ffd23f'
S = f'stroke="{INK}" stroke-linejoin="round" stroke-linecap="round"'
SN = 'stroke-linejoin="round" stroke-linecap="round"'

def svg(body, vb=200):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb} {vb}">{body}</svg>\n'

def eyes(cx=(82, 118), cy=90, rx=9, ry=10, px=0, py=0, pr=5):
    o = ''
    for x in cx:
        o += f'<ellipse cx="{x}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fff" {S} stroke-width="4"/>'
        o += f'<circle cx="{x+px}" cy="{cy+py}" r="{pr}" fill="{INK}"/><circle cx="{x+px+1.8}" cy="{cy+py-2}" r="1.7" fill="#fff"/>'
    return o

def lids(cx=(82, 118), cy=90, top=88, skin='#f4c7a1'):
    # half-closed upper lids, clipped to each eye
    o = ''
    for i, x in enumerate(cx):
        o += (f'<clipPath id="e{i}"><ellipse cx="{x}" cy="{cy}" rx="9" ry="10"/></clipPath>'
              f'<rect x="{x-10}" y="{cy-11}" width="20" height="{top-cy+11}" fill="{skin}" clip-path="url(#e{i})"/>'
              f'<path d="M{x-9} {top} L{x+9} {top}" {S} stroke-width="4"/>'
              f'<ellipse cx="{x}" cy="{cy}" rx="9" ry="10" fill="none" {S} stroke-width="4"/>')
    return o

def brow(x1, y1, x2, y2, col=INK, w=5):
    return f'<path d="M{x1} {y1} Q{(x1+x2)/2} {min(y1,y2)-3} {x2} {y2}" fill="none" {SN} stroke="{col}" stroke-width="{w}"/>'

# ------------------------------------------------------------------ Sev
SKIN = '#f4c7a1'; HOOD = '#8e939d'; HOOD2 = '#6f747e'; HAIR = '#3a2a22'
def sev(mood):
    o = ''
    o += f'<path d="M22 200 C26 162 54 148 100 148 C146 148 174 162 178 200 Z" fill="{HOOD}" {S} stroke-width="5"/>'
    o += f'<clipPath id="sb"><path d="M22 200 C26 162 54 148 100 148 C146 148 174 162 178 200 Z"/></clipPath><g clip-path="url(#sb)"><path d="M128 150 C150 158 170 176 176 204 L132 204 C136 186 134 168 128 150 Z" fill="{HOOD2}" opacity=".55"/>'
    o += f'<path d="M50 200 C52 186 56 176 62 168 M150 200 C148 186 144 176 138 168" fill="none" {S} stroke-width="3" opacity=".5"/></g>'
    o += f'<path d="M58 154 C64 134 82 129 100 129 C118 129 136 134 142 154 Z" fill="{HOOD2}"/>'
    o += f'<ellipse cx="100" cy="152" rx="24" ry="10" fill="{HOOD2}"/>'
    o += f'<path d="M87 112 L87 150 Q100 158 113 150 L113 112 Z" fill="{SKIN}" {S} stroke-width="4.5"/>'
    o += f'<path d="M89 120 Q100 130 111 120 L111 114 L89 114 Z" fill="#d9a27c"/>'
    o += f'<path d="M60 152 C66 136 80 132 88 134 M140 152 C134 136 120 132 112 134" fill="none" {S} stroke-width="5"/>'
    for x, dx in ((90, -2), (110, 2)):
        o += f'<path d="M{x} 160 L{x+dx} 184" {S} stroke-width="3.5"/><rect x="{x+dx-3.5}" y="182" width="7" height="11" rx="3.5" fill="{Y}" {S} stroke-width="3"/>'
    for x, d in ((55, 1), (145, -1)):
        o += f'<circle cx="{x}" cy="92" r="11" fill="{SKIN}" {S} stroke-width="4.5"/>'
        o += f'<path d="M{x+4*d} 86 Q{x-3*d} 92 {x+4*d} 98" fill="none" {S} stroke-width="3"/>'
    o += f'<ellipse cx="100" cy="84" rx="46" ry="48" fill="{SKIN}" {S} stroke-width="5"/>'
    # hair: messy short crop, fringe swept across to the right
    o += (f'<path d="M55 96 C49 72 51 50 64 40 Q60 29 74 31 Q78 19 90 25 Q100 13 110 23 Q124 16 127 28 Q143 27 140 40 '
          f'C150 50 152 70 146 94 L141 94 C140 80 137 70 131 63 Q134 73 127 74 Q122 63 117 70 Q110 59 103 68 '
          f'Q96 57 89 64 Q84 55 79 58 C70 64 64 74 62 96 Z" fill="{HAIR}" {S} stroke-width="5"/>')
    o += '<path d="M72 40 Q94 30 120 34 M84 50 Q104 42 126 46" fill="none" stroke="#5c4436" stroke-width="4" stroke-linecap="round"/>'
    o += f'<path d="M96 48 Q110 54 118 62 M78 50 Q88 54 92 60" fill="none" {S} stroke-width="2.5"/>'
    o += f'<path d="M100 96 C97 102 98 107 104 107" fill="none" {S} stroke-width="4"/>'
    o += '<ellipse cx="70" cy="108" rx="8" ry="5" fill="#f08f7f" opacity=".45"/><ellipse cx="130" cy="108" rx="8" ry="5" fill="#f08f7f" opacity=".45"/>'
    if mood == 'calm':
        o += eyes() + brow(71, 76, 91, 74) + brow(109, 74, 129, 76)
        o += f'<path d="M87 115 Q100 125 113 115" fill="none" {S} stroke-width="4.5"/>'
    elif mood == 'thinking':
        o += eyes(px=3, py=-4) + brow(71, 72, 91, 70) + brow(109, 75, 129, 76)
        o += f'<path d="M92 118 Q101 116 109 118" fill="none" {S} stroke-width="4.5"/>'
        # arm up, finger on chin
        o += f'<path d="M118 200 L124 160 C126 148 146 148 148 160 L152 200 Z" fill="{HOOD}" {S} stroke-width="5"/>'
        o += f'<rect x="104" y="124" width="12" height="26" rx="6" transform="rotate(-18 110 137)" fill="{SKIN}" {S} stroke-width="4.5"/>'
        o += f'<ellipse cx="128" cy="148" rx="17" ry="14" fill="{SKIN}" {S} stroke-width="4.5"/>'
        o += f'<path d="M116 146 Q124 150 132 146 M117 154 Q125 158 133 154" fill="none" {S} stroke-width="3"/>'
    elif mood == 'smug':
        o += eyes(py=2) + lids(top=89) + brow(71, 77, 91, 77) + brow(109, 70, 129, 68)
        o += f'<path d="M89 117 Q103 121 115 110" fill="none" {S} stroke-width="4.5"/>'
    elif mood == 'worried':
        o += eyes(pr=4) + brow(71, 77, 91, 70) + brow(109, 70, 129, 77)
        o += f'<path d="M87 119 Q93 113 100 119 Q107 125 113 119" fill="none" {S} stroke-width="4.5"/>'
        o += f'<path d="M150 56 C144 66 144 72 150 72 C156 72 156 66 150 56 Z" fill="#8fd0ff" {S} stroke-width="3"/>'
    return svg(o)

# ------------------------------------------------------------------ Coach Ellis
ESKIN = '#efbf98'; CARD = '#8b3442'; SHIRT = '#cfe3f5'; GREY = '#cfcfd6'; GREY2 = '#a9a9b2'
def ellis(mood):
    o = ''
    o += f'<path d="M22 200 C26 162 54 148 100 148 C146 148 174 162 178 200 Z" fill="{CARD}" {S} stroke-width="5"/>'
    o += f'<clipPath id="eb"><path d="M22 200 C26 162 54 148 100 148 C146 148 174 162 178 200 Z"/></clipPath><g clip-path="url(#eb)"><path d="M128 150 C150 158 170 176 176 204 L132 204 C136 186 134 168 128 150 Z" fill="#6c2532" opacity=".7"/>'
    o += f'<path d="M64 168 q-4 6 0 12 q4 6 0 12 q-4 6 0 12 M136 168 q-4 6 0 12 q4 6 0 12 q-4 6 0 12" fill="none" stroke="#5e1f2b" stroke-width="3" stroke-linecap="round"/></g>'
    o += f'<path d="M88 112 L88 150 L112 150 L112 112 Z" fill="{ESKIN}" {S} stroke-width="4.5"/>'
    o += f'<path d="M90 118 Q100 128 110 118 L110 114 L90 114 Z" fill="#d49b78"/>'
    o += f'<path d="M78 147 L100 182 L122 147 Z" fill="{SHIRT}" {S} stroke-width="4.5"/>'
    o += f'<path d="M100 160 L100 182" {S} stroke-width="2.5" opacity=".4"/>'
    o += f'<path d="M78 147 L100 186 M122 147 L100 186" fill="none" {S} stroke-width="4.5"/>'
    o += f'<path d="M84 146 L100 160 L92 166 Z M116 146 L100 160 L108 166 Z" fill="#fff" {S} stroke-width="3.5"/>'
    o += f'<circle cx="96" cy="192" r="4" fill="#e8c27a" {S} stroke-width="2.5"/>'
    o += f'<path d="M92 200 Q96 188 100 186" fill="none" {S} stroke-width="3"/>'
    o += f'<path d="M137 170 L149 170 L147 161 L139 161 Z" fill="{Y}" {S} stroke-width="3"/>'
    o += f'<path d="M132 170 L152 170" {S} stroke-width="3.5"/>'
    for x, d in ((57, 1), (143, -1)):
        o += f'<circle cx="{x}" cy="96" r="10" fill="{ESKIN}" {S} stroke-width="4.5"/>'
        o += f'<path d="M{x+4*d} 91 Q{x-2*d} 96 {x+4*d} 101" fill="none" {S} stroke-width="3"/>'
    o += f'<ellipse cx="100" cy="86" rx="44" ry="47" fill="{ESKIN}" {S} stroke-width="5"/>'
    o += f'<path d="M57 98 C48 72 56 54 72 50 C66 64 66 80 70 98 Z M143 98 C152 72 144 54 128 50 C134 64 134 80 130 98 Z" fill="{GREY}" {S} stroke-width="4.5"/>'
    o += f'<path d="M86 43 Q100 36 114 43" fill="none" {SN} stroke="{GREY2}" stroke-width="4"/>'
    o += f'<path d="M84 58 Q100 53 116 58 M88 66 Q100 62 112 66" fill="none" stroke="#d09872" stroke-width="3" stroke-linecap="round"/>'
    o += f'<path d="M74 118 Q78 124 84 126 M126 118 Q122 124 116 126" fill="none" stroke="#d09872" stroke-width="3" stroke-linecap="round"/>'
    o += f'<path d="M64 62 q4 -4 8 -2 M136 62 q-4 -4 -8 -2" fill="none" stroke="{GREY2}" stroke-width="3" stroke-linecap="round"/>'
    o += '<ellipse cx="72" cy="112" rx="7" ry="4.5" fill="#e98374" opacity=".45"/><ellipse cx="128" cy="112" rx="7" ry="4.5" fill="#e98374" opacity=".45"/>'
    o += f'<path d="M100 94 C95 104 97 111 106 110" fill="none" {S} stroke-width="4"/>'
    if mood == 'pleased':
        o += f'<path d="M76 92 Q82 85 88 92 M112 92 Q118 85 124 92" fill="none" {S} stroke-width="4"/>'
        o += brow(70, 72, 92, 70, GREY2, 7) + brow(108, 70, 130, 72, GREY2, 7)
        o += f'<path d="M88 124 Q100 136 112 124 Z" fill="#7b2a33" {S} stroke-width="4"/>'
    elif mood == 'neutral':
        o += f'<circle cx="82" cy="90" r="4.5" fill="{INK}"/><circle cx="118" cy="90" r="4.5" fill="{INK}"/>'
        o += brow(70, 75, 92, 74, GREY2, 7) + brow(108, 74, 130, 75, GREY2, 7)
        o += f'<path d="M93 127 L107 127" {S} stroke-width="4"/>'
    elif mood == 'concerned':
        o += f'<circle cx="82" cy="91" r="4.5" fill="{INK}"/><circle cx="118" cy="91" r="4.5" fill="{INK}"/>'
        o += brow(70, 70, 92, 68, GREY2, 7) + f'<path d="M108 74 L130 79" {SN} stroke="{GREY2}" stroke-width="7"/>'
        o += f'<path d="M90 130 Q100 123 110 130" fill="none" {S} stroke-width="4"/>'
    elif mood == 'facepalm':
        o += f'<path d="M76 93 Q82 89 88 93 M112 93 Q118 89 124 93" fill="none" {S} stroke-width="4"/>'
        o += brow(70, 72, 92, 76, GREY2, 7) + brow(108, 76, 130, 72, GREY2, 7)
    if mood != 'facepalm':
        o += f'<path d="M85 121 C91 115 98 116 100 118 C102 116 109 115 115 121 C108 125 92 125 85 121 Z" fill="{GREY}" {S} stroke-width="3.5"/>'
    # glasses
    o += (f'<circle cx="82" cy="90" r="15" fill="#fff" fill-opacity=".18" {S} stroke-width="4.5"/>'
          f'<circle cx="118" cy="90" r="15" fill="#fff" fill-opacity=".18" {S} stroke-width="4.5"/>'
          f'<path d="M97 89 Q100 85 103 89 M67 88 L58 86 M133 88 L142 86" fill="none" {S} stroke-width="4"/>'
          f'<path d="M73 82 L78 78 M109 82 L114 78" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    if mood == 'facepalm':
        o += f'<path d="M85 121 C91 115 98 116 100 118 C102 116 109 115 115 121 C108 125 92 125 85 121 Z" fill="{GREY}" {S} stroke-width="3.5"/>'
        o += f'<path d="M90 131 Q95 127 100 131 Q105 135 110 131" fill="none" {S} stroke-width="4"/>'
        # classic facepalm: forearm straight up, palm over the eyes, fingers up on the forehead
        # arm from his shoulder, bent at the elbow, forearm up to the hand
        ARM = 'M40 166 L57 186 L81 123'
        o += '<clipPath id="ac"><path d="M22 200 C25 170 36 157 52 151 L52 0 L200 0 L200 200 Z"/></clipPath><g clip-path="url(#ac)">'
        o += f'<path d="{ARM}" fill="none" stroke="{INK}" stroke-width="33" stroke-linejoin="round" stroke-linecap="round"/>'
        o += f'<path d="{ARM}" fill="none" stroke="{CARD}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/></g>'
        o += f'<clipPath id="sh"><circle cx="40" cy="166" r="22"/></clipPath><path d="M22 200 C26 162 54 148 100 148 C146 148 174 162 178 200 Z" fill="none" {S} stroke-width="5" clip-path="url(#sh)"/>'
        o += f'<path d="M51 181 Q56 176 62 180" fill="none" stroke="#5e1f2b" stroke-width="3" stroke-linecap="round"/>'
        o += ('<g transform="translate(92 93) rotate(20)">'
              f'<rect x="-15" y="24" width="30" height="10" rx="3" fill="{SHIRT}" {S} stroke-width="4"/>'
              f'<rect x="-5.5" y="-20" width="11" height="26" rx="5.5" transform="translate(-12 14) rotate(-32)" fill="{ESKIN}" {S} stroke-width="4.5"/>'
              f'<path d="M-16 26 L-16 -18 Q-16 -27 -10.7 -27 Q-5.4 -27 -5.4 -21 Q-5.4 -30 0 -30 Q5.4 -30 5.4 -21 Q5.4 -27 10.7 -27 Q16 -27 16 -18 L16 26 Z" fill="{ESKIN}" {S} stroke-width="4.5"/>'
              f'<path d="M-5.4 -21 L-5.4 -12 M5.4 -21 L5.4 -12" fill="none" {S} stroke-width="3"/>'
              '<path d="M-8 6 Q0 10 8 6" fill="none" stroke="#d09872" stroke-width="3" stroke-linecap="round"/>'
              '</g>')
    return svg(o)

# ------------------------------------------------------------------ logo
KN = ('M30 86 C31 70 39 63 46 57 C40 59 32 61 26 58 C19 55 18 47 23 42 '
      'L39 26 L43 12 L53 22 C68 25 78 39 77 57 C77 68 73 77 71 86 Z')
def knight(fill, stroke, eye):
    return (f'<path d="{KN}" fill="{fill}" stroke="{stroke}" stroke-width="5" stroke-linejoin="round"/>'
            f'<rect x="24" y="82" width="54" height="10" rx="5" fill="{fill}" stroke="{stroke}" stroke-width="5"/>'
            f'<circle cx="43" cy="36" r="3.6" fill="{eye}"/>'
            f'<path d="M55 36 C64 42 68 52 67 64" fill="none" stroke="{eye}" stroke-width="4" stroke-linecap="round"/>')
SWIPE = f'<path d="M10 58 L86 46 Q92 45 91 52 L88 70 Q87 75 81 76 L8 84 Q2 85 3 79 L5 64 Q6 59 10 58 Z" fill="{Y}"/>'
T67 = lambda c: f'<text x="95" y="96" text-anchor="end" font-family="Figtree" font-weight="800" font-size="30" letter-spacing="-1" fill="{c}" stroke="{"#ffffff" if c==INK else INK}" stroke-width="0" >67</text>'
def logo(mode):
    if mode == 'mark':  # transparent, for the top bar
        return svg(SWIPE + knight('#ffffff', INK, INK), 100)
    if mode == 'mark-dark':
        return svg(SWIPE + knight(INK, '#f3f3f5', '#f3f3f5'), 100)
    # app icon: yellow square, ink knight, white 67 chip
    return svg(f'<rect width="100" height="100" fill="{Y}"/>'
               f'<g transform="translate(4 12) scale(.74)">{knight("#ffffff", INK, INK)}</g>'
               f'<text x="94" y="91" text-anchor="end" font-family="Figtree" font-weight="800" font-size="30" letter-spacing="-1.5" fill="{INK}">67</text>', 100)

files = {}
for m in ('calm', 'thinking', 'smug', 'worried'): files[f'sev_{m}.svg'] = sev(m)
for m in ('pleased', 'neutral', 'concerned', 'facepalm'): files[f'ellis_{m}.svg'] = ellis(m)
for m in ('mark', 'mark-dark', 'icon'): files[f'logo_{m}.svg'] = logo(m)
for n, c in files.items():
    open(os.path.join(D, n), 'w').write(c)

FONT = '<style>@font-face{font-family:Figtree;font-weight:800;src:url(../../chess67/public/fonts/figtree-latin-800.woff2)}body{margin:0;font:600 14px Figtree,sans-serif;background:#fff}.r{display:flex;gap:18px;padding:18px 24px;align-items:center}.c{text-align:center}.c div{width:170px;height:170px;border-radius:50%;background:#f4f4f6;overflow:hidden}.d{background:#141418;color:#f3f3f5}.d .c div{background:#1d1d23}.s img{border-radius:22%}</style>'
row = lambda pre, ms: '<div class="r">' + ''.join(f'<div class="c"><div>{files[f"{pre}_{m}.svg"]}</div>{m}</div>' for m in ms) + '</div>'
html = ('<!doctype html><meta charset="utf-8">' + FONT + row('sev', ('calm', 'thinking', 'smug', 'worried')) + row('ellis', ('pleased', 'neutral', 'concerned', 'facepalm'))
        + '<div class="r">' + ''.join(f'<div style="width:{w}px">{files["logo_icon.svg"].replace("<svg", "<svg style=border-radius:22%")}</div>' for w in (170, 64, 32, 16))
        + f'<div style="width:120px">{files["logo_mark.svg"]}</div><div class="d" style="width:120px;padding:8px">{files["logo_mark-dark.svg"]}</div>'
        + f'<div style="display:flex;align-items:center;gap:8px;font:800 22px Figtree"><div style="width:40px">{files["logo_mark.svg"]}</div>Chess 67</div></div>'
        + '<div class="r d">' + ''.join(f'<div class="c"><div style="width:72px;height:72px">{files[f"sev_{m}.svg"]}</div></div>' for m in ('calm', 'thinking', 'smug', 'worried'))
        + ''.join(f'<div class="c"><div style="width:72px;height:72px">{files[f"ellis_{m}.svg"]}</div></div>' for m in ('pleased', 'neutral', 'concerned', 'facepalm')) + '</div>')
open(os.path.join(D, 'preview.html'), 'w').write(html)
print('ok', len(files))
