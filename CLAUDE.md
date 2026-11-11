# Mitts Survives: project memory

This repo holds **Mitts Survives**, a TikTok / YouTube Shorts / Reels channel of animated stickman survival stories, inspired by **Beanie Survives** (TikTok @beaniesurvives, YouTube @BeanieSurvives). Everything lives in `mitts-survives/`, merged into **`main`**. For new work, use a working branch and merge it into `main` when it's done, so the next session sees it. Commit and push after every change.

The user is the channel owner. They write short, casual messages and want finished, ready-to-post results, not options. Make sensible calls and deliver; only ask when it's genuinely ambiguous.

**Token saving:** for every task in this repo, use the `lean-context` skill (`.claude/skills/lean-context/`) and follow its fast paths: `mindmap.py show/query` instead of searching, `failctx.py` for failing commands, trimmed output, the fewest turns, terse replies. For generic promos and decks, `motion.py` + its auto QA sheet. Channel videos keep their own pipeline in `mitts-survives/`.

---

## The channel

- **Name:** Mitts Survives · **Handle:** @mittssurvives (backups @canmittssurvive, @mitts.survives)
- **TikTok bio:** `Mitts vs. the end of the world 🧤🐶 Every part = one more night alive. Follow or he dies`
- **YouTube bio:** in `mitts-survives/youtube/POSTING.md`. Its first line is *"The world ended. Mitts and Biscuit didn't. New survival story every day."*
- **Profile picture:** `mitts-survives/pfp.png`, made by `mitts-survives/pfp_source.py` (`python3 pfp_source.py out.svg`, then render the SVG with Playwright). It shows Mitts in side profile with a red headband, olive hoodie and small yellow mittens, with Biscuit sitting beside him, in a bright overgrown post-apocalyptic city under a **grey sky** with light fog.
- **YouTube banner:** `mitts-survives/youtube/banner.png` (2560×1440), made by `banner_source.html` and `banner_render.js` (`node banner_render.js out.png`). It's modeled on Beanie's channel banner: a sunset over an overgrown ruined city, Mitts and Biscuit walking toward the camera down the middle of a cracked road, pale figures shambling behind, wrecked cars, a chain-link fence and a floodlight, and **no text**. Everything important must sit inside YouTube's **1235×338 minimum safe area** (x 662–1897, y 551–889). The user complained when it got cropped. The spare is `banner_alt_letters.png` (white, giant "SURVIVE" with tiny Mittses). The user called a cave-scene banner "horrible": the channel banner should be the Beanie-screenshot style, not a scene from a video.

## Characters (keep consistent)

- **MITTS:** about 24, anxious overthinker, weirdly calm under pressure because he's watched every survival video ever made.
  - **Look:** stick figure in **side profile** with a big round white head, a big cartoon eye and an expressive mouth (cartoon style, see below). Front view is only for the banner.
  - **Outfit:** red headband tied at the back with fluttering tails, olive zip-up hoodie with drawstrings and a pocket, blue jeans, dark sneakers, and small yellow mittens (his grandma knit them).
  - **Proportions:** cartoon: an oversized round head (since 3 Nov 2026; the old "normal proportions" rule is retired).
  - **Catchphrase:** "Okay. Okay okay okay. Think, Mitts."
- **BISCUIT:** small brown rescue dog with a floppy ear, a wagging tail and a red collar with a gold "B" tag.
  - **Look:** cute and tidy, not scruffy.
  - **Rules:** **Biscuit never dies.** When Biscuit growls, danger is coming.
- **MRS. OKAFOR:** a tough 70-year-old neighbor with a stocked basement. She's from the original nuke script and hasn't appeared in the cave series.
- **THEO:** a stranger who's been trapped in the cave for weeks; friend or threat? In Part 2 he appears only as a pale figure in the tunnel mouth (stick figure, pale head, one dot eye, no headband).

## World and lore

1,204 days after the bomb. The world is quiet, green and dangerous: overgrown, foggy and grey-skied. The nuke was the origin event (an early script in `CHANNEL_KIT.md`).

## Current series: Dead City (7 parts, 2–3 min each)

The user asked on 4 Nov 2026 for a zombie series in the city, picking up from the cave finale: **7 episodes of 2–3 minutes** (this overrides the 25-part / 60–70 s defaults for this series), made with the new animation skills (`/stick-figure`) plus a map (`/map-route`). Plan, rules of "the Pale" (zombies: see badly, hear everything, faster in the dark), captions and build notes: `mitts-survives/dead-city/DEAD_CITY.md`. Goal: Mrs. Okafor's basement, 3.1 km across the city, before dark (clock widget counts **DARK IN**).
- **Part 1 "The Streets"** (4 Nov, 2:28 with the new voice): vote **RUN or HIDE**; **RUN won**. `dead-city/part1_the_streets.mp4`.
- **Part 2 "The Pharmacy"** (5 Nov, 2:13): alley, pharmacy, Theo's cut, the pharmacist Pale behind the counter. `dead-city/part2_the_pharmacy.mp4`.
- **No more votes (user, 5 Nov):** from Part 2 on, the end card is the YouTube plug (`engine/endcard.js` `ytEndCard`: "WATCH THE FULL STORY ON YOUTUBE @mitts_survives", "PART N+1 OUT NOW" / "THE END"), with the line "What happens next? Watch the full story on our YouTube channel, Mitts Survives." Story choices are ours (they SNEAK past the pharmacist).
- **Parts 3-7** (5-6 Nov, all 2:00-2:10, each with a `/map-route` progress map): 3 "The Bridge" (night falls, the girder), 4 "The Signal" (Theo hangs, police-car radio, "We can see you"), 5 "Theo's Secret" (burned bus, he woke them in the cave), 6 "The Door" (Mrs. Okafor's knock, "Not him", the pounding), 7 "Dawn" (basement siege, sunrise, THE END). Videos `dead-city/partN_*.mp4`. **The series is finished.**
- **Long YouTube cut:** `source/make_long.sh out.mp4` renders every part WIDE (`?wide=1`: 1920x1080, the portrait composition in the middle with the scenery drawn on to the sides, no blur, no part tag) and cuts each part at its end card. Chapters are written next to the output. All sets are drawn x -2600..3800 so wide frames have scenery; keep that for new sets.
- **Names/descriptions** for all videos: `dead-city/VIDEO_TITLES.md`.
- **Voice gotcha:** `tts_cb` only trims after the last heard word when the take transcribes cleanly (an unusual name like Okafor got cut to "Mrs. Op" before). Container restarts kill background jobs: re-run `build_audio.py` (cached clips are reused) and the renders.
- **Length tip:** if a script voices under 2 min, add story beats (not slower reads). Insert new lines only at the end of a scene's list, or renumber `vo_cb/NN_M.wav` + the `vo_cb/words.json` keys, because clips are cached by scene/line index.
- **Engine:** `dead-city/source/` (canvas engine adapted from the `/stick-figure` skill). Mitts stays in **side profile** (`person({kind:'mitts'})` in `engine/cast.js`, same outfit and colours as before), Biscuit `biscuit()`, Theo `kind:'theo'`, zombies `kind:'pale'`, Mrs. Okafor `kind:'okafor'` (white head, grey bun, round glasses, maroon cardigan). Captions are word-timed (faster-whisper), lowercase Poppins Bold; Theo's lines in pale italic quotes.
- **Voice (since 4 Nov 2026): Chatterbox TTS** (`pip install chatterbox-tts`, CPU, ~6× slower than real time), cloned from ~10 s references of the old Kokoro voices in `dead-city/source/voices/` (`narrator_ref.wav` = `am_michael`, `theo_ref.wav` = `bm_lewis`), so it's the same narrator, with a more human, emotional delivery. The user asked for a more engaging, human voice with the **script unchanged**. `zaudio.py` maps each line's speed mark to Chatterbox delivery (`cb_style`: fast = panic, slow = ominous), trims trailing noise after the last word, and re-rolls any clip that doesn't transcribe cleanly (`DC_SEED=n` re-rolls with new seeds). `DC_VOICE=kokoro` switches back. Still whole sentences per clip, and no phase-vocoder pitch shifting. Keep sound effects from starting under key words (e.g. the car alarm starts after "goes off").

## Editing style (user's reference, 6 Nov 2026)

Cartoon, **quick but clean transitions**: one simple stage, no hard cuts; scenes change by in-shot transformations (shatter into flat shards, pop/bounce entrances with overshoot, fast zoom match-cuts on a fixed centre, diagrams and pointer lines that build beside the character), a new illustrated beat every 0.5-1.5 s synced to the words, transitions 0.2-0.35 s with no blur, shake or flashes. Full breakdown: `mitts-survives/EDIT_STYLE.md`. Use it for every new video (story parts and Mitts Explains); channel rules (characters, voice, clock, captions) still apply.

## Mitts Explains skill (6 Nov 2026)

**HOUSE STYLE = REF 3 (user, 11 Nov: "make the /mitts-explains skill do THIS exactly. Perfect!").** After a frame-by-frame read of a "Let's make the Sun 30% cooler" short, the 11 s Mitts preview `mitts-explains/ref3_whatif/preview_ref3_whatif.mp4` ("What if the Earth spun twice as fast?") was approved. It's now the skill's default: flat vector with no outlines; navy-violet glow scenes alternating with cyan-sky world scenes; a gradient 3D title card carrying the question; pill labels; counting gauges; speech-bubble gags; small shadowed sentence-case captions; zoom-through / inset-circle / wipe / pan transitions (still no plain cuts); a light music bed; the Fable voice. The kit is `.claude/skills/mitts-explains/engine/r3.js`, and `ref3_whatif/` is the template. This overrides the older sunset stage, word-pop outlined captions and "no pill tags" notes below.

**V2 = 1:1 copy (user, 11 Nov, on Fable: "Make a 1:1 copy of the style, dont use square shaped objects, 90 seconds... disregard my hook and other things").** `mitts-explains/ep4_spin/` ("Let's make the Earth spin twice as fast", ~90 s) is now the template: circles/capsules/blobs only (no boxes, cards, signs, square props), new round `mittsR()`/`biscuitR()` characters, Outfit type with outlined captions, a contour-banded real-coastline Earth, `beach()`/`meadow()`/`space()` worlds, reference-style one-line hook, a more expressive Fable read (.85/.3; the user called the earlier read monotone). Details in the skill. Ep3 (`ep3_fastspin/`, same topic, V1 look) is superseded.

**Detail pass (user, 11 Nov: "Add more detail to every frame so the graphic is stunning. Have way more texture and a sense of layering", Kurzgesagt long-form as the reference).** Ten Kurzgesagt videos were studied through YouTube's preview frames (the streams can't be downloaded in the cloud session); notes in `.claude/skills/mitts-explains/ref/KURZGESAGT_NOTES.md`. The kit now builds every scene from depth layers (pale hazy far layers, dark foreground leaves or rocks, parallax drift), textures every surface (specks, patches, a globe with sea mosaic, biome specks, cloud banks and night-side city lights), lights characters from one side with cast shadows that follow the Sun, and finishes each frame with `postFx()` (bloom, vignette, grain). Ep4 was re-rendered with it (same narration).

**Ep5 + rules (11 Nov):** "How does the Sun actually make all of its energy?" (`mitts-explains/ep5_sun/`, 9 min, landscape 1920x1080 for YouTube) is the style the user called "EXACT". The user voices long-form videos themselves (re-recording ep5 on a better mic; pipeline in `.claude/skills/mitts-explains/engine/own_voice/`). Galaxies must look like `.claude/skills/mitts-explains/ref/R4_galaxy.webp` (kit `galaxyR()`). **Every new style request goes into `/mitts-explains` (SKILL.md + kit) immediately** (user's rule). Next scripts ready to record: `ep6_sleep/SCRIPT.md` (biology: stop sleeping) and `ep7_moon/SCRIPT.md` (the Moon disappears). Scene-by-scene mind maps (worlds, new kit pieces, picture + gag + transition per scene, sound, fact checks): `ep6_sleep/PLAN.md`, `ep7_moon/PLAN.md`. Ep5's frames (with the approved galaxy) are ready; only the voice is missing (user re-records 12 Nov).

**Mitts Explains posting caption (user, 10 Nov):** two lines only: `<hook line> 😨` then `#explained #science #<topic> #learnontiktok #fyp` (e.g. "This is what 3 days without water does to you 😨" / "#explained #science #humanbody #learnontiktok #fyp"). This replaces the Part/vote caption format for this channel.

**Illustrations must be correct (user, 10 Nov):** "cartoon" doesn't mean unrealistic; errors like plate boundaries not rotating with a spinning Earth "scream AI". Real shapes/proportions/positions/motion, things attached to an object move with it, real geo data for globes (see the skill).

**Hooks (user, 11 Nov):** just ask the question the video is about ("Why do earthquakes happen?"), no dramatic teaser hooks. The caption's first line is that question too.

**Fill the frame (user, 11 Nov):** the biggest issue is empty space. Never put shapes/diagrams on an empty background (ep2's friction blocks on navy were the bad example; the full-frame detailed globe was the good one). Build a detailed scene around every diagram and fill the frame (rules in the skill).

**Not a survival channel (user, 10 Nov):** Mitts Explains covers all sorts of topics (science, space, the body, tech, money, history, how things work). Channel kit (bold yellow pop pfp + banner, bio): `mitts-survives/mitts-explains/brand/`.

**Latest (6 Nov): NO stickman style for Mitts Explains.** The user wants the art itself to be very similar to their two references (or a combination): a flat-vector Mitts with a real body and face like Ref A, with Ref B's Kurzgesagt-like polish (gradients, glow, highlights, particles). Keep his identity (headband, olive hoodie, mittens, Biscuit). The full art bible (palettes, shapes, faces, captions in a dark translucent box like the references, which overrides the outlined-caption rule for this format) is in the skill. Ep 1 (dehydration, 2:48) was finished and sent on 7 Nov. **The user prefers that first version's voice/tonality** (9 Nov: "Tonality is worse than it was in the first vid. Just get the old one back" after the per-line-style re-voice and later edits); the first version was rebuilt from commit `ab2cd78` and re-sent. Don't use the per-line `STYLES` re-voice again unless asked; see `mitts-survives/mitts-explains/ep1_dehydration/RESUME.md`.

**Use `/mitts-explains` (`.claude/skills/mitts-explains/`) for every Mitts Explains video.** The user sent two reference shorts (a flat-cartoon chemo story and a glowing space explainer) and wants a style "almost identical": Mitts framed BIG, no hard cuts, transformations in place (bursts, pop-ins, zoom match-cuts, morphs, split screens, pulsing arrows), labels/charts building on the spoken word with red pointer lines from his body. The setting doesn't matter to them. `/cartoon-breakdown` is only a helper for one beat, not the engine. Narrator: a warm, human-sounding **British** voice (user: "capturing, sounds human", then "a british accent could help"): Chatterbox cloned from a Kokoro `bm_fable` reference (`dead-city/source/voices/british_ref.wav`; the user picked Fable over George and Daniel), warm settings (exaggeration .6, cfg .4), -1 semitone resample. Other samples sent: bm_george, bm_daniel; the American built-in voice is `human_ref.wav`. Rejected for this: the am_michael clone (not deep/human enough), a deep Kokoro am_onyx clone (synthetic). Episode 1 (dehydration, ~3 min) is in `mitts-survives/mitts-explains/ep1_dehydration/`.

## Mitts Explains (idea, 6 Nov 2026)

The user wants an educational spin-off in which Mitts explains how things work, combining `/stick-figure` with a cartoon `/breakdown`-style exploded view. Start it as a series on the main channel. Nothing has been built yet. The full plan, format and pilot idea ("What's actually inside a gas mask?") are in `mitts-survives/mitts-explains/MITTS_EXPLAINS.md`. Read it before making any Mitts Explains video.

## Previous series: Trapped in a Cave (15 parts)

The full plan and scripts are in `mitts-survives/cave-series/CAVE_SERIES.md`. **Every part ends with a viewer vote**, and the next part opens with a recap saying "You voted X".

**Part 1, "The Storm"** (`part1_the_storm.mp4`, about 70 s, done)
- What happens: an acid storm drives them into a cave and the entrance collapses. The flashlight is at 12%, and there are fresh footprints.
- Vote: **FOLLOW or STAY**. We assumed FOLLOW won.

**Part 2, "The Camp"** (`part2_the_camp.mp4`, about 63 s, done)
- What happens: they follow the tunnel and Mitts scratches arrows on the wall. They find a camp with a sleeping bag, cans, a backpack, **41 tally marks** and a journal: "Day 41. Don't drink from the black pool. Don't follow the—". The lantern is still warm. Biscuit growls behind them, the flashlight catches a pale figure, and the battery drops to **9%**.
- Vote: **HIDE or CALL OUT**.

**Part 3, "The Stranger"** (`part3_the_stranger.mp4`, about 69 s, done; HIDE won)
- What happens: they kill the light and hide behind a rock. The pale stranger lights the lantern, whispers to itself, takes the journal; Biscuit growls, Mitts holds his muzzle, the stranger freezes, then leaves deeper into the cave with the lantern. Light back on at **8%**: a canteen stained black. Cliffhanger: something scrapes in the tunnel behind them ("the stranger went the other way").
- Vote: **RUN or LOOK**. Posted via Metricool (before the user stopped auto-posting).

**Parts 4–6** were released the **same day** (30 Oct 2026; only Part 4 was auto-posted, at 14:00 Sofia. Parts 5 and 6 were sent to the user to post themselves). LOOK won Part 3's vote. The user chose: **only Part 6 has a vote**; Parts 4 and 5 end on "TO BE CONTINUED · PART N TODAY" (the no-vote end card in `part4.js`, used when `vote` is null).
- **Part 4, "Water"** (`part4_water.mp4`, ~67 s): the scrape was a cave rat; thirst; the black pool chamber; clean drips caught in his mittens. Cliffhanger: Biscuit drinks from the black pool. Battery 8% → 7%.
- **Part 5, "The Squeeze"** (`part5_the_squeeze.mp4`, ~66 s): Biscuit seems fine; a low gap with moving air; Mitts gets stuck, exhales, inches forward. Cliffhanger: the flashlight rolls away and flickers. 6%.
- **Part 6, "Lights Out"** (`part6_lights_out.mp4`, ~61 s): 3-2-1… dead (0%). Hand on the wall, following Biscuit's tag jingle. Theo's voice (Kokoro `bm_lewis`, pale italic quoted captions): "Don't move." "You're standing on the edge." A pale face watches. Vote: **OBEY or MOVE**.

**Parts 7–9** (31 Oct 2026, daily batch; OBEY assumed for Part 6's vote):
- **Part 7, "Theo"** (`part7_theo.mp4`, ~64 s): the lantern reveals the drop; Theo (thin, pale, six weeks trapped) knows a way out; Mitts shares water. Cliffhanger: Theo stares at Mitts's backpack. No vote.
- **Part 8, "The Deal"** (`part8_the_deal.mp4`, ~61 s): half the food for the way out; Biscuit growls at Theo; rationing. Cliffhanger: Theo whispers "Not yet. They're not ready yet." to nobody. No vote.
- **Part 9, "The River"** (`part9_the_river.mp4`, ~61 s): stepping stones across an underground river; Mitts slips in and goes under. Vote: **FIGHT or FLOAT**.
- Mitts now wears a **backpack** (`mittsB()` in `part7.js`). Theo is `strangerW()` (part3.js; options `eye`, `smile`, `mouth`, `carry` for his lantern) and `theoL()`/`lit()` (part7.js) for the lantern light.

**Parts 10–12** (1 Nov 2026, FLOAT assumed): Part 10 "Betrayal" (washed ashore, hypothermia, Theo gone with the lantern and all the food; Biscuit finds something), Part 11 "The Bats" (journal scrap "Don't follow the voice."; breeze; bats; something breathing), Part 12 "Flood" (rising water, ledge, Theo screaming for help). Vote: **SAVE or LEAVE**. No light now: dim green fungus (`fungusSpots()`/`greenDark()` in part10.js).

**Parts 13–15** (2 Nov 2026, SAVE assumed): Part 13 "Theo Again" (Mitts hauls Theo out of the flood; Theo apologizes and returns the food; grey light in a crack), Part 14 "The Chimney" (Biscuit zipped in the hoodie; climbing; a handhold breaks), Part 15 "Daylight" (Theo catches him; out into the rain; 16 hours underground; "You don't know what's down there now, do you?"; pale figures in the city; THE END). **The cave series is finished.** Full landscape YouTube video (13:10): sent to the user, not committed (95 MB); rebuild with `source/compile_series.py`.

**Next:** a new **25-part** series in the cartoon style, once the user picks the topic and asks for it (see `STATUS.md`).

**Rest of the guide (in `CAVE_SERIES.md`):**
4. Water
5. The Squeeze
6. Lights Out
7. Theo
8. The Deal
9. The River
10. Betrayal
11. The Bats
12. Flood
13. Theo Again
14. The Chimney
15. Daylight

Running threads: the battery draining toward 0%, Biscuit's growl, Theo, and one real survival tip per part.

**On-screen clock continuity:** Part 1 ends counting TRAPPED. Part 2 starts at TRAPPED 00:31:00 and counts at 20× speed, ending around 00:46. Part 3 starts at 00:47:00 (20×) and ends around 01:05. Parts 4/5/6 start at 01:06 / 01:27 / 01:48 (20×); Parts 7/8 at 02:09 / 02:30; Part 9 jumps to 14:00 (morning); Parts 10/11/12 start 14:22 / 14:43 / 15:04; 13/14/15 start 15:25 / 15:46 / 16:07, frozen at ESCAPED 16:09:21 in Part 15. Continue from there (clock base table in `part4.js`).

## Video format (follow for every part)

- **Size and length:** vertical 1080×1920, 30 fps, about 60–70 s.
- **Structure:**
  1. Hook, or a recap with a "YOU VOTED: X" stamp.
  2. Title card ("PART N" + title).
  3. Scenes.
  4. Cliffhanger.
  5. "YOU DECIDE" card with two vote buttons and "PART N+1 TOMORROW".
- **On screen:** a "PART N/15" tag, the **clock widget** at the top (the user asked for it for retention; it shows a countdown or TRAPPED timer), a battery icon in the cave scenes, and a yellow "MITTS TIP" box with one real survival tip.
- **Captions:** synced to the narration, white bold text with a black outline, broken at natural phrases.
- **Narration:** quick, clear, engaging, present tense, short punchy lines told like a trailer, in the style of the Instagram series @you.have.72hours.
  - **Voice:** Kokoro TTS, voice `am_michael`, **whole sentences per clip**. Speed about 0.9–1.25 per line: faster for panic, slower for ominous lines.
  - **Pitch:** vary it by at most ±1.5 semitones **only by the resample trick**: synthesize at speed/r, then `librosa.resample` from orig_sr=sr·r to target_sr=sr, with r = 2^(semis/12).
  - **NEVER** use phase-vocoder pitch shifting (`librosa.effects.pitch_shift`) or split sentences into separately voiced phrases with trimmed silence. The user said the voice was "broken" when we did that.
  - The user also rejected the robotic Piper voice and a monotone read.
- **Sound:** synthesized with numpy/scipy (drone, rain, thunder, footsteps, drips, heartbeat, growl, stingers, clock ticks). Finish with ffmpeg `loudnorm=I=-14:TP=-1.5:LRA=11`.
- **Proportions and grounding (user's rule, 4 Nov 2026):** "make sure everything is normal". Before rendering, check every still for: (1) **scale**: everyone on the same ground line is the same size, **zombies are people-sized**, Biscuit ≈ 0.42× a person, a car ≈ 0.8× a person's height (`CAR_K`/`DOG_K`/`ROAD(y)` in `dead-city/source/part1/shots.js`), doors and lampposts taller than people, and things further back are smaller, never bigger; (2) **grounding**: feet, butts and bodies sit on the surface they're on (slopes included). Nobody floats in the air, no scenery bits float off their surface, legs never poke through shoes, and hands that touch something (a car, a tag) actually touch it; (3) nobody's face sits under the caption band (y 1250–1420) or off the frame edge.
- **QA before sending:** render stills to check scenes (including the proportions checklist above), then transcribe the final audio with faster-whisper (`base.en`, pass decoded samples, not a file path) to confirm every line is intelligible.

## Captions for posting (user's rule)

Exactly this format, **one caption per video, no separate titles**:
```
<Hook headline> 😨 | Part N/15 | <VOTE A> or <VOTE B>? comment below 👇
#fyp #stories
```
The examples for Parts 1–2 are in `youtube/POSTING.md`. Add each new part's caption there and in `CAVE_SERIES.md`.

## How the videos are built

The pipeline is Parts 4–9: `mitts-survives/cave-series/source/part4/` … `part9/`.
- `source/audio_common.py`: shared Kokoro TTS (resample pitch trick), caption chunking, the `Mix` class (voices SCENES, writes `timeline.json` with `part`/`voted`/`vote` and `audio.wav`), and reusable sounds (`click`, `step`, `scrape`, `growl`, `sting`, `heartbeat`, `drips`, `ticks`, `jingle`, `lap`, …). A line is `(text, speed, semis)` or `(text, speed, semis, voice)` for a character voice.
- `partN/build_audio.py`: that part's SCENES + its sound design, using `audio_common`.
- `partN/scene.html`: the shared drawing code (`mitts()`, `dog()`, `darkness()`, captions, `tipBox`, `battery`, `clock`, the vote `end` card), then loads every earlier part's JS by relative path (`../part2/part2.js`, `../part3/part3.js`, …) and finally its own `partN.js`, so recaps can reuse earlier scenes. `part4.js` holds the no-vote end card and the shared clock override (bases per part in a table: add the new part there).
- `partN/render.js`: `node render.js stills 1.5,9,…` or `node render.js video out.mp4` (uses `../bg_city.svg`).
- **For the next part N:** make `source/partN/` the same way (scene.html loading ../part2 … ../part(N-1) then partN.js), add N to the clock base table in `part4.js`, write SCENES, set `part=N`, `voted`, `vote`. Handy helpers: `titleCard()`, `stamp()`, `prevTag()`, `ledgeLit()` (part7.js), `tunnelLit()`, `zoomAt()` (part8.js), `riverBg()`, `hops()` (part9.js).

**Tools to set up in a fresh cloud session:** ffmpeg and Playwright Chromium are preinstalled.
```
pip install kokoro-onnx soundfile librosa scipy faster-whisper
# Kokoro model files (save to /tmp/claude-0/tts/, the path the scripts use):
https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```
The banner's alt "letters" version uses the Nunito font (Google Fonts), downloaded to `/tmp/claude-0/fonts/Nunito.ttf`.

## Files

| Path | What it is |
|---|---|
| `mitts-survives/CHANNEL_KIT.md` | Brand, cast, art style, lore, and the original nuke Part 1 script |
| `mitts-survives/pfp.png` / `pfp.svg` / `pfp_source.py` | Profile picture and its generator |
| `mitts-survives/cave-series/CAVE_SERIES.md` | 15-part plan, vote paths, Part 1 and Part 2 scripts |
| `mitts-survives/cave-series/part1_the_storm.mp4` … `part15_daylight.mp4` (+ `cave_series_full.mp4`) | The finished videos |
| `mitts-survives/cave-series/source/` | Video build code (Part 1 at the top level, then `part2/` … `part6/`, `audio_common.py`) |
| `mitts-survives/youtube/POSTING.md` | YouTube bio, keywords, captions for each part, posting tips |
| `mitts-survives/youtube/banner.png` (+ source) | Channel banner |

## Art style: cartoon (default from 3 Nov 2026)

The user sent a style reference (a TikTok cartoon: thick bold outlines, flat vivid colours, big round heads, big expressive eyes) and said **"use this style from now on."** `source/cartoon.js` is the style: it redraws Mitts, Biscuit and Theo (bigger round heads, big white eyes with pupils and highlights, open cartoon mouths, brows) and post-processes every frame (outlines ×1.45, flatter rock texture, more saturated colour). **Every new video must be rendered with it** (inject `cartoon.js` after `scene.html` loads, as `source/render_cartoon.js` does, or fold it into the new series' drawing code). This **replaces** the old "normal proportions, dot eye" look in the character notes above; outfits and identities stay the same. Don't copy anything from the reference except the style.

The whole cave series was re-rendered in this style: `render_cartoon.js <partDir> <original.mp4> <out.mp4>` (reuses each part's audio) → `cave-series/cartoon/` (git-ignored, ~180 MB), and `compile_series.py <series_dir> <out> cartoon/` → the full landscape cartoon video (13:10, sent to the user 3 Nov).

## Feedback history (what the user liked and rejected)

- **Profile picture:** they rejected minimalist, then too dramatic (a nuke-explosion portrait). Settled on the Beanie-like simple stick figure in profile, with the headband, the clothes and a cute Biscuit sitting close, in a bright overgrown city with a grey, foggy sky.
- **Mittens:** fixed so they're aligned with the arms and small.
- **Voice:** they rejected the robotic Piper voice and a monotone read; they want quick, clear and engaging. The phase-vocoder version came out "broken".
- **Retention:** they wanted the clock on screen.
- **Proportions (4 Nov):** in Dead City Part 1 v1 the zombies were much bigger than the people, cars were toy-sized, and the hill slide had everyone floating in the air. The user asked to fix it and to always check for this kind of mistake (see the checklist under Video format).
- **Clean shapes (4 Nov):** the user called small dark triangles on the zombie/Theo shirts (rip marks + a zigzag hem) "rendering errors". Keep clothes as clean flat shapes, with no tiny decorative bits that look like glitches at phone size.
- **Feet and dirt (4 Nov):** the user spotted mud patches floating in the sky on the hill slide and legs poking through the shoes. Fixed: scenery bits (dirt, rocks, weeds) are placed only ON their surface, and legs stop at the ankle inside a shoe that covers the leg end (`drawLeg` in `engine/cast.js`). When checking stills, zoom in on feet, shoes and small scenery.
- **Part 2 fixes (5 Nov):** shoes looked weird (rotated the wrong way: now flat on the ground, toes up only when a leg points forward, toes trailing when a running leg is in the air; low sneaker shape with a light sole); the road ended mid tracking shot (streets/skylines now extend with the camera: never move the camera past the drawn scenery); the narrow alley "looked shit" (now has brick joints, barred windows, fire escape, pipe, cables with laundry, vines, trash, dumpster); Biscuit's sit looked distorted (now rump on the ground, straight front legs); the pharmacist had "3 hands" and wrong layering (a character behind a counter is drawn AFTER the counter, clipped above its top, with only its own hands on the edge). Check every new location for enough detail, count hands/limbs, and check layering when something is behind furniture.
- **Banner:** they rejected a text-heavy banner and the cave banner; they want it like Beanie's channel banner, uncropped on mobile.

## No schedule (since 3 Nov 2026)

The user cancelled the daily routine: **don't auto-create videos, don't schedule anything, and don't send push notifications.** Only make videos when the user asks in chat, and send them with `SendUserFile` plus captions. `mitts-survives/STATUS.md` still tracks the next part, the vote log, the series length (**25 parts** for every series after the cave one) and the next-series topic. When a series ends, still make the full landscape YouTube video with `source/compile_series.py`.

## Posting: the user posts manually (no Metricool)

**Don't auto-post or schedule anything.** On 30 Oct 2026 the user said: "Don't auto post. There's no engagement. Delete metricool and send me the vids." Deliver each finished video with `SendUserFile` plus its caption (format above) and let the user post it themselves.

History: Parts 3 and 4 were auto-posted via Metricool (brand `7737790`). Parts 5 and 6 were switched to Metricool drafts (the Metricool tools can't delete posts) and were never published.

## Animation skills (installed 4 Nov 2026)

Six skills from `artemnovitckii/claude-animation-skills` (MIT, code reviewed: no hidden network or credential use) are in `.claude/skills/` and load in every session: `/stick-figure`, `/zach-d-films`, `/graph`, `/map-route`, `/breakdown`, `/minimalistic-graphics`. Their shared kit is in `.claude/kit/` (the skills find it at `<skill>/../../kit`).
- **`/stick-figure` is the useful one for Mitts:** a canvas engine with big-head cartoon stick people, thick ink outlines, whip transitions and shot-by-shot timing (`engine/template/web/chars.js` `drawStick`, `env.js`, `main.js`). Mine it for rigs, transitions and camera moves for the next 25-part series. **Our channel rules still win:** Mitts/Biscuit designs, `am_michael` voice with the resample pitch trick, our caption format, clock, vote card.
- **Cloud sessions:** don't run `kit/setup.sh` (it runs `playwright install`). The preinstalled Playwright works as is: run `node .claude/skills/stick-figure/engine/tools/render.js stills 1.5,9` from a reel folder without setting `NODE_PATH` (tested 4 Nov). `make.sh` wants `kit/.venv`; for a full build, make it with `python3 -m venv --system-site-packages .claude/kit/.venv` after the usual pip installs, plus `sherpa-onnx` and the Parakeet model in `.claude/kit/models/` for word timings (or time captions with faster-whisper instead).
- **Cloud setup that worked (4 Nov):** in `.claude/kit`: fetch `vendor/gsap.min.js` (URL in `setup.sh`), `npm install --no-save three@0.169.0 @fontsource/montserrat@5.1.0`, then replace `node_modules/playwright*` with symlinks to `$(npm root -g)/playwright*` (the preinstalled one). HyperFrames runs via `npx hyperframes@0.8.34`. The 3D ones need `GL=swiftshader` for `/zach-d-films` (~2 s/frame; render at 15 fps and upsample). `pip install soundfile` for `audio.py`.
- **`/cartoon-breakdown` (made 6 Nov 2026, our own):** a 2D spin-off of `/breakdown` in the `/stick-figure` cartoon style: flat colours, thick ink outlines, everything rounded (the user asked for no sharp edges), parts pop apart with bounces, curvy leaders to rounded numbered cards, a pointing stick figure, a battery with a face, synthesised cartoon SFX. Any flat layered object via `parts` (kinds glass/screen/frame/board/battery/back/plain, `shape` presets or `[w,l,r]`). 2D canvas + Playwright + ffmpeg, no WebGL/HyperFrames, ~12 s per render: `python3 .claude/skills/cartoon-breakdown/build.py spec.json [--snap 1.35,4.0]`.
- All six were previewed on 4 Nov (Mitts-themed graph, minimal, map, breakdown + the two bundled examples) and sent to the user.

## YouTube agent skills (installed 4 Nov 2026)

Eleven `yt-*` skills from `Jakeschincariol/youtube-agent-skill` (MIT, code reviewed: stdlib-only Python, no network, nothing publishes) are in `.claude/skills/`: `/yt-script` (hooks scored by `hookscore.py`), `/yt-package` (title + thumbnail lint, `title.py`), `/yt-seo`, `/yt-shorts`, `/yt-chapters`, `/yt-edit`, `/yt-retention`, `/yt-viral`, `/yt-plan`, `/yt-audit`, `/yt-comment`. They read an optional voice profile at `~/.claude/youtube/voice.md`. **Our channel rules still win** (caption format, no auto-posting, no schedule).

## Stream VOD → Shorts (user's Geometry Dash streams, 4 Nov 2026)

The user is also a **Geometry Dash streamer** and wants their stream VODs auto-edited into Shorts (faster-whisper transcript → `/yt-edit` cut list + `/yt-shorts` picks + game-audio moments like near-misses, deaths at high %, completions → ffmpeg).
- **Short layout (1080×1920):** crop regions from the stream and stack them: **handcam** on top (~700 px, it's important to them), **gameplay** in the middle, full 16:9 and never cropped tighter (1080×608), and a **chat** slice at the bottom (~600 px, zoomed to be readable). Get the crop coordinates from a frame of the VOD and reuse them if the layout is fixed. Send a still of the stacked layout for approval before cutting clips.
- **Subtitles:** whenever the user is talking, put word-timed subtitles **on the gameplay** section.
- **German → English:** when the user speaks German, the subtitles are always in **English**. Transcribe with faster-whisper (language detected per segment, `medium`/`small` model for German), translate the German segments to natural, casual English yourself (keep gamer slang, don't go stiff), and time each translated line to its segment. English speech stays as is.
- Also offer a tightened full VOD (dead air cut). Deliver with `SendUserFile`, no auto-posting.

## Web design skills (installed 5 Nov 2026)

Seventeen skills from `emilkowalski/skill` (MIT, Markdown only: no scripts and no network use) are in `.claude/skills/`. They're for making websites that look hand-crafted, not AI-made:
- **Design and polish:** `/emil-design-eng` (UI polish philosophy), `/apple-design`, `/mobile-native`, `/break-ui` (stress-test with worst-case data), `/prototype` (several variants behind a picker; manual only), `/pick-ui-library` (manual only).
- **Motion:** `/animate`, `/choreograph`, `/animation-performance`, `/animation-vocabulary`, `/find-animation-opportunities`, `/improve-animations`, `/remove-animations`, `/review-animations` (manual only), `/animate-expo` (React Native).
- **Other:** `/ask-sonner` (toasts), `/write-swift`.
Use them for any website or web UI work. More website skills are coming from the user.
