# Mitts Survives: production status (read and update this every daily run)

## Daily routine (set up 30 Oct 2026, user's request)
- Every morning at ~09:43 Europe/Sofia a fresh Claude session builds **3 new parts**, QA's them, commits/pushes to `main`, and sends them to the user.
- **Never post anywhere.** The user uploads manually. Send each video + its caption with `SendUserFile` (status `proactive`) and a push notification at its **posting time**: **13:00, 17:00 and 20:00 Europe/Sofia**. These come from general 2026 studies (Buffer, Hopper, SocialPilot, Shorts studies), not Metricool. No single study agrees, but three windows recur: lunchtime (~12–1 PM), late afternoon (~4–7 PM, strongest for Shorts) and evening (~6–11 PM, strongest for TikTok), all in the audience's local time. Assumes a mostly European audience; switch to TikTok/YouTube/Instagram analytics once there's data.
- Of each day's 3 parts, only the **3rd** ends on a real viewer vote ("YOU DECIDE", "PART N+1 TOMORROW"). Parts 1–2 of the day end on the no-vote card ("TO BE CONTINUED · PART N TODAY", `vote: null`).
- **Votes:** the user tells Claude which option won (in any session). Record it below immediately and push to `main`. If no result is recorded by the next run, pick the option that best fits the series plan, log it here as "(assumed)", and mention it in the day's first message.
- **Series length:** the current cave series is 15 parts. **Every later series is 25 parts.**
- **When a series ends:** don't start a new one on your own. Message the user (push notification) asking what the next series should be about, write `Next series: (waiting for user)` below, and skip production on later runs (just send a short reminder each day) until a topic is recorded here.

## Current series
- **Series:** Trapped in a Cave (15 parts), plan in `cave-series/CAVE_SERIES.md`
- **Done:** Parts 1–6 (Part 6 ends with the vote OBEY or MOVE)
- **Next part to make:** 7 ("Theo")
- **Next series:** (not chosen yet; ask the user when Part 15 is done)

## Vote log
| After part | Options | Winner |
|---|---|---|
| 1 | FOLLOW / STAY | FOLLOW (assumed) |
| 2 | HIDE / CALL OUT | HIDE |
| 3 | RUN / LOOK | LOOK |
| 6 | OBEY / MOVE | (waiting for user) |
