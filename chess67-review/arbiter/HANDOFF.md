# Handoff: Chess67 Arbiter (new chat)

Paste this to start: `Read chess67-review/arbiter/HANDOFF.md and build Chess67 Arbiter.`

## What it is
A small admin app that runs **only on the user's PC**. It is the only place that creates and manages Plus promo codes for Chess 67. It is never shipped with the app or the website.

It must be able to:
- **Create** codes: Plus for N days or forever, max uses, an expiry date, a note (e.g. "testers").
- **List** codes and who redeemed them (username, date, when Plus ends).
- **Disable** a code, **revoke** Plus from one account, and **extend** someone's Plus.
- **Show** expired Plus entries and switch them off (the server also ends Plus on time by itself, see below).
- **Give** Plus directly to an account without a code (developer, friends).

## How Chess 67 is set up (read only, don't change it from this chat)
- Supabase production project ref `nklszmlsmtlrlhtniybf`, dev project ref `mxjjwtahnrluwwtrosse`. Use **dev** while building, and switch to prod with a clear toggle that shows a red "PRODUCTION" banner.
- The tables come from Chess 67 v1.9 (Part G in `chess67-review/v190/PROMPT.md`):
  - `promo_codes`: code stored hashed, plus days or forever, max uses, expiry, note, disabled.
  - `promo_redemptions`: who used which code, and when.
  - `subscriptions`: Plus entries with source `promo`, `paddle`, `play` or `grant`, and an end date or none for forever.
  - Check the real column names in `chess67/supabase/migrations/` once v1.9 is out. If v1.9 isn't out yet, build the interface against those names and connect it later.
- In v1.9 a small command-line tool `scripts/promo.mjs` does part of this. Arbiter replaces it.

## Rules
- **Independent:** don't edit anything in `chess67/` or add Supabase migrations from this chat. If the database needs a change, such as a new column or the expiry job, write it down in `chess67-review/arbiter/NEEDS.md` so the Chess 67 builder can do it.
- **Secret key:** Arbiter uses the Supabase **service key**, which can do anything in the database.
  - The key stays in a local `.env` next to the app, and that file is never committed.
  - The desktop-tutorial repo is **public**, so build the app outside it, in `C:\Chess67 Arbiter\` (its own folder, with an optional private git repo, never pushed to a public remote).
  - Only this handoff stays in the public repo.
- **Local only:** Arbiter listens only on `127.0.0.1` and has a local password, so other devices can't reach it.
- **Plus ends on time without Arbiter:** the server must end Plus on its own, using the end date in `subscriptions` and a scheduled job. If v1.9 doesn't do that, add it to NEEDS.md.
- **Codes:** generate them randomly, at least 10 characters with no look-alike characters (no 0/O or 1/I), and show each code once on creation. Only a hash is stored.

## Suggested build (keep it small)
- A Node script serving one local web page on 127.0.0.1, started by a `Start Arbiter.bat` on the desktop.
- Use the Chess 67 look where it's cheap: the Figtree font and the green board colours `#eeeed2` / `#769656`.
- Use a Tauri app only if the user asks for a real window later.

## Done when
- On **dev**: create a 30-day code for 3 uses, redeem it in the Chess 67 app, see the redemption in Arbiter, revoke it, and Plus is gone in the app.
- An expired entry ends on its own.
- `.env` is git-ignored, and no key appears in any file outside `C:\Chess67 Arbiter\.env`.
- A short README in the app folder explains how to start it and how to switch between dev and prod.
