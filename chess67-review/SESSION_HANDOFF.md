# Session handoff: v1.9.4 (14 Dec 2026, builder on the PC)

User request: added the Meridian piece set (CC0, closest free look to Maestro; Maestro itself stays out). The user says the v1.9.3 sounds are good. Paddle still left for the user.

---

# Session handoff: v1.9.3 (14 Dec 2026, builder on the PC)

- **15 Dec, open:** macOS 1.10.2 was not built (postponed by the user). Read `v1102/NOTES_FOR_COORDINATOR.md`.

Did `v193/PROMPT.md`: Lichess import with the player's token (not connected: connect button), Game Review starts empty after a restart, 8 new piece sets (Firi, Kiwen-suwi, Letter, Mono, Shahi + our Walnut, Slate, Punch), 4 new sound sets. No database or edge-function change. `scripts/test-v193.mjs` and `npm test` pass. Paddle is still left for the user.

---

# Session handoff: v1.9.2 (13 Dec 2026, builder on the PC)

Did `v192/PROMPT.md`. **Released:** tag `chess67-v1.9.2` (exe, dmg, AppImage, deb, signed APK versionCode 25), website deployed, installed on the PC. No database migration and no edge-function change.

- **Lichess:** fullscreen in Lichess games (same layout as online games); Game Review > Import > From Lichess (30 recent games, Chess960 too).
- **Plus page:** https://chess-67.pages.dev/plus (euro prices, renewal, Terms / Privacy / Refunds / Legal notice, "Coming soon"). Terms name Paddle as merchant of record and say it handles refunds.

## Not passed / still open
1. **Paddle sandbox test stopped at checkout:** Paddle answers `transaction_default_checkout_url_not_set`. In sandbox-vendors.paddle.com > Checkout > Checkout settings, set **Default payment link** to `https://chess-67.pages.dev/` (the live account needs the same). Then: `VITE_PLUS_TEST=1 npx vite build --mode development --outDir dist-e2e` and `PLAN=monthly node scripts/test-v192-paddle.mjs`, then `PLAN=yearly`. Webhook, Plus and portal cancel are **not tested**; the script's steps after the price screen have never run, so selectors may need fixing.
2. **Real Lichess import not confirmed:** from this PC the export (`/api/games/user/{name}`) answered 404 for every user, in the live-site test too, so the app shows "Something went wrong". List, 960 opening and error messages pass against mocked Lichess data. Try it in a normal browser (More > Review > Import > From Lichess); if it fails there too, look at what Lichess now requires for that endpoint.

---

# Session handoff: v1.9.1 (13 Dec 2026, builder on the PC)

Did `v191/PROMPT.md` (details: CHECKLIST.md 2026-12-13 v1.9.1, `chess67/CLAUDE.md` v1.9.1 line). Online ratings are now FIDE Elo; games keep running when you open other tabs (bar with clocks at the top); custom clocks, Chess960 and custom positions everywhere; no takebacks in rated games; Game Review: "Fix your N mistakes" card, rarer Brilliant, deeper search, checked Coach Ellis notes; courses start at the beginning of a course; Android pays through Paddle and checks the website for updates.

**Production status:** see the end of this entry (RELEASE).

## Going live with Plus through Paddle (what you must do)
Everything is wired for **sandbox** and Google Play Billing is off (`PLAY_BILLING = false`): web, desktop and Android all open Paddle's checkout on the website; `paddle-webhook` writes the subscription (created / updated = renew / canceled / past_due / paused / resumed; refunds and chargebacks via `adjustment.*` end Plus at once); the app re-reads Plus after checkout. `plus_live` stays **off**.
1. **Paddle sandbox first** (sandbox-vendors.paddle.com, free, no verification): product "Chess 67 Plus", prices USD 2.99 / month and USD 19.99 / year. Developer tools > Authentication: a client-side token + an API key. Notifications: destination `https://mxjjwtahnrluwwtrosse.supabase.co/functions/v1/paddle-webhook` (dev), events `subscription.*` + `adjustment.*`, copy the secret.
   - `chess67/.env.development`: `VITE_PADDLE_CLIENT_TOKEN=test_...`, `VITE_PADDLE_ENV=sandbox`, `VITE_PADDLE_PRICE_MONTHLY=pri_...`, `VITE_PADDLE_PRICE_YEARLY=pri_...`
   - dev secrets: `supabase secrets set --project-ref mxjjwtahnrluwwtrosse PADDLE_WEBHOOK_SECRET=... PADDLE_API_KEY=... PADDLE_ENV=sandbox`
   - test card 4242 4242 4242 4242 (any future date, CVC 100); then `C67_TEST_PADDLE_SECRET=<secret> node scripts/test-v190-backend.mjs` runs the signed-webhook check too.
2. **Live:** a Paddle live account: business details + identity verification (needs the registered business), website review (chess-67.pages.dev with terms, privacy, refund policy, prices visible), **payout bank account** (Payouts > bank details). Recreate the product + the two prices in live.
3. **Live keys, where they go:** public ones in `chess67/.env.production` (`VITE_PADDLE_CLIENT_TOKEN=live_...`, `VITE_PADDLE_ENV=production`, `VITE_PADDLE_PRICE_MONTHLY`, `VITE_PADDLE_PRICE_YEARLY`), then `npm run deploy` and a new app release; secret ones only as Supabase secrets on prod: `supabase secrets set --project-ref nklszmlsmtlrlhtniybf PADDLE_WEBHOOK_SECRET=... PADDLE_API_KEY=... PADDLE_ENV=production` (notification destination `https://nklszmlsmtlrlhtniybf.supabase.co/functions/v1/paddle-webhook`).
4. **Turn it on:** SQL editor on prod: `update public.app_config set value = 'true' where key = 'plus_live';`
Google Play Billing is not needed any more (no Play Store); its code stays for later.

## Not done / skipped
- A Paddle sandbox account and a signed end-to-end webhook: needs an account (signing up in your name), skipped as the prompt says.
- Real Lichess game (no Lichess test account); the 960/custom challenge parameters follow the official API.
- Coach Ellis's lines stay English (all coach speech is English by design); the 41 new UI strings are in all 40 languages.
- **RELEASE (pending):** code is on `main`, dev Supabase has the migration + functions and passes every test, the signed APK 1.9.1 (versionCode 24) is built in `C:\Chess 67\release\`. Production steps need approval first (the agent was not allowed to change the production database on its own): `supabase db push --remote --yes` (prod link), `supabase functions deploy --use-api --yes`, then `npm run deploy`, tag `chess67-v1.9.1` (CI builds exe/dmg/AppImage/deb), `gh release upload chess67-v1.9.1 release/Chess67.apk`, install on the PC, and `TARGET=prod` live game test. Don't deploy the website before the prod migration (Chess960/custom challenges and Elo need it; standard play works either way).
- The prompt's formula reads `E = 1 / (1 + 10^(-(opponent - you)/400))`, which would give the stronger player the lower expectation; the code uses FIDE's actual formula `1 / (1 + 10^((opponent - you)/400))` (tests against FIDE's table).

---

# Session handoff: v1.9.0 (12 Dec 2026, builder on the PC)

Did `v190/PROMPT.md` (details: CHECKLIST.md 2026-12-12 v1.9.0, `chess67/CLAUDE.md` v1.9.0 line). **Plus is built and switched off** (`app_config.plus_live = false`): nothing is limited and no price is shown until you turn it on. Also: private live-game channel, the 12 non-commercial piece sets removed (`LICENSES.md`), Play > Lichess, Game Review on one page with "Fix your mistakes", promo codes, courses start at your level, 10-question exams, ad spaces (off), golden king badge / top-bar entry / dev avatar.

## Your to-do list for turning on Plus
1. **Register the business** (needed by Paddle, Google Play payments, VAT and the legal notice). Then update `PROVIDER` in `scripts/legal-pages.mjs` and run `npm run legal`.
2. **Paddle** (paddle.com): create an account and finish verification (business details, website review). Create the product "Chess 67 Plus" with two prices: USD 2.99 / month and USD 19.99 / year. Then:
   - Developer tools > Authentication: a **client-side token** and an **API key**.
   - Notification destination: URL `https://nklszmlsmtlrlhtniybf.supabase.co/functions/v1/paddle-webhook`, events `subscription.*` and `adjustment.*`; copy its **secret**.
   - Customer portal: on (default).
   - In `.env.production` (public values): `VITE_PADDLE_CLIENT_TOKEN=...`, `VITE_PADDLE_ENV=production`, `VITE_PADDLE_PRICE_MONTHLY=pri_...`, `VITE_PADDLE_PRICE_YEARLY=pri_...`.
   - Supabase secrets (prod): `PADDLE_WEBHOOK_SECRET`, `PADDLE_API_KEY`, `PADDLE_ENV=production`.
   - Try it first with a Paddle **sandbox** account (`VITE_PADDLE_ENV=sandbox`, `PADDLE_ENV=sandbox`, sandbox keys) on the dev project.
3. **Google Play**: Play Console > set up a **payments (merchant) profile**; upload the app (package `com.chess67.app`, signed with the existing key) at least to internal testing; Monetize > Subscriptions: `plus_monthly` and `plus_yearly` with one base plan each (auto-renewing). Google Cloud: a **service account** with access in Play Console (Users and permissions: view financial data, manage orders and subscriptions); its JSON key -> Supabase secret `GOOGLE_PLAY_SERVICE_ACCOUNT`. Real-time developer notifications: a Pub/Sub topic with a push subscription to `https://nklszmlsmtlrlhtniybf.supabase.co/functions/v1/play-verify?key=<random>` and the same random string as secret `PLAY_RTDN_KEY`. Add license testers for test purchases.
4. **Secrets**: `supabase secrets set --project-ref nklszmlsmtlrlhtniybf NAME=value ...` (never commit them).
5. **Turn it on**: in SQL (Dashboard > SQL editor): `update public.app_config set value = 'true' where key = 'plus_live';` (apps pick it up within 30 min / on the next start). Turning it off again is the same with `'false'`.

Ads (later, optional): business registration + an EU consent banner (CMP) first, then AdSense (website) / AdMob (Android, needs a native plugin), ids in `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT_SIDE`, `VITE_ADSENSE_SLOT_BANNER`, and `update public.app_config set value='true' where key='ads_live'`. Until then the spaces show our own posters, and only once Plus is on.

Promo codes: put the prod secret key (`sb_secret_...`) as `SUPABASE_SECRET_KEY=` in `C:\Chess 67\.env.local` (git-ignored), then `node scripts/promo.mjs create --days 30 --uses 10 --note testers` / `list` / `disable <code>`.

## Not done / skipped
- Exams stay English (all course content is English by design; only the UI is translated).
- No real Lichess game was played (no Lichess test account); the Board API flow is covered by a mocked stream.
- The correctly signed Paddle webhook was not run end to end (setting a test secret on dev was refused in agent mode); bad/missing/wrong-secret signatures are rejected on dev, signing logic is unit-tested.
- App icon and profile pictures unchanged, as asked (Part D/E).

---

# Session handoff: v1.8.4 (11 Dec 2026, builder on the PC)

Did `v184/PROMPT.md` (details: CHECKLIST.md 2026-12-11 v1.8.4, `chess67/CLAUDE.md` v1.8.4 line + "Where data lives"). **Online moves** now reach the opponent by Realtime broadcast (~60 ms on prod) and older server copies can't roll a move back; `make-move` (deployed to dev + prod) waits for the move it answers and answers `{warm:true}`. **Per-player data:** sign-out resets the device to a new player's state; another account fully replaces local data. **Defaults:** Green, Classic, Soft felt 40%. **Skill question** on first start (web Home card, app setup step, Settings). Test accounts made on prod by `scripts/test-v184.mjs` (`maximilian.kny1+c67v184...` plus-addresses, confirmed by SQL) were deleted by the script; their confirmation emails may be in the inbox. Release `chess67-v1.8.4` (exe, AppImage, deb, signed APK; dmg waits for a macOS runner, re-run `npm run deploy` when it lands), website live with 1.8.4, installed on the PC. Skipped: desktop-app account-switch test and clean WebView folder start (would wipe the user's own local data on this PC).

# Session handoff: v1.8.3 (11 Dec 2026, builder on the PC)

Did `v183/PROMPT.md` (details: CHECKLIST.md 2026-12-11 v1.8.3, `chess67/CLAUDE.md` v1.8.3 line). **The country picker bug was a missing grant on production**, not the client: prod (newer Supabase defaults) never granted `public` functions to `authenticated`, so `get_profile` failed and the profile stayed null; the same broke friends, challenges, presence, the queue and the edge functions' table access on prod. Fixed by `20261211120000_v183_grants.sql` (pushed to dev + prod). Every future migration must grant what it creates; check prod ACLs, not only dev. Online play on prod has never actually worked before this; worth a real two-account game test.

# Session handoff: v1.8.2 (11 Dec 2026, builder on the PC)

Did `v182/PROMPT.md` (details: CHECKLIST.md 2026-12-11, `chess67/CLAUDE.md` v1.8.2 line). Main root causes: settings/board/Sev level were overwritten by the 1.8.0 sync (account copy always won; now newest change per field wins); the 1.8.1 puzzle buttons had class `main`, which picked up the page container's `.main` styles (scroll bars, 76 px padding). Friends is the 7th tab; website More has "Download the app" (`downloads.json` written by `npm run deploy`); the apps show a quick setup on first start when nobody is signed in. Tag `chess67-v1.8.2`, APK versionCode 20 (cert 8878ca3b).

**Downloads: DONE 11 Dec, the user made the repo public; all five links answer without login.** Was: the repo `desktop-tutorial` is **private**, so GitHub serves the release files only to signed-in members: the website's download buttons (correct 1.8.2 links, sizes, SHA-256, checked live) give visitors a 404. Fix: make the repo public (GitHub > Settings > General > Danger Zone > Change visibility; check first that nothing secret is in it: `signing\` and `.env` secrets were never committed), or host the files somewhere public (e.g. Cloudflare R2) and change `scripts/downloads-json.mjs`. Cloudflare Pages itself can't hold them (25 MiB per file).

**Release:** CI first failed again on the Actions artifact quota (0 artifacts, quota not yet recounted) and on macOS (the universal build needs the Stockfish sidecar under both arch names). Fixed: build jobs upload straight to the release (no artifacts, release job removed), `fetch-engine.mjs --native` copies the universal macOS binary to both names; the tag was moved to the fix commit. Release has exe, dmg, AppImage, deb + APK. Website deployed (1.8.2); 1.8.2 installed silently on the PC (NSIS /S) and started once: v1.8.2, 7 tabs, no download section in the app.

**Regression suite:** `npm run test:web` 288 PASS, 7 FAIL, all 7 the old "six tabs" / "Esc leaves focus mode" checks, updated in the script after that run (not re-run: ~25 min).

**macOS:** the workflow now builds an unsigned universal .dmg on every tag. Signing + notarising needs an Apple Developer account ($99/year); until then Mac users right-click the app > Open the first time (the download card says so).

**Country picker:** works on the dev project and the prod schema/grants are right; the original failure couldn't be reproduced. The save is now checked, retried once with a fresh session and shows "Something went wrong" if it still fails. If the user still sees it, ask for the toast text.

**Existing app users:** the quick setup also shows once for guests updating to 1.8.2 (no stored setup state); "Not now" up to 3 times.

---

# Session handoff: v1.8.1 (8 Dec 2026, builder on the PC)

Did all of `v181/PROMPT.md` (details: CHECKLIST.md 2026-12-08, `chess67/CLAUDE.md` v1.8.1 line). Puzzle buttons under the board on phones and in focus mode, Settings in categories with search, desktop window mode (Windowed / Windowed fullscreen / Fullscreen, F11, Esc), short rated games not rated (server), challenge rows wrap on phones. Production: migration `20261208120000_v181_short_games.sql` + all 5 functions deployed; website, APK (versionCode 19) and exe released.

**Email (DONE 8 Dec 2026):** Brevo SMTP is saved on production (sender chess67support@gmail.com). `supabase config push --yes` applied `enable_confirmations: true` + the three Chess 67 templates (confirm signup, reset password, change email; redirect https://chess-67.pages.dev/auth/callback); re-push says up to date. Email confirmation is now ON in production. A test sign-up (c67test1 plus-address) and a reset email were sent without error; the inbox could not be checked automatically (Gmail connector lacks scope), so check that the mails arrived and delete test user c67test1 in Dashboard > Authentication > Users.

**Release:** the `chess67-build` run for the tag failed at upload-artifact ("Artifact storage quota has been hit"), so the release was made by hand: Windows installer built on the PC + the signed APK. No Linux AppImage/.deb for 1.8.1. Fix before the next tag: delete old workflow artifacts (Settings > Actions > or `gh api repos/maximiliankny1-png/desktop-tutorial/actions/artifacts`) and/or set `retention-days: 1` on upload-artifact in `.github/workflows/chess67-build.yml`; GitHub recounts the quota every 6-12 h.

**Tell the user:** desktop: Settings > Display > Window mode; F11 toggles.

---

# Session handoff: v1.8.0 (7 Dec 2026, builder on the PC)

Did all of `v180/PROMPT.md` (details: CHECKLIST.md 2026-12-07 v1.8.0, `chess67/CLAUDE.md` v1.8.0 line). Live on https://chess-67.pages.dev (1.8.0), tag `chess67-v1.8.0`, APK versionCode 18.

**Supabase**
- Production `chess67`: ref `nklszmlsmtlrlhtniybf`, region **eu-west-1 (Ireland)**, not Frankfurt as planned (the privacy policy says Ireland). Test project `chess67-dev`: ref `mxjjwtahnrluwwtrosse`, Frankfurt, email confirmation off, used by `npm run dev`, `test:backend`, `test:e2e`, `shots-v180.mjs`.
- **A free Supabase project pauses after 7 days without traffic.** Open the site (or the dashboard) once a week if nobody plays; a paused project is restored from the dashboard.
- CLI: `npx.cmd supabase ...` on this PC (PowerShell blocks npx.ps1), or `node_modules/@supabase/cli-windows-x64/bin/supabase.exe`. Agent mode needs `--yes` for changes, `--remote` for the linked project; the link is in `supabase/.temp` (git-ignored, currently prod). Deploy: `supabase db push --remote --yes`, `supabase functions deploy --use-api --yes` (no Docker), `supabase config push --yes`.
- Function secret `C67_SECRET_KEY` = the project's new `sb_secret_` key (set with `secrets set --env-file`, never printed); the functions fall back to the platform's `SUPABASE_SERVICE_ROLE_KEY`.

**Settings changed (by config push, so `supabase/config.jsonc` is the record):** site URL `https://chess-67.pages.dev`; redirect URLs `/auth/callback`, `https://chess-67.pages.dev/**`, localhost 4173/1420, tauri://localhost, http://tauri.localhost, https://localhost; minimum password length 8; email OTP 6 digits; TOTP MFA off; email resend interval 60 s; all edge functions `verify_jwt = false` (they check the user themselves; publishable keys aren't JWTs). **Email confirmation is ON in production (since 8 Dec 2026)**. Rate limits: Supabase defaults; our own sign-in limit is 5/min per IP and per name in the `sign-in` function.

**Not done (needs the user):**
1. **Email (SMTP).** Supabase's built-in mailer only sends to the project's team members and allows no custom templates on the free plan, so confirmation and password-reset emails would not reach friends. Set up a free SMTP sender (e.g. Brevo or Resend) in Dashboard > Authentication > SMTP (sender chess67support@gmail.com or a domain), then: uncomment `template` and set `enable_confirmations: true` in `supabase/config.jsonc` and run `supabase config push --yes`. Until then sign-up works without confirmation and "Forgot password" only reaches team addresses.
2. Real-phone check of a live game between two people.

Next: push notifications for challenges (not in this version).

---

# Session handoff: v1.7.4 (7 Dec 2026, builder on the PC)

Did all of `v174/PROMPT.md` (details: CHECKLIST.md 2026-12-07, `chess67/CLAUDE.md` v1.7.4 line). Live on https://chess-67.pages.dev (1.7.4), tag `chess67-v1.7.4`, APK versionCode 17 (cert 8878ca3b) on the release. The 16 chapter-based lessons are finally transcript-checked (15 corrected). Tests: `npm test`, `test:review`, `test:web` 295/295, `scripts/test-v174.mjs` (local + live).

**Tell the user:** on the iPhone, delete Chess 67 from the home screen, open https://chess-67.pages.dev in Safari, Share > Add to Home Screen again: iOS copies the icon once and never refreshes it.

Open: real-phone check (iPhone icon after re-adding, music, Wi-Fi detection is unavailable in Safari so the full-engine option always shows there), native-speaker glance at the 15 new strings. Next: the v1.8 plan (accounts, friends, challenges, live games).

---

# Session handoff: v1.7.2 (6 Dec 2026, builder on the PC)

User requests after 1.7.1: white dark-mode headings, bigger Play button, Board vision blobs removed, openings trainer side panel explains the opening and every move, no animation for premoves / bullet, profile name + picture, classification per the user's definitions with rating leeway. All tests pass. Open: still the transcripts for the 16 chapter-based v1.7 lessons (YouTube blocked the PC), a real-phone check.

---

# Session handoff: v1.7.0 + v1.7.1 (6 Dec 2026, builder on the PC)

v1.7.1: 60 opening families in the Learn panel (94% of lines), emulator check of the APK (icon, dark Settings, edge-to-edge board) passed; YouTube transcripts still blocked from the PC.

Did all of `art-v161/PROMPT.md` (new faces + logo/icons, dark sticky bars, edge-to-edge phone boards, focus-mode actions, move list hide/show, lobby music, Sev 250 / steps of 25 / Recommended / chess.com rating, 26 piece sets, courses 27 / 122 with the 21 v1.2 lessons re-checked, openings Learn panel + move notes + hint). Details: CHECKLIST.md 2026-12-06 and `chess67/CLAUDE.md` (v1.7.0 line). Open: (1) the 16 new lessons are chapter-based (YouTube IP-blocked transcripts mid-session): re-check with the transcript API like `scripts/recheck-v12-lessons.py`; (2) real-phone check of the edge-to-edge board, music switching and the new icon on Android/iOS; (3) native-speaker glance at the 18 new strings.

---

# Session handoff: v1.6.0 "Today's three" (5 Dec 2026, builder on the PC)

Did all of `design-v16/PROMPT.md`. New interface replacing the five v1.5 themes: white/ink + one highlighter yellow (`--hi #ffd23f`), Figtree (self-hosted, Source Sans 3 kept as the Cyrillic/Greek/Vietnamese fallback), Light / Dark / Match device, the yellow marker on one heading per screen, chess-piece navigation (desktop floating dock, scaled 0.82 on board pages; phone six-piece tab bar to the bottom edge), section tabs (Learn, Review, More), Home = "Today's three" (lesson, daily puzzle with mini board, Sev with a daily line; checks + burst when done; week strip in the board colours; courses row; rating sparkline, recently earned, up next), Game Review with Coach Ellis's ink bubble, 4 stat tiles, eval graph, move chips and « ‹ Back [Next move ›] ». The board is untouched. Details: `chess67/CLAUDE.md` > Design. 60 new strings translated into all 40 languages (builder-written).

Checks: `npm test` and `npm run test:review` pass; `npm run test:web` 270 PASS / 1 FAIL (iPhone 14: Sev replied with a check, which correctly dropped the premove queue before the "tap to clear" step: random game content, board/premove code unchanged). Contrast >= 4.5:1 for text, muted, buttons, marker and active nav in both modes. APK versionCode 12, cert 8878ca3b. Open: real-phone check of the tab bar and safe areas (emulation only here), sounds/music on a real phone, a native-speaker glance at the new strings.

---

# Session handoff: v1.5.1 (3 Dec 2026, builder on the PC)

Small UI update, live on https://chess-67.pages.dev (build 1.5.1), tag `chess67-v1.5.1`. Icons in all five themes; the phone tab bar's colour now runs to the bottom edge; 12 original spot illustrations (`src/components/art/`) and short one-shot animations (never on the board); the website on phones asks once before downloading the 99 MB engine; Coach Ellis explains the idea of good moves. **Release binaries are no longer in git** (`release/` ignored, LFS removed): the workflow attaches the Windows/Linux builds, the signed APK (versionCode 11) is uploaded with `gh release upload`. Checks: `npm test`, `npm run test:review`, `npm run test:web` (403) all passed. Open: confirm on a real iPhone that the strip under the tab bar is gone; the Windows installer comes from the Actions run (not built locally this time).

---

# Session handoff: v1.5.0 (3 Dec 2026, builder on the PC)

**Live: https://chess-67.pages.dev** (build 1.5.0). Tag `chess67-v1.5.0`; `release/` has `Chess67.apk` (versionCode 10, cert 8878ca3b) and `Chess 67_1.5.0_x64-setup.exe`, both in **Git LFS** now (over 100 MB / at the limit). Installed on the user's PC.

## What's new
- Five UI themes (Oxford Blue default, Reading Room, Chapel, Exam Schools, Club Room) in Source Sans 3; the board never changes. Theme table + font rules in `chess67/CLAUDE.md` > Design.
- Interface in 41 languages (UI only; lessons, openings, notation and the coach's speech stay English), RTL for Arabic, Hebrew, Persian, Urdu.
- Cartoon faces: Sev (4 moods) in Play; Coach Ellis (4 moods) with a speech bubble per move in Game Review.
- Stockfish 19 with the full NNUE net: native on desktop, 99 MB WASM on web/Android (downloaded on the first review, then offline).
- Move classifications on chess.com's expected-points scale.

## Checked
`npm test`, `npm run test:review`, `npm run test:web` (378 checks, all five themes on desktop / Pixel 7 / iPhone 14, de/fi/ar), live-site desktop run, desktop app review with the native engine. Details: CHECKLIST.md 2026-12-03 (v1.5.0).

## Not checked / open
1. **User:** a real phone: sounds and Home music (no emulator here has Web Audio), and the 99 MB engine download on mobile data (first review only).
2. **User:** a real iPhone (WebKit emulation only here) and the Android APK on a device: Android uses the bundled full-NNUE WASM; reviews there are slower than desktop.
3. Native sidecar tested on Windows only; Linux/macOS builds come from CI and weren't run.
4. Translations were written by the builder (no native-speaker review); worth a glance by speakers of the user's main languages.
5. GitHub Actions run for the tag not checked from the PC (`gh` isn't logged in). Git LFS bandwidth: each CI release checkout downloads the LFS files (free quota 1 GB/month).
6. Still open from before: GitHub secrets for auto-deploy, re-checking the 21 chapter-based lessons against transcripts.

---

# Session handoff: v1.4.1 (3 Dec 2026, builder on the PC)

Fix on request: on phones every page now starts well below the status bar (36px extra, at least 64px on iPhone Safari) so nothing sits in the blurred strip at the top. Live (build 1.4.1), tag `chess67-v1.4.1`, APK versionCode 9, Windows 1.4.1 installed on the user's PC. Open: user to confirm on the real phone. Everything else as in the v1.4.0 handoff below.

---

# Session handoff: v1.4.0 (2 Dec 2026, late evening, builder on the PC)

**Live: https://chess-67.pages.dev** (build 1.4.0). Tag `chess67-v1.4.0` pushed; `release/` has `Chess67.apk` (versionCode 8, cert 8878ca3b) and `Chess 67_1.4.0_x64-setup.exe`.

## What's new
- **New look** ("the club tournament kit"): Archivo type, LCD seven-segment readouts (clocks, Elo, puzzle rating, streak), vinyl-green grounds, clock-key buttons, a new Home (next lesson as the headline, LCD clock face, four keys), new default board "Vinyl". All in `src/design-v14.css`; rules in CLAUDE.md > Design.
- **Focus mode** on every board page (fullscreen where possible, CSS on iPhone).
- **Premove queue** (several premoves, numbered red squares).
- **Phone fixes**: board scrolled back into view on game/puzzle start (the "blurred top" was the top ranks left under the status bar), lighter rendering; Game Review navigation + swipe bar under the board.
- **6 more piece sets, 4 more sound sets, Home-only music** (Kevin MacLeod, CC BY 4.0).

## Checked
`npm test`, `npm run test:review`, build, `npm run test:web` locally and on the live URL (all passed). See CHECKLIST.md 2026-12-02 (v1.4.0).

## Not checked / open
1. **User:** listen on a real phone: move sounds (now 9 sets) and the Home music, especially iPhone Safari after the first tap (no emulator here has Web Audio).
2. **User:** on a real iPhone, check the top of the board is sharp in Safari and as a home-screen app, and try focus mode.
3. GitHub Actions run for the tag not checked from the PC (`gh` isn't logged in); the reviewer can check it with `gh api`.
4. Still open from before: GitHub secrets for auto-deploy, re-checking the 21 chapter-based lessons against transcripts.

---

# Chess 67: reviewer handoff (cloud chat, 2 Dec 2026, evening)

## Roles
- **Builder:** the user's terminal Claude Code on their Windows PC (`C:\Chess 67`, sync with `powershell -ExecutionPolicy Bypass -File "C:\Chess 67\sync.ps1"`). Writes the app, holds the Android signing key (cert SHA-256 `8878ca3b`), builds, signs, tags, deploys the website (`npm run deploy`).
- **Reviewer (cloud chat):** can't reach the PC (Remote Control folders are listed but not offered to cloud sessions; Desktop Commander runs in the cloud container, not on the PC) and can't type into the PC terminal. Works through GitHub only: pull `main`, build, screenshot every page (desktop 1366x820, Pixel 7, iPhone 14 size; light + dark; overlap check), test the live site https://chess-67.pages.dev, check Actions/releases with `gh api`, log in `CHECKLIST.md`, write paste-ready prompts for the builder. Commit on a `claude/...` branch, fast-forward `main`, push both.
- Cloud tips: `npm ci` before `npm run test:review` (playwright-core is a devDependency; the script wants Chrome, so swap in the preinstalled Playwright + `chromium.launch()`); no WebKit in the container, emulate iPhone in Chromium; dismiss the iOS install hint with localStorage `c67:installHintSeen = true`; settings key `c67:settings` (`{appTheme, themeChosen}`). macOS builds: dispatch `chess67-build.yml` with `inputs[macos]=true` on the tag (runners are scarce, re-run if cancelled); the .dmg is an Actions artifact only, not on the release page.

## Status
- **Latest: v1.3.0** (tag + GitHub release with .exe/.AppImage/.deb/APK, versionCode 7) and the **website https://chess-67.pages.dev** (Cloudflare Pages project `chess-67`, PWA, offline). Reviewed and passed (see `CHECKLIST.md`).
- Since v1.2: Staunty pieces (+ Classic, Maestro, Chess 67), knight icon, 106 lessons / 23 courses, 96 achievements, 5 selectable CC0 wooden sound sets (`design/sounds/options/`, made by the reviewer from Freesound), red premoves, thick yellow arrows with L-shaped knight arrows, red right-click squares, chess.com-style Game Review (own icons, coach notes with better move, accuracy + game rating, summary, reproducible fixed-node reviews), web/PWA build with data export/import.
- Showcase screenshots of v1.3 were sent to the user (scratchpad only, not committed).
- A Mac .dmg of v1.2.2 was built once via Actions and sent to the user. No Mac build for v1.3.0 yet.

## Open
1. **User:** add GitHub secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` and switch the `website` job on (steps in `CHECKLIST.md`, "Waiting for the user"). Never let the builder read the Windows credential store for this.
2. **User:** check sounds by ear on a real phone (nobody has heard them), especially iPhone Safari after the first tap.
3. Re-check the 21 v1.2 chapter-based lessons against real transcripts when YouTube allows.
4. Review nits (not blocking): a move that allows mate when already losing counts as Mistake, not Blunder; "Qxd7, which wins a bishop" wording; generous game ratings for weak play; quiet positional notes are generic.
5. No scheduled checks are active.

## How the user works
Short casual messages; wants finished results and paste-ready prompts, terse replies. Send files (APK/exe/dmg/screenshots) with SendUserFile. Don't schedule anything unless asked. Never touch their Gmail.

---

# Session handoff: v1.3.0 website (2 Dec 2026, builder on the PC)

**Live: https://chess-67.pages.dev** (`chess67.pages.dev` was already taken by someone else, so the Cloudflare project is `chess-67`.)

## What works
- The whole app runs in any browser: PC, Android, iPhone/iPad Safari. Sev (Maia), Stockfish reviews, puzzles, openings trainer, lessons with YouTube videos, sounds, achievements and chess.com import all work on the site.
- Installable: iPhone Safari → Share → Add to Home Screen (a one-time hint says so); Android Chrome → Install app (also Settings → Install). Knight icon, "Chess 67", green #24503a, full screen.
- Offline after the first visit: the service worker keeps every file (23.6 MB) and only downloads changed files on updates. Tested: offline reload, then a game vs Sev still works.
- Fast first visit: ~0.3 MB. Engine, Maia and the puzzle file load only when used, and get cached in the background.
- iPhone notch and home bar respected: nothing under the status bar or tab bar (checked with simulated iPhone insets).
- Settings → Data → Export / Import my data (a .json file, or copy/paste as text) moves progress between phone, PC, website and the apps.
- Fixed on the way (apps too): Board editor was unusable on phones; some cards/list selections were unreadable in the light theme; keyboard hints hidden on touch screens.
- Release v1.3.0: `release/Chess67.apk` (versionCode 7, same signing key, installs over 1.2.x) and `release/Chess 67_1.3.0_x64-setup.exe`; tag `chess67-v1.3.0` pushed, GitHub Actions builds the release page.
- Tests pass: `npm test`, `npm run test:review`, build, and the new `npm run test:web` (desktop Chrome, Pixel 7, iPhone 14 WebKit: every page light + dark with the overlap check, game vs Sev, review, lesson video, puzzle, openings, offline, export/import, install hint), on the local build and on the live URL.

## What I couldn't do
- **Auto-deploy from GitHub:** needs a Cloudflare API token as a GitHub secret. The `website` job is in the workflow but switched off. Steps: `CHECKLIST.md` → "Waiting for the user". Until then: `npm run deploy` on the PC.
- **Sound on iPhone** couldn't be tested (the test iPhone browser on Windows has no audio at all). The code unlocks audio on the first tap; the silent switch still mutes it, like most apps.
- Nothing was tried on a real phone; all phone tests were emulated. The APK was not re-installed on the emulator this time (same build setup and key as 1.2.2; signature and versionCode checked).

## What you need to click
1. On your iPhone: open https://chess-67.pages.dev in Safari, play a move and check you hear it (silent switch off), then Share → Add to Home Screen.
2. When you have 5 minutes: add the two GitHub secrets and switch the `website` job back on (CHECKLIST.md, "Waiting for the user").
3. If Cloudflare emails you to verify your account, click the link so the account stays active.

---

# Earlier handoff
(reviewer chat, 1 Dec 2026)

## Roles
- **Builder:** the user's terminal Claude Code on their Windows PC (`C:\Chess 67`). It writes the app, holds the Android signing key and the emulator, builds, signs, tags releases.
- **Reviewer (this cloud chat):** can't reach the PC (Remote Control folder sharing is listed but not offered to cloud sessions). Works only through GitHub repo `maximiliankny1-png/desktop-tutorial`: pulls `main`, builds the web app, screenshots every page (desktop 1366x820 + Pixel 7), checks Actions/releases with `gh api`, logs findings in `CHECKLIST.md`, and writes paste-ready prompts for the builder. Branch `claude/serene-dijkstra-4tr4im`, merged into `main` after each change.

## Read first
- `chess67/CLAUDE.md`: project memory (rules, decisions, paths).
- `chess67-review/CHECKLIST.md`: checklist + dated review log (v1.0.0, v1.1.0, v1.1.1).
- `chess67/README.md`: full feature list. `chess67-review/ABOUT.md`: summary for friends.

## Status
- **Released:** `chess67-v1.1.1` (GitHub release has a Windows .exe, Linux .AppImage/.deb and an Android .apk; the build workflow works). 85 lessons / 18 courses in 4 levels, light redesign, More tab, daily puzzle, XP, 29 achievements, board vision trainer.
- **Files:** release builds in `chess67/release/` (`dist/` gets wiped by web builds). Signing key `C:\Chess 67\signing\` + backup in `Documents\Chess67-signing-backup`, never in Git.
- **Repo:** there's no separate chess67 repo; the app is the `chess67/` folder in desktop-tutorial. The user offered/was offered a split, but nothing was decided.

## Open / next
1. **v1.2 overhaul** (user, 1 Dec; prompt handed to the builder, NOT scheduled here): (1) replace the custom pieces with a freely licensed professional 2D set in the chess.com style (not chess.com's own: copyrighted), old set kept as an option; (2) app icon + profile picture; (3) more courses + many more achievements; (4) real recorded wooden move sounds (free licence); (5) a professional, hand-made-looking redesign (emil-design-eng / apple-design skills). Then sign, tag `chess67-v1.2.0`. When the builder pushes, review it.
2. **Sync PC folder:** prompt given to the builder to make `C:\Chess 67` match GitHub with `CLAUDE.md` at its root and a one-step sync. Unconfirmed.
3. The user hasn't confirmed v1.1.1 installed on their phone/PC (they had trouble finding the release; direct links: `https://github.com/maximiliankny1-png/desktop-tutorial/releases/tag/chess67-v1.1.1`).
4. No scheduled checks are active (user stopped them).

## How the user works
Short casual messages, wants finished results and paste-ready prompts, terse replies. Don't schedule anything unless asked. Send APKs/screenshots with SendUserFile.
