# Z1LLxGMD: channel plan

Twitch streams (Z1LL + Swayy, Geometry Dash, English and German) turned into YouTube videos and Shorts. This file is the source of truth for how the channel works.

---

## 1. Edited VODs or 20-30 min videos? **Short edited videos. Never raw VODs on the main channel.**

The three channels you named all follow the same pattern (pulled from their upload lists, Dec 2026):

| Channel | Format that wins | Length | Views |
|---|---|---|---|
| **Zoink** | Verifications and records ("VERIFIED // ORBIT", "HELIOPOLIS 85%") | 2-5 min | 0.9-3.3M |
| | Challenge videos ("100 Life Challenge", "200 Wave Challenges", "Got Challenged While Blindfolded") | 18-30 min | 390-480k |
| **Doggie** | The big moment ("GRIEF (VERIFIED)", "GRIEF 97%...") | 3-9 min | 4-7M |
| | Concept/collab videos ("vs IMPOSSIBLE LEVELS", "Randomly Swaps Players ft. Zoink", "With An EYE TRACKER", "Mario speedrunner vs GD") | 10-20 min | 300-800k |
| | Monthly progress recaps ("GRIEF - February") | 6-12 min | 0.7-1M |
| **TCD** (group: Trick, Conix, Cursed, Diamond, Denni, Doggie) | Group concept videos ("TCD vs INJURY", "We Played Stupid GD Ripoffs", "Can TCD Build A Rated Level?", "Speedrunning The SH*TTY Demon List") | 11-24 min | 250k-1M |
| | Long party videos (Among Us, Wheel of Fortune, Truth or Drink) | 38-45 min | lower |

What this means for you:
- **None of them upload raw streams.** Every video is built from a stream, cut down to one idea.
- **The sweet spot for a friends + challenge channel is 12-25 min.** That's TCD's whole catalogue and Doggie's collabs. 30+ min only works when the video is a story (a full verification, a TwitchCon trip).
- **One idea per video, said in the title.** "We Played X", "X vs Y", "Can We X?", "Geometry Dash, But X", "I Beat X".
- **The big records go up separately and short (2-5 min)**, even if they happened mid-stream. They get the most views of anything.
- Full VODs: if you want them public, put them on a second channel ("Z1LLxGMD VODs"), not the main one. They're low retention and confuse what the main channel is about.

**Decision:** main channel = 12-25 min edited concept videos + 2-5 min achievement videos + daily Shorts.

---

## 2. What every VOD turns into

When you send a VOD, I split it by what's in it:

| Found in the VOD | Becomes |
|---|---|
| A planned challenge or build with your friend | **Main video** (12-25 min) |
| A big completion, new best, verification | **Achievement video** (2-5 min) + 1 Short |
| Funny moment, rage, crazy near-miss, chat moment, anything that's 15-50 s on its own | **Short** |
| Several small funny moments across streams | Saved to a clip bank, later a **"Best of the month"** compilation (8-12 min) |
| Dead air, loading, menus, AFK | Cut |

From a typical 3-4 h stream I'd aim for **1 main video OR 1 achievement video, plus 3-6 Shorts**.

---

## 3. Editing style (main videos)

Based on how the GD challenge channels cut their videos:

1. **Cold open (0-10 s):** the best moment of the video first (the 99% death, the scream, the final click), then cut back: "Okay, so here's the challenge."
2. **Rules in under 30 s** with a simple on-screen rule card (lives, timer, what counts as a win). No intro animation, no "hey guys".
3. **Always-on scoreboard:** lives left / deaths / score / timer in a corner. It's the retention hook that keeps people watching (like the clock on Mitts).
4. **Cut every attempt to the essentials:** the start of the attempt, the death, the reaction. Repeated deaths get a fast montage (2-3 s each) with a counter ticking up.
5. **Re-hook every 2-3 min:** a new twist, a new level, the stakes going up ("2 lives left").
6. **Punch-in zooms on reactions** (facecam scales up for 1-2 s), a few sound effects on big moments, never stacked memes or constant noise.
7. **Facecam stays on screen** in a corner. The faces are why people watch friend content.
8. **End on the climax.** Win or lose, then 5-10 s outro ("next one: ...") and an end screen pointing at the next video. No long outros.
9. **Chapters** in the description for every main video (made with `/yt-chapters`).

Achievement videos: short context card ("attempt 4,312"), the run with a % counter, full-volume reaction, done.

---

## 0. Who's who (from the survey, 12 Dec 2026; full answers in `PROFILE.md`)

- **Z1LL** (Max, 16-17, Bulgaria, EET). Says it "Zill / Zill-ex / Zillks". GD: `Z1LLx`. Hardest: Acropolis. Grinding Cataclysm (66%), moving to **Quantum Processing** (level in 4 runs). Best at timings. Building his level **Aberration** (needs decorators).
- **Swayy** (Louis, "Sway"). GD: `Swayyy97`. Hardest: Paracosm Circles. **Speaks German only** on stream, joins by Discord, facecam sometimes. OK with being in everything. Credit as "(ft. Swayy)" in titles/descriptions.
- Viewers are called **Goons**.
- Channel: [YouTube @z1llxgmd](https://www.youtube.com/@z1llxgmd) (0 subs, empty), [Twitch z1llxgmd](https://www.twitch.tv/z1llxgmd) (1-2 viewers, not affiliate), Discord `discord.gg/uPUX2ggBrS`. TikTok to be made.
- Likes: Doggie and Zoink (skill), **Waboo** (content).
- **Keep chat replies clean, simple, easy to understand.**

---

## 4. Captions

- Burned in + `.srt` uploaded as CC. Word-timed, 2-4 words at a time, bold with a black outline.
- **Z1LL = cyan (#3FE0FF), Swayy = purple (#B57BFF), not sure who = white.**
- Font: **Montserrat ExtraBold** for captions (most readable on phones), **Lilita One** for titles/scoreboard/thumbnail text (chunky like GD's own font, free for commercial use).
- **German is always translated to English.** Swayy only speaks German, so almost all his lines get translated.
- **Swearing:** bleep only the worst ones.
- **Edgy jokes:** I never cut or censor them on my own. I list them (timestamp + what was said) in the plan I send you, and you decide.

**OBS separate tracks (please set up once, 2 minutes):**
1. OBS → Settings → Output → Output Mode: Advanced → Recording tab → tick Audio Tracks **1, 2, 3, 4**.
2. OBS → Edit → Advanced Audio Properties:
   - Mic: tracks **1 + 2** only
   - Discord (Swayy): tracks **1 + 3** only (capture Discord with an "Application Audio Capture" source)
   - Game: tracks **1 + 4** only
3. Recording format: **MKV** (safe if OBS crashes; I convert it).
Without this I guess who's talking from the voice. Swayy speaking only German helps, but tracks make it exact.

Also: Twitch → Settings → Stream → turn on **Store past broadcasts** (keeps VODs 7 days as a backup).

---

## 5. Posting schedule (Bulgaria time, EET)

US + Europe audience. 18:00 Bulgaria = 17:00 Germany = 11:00 New York.

| What | When |
|---|---|
| Main video #1 (from the Saturday content stream) | **Tuesday 18:00** |
| Main video #2 (from Friday/Sunday: progress, building, achievement) | **Friday 18:00** |
| Shorts (YouTube + TikTok, same file) | **Mon, Wed, Thu, Sun 19:00** (3-4 a week) |
| Big achievement (e.g. Quantum Processing 100%) | Same or next day, 18:00. News is worth more fresh. |

Workflow per video: you send the Drive link → **I send the plan** (what each video/Short will be, cuts, edgy-joke list) → you say ok → I send the finished video + title, description, thumbnail, post time. Ready 2-3 days after the stream.

End screen: next video + subscribe. No intro, no watermark, no background music.

---

## 6. Stream schedule (Fri, Sat, Sun, 15:00-18:00)

| Day | Stream | Becomes |
|---|---|---|
| **Friday** | Grind: Quantum Processing / Cataclysm | Progress series + Shorts |
| **Saturday** | **Content stream with Swayy** (planned challenge) | Tuesday's main video |
| **Sunday** | Building Aberration, or a second challenge, or viewer stuff | Friday's main video + Shorts |

Rules that make the VODs editable:
- Plan Saturday's challenge before going live (rules, lives, win condition). I send a challenge idea + rules every week.
- Say the stakes out loud ("3 lives left").
- Say **"clip that"** when something funny happens.
- Keep your camera, gameplay and chat in the same spots when you can (the layout changes sometimes, so I'll check each VOD).

**Two main videos a week is a lot for 3 streams.** If a weekend doesn't give two good videos, I'll make one main video + more Shorts. Quality first.

---

## 7. Content

**Recurring series (these build the channel):**
1. **"Can I Beat Quantum Processing?"**: progress series. Ep 1 = the challenge, then one episode every 1-2 weeks with the new best %. Ends with the 100% video (big achievement video + Short).
2. **"Building Aberration"**: level-building series. Ep 1 = the idea and the start, ending with getting decorators and publishing it. Ask viewers to help/decorate (Discord).
3. **Challenges with Swayy** (Saturday), titled as questions with "(ft. Swayy)":
   - **"Can We Survive A Challenge Swap?"** (your idea): each of you picks a challenge for the other.
   - "Can We Beat A Demon If We Swap Every Death?"
   - "Can Swayy Beat A Level I Built To Troll Him?" (and back)
   - "Can We Beat The Recent Tab With 10 Lives?"
   - "Can I Beat A Demon With Swayy Calling Every Jump?" (blindfold/no-sound)
   - "Can We Beat The Hardest Level The Other Picks?"
   - "Can I Beat Swayy's Hardest Demon (Paracosm Circles)?" and the reverse with Acropolis.
4. **Other games now and then** (fine for streams; on YouTube keep 80%+ GD until the channel is known as a GD channel).

**Thumbnails (no faces):** GD gameplay screenshot of the level, one huge number or word (%, lives, "SWAP?"), a cyan/purple arrow or circle, max 3 words in Lilita One. Bright and clean.

**Edits:** lots of meme edits (zooms, SFX, freeze frames, captions popping) on the big moments, but the gameplay stays readable.

---

## 8. Goals and honest milestones

Your targets: **10k YouTube subs and 100 Twitch subs by summer.** Starting at 0, that's very ambitious, but the steps:

| Milestone | What it unlocks | Rough timing if we post steadily |
|---|---|---|
| Twitch: 50 followers, 3 avg viewers, 7 stream days / 500 min in 30 days | **Twitch Affiliate** (needed for Twitch subs at all) | 1-3 months |
| YouTube 100 subs | First momentum, the algorithm starts testing you | Jan-Feb |
| YouTube 500 subs + 3k watch hours or 3M Shorts views | YouTube fan funding (memberships, Supers) | spring |
| YouTube 1k subs + 4k watch hours or 10M Shorts views | **Ad money (Partner Program)** | spring-summer |
| 10k subs | Sponsors start to notice | summer = best case |

Shorts + TikTok are the fastest way to get the first followers; long videos turn them into real subscribers.

---

## 9. Calendar for now

- **Today to 17 Dec:** send this weekend's VOD(s) as the first real test. I set up the pipeline, crops and captions on it.
- **18-30 Dec:** you're away. Nothing to do. If this weekend gives 1-2 good videos, I'll have them ready so you can **schedule them in YouTube Studio before you leave** (Studio's own scheduler; I don't post).
- **From 2 Jan:** normal schedule starts. Make the TikTok account before then (same name, z1llxgmd).

---

## 10. What I do with each VOD (the pipeline)

1. **Download** the VOD (Twitch link or Drive) + Twitch chat replay.
2. **Transcribe** with faster-whisper, per speaker track, language detected per line. Translate German lines to English.
3. **Find the moments:** loud reactions (audio peaks), chat spikes, "clip that", deaths at high %, completions, laughter.
4. **Plan:** a cut list per video (`/yt-edit`), Short picks (`/yt-shorts`), with timestamps. You get a short summary: "this VOD = 1 main video + 4 Shorts".
5. **Edit:** cuts, cold open, scoreboard overlay, zooms, coloured captions, SFX, loudness to -14 LUFS (ffmpeg). No music. Full how-to: the `z1ll-edit` skill.
6. **Package:** title + thumbnail text (`/yt-package`), description, tags (`/yt-seo`), chapters (`/yt-chapters`), Short captions.
7. **Deliver:** finished `.mp4` files + captions + the exact day and time to post each one. You post them yourself.

---

## 11. What I can and can't do

**Can:** download Twitch VODs and chat, transcribe and translate, find funny/clip moments, cut and edit long videos and Shorts, coloured speaker captions, overlays/scoreboards/zooms/SFX, thumbnail designs, titles/descriptions/chapters, content and stream planning, reading your YouTube Studio retention exports and saying what to fix (`/yt-retention`).

**Can't / limits:**
- I can't upload to YouTube or Twitch for you (you post).
- I can't download YouTube videos from this cloud setup (bot-blocked), so I studied Zoink/Doggie/TCD from their full upload lists, not frame by frame. If you want a deeper style match, download one of their videos and send it, and I'll break the editing down shot by shot.
- I can't judge GD skill moments perfectly from audio alone. Your "clip that" and the % on screen help a lot.
- A 4-hour VOD takes a while to process (transcription on CPU). Expect results the same session, not instantly.

---

## 12. Playbook: making every video as good as possible (14 Dec 2026)

### 12.1 Sending VODs
- **Best: Google Drive link** to the local OBS recording (MKV with the 4 audio tracks), shared as **"Anyone with the link"**. Upload right after the stream; Drive is fine with multi-GB files.
- **Not the chat:** a 3 h 1080p60 stream is several GB, far too big to attach in chat. Short clips (a few minutes, small file) can be attached if you just want one moment edited, but Drive is safer.
- Twitch links work as backup, but Twitch keeps VODs only 7 days and the quality is lower (and only one mixed audio track = worse caption colours).
- Name the file with the date, e.g. `2027-01-02 challenge swap.mkv`, and tell me in one line what the stream was ("Sat: challenge swap with Swayy, he lost").

### 12.2 On stream: what makes the edit great (2 min checklist)
1. **Say the goal out loud at the start** ("today: challenge swap, 3 lives each, loser does X"). That sentence becomes the video's setup.
2. **Say the stakes when they change** ("2 lives left", "new best 71!"). These become the HUD and re-hooks.
3. **Say "clip that"** after anything funny. I search for it.
4. **React out loud.** Silence = nothing to edit. Commentary while playing ("this part is so scary") is gold.
5. **Keep the layout the same** for the whole stream (cam, gameplay, chat in the same spots).
6. **Swayy's facecam on** for challenge streams if possible: reactions from both of you make the best Shorts.
7. **Turn off music** from Spotify etc. (copyright), keep GD's own music normal.
8. **End the challenge with a clear result** ("Swayy wins, I have to..."): that's the climax.
9. Avoid long "brb"/menu/setup parts during the planned content - do setup before going into the challenge.

### 12.3 Weekly rhythm
| Day | You | Me |
|---|---|---|
| Fri 15-18 | Stream: grind QP (or Cataclysm) | - |
| Sat 15-18 | Stream: challenge with Swayy | - |
| Sun 15-18 | Stream: build Aberration / 2nd challenge | - |
| Sun evening | Upload the 3 VODs to Drive, send links | Start processing |
| Mon | Read + okay the plan (5 min) | Send the plan |
| Tue | Post main video 18:00 (from Saturday) | Send finished videos + Shorts by Mon night/Tue morning |
| Wed-Thu | Post Shorts 19:00; reply to comments | Next main video |
| Fri | Post main video 18:00 (from Fri/Sun) | - |

### 12.4 First 8 weeks (from 1 Jan 2027)
| Week | Saturday challenge -> Tuesday video | Friday video |
|---|---|---|
| 1 (Jan 1-3) | **Can We Survive A Challenge Swap? (ft. Swayy)** | Can I Beat Quantum Processing? (Part 1: first look, best %) |
| 2 (Jan 8-10) | Can We Beat A Demon If We Swap Every Death? (ft. Swayy) | Building Aberration (Part 1: the idea + first part) |
| 3 (Jan 15-17) | Can Swayy Beat A Level I Built To Troll Him? (build it Sun Jan 10) | Can I Beat Quantum Processing? (Part 2) |
| 4 (Jan 22-24) | Can We Beat The Recent Tab With 10 Lives? (ft. Swayy) | Building Aberration (Part 2) |
| 5 (Jan 29-31) | Can I Beat A Demon With Swayy Calling Every Jump? | Can I Beat Quantum Processing? (Part 3) |
| 6 (Feb 5-7) | Can I Beat Paracosm Circles / Can Swayy Beat Acropolis? | Best-of: "Our Worst Fails" compilation from Shorts leftovers |
| 7 (Feb 12-14) | Viewers' Challenge (Discord vote) | Can I Beat Quantum Processing? (Part 4) |
| 8 (Feb 19-21) | Challenge Swap 2: The Rematch | Building Aberration (Part 3) / QP 100% if it happens |
If QP gets beaten at any point: the completion video goes up next day 18:00 and replaces that week's Friday video.

### 12.5 Challenge rules (I send a rule card before each Saturday)
Every challenge needs: a clear win condition, lives or a timer, a punishment for the loser (that's fun to watch: loser plays the next level with the other's settings, loser picks the winner's next demon, etc.), and it must fit in ~2 h of play.
- **Challenge Swap:** each picks 3 levels for the other (one easy demon, one hard, one troll), 30 min per level, most completions wins.
- **Swap every death:** one demon, you play until you die, then Swayy, total deaths counted, beat it in under 2 h or lose.
- **Troll level:** you build a 30-60 s troll level in a week, he gets 20 lives; then he builds one for you.
- **Recent tab, 10 lives:** random recent levels, beat 5 before losing 10 lives.

### 12.6 Growth habits (small things that add up)
- Same title style + same thumbnail style every series = people recognise it.
- **Pin a comment** with a question on every video; reply to every comment in the first 2 hours after posting.
- Post the Shorts on **TikTok and YouTube** (same file). Create TikTok before Jan.
- Tell stream viewers about the YouTube video ("new video Tuesday") and put the video link in Twitch chat with `!youtube`.
- Every ~2 weeks send me **YouTube Studio screenshots** (each video's retention graph + CTR, 7 days after posting). I use them to fix the editing (`/yt-retention`). This is the most important feedback loop.
- After 5-6 videos, ask small GD creators (1-20k subs) for a collab challenge. Their audience is the fastest way to grow.

### 12.7 What I need from you, nothing more
1. Drive links after the stream weekend (+ one line what happened).
2. "ok" on the plan (or changes) - and answers about edgy jokes.
3. Post the files at the times I say.
4. Studio screenshots every 2 weeks.
5. Corrections whenever something looks off: I write each one down so it never happens again.

Setup survey: `z1llxgmd/survey/index.html` = artifact b19df1c2-3a5f-4d10-b278-22836d272748 (answers in its db doc `survey/answers`).
