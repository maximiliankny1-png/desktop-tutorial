"""Builds the vertical Short (1080x1920) from layout.json regions as an ffmpeg filter chain.

Rows (top to bottom):  camera 1080x700  |  gameplay 1080x608 (full 16:9, never cropped tighter)  |  chat 1080x612
Missing camera/chat rows are filled with a blurred, zoomed copy of the gameplay so there are never black bars.
Captions for Shorts go ON the gameplay row (y 700-1308); see render.py.
"""
ROWS = (('top', 700), ('game', 608), ('chat', 612))   # heights sum to 1920
SHORT_W, SHORT_H = 1080, 1920
GAME_Y = 700

def _cover(r, w, h):
    """crop region r=[x,y,w,h] to the aspect w:h (centred), then scale to w x h"""
    x, y, rw, rh = r
    if rw / rh > w / h:  # too wide -> trim sides
        nw = int(rh * w / h); x += (rw - nw) // 2; rw = nw
    else:
        nh = int(rw * h / w); y += (rh - nh) // 2; rh = nh
    return f'crop={rw}:{rh}:{x}:{y},scale={w}:{h}:flags=lanczos,setsar=1'

def short_regions(L):
    top = L.get(L.get('short_top') or 'handcam') or L.get('handcam') or L.get('cam')
    return {'top': top, 'game': L['game'], 'chat': L.get('chat')}

def short_filter(L, W, H, zoom=None, rowfx=None):
    """Filter from one input video stream to a 1080x1920 frame. zoom = {'row': 'top'|'game', 'amount': 1.3} (static punch-in).
    rowfx = {'game': 'zoompan=...'} extra filter appended to a row (render.py uses it for animated zooms inside one row)."""
    R = short_regions(L); parts = []; n = 3
    chain = f'split={n + 1}' + ''.join(f'[s{i}]' for i in range(n + 1)) + ';'
    for i, (k, h) in enumerate(ROWS):
        r = R[k]
        if r and zoom and zoom.get('row') == k:
            z = zoom['amount']; x, y, w, hh = r; nw, nh = int(w / z), int(hh / z)
            r = [x + (w - nw) // 2, y + (hh - nh) // 2, nw, nh]
        fx = (',' + rowfx[k]) if rowfx and rowfx.get(k) else ''
        if r:
            parts.append(f'[s{i}]{_cover(r, SHORT_W, h)}{fx}[r{i}]')
        else:   # filler: blurred gameplay
            parts.append(f'[s{i}]{_cover(R["game"], SHORT_W, h)},boxblur=25:2,eq=brightness=-0.15[r{i}]')
    parts.append(f'[s{n}]nullsink')
    return chain + ';'.join(parts) + ';' + ''.join(f'[r{i}]' for i in range(n)) + f'vstack=inputs={n}'
