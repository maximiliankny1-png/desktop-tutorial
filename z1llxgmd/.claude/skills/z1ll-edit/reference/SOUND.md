# Sound: SFX, bleeps, edgy jokes, levels

## Levels (render.py handles it)
Final mix is normalised to **-14 LUFS, true peak -1 dB** (YouTube/TikTok standard). SFX default `vol: 0.8` relative to the stream; voices must stay on top. Loud sfx (boom, fail) under a voice: `vol: 0.5`. Use `mute: true` on a clip to silence its stream audio (e.g. a dead-silent freeze before a punchline).

## SFX library (`assets/sfx/`, `python3 make_sfx.py --list`)
boom, whoosh, pop, ding, error, riser, scratch, boing, slap, glitch, tick, bleep, ohh, fail, win, heartbeat, record_stop.
Usage map is in STYLE.md (Meme edits table). Z1LL may drop his own `.wav` files into `assets/sfx/` (use the file name). **No music, ever** (Z1LL's rule and copyright).

Restraint rules:
- Max one sfx every ~2 s. Never stack two. Never over the words of a joke.
- The stream's own audio (GD music, death sounds, screams) is the best sound design - don't cover it.
- GD level music in the stream is copyrighted (NONG songs etc.): usually fine on YouTube for gameplay, but if YouTube claims a video, Z1LL will tell you; then use `mute` on the game track parts or keep runs shorter.

## Bleeps - ONLY the worst
Z1LL: "Bleep only the worst ones." Normal swearing stays (fuck, shit, damn, bitch, Scheiße, Fick dich, verdammt, Wichser).

**Always bleep:**
- Slurs of any kind (racial, homophobic, ableist slurs, in any language), incl. the n-word in any form, f-slur, r-word used as an insult, "Spast/Spasti" used as an insult (German ableist slur).
- Saying a real person's private info (address, full name of a non-public person, phone).

**Ask first (put in the plan):**
- Hurensohn / "your mom" level insults aimed at a real person who isn't in on the joke.
- Anything sexual.

Bleep = `"bleeps": [{"at": "<source time of the word>", "dur": 0.4}]`. Find the exact word time with the word timings: `grep -n` the line in `transcript.txt`, then read that line's `words` in transcript.json (`python3 -c` one-liner). The caption word gets censored automatically (`f***`).

YouTube monetisation note: strong swearing in the **first 7 seconds or in the title/thumbnail** can limit ads. Keep the cold open swear-light (bleep there if needed - mention it in the plan) and never put swears in titles/thumbnails.

## Edgy jokes - always ASK
Z1LL: "Sometimes I make edgy jokes with Sway so maybe censor anything controversial BUT TELL ME BEFOREHAND/ASK."
In the plan, a table:
| time | who | what was said (English) | why it's risky | suggestion (keep / bleep word / cut joke) |
Risk types: dark humour (death, tragedies), jokes about religion/ethnicity/nationality/gender/sexuality, politics, real people (creators, streamers), drug jokes, anything that could get a video age-restricted or demonetised. He's 16-17: keep it safe for YouTube's advertiser guidelines, but **his call**.
If he hasn't answered about a joke yet, don't send the final with it decided by you: ask again in one short line, and finish everything else meanwhile.
