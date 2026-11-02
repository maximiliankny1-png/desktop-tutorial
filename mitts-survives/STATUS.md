# Mitts Survives: production status (read and update this every daily run)

## Daily routine (set up 30 Oct 2026, user's request)
- Every morning at ~08:43 Europe/Sofia a Claude run (in the original session, which has the repo) builds **3 new parts**, QA's them, commits/pushes to `main`.
- **Never post anywhere.** The user uploads manually. **Send all of the day's videos together at 10:00** (or as soon as they're ready if later) with `SendUserFile` + each caption, then at **13:00, 17:00 and 20:00 Europe/Sofia** send **only a reminder push notification** ("Time to post Mitts Part N"), not the video again (user's rule, 31 Oct). The three times come from general 2026 studies: lunchtime (~12–1 PM), late afternoon (~4–7 PM, Shorts) and evening (~6–11 PM, TikTok), audience-local; assumes a mostly European audience.
- Of each day's 3 parts, only the **3rd** ends on a real viewer vote ("YOU DECIDE", "PART N+1 TOMORROW"). Parts 1–2 of the day end on the no-vote card ("TO BE CONTINUED · PART N TODAY", `vote: null`).
- **Votes:** the user tells Claude which option won (in any session). Record it below immediately and push to `main`. If no result is recorded by the next run, pick the option that best fits the series plan, log it here as "(assumed)", and mention it in the day's first message.
- **Series length:** the current cave series is 15 parts. **Every later series is 25 parts.**
- **Full-series YouTube video:** when a series' last part is done, also make **one clean landscape YouTube video** of the whole series (user's request, 30 Oct 2026): `python3 <series>/source/compile_series.py <series_dir> <series_dir>/<slug>_full.mp4` (from `cave-series/source/`; copy it for new series). It keeps only the story (Part 1 from its hook, later parts from their title card as a chapter card, up to the end card), so recaps, "You voted", vote cards and "to be continued" cards are gone, and the "PART N/15" tag is cropped off; 1920×1080 with a blurred background. It writes YouTube chapters to `<out>.chapters.txt`. Send the user the video (display "attach") with a suggested YouTube title, a description that includes the chapters, and tags. Commit it if it's under 95 MB, otherwise just send it.
- **When a series ends:** don't start a new one on your own. Message the user (push notification) asking what the next series should be about, write `Next series: (waiting for user)` below, and skip production on later runs (just send a short reminder each day) until a topic is recorded here.

## Current series
- **Series:** Trapped in a Cave (15 parts), plan in `cave-series/CAVE_SERIES.md`
- **Done:** Parts 1–15. **The cave series is finished** (2 Nov 2026). Full YouTube video (95 MB, sent to the user, not committed because of its size; rebuild with `compile_series.py`): chapters in `cave-series/cave_series_full.chapters.txt`.
- **Next part to make:** none until the user picks the next series (25 parts).
- **Next series:** (waiting for user)

## Vote log
| After part | Options | Winner |
|---|---|---|
| 1 | FOLLOW / STAY | FOLLOW (assumed) |
| 2 | HIDE / CALL OUT | HIDE |
| 3 | RUN / LOOK | LOOK |
| 6 | OBEY / MOVE | OBEY (assumed) |
| 9 | FIGHT / FLOAT | FLOAT (assumed) |
| 12 | SAVE / LEAVE | SAVE (assumed) |

## Run log
- 31 Oct: the 09:43 run failed (the routine's fresh session had no repo access). The routine now runs in the original session (persistent). Parts 7–9 made in a catch-up run, delivered 13:00/17:00/20:00.
- 1 Nov: Parts 10–12 made by the 08:43 run (FLOAT assumed).
- 2 Nov: Parts 13–15 made (SAVE assumed); series finished; full YouTube compilation made. Asked the user for the next series topic.
