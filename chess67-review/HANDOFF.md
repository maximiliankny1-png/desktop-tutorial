# Handoff: Chess 67 reviewer chat (8 Dec 2026)

You are the reviewer for Chess 67. The app is built by the user's terminal Claude Code (the builder).
- Your job: review each release (the live site https://chess-67.pages.dev, the GitHub releases chess67-v*, the Supabase security) and write paste-ready prompts in chess67-review/vNNN/PROMPT.md.
- The user wants short, casual replies, finished results and low usage.

## State
- v1.8.1 is released (exe + APK, no Linux build yet). Review: chess67-review/v181/REVIEW.md.
- Brevo SMTP is set up on the production Supabase project ("maximilian.kny1@gmail.com's Project", ref nklszmlsmtlrlhtniybf), with the sender chess67support@gmail.com.
- A 4:45 AM Sonnet job was given to the builder, with ONLY these fixes:
  - email confirmation;
  - clearing the Actions artifacts and adding the 1.8.1 Linux build;
  - the "Upload a picture" button style;
  - installing 1.8.1 on the PC.
- v1.8.2 is for TOMORROW only: chess67-review/v182/PROMPT.md.
  - Part 0: 8 bug fixes (settings saving, the board resetting, the country picker, Esc, portrait, the chess.com rating for bots, a Friends tab, the puzzle buttons).
  - Part A: the website download section.
  - Part B: the first-start setup.
  - Part C: QA, release and install.

## FIRST THING TO DO
Reply to the user with exactly this message (the last message from the previous chat), then wait:

---
I added the puzzle buttons to the v1.8.2 prompt as fix 8 and pushed it. Since I don't know exactly what goes wrong for you, Claude Code has to try every button in every puzzle mode, on phone and desktop and in fullscreen, and fix whatever breaks. This is how each button will work:

- **Hint:** the first tap shows which piece to move, the second shows where it goes. It works on every move of a longer puzzle, not just the first one.
- **Solution:** plays the answer and counts the puzzle as missed.
- **Next puzzle:** always works.
  - In Rated, it asks once: "Skip? Counts as a loss."
  - In the other modes, it skips straight to a new puzzle.
- **All three** react on the first tap, and the buttons never stay greyed out after a puzzle ends.

There are also new tests that tap each button quickly over and over.

The message for tomorrow is the same:

```text
git pull, then read chess67-review/v182/PROMPT.md and do v1.8.2.
```
---

## Plan (not in any prompt yet): Chess67 Arbiter, the promo-code admin app (user, 12 Dec 2026)
- Name: **Chess67 Arbiter** (the user picked it). Ships with v1.10 (closed beta), so testers can get Plus.
- A small side app that lives **only on the user's PC** (never shipped, never in the public app or website) and talks to the Chess 67 Supabase project.
- It is the only place that **creates** promo codes (Plus for N days or forever, max uses, expiry, note), **validates/activates** them, lists who redeemed what, and **turns Plus off again** when a code's time runs out (plus a manual "revoke" button).
- Holds the service key locally (from the local `.env`), so it must stay off GitHub builds and out of the repo's shipped files.
- When we get to it: it replaces the `scripts/promo.mjs` command-line tool from v1.9 Part G. The in-app "Redeem code" button and the `redeem_promo` server function stay. Expiry should still also be enforced on the server (the `subscriptions` end date), so Plus ends on time even when the side app isn't running.

## Release plan (user, 13 Dec 2026): no Play Store at launch
- **2.0 launches without the Play Store:** website (also on phones), the Android APK from the website, and the desktop apps. No closed beta and no 12-testers/14-days rule. The old "v1.10 closed beta" step is dropped.
- **Play Store later,** once there are real players to be testers.
- **Plus on Android goes through Paddle** like web and desktop (no Google Play Billing while there's no Play Store). Keep any Play Billing code from v1.9 switched off.
- **Next prompt (after the 1.9 review) must include** (done: in v191/PROMPT.md Part F):
  - Android update check: on start, the APK compares its version with the website's `downloads.json`, and if a newer one exists, shows "Update available" and opens the APK download (signed with the same key, so it installs over the old one).
  - Plus checkout on Android through Paddle in the browser.
- **Before launch, the user checks:** whether Google's developer verification for APKs outside the Play Store already applies in Austria/EU.
- **Order:** 1.9 review and fixes, then 2.0 once the domain (playchess67.com) and Plus payments (business registration + Paddle) are ready. The user is away 18–30 Dec, so work resumes on 31 Dec.

## v1.10 plan (user, 13 Dec 2026)
- Finish the exam translations: the new exam questions from v1.9 into all 41 languages, run on **Sonnet or Haiku** to save usage, after the weekly limit resets (week of 14 Dec; not 18-30 Dec).

## v1.10.1 status (14 Dec 2026)
- **Paused:** the exam translations wait for a fresh weekly usage limit (after 31 Dec).
- **Done:** German, saved on branch `v1101-wip`, not merged. `v1101/PROMPT.md` says to resume from it.
- **This week (user):** functions, bug fixes, ads and the Paddle setup. No translations.
- **v1.10.1 released (14 Dec):** only the language-change confirmation. Exam translations will ship as v1.10.4 (v1.10.2 = one-click updates, v1.10.3 = Game Review fix + macOS, chess67-review/v1103/PROMPT.md).
