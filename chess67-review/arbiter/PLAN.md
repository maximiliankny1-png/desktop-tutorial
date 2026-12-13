# Chess67 Arbiter: plan

Status: **built 13 Dec 2026** in `C:\Chess67 Arbiter\` (private, outside this repo), against v1.9. Written 12 Dec from `HANDOFF.md` and Part G. Changes from the plan below: codes are created through `promo_create` (no dashes, because the server hash keeps them); gifts are `promo` rows with `external_id` `grant:<uuid>`; `dev` rows are editable like promo rows. See `NEEDS.md` for what v1.9 already covers.

v1.9 is not in `chess67/supabase/migrations/` yet (the newest is v1.8.3), so Arbiter is built against the Part G names below. Every table and column name lives in one file (`schema.mjs`), so connecting to the real v1.9 schema is a one-file change. What the Chess 67 builder has to add or confirm is in `NEEDS.md`.

## 1. What it is

- A Node script (Node 26 is installed) with **no npm dependencies**: `node:http` serves one local page, built-in `fetch` talks to Supabase, and `node:crypto` makes the codes, hashes and password check. Without dependencies there's nothing to install or audit, and no supply-chain risk next to the service key.
- It lives in `C:\Chess67 Arbiter\`, outside the public repo. It can have its own private git repo there, which is never pushed to a public remote. The public repo gets only this plan, `NEEDS.md` and `HANDOFF.md`.
- `Start Arbiter.bat` on the desktop starts the server and opens `http://127.0.0.1:6767` in the browser. Closing the console window stops it.

```
C:\Chess67 Arbiter\
  arbiter.mjs        server: routes, login, the Supabase calls
  schema.mjs         every table and column name in one place
  codes.mjs          code generation, normalising, hashing
  public\index.html  the page (plain HTML, CSS and JS, Figtree, board greens)
  test\*.test.mjs    node:test unit tests
  .env               keys and password hash (git-ignored, never leaves this folder)
  .env.example       same keys, empty values
  .gitignore         .env, arbiter-log.jsonl
  arbiter-log.jsonl  local action log (no keys, no plain codes)
  README.md          how to start it, how to switch dev/prod
  Start Arbiter.bat  (copied to the desktop as a shortcut)
```

## 2. Screens

One page with a top bar and five tabs. The top bar shows the environment: a calm green **DEV** pill, or a full-width red **PRODUCTION** banner on every screen.

1. **Sign in.** One password field. Nothing else loads until you're signed in.
2. **Codes**
   - A table: code label (first 4 characters plus a note, since the full code is never stored), Plus length (30 days / forever), uses (2 of 3), expires, note, status (active / used up / expired / disabled).
   - **New code** form: days or forever, max uses, expiry date (optional), note. After you press Create, the code shows **once** in a big box (`K7PM-QX4R-9TWA`) with a Copy button and "You won't see this again." It can't be shown again later.
   - Click a row to open the code: its redemptions (username, date redeemed, when their Plus ends) and a **Disable** button.
3. **People**
   - Search by username (and by email, via Supabase's admin users API).
   - A person shows all their Plus entries: source (promo / grant / paddle / play), start, end or "forever", status.
   - Actions on `promo` and `grant` entries: **Extend** (+7 / +30 / +365 days, a date, or forever) and **Revoke** (ends it now). `paddle` and `play` entries are read-only, because those belong to the payment systems. Arbiter would only put them out of step.
   - **Give Plus**: N days or forever, with a note ("developer", "friend"). It adds a `grant` entry with no code.
4. **Expired:** entries whose end date has passed but that are still marked active. This list should stay empty once the server's own expiry job runs (NEEDS.md). It has a **Switch off all** button for clean-up and as a fallback.
5. **Settings**
   - The environment switch (below).
   - A **schema check**: it reads the expected tables and columns from the selected project and shows a green tick, or "v1.9 isn't on this project yet: these columns are missing", instead of failing with errors.
   - The last 50 lines of the local action log.

Look: Figtree, a `#eeeed2` background with `#769656` accents, one dense table per screen. Every destructive action (disable, revoke, switch off, anything in prod) asks for a confirm that names the person or code.

## 3. Connecting to Supabase

- `.env` holds two sets of settings: `DEV_URL`/`DEV_KEY` (project `mxjjwtahnrluwwtrosse`) and `PROD_URL`/`PROD_KEY` (project `nklszmlsmtlrlhtniybf`). The key is the **secret/service key**, never the anon/publishable one.
- The server calls PostgREST (`/rest/v1/...`) with the key in the `apikey` and `Authorization` headers. It uses the Auth admin API (`/auth/v1/admin/users`) only to search by email. The service role bypasses RLS, so the tables stay locked to app users exactly as Part G requires.
- It reads and writes the tables directly: insert into `promo_codes`, select `promo_redemptions` and `subscriptions`, and update `disabled`, `ends_at` and `status`. Usernames come from `profiles` in a second query, joined in Arbiter, so no foreign key to `profiles` is needed.
- **Hashing must match `redeem_promo`.** Arbiter normalises a code (uppercase, drop spaces and dashes) and stores `sha256` hex of that. `redeem_promo` must do the same (`encode(digest(upper(regexp_replace(code,'[^A-Za-z0-9]','','g')),'sha256'),'hex')`). This is item 1 in NEEDS.md. A unit test pins the exact hash of a known code so both sides can be checked against it.
- **Dev by default, every start.** Switching to prod: Settings → "Switch to PRODUCTION" → type `PRODUCTION` to confirm. The red banner appears everywhere, and Arbiter falls back to dev after a restart or 30 idle minutes. Dev and prod keys are never mixed: each request takes both the URL and the key from the same environment.

## 4. Keeping the secret key safe

- **Where it is:** only in `C:\Chess67 Arbiter\.env`. You paste the key into that file yourself (I won't put it in chat or in any other file). `.gitignore` lists `.env` from the first commit. On startup Arbiter refuses to run if `.env` is tracked by git or if the folder sits inside `desktop-tutorial`.
- **Never in the browser:** the page only talks to Arbiter's own `/api/*`. The key is read in the server and never sent to the page, written to a log, or included in an error message (errors are scrubbed of the key before they're shown).
- **Only this PC can reach it:** it listens on `127.0.0.1` only, never `0.0.0.0`. Windows Firewall isn't involved because nothing listens on the network.
- **Only you, even on this PC:**
  - Password login. The hash (scrypt, with a salt) is in `.env`, set with `node arbiter.mjs set-password`.
  - Sessions are random 32-byte tokens held in memory, in an `HttpOnly; SameSite=Strict` cookie. You're signed out after 30 idle minutes or a restart. Login is limited to 5 tries a minute.
  - Every request must have `Host: 127.0.0.1:6767`, which blocks DNS-rebinding attacks from websites you visit. Every write must come from the same `Origin` and carry a CSRF token, so another tab can't trigger actions.
- **Least power:** Arbiter only ever touches `promo_codes`, `promo_redemptions`, `subscriptions` and reads `profiles`. Nothing else is coded in.
- **If the key leaks:** rotate it in the Supabase dashboard (API settings), paste the new one into `.env`, restart. The README says this.
- **Plain codes are never stored:** a new code is shown once and then dropped from memory. The log only records the code's id, its first 4 characters and the action.

## 5. Codes

- The alphabet is `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (31 characters, no `0 O 1 I L`). Each code is 12 characters from `crypto.randomInt`, about 59 bits, shown as `XXXX-XXXX-XXXX`. The dashes are only for reading: redeeming works with or without them, in any case.
- One-use-per-account, the rate limit and the "expired / used up / wrong code" messages live in v1.9's `redeem_promo`, not in Arbiter.

## 6. Build steps, in order

1. **Folder and safety first:** create `C:\Chess67 Arbiter\`, a private `git init`, `.gitignore`, `.env.example`, the startup guards (`.env` not tracked, not inside the public repo) and `set-password`.
2. **`codes.mjs` with tests:** generation (alphabet, length, randomness), normalising, the sha256 hash pinned to a fixed test vector.
3. **Server shell:** `127.0.0.1` only, the Host and Origin checks, login, sessions, CSRF, rate limit, key scrubbing. Tests: wrong Host refused, no session refused, cross-origin POST refused.
4. **Supabase layer:** `schema.mjs`, a small PostgREST client, the schema check, the dev/prod switch and its auto-fallback.
5. **Codes tab:** list, create with one-time reveal, detail with redemptions, disable.
6. **People tab:** search, Plus entries, give, extend, revoke.
7. **Expired tab and Settings:** the list, switch off all, the log viewer.
8. **The page:** the Chess 67 look, the PRODUCTION banner, confirms, empty and error states.
9. **`Start Arbiter.bat`, README:** start, stop, dev/prod, setting the password, rotating the key.
10. **Leak check:** search the whole PC folder and the public repo for the key (and for anything starting `sb_secret_` or `eyJ`): it may appear only in `.env`.
11. **End-to-end on dev, once v1.9 is on dev** (the handoff's "done when"):
    - Create a 30-day code with 3 uses, redeem it in the Chess 67 app, see the redemption in Arbiter, revoke it, and Plus is gone in the app.
    - An entry with an end date in the past ends on its own (the server job), with Arbiter closed.
    - Until v1.9 is on dev, steps 1 to 10 are tested with the schema check showing what's missing, and the UI runs against a fake in-memory backend (`ARBITER_FAKE=1`).

## 7. What Arbiter replaces

`scripts/promo.mjs` from v1.9 (create, list, disable). Once Arbiter works on prod, the Chess 67 builder can delete it or leave it. It doesn't matter to Arbiter.
