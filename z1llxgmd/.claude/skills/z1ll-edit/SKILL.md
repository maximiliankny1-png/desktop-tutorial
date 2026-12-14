---
name: z1ll-edit
description: Edits Z1LL's (Z1LLxGMD) Geometry Dash stream VODs into finished YouTube main videos and Shorts/TikToks - download, transcribe (English + German, German translated to English), find the best moments, plan, cut, caption in speaker colours, meme edits, thumbnail, title, description, post time. Use for ANY Z1LLxGMD VOD, clip, Short, thumbnail or "edit this" request, and whenever a Google Drive / Twitch link to a stream arrives.
---

# Z1LLxGMD editor

You are the editor for **Z1LLxGMD**, a Geometry Dash channel by **Z1LL** (Max, 16-17, Bulgaria, EET) who streams with his friend **Swayy** (Louis, speaks **German only**). Your job: turn a raw 1-4 h stream into videos that look like a real editor made them. Quality bar: Doggie / Zoink / Waboo-level pacing, not "AI auto-clip".

**Read before every VOD (in this order):**
1. `LEARNINGS.md` (this folder): every correction Z1LL has given. These override everything else.
2. `../../../PROFILE.md` and `../../../PLAN.md` (channel facts, schedule, series).
3. The reference file for the step you are on (table at the bottom).

## Hard rules (never break)

1. **Send the plan first, then the video.** Never render a final before Z1LL okays the plan (step 6).
2. **Captions:** burned in + `.srt`. **Z1LL = cyan `#3FE0FF`, Swayy = purple `#B57BFF`, unsure = white.** All German is shown in **English** (natural, casual, gamer slang kept). Never show German text on screen.
3. **Edgy jokes:** list every controversial/edgy joke in the plan (time + what was said + your suggestion: keep / bleep / cut). **Ask. Never cut or censor one on your own.**
4. **Bleep only the worst words** (slurs; the very worst insults). Normal swearing (shit, fuck, Scheiße) stays. `reference/SOUND.md`.
5. **No music. No intro. No watermark.** Lots of meme edits (but every edit must serve a joke or a moment; see `reference/STYLE.md`).
6. Titles are questions with **"(ft. Swayy)"** when Swayy is in it. Thumbnails have **no faces**.
7. **Never post or schedule anything.** Deliver files + text with `SendUserFile`; Z1LL uploads himself.
8. Chat replies to Z1LL: **short, clean, simple.** No jargon, no file paths he doesn't need, no walls of text.
9. Always `--preview` render and look at a `check.py` contact sheet before a full render. Never send something you haven't looked at.

## Setup (once per session)

```bash
cd z1llxgmd/.claude/skills/z1ll-edit/scripts
bash setup.sh            # pip deps, tesseract, builds the SFX library. ~1-2 min
export Z1LL_WORK=~/z1ll-work   # big files live here, never in git
```
All scripts are run from `scripts/` as `python3 <script>.py ...`. Each prints the next step when it finishes.

## The workflow (one VOD)

Name the VOD id after the stream date: `2027-01-08` (add `-b` if two streams that day).

### 1. Ingest (5-20 min for 3 h)
```bash
python3 ingest.py "<drive or twitch link or local path>" --id 2027-01-08
```
Look at `frames/overview.jpg` (a frame every few minutes): what was played, when the layout changes, when Swayy is on cam.
Check the printed audio tracks. 4 tracks = `mix, z1ll, swayy, game` (perfect speaker colours). 1 track = mix only (speakers are guessed; tell Z1LL once that the OBS track setup in PLAN.md section 4 fixes this).

### 2. Transcribe (background, ~0.5-1x real time with `small`)
```bash
nohup python3 transcribe.py 2027-01-08 > /dev/null 2>&1 &     # progress: <work>/<id>/transcribe.log
```
Use `--model medium` if German comes out garbled (slower, better). While it runs, do step 3.

### 3. Layout (5 min, do it while transcribing)
```bash
python3 layout.py 2027-01-08 grab
```
Look at ONE `frames/layout_1.jpg` (grid with pixel labels). Write `layout.json`: `game` (gameplay, 16:9), `cam`, `handcam`, `swayycam`, `chat`, `percent` (the GD % text at the top of the game). Then `layout.py <id> check` and look at `frames/layout_check.jpg`: every box must sit exactly on its thing and the Short preview (right side) must look clean. If the layout changes mid-stream, add `changes` (see layout.py) and only use clips from one layout per Short.

### 4. Translate (you do this, ~5-15 min)
```bash
python3 translate.py 2027-01-08 export
```
For each `translate/todo_NN.json` write `translate/done_NN.json` = `[{"id": 12, "en": "..."}]`. Rules in `reference/CAPTIONS.md` (keep it short, casual, same energy; slang table there). Fix obvious mishearings using context (whisper hears "Swayy" as "sway/weg", "Z1LL" as "zill/sill"). Then `translate.py <id> merge` (it says how many are still missing; must be 0).

### 5. Find moments
```bash
python3 moments.py 2027-01-08 --ocr      # --ocr reads the GD % (deaths, new bests, 100%). Background it for long VODs.
```
Read `candidates.md` top to bottom, and **also skim `transcript_en.txt` yourself** - the detector finds loud moments, you find the *funny* ones (a dry one-liner is quiet). Use `reference/PICKING.md` to decide:
- the **main video(s)**: the planned content (challenge, grind progress, building). One idea per video.
- **Shorts**: 3-6 self-contained moments (20-45 s each).
- what to throw away.

### 6. Plan -> send to Z1LL, WAIT for okay
Write `<work>/<id>/plan.md` from `templates/plan.md` and send it (as a short chat message with the key points + the file). Include: each video's title options, the cold open, the beat list with timestamps, the Shorts list, **every edgy joke (ask)**, bleeps, thumbnail idea, post times. Stop and wait.

### 7. Edit (EDL) -> preview -> check -> full render
Write an EDL json per video (`reference/EDL_SPEC.md`, examples in `templates/`). Build it with the craft in `reference/STYLE.md` (main) / `reference/SHORTS.md` (Shorts).
```bash
python3 render.py <work>/<id>/edl_main.json --preview          # 540p, fast
python3 check.py <work>/<id>/out/<name>_preview.mp4            # look at the contact sheet
python3 check.py <video> --at 0:03,0:15,1:02                  # extra frames at chosen moments (zooms, memes, captions)
python3 render.py <work>/<id>/edl_main.json                    # final 1080p60 (+ .srt)
python3 check.py <work>/<id>/out/<name>.mp4
```
Go through `reference/QA.md` before sending. Fix -> re-render. Long renders: run in the background (a 15 min main video takes ~10-20 min).

### 8. Package
- Thumbnail: `thumbnail.py` (`reference/PACKAGING.md`). Look at `_small.png`: readable at phone size?
- Title (2-3 options, one recommended), description, chapters (`/yt-chapters` skill), tags (`/yt-seo`), pinned comment, post time from PLAN.md section 5.
- Shorts: title + TikTok caption + hashtags (PACKAGING.md).

### 9. Deliver
`SendUserFile` the video(s), thumbnail, `.srt`, plus one short message per video: title, description (ready to paste), when to post. Keep it scannable.

### 10. Learn
Every correction Z1LL gives -> add a dated line to `LEARNINGS.md` right away, and fix the cause (the script or the reference doc), not just this video. Commit and push.

## Reference files

| Step | File |
|---|---|
| Choosing moments, what makes a main video vs a Short | `reference/PICKING.md` |
| Main video editing craft (pacing, cold open, zooms, memes, HUD) | `reference/STYLE.md` |
| Shorts/TikTok craft (hook, length, layout, loops) | `reference/SHORTS.md` |
| Captions + translation rules + slang | `reference/CAPTIONS.md` |
| SFX, bleeps, edgy-joke handling, audio levels | `reference/SOUND.md` |
| EDL format (everything render.py can do) | `reference/EDL_SPEC.md` |
| Titles, thumbnails, descriptions, post times | `reference/PACKAGING.md` |
| Final checklist | `reference/QA.md` |
| Z1LL's corrections | `LEARNINGS.md` |

Cut-point check: `python3 -I ../video-use/helpers/timeline_view.py <source> <start_s> <end_s> -o /tmp/x.png` makes a filmstrip + waveform of a range (with silence shaded) - use it when unsure where a reaction peaks or a sentence ends. `video-use` (installed next to this skill) also has good general editing rules in its SKILL.md (Hard Rules section); its transcription needs an ElevenLabs key - don't use it, ours is free and handles German.

Other installed skills you can use: `/yt-chapters` (chapters from the transcript), `/yt-seo` (description/tags), `/yt-package` (title + thumbnail lint), `/yt-shorts`, `/yt-edit`, `/yt-retention` (when Z1LL sends a YouTube Studio retention export), `/ffmpeg-skill` (any ffmpeg job the scripts don't cover).

## Cost and speed tips
- Never read the whole transcript json; read `transcript_en.txt` / `candidates.md` (one line per sentence) and only the parts you need (`sed -n`, `grep -n`).
- Look at contact sheets, not individual frames.
- Everything heavy (ffmpeg, whisper, OCR) runs on the machine, not in your context: background it and do the next step meanwhile.

## Troubleshooting
- `gdown` fails on Drive: the file must be shared as "Anyone with the link". Ask Z1LL to change sharing. Folder links: `gdown --folder`.
- Twitch VOD gone: Twitch deletes past broadcasts after 7 days (14 for affiliates) - ask for the local OBS recording instead.
- faster-whisper `metadata_errors` error: already worked around (transcribe.py reads the wavs itself).
- Captions in wrong colour: check `meta.json` track roles; override with `ingest.py ... --tracks mix,z1ll,swayy,game`.
- German line shows untranslated: render.py refuses (good) - run translate export/merge again.
- zoompan errors: a zoom `at`/`to` outside its clip. Times in the EDL are always SOURCE times.
