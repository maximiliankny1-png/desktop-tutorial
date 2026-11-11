---
name: mitts-explains
description: Makes a "Mitts Explains" educational video (vertical 1080x1920) in the user's approved "Ref 3" style (11 Nov 2026) - a "What if...?" / "Why...?" explainer in polished flat vector with no outlines, deep navy-violet and bright cyan scenes with big soft glows, a gradient 3D title card carrying the question, a new picture on every phrase, solid pill labels, counting gauges, white speech-bubble gags, small outlined sentence-case captions in Outfit, a shape language of circles, capsules and blobs only (no square or boxy objects), smooth reference transitions (zoom-through on the hero object, inset circle that grows into the next scene, wipe, pan), round Ref 3 versions of Mitts and Biscuit, and the British "Fable" narrator with a light music bed. Use for any Mitts Explains video, explainer with Mitts, or "make it like the reference" educational short.
---
# /mitts-explains

**House style = Ref 3** (user, 11 Nov 2026: after the 11 s preview *"Amazing. Now make it so that the /mitts-explains skill does THIS exactly. Perfect!"*).
**V2 = the 1:1 copy (user, 11 Nov, later the same day: "Make a 1:1 copy of the style, don't use square shaped objects").** Episode 4 (`mitts-survives/mitts-explains/ep4_spin/`, "Let's make the Earth spin twice as fast", ~90 s) is the current template and worked example; new episodes set `window.R3_V2 = true` in `index.html`. Where V2 differs from the notes below, V2 wins:
- **No square or boxy objects, anywhere.** Everything is built from circles, ellipses, capsules (round-capped lines, `cap()`), pills and soft blobs: round plates, donuts, domes, capsule towers with round windows, a round scale, a round dish, half-ellipse bowls, an ellipse towel. No cards, panels, boxes, signs, bar charts, square toast or square screens. Comparisons use a gauge or pills, never a boxed chart. (Straight horizons and the reference's own rounded remote are fine.)
- **Characters = `mittsR()` and `biscuitR()`** (in `r3.js`), not `vMitts()`: Mitts is a cream round head with a warm rim (like the reference's Sun), big dark eyes with white highlights, rosy cheeks, a red semicircle smile, the red headband with fluttering tails, an olive hooded blob body with capsule arms, round yellow mittens and capsule legs. Biscuit is a round brown sitting dog with a floppy capsule ear, a red collar and a gold tag. Expressions swap shapes: `eyes: 'open' | 'wide' | 'shut' | 'happy'`, `mouth: 'smile' | 'o' | 'flat'`, `look`.
- **Type = Outfit** (the reference's caption face: geometric, single-storey "a"), weights 500-800 in `engine/fonts/`. **Captions:** Outfit Medium 62 px, white with a thick dark-navy outline (`#0A0830`, 12 px, round joins), no shadow, y ≈ 1395.
- **The Earth:** real coastlines, with the reference's contour bands (a green coast band, a lighter band, a yellow interior; white ice with a pale band).
- **Worlds:** `beach()` (cyan sky, blue peaks, deep-blue sea with a light shore band, orange sand, teal bushes, purple ellipse towel, fat rounded dark-teal grass blades; the sky, light and stars follow the Sun's angle) and `meadow()` (cyan sky, a green rise, tall grass with pink and white capsule petals that bends in the wind). Space shots use `space()` (navy-violet gradient, faint diagonal light streaks, a glow behind the subject).
- **Hook:** the premise in one flat line, like the reference ("Let's make the Earth spin twice as fast."), or the plain question. Still no teaser hooks.
- **Voice:** same Fable clone, but a more expressive read (exaggeration .85, cfg .3; user: "has to sound intriguing. Not monotone").

**DETAIL PASS (user, 11 Nov, after ep4's first version: "Add more detail to every frame so the graphic is stunning. Have way more texture and a sense of layering", reference = Kurzgesagt long-form; study notes in `ref/KURZGESAGT_NOTES.md`).** This is part of V2 now and applies to every frame:
- **Layers:** build every scene as a stack of depth layers. Far layers are pale and hazy (tinted toward the sky), near ones dark and saturated, and a dark foreground layer (corner leaves, grass blades, rocks in space) frames the shot in front of everything. Layers slide against each other with `driftX(t) x depth`, so the depth reads in motion.
- **Texture:** no surface is one flat fill. Use `texFill()` speck textures inside a clip, tonal patches (flat darker and lighter ellipses), ripples, stones, tufts, and mosaics of small blobs. The Earth carries a sea mosaic, biome specks at their real places, cloud banks with shadows and city lights on its night side, all defined in longitude and latitude so they turn with the globe.
- **Light:** one light direction per scene. Characters and props get a light side, a shadow side, a rim light and a cast shadow; on the beach the shadow's direction and length follow the Sun (`sun` from `beach()` passed to `mittsR` / `biscuitR`). Glowing things get a halo. Labels float above the art on a soft shadow.
- **Small things:** fill scenes with secondary detail drawn in two tones plus a highlight (shells, a starfish, footprints, a far islet with palms, birds, flowers, fireflies at night, a dome house with a lit window).
- **Finish:** call `postFx(t, { bloom })` once per frame, after the scene and before `captions()`: bloom (about .34 in dark space shots, .14 under bright skies), a vignette and fine grain.
- Still no boxes, still real coastlines and real positions, and the details must be deliberate shapes that read at phone size (no tiny dark specks that look like glitches on clothes or faces).

The approved first preview (V1) is also kept: `mitts-survives/mitts-explains/ref3_whatif/` (`preview_ref3_whatif.mp4`, frame-by-frame notes in `REF3_NOTES.md`). Reference frames: `ref/R3_art_1.jpg`, `ref/R3_art_2.jpg`; the preview's stills: `ref/R3_mitts_preview.jpg`. Match these. Older Ref A/B looks (sunset stage, word-pop outlined captions, "no pill tags") are superseded wherever they differ.

## THE RULES (latest wins; read before every episode)
**The Ref 3 look (copy it exactly)**
- **Flat vector, NO outlines** on anything (backgrounds, props, globe, characters, text). Volume from tone shapes, soft gradients, a white specular oval, and big radial glows behind the hero object.
- **Scenes:** two families, used alternately. (1) *Space/explainer:* deep navy-violet gradient (`#0C0A44` → `#1B1068` → `#0B0B3A`) with a large purple/magenta glow (`rgba(120,40,220,.6)`) behind the subject, a blue inner glow, drifting specks and 4-point sparkles (`specks()`, `star4()`). (2) *World/story:* bright cyan sky (`#1FC8F2` → `#9EF2FF`), flat white clouds with a pale-blue base, flat blue mountains (`#2E8EE8`), green hills/meadow, dark-green foreground grass blades (`#0E5A3E`/`#137A4A`), a purple blanket/towel accent. Sky can shift day → sunset (`#5A3BC8`/`#FF8A5A`) → night (`#1A1260`) with stars.
- **Title card = the hook** (no separate title after it): a small cyan→green gradient line on top (e.g. "2× Faster", `gradText(..., ['#3BE4FF','#57F5A8'], 9, '#1E3FC8', 800, k, false)`), the glowing hero object in the middle, and the subject in HUGE yellow→orange→magenta 3D-extruded type below (`gradText('EARTH', 540, 905, 250, ['#FFE84A','#FF8A2A','#F02AC8'], 18, '#5A1AA8')`), overlapping the object's bottom. A Mitts prop interacts with it (his yellow knitted mitten on a mint remote whose LCD changes `1×` → `2×`). The question is voiced over this card; no caption on it.
- **Labels:** solid rounded pills with white bold Poppins (`pill()`): blue `#2A33E0` for names ("Day length"), orange `#FF8F1F`, purple `#5B2BE8`, magenta `#F01FB8`, red `#F0264E` for values/categories. They pop in (backOut) on their word.
- **Numbers that change** are shown by an instrument that counts: the semicircle gauge (`gauge()`: red→orange→yellow→white→blue band, navy centre, magenta pointer, big white readout), sliders, thermometers, counters. Count in sync with the narration (e.g. 24 h → 12 h between "single" and "twelve").
- **Gags:** characters react in white rounded speech bubbles with navy (`#1A1470`) bold text and a tail (`bubble()`): "Night AGAIN?!", "This is fine!", "!?". One small joke per scene is the reference's charm; end the video on a deadpan joke.
- **Captions:** small, white, sentence case with punctuation, Poppins SemiBold 56 px with a soft dark shadow, at y ≈ 1395, 1-3 words per phrase (`captions(t, from)` in `r3.js`). No box, no outline, no word-pop. Hidden on the title card.
- **Characters:** vector Mitts (`vMitts()` from `mitts_vector.js`: headband, olive hoodie, knitted yellow mittens) and vector Biscuit (`biscuit()` from `draw.js`), framed big in world scenes, reacting with face swaps (smile → wide eyes + "o" mouth, brows up, looking at the action). Other characters (animals, objects with faces) are round and glossy with big eyes, no outlines.
- **The Earth** (`earthR()`): real Natural Earth coastlines (orthographic, hemisphere-clipped), green land `#35B44A`, yellow highland/desert glows, white ice and polar caps, shallow-sea halo, blue ocean gradient, a night side away from a fixed Sun, blue glow. It spins west → east.

**Editing (Ref 3)**
- A new picture on almost every phrase (every 2-4 s), and motion inside every shot: things count, pop, spin, drift, react. Nothing static.
- **Transitions: only the reference's smooth ones, never a plain cut** (the user's standing "no rough cuts" rule wins over the reference's cuts):
  - `zoomThrough()` — the old shot scales up past the camera and fades while the hero object glides into its new size/place (title → globe close-up).
  - `insetGrow()` — a circle window pops up showing the next shot zoomed in, then grows to fill the frame (globe → Mitts's garden; frog → atom in the reference).
  - `wipe()` — a white line sweeps across for before/after of the same thing (yellow Sun → orange Sun).
  - `pan()` — one continuous vertical camera move between stacked scenes (ocean → ice above it).
  - Inside a scene, change things by transformation (sky darkens, Sun races, counter counts) rather than replacing the shot.
- Escalation: premise → first effect → why → bigger effect → biggest effect → deadpan joke that loops to the opening image.

**Narration (Ref 3 delivery, our voice)**
- Calm, dry, matter-of-fact, ~2.7 words/s, short sentences, no hype; the joke is delivered flat.
- **Hook: ask the question** (user, 11 Nov): "What if the Earth spun twice as fast?", "Why do earthquakes happen?". Voiced over the title card.
- Voice: British **Fable** narrator: Chatterbox cloned from `dead-city/source/voices/british_ref.wav`, uniform warm read (`calm_style`: exaggeration .6, cfg .4) with a -1 semitone resample (see `ref3_whatif/build_audio.py`). **Keep that tonality**; the per-line `STYLES` re-voice was rejected. No line under ~20 characters. Facts must be true.
- Sound: a light, bright music bed under everything (soft pad + plucky arpeggio, ducked under the voice), whooshes on transitions, bloops on label pops, ticks while a gauge counts, a click when a button is pressed.

**Get the illustrations RIGHT (user, 10 Nov: "minor errors like these scream AI!!")**
- Cartoon is not an excuse to be unrealistic: real shapes, proportions, positions and motion. Things attached to an object move with it (coastlines, markers and boundaries rotate with the globe). Light comes from where the Sun is; the night side faces away; the Sun sets behind the hills, not mid-air.
- Use real data where it exists (Natural Earth coastlines `ep2_earthquakes/geo.js`, PB2002 plates, real coordinates). Cutaways to scale.

**FILL THE FRAME (user, 11 Nov)**
- No shapes floating on empty space. The hero object is big (globe r ≈ 330 in close-ups), sits in a real scene with depth layers (sky, far mountains, hills, ground, foreground grass) or in a glowing space backdrop with specks, sparkles and the Sun. If a frame looks sparse, add surroundings, clouds, glows, particles.

**Topics:** NOT a survival channel: science, space, the body, tech, money, history, how things work, "what if". Never reference Mitts Survives story episodes.

**Posting caption (user, 10 Nov), exactly:**
```
<the question> 😨
#explained #science #<topic tag> #learnontiktok #fyp
```

**Length:** the user prefers ~2 min (or full length) for real episodes; previews/tests as asked (the approved preview is 11 s).

## Engine
- **V2 + detail pass in `r3.js`:** timing and colour `vis()`, `ramp()`, `mixK()`, `mixA()`, `driftX()`; shapes `cap()`, `cloudR()`, `leafR()`, `palmR()`, `blades()`, `fgLeaves()`; texture and finish `texFill()`, `postFx()`; sky and space `sunDisc()`, `starField()`, `space()` (options `sun`, `glow`, `rocks`), `spaceRocks()`; globe `latLine()`, `airStreaks()`, `hurricane()` and the `earthR()` options `cloudShift`, `clouds`, `lat0`; characters `mittsR()` (options `light`, `sun`), `biscuitR()`, `castShadow()`; worlds `sunXY()`, `beach()` (options `towel`, `top`, `mid(shade, sun)`), `meadow()`; air `airMotes()`, `fireflies()`. `earthR()` takes `{lat0}` (0 = side view, 90 = from above the North Pole).
- `engine/r3.js` — the Ref 3 kit (load after `lib.js`, `timeline.js`, `geo.js`, `mitts_vector.js`, `draw.js`; then the episode's `shots.js` defines `renderFrame(f)`):
  canvas `c`; timing `SC/S0/SE/WT(id, /word/)`, `pop()`, `fin()`; backgrounds `fillBg()`, `radial()`, `specks()`, `star4()`; `earthR(x, y, r, lon0, {sun})`; `pill()`, `bubble()`, `gradText()`, `gauge()`; `captions(t, from)`; transitions `zoomThrough()`, `insetGrow()`, `wipe()`, `pan()`; `resetCtx()`; exports `TOTAL_FRAMES`, `grab()`.
- `engine/fonts/` — Poppins 500/600/800 (700 comes from `dead-city/source/engine/fonts/Poppins-Bold.ttf`). `window.READY` waits for them.
- `mitts_vector.js` (`vMitts(ctx, {x, y, s, t, pose: {L: [shoulder, elbow], R: [...]}, face: {eyes, mouth, brows, look}, prop})`), `draw.js` (`biscuit()`, `glow()`, `sparkle()` and older props).
- Render with `mitts-survives/dead-city/source/render.js` via `engine/make.sh` (`WORKERS=4 bash <skill>/engine/make.sh out.mp4`, adds loudnorm), stills with `node ../../dead-city/source/render.js stills 1.2,3.6,...`.
- `comp.js`, `style_test.*`, the sunset `studio()` and word-pop captions are the old Ref A/B pipeline (ep1, ep2); don't use them for new episodes.

## Making an episode
1. Copy `mitts-survives/mitts-explains/ep4_spin/` to `epN_<topic>/` (index.html, build_audio.py, shots.js, .gitignore). Keep the `index.html` script order and `window.R3_V2 = true`. Voice clips are cached by scene/line index in `vo_cb/`, so start with an empty `vo_cb/`.
2. Script `SCENES` in `build_audio.py`: `hook` (the question, over the title card, `min` ≈ 2.9 s), then explanation scenes of 1-4 lines, escalating, ending on a deadpan joke. Install once: `pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu`, then `pip install chatterbox-tts faster-whisper soundfile librosa scipy`. Start voicing early in the background: `python3 build_audio.py`; until it's done, `python3 <skill>/engine/fake_tl.py` gives a rough timeline for stills.
3. Plan each scene's PICTURE first (what object shows the idea, which scene family, which instrument counts, which gag), then the transition into the next one (zoom-through on a shared hero object, inset circle, wipe, pan). Write one `shotX(t)` per scene and join them in `renderFrame` with the `r3.js` transitions; time pops to words with `WT()`.
4. Check stills (contact sheet) and frames around every transition: no plain cuts, nothing static, frame filled, **no square or boxy objects**, every scene has a far layer, textured surfaces, lit characters with shadows and a foreground layer, `postFx()` is called, every `Wd()` word anchor found (a missing one logs `no word`), nothing important under the caption (y ≈ 1350-1440), proportions and physics right, no outlines.
5. Full build: `python3 build_audio.py`, `CRF=25 WORKERS=4 bash <skill>/engine/make.sh out.mp4` (with the detail pass a 90 s episode takes about 19 minutes to render; without `CRF` the grain makes the file about 270 MB), transcribe the audio with faster-whisper (pass decoded samples), look at a few final frames, send with `SendUserFile` + the posting caption. Commit (build leftovers are git-ignored).
