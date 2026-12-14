# Main video editing craft (YouTube, 16:9)

Target: what a good human editor for a GD friend-duo channel would make. References: **Waboo** (content/format), **Doggie** and **Zoink** (skill/achievement videos), TCD-style challenge videos. Length: whatever the content holds - usually **8-15 min** for a challenge, **5-10 min** for a progress/achievement video. Shorter and tight always beats longer and slow.

## The one rule
**Every second must earn the next second.** If a stretch is not funny, tense, informative or progressing the story, cut it. Raw stream time : video time is usually **10:1 to 20:1**. A 3 h stream -> 10-15 min video.

## Structure of a main video

| Time | What | How |
|---|---|---|
| 0:00-0:08 | **Cold open** | The single best moment (the 99% death, the scream, the final click, Swayy's best roast). Cut it right at the peak - before the resolution if it's a cliffhanger. Optional freeze frame + `record_stop` / meme text ("how did we get here"). |
| 0:08-0:30 | **Setup** | The challenge/goal in one or two sentences from the stream itself (Z1LL explaining it), plus a **rule card** (label text) if there are rules. No "hey guys". No intro. |
| 0:30-end | **Beats** | Attempts, progress, roasts, twists. A clear stake always on screen (HUD: deaths / lives / best % / timer). |
| every 2-3 min | **Re-hook** | New twist, stakes up ("2 lives left"), new best, a level switch, a teaser line ("this goes horribly wrong"). Put a label/meme on it. |
| last 30-60 s | **Climax -> end** | The win or the final fail at full length and full volume. Then **≤10 s** of reaction and out. End screen: next video + subscribe (Z1LL adds it in YouTube Studio; leave 10-20 s of the final reaction/outro for it to sit on - the last 20 s should not need the whole screen). |

## Pacing (the part most AI edits get wrong)

- **Cut dead air hard.** Silence/loading/menu > 1 s with nothing happening: gone. Never leave a "uhhh, let me think" in. Cut *inside* sentences if he restarts them.
- **Cut on the reaction, not after it.** A beat ends ~0.3-0.8 s after the laugh peaks. Don't let laughs trail out.
- **Attempts:** show the start (1-2 s), skip to the part that matters, show the death + reaction. Repeated similar deaths -> a **death montage**: 1.5-3 s each, HUD counter ticks up each time (`tick` or `pop` sfx), maybe sped up 1.5x. Never show 5 identical deaths at full length.
- **Speed ramps** (`speed: 1.5-3`) for boring-but-needed bits (practice runs, walking through menus to the next level) instead of cutting them if context is needed. Put a label ("10 attempts later", "skip") on them.
- **Density curve:** most edits in the first 60 s (an edit every 2-4 s: cut, zoom, label, sfx). Middle: every 5-10 s something changes visually. Never 15+ s with no change unless it's a tense full run (then the run itself is the content - don't touch it except the HUD).
- **Jump cuts** within one take are fine and expected - gaming audiences don't mind them. Don't add transitions (no fades, wipes, spins). Hard cuts only. A `whoosh` on a zoom is enough.
- **Never cut away from a run in progress that matters** (new best, the completion). Let it play in full.

## Zooms (punch-ins)

- **Punch (snap) zoom on the facecam** for reactions: 1-2.5 s, region `cam` (or `swayycam`). Amount auto (fills frame) or 1.6-2.2. The #1 tool. 2-6 per minute in active parts.
- **Punch on the gameplay** for the exact death spot or a cool trick: region `game` or a custom rect around the player, amount 1.3-1.6, 0.8-1.5 s.
- **Push (slow zoom)** on a tense run: `style: push`, amount 1.15-1.3, over the last 5-15 s before the death/finish. Builds tension. One per big moment, not more.
- Don't zoom when the punchline is visual in another part of the screen. Don't zoom twice in a row on the same thing.

## Meme edits (Z1LL wants LOTS - but each one is a joke, not noise)

Use the right tool for the moment:
| Moment | Edit |
|---|---|
| Someone says something dumb/funny | punch zoom on face + meme text that rephrases the joke (2-5 words, ALL CAPS optional) + `boom` or `pop` |
| Big fail / choke at high % | freeze frame 0.5-1 s (`freeze`) + `fail` or `record_stop` + text "66%..." |
| Roast lands | `ohh` or `slap` + punch on the roasted person's cam |
| Wait, what? | `scratch` + text "WAIT WHAT" |
| Lag / glitch / brain lag | `glitch` + text "brain.exe stopped" |
| New best / completion | `win` or `ding` + big text "NEW BEST 71%" + HUD pop |
| Time skip | label "20 attempts later" (style label, top) + `whoosh` |
| Tension before a run | `riser` into the run, or `heartbeat` x2-3 |
| Irony / sarcasm | text that contradicts ("he's definitely gonna beat it") then the death |
| Explaining a GD thing to non-GD viewers | small label ("practice mode = no deaths count") |

Rules:
- **Max 1 sfx per 2 s**, never two sounds on top of each other, never over the words of the joke (sfx goes *after* the punchline, ~0.1-0.3 s).
- Meme text: short (≤5 words), never repeats the caption word-for-word, never covers the % bar or a face. Positions: `center` (big moments), `top` (labels), `left/right` (next to a cam).
- The same meme twice in a video is fine if it becomes a running gag (count it up: "DEATH #34"). Random different memes every 3 s is not.
- No copyrighted music/meme audio clips (vine boom from the internet etc.) unless Z1LL adds them himself into `assets/sfx/`. Our synthesised set is safe.

## HUD (always-on stakes)
- One line in a corner: `DEATHS: 12`, `BEST: 66%`, `LIVES: 3`, `ATTEMPT 4,312`, or a timer. Update it exactly when the event happens (`hud.items` with source times; the text pops).
- Position away from GD's own UI: GD shows the % at the top centre and attempt counter in the level - use `tl` normally. In Shorts it goes on the chat row automatically.

## Two languages
- Swayy speaks only German: his lines appear in English in purple. Make sure his jokes still land in English - rewrite translation for comedy timing, not word-for-word (CAPTIONS.md).
- A German-only joke that doesn't translate: either a small label explaining it ("(German pun, trust us)") or cut it.

## Facecam / layout
- The stream layout already has the cams and chat. Main videos show the full stream frame (that's the channel's look: faces visible = why people watch friend content). Zoom into regions for emphasis.
- If chat shows something funny that Z1LL reacts to, punch zoom on `chat` for 1.5 s so viewers can read it.

## Story > highlights
A main video is a **story**: goal -> struggle -> twist -> climax. Order beats chronologically (except the cold open). Every beat should move the story (a new best, a new rule, someone getting angrier). Funny moments that don't belong to the story -> Shorts, not the main video.

## Formats (what a stream can become)
- **Challenge video (Saturday streams):** "Can We Survive A Challenge Swap? (ft. Swayy)". Rules card, HUD with score/lives, punishments, final.
- **Progress video (Friday grind):** "Can I Beat Quantum Processing? (Part N)". Cold open = best run of the stream. HUD `BEST: x%`. Show progress graph via labels ("start: 41% -> end: 66%"). End with the new best or the closest death.
- **Completion video:** the 100% run in FULL with the HUD and his reaction, preceded by a 1-3 min story of the grind (best fails montage). Upload fast (same day if possible).
- **Building (Aberration):** timelapse (speed 4-8x) of building with labels for each section + before/after. Shorter (4-8 min). Good Shorts: "before vs after" of one part.
- Viewer-level streams: "Rating Your Levels..." - only if something funny or good happens.
