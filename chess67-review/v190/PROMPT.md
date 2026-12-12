Chess 67 v1.9.0: Plus (built, switched off until the business side is ready), the licence clean-up, play on Lichess. Run git pull first. Work through it without stopping to ask the user. If a step needs permission, an account or money, skip it, note why, and carry on with the rest. Use few turns and keep the output short. Use Opus.

PART 0: LEFTOVERS FROM THE v1.8.4 REVIEW
1. Live games: the instant-move broadcast runs on a public Realtime channel `game:<id>`.
   - Make it a private channel: Realtime Authorization, with RLS on `realtime.messages` that allows only the game's two players to send and receive on `game:<id>`.
   - Work out the opponent's clock from the receiver's own time instead of the sender's `at`.
   - Keep the ~60 ms latency. Re-run the two-client 20-move test on production.
2. After the skill pick on Home, the "Your rating vs Sev" card must update at once, without a reload.

PART A: CHESS 67 PLUS
Prices: $2.99 a month or $19.99 a year. Show them in local currency where the payment provider does that.

What stays free:
- Every lesson video.
- Lesson practice: the puzzles after the video.
- Sev, friends and online play, the openings explorer and the daily puzzle.
- Up to 25 puzzles a day. Rated, Themes, My mistakes, Rush and Streak count towards it; the daily puzzle doesn't.
- 2 full Game Reviews a day.

What needs Plus:
- Lesson key points (our own summary) and the lesson exam. YouTube doesn't allow paywalling embedded videos, so the videos stay free and only our own content is paid.
- Unlimited puzzles.
- Unlimited Game Reviews, and Coach Ellis's full explanations. Free reviews keep the classification and a one-line note.
- Openings trainer drills on every line. Free players drill their chosen repertoire.
- Stats and progress charts.

How it works:
- Plus belongs to an account and works on every device. Guests see the paywall with "Create a free account to get Plus".
- When a limit is reached, show one calm card with what Plus adds, the price and a button. Never interrupt in the middle of a puzzle or a game.
- **Payments:**
  - Website and desktop apps: Paddle Billing (merchant of record, handles EU VAT), using Paddle checkout in a browser window.
  - Android: Google Play Billing, which Play requires for digital goods.
- **Server is the source of truth:** a `subscriptions` table (user, source, plan, status, current period end), written only by edge functions:
  - `paddle-webhook`, which verifies the signature;
  - `play-verify`, which checks the purchase token with the Google Play Developer API.
  - The client only reads it, through RLS (own row) or `get_profile`. Never trust a client flag.
  - Cancelling keeps Plus until the period ends. Refunds and chargebacks end it.
- Restore purchases on Android. "Manage subscription" opens Paddle's customer portal or the Play subscription page.
- **Feature flag `PLUS_LIVE` (server config, off by default):** while off, nothing is limited and no price is shown. Everything stays free, as now. Build and test it all in Paddle sandbox mode and with Play test purchases. The user turns it on once their business registration, Paddle account and Play merchant account exist. List exactly what they need to set up in `SESSION_HANDOFF`.
- Legal:
  - Add a Plus section to the terms: price, renewal, cancellation, the EU 14-day withdrawal right (with the waiver checkbox for immediate access).
  - Update the privacy policy: Paddle and Google as processors.
- Run `npm run legal` again.
- Tests:
  - the limits (the 25th puzzle works, the 26th shows the card, the count resets at local midnight);
  - the webhook signature checks (a bad signature is rejected);
  - the RLS (nobody reads another player's subscription);
  - `PLUS_LIVE` off = everything free.

PART B: LICENCE CLEAN-UP (needed before anything is sold)
- The app becomes commercial with Plus, so remove every piece set licensed non-commercial (CC BY-NC / BY-NC-SA, e.g. Staunty, Maestro, Cardinal, Fresca, Tatiana, California and any of the v1.7 sets with an NC licence), unless the author has given written permission. Players using a removed set move to Classic (cburnett, GPLv2+, the default since 1.8.4).
- Check every other asset for commercial use and write the result into `public/pieces/LICENSE.md` and a new `LICENSES.md`: the remaining piece sets, sounds (CC0), music (Kevin MacLeod CC BY: allowed with credit), Stockfish and Maia (GPL: keep offering the source), flag-icons (MIT), fonts (OFL), faces and art (ours), puzzles (Lichess CC0) and the course texts (ours; YouTube videos only embedded).
- Anything unclear: remove it or replace it with a free alternative.

PART C: PLAY ON LICHESS
Keep our own online play (friends, challenges, random opponent) as it is. Add a second way to play: a Lichess account connected to Chess 67, so players get a big pool of opponents from day one. If Chess 67 grows, our own pool takes over later.
- Use the official Lichess API:
  - OAuth with PKCE, scopes `board:play` and `challenge:write`;
  - the Board API to seek, accept challenges, stream the game, move, resign, offer draws and chat.
  - Play is in our UI with our board, pieces and sounds. Lichess is the server and its clocks are the truth.
- First read the current Lichess API docs and terms. Note which time controls the Board API allows for seeks and challenges, and its rate limits. Only offer what's allowed, and show the rule in the UI.
- **Fair play:** during a Lichess game, block everything that could help: engine, hints, Sev, analysis, review, explorer and premove suggestions, the same as in our own live games. After the game, the game can be imported into Review.
- Play > a third tab "Lichess": Connect / Disconnect, the Lichess username and ratings, a quick seek (the allowed time controls), challenge a Lichess user, and incoming Lichess challenges.
- Store the Lichess token only on the device (OS keychain / secure storage in the apps, localStorage on the web), never on our server. Disconnect revokes it.
- Tests: a mocked Board API stream, unit tests for the move and clock mapping, and one real game on a Lichess test account if the user has one. If not, skip that game and note it.
- Credit Lichess in About, with a link. Don't use the Lichess logo.

PART D/E: NO LOGO OR AVATAR CHANGE
- Keep the current app icon and the current profile pictures exactly as they are. Ignore everything in `chess67-review/logo-v19/`.

PART G: GAME REVIEW ON ONE PAGE, PUZZLES FROM YOUR MISTAKES, PROMO CODES
1. Game Review on one page: remove the tabs/headers you have to click (moves, review, summary, and so on). Everything sits on one page you scroll: board with the move list, then the accuracy summary, then the key moments with Coach Ellis's notes. Phone and desktop. Keep it simple, with nothing hidden behind clicks.
2. Puzzles from your mistakes (Plus): at the end of every review, a "Fix your mistakes" section turns each of your inaccuracies, mistakes, misses and blunders into a puzzle (one per move, worst first). The player gets the position before their move and tries to find a better one. A correct move is confirmed. A wrong move, or the "Show me" button, plays the engine's best line out on the board. Save them in a "My mistakes" list in Puzzles so they can be replayed. Free players see the section locked with one short line about Plus (while PLUS_LIVE is off, everyone gets it).
3. Promo codes for Plus: a `promo_codes` table (code stored hashed, Plus length in days or forever, max uses, expiry date, note) and `promo_redemptions` (who used which code, when). Only the server can read or write them (RLS on, no grants for anon/authenticated). A `redeem_promo(code)` function (security definer, rate-limited, one use per account per code) adds a Plus entry to `subscriptions` with source `promo` and the end date, or none for forever. Put the "Redeem code" field in the Plus section (where the Plus plans are shown), at the bottom: small but easy to notice, not in Account. Codes are created only by the developer: write `scripts/promo.mjs` (uses the service key from the local .env, never shipped) to create, list and disable codes, e.g. `node scripts/promo.mjs create --days 30 --uses 10 --note testers`. Give the developer's own account Plus forever. Test: a valid code works once, a used/expired/wrong code gives a clear message, and a signed-in user can't read the codes table.

PART H: COURSES START AT YOUR LEVEL, LONGER EXAMS
1. Skill level unlocks the courses: the "How well do you play chess?" answer from v1.8.4 decides where a player starts in Learn.
   - Complete beginner: starts at the first course and does them all.
   - Higher levels: every course below their level is marked done ("Skipped: at your level", not counted as passed exams or XP/badges) and the first course at their level is next. Map each course to a level in one table in the code and list it in your summary.
   - Skipped courses stay open: players can still do them, and passing one then counts normally.
   - If the player changes their level later (Settings), the skips update, but a course they really finished never goes back to undone.
   - Existing players keep everything they've done.
2. Exams: every exam in Learn gets 10 questions instead of 5. Write the new questions for each course's topic, mixed types as now. Every position must be legal, checked with chess.js, and every answer checked with Stockfish where a move is the answer. Add the new questions in all 41 languages. Pass mark stays the same percentage (e.g. 4/5 becomes 8/10). Key points and exams are Plus (Part A), so this makes Plus worth more.

PART I: ADS FOR FREE PLAYERS (built, switched off)
- Only calm, fixed ad spaces, never ad breaks: one panel beside the board on desktop/website (side column) and one small banner at the bottom of non-game pages on phones (Home, Learn list, Puzzles list). Never during a game, a puzzle, a lesson or an exam, and never over the board. Plus players see none.
- No third-party pop-ups, no full-screen ads, no video ads, no sound.
- The only pop-up: our own Plus card at most once per launch of the website/free app (not on the first launch, not mid-game), with a clear close button and "Don't show again for 7 days".
- For now the spaces show our own posters (Plus, the daily puzzle, a course, invite a friend). Build them so a real ad network can be plugged in later (AdSense on the website, AdMob on Android; no third-party ads in the desktop apps), behind an `ADS_LIVE` flag that is off. A real network needs the business registration and an EU consent banner first: write the steps in the to-do list for the user.
- Check on phone and desktop that no ad space covers or squeezes the board.

PART J: THE GOLDEN KING (Plus look)
- Plus badge: players with Plus get a small golden king icon (no background, just the king) right after their country flag wherever their name shows (profile, friends, online games, challenges, leaderboard-like lists). Keep a server-side `is_plus` on the public profile, set only by the server from `subscriptions` (players can't set it), so others can see the badge.
- Way into Plus: not in the bottom nav with Play/Puzzles/etc. Put a golden king with the word "Plus" under it at the top of the screen (top bar, phone and desktop). The king itself is the thing you tap, not a button shape: no box or pill around it, just a subtle hover/press effect. It opens the Plus section. Plus players see it too (it opens their Plus status).
- Developer profile picture: a custom golden king avatar with a small "DEV" label on top, only for developer accounts (just the user's account for now). Add a server-side `is_dev` flag (set only in the database, never from the app) and allow a special avatar id (e.g. `dev-king`) only when `is_dev` is true; update the avatar check in the database to allow it.
- Design all three to match the app's look, check them in light and dark mode at phone and desktop sizes, and send screenshots in the summary.

PART F: QA, RELEASE, INSTALL
- Run `npm test`, `npm run test:web`, the new Plus, Lichess and Realtime tests and the v1.8.4 tests. Everything must pass.
- New strings in all 41 locales.
- Screenshots in `chess67-review/v190/shots/`: the paywall card (with the flag forced on in a test build), Play > Lichess, the new icons on a phone home screen mock-up and on Windows, and the avatars.
- Version 1.9.0, versionCode +1. Sign the APK, tag `chess67-v1.9.0`, and let CI build the exe, dmg, AppImage, deb and APK.
  - The Mac job now runs on `macos-15`. If it gets no runner, re-run only the dmg with `gh workflow run chess67-build --ref main -f macos=true -f tag=chess67-v1.9.0`.
- Run `npm run deploy` and check that the live `downloads.json` says 1.9.0. Install on the PC (NSIS /S) and start it once.
- Add a CHECKLIST entry and a SESSION_HANDOFF note with the user's to-do list for turning on Plus:
  - register the business;
  - create a Paddle account and verify it;
  - create a Play Console merchant profile and products;
  - add the keys as Supabase secrets;
  - set `PLUS_LIVE`.
- Finish with a short summary: what's done, what was skipped and why, and what the user should test.
