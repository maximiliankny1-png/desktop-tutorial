---
name: mitts-explains
description: Makes a "Mitts Explains" short (vertical 1080x1920, 60 s to 3 min) in the user's reference editing style - Mitts framed big, cartoon explainer animation where everything happens ON or right beside him (bursts, pop-ins, organs/props on his body with red pointer lines, labels and charts that build on the spoken word, fast zoom match-cuts face <-> body, split screens, pulsing arrows), constant motion, no hard cuts, a human narrator voice. Use when the user asks for a Mitts Explains video, an explainer with Mitts, or "make it like the reference" for an educational short.
---
# /mitts-explains

The user sent two reference shorts (6 Nov 2026) and asked for "a video creating style almost identical to this". The setting doesn't matter to them; **the animation and editing style does**. Channel rules in `CLAUDE.md` still apply (Mitts/Biscuit designs, side profile, word-timed captions, proportions/grounding checklist, QA, no auto-posting).

## Art: NOT the stickman (user, 6 Nov)
The user rejected the stick-figure rig for this format. Draw Mitts (and every prop) in the references' art style: Ref A's flat-vector character with a real body and face, plus Ref B's polish (gradients, glossy highlights, glow, particles). Keep his identity: red headband with tails, olive zip hoodie, jeans, small yellow mittens; Biscuit the small brown dog with a red collar. The engine's `mitts()`/`person()` stick rig is legacy here: replace it with a vector character module before making the next video (see ep1 `RESUME.md`).

## The style (what both references do)
**Ref A** (flat-cartoon chemo story) and **Ref B** (glowing space explainer about black holes) share one grammar:
1. **The subject is BIG and stays put.** The character fills most of the frame (Ref A: face fills the screen, then a zoom-out to full body). Mitts's head should be about 1/3 of the frame width in normal shots (`BIG_L`/`BIG_C` framings, camera zoom ~1.55 on an s=620 rig), and the shot opens on a close-up (`FACE`).
2. **No hard cuts.** One continuous stage. Changes happen as transformations in place:
   - **Burst / shatter:** something breaks into many small flat pieces that fly out, spin, fall and fade (`burstDrops`). Ref A: hair shatters into shards.
   - **Pop-in with overshoot:** props, labels, limbs, a second character slide or pop in with a bounce (`pk()` = backOut, 0.3-0.4 s). Ref A: arms swing up from the frame edge, a parrot slides in.
   - **Zoom match-cut:** a fast (~0.28 s) push between face and full body on the same centre, never losing the subject (`ZT`, `camK` keys). Ref B: continuous push-ins into objects.
   - **Morph / metaphor:** an object is squeezed, inflated, poured or filled to show an idea (Ref B squashes stars into a yellow blob, pumps air into the universe). For Mitts: water level rising/draining inside his body (`mittsW`), a heart beating on his chest, kidneys hugging a drop.
   - **Split screen:** a second panel slides in from the side to compare two cases with a label under each (`splitPanel`). Ref B: "Pushing out" vs "Pushing in".
   - **Pulsing chevrons** show forces, flow, direction (`chevrons`). Ref B.
3. **Diagrams build on the spoken word.** A small title, then items appear one by one exactly when the narrator says them; a **red pointer line draws** from a point on the body to the label (`pointer`); red dots pop onto the body (Ref A: stage chart A/B/C building, red line from the body, dots on lymph nodes and lung).
4. **A new visual beat every 0.5-1.5 s**, each one literally illustrating the phrase. Nothing is ever static: idle bob, blinking, drifting motes (`motes`), slow camera drift.
5. **Look:** flat shapes with thick ink outlines, bright saturated colours, soft glow behind key graphics (`glow`), rounded everything, few colours per beat, red only for "important". Simple warm backdrop that never competes with the subject (the backdrop itself is free to change per episode).
6. **Voice:** a warm, human, conversational narrator at ~2.8 words/s (both refs measured 2.76 and 2.81 w/s), first person, short sentences, curious tone, no announcer voice. Mitts narrates.

## Engine
`engine/` (2D canvas, rendered by `mitts-survives/dead-city/source/render.js` with Playwright; reuses the Dead City cast rig for Mitts and Biscuit):
- `draw.js`: `studio()` stage, `mitts()` (talks while words play, blinks), `mittsW()` (Mitts with a water level painted inside him), poses `P.*` (stand, explain, point(a), wave, hold, drink, head, cup, walk), props (`drop`, `jug`, `heart`, `kidney`, `brain`, `vessel`, `thermo`, `peeChart`, `pot`, `sunIcon`, `fog`, `sugarCube`, `shaker`, `bottleProp`), UI (`card`, `badge`, `label`, `check`, `cuteFace`), effects (`burstDrops`, `pointer`, `glow`, `motes`, `chevrons`, `splitPanel`), camera (`camAt`, `toScr` world->screen, `ui()` resets to screen space).
- `comp.js`: compositor. Scenes come from `timeline.js` (written by the episode's `build_audio.py`), each drawn by `DRAW[sceneId](ctx, localT, t, scene)`. Scene changes are a 0.3 s zoom-through (old zooms in, new settles), word-timed captions (lowercase Poppins Bold, channel rule), HUD (MITTS EXPLAINS tag, optional `METER(t)` retention widget, `MITTS TIP` box; `window.TIP_END[id]` ends a tip early).
- `fake_tl.py`: rough timeline from the script so stills can be checked before the voice exists. `stills.sh`: stills inside every line -> `sheet.jpg`.

## Making an episode
1. Folder `mitts-survives/mitts-explains/epN_<topic>/` with `index.html` (copy ep1's: loads Dead City `lib.js`, `city.js`, `cast.js`, then `timeline.js`, `engine/draw.js`, `shots.js`, `engine/comp.js`), `build_audio.py`, `shots.js`. Ep1 (`ep1_dehydration`) is the worked example: copy its structure.
2. **Script** (`build_audio.py` SCENES): hook (3 lines, a shocking number), title card, intro ("I'm Mitts..."), 6-10 explanation scenes of 3-5 lines, a fix/tip scene, outro with a story callback, end card ("Follow for more Mitts Explains"). One fact per line. Facts must be true.
3. **Voice:** Chatterbox, British: `zaudio.REFS["am_michael"] = "british_ref.wav"` (clone of Kokoro `bm_fable`, the user's pick; the user asked for a human voice with a British accent; `human_ref.wav` is the American built-in voice), warm settings (exaggeration ~0.6, cfg ~0.4), lowered 1 semitone with the resample trick (allowed; never phase-vocoder). Run `VO_ONLY=1 python3 build_audio.py` in the background early (CPU, ~1 min per line). Install once: `pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu` FIRST, then `pip install chatterbox-tts faster-whisper` (otherwise pip pulls GBs of CUDA wheels).
4. **Shots** (`shots.js`): per scene, set the camera with `camK` (start on a framing, zoom-cut on line starts), draw `studio`, Mitts (and Biscuit) in world space, effects attached to his body in world space, then `const p = toScr(ctx, bodyPoint); ui(ctx);` and draw every card/chart/badge in SCREEN space in the free column (`RX` ~800 when Mitts is on the left with `BIG_L`). Time pop-ins to words with `Wt(S, /word/)` and lines with `Lt(S, i)`.
5. `/cartoon-breakdown` is a tool, not the engine: use it for one "layers of X" beat at most (render with `presenter:false`, `labelStep:0.8`, extract frames, time-remap with `bdClip` so cards land on the narration), and overlay Mitts.
6. **Check:** `python3 engine/fake_tl.py && bash engine/stills.sh` (before audio) and again after `build_audio.py`; read `sheet.jpg` once. Check: Mitts big and fully in frame (headband tails included), nothing under the caption band (y 1250-1420) except his body, no card over his face, cards inside the frame, graphics never floating over the HUD (y < 200).
7. **Build:** `python3 build_audio.py` (sound + timeline), render with `WORKERS=4 bash <episode>/make.sh` pattern (render.js `range` chunks + concat + loudnorm), transcribe the final audio with faster-whisper, send with `SendUserFile` + caption.

## Taste
- Big subject, few elements, each one arriving on its word, leaving when the idea is done.
- Clean motion: ease-out and backOut, 0.25-0.4 s; no motion blur smears, no shake, no flashes.
- Thick ink outlines, rounded corners, no tiny decorative bits (they read as glitches at phone size).
