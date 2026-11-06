# Mitts Survives: production status (read and update this every daily run)

## Production (no schedule since 3 Nov 2026)
- The user cancelled the daily routine: **no automatic videos, no scheduling, no push notifications.** Make videos only when the user asks; send them with captions via `SendUserFile`. Never post anywhere.
- **Art style:** the cartoon style in `cave-series/source/cartoon.js` for everything from now on.
- **Votes:** record any winner the user mentions in the log below. If a part is needed and a vote is unknown, pick the option that fits the plan, log it as "(assumed)" and say so.
- **Series length:** every new series is **25 parts**. Within a series, parts made on the same day: only the last one gets a real vote.
- **When a series ends:** make the full landscape YouTube video with `source/compile_series.py` (story only, chapters) and ask the user for the next topic.

## Current series
- **Series:** Dead City (**7 parts, 2–3 min each**, the user's choice on 4 Nov 2026, overriding the 25-part default), plan in `dead-city/DEAD_CITY.md`. Zombies ("the Pale") in the city, picking up from the cave finale. Made with the new `/stick-figure`-based engine (`dead-city/source/`) plus a `/map-route` map shot.
- **Done:** all 7 parts (4-6 Nov) + the long 16:9 YouTube cut. From Part 2 on there are no votes (YouTube end card instead). **The series is finished.**
- **Next series:** waiting for the user.

## Previous series
- Trapped in a Cave (15 parts), finished 2 Nov 2026, plan in `cave-series/CAVE_SERIES.md`. Full YouTube video (95 MB, not committed; rebuild with `compile_series.py`).

## Vote log
| After part | Options | Winner |
|---|---|---|
| 1 | FOLLOW / STAY | FOLLOW (assumed) |
| 2 | HIDE / CALL OUT | HIDE |
| 3 | RUN / LOOK | LOOK |
| 6 | OBEY / MOVE | OBEY (assumed) |
| 9 | FIGHT / FLOAT | FLOAT (assumed) |
| 12 | SAVE / LEAVE | SAVE (assumed) |
| Dead City 1 | RUN / HIDE | RUN |
| Dead City 2+ | (no more votes, user's choice 5 Nov) | |

## Run log
- 31 Oct: the 09:43 run failed (the routine's fresh session had no repo access). The routine now runs in the original session (persistent). Parts 7–9 made in a catch-up run, delivered 13:00/17:00/20:00.
- 1 Nov: Parts 10–12 made by the 08:43 run (FLOAT assumed).
- 2 Nov: Parts 13–15 made (SAVE assumed); series finished; full YouTube compilation made. Asked the user for the next series topic.
- 4 Nov: Dead City Part 1 made (user asked: zombies in the city, 7 parts of 2–3 min, new animation skills + map).
- 3 Nov: cave series re-rendered in the cartoon style; full cartoon YouTube video sent. The user made the cartoon style the default and cancelled the daily schedule and notifications.
