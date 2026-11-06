---
name: cartoon-breakdown
description: Makes a 2D cartoon exploded-view animation for a reel (9:16, about 5 s). A chunky, flat-coloured object (a phone by default) sits in a bright sky, squashes, then bursts apart layer by layer with bouncy springs and dust puffs; every part gets a curvy leader line and a rounded, numbered label card, and a big-head stick figure points at it. Everything is rounded (no sharp corners), with thick ink outlines and cartoon sound effects, all drawn in code. Use when the user runs /cartoon-breakdown, or asks for a cartoon, 2D, cute or stick-figure-style breakdown, exploded view, teardown or "what's inside" / "every layer of X" animation, even if they don't say "cartoon" but want it to match the stick-figure style rather than the 3D /breakdown look.
---

# /cartoon-breakdown

```
┌──────────────────────┐
│        phone         │  big white title, accent pill subtitle
│    ( what's inside ) │
│  ▱▱▱▱ ~~~~ (1) Cover glass
│  ▱9:41▱ ~~ (2) OLED display    layers pop apart with a bounce,
│  ▱▭▭▱ ~~~~ (3) Titanium frame  curvy leader lines draw out,
│   ▱▪▱ ~~~~ (4) Logic board     rounded cards pop in one by one
│   ▱ᵔᴗᵔ▱ ~~ (5) Battery (it has a face)
│  ▱▱▱▱ ~~~~ (6) Back glass
│                 ◯  ← stick figure points at it
└──────────────────────┘
```

A spin-off of `/breakdown` (same idea, labels and spec) drawn in the `/stick-figure` cartoon style: `web/lib.js` and `web/chars.js` come from that engine (easing, shapes, the stick rig and faces), and Poppins Bold is bundled. It renders a 2D canvas in headless Chromium, so it needs no WebGL, three.js or HyperFrames.

## Setup
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
node -e "require('playwright')" 2>/dev/null || echo "needs Playwright: npm i -g playwright && npx playwright install chromium"
```
Needs Node with Playwright (Chromium), ffmpeg and Python 3. In a cloud session they're preinstalled; don't install Playwright again.

## Steps
1. **What's inside.** Ask, or decide from the request, which object and which layers (2 to 7, top layer first). The phone is the default; anything flat and stacked works (a burger, a watch, a credit card, a laptop lid, a cake, a sandwich, a mattress).
2. **Spec.** Write `<name>.json` (below).
3. **Check stills.** `python3 "$SKILL_DIR/build.py" <name>.json --snap 1.35,4.0` writes PNGs to `<name>.snaps/`: 1.35 is mid-burst, 4.0 is fully labelled. Look at them: every card inside the frame, text not squeezed too small, nothing overlapping the header.
4. **Build.** `python3 "$SKILL_DIR/build.py" <name>.json` makes `<name>.mp4` (about 10 to 15 s to render) and `<name>.sheet.jpg`, a contact sheet where the red box is Instagram's safe area.
5. **Hand over** the mp4.

## Spec
```json
{
  "title": "phone", "subtitle": "what's inside", "shape": "phone",
  "parts": [
    {"name": "Cover glass", "note": "toughened · 0.6 mm", "kind": "glass"},
    {"name": "OLED display", "note": "6.3 in · 120 Hz", "kind": "screen"},
    {"name": "Titanium frame", "note": "grade 5 · 7.8 mm", "kind": "frame"},
    {"name": "Logic board", "note": "3 nm chip · 8 GB", "kind": "board"},
    {"name": "Battery", "note": "3,582 mAh", "kind": "battery"},
    {"name": "Back glass", "note": "matte · magnet ring", "kind": "back"}
  ],
  "accent": "#ff6b5a", "time": "9:41", "date": "Saturday 1 November"
}
```
Every field is optional; `{}` gives the phone above.
- **`parts`**: 2 to 7 layers, top first. Each has `name` (up to about 16 characters) and `note` (about 22; leave it out for a one-line card), plus:
  - `kind`: `glass` (see-through with shine), `screen` (lock screen showing `time`/`date`), `frame` (a hollow ring with side buttons), `board` (green circuit board with chips), `battery` (yellow cell with a face and a bolt), `back` (camera bump and ring), or `plain` (a flat slab, the one for everything else).
  - `color` (hex) recolours any kind; the side shade is derived from it. `thick` sets the slab thickness in px (about 6 to 32). `size` `[w, l]` and `offset` `[u, v]` (shares of the outline) make a part smaller than the outline. `face: true` gives any part the cartoon face, `false` takes it off the battery.
- **`shape`**: the outline of every layer: `phone`, `tablet`, `watch`, `card`, `laptop`, or `[width, length, corner radius]`. A circle is `[300, 300, 150]` (a burger, a cake, a pizza). It's scaled to fit.
- **`title`** / **`subtitle`**: the header, shown as typed (lowercase reads friendliest).
- **`accent`**: badges, anchor dots and the subtitle pill. **`bg`**: two hex colours for the sky gradient. **`screen`**: three hex colours for the lock-screen gradient.
- **`presenter`**: `false` hides the stick figure. **`shirt`**: `blue`, `red`, `navy`, `green`, `yellow` or `purple`. **`hat`**: `none`, `bandana`, `sailor` or `captain`.
- **`faces`**: `false` turns every face off. **`sound`**: `false` makes it silent (otherwise whoosh, squeak, boing, pops, blips and a sparkle chime are synthesised and timed to the animation).
- **`hold`**: extra seconds at the end. **`out`**: output path.
- A `/breakdown` spec with six `labels` also works: they go onto the phone's six layers.

Example, a burger:
```json
{"title": "burger", "subtitle": "every layer", "shape": [300, 300, 150], "accent": "#ff9f1c", "shirt": "red",
 "parts": [{"name": "Top bun", "note": "sesame · toasted", "color": "#f2a541", "thick": 30},
           {"name": "Lettuce", "note": "crunchy · optional", "color": "#7ed957", "thick": 8},
           {"name": "Cheese", "note": "melty cheddar", "color": "#ffd23a", "thick": 8},
           {"name": "Patty", "note": "beef · 150 g", "color": "#8a4b2a", "thick": 22},
           {"name": "Bottom bun", "note": "holds it together", "color": "#f2a541", "thick": 18}]}
```

## Changing the look
Everything visual is in `web/breakdown.js`:
- `KINDS` holds each kind's thickness, footprint and colours; `DETAIL.<kind>` draws what's on its top face. To add a kind (say `pepperoni`), add both. Draw on a layer with `setP(cx, cy)` then build a path in local units (`u` across, `v` along, `v < 0` is the top end), and finish it with `ink(fill)` so outlines stay an even thickness on screen. `slab()` makes raised bits like chips and camera bumps.
- `layout()` sets the timing (`T`), the slot for each layer and the label rows. `renderAt(t)` draws one frame.
- `ANG` and `SQ` are the tilt of the view.

## Taste
- Rounded everything: `roundRect` corners, round line caps and joins, circles. Never a bare `rect` or a pointed shape; the dust puffs are circles, the bolt has rounded joins.
- No tiny decorative bits: at phone size they look like glitches. Details are few and big.
- Six parts at most read best. Notes are facts or one dry joke, never slogans.
- Keep the object on the left and the cards on the right; nothing goes under the header.
