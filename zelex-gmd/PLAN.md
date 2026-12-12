# Zelex GMD: channel plan

Twitch streams (Zelex + a friend, Geometry Dash, English and German) turned into YouTube videos and Shorts. This file is the source of truth for how the channel works.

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
- Full VODs: if you want them public, put them on a second channel ("Zelex VODs"), not the main one. They're low retention and confuse what the main channel is about.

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

## 4. Captions

- **Burned-in captions** on every video and Short, plus an `.srt` uploaded as YouTube CC.
- **Two colours, one per speaker:** you = **yellow** (#FFD43B), friend = **cyan** (#4CD3FF). A third person, if any, = pink (#FF7AC8). Bold, black outline, 2-4 words at a time, word-timed.
- **German is always translated to English** in the captions (casual, keeps the gamer slang). English stays as you said it.
- Long videos: captions sit low and small so they don't cover the gameplay. Shorts: big, on the gameplay section (layout from the stream-Shorts rules: handcam top, gameplay middle, chat bottom).

**For the colours to be reliable, record your voices on separate tracks.** In OBS: Settings → Output → Recording → tick audio tracks 1-4, then in Advanced Audio Properties put:
- Track 1: everything (the normal mix, what Twitch gets)
- Track 2: your mic only
- Track 3: Discord (your friend) only
- Track 4: game audio only

Then send me the OBS recording (not just the Twitch VOD). With separate tracks I know exactly who's talking. Without them I have to guess the speaker from the voice, which works most of the time but will get some lines wrong.

---

## 5. Posting schedule

The GD audience is mostly US + Europe teens. Times are CET.

| What | When |
|---|---|
| Main video | **Saturday 17:00** (morning in the US, evening in Europe; TCD also posts on Saturdays) |
| Achievement videos | As soon as they're ready, any day 17:00-19:00 (news is worth more fresh) |
| Shorts | **1 per day, 18:00**, 5-7 per week from the clip bank |
| Best-of compilation | Last Wednesday of the month, 17:00 |

Start at **1 main video a week**. Only go to 2 a week once Shorts are coming in steadily and the videos still feel good. Quality over count.

---

## 6. Stream schedule

Same days and times every week so viewers can find you:

| Day | Stream | Purpose |
|---|---|---|
| **Tuesday 18:00-21:00** | Grind / practice stream | Shorts material, progress on your hard level |
| **Thursday 18:00-21:00** | Viewer stream (level requests, chat challenges) | Shorts, community, best-of material |
| **Saturday 15:00-19:00** | **Content stream with your friend** (the planned challenge) | Next week's main video |
| Sunday (optional) | Chill / anything | Clip bank |

Rules that make the VODs editable:
- **Plan the Saturday challenge before you go live** (rules, lives, what counts as a win). A clear challenge is a clear video. Use the ideas list below.
- Say the stakes out loud at the start and at milestones ("3 lives left") so I can cut to them.
- When something clip-worthy happens, say **"clip that"** out loud. I search the transcript for it.
- Keep the facecam and chat in the same place every stream, so the Shorts crop stays the same.

Sending VODs: paste the **Twitch VOD link** (I download it directly; Twitch deletes VODs after 7 days for affiliates, so send it fast) or upload the OBS recording to Google Drive and send the link.

---

## 7. Content ideas (first 12)

Two friends, two languages, GD. Lean into the duo.

1. **"Every Death, My Friend Adds An Obstacle"**: you play a level, your friend edits it live after each death.
2. **"Geometry Dash, But We Share One Controller"**: you jump, they handle orbs/portals (or alternate every 10%).
3. **"We Build A Level In 1 Hour, The Other Has To Beat It"**: build battle, then swap.
4. **"Recent Tab Roulette: First To 3 Demons"**: race on random recent-tab levels.
5. **"I Have To Speak German Every Time I Die"** (or the friend translates your rage). Bilingual is your unique angle.
6. **"[Friend] Controls My Settings"**: they pick FPS, colors, invisible mode, mirrored, etc.
7. **"Beating A Demon With Only Callouts"**: one plays blindfolded, the other calls the jumps.
8. **"We Rated Our Viewers' Levels"**: send-in stream, rank them in a tier list.
9. **"Zelex vs [current Top hardest level] for 1 hour"**: how far can I get.
10. **"Cheapest Lives Challenge"**: 50 lives across 10 levels, each level harder.
11. **"We Played The Worst Rated Levels In GD"**.
12. **Monthly "Zelex GMD Best Moments"** compilation from the clip bank.

Titles: short, the idea in 3-6 words, one caps word for the stakes ("Every Death, My Friend Adds An OBSTACLE"). Thumbnails: both faces reacting, the level art, one number (%, lives, deaths), max 3 words.

---

## 8. What I do with each VOD (the pipeline)

1. **Download** the VOD (Twitch link or Drive) + Twitch chat replay.
2. **Transcribe** with faster-whisper, per speaker track, language detected per line. Translate German lines to English.
3. **Find the moments:** loud reactions (audio peaks), chat spikes, "clip that", deaths at high %, completions, laughter.
4. **Plan:** a cut list per video (`/yt-edit`), Short picks (`/yt-shorts`), with timestamps. You get a short summary: "this VOD = 1 main video + 4 Shorts".
5. **Edit:** cuts, cold open, scoreboard overlay, zooms, coloured captions, SFX, music bed, loudness to -14 LUFS (ffmpeg).
6. **Package:** title + thumbnail text (`/yt-package`), description, tags (`/yt-seo`), chapters (`/yt-chapters`), Short captions.
7. **Deliver:** finished `.mp4` files + captions + the exact day and time to post each one. You post them yourself.

---

## 9. What I can and can't do

**Can:** download Twitch VODs and chat, transcribe and translate, find funny/clip moments, cut and edit long videos and Shorts, coloured speaker captions, overlays/scoreboards/zooms/SFX, thumbnail designs, titles/descriptions/chapters, content and stream planning, reading your YouTube Studio retention exports and saying what to fix (`/yt-retention`).

**Can't / limits:**
- I can't upload to YouTube or Twitch for you (you post).
- I can't download YouTube videos from this cloud setup (bot-blocked), so I studied Zoink/Doggie/TCD from their full upload lists, not frame by frame. If you want a deeper style match, download one of their videos and send it, and I'll break the editing down shot by shot.
- I can't judge GD skill moments perfectly from audio alone. Your "clip that" and the % on screen help a lot.
- A 4-hour VOD takes a while to process (transcription on CPU). Expect results the same session, not instantly.

---

## 10. Before the first VOD, tell me

1. Your friend's name (and any other regulars).
2. Your timezone, if it isn't CET.
3. Your channel's current size and a link (so I can run `/yt-audit` on it).
4. Whether you can set up the OBS separate tracks (section 4).
Setup survey: zelex-gmd/survey/index.html, published as artifact b19df1c2-3a5f-4d10-b278-22836d272748 (answers saved in its db doc survey/answers; read with db_get).
