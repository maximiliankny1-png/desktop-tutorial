#!/usr/bin/env python3
"""/cartoon-breakdown: spec.json -> a 2D cartoon object that pops apart layer by layer, every part labelled (1080x1920, ~5 s).

    python3 build.py <spec.json>                 # <spec>.mp4 + <spec>.sheet.jpg
    python3 build.py <spec.json> --snap 1.0,3.8  # quick PNG stills in <spec>.snaps/

Needs Node with Playwright (Chromium) and ffmpeg. The sound effects are synthesised here (standard library only).
"""
import json
import math
import random
import re
import struct
import subprocess
import sys
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
SR = 44100

PHONE = [
    {"name": "Cover glass", "note": "toughened · 0.6 mm", "kind": "glass"},
    {"name": "OLED display", "note": "6.3 in · 120 Hz", "kind": "screen"},
    {"name": "Titanium frame", "note": "grade 5 · 7.8 mm", "kind": "frame"},
    {"name": "Logic board", "note": "3 nm chip · 8 GB", "kind": "board"},
    {"name": "Battery", "note": "3,582 mAh", "kind": "battery"},
    {"name": "Back glass", "note": "matte · magnet ring", "kind": "back"},
]
DEFAULTS = {
    "title": "phone", "subtitle": "what's inside", "shape": "phone", "parts": PHONE,
    "time": "9:41", "date": "Saturday 1 November", "accent": "#ff6b5a",
    "bg": ["#7cc8f2", "#c4e9ff"], "screen": ["#3b2f9e", "#8a4fd8", "#ff9a6b"],
    "presenter": True, "presenterX": 830, "shirt": "blue", "hat": "none", "faces": True, "sound": True,
}
KINDS = {"glass", "screen", "frame", "board", "battery", "back", "plain"}
HEXC = re.compile(r"#[0-9a-fA-F]{6}")


def load(path):
    spec = json.loads(Path(path).read_text())
    if "labels" in spec and "parts" not in spec:          # /breakdown-style spec: six labels onto the phone layers
        spec["parts"] = [dict(p, name=lb[0], note=(lb[1] if len(lb) > 1 else "")) for p, lb in zip(PHONE, spec.pop("labels"))]
    for k, v in DEFAULTS.items():
        spec.setdefault(k, v)
    unknown = sorted(set(spec) - set(DEFAULTS) - {"out", "hold"})
    if unknown:
        print("note: ignoring unknown spec fields:", ", ".join(unknown))
    parts = spec["parts"]
    if not isinstance(parts, list) or not 2 <= len(parts) <= 7:
        sys.exit('spec: "parts" needs 2 to 7 layers, top layer first')
    for p in parts:
        if p.get("kind", "plain") not in KINDS:
            sys.exit(f'spec: unknown kind "{p.get("kind")}" (use {", ".join(sorted(KINDS))})')
        if p.get("color") and not HEXC.fullmatch(p["color"]):
            sys.exit(f'spec: color "{p["color"]}" must be a hex colour like "#ff8b7a"')
        if len(p.get("name", "")) > 18 or len(p.get("note", "")) > 24:
            print(f'note: "{p.get("name")}" is long for a label card (names ~16, notes ~22 characters); it will shrink to fit')
    if not HEXC.fullmatch(spec["accent"]):
        sys.exit('spec: "accent" must be a hex colour like "#ff6b5a"')
    return spec


# ---------------------------------------------------------------- sound (cartoon SFX, synthesised)
def env(i, n, a=0.004, k=8.0):
    t = i / SR
    return min(1.0, t / a) * math.exp(-k * t)


def sfx(kind, p=1.0, rnd=random.Random(3)):
    out = []
    if kind == "pop":          # a round "bloop": a sine falling in pitch
        n = int(0.16 * SR); ph = 0.0
        for i in range(n):
            t = i / SR; f = (780 * p) * math.exp(-t * 14) + 230 * p
            ph += 2 * math.pi * f / SR; out.append(0.8 * math.sin(ph) * env(i, n, 0.002, 26))
    elif kind == "blip":       # soft UI tick for a label card
        n = int(0.11 * SR)
        for i in range(n):
            t = i / SR; f = 1250 * p
            out.append(0.45 * (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(4 * math.pi * f * t)) * env(i, n, 0.002, 38))
    elif kind == "boing":      # a spring
        n = int(0.6 * SR); ph = 0.0
        for i in range(n):
            t = i / SR; f = 170 + 120 * t + 55 * math.sin(2 * math.pi * 11 * t) * math.exp(-4 * t)
            ph += 2 * math.pi * f / SR; out.append(0.75 * math.sin(ph) * env(i, n, 0.003, 5.5))
    elif kind == "squeak":     # a little rubbery squash before the burst
        n = int(0.22 * SR); ph = 0.0
        for i in range(n):
            t = i / SR; f = 520 - 900 * t
            ph += 2 * math.pi * f / SR; out.append(0.35 * math.sin(ph) * math.sin(math.pi * t / 0.22))
    elif kind == "whoosh":     # filtered noise swell
        n = int(0.42 * SR); y = 0.0
        for i in range(n):
            t = i / SR; c = 0.02 + 0.25 * math.sin(math.pi * t / 0.42)
            y += c * (rnd.uniform(-1, 1) - y); out.append(1.6 * y * math.sin(math.pi * t / 0.42) ** 2)
    elif kind == "chime":      # sparkle at the end
        n = int(1.0 * SR)
        for i in range(n):
            t = i / SR; s = 0.0
            for j, f in enumerate((1568, 2093, 2637, 3136)):
                tt = t - j * 0.06
                if tt > 0:
                    s += math.sin(2 * math.pi * f * tt) * math.exp(-tt * 6) * min(1, tt / 0.003)
            out.append(0.18 * s)
    return out


def mix_audio(events, dur, path):
    buf = [0.0] * int((dur + 0.2) * SR)
    for e in events:
        s = sfx(e["type"], e.get("p", 1.0))
        o = int(e["t"] * SR)
        for i, x in enumerate(s):
            if 0 <= o + i < len(buf):
                buf[o + i] += x * 0.55
    peak = max(1e-6, max(abs(x) for x in buf))
    g = 0.89 / peak if peak > 0.89 else 1.0
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x * g)) * 32767)) for x in buf))


# ---------------------------------------------------------------- build
def run(cmd):
    subprocess.run([str(c) for c in cmd], check=True)


def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        sys.exit(__doc__)
    spec_path = Path(a[0]).resolve()
    spec = load(spec_path)
    out = Path(spec.get("out") or spec_path.with_suffix(".mp4"))
    if not out.is_absolute():
        out = spec_path.parent / out
    work = spec_path.parent / ".work" / out.stem
    work.mkdir(parents=True, exist_ok=True)
    full = work / "spec.json"
    full.write_text(json.dumps(spec, ensure_ascii=False))
    if "--snap" in a:
        times = a[a.index("--snap") + 1]
        run(["node", HERE / "render.js", "stills", full, out.with_suffix(".snaps"), times])
        return
    silent = work / "silent.mp4"
    run(["node", HERE / "render.js", "video", full, silent, spec.get("hold", 0)])
    info = json.loads(Path(str(silent) + ".events.json").read_text())
    if spec["sound"]:
        wav = work / "sfx.wav"
        mix_audio(info["events"], info["duration"], wav)
        run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
             "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out])
    else:
        run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-c", "copy", out])
    sheet = out.with_suffix(".sheet.jpg")
    n = 6; rate = n / info["duration"]
    run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf",
         f"fps={rate:.5f},scale=270:480,drawbox=x=25:y=55:w=220:h=320:color=red@0.8:t=2,tile={n}x1", "-frames:v", "1", sheet])
    print(f"done: {out}\nsheet: {sheet}")


if __name__ == "__main__":
    main()
