---
name: mitts-explains
description: Makes a "Mitts Explains" educational video (vertical 1080x1920) in the user's reference style - a polished flat-vector cartoon explainer where the IMAGES do the explaining, with smooth reference-style transitions between every beat (zoom-throughs, iris reveals, morphs, slides, never a hard cut), full-screen infographic shots that don't always need Mitts, big kinetic hook text, a sunset stage, word-pop captions and the British "Fable" narrator. Use for any Mitts Explains video, explainer with Mitts, or "make it like the reference" educational short.
---
# /mitts-explains

The user's two reference videos (6 Nov 2026) define this format: **Ref A**, a flat-vector "story" explainer (character close-up, hair shattering into pieces, organs marked on the body, a chart building), and **Ref B**, a glossy Kurzgesagt-like space explainer (squished glowing blobs, an inflating universe, pulsing chevrons, a sliding split screen). Frames are in `ref/`. The user wants something "very very similar" to them.

## THE RULES (everything the user has asked for, latest wins; read before every episode)
**Explain through images, with smooth transitions (user, 10 Nov: "add more smooth transitions, really like the videos I sent. Explain through image.")**
- Every idea gets a picture that SHOWS it: water draining out of a body, a vessel crowding with cells, a brain fogging over, a jug emptying, a calendar flipping, ingredients falling into a jug. Text on screen is only a short label or number; the image carries the meaning.
- **No rough cuts, ever.** Every change between shots is a transition like the references: `zoom` push-through (old shot pushes in and fades while the new one settles), `iris` (new shot opens as a circle from the point of interest, Ref A morph), `slide` (Ref B split-screen push), or a camera move inside one continuous shot (`camK` eased over >= 0.5 s). Scene changes use the compositor's 0.5 s zoom-through (`TR`), beats inside scenes use `beats()` (0.55 s, `TRB`). Never cut straight from one framing to another, never jump the camera, and when cutting a shorter version don't just delete scenes: re-plan the transitions so every join is smooth (the 2-minute cut that just dropped scenes was rejected as "bad rough cuts").
- Prefer transformations over replacements: the thing on screen morphs, fills, drains, bursts, inflates or zooms into the next thing, so the eye always follows one object.
- A new visual beat every 0.5-1.5 s, synced to the words. Nothing static: idle motion, drifting particles, slow camera drift.
- **Mitts doesn't need to be in every frame.** Mix shots of Mitts (framed BIG) with full-screen infographic shots (`fsFrame`) of the object being explained.

**Get the illustrations RIGHT (user, 10 Nov: "minor errors like these scream AI!!")**
- Cartoon style is not an excuse to be unrealistic. Draw real things correctly: real shapes, real proportions, real positions, real motion.
- Things that belong together move together: if the Earth spins, its coastlines AND its plate boundaries AND any markers on it rotate on the same projection (ep2: plates were drawn fixed on a spinning globe; rejected). Arrows sit ON the object they describe and follow it.
- Use real data where it exists: the globe uses real coastlines (Natural Earth 110m) and real plate boundaries (PB2002) in an orthographic projection with hemisphere clipping (`ep2_earthquakes/geo.js`, `earth()`/`ortho()`/`earthPt()` in its shots.js). Cutaways are to scale (Earth: crust thin, outer core ~55%, inner core ~19% of the radius). Places sit at their real coordinates (Japan at 138E 36N).
- Before rendering, check every diagram for physical sense: directions of motion, what's attached to what, scale, what should rotate/move with what, nothing floating or sliding that shouldn't.

**FILL THE FRAME. No shapes floating on empty space (user, 11 Nov: "your biggest issue is that you leave a lot of empty space in frames")**
- The globe shots in ep2 were right: one rich, detailed object fills the frame, lit, textured, in a real setting. The friction/"stuck" shots were wrong: two flat brown blocks and arrows on an empty navy background.
- Every diagram lives in a real, detailed SCENE instead of a void. Show where the thing actually is: a fault is a cliff/canyon cross-section with layered rock strata, soil and grass on top, a fence or road crossing it, roots, pebbles, a house or tree on the surface; a blood vessel sits inside an arm with skin and muscle around it; a kidney sits in a body cross-section.
- The subject fills roughly 70-90% of the frame (bleed off the edges if needed); no big empty bands top or bottom except the caption band. If a shot looks sparse, zoom in, add the surroundings, add depth layers (foreground, midground, background), texture (strata, cracks, grain, highlights), atmosphere (dust, particles, light, glow).
- Flat primitives (plain rectangles, plain circles) are only building blocks: always add the details that make them read as the real thing (rock strata and fractures on a plate, ridges on a fingernail, rim/handles/steam on a pot).
- Before rendering, look at each still and ask "is anything here just a shape on empty space?" If yes, build the scene around it.

**Look**
- **Art:** NOT the stick figure. Flat-vector Mitts with a real body and face (`mitts_vector.js`, Ref A construction), Ref B polish (gradients, glossy highlights, soft glow, sparkles). No black ink outlines; thin outlines in a darker shade of the fill.
- **Stage:** the **sunset** theme (`window.THEME = "sunset"` in the episode's index.html; others: space, cream, sky, ocean, mint). Rejected: the very pale white stage.
- **Ground:** solid (opaque slab, lit top edge, pebbles), never see-through.
- **Mitts:** smooth rounded hair (no spikes), knitted yellow mittens (ribbed cuff, palm, thumb) that stay yellow above the water fill, hands never over his face. Biscuit as a chubby glossy mascot with the red collar and gold B tag.
- **No AI-looking pop-ups:** no watermark/pill tag, no white cards with shadows, no chips. Labels are plain bold text in light palette colours; a thin red pointer with a red ring marker; big coloured numbers; the tip is a small ochre TIP tab on the left edge; the body-water meter is a drop plus a big %.
- **Captions:** bold word-pop (1-3 words, lowercase Poppins Bold, white, black outline, pop-in). Rejected: dark subtitle boxes. Hide them while big kinetic hook text is on screen (`window.NO_CAPS`).

**Topics (user, 10 Nov): NOT a survival channel.** Mitts explains all sorts of things: science, space, the human body, tech, money, history, everyday "how does X work" and "what happens if". Don't frame episodes around survival; the tip at the end is a useful takeaway, not a survival tip. Captions/hashtags follow the topic (e.g. #explained #science #learnontiktok #fyp), never #survivaltips by default.

**Posting caption (user, 10 Nov): exactly this format, nothing else** (no episode number, no question, no "|" parts):
```
<hook line> 😨
#explained #science #<topic tag> #learnontiktok #fyp
```
e.g. `This is what 3 days without water does to you 😨` / `#explained #science #humanbody #learnontiktok #fyp`.

**Structure**
- **Hook (0-3 s): just ask the question the video is about** (user, 11 Nov: "I don't want these 'good' hooks you make, just ask the question the video is about"): e.g. "Why do earthquakes happen?", "What happens when you're dehydrated?". No dramatic claims or teasers. Show it in big kinetic type word by word over a strong image of the topic.
- **Title screen:** the user wants one, after the hook, short (~2.7 s) and animated, never a static card (ep1: the word DEHYDRATION full of water drains dry and drips out of its letters, "what really happens in" above, "Mitts explains" below). The first, static title card was disliked.
- **Length:** the user prefers ~2 min or the full-length version (ep1 full = 2:48) over a 60-75 s cut.
- Escalation with a payoff that answers the hook; a retention widget (body-water % counting down); one real tip; end on a strong line (loop-friendly).
- **Never reference Mitts Survives story episodes** (no cave, Theo, etc.). Mitts's backstory line is fine.

**Voice**
- British **Fable** narrator: Chatterbox cloned from `dead-city/source/voices/british_ref.wav`, the first video's uniform warm read (`calm_style`: exaggeration .6, cfg .4) with a -1 semitone resample. **Keep that tonality.** The user rejected the per-line `STYLES` re-voice ("tonality is worse"). New lines are voiced with the same settings so they match the old takes; reuse cached takes where the text is unchanged.
- No line under ~20 characters (Chatterbox garbles them). Short gaps. Facts must be true.

## ART BIBLE (frame-by-frame read of both references, 6 Nov 2026)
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


## Engine (`engine/`; 2D canvas rendered by `mitts-survives/dead-city/source/render.js` with Playwright)
- `mitts_vector.js`: `vMitts(ctx, {x, y, s, t, pose: {L: [shoulder, elbow], R: [...]}, face, diagram, prop, mitOnly})` front-view Mitts; `diagram: 1` = Ref A purple diagram mode with a hot-pink rim; `organDot()` red ring markers.
- `draw.js`: `studio()` themed stage + solid `GROUND`; `mitts()` (talks while words play, blinks; maps old pose names to vector poses `P.*`), `mittsW()` (water level inside him), `biscuit()` (vector), props (`drop`, `glossyDrop`, `jug`, `heart`, `kidney`, `brain`, `vessel`, `thermo`, `peeChart`, `pot`, `sunIcon`, `fog`, `sugarCube`, `shaker`, `bottleProp`), effects (`burstDrops`, `pointer`, `glow`, `sparkle`, `chevrons`, `splitPanel`), camera (`camAt`, `camK` in shots, `toScr`, `ui()`), and **transitions**: `beats(ctx, lt, t, S, [[start, drawFn, 'zoom'|'iris'|'slide', x, y], ...])` + `fsFrame(ctx, lt, t, draw)` for full-screen infographic shots.
- `comp.js`: scenes from `timeline.js`, 0.5 s zoom-through between scenes, word-pop captions, HUD (`METER(t)` widget, TIP tab, `TIP_END`, `NO_CAPS`).
- `make.sh` (render in 4 chunks + loudnorm), `stills.sh` (contact sheet), `fake_tl.py` (timeline before the voice exists). Themes preview: render stills with `index.html?theme=NAME`.

## Making an episode
1. Copy `mitts-survives/mitts-explains/ep1_dehydration/` (index.html, build_audio.py, shots.js) to `epN_<topic>/`. Ep1 is the worked example (full length); `ep1_2min/` and `ep1_short/` are shorter cuts.
2. Script `SCENES` in build_audio.py: hook, title (`dict(id="title", min=2.7, vo=[])`), 6-10 explanation scenes of 3-5 lines, a fix/tip scene, outro. Start the voice early in the background: `VO_ONLY=1 python3 build_audio.py` (~1 min per line on CPU). Install once: `pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu`, then `pip install chatterbox-tts faster-whisper`.
3. Shots: for each scene plan the IMAGES first (what object shows the idea, how it transforms), then the transitions between them; build Mitts shots with `camK` + `mitts()`/`mittsW()` and full-screen shots with `fsFrame`, joined with `beats()`. Labels in screen space after `ui(ctx)`; time pops to words with `Wt(S, /word/)` and lines with `Lt(S, i)`.
4. Check stills (`bash engine/stills.sh`) and transition frames: no hard cuts, nothing over the caption band (y 1250-1420) or the HUD (y < 200), nothing cut off at the edges, Mitts and labels readable on the sunset stage.
5. `python3 build_audio.py`, `WORKERS=4 bash engine/make.sh out.mp4`, transcribe the audio with faster-whisper, check a few frames of the final file, send with `SendUserFile` + caption.

## Taste
- One subject at a time, framed big; each element arrives on its word and leaves when its idea is done.
- Clean motion: ease-out / backOut, transitions 0.45-0.6 s; no blur smears, no shake, no flashes.
- Rounded shapes; no tiny glitchy bits (sparkles and dust are the references' texture and are fine).
