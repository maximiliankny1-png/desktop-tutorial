# Chess 67: cloud build plan while the user travels (18-30 Dec 2026)

You are a cloud Claude Code chat. Your job: schedule cloud builder and reviewer runs for Chess 67 versions **1.10.3, 1.10.4 and 1.10.5**, so they get built while the user (Max, 17, lives in Bulgaria, EET) is away. The user checks and merges from their phone. Don't build anything yourself in this chat. Set up the schedule, confirm it with the user, done.

## The project in 6 lines
- Chess 67 is a chess learning app. Repo: `maximiliankny1-png/desktop-tutorial`, app code in `chess67/`, planning and prompts in `chess67-review/`.
- Website https://chess-67.pages.dev (Cloudflare Pages); desktop apps (Tauri); Android APK from the website (no Play Store); Supabase backend.
- Every version has a prompt: `chess67-review/vNNNN/PROMPT.md` (1.10.3 = `v1103`, 1.10.4 translations = `v1101` (old folder name, the prompt says v1.10.4), 1.10.5 = `v1105`).
- Reviews go in `chess67-review/vNNNN/REVIEW.md`. Builder notes go in `chess67-review/SESSION_HANDOFF.md`. Read `chess67/CLAUDE.md` for the builder's rules.
- Plus/payments (Paddle) stay switched off. Never touch Paddle, prices, signing keys or secrets.
- Released apps update themselves (one-click updater since 1.10.2), so a bad release reaches users fast: be careful.

## How each version runs in the cloud (overrides the prompts' release steps)
The prompts were written for the builder on the user's PC ("deploy", "install on the user's PC", "release all downloads"). In the cloud, do this instead:
1. **Build run** (scheduled cloud task): `git pull`, work on a branch `release/1.10.N`, follow `vNNNN/PROMPT.md`, bump the version (package.json, tauri.conf.json, Android versionName + versionCode), write `chess67-review/vNNNN/RELEASE_NOTES.md` where NNNN is the version without dots (1.10.4 = `v1104`, even though its prompt is in `v1101`; 2-3 short bullet lines), run all unit tests + the production build, push, and open a pull request into `main`. **Don't merge.** No deploy, no tags. The PR description gets the builder's summary, including anything not done or not tested.
2. **Review run** (scheduled cloud task, a few hours after the build run): read the PR, check it against the prompt, run the tests, check that no secrets were added (signing keys, tokens, `.env` values). Write `vNNNN/REVIEW.md` on the PR branch and post a PR comment that starts with **"Verdict: good"**, **"Verdict: good with notes"** or **"Verdict: don't merge"**, plus 3-6 plain short bullet points (the user reads it on a phone, so keep it simple).
3. **The user merges** from the GitHub app when the verdict is good. Merging to `main` starts the GitHub Actions release (desktop + Android + macOS if a runner is free + Supabase migrations + website). Check `chess67-review/cloud/CI_STATUS.md` first: if it doesn't exist or says the release isn't fully in CI yet, **stop and tell the user**, because then merging won't release everything.

## The schedule (propose it, adjust to the user's answer, then create it with /schedule)
Times are EET. One version at a time; the next build run starts only if the previous PR was merged (check; if not, the run writes a PR comment "waiting for 1.10.N to be merged" and exits).
| Run | When | Model |
|---|---|---|
| 1.10.3 build (Game Review 2.0 + macOS), **skip if 1.10.3 is already released** | the day after the user's weekly usage limit resets (ask the user which day; they only have ~15% left until then), 10:00 | Opus |
| 1.10.3 review | same day, 20:00 | Sonnet |
| 1.10.4 build (exam translations) | 2 days after the 1.10.3 build, 10:00 | Sonnet main + Haiku helpers for the batches |
| 1.10.4 review | same day, 20:00 | Sonnet |
| 1.10.5 build (bug fixes + small additions from `v1105/USER_NOTES.md`) | 2 days after the 1.10.4 build, 10:00 | Sonnet |
| 1.10.5 review | same day, 20:00 | Sonnet |
**Models are fixed (user, 16 Dec): set the model on every scheduled task exactly as in the table. Never just use whatever model is the default or available.** For 1.10.4 the main run is Sonnet and it hands the translation batches to **Haiku** helpers (subagents with model haiku), with Sonnet only doing the spot checks and weaker languages, as the prompt says. If a task can't be created with its model, tell the user instead of picking another.

Each scheduled task's prompt: "git pull, read chess67-review/cloud/HANDOFF.md (section 'How each version runs in the cloud'), then do the build run [or review run] for v1.10.N using chess67-review/vNNNN/PROMPT.md."

## Cloud environment (check before scheduling)
- Network: the runs need github.com, npm, lichess.org (cloud eval, games) and database.lichess.org (1.10.3 rating calibration). If the environment blocks them, tell the user to switch it to full network access, or 1.10.3's rating training can't run.
- No secrets in the cloud environment. Everything secret lives in GitHub Actions secrets.
- No Android emulator or desktop install in the cloud: builder runs test with unit tests and headless browser screenshots, and say in the PR what couldn't be tested on a real device.

## Rules
- Usage: cloud runs use the user's normal weekly limit. If a run gets close to the limit, it stops at a clean point, pushes, and says where it stopped (the translations prompt already commits per language).
- Never merge, tag, deploy, rotate keys, change secrets, change Paddle, or post anywhere. Never schedule more than the table above without the user's yes.
- Write to the user simply: short, casual, no jargon.
- If something breaks after a merge: tell the user in the PR and point them to the manual "rollback" workflow in GitHub Actions (described in CI_STATUS.md).
