"""Shared helpers for the Z1LLxGMD editing scripts. Stdlib + numpy only."""
import json, os, re, subprocess, sys, shutil
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent          # .claude/skills/z1ll-edit
ASSETS = SKILL / 'assets'
FONTS = ASSETS / 'fonts'
SFX = ASSETS / 'sfx'
WORK = Path(os.environ.get('Z1LL_WORK', str(Path.home() / 'z1ll-work')))

# Speaker colours (ASS uses &HBBGGRR&). Z1LL cyan, Swayy purple, unknown white.
SPEAKERS = {
    'z1ll':    {'name': 'Z1LL',  'rgb': '3FE0FF'},
    'swayy':   {'name': 'SWAYY', 'rgb': 'B57BFF'},
    'unknown': {'name': '',      'rgb': 'FFFFFF'},
}

def ass_color(rgb):
    rgb = rgb.lstrip('#'); return '&H00%s%s%s&' % (rgb[4:6], rgb[2:4], rgb[0:2])

def vod_dir(vid, make=False):
    d = WORK / vid
    if make: d.mkdir(parents=True, exist_ok=True)
    elif not d.exists(): sys.exit(f'error: no work folder {d}. Run ingest.py first.')
    return d

def run(cmd, quiet=True, check=True):
    """Run a command (list). Prints it on failure with the last lines of stderr."""
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if check and p.returncode != 0:
        tail = '\n'.join(p.stderr.strip().splitlines()[-12:])
        sys.exit(f'error: command failed ({p.returncode}): {" ".join(map(str, cmd))[:400]}\n{tail}')
    return p

def ffprobe(path):
    p = run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', str(path)])
    return json.loads(p.stdout)

def tsec(x):
    """'1:02:03.5' / '62:03' / '3723.5' / 3723.5 -> seconds (float)."""
    if isinstance(x, (int, float)): return float(x)
    x = str(x).strip(); parts = x.split(':')
    s = 0.0
    for p in parts: s = s * 60 + float(p)
    return s

def ts(sec, ms=False):
    sec = max(0.0, float(sec)); h = int(sec // 3600); m = int(sec % 3600 // 60); s = sec % 60
    return f'{h}:{m:02d}:{s:06.3f}' if ms else f'{h}:{m:02d}:{int(s):02d}'

def load(path, default=None):
    path = Path(path)
    if not path.exists():
        if default is not None: return default
        sys.exit(f'error: missing {path}')
    return json.loads(path.read_text())

def save(path, obj):
    Path(path).write_text(json.dumps(obj, indent=1, ensure_ascii=False))

def need(tool):
    if not shutil.which(tool): sys.exit(f'error: {tool} is not installed. Run scripts/setup.sh')
