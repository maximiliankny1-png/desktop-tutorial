# Shorts / TikTok craft (1080x1920)

Posted on YouTube Shorts + TikTok, Mon/Wed/Thu/Sun 19:00 EET (PLAN.md). 3-4 per week.

## Layout (render.py does it from layout.json)
```
 0-700     camera (handcam by default; "short_top": "cam" for the facecam)
 700-1308  gameplay, full 16:9, never cropped tighter   <- captions go HERE (bottom of this row)
 1308-1920 chat (zoomed) or a blurred gameplay filler if there's no chat; HUD sits at its top
```
Z1LL asked for this layout (handcam is important to him). Meme text defaults to the gameplay row centre (`pos: center`); use `top` (camera row) or `bottom` (chat row) for labels.

## What makes a good Short
- **Self-contained:** someone with zero context gets it. If it needs 30 s of setup, it's not a Short.
- **Hook in the first 0.5-1 s:** start ON the action or the funniest line, never on setup. Cold-open trick: show the payoff first (1-2 s), then "how it happened". Or start mid-sentence at the most surprising word.
- **Length 20-45 s.** Under 60 s always. The edit decides length, not the moment.
- **Dense:** a visual change every 1.5-3 s (cut, zoom inside a row, meme text, caption word pop).
- **Ends on the punchline** - cut within 0.5 s after it. No "anyway...". Bonus: make the last frame flow into the first (loop) when possible - replays count.
- **Captions are mandatory** (most people watch muted): 1-3 words at a time, ALL CAPS, active word pops yellow (render.py does it).

## Good Short types for this channel
1. **Rage / choke:** death at a high % + the reaction (scream, silence, Swayy laughing).
2. **Roast:** Swayy (in English captions) roasting Z1LL's gameplay. Duo chemistry works.
3. **"Wait for it":** a run that looks normal -> absurd ending.
4. **Achievement:** new best / completion with the full reaction (keep the run's last 5-10 s + reaction).
5. **Chat moment:** chat says something, Z1LL reacts (zoom the chat row).
6. **Language bit:** something funny that happens because of German/English (with translation).
7. **Building before/after** (Aberration), 15-25 s, sped-up building + reveal.

## Picking
From `candidates.md`: score high + makes sense alone + ends on a punchline. Prefer moments where both faces/voices react. 3-6 per stream; quality over count. If a moment is also in the main video, it can still be a Short (different packaging), but make the Short from a different angle (tighter, different hook text).

## Short EDL tips
- 2-6 clips usually: cut the boring middle of the moment, keep the build-up minimal.
- `speed: 1.1-1.25` on setup parts is invisible and helps pacing; never speed up the punchline.
- Zooms: `on: top` (camera row) for reactions, `on: game` for the death spot. Amount 1.3-1.5 (rows are small; bigger looks pixelated).
- One hook text in the first second if the first frame isn't self-explanatory: "he was at 94%...", "Swayy doesn't speak English", "rate this fail".
- Hook text and title must not say the same thing.

## Packaging (PACKAGING.md has details)
- YouTube Shorts title: ≤50 chars, curiosity, no clickbait lies. "He Died At 94%... (ft. Swayy)".
- TikTok caption: 1 line + 3-5 hashtags (#geometrydash #gd #gaming + 1-2 specific).
