---
name: mitts-explains
description: Makes a "Mitts Explains" short (vertical 1080x1920, 60 s to 3 min) in the user's reference editing style - Mitts framed big, cartoon explainer animation where everything happens ON or right beside him (bursts, pop-ins, organs/props on his body with red pointer lines, labels and charts that build on the spoken word, fast zoom match-cuts face <-> body, split screens, pulsing arrows), constant motion, no hard cuts, a human narrator voice. Use when the user asks for a Mitts Explains video, an explainer with Mitts, or "make it like the reference" for an educational short.
---
# /mitts-explains

The user sent two reference shorts (6 Nov 2026) and asked for "a video creating style almost identical to this". The setting doesn't matter to them; **the animation and editing style does**. Channel rules in `CLAUDE.md` still apply where they don't conflict with the ART BIBLE below (Mitts/Biscuit identity, proportions/grounding checklist, QA, no auto-posting). For this format the references win on art, character construction (front/3-4 view, not side-profile stickman) and caption look.

## ART BIBLE (from a frame-by-frame read of both references, 6 Nov 2026; overrides every older look)
The user: "I really want you to NOT [use] this stickman style", "the art style itself". Mitts Explains is drawn like the references, not like the channel's stick-figure rig. Reference frames are in `ref/` (`A_face.jpg`, `A_grid.jpg`, `B_grid.jpg`, `B_blob.jpg`, `D.jpg` = detail crops): open them and put a style test next to them before animating anything.

### Ref A: flat vector "story" style (character art)
- **No outlines at all.** Every shape is a flat fill. Volume comes from 1-2 extra tone shapes, never from strokes: a darker crescent on one side of the head (top/left), darker ears with an even darker inner ear, a darker neck, a darker shirt side-panel. No gradients on characters.
- **Proportions:** big, slightly egg-shaped head (~1/4 of full height), short wide neck, rounded-trapezoid torso with soft shoulders, tapered noodle arms with blob hands (a mitten blob + a thumb blob; perfect for Mitts's mittens), short tapered legs. Front-facing and symmetric for talking shots; the close-up crops at the collarbones.
- **Face:** eyes are either plain dark plum circles (neutral) or white almond whites with a big plum iris and no highlight (emotional), with a lid shape cutting across the top; violet/magenta "bags" under the eyes for tired; thick rounded-bar eyebrows in a lighter tint of the skin (or hair colour); nose = a small darker rounded blob; mouth = a dark maroon rounded shape with a light-pink tongue/teeth bar inside. Expressions change by swapping these shapes (brows tilt, lids drop, mouth opens).
- **Hair/beard:** one solid deep navy-indigo shape with a few spiky clumps; it shatters into **rounded capsule shards** (2 tones: navy + purple) that fly out and fall.
- **Palette (sampled):** background cream `#FFF8C0`; skin hot pink `#F55889` with shade `#C95C84` and deep `#882E77`; hair `#190A6E`; shirt mint `#60C1AA` / `#80CCC2` with a darker teal panel; side character cyan `#1CADE9` + royal blue + orange beak; diagram body purple `#411B85` with a glowing magenta rim `#C21FD0`; accent ochre `#D9930F` (year flag); red `#E0201C` only for pointers and rings.
- **"Diagram mode":** when explaining the body, the whole character recolours to one purple and gets a 6-8 px glowing magenta rim line (the ONLY outline in Ref A). Organs/points = red ring + black centre + thin black outer ring. A thin straight red line draws from the point to a chart. Charts are stacked dark-maroon/indigo blocks with thin light borders and Roman numerals; a small purple bold title above ("Testicular Cancer"); a coloured flag tag on the left edge ("2018").

### Ref B: glossy space-explainer style (polish, objects, backgrounds)
- **Outlines are thin and COLOURED**, a darker or more saturated version of the fill (orange rim on the yellow blob, light-lavender rim on purple asteroids), never black ink.
- **Shading:** a base fill + a soft darker tone on the shadow side + **white/pale specular ovals** on glossy things (big soft highlight upper-left, small dot highlight, rim light on the edge). Asteroids: purple base, lighter rim highlight, crater circles in a darker tone with a light lip.
- **Light:** radial glows behind every hero object (bloom), glowing neon rings (orange-white accretion ring with dashed streaks), neon magenta outlines with outer glow on the "important" object, **4-point sparkle stars** and dust specks scattered across dark backgrounds, small cyan/blue points of light.
- **Backgrounds:** deep space = near-black purple `#02001A`-`#140031` with large soft purple glows `#4A0072`/`#630089`; interior = flat muted teal panels `#8AC0D8`/`#005691`/`#09437B` with simple framed posters (thin line drawings). Backdrops have no outlines and low contrast so the subject pops.
- **Mascot:** a chubby rounded blue character (rounded-rect body, lighter-blue highlight panels, big white oval eyes without pupils, yellow beak, navy scarf) that interacts physically with big props (squeezing, pumping, pushing).
- **Graphic devices:** glowing chevron arrows (`>>>`, white core + magenta glow) for forces; a split screen with a thin vertical divider and small rounded label chips at the bottom ("Pushing Out" / "Pushing In").

### How Mitts and Biscuit look in this style (combination of both)
- **Mitts:** Ref A body and face construction (no outlines, flat tones, egg head, blob hands), front-facing for talk shots and a 3/4 view for actions. Skin: warm light tone (not pink; e.g. `#F6C9A8`, shade `#E0A57F`, deep `#B97A5A`), short dark-brown hair `#3B2418` under a **red headband** `#E8333A` (shade `#B5222A`) with two flapping tails, **olive zip hoodie** `#5C6650` (shade `#46503C`, zip line + drawstrings as flat light-olive bars), jeans `#41506A`, dark sneakers, **small yellow mittens** `#F2C62E` as the blob hands (thumb blob included).
- **Biscuit:** Ref B mascot construction: chubby rounded brown body `#D9944F`, lighter muzzle `#F2D5A8`, one floppy darker ear `#A8693A`, big shiny eyes, red collar + gold "B" tag, soft highlight ovals; no black outlines.
- **Props:** Ref B treatment (coloured thin outline, soft shade side, white specular ovals, glow when important).
- **Backdrops:** pick per scene: Ref A cream `#FFF8C0` for body/health beats, Ref B dark purple space-glow or muted teal interior for "big idea" beats. Add sparkles/dust specks on dark backdrops.
- **Never:** black ink outlines, the stick-figure rig (`person()`), thick strokes around cards, drop shadows that look 3D.

### Type and captions (both refs)
- Subtitles: sentence case, white, regular-to-medium weight sans (system-UI look), on a **semi-transparent dark rounded box**, 1-2 lines, centred low (y ~1250-1420), phrase by phrase (not word pop). Use word timing to switch phrases.
- On-screen labels: small rounded bold sans (Poppins Bold works) in a palette colour, no outline; chips are rounded rectangles in solid palette colours.

## v4 (user, 10 Nov, latest)
- **Voice:** the first video's tonality (uniform warm Fable read, `calm_style`); no strong/styled re-voices.
- **Ground is SOLID:** opaque gradient slab with a lit top edge, a darker lip and pebbles on the surface (`GROUND` per theme in draw.js).
- **Mittens:** knitted shape (ribbed red cuff, rounded palm with shading, separate thumb) and they stay yellow above the water fill (`mitOnly` redraw).
- **More on screen + more transitions, Mitts not in every frame:** cut full-screen infographic beats (no Mitts) into scenes with `beats()` and the reference transitions: `zoom` (push-through), `iris` (circle reveal from a point, Ref A morph), `slide` (Ref B split-screen push). Build them with `fsFrame()`; ep1 has a giant draining jug, a full-frame blood vessel, a big pee chart, a giant fogging brain, a 3-day calendar with a sun, and a recipe falling into a jug.
- **No title card:** go straight from the hook into the intro. Hook = big kinetic word-by-word question while Mitts's water drains, captions hidden (`window.NO_CAPS`).

## v3 (user, 9 Nov): the pale white stage and the subtitle boxes are OUT
- **Stage theme = SUNSET** (user pick, 10 Nov; `window.THEME = "sunset"` in the episode index.html; other themes: space, cream, sky, ocean, mint). Older note: **Stage = dark space glow** (Ref B): deep indigo/purple gradient `#0B0424`→`#22104A`, big soft purple glows, twinkling stars, 4-point sparkles, a glowing floor line; danger beats add a red glow. All label text is light (white / lavender `#c9bfe8` / cyan `#62c4ff`) with a soft purple glow. Diagram-mode Mitts uses the brighter purple + hot-pink rim so he doesn't sink into the background.
- **Captions = bold word-pop**: 1-3 words, lowercase Poppins Bold, white with a black outline, pop-in scale (like the story videos). No dark subtitle boxes.
- Everything else in v2 still holds (no watermark, no white cards, no story references, smooth hair).

## v2 rules (user feedback, 9 Nov 2026) - these win over anything above
- **Never reference Mitts Survives story episodes** (no cave, no Theo, no "back in the..."). Mitts's backstory line ("I've watched every survival video") is fine.
- **No watermark / no AI-looking pop-ups:** no "MITTS EXPLAINS" pill, no white rounded cards with shadows, no badge chips. Labels are plain bold text in palette colours (Ref A typography), a thin red pointer + red ring marker, numbers big and coloured. Tip = a small ochre "TIP" flag on the left edge with dark text. Body-water meter = a drop + big coloured %, no dark pill.
- **Stage:** very pale white (`PALE #FBFBF8`) with soft drifting light pools, pale-blue sparkles and dust (Ref B polish on white). Hero objects get Ref B gloss: gradient fill, coloured rim, big soft highlight, glow (`glossyDrop`, `sparkle`, `glow`).
- **Hook:** one short strong question first ("What happens when you're dehydrating?") over a glossy hero object that bursts on the last word, then match-cut to Mitts's face. Zero leading silence.
- **Hair:** smooth rounded short hair with a sheen swoop (no spikes).
- **Voice tonality** (full research: `reports/Narration tonality for retention.md`): give every line a type and a Chatterbox delivery: hook (exaggeration .95, cfg .3), fact (.7/.4), calm (.45/.5), question (.65/.4), tension (.62/.3), warn (.85/.45), reveal (.7/.3), list (.55/.45), cta (.7/.4) (`STYLES`/`K()` in ep1 `build_audio.py`). Contrast between neighbouring lines is the point. Statements end falling; only real questions rise. One stressed word per sentence, late, set up with a comma or a contrast ("not X, Y"). No line under ~20 characters (Chatterbox garbles them). Keep gaps short (0.18-0.35 s); dead air loses viewers.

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
5. **Look:** see the ART BIBLE above: flat tonal shapes without black outlines (Ref A) plus glossy highlights, coloured thin outlines, glow and sparkles (Ref B). Red only for "important".
6. **Voice:** a warm, human, conversational narrator at ~2.8 words/s (both refs measured 2.76 and 2.81 w/s), first person, short sentences, curious tone, no announcer voice. Mitts narrates.

## Engine
`engine/` (2D canvas, rendered by `mitts-survives/dead-city/source/render.js` with Playwright). **The Dead City stick rig (`person()`, `mitts()` in draw.js) is legacy and must be replaced by a vector character module that follows the ART BIBLE before the next render**; the camera, timing, compositor, effects and layout code stay:
- `mitts_vector.js` (**the character to use**): `vMitts(ctx, {x, y, s, t, pose: {L: [shoulder, elbow], R: [...]}, face: {eyes: dot|open|wide|tired|shut, brows: -1..1, mouth: smile|flat|o|talk|worried|teeth, look}, diagram})`, front view in the Ref A construction (no outlines, tonal shapes, egg head, mitten blob hands, headband tails fluttering behind the head); `diagram: 1` = Ref A diagram mode (all purple + glowing magenta rim); `organDot()` = red ring markers. After drawing, `o._hands` gives the hand positions (unit space) for props. Style test: `ref/style_test_mitts_v1.jpg` (`node engine/style_test.js <abs path to engine/style_test.html> <outdir>`). Still to build: a Ref B-style vector Biscuit, a 3/4 view for actions, and Ref B-treated props (current props in draw.js have black ink outlines: restyle them).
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
- No black ink outlines. Rounded corners. No tiny decorative bits that read as glitches at phone size (sparkles and dust are fine: they are the references' texture).
