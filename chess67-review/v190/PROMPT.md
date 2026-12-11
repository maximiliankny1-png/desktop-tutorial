Chess 67 v1.9.0: Plus (built, switched off until the business side is ready), the licence clean-up, play on Lichess, a new logo and classical avatars. Run git pull first. Work through it without stopping to ask the user. If a step needs permission, an account or money, skip it, note why, and carry on with the rest. Use few turns and keep the output short. Use Opus.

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

PART D: NEW LOGO
- Use `chess67-review/logo-v19/d_ivory.svg` (made by `knight.js`): a detailed, lit ivory Staunton knight (mane, eye, nostril, collar and base) standing in the foreground on a deep green ground (`#2c4a3a` to `#0d1a14`). There's no number or name on it: the app may be renamed, so the logo must not depend on the name. Ignore `a_board.svg` and the other options.
- At 48 px and below (favicons, tray, notification icon) use a simplified version: the knight silhouette only, no grooves or base details, so it stays sharp. Check every size in a screenshot.
- Replace the yellow icon everywhere: Tauri icons, Android adaptive icon (foreground in the 66dp safe zone, background `#1a3026`) and legacy/round, PWA icons and maskable, apple-touch-icon, favicons, and the top-bar logo.
- Bump the icon file suffix (`-v3`, see `design/icon/v17.cjs`) so iOS and browsers pick it up.
- Generator in `design/icon/v19.cjs`.
- Check it at 16, 32, 48, 192 and 1024 px. The knight's eye and the square split must read at 32 px.

PART E: CLASSICAL AVATARS
- Replace the avatar drawing, as in `chess67-review/logo-v19/avatars_sheet.png` (made by `avatars.js`): a round cameo with the ivory (`#ece6d6`) piece silhouette on a deep ground and a fine inner ring.
- Grounds: y = brass `#8a6a2f`, g = bottle green `#2e4a38`, b = navy `#22324f`, r = oxblood `#5b1f27`, p = aubergine `#46304f`, k = graphite `#2a2a2e`.
- Keep the ids (`N-g` etc.), so there's no database change. Only the colours and the drawing change.
- Use the same style for the default "Y" letter avatar: an ivory initial on graphite.
- No jokes and no "67" anywhere in avatars.
- Screenshot the avatar picker (setup and Account) at 360 and 1280, light and dark.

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
