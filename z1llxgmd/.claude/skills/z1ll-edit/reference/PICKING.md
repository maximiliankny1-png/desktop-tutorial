# Picking moments: what goes where

A stream holds 3 kinds of material. Sort every interesting moment into one:

| Material | Goes to | Example |
|---|---|---|
| **The planned content** (the challenge, the grind session, the build) | main video | Saturday Challenge Swap, Friday Quantum Processing grind |
| **Standalone funny/hype moments** anywhere in the stream | Shorts | Swayy roasting, a 94% death, a weird chat moment |
| Everything else | trash | menus, waiting, setup, "can you hear me", long practice, talking to chat about nothing |

Z1LL's own words: "If I send you an entire VOD that includes something I made for content (a challenge I built with a friend), and later something funny happens, make the funny part into a clip and the challenge part into a YouTube video."

## Main-video test (all must be true)
1. There's a **clear goal** a stranger understands in one sentence ("beat this level", "swap challenges, loser gets punished").
2. There's **progress or stakes** over time (deaths, %, score, lives).
3. There's a **payoff** (win, fail, new best) to end on.
4. Enough material for **≥5 min** after cutting (usually ≥40 min of raw content).
If a stream has no main-video material (just chatting/viewer levels), say so in the plan: it gives Shorts only. Don't force a bad main video. Two main videos per week is the goal, but **a bad video hurts more than a missed upload.**

## Short test
- Funny or impressive **without context**, has a clear end beat, ≤45 s after editing, at least one strong reaction (voice or face).

## Score signals (from moments.py) - and their traps
- `clip` (someone said "clip that") = always check, Z1LL flagged it himself.
- `loud` = screams/laughs. Trap: also triggers on mic bumps, coughing, game sounds through the mic. Read the transcript around it.
- `gd` (OCR) = deaths at high %, new bests, completions. Most reliable for grind streams. Trap: OCR misreads when the % bar is hidden (menus, editor).
- `words` = reaction words. Trap: "no way" in normal talk.
- `chat` spikes = viewers reacting, usually real moments.
- **Quiet funny moments** (dry jokes, deadpan roasts) have NO signals. Skim `transcript_en.txt` yourself, especially Swayy's lines (purple, translated). This is where you beat an auto-clipper.

## How to judge "funny" for this duo
- Swayy roasting Z1LL (or vice versa) - top tier.
- Overconfidence followed by instant death - top tier ("this is easy" -> dies at 3%).
- Genuine panic/hype during a good run.
- Language chaos (miscommunication, Z1LL switching languages mid-sentence).
- Running jokes from earlier in the same stream (callback at the end of the main video).
- Not funny to strangers: inside jokes needing history, long chat-reading, technical settings talk.

## Edgy / controversial
While picking, note every edgy joke (dark humour, slurs, jokes about groups, politics, real people). List them in the plan with time + quote + suggestion. **Do not drop or bleep them yourself.** Z1LL decides (SOUND.md).
