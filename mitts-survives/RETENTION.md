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

# Shorts promos: why 85 % swipe away, and THE PROMO STANDARD (1 Jan 2027)

**The user's numbers:** about 15 % viewed / 85 % swiped away. **Target: at least 65 % viewed / at most 35 % swiped.** This section is the default for every future promo (The Gift and every later episode) until the user says he doesn't like something in it. Results go in `promo-kit/RESULTS.md`; read it before making new promos.

## 1. What a stranger saw in the first three seconds of the old promos (v2, measured frame by frame)
| Promo (v2) | movement 0-0.5 s | first new picture | the strange part is said at | light / contrast | what was on screen |
|---|---|---|---|---|---|
| 2 present | 2.7 | 1.20 s | 1.8-2.2 s | 199 / 35 | a widescreen picture with blurred bands above and below, a box that stands still, nobody's face |
| 3 sneeze | 0.95 | 1.27 s | ~2.0 s | 123 / 25 | dark, muddy blue, half the frame empty |
| 4 toll booth | 0.97 | 2.00 s | 2.5-3.5 s | 159 / 45 | a frozen picture for two seconds, the dog in front of the man it is about |
| 5 snowman | 1.5 | 2.47 s | ~2.4 s | 169 / 44 | the same wide still picture for 2.5 s |
| 6 breath | 1.9 | 2.50 s | **3.0 s** | 121 / 57 | dark blue, an old lady from the side with a flat mouth, blurred bands |
| 7 grandma | 1.6 | 1.57 s | 2.5-3.0 s | 143 / 51 | a still picture, "Every grandma knits." |

**Diagnosis, in order of importance**
1. **The strange part came after the swipe.** Every hook was "normal sentence, then the twist" ("Everybody loves a present. *But this one is ticking.*"). In a feed the twist has to be in the first words.
2. **Nothing moved.** Five of six opened on a picture that stood still for 1.3-2.5 s. A still picture looks like an ad or a loading video.
3. **No feeling to see.** Small people with flat mouths; no big eyes, no big emotion. (The side view itself is not the problem: it is the channel's look and stays.)
4. **They were trailers, not stories.** Each was a row of scenes cut out of the episode. A stranger doesn't know Mitts, the Returned, Haven or Grandma, so after the hook there was nothing to follow.
5. **Widescreen pictures in a vertical frame.** Tiny figures, blurred bands, dark blue emptiness.
6. **Captions faded in and came in bits of three words,** so without sound the hook took two or three seconds to read.
7. **Christmas bait after Christmas.** From now on hooks work in any month (winter and snow yes, "Christmas morning" no).

## 2. What the research says
**Data and statements from YouTube or from large samples**
- "Viewed vs swiped away" (now *stayed to watch*) is the share of people who stayed past the first seconds. ([YouTube Help](https://support.google.com/youtube/answer/12220281?hl=en)) YouTube publishes no benchmark; creators call 70 % or more strong. Low value = "the first frame and the first second don't stop the scroll"; the fix is to "open with the result, the movement, or the question". ([AIR Media-Tech, 21 Dec 2026](https://air.io/en/youtube-hacks/what-do-viral-youtube-shorts-analytics-look-like-real-life-cases))
- 3.3 billion views, about 5,400 Shorts, 33 channels (Galloway / Gileta, 2023): under 60 % viewed a Short rarely travels, the best sit at 70-90 %; 50-60 s Shorts did best and average watch time over 50 s averaged 4.1 M views against 1.8 M at 40-50 s. Conclusion: "treat your video like a thumbnail". ([summary](https://nowbam.com/decoding-the-youtube-shorts-algorithm/), [LinkedIn](https://www.linkedin.com/posts/paddy-galloway-459b8913a_we-studied-33-billion-views-to-decode-the-activity-7053697597592498176-PAkf))
- "You have one second to hook someone, especially on Shorts." Shock, then intrigue, then satisfy. Covers hardly matter in the feed. (Jenny Hoyos on [YouTube's own blog](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/); her method: hook under 3 s, foreshadow, but/then storytelling, stop right after the payoff, [playbook](https://www.marketingexamined.com/blog/jenny-hoyos-short-form-video-playbook))
- A Short that should lead to a long video must be "a standalone piece of value that makes sense without outside context". Put the **Related video** link on it. ([YouTube blog, Jul 2026](https://blog.youtube/creator-and-artist-stories/youtube-related-videos-traffic-guide/))
- Google's own Shorts guide: be heard from the first frame, tight framing, exciting pace, talk to the viewer directly. ([Shorts ABCDs](https://services.google.com/fh/files/misc/formarketingshortsabcdsonesheeters.pdf)) TikTok: the idea in the first 3 s, suspense, surprise or emotion in the first 6 s. ([TikTok](https://ads.tiktok.com/help/article/creative-best-practices))
- Feed pictures are remembered after 0.25 s; people spend about 1.7 s on one item. ([Facebook](https://www.marketingdive.com/news/facebook-why-mobile-video-ads-must-work-fast/446217/))
- Eyes that suddenly look at you and sudden movement each catch attention by themselves. ([Böckler et al. 2014](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020331/2018/Publikationen/Boeckler_etal_2014_PsychSci_CatchingEyes.pdf); later studies limit the effect) Drawn faces pull the eye too, a bit less than real ones. ([Rösler et al. 2019](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.02877/pdf))
- Awe, fear, anger and amusement get shared, plain sadness doesn't. ([Berger & Milkman 2012](https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf))

**How successful animated channels do it**
- *Zack D. Films* (84 bn views): the first sentence drops you into the strange action ("He rang the doorbell and another old man answered."), about 98 words in 35 s, every word is shown, one question per video, the twist answers it. ([breakdown](https://vehamarket.us/blog/how-zack-d-films-built-84-billion-views-with-35-second-3d-shorts))
- *Jake Fellman* (animator, 3D Minecraft Shorts): his percentage viewed was 96.8 % in January 2021 and 187.1 % in April 2021, when he was using loops: last picture = first picture. ([vidIQ](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts))
- *Skibidi Toilet* (episode 1: 75 M+ views by July 2023): one absurd picture from frame one, and most episodes end with a creature rushing at the camera. ([Kotaku](https://kotaku.com/youtube-skibidi-toilet-song-dafuqboom-tiktok-explained-1850660405))

**Claims by tool companies (plausible, not proof):** first word within 0.1 s, 50-60 % of the losses in the first 3 s, an immediate hook +19 % viewers, subtitles +18 % watch time. ([Everpop](https://everpop.app/blog/youtube-shorts-viewed-vs-swiped-away-fix), [QuickReel](https://quickreel.io/blog/clip-hook-length-data)) We found no public test of "trailer against stand-alone story" on Shorts, so that step is our conclusion from the sources above.

**How the system works:** each Short is first shown to a small test audience; one weak Short doesn't punish the channel; don't delete and repost; the time of day hardly matters; judge after 48 hours and again after 7 days. ([CreatorsSuite, Dec 2026](https://creatorssuite.ai/blog/youtube-shorts-algorithm))

## 3. THE PROMO STANDARD
**Concept**
1. **A complete little story, never a trailer.** Somebody who has never heard of Mitts understands it with no explanation: "the dog", "his grandma", "this man", no unexplained names of places or groups.
2. **One strange picture everybody can describe in one sentence** (*a frozen man still wants two coins*). Something everybody knows + something impossible.
3. **One question, opened in the first sentence, answered in the last seconds.** The answer is a surprise, and it leaves one bigger question that only the episode answers.
4. **Every promo of a batch is a different kind of video** (point of view, suspense, comedy, confession, riddle, emotion ...), with its own colours, music and way of cutting.

**The first second**
5. First word at 0.1 s or earlier, with a sound hit. **The strange thing is in the first sentence, 4-9 words, finished by 2 s.** No "Everybody loves ...", no "When it's cold ...".
6. Frame one is already the strange picture: bright, close, filling the whole vertical frame, with one huge face or one huge object. **People and Biscuit always stay in side profile, exactly as in every earlier video (user's rule, 1 Jan 2027): never turn them to the front.** The pull comes from size, a strong expression and something moving. It works as a thumbnail and with the sound off.
7. Something moves hard in the first half second (`promo-kit/check.py`: movement at least 1.5, aim for 4; the old promos had about 1-2).
8. The caption is on screen at full size from frame one. Captions are the only text (user's rule).

**Keeping them: the three shot rules** (from the user's reference reel, 1 Jan 2027: "the part people actually watch isn't the words, it's the shots")
9a. **Start every shot in the middle of the action.** Cut off the start: nothing may stand still in the first half second of a shot.
9b. **Never two shots of the same size in a row.** From huge to tiny: an eye or a face that fills the picture, then a small figure in a big place. A new angle of the same size isn't a new shot.
9c. **Change the picture in the middle of the sentence, at least every 2 s** (average 1.1-1.6 s; the reel has 1.35). Every new picture shows the word that is being said.
9d. Each place has its own bright colour world; the captions stay in one spot and light up word by word.
10. Sentences joined by *but* and *so*, never *and then*. The stakes go up every 5-8 s.
11. Give the viewer a job (find the difference, don't blink, count, guess).
12. Silence just before the payoff. The voice always sits 6 dB or more above music and effects.

**The end**
13. Stop on the payoff: no "watch the full video", no end card. Invite through the open question, the pinned comment and the Related video link.
14. **The last line and last picture run into the first ones**, so the replay starts unnoticed.
15. 40-60 s (user's rule: never under 40).

**The tools:** `promo-kit/` (README at the top of each file): `script.py` + `shared.js` + `pN.js` + `fx.py` in the promo folder, `voice.py` -> `plan.py` -> `preview.sh` (contact sheet and rule check) -> `render.js video` -> `mix.py` -> `check.py`. Example: `gift/promo3/`.

**Before rendering:** write the hook five ways and pick one; list for every five seconds why somebody would swipe *there*; cut or replace that spot; look at frame one at phone size; then watch the whole thing as contact sheets. **Before sending:** `promo-kit/check.py` must pass.
**After posting:** the user sends the numbers from YouTube Studio (stayed to watch, average percentage viewed, likes, comments); note them in `promo-kit/RESULTS.md` with what was different about that promo, and build the next batch on the best two.

## 4. The finished videos measured against the reel's rules (1 Jan 2027)
| video | average shot | shots over 2 s | shots that start still |
|---|---|---|---|
| reference reel | 1.35 s | 7 % | 27 % |
| The Gift (episode) | 2.76 s | 60 % | 49 % |
| The Other Mitts | 2.16 s | 42 % | 43 % |
| Message Two | 2.20 s | 40 % | 44 % |
| old promos 2-7 | 2.65-5.06 s | 44-75 % | 0-9 % |

Same-size neighbours in the shot lists: The Other Mitts 35 %, Message Two 47 %, old promos almost all. **For the next episode:** plan the size (XL/L/M/S/XS) of every shot in `staging.js` and alternate it, aim for an average of about 1.8 s, and start every shot moving.
