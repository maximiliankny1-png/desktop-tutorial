Chess 67 v1.8.4: bugs from a human tester, per-user settings, new defaults and a skill question on first start. Run git pull first. Work through it without stopping to ask the user. If a step needs permission or gets blocked, skip it, note why, and carry on with the rest. Use few turns and keep the output short. Each fix needs a test that fails before the fix.

What works (don't break it): email confirmation, the country picker, friend requests and challenge invites (they're quick).

PART 0: BUGS FROM THE TESTER
1. Online games: piece movement is buggy and delayed.
   - Reproduce it with two accounts on production, in two browser profiles or two machines, so the latency is real.
   - Measure the time from the move to the opponent seeing it (log timestamps on both sides).
   - Find the cause. Things to check:
     - moves waiting for the edge-function round trip before they show (they should show at once, optimistically, and be rolled back only if the server rejects them);
     - Realtime updates replacing the whole board, or arriving twice or out of order (ignore any stale ply);
     - piece animation replaying, or the board flickering back to the old position;
     - the 5 s `game_ping` or the clock re-rendering the board;
     - cold starts of the edge functions.
   - Target: your own move shows at once, and the opponent sees it in under 500 ms on a normal connection. No jumping pieces, no moves that undo themselves.
   - Add a two-client Playwright test that plays 20 fast moves and checks both boards match after each move, with no move shown twice or rolled back.
2. Someone who downloads the app or opens the site finds the user's own name already in the chess.com search box. It must be empty for every new player.
   - Reproduce it on a truly clean profile: a fresh browser profile on the website, and the Windows app with its WebView data folder deleted.
   - Find where the name comes from. Possible sources:
     - a default or fixture in the build;
     - the service worker or another cache shipping stored data;
     - the input falling back to `displayName`, a profile name or the sync data of a previous account;
     - the item below.
   - Remove the source. The chess.com username, the lichess username, the display name, the picture and the chess.com rating are personal: they start empty and are never filled from anything except the player's own input.
3. Settings act as if they were shared by all users. Make sure NOTHING is shared between players, on the same device or across devices.
   - Already found in `lib/sync.ts`:
     - When a different account signs in on a device, `replaceWithAccount()` replaces everything except settings. Settings are only replaced `if (r)`, so a new account with no stored settings keeps the previous person's settings, and the next sync uploads them into the new account.
     - Sign-out leaves the previous player's data on the device for the next guest.
   - Fix it:
     - On sign-out, reset every synced store and every personal setting on the device to the defaults below. Keep only device-only settings: window mode, UI scale, language, appearance.
     - On sign-in with another account, fully replace local data with that account's data. Where the account has none, use the defaults, never what was on the device.
     - Guest progress merges into an account only on the very first sign-in on a device (owner null), as now.
   - Audit every localStorage key (`c67:*`, `c67-*`), the IndexedDB / Cache Storage use and the server tables. Each key must be one of: per account (synced and cleared on account switch), device-only (not personal), or per-guest. Write the list into `chess67/CLAUDE.md`.
   - Check the server side too: `user_data` RLS is `user_id = auth.uid()` for select, insert, update and delete, and no RPC returns another user's settings.
   - Test: account A changes the board, pieces, sound, name and chess.com username, then signs out. A guest sees the defaults. Account B signs in on the same device and sees the defaults or B's own data, never A's. A signs in again and gets A's data back. Repeat it in the desktop app.

4. Small leftovers from the v1.8.3 review:
   - Desktop Puzzles: remove the big empty gap in the right column between the status card and the rating card.
   - The focused Name field shows a yellow ring around a green border. Use one outline only.
   - Migrations: `v183_grants.sql` set default privileges, so every NEW `public` function is executable by `authenticated`. Note this in `chess67/CLAUDE.md`, and make sure any server-only function revokes it explicitly.

PART A: NEW DEFAULTS (the user's choices, for new players and after a reset; existing players keep what they picked themselves)
- Appearance: Match device (unchanged).
- Board: Green (classic green and cream). Add a "green" board theme with chess.com-like colours, or use the existing green one.
- Pieces: Classic (cburnett).
- Move sound: Soft felt (`4_soft_felt`), volume 40%.
- Music: on, volume 25% (unchanged).
- Auto-queen: off, so the player picks the piece every time (unchanged).
- Legal move dots: on (unchanged).
- Engine strength: Normal (`reviewDepth` 14, unchanged).
- Engine lines: 3 (`analysisLines` 3, unchanged).
- Personal fields: empty (see bug 2).
- Apply these only to settings the player never changed (no `_ts` stamp). Don't overwrite a player's own choice. Remove or update the old one-time migrations in `store.ts` (the v1.2 Staunty and v1.4 vinyl ones) so they don't fight the new defaults.

PART B: SKILL QUESTION ON FIRST START (sets Sev's level and the starting rating)
- On first start (website, desktop app and Android app), and as a step in the quick setup / account creation, ask "How well do you play chess?" with six big buttons. Show the names only, NEVER the Elo numbers:
  - Complete beginner → 100
  - Decent chesser → 400
  - Knows the game → 800
  - Intermediate → 1200
  - Advanced → 1800
  - Expert → 2100
- The pick sets Sev's starting level and the player's starting Sev rating. A linked chess.com rating still wins over it, as in 1.8.2. The choice can be changed later in Settings, also without numbers.
- Sev's minimum level is 250 today. Lower it to 100: below 250, most of his moves are random legal moves, with a capture now and then, so 100 really plays like someone who just learned the moves. Check that 100 and 2100 both behave sensibly in a quick bot test.
- The website shows it once, as a small card on Home ("How well do you play chess?"). Don't make it a blocking screen there; guests can dismiss it. The apps show it inside the quick setup, before or after the name step.
- Add the strings to all 41 locales.

PART C: QA, RELEASE, INSTALL
- Run `npm test`, `npm run test:web` and the new tests (online latency, account switching, clean-profile chess.com field, skill question). Everything must pass.
- Take screenshots of the skill question (360x740 and 1280x800, light and dark) and of the default board and pieces on a clean profile. Put them in `chess67-review/v184/shots/`.
- Version 1.8.4, versionCode +1. Sign the APK, tag `chess67-v1.8.4`, and let CI build the exe, dmg, AppImage, deb and APK straight to the release. Run `npm run deploy` and check that the live `downloads.json` says 1.8.4.
- Install the Windows build silently over the old one (NSIS /S) and start it once.
- Add a CHECKLIST entry and a SESSION_HANDOFF note.
- Finish with a short summary: what's done, what was skipped and why, and what the user should test. At least: an online game against the tester again, and a sign-out followed by sign-in with another account on the same device.
