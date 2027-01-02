# Hooks, retention and pacing (28 Dec 2026)

The user's problem: weak hooks, few views, viewers leaving in the first seconds and minutes. This is what we measured, what the research says, and the rules every new video follows.

## What we measured in our own videos
| Episode | Length | Average shot | Talking | Spoken words/min |
|---|---|---|---|---|
| Harbor Station | 20:31 | 4.8 s | ~90 % | 176 |
| The River | 18:16 | 4.7 s | ~90 % | 172 |
| Silent Night | 21:27 | 5.2 s | ~92 % | 173 |
| **The Gift** | see `gift/YOUTUBE.md` | **about half of that** | | |

- **Pacing was a real problem, but not the reading speed.** The voice was fast enough; the *picture* was slow (one shot every ~5 s) and nearly every second was talking, so nothing stood out.
- **The hook was cancelled by our own opening.** Silent Night opened with ~30 s of static shots, then black, then a title card, then a quiet restart of about 40 lines.
- **Length worked against us.** 18-21 minutes of story with long quiet stretches.

## What the research says
Mostly creator guides and tool blogs, so treat the numbers as rules of thumb. The MrBeast document is a leaked file whose origin isn't confirmed.
- The first minute loses the most viewers. The opening has to show what the title and thumbnail promised. No logo, title card or slow start. ([leaked MrBeast production guide](https://gwern.net/doc/economics/advertising/2024-mrbeast-howtosucceedinmrbeastproduction.pdf), [vidIQ](https://vidiq.com/blog/post/increase-audience-retention-youtube/), [1of10](https://1of10.com/blog/how-to-hook-viewers-in-the-first-30-seconds-of-a-youtube-video/))
- Minutes 1-3: a lot of story, fast. Put big set pieces around minute 3 and minute 6. (MrBeast guide)
- A new question or twist every 60-90 s, and something new to look at every few seconds. ([longstories.ai on animated videos](https://longstories.ai/blog/retention-benchmarks-animated-youtube-videos), [teleprompter.com](https://www.teleprompter.com/blog/youtube-audience-retention))
- Shorts: people decide in 1-3 s. Action first, no intro, end so it loops. ([aibrify](https://aibrify.com/blog/youtube-shorts-retention-curve-playbook), [Opus](https://www.opus.pro/blog/youtube-shorts-hook-formulas), [vidIQ](https://vidiq.com/blog/post/viral-video-hooks-youtube-shorts/))
- Thumbnails: one subject, a big emotional face, 3-5 words, clashing colours, readable at phone size. ([vidIQ](https://vidiq.com/blog/post/youtube-thumbnail-tips/), [Toptal](https://www.toptal.com/creator/post/thumbnail-for-youtube-guide))

## Rules for every new episode
1. **Frame one = the title and thumbnail, moving.** One impossible thing, one short sentence. No logo, no black, no title card. The title flashes over the action later.
2. **Under 20 s of cold open**, then straight into the story.
3. **Average shot under 3 s**; a new angle, insert or movement inside every line longer than 3.5 s.
4. **Sentences of 3-10 words.** One idea each. Cut any line that doesn't change something.
5. **Every scene ends on a new question**, at most 60-90 s apart.
6. **Set pieces near 0:00, 2:30, 5-6 min and the end.** Quiet, emotional scenes go between them, never first.
7. **A clock or goal on screen** (THE GIFT: the alarm clock counting to nine).
8. **Silence is an effect.** The music changes style per scene and stops dead before a scare or a joke.
9. **8-13 minutes (The Gift: 13, the user's choice)** unless the story earns more.
10. **Never announce the ending.** Last picture = the next question.

## Rules for promos and thumbnails
- Promo (v2, 29 Dec): no titles in the picture, captions only. Frame one = something everybody knows + something strange; the answer comes only at the end. Cut every ~2 s, 40-60 s, nothing without something new. **No part numbers, anywhere.**
- Thumbnail: `gift/tools/pop.js` (vector, drawn at 2x). One huge scared face, 2-4 words, two clashing colours. Never use the old pixel ink filter.
- After posting, compare the first-30-seconds number in YouTube Studio with Silent Night. If it doesn't rise, change the hook first.

## Review of The Gift (31 Dec 2026): what was still wrong, and the rule for every episode after it

Checked shot by shot (314 shots). Applied in *The Other Mitts* and *Message Two*.

| What we saw in The Gift | Rule from now on |
|---|---|
| 28 shots of 4-7 s where nothing new happens | No shot longer than about 4 s; the camera, the pose or the picture changes on the word that matters (average is now about 2 s) |
| The hook used a rewind to get back to the story | The hook **is** the story: frame one is already the first problem |
| The countdown clock only came in after 1:35 | One deadline on screen from the first minute |
| Everybody frowned, even when scared, sad or happy | Faces come from a set of named expressions (`E` in `engine/stage.js`), and the listener reacts too, not only the speaker |
| People standing in a row at the same height | Something in front, something behind, high and low angles, inserts of the thing being talked about |
| Hands hanging down | Hands do what the narrator says, or gesture while talking |
| The last four minutes were all dark blue | Every scene has its own colour world (funfair pink, hotel green and red, lift pink, studio teal, sunrise gold) |
| End card 9 s | 7 s, with the next question as the headline |
| A joke every minute or so | A joke, a scare or a new problem every 20-30 s, and a running gag that pays off (the balloon, the line for the toilet, "you must be this tall") |
