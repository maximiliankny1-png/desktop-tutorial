# Mitts Survives: project memory

This repo holds **Mitts Survives**, a TikTok / YouTube Shorts / Reels channel of animated stickman survival stories, inspired by **Beanie Survives** (TikTok @beaniesurvives, YouTube @BeanieSurvives). Everything lives in `mitts-survives/`, merged into **`main`**. For new work, use a working branch and merge it into `main` when it's done, so the next session sees it. Commit and push after every change.

The user is the channel owner. They write short, casual messages and want finished, ready-to-post results, not options. Make sensible calls and deliver; only ask when it's genuinely ambiguous.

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
- **6 Nov edit pass (user feedback on the long cut):** alley redone (perspective brickwork, wall lamps, vents, crates, wet ground, graffiti), zombies always face the way they run (`check_dir` idea: compare each Pale's x over a shot with its `flip`), people 1.3x bigger on streets (`PEOPLE_K` in `engine/lib.js` scales `ROAD`), the wide cut is zoomed in (`KW` .74 in `main.js`, the 1080x1460 middle band; HUD/captions/maps/cards keep the full-frame mapping via `FULLFRAME`), basement `stairY` fixed (was one step too low) + `stairYs` for walking, the shelf now covers the door with three bolts (`barricade()`, `SHELF_X`), the push is a chain (`chainArms`). Reels (Parts 2-7, 1080x1920) end with "THE FULL VIDEO IS ON OUR YOUTUBE CHANNEL @mitts_survives". The long cut drops each part's recap ("last time"), title card and end card (`render.js keep`), encoded crf 18. `audio.wav` per part can be re-extracted from the committed part mp4s (no re-voicing needed).
- **Names/descriptions** for all videos: `dead-city/VIDEO_TITLES.md`.
- **Voice gotcha:** `tts_cb` only trims after the last heard word when the take transcribes cleanly (an unusual name like Okafor got cut to "Mrs. Op" before). Container restarts kill background jobs: re-run `build_audio.py` (cached clips are reused) and the renders.
- **Length tip:** if a script voices under 2 min, add story beats (not slower reads). Insert new lines only at the end of a scene's list, or renumber `vo_cb/NN_M.wav` + the `vo_cb/words.json` keys, because clips are cached by scene/line index.
- **Engine:** `dead-city/source/` (canvas engine adapted from the `/stick-figure` skill). Mitts stays in **side profile** (`person({kind:'mitts'})` in `engine/cast.js`, same outfit and colours as before), Biscuit `biscuit()`, Theo `kind:'theo'`, zombies `kind:'pale'`, Mrs. Okafor `kind:'okafor'` (white head, grey bun, round glasses, maroon cardigan). Captions are word-timed (faster-whisper), lowercase Poppins Bold; Theo's lines in pale italic quotes.
- **Voice (since 4 Nov 2026): Chatterbox TTS** (`pip install chatterbox-tts`, CPU, ~6× slower than real time), cloned from ~10 s references of the old Kokoro voices in `dead-city/source/voices/` (`narrator_ref.wav` = `am_michael`, `theo_ref.wav` = `bm_lewis`), so it's the same narrator, with a more human, emotional delivery. The user asked for a more engaging, human voice with the **script unchanged**. `zaudio.py` maps each line's speed mark to Chatterbox delivery (`cb_style`: fast = panic, slow = ominous), trims trailing noise after the last word, and re-rolls any clip that doesn't transcribe cleanly (`DC_SEED=n` re-rolls with new seeds). `DC_VOICE=kokoro` switches back. Still whole sentences per clip, and no phase-vocoder pitch shifting. Keep sound effects from starting under key words (e.g. the car alarm starts after "goes off").


## Feature episode: The Haven (9 Nov 2026, v6 10 Nov 20:22, 16:9, 1440p)

User asked (9 Nov) for one 16:9 YouTube video (19-22 min) continuing the story in the new **"Lamplight"** style (flat outline-free characters, gradients/glow, grain, cream rule cards, pill-highlighted captions; style study in `mitts-survives/style-test/`), with Chatterbox voices: narrator, Theo, Mrs. Okafor, Dr. Pell kept, a NEW unique Mitts voice (`haven/voices/mitts_ref.wav`), then a visual + gravity QA pass. Everything is in `mitts-survives/haven/`: `script.py` (scenes/lines/acts) -> `voice.py` (Chatterbox + Whisper check, cached `vo/`) -> `timeline.py` -> `engine/` (cast, sets, cards, director) -> `sound.py` -> `make.sh out.mp4` (chunked render cached in `seg/`; delete only affected `seg/cNNN.mp4` to re-render, 80 s per chunk). QA: `node render.js lint 2` + `python3 lint.py lint_full.json`, `python3 qa.py video.mp4` (transcript match + per-speaker pitch). **Environment:** Python 3.12 venv `/opt/cbenv` (activate before voice.py / make.sh); `kokoro-onnx==0.4.9`. Title, description, chapters, tags: `haven/YOUTUBE.md`. Video (369 MB) is not committed; rebuild with `make.sh`.
Spacing rule: walking acts keep T=M-250, O=M+260, B=M+110; a `sit`/`lie` act with a target does not walk (use `walk` then `sit`, ideally on a shot cut).
**v5 (10 Nov, 20:09) after user notes:** rig rewritten in `engine/cast.js` (`human()`: straight legs, knees forward/elbows back IK, inverted-pendulum walk, real sit/bed/chair/lie poses), Theo one mouth + new hair, Okafor's cane one stroke, Biscuit redesigned. Dialogue lines use a steady `talk` two-shot (no whips, rotation or shake) and characters face their listener (`listenerOf`). `cam="at X Y Z"` = fixed camera; `off` pose / `hide="P"` remove a character from a shot. Cold open is the dawn street (story), tunnel has a lit entry/exit, schoolyard has no stray props, the field is one lawn with a still crowd shown only when narrated, clipboard insert, no nurse, depot detailed (tank, pump, cans, sleeping Pale), campfire at night, Theo shown in the radio room, and a radio-room cliffhanger (the Pale whisper "X" voice, generator turned off, lights die; end card "WHO TURNED OFF THE LIGHTS? / NEXT: THE ROAD TO THE SEA"). Pose sheet `tools/poses.html`, `node tools/shot.js`, `node tools/dbg.js <frame>`.
**v6 (10 Nov, 20:22, 2560x1440) after user notes:** flash-forward cold open (stadium at night, lights dying, the Pale outside, the radio whisper, "ELEVEN HOURS EARLIER"); facing is event-based (`S.face`: a character only turns when it walks, is placed, or to face its conversation partner; no idle spinning); walk/run by speed (`SPEED` in body heights/s; `act "M:walk 850 @2"` = arrive at the start of line idx+2; `M:face -1`; line `place="M:-420"`; `hide` works without `set2`); no zoom drift anywhere (no push-ins, static reveal/shadows/inserts) and only fades/iris between scenes; every character shows the line's mood (`faceFor`/`MOODFACE`: raise/tilt brows, wide/half eyes, smile/grin/frown/open mouths); hands can `reach` a world point (pump crank, oil bottle); detailed basement stairs + bolted door; taller collapsed highway; smaller sleepers further back in the underpass and depot; new stadium exterior (`stadiumBuilding`, containers + buses, ring of light, `horde`, `lone`, `lightsOut`); inserts `backpack` (Mitts's walkie) and `bigradio` (Haven base station). **All future videos: 1440p** (superseded 24 Nov: now 1080p, `SS = 1`; render at logical 1920x1080 with `setTransform(SS,...)`). **v7 (10 Nov) after user notes:** Biscuit's collar is a band across a drawn neck (`neck()`/`tag()` in `biscuit()`, never sticks out, tag text un-mirrored); Mitts is drawn last among figures on the same ground line so his headband tails never get covered; bakery shopfront on the street (building b=3, door x 1215) with a wide shot; infirmary/generator/radio rooms detailed (lights, monitor, cabinet, trolley; cage lamps, fan, control panel, hazard stripes; shelf of sets, FREQ LOG board, battery bank, filing cabinet, cot); the radio-room mast is clipped to the window; gen-room walk spacing M 560 / P 1000; campfire Biscuit lies at Mitts's side (line re-voiced). Deliverables must stay under 400 MiB (make.sh encodes at 2200k).
**v8 (11 Nov, 20:27):** the cold open starts on the danger at frame one (horde + dying floodlights, hit sting, then the radio whisper over a scared Mitts and Biscuit). YouTube thumbnail + 7 TikTok covers in `haven/thumbs/` (`tools/frames.js` clean HUD-free frames at any SS, `tools/thumb_specs.py`, `tools/thumbs.js`). TikTok: **8 parts, each under 3:00** (user rule, 13 Nov; cliffhanger cuts, `tools/tiktok.py` asserts the limit) at 1440x2560 (16:9 video on black, title above, "FOLLOW FOR PART N+1" below) via `python3 tools/tiktok.py <video> tiktok/`; titles, captions and 8 covers in `haven/TIKTOK.md` / `thumbs/`. Keep 1440p for everything (superseded 24 Nov: 1080p).
**Thumbnail style (user, 11 Nov):** illustrated comic-poster look from the user's reference (sunset ruins with vines, rubble, green hill with yellow rim light, thick black ink outlines on everything, big condensed yellow Anton headline with black stroke at the top, red "PART N/7" pill on covers). Made by `haven/tools/poster.html` (painted scenes + engine characters with an edge-ink pass and silhouette outline) -> `node tools/posters.js <outdir> [names]`; font `tools/fonts/Anton.woff2`. Use this style for all future thumbnails. **Profile picture and banner** were redone in this style on 12 Nov, then redesigned from scratch the same day when the user said to forget the old pfp/banner rules (`posters.js <outdir> pfp,banner`: pfp = Mitts close-up against a huge sunset sun with Biscuit on a ledge; banner = rooftop at dusk with the MITTS SURVIVES logo, still inside the 1235x338 safe area). The older pfp/banner notes at the top of this file are superseded; the channel description was rewritten for the current lineup (in `youtube/POSTING.md`).

## Feature episode: The Road to the Sea (23 Nov 2026, 20:53, 16:9, 1440p)

Continues The Haven cliffhanger. User asked for the **new elevated style** (style-test2: character rim/shade light, long cast shadows per scene `LIGHTS`, dust/beams/embers atmosphere, flashlight darkness, bloom + warm/cool grade, 2-sample motion blur) and **smoother motion** (pose blends, eased walks, turn animation). Everything in `mitts-survives/road/` (pipeline copied from `haven/`: `script.py` -> `voice.py` (reuses identical `../haven/vo` clips) -> `timeline.py` -> `engine/` -> `sound.py` -> `make.sh out.mp4`). Episode logic and the elevated pass are in `engine/road.js` (loaded after director.js, overrides setOpts/extrasFor/drawSpecial/drawInsert); new sets in `engine/sets_c.js` (yellow bus `yellowBus`, `road` (bus still, world scrolls by `o.dist`), `busint` (cam `busint [X]`), `station`, `camp`, `bridge`, `rail`, `sea`). New character Marlow (`K`, `kind:'marlow'`, `voices/marlow_ref.wav`). Biscuit wears the paper crown (`crownAt`). Render ~0.45 s/frame. Title/description/chapters: `road/YOUTUBE.md`; thumbnail `road/thumbs/youtube_thumbnail.jpg` (poster.html `road_yt`). Video not committed (rebuild with make.sh). Story: Marlow cut the generator for the radio voices; Pell sends the notebook of 401 names to Harbor Station (ships on the 5th, 1,100 km); bus, Marrow Creek station, the ring night (brake lights), broken bridge (Mitts carries Okafor), railcar, the sea; cliffhanger: Harbor Station says "Welcome, Mitts" though he never said his name. Next: "HARBOR STATION". **Use this elevated style for future videos.**
**v2 (23 Nov) after a long list of user notes:** new code in `road/engine/road2.js`..`road8.js` + `bus.js` (loaded after road.js; hooks `CHOREO[scene]` (wraps charState), `BEFORE/AFTER[scene]`, `SETX[scene]` (wraps setOpts), `DOORS[scene]` (getting in/out of vehicles: walk to the door, step up + fade), `FULLBOX[scene]` (light pass on the whole frame when extras are drawn); line options `cut="0.55:busint O; 0.8:wide"` (switch camera mid-line) and act delays `M:walk 900 +1.5`). Rig: feet never leave the ground (no idle bob), one-piece shoes on the ground, one-piece headband above the brows, flashlight held in hand (`torchOf`, beam from the lens, holder turns to the target). Bus v2 (`bus.js`): proper cab/windscreen/mirrors, passengers inside the windows (`busPerson`), door anim, `fl` for a mirrored bus. Road world (`road4.js`) tiles by index (no glitching), spatial city->fields boundary (`cityEnd`); rail world (`road8.js`) same with `forestEnd`; `mix()` in core.js accepts rgb() strings. Clock anchored to narration (`CLOCKS` in road2.js, e.g. midnight / 5:47). Cold-open crowd (children crying, hushing, shouts): `road/crowd.py` -> `sfx/crowd.wav`. User wants every narrated action shown on screen (climbing in/out, transfers, carrying, props in hands).

**Shorts (24 Nov):** the user asked for The Road to the Sea as **18 Shorts, every part over 1 minute, 9:16, at 1080p (1080x1920)**, with custom covers, titles and hashtags. `road/tools/shorts.py <video> <outdir>` (cuts in `tools/shorts_spec.json`, asserts 60 s < part < 180 s), covers `node tools/covers.js shorts/covers` (`cover.html`: clean engine frame via `clean.html` (now loads the index.html script list) cropped wide in the lower 1360 px, blurred continuation behind a yellow Anton headline + red PART pill), titles/hashtags in `road/SHORTS.md`. **Resolution rule (user, 24 Nov): Shorts and future videos at 1080p** (1080x1920 vertical / 1920x1080 landscape); this replaces the earlier 1440p rule.

## Feature episode: Harbor Station (6 Dec 2026, 20:30, 16:9, 1080p 60 fps)

Continues the Road to the Sea cliffhanger. User asked for smoother animation and **every detail the narrator says shown on screen**, 20+ min, custom thumbnail/title/description/hashtags. Everything in `mitts-survives/harbor/` (pipeline from `road/`: `script.py` -> `voice.py` (activate `/opt/cbenv`; needs `setuptools<81` for perth) -> `timeline.py` (estimates are calibrated x.75) -> `engine/` -> `sound.py` -> `make.sh out.mp4`, 60 fps, chunks in `seg/`). Sets in `engine/harbor_sets.js` (hill, hut, town, office, dock, pier, deck), episode logic/inserts in `engine/harbor.js` (loaded after road9.js). New voices: Captain Ines Varga `C` (`voices/captain_ref.wav`), Theo over the loudspeaker `Q` (PA filter in sound.py). `CLOCKS` in harbor.js use line indices: remap them when inserting lines. Story: Morse from the ships (DON'T COME TO THE DOCK / BOAT END OF BREAKWATER FIRST LIGHT NO RADIO), SOS lamp, Saltmarsh, Theo lures the Pale with the fish-market speaker, breakwater waves, the Cormorant, Varga; cliffhanger: SOS knocking from the hold, "Let us in, Mitts", Varga puts a finger to her lips. Next: "THE RIVER". Thumbnail `thumbs/youtube_thumbnail.jpg` ("DON'T OPEN THE HOLD!", `node tools/posters.js thumbs harbor_yt`), text in `harbor/YOUTUBE.md`. Video not committed (rebuild with make.sh).

**Shorts (7 Dec):** the user asked for Harbor Station as Shorts in an **even number of parts, each over 1 minute**, with a **different title design (interface) in every part**: 16 parts (61-112 s, 1080x1920 60 fps) via `harbor/tools/shorts.py` (cuts in `tools/shorts_spec.json`, asserts even count + 60-180 s), title overlays `tools/titles.html` (16 styles: radio LCD, telegram, neon, logbook, night, hazard, comic, slate, classified folder, danger tape, tide, sunrise, countdown, brass plate, Pell's ledger, SOS; fonts in `tools/fonts/st/`), covers `node tools/covers.js shorts/covers` (`clean.html` now loads harbor_sets.js + harbor.js; spec `t` = seconds at 60 fps), titles/hashtags in `harbor/SHORTS.md`. **Thumbnails v2 (7 Dec, user: "better thumbnails")**: YT `poster.html` `harbor_yt2` (show the actual hook big and readable: open hatch, arms, red glow, arrow, worried face); Shorts covers `cover.html` v2 (zoom on faces, ink outlines, saturated grade). Keep varying the title design per part in future Shorts.

## Feature episode: The River (13 Dec 2026, 16:9, 1080p 60 fps, 18:16)

Continues the Harbor Station cliffhanger. User asked for better animation, **everything the narrator says happens on screen, no glitched backgrounds, space between every character at all times, human movement**, then **7 promotional 9:16 Shorts** with custom covers, titles, descriptions and hashtags. Everything in `mitts-survives/river/` (pipeline from `harbor/`: `script.py` -> `voice.py` (activate `/opt/cbenv`, `HF_HUB_OFFLINE=1`) -> `timeline.py` -> `engine/` (`river_sets.js`, `river.js`) -> `sound.py` -> `make.sh out/river.mp4`; `mkdir -p out` first). Story: the hold full of Varga's returned crew (Tomas knocks "Mitts. Little Mitts. Open the door"), the drowned town, the flare pistol, Greyford lock (rusty wheel, oil, screech, voices call Theo home), the run along the wall, the fog night ("They're counting us"), dawn: the hold is empty, they learned to swim, walkie: "See you in Haven". Next: "BACK TO HAVEN".
**Spacing rule (user, 13 Dec):** humans >= ~330 px apart, Biscuit >= ~150-200 px from a human, nobody passes through anybody (keep x order when several walk). Check with `node render.js lint 0.5 > lint.json` + `python3 space.py lint.json` (only intentional contact may remain: grabs, sewing). Also check that a character is ON SCREEN and in place on the line that narrates his action (walks must start on the line before).
**Promos:** `python3 tools/shorts.py out/river.mp4 shorts/` (7 clips in `tools/shorts_spec.json`, 60-180 s each, a different title design per clip from `tools/titles.html` ending "WATCH THE FULL EPISODE"), covers `node tools/covers.js shorts/covers` (spec `t`/`cx`/`z`). Text: `YOUTUBE.md`, `SHORTS.md`, and the Word doc `The_River_Titles_Descriptions_Hashtags.docx` (user wants one .docx, not an artifact). Thumbnail `thumbs/youtube_thumbnail.jpg` (`poster.html` `river_yt`).
**Promo trailers v2 (14 Dec, user: research promos for animated series, then remake the 7 using only that):** rules for every future promo: cold-open hook in 1-3 s, three acts (set-up / complication / accelerating montage), music bed built from 3 cues with hits on cuts and a riser, silence + cut to black + title card at the peak, a stinger after the title, text cards instead of exposition, never show the ending, character spots, native 9:16 (no 16:9 box). Engine: `python tools/trailer.py promos/ [n,..]` (edit lists `L/At/C/B/T/E/M` in trailer.py; `PLAN_ONLY=1`; `WORKERS=3`), renders the episode engine at SS=16/9 via `tools/trailer.html` + `trailer.js` and crops a 1080x1920 window auto-framed on figure screen positions (LINT `scr`), or manual `cx/cy/z`; `pic=` plays a line's voice over another moment. Check frames with `node tools/trailer_peek.js promos/_promoN.json outdir s1,s2`. ~25 min per promo; background jobs stop at 2 h, so render 2-3 per run.
Canvas gotcha: when cutting a hole with `rect` + `arc` + evenodd, `moveTo` the arc start first, or a diagonal wedge appears (porthole bug).

## Feature episode: Silent Night (22 Dec 2026, 16:9, 1080p 60 fps, 21:27)

Christmas episode continuing The River ("See you in Haven"). User asked for research on how animated stories blow up (applied: cold open on the strongest moment, an open question at every scene end, heart + humour inside the scares, the holiday tied into the plot, Christmas keywords in title/description/tags, cliffhanger), smoother animation, a gradual autumn -> winter -> Christmas transition (first snow, frozen river, snowfield, lights, tree, carol), every narrated detail shown, 20+ min, thumbnail/title/description/hashtags in ONE .docx. Everything in `mitts-survives/silent/` (pipeline from `river/`: `script.py` -> `voice.py` (`/opt/cbenv`, `HF_HUB_OFFLINE=1`) -> `/opt/cbenv/bin/python timeline.py` -> `engine/` (`silent_sets.js`: snowfield, shop (Ridley's), wall, icedown; `silent.js`: episode logic, Christmas HUD with dates/days to Christmas, inserts incl. `holdempty` chains (overrides river.js)) -> `sound.py` (synth Silent Night carol, wind, chimes) -> `make.sh out/silent.mp4`). Story: the hold is empty, faces under the river ice walking to Haven, 60 km on foot with Okafor on a sleigh, Ridley's Christmas Trees and Gas, a radio copying Marlow, Mitts gives his mittens to Theo, railcar past the Returned ("Ines"), Haven's tree and carol concert, the Returned sing Silent Night back from outside the wall, Christmas morning: one set of footprints and a present "For Mitts". Next: "THE GIFT". Text: `YOUTUBE.md`, `Silent_Night_Title_Description_Hashtags.docx`; thumbnail `thumbs/youtube_thumbnail.jpg` (`poster.html` `silent_yt`). Video not committed (379 MB; rebuild with make.sh).
**Promos (23 Dec):** 7 Silent Night promo Shorts via `python tools/trailer.py promos/` (same research rules as The River promos v2) plus new effects in `tools/trailer.js` (snow, film grain, frost vignette, string lights, flipping calendar cards, push-ins, punch zoom + shake on hits, RGB-split ghost glitch on the Returned's lines) and a synthesized Silent Night score in `trailer.py` (music box, sleigh bells, choir, church bells, timpani; a different key/tempo per promo). Grain makes files huge: the final mux encodes at crf 23 / maxrate 6M (~40-50 MB per promo). Covers `SPEC=./promo_spec.json node tools/covers.js`, text `PROMOS.md`, all in `Silent_Night_Title_Description_Hashtags.docx` (`tools/doc.js`).
Rules learned: Biscuit walks at dog speed (~0.45x a human), so use `B:run` when he moves with the group or humans overtake him; after `set2` re-place characters (they keep the old set's x); lint a range with `LT0=.. LT1=.. node render.js lint 0.5`; `space.py` treats |dy| > 40 as passing in front/behind (Theo's depth lane on the wall).

## Feature episode: The Gift (28 Dec 2026, 16:9, 1080p 60 fps, 13 min)

Continues Silent Night ("For Mitts"). The user said the hooks were bad, retention dropped after the first seconds, pacing might be the problem, thumbnails looked pixelated and dull, and **promos must not show part numbers**. Research, measurements and the resulting rules are in `mitts-survives/RETENTION.md`: **read it before every new episode or promo** (strongest moment + a question on frame one, no static opening or title card, a new shot about every 2.5 s (older episodes: ~5 s), a new problem or joke every 20-30 s, one ticking clock on screen, no recap, end on an open question). Default length is now 8-13 minutes; the user picked 13 for this one.
Everything is in `mitts-survives/gift/` (pipeline from `silent/`): `script.py` -> `voice.py` (`VREVERSE=1` lets a second worker start from the end) -> `tools/after_voice.sh` (timeline, `audio.wav`, `stem.wav` without music, spacing lint) -> `make.sh out/gift.mp4`. Engine: `gift.js` (scenes), `gift_ins.js` + `gift_more.js` (inserts; toll bridge, key, stalled snowmobile). Preview: `node tools/sheet.js dir t0 t1` (one frame per shot), `node tools/at.js dir "line regex:0.5,2"`. Brighter palette (saturated flat colours), HUD = countdown clock to nine.
Story: a mitten is dragged across the snow by a thread; a present that ticks; the pipe of sleepers; the sign sled; the toll booth (Biscuit pays with his bell); Juniper Lane; Grandma, Returned but still knitting; the voice on the radio is Mitts's own; the other Mitts takes the gate key in Haven; the snowmobile race; Grandma leads 400 Returned home; last shot: the clock that Grandma never sent. Next: "THE OTHER MITTS".
**Thumbnails/covers (user: "pixelated, bad, more vibrant"):** `tools/pop.html` + its renderer: drawn as vectors at full size (never a zoomed video frame), 1920x1080 / 1080x1920, one big face + one object + 2-4 words, saturated complementary colours. Use this instead of the older poster/cover tools.
**Promos:** `python tools/promo.py promos/ [n,n]` (62-66 s, native 9:16, own score/tempo per promo, pop words, punch zooms, glitch, no part labels), text in `PROMOS.md`, covers in `promos/covers/`. All text in one .docx via `tools/doc.js`.
Promo rules learned: a line that occurs in two scenes must be written `'scene/line'` in `promo.py` (otherwise the first match's voice and picture are used); look at every promo shot with `node tools/promo_peek.js` BEFORE rendering (~15-20 min each); each spoken line sits at least 6-7 dB above music and effects (automatic in `sound.py` and `promo.py`; `SNR=1` prints it).
**Promos v2 (29 Dec, user rules for every future promo):** **no titles in the picture at all** (no hook text, title card, comic words, notes or "full episode" end card; only captions); open on something everybody knows with something strange about it, so the viewer asks "why?", and give the answer **only at the end**; cut everything where nothing new happens; **40-60 s**; simple titles; and give **comments per promo** (pinned, second, reply) in the .docx. `promo.py` has `V(key, pics)` for promo-only narrator lines (`tools/promo_voice.py`: hook + answer lines; `psp` slows the picture so it doesn't run into the next shot). Covers p3, p4, p6 and p7 redrawn in `tools/pop.js`.
**Like + subscribe break (29 Dec, user rule: in every future YouTube episode unless the user says they don't like it):** around the middle of the video, in **Mitts's voice**, an animated ask to like and subscribe for more. Made for The Gift in `gift/likesub/` (copy the folder to the next episode): the story freezes right after a cliffhanger line (`LK.cut` in `like.js`, a gap between two lines without a caption), Mitts steps out of the frozen picture and presses LIKE, Biscuit jumps on SUBSCRIBE, "And... play!", and the story goes on from the same frame. About 12 s, with an episode-related joke in the lines (`voice.py`). Build: `make.sh`, then `bash likesub/splice.sh out/<name>.mp4` (voice, clip, sound, splice). Afterwards shift the chapters after the cut by the clip length. Not in Shorts/promos.

## Feature episodes: The Other Mitts + Message Two (31 Dec 2026, 16:9, 1080p 60 fps, 10:19 and 10:29)

The user asked to see what could be improved in The Gift and then for **the next two YouTube videos with two separate documents** (one .docx per video). The review of The Gift (what was wrong, and the rules that follow from it) is at the end of `mitts-survives/RETENTION.md`: read it before every new episode.
- **The Other Mitts** (`mitts-survives/other/`): two Mittses, Biscuit picks the wrong one, midnight deadline; frozen funfair, clown with the red balloon, hall of mirrors (only one doesn't breathe), the Snow Dragon roller coaster, Mitts's old laundry room, **Billy** (`Y`; the boy behind the wall, says only what Mitts said to "the rat"; Biscuit was his dog), the clock said "Thanks for leaving THE LIGHT ON", the Returned shelter them from the storm; cliffhanger: the radio voice is Theo's mum.
- **Message Two** (`mitts-survives/message/`): every Returned says "Message two will begin at sunrise"; message one = wait, message two = walk to the harbour (no ships any more, so into the sea); sled pulled by twelve Returned, grand hotel, cable car + maintenance man + avalanche, elevator, TV studio, Theo's mum (`V`) holds the button, Mitts is the missing piece of wire (mittens), she wakes up and tells everybody to stop waiting: **the Returned are awake now** (warm skin). Cliffhanger: a third tape, "Stay where you are. We are coming", red lights over the sea. Next: "MESSAGE THREE".
- **How the pictures work now:** no walking acts in script.py. `engine/staging.js` lists the shots of every line (`shot;.5:shot2`), `engine/stage.js` has the stage API (`ST[id]`, `INS[name]`, expressions `E`, countdown `CK`, `ENDTXT`), scenes are drawn in `a1..a5.js` / `b1..b4.js` (+ `shared.js`). `stretch: 1` in the rig = arms as long as needed (never draw extra sleeves on top: that gives a character extra hands). Check with `node tools/sheet.js dir t0 t1`.
- **Sound:** one `sound.py` for both (fx on their word, `CUES` = line + word -> effect, music per scene in `STY`/`MARKS`, silence in `HUSH`).
- **Like break:** `LKX` at the top of `likesub/like.js` says after which story line it freezes and which words trigger like / subscribe / press / play; chapters are filled in by `tools/chapters.py` after `likesub/plan.json` exists.
- **Voice checks before the final mix:** check the LAST word of every clip (`voice.py` only trims after the last word when that word is the script's own; it used to cut words like "mittens"). No effect may hit on top of a one-word line. Crowd voices: copies detuned by at most ±0.25 st and 50 ms (more detune changes the speed and smears the words). Transcribe the FINISHED mix, not just the clips; sound fixes only need `sound.py`, `likesub/audio.py` and a remux with `-c:v copy`.
- **Delivered 1 Jan 2027 (longer versions, replacing the 9-minute ones):** The Other Mitts (10:19), Message Two (10:29), one .docx each (`*_Title_Description_Hashtags.docx`). Videos are not committed.
- **Over 10 minutes (user, 1 Jan 2027: "make the two new videos over 10 minutes"):** YouTube episodes should run longer than 10:00. Length comes from a new story scene, never from slower reads: `aghost` "The ghost train" (`other/engine/a6.js`) and `bice` "The waltz" (`message/engine/b5.js`), both right before the like break. To add a scene later, render only the new and changed scenes and reuse the finished render for the rest (`other/tools/patch_render.py`, joins at hard cuts; the new scene lasts whole frames; every reused line keeps its own sync).
- **Comment to publish (user, 1 Jan 2027):** every episode's .docx has a clearly marked "Comment to publish under the video (pin it)" section (plus a second comment and a reply).
- **Machine limits (4 cores, 15 GB):** two voice workers with `VTHREADS=2 OMP_NUM_THREADS=2` (the default 4 threads each is ~10x slower); never run `sound.py` or renders at the same time as both voice workers (out of memory kills them; finished clips are kept).

## Promos: use The Gift's promo style (2 Jan 2027)

On 1 Jan 2027 I remade The Gift promos 2-7 in a new, faster style (`gift/promo3/`, `promo-kit/`: stand-alone mini stories, a new picture every second). **The user rejected it on 2 Jan: "I don't like the newly made changes, so return to the old ones used for The Gift."** So:
- **Every future promo is made like The Gift promos v2 (29 Dec):** `gift/tools/promo.py` (scenes of the episode, native 9:16, own score per promo) with the "Promos v2" rules in the The Gift section above (captions only, strange opening, answer at the end, 40-60 s, simple title, comments per promo). Covers: `gift/tools/pop.html` style.
- **Don't use `promo-kit/` or `gift/promo3/`**, their shot rules (a new picture every 1-2 s, never the same shot size twice) or their cover style again, unless the user asks. They stay in the repo only as an archive.
- **Still valid (user's own words, 1 Jan 2027): "Don't change the orientation of the people in it, keep it as it was"**: people and Biscuit stay in side profile in the videos.
- The goal is unchanged (the user reported 15 % viewed / 85 % swiped away; target 65 %). Improve hooks inside the old style, and ask for the Studio numbers.

## Style test 3: "3D set + 2D cast" (27 Dec 2026), NOT in use

The user sent a reference video (a TikTok cartoon: toon-shaded 3D sets with real perspective, camera dollies, depth-of-field blur, warm haze; 2D characters in front/back/over-the-shoulder views with big round white heads, thin violet outline, oval eyes with highlights, thick brows) and asked for a 10 s trailer of Mitts in that look: `mitts-survives/style-test3/` (`index.html`: three.js street + 2D `person()`/`biscuitFront()` placed by projecting their ground point; `sound.py` (voice take + lip-sync envelope `vo/vo.json`, wind, steps, growl, booms); `node render.js stills 1,4` / `node render.js video out.mp4` (swiftshader WebGL, ~1-2.5 s/frame); voice `voice.py`). **User rule: do NOT use this style for anything else until the user says they like it better. Until then keep using the old (elevated Lamplight) animation.**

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

- **Size and length:** vertical 1080×1920, 30 fps, about 60–70 s. **Resolution rule:** 1080p since 24 Nov 2026 (1920×1080 landscape, 1080×1920 vertical; Shorts over 1 minute each). The 10 Nov 1440p rule is replaced.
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
