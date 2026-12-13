Chess 67 v1.9.1: tester fixes, fair ratings, games that keep running, custom clocks, Chess960 and custom setups, a better Game Review. Run git pull first. Work through it without stopping to ask the user. If a step needs permission, an account or money, skip it, note why, and carry on. Use few turns and keep the output short. Don't touch the exam translations (they come in v1.10).

PART 0: BUGS THE USER FOUND
1. Online games: the profile pictures aren't centred in their circles, and the country flags don't show next to the players' names. Fix both (players' bars on phone and desktop, both colours, light and dark mode).
2. Piece sets that no longer exist (e.g. "maestro", removed in the v1.9 licence clean-up) still show up somewhere, or players who had one selected get broken pieces. Remove every leftover reference, and move anyone on a removed set to Classic (cburnett), locally and in synced settings.
3. Full bug and UI sweep: go through every page (Home, Learn, a lesson + exam, Puzzles, Play vs Sev, Play online, Lichess, Game Review, Friends, Account, Plus, Settings, More) at 360 px, 768 px and desktop, light and dark. Fix overflow, overlapping, off-centre items, cut-off text, missing translations, console errors. List what you fixed.

PART A: RATINGS LIKE A TOURNAMENT
- Online rating changes are too big. Today the server uses Glicko-2 (`supabase/functions/_shared/glicko2.ts`), where new players swing a lot. Switch online games to the FIDE Elo method used in tournaments:
  - Expected score E = 1 / (1 + 10^(-(opponent - you) / 400)), with the rating difference capped at 400.
  - Change = K × (result − E), rounded; result 1 / 0.5 / 0.
  - K = 40 for a player's first 30 rated games, 20 after that, 10 once a player has reached 2400.
- Keep separate ratings per time control as now. Existing ratings stay; only future games use the new formula. Show the expected +/− before a rated game starts (like "+8 / −12").
- Server-side only (the client can't send its own rating change). Add tests for the formula with known FIDE examples.

PART B: GAMES KEEP RUNNING
- An online game must never end or pause because the player opens another tab of the app (Settings, Learn, Friends, More, ...). The game and its clock keep running in the background, and a small "Game in progress" bar with the clock shows at the top of every page; tapping it returns to the board. Moves made by the opponent while you're away show when you return. Same for games vs Sev (no clock pressure there, but don't lose the game).
- While an online game is running, block Puzzles, Learn exams, Game Review, the analysis board and the explorer (show "Finish your game first"), so nobody can get help mid-game. Settings, Friends and chat stay usable.

PART C: CLOCKS, CHESS960, CUSTOM SETUPS, TAKEBACKS
1. Custom time controls: besides the presets, a "Custom" option with minutes (or seconds) per side and an increment, from 30 seconds up to 5 hours per side, plus increment 0–60 s. Works for online challenges, vs Sev and Lichess challenges (within Lichess's own limits). Map custom times to the rating pool by estimated game length (bullet / blitz / rapid / classical, as on lichess: minutes + 40 × increment).
2. Chess960 and custom setups, for all game types (online, vs Sev, Lichess where Lichess allows it):
   - Chess960: a random legal 960 start (or choose the number 0–959), correct 960 castling.
   - Custom position: a board editor (drag pieces, side to move, castling rights) or paste a FEN; check it's legal (one king each, side not to move isn't in check, no pawns on the first/last rank).
   - Custom-position games and Chess960 are unrated unless both are Chess960 rated (keep a separate Chess960 rating). Game Review works from the start position.
3. No takebacks in rated games (online and Lichess rated): hide the button and refuse it on the server. Takebacks stay in casual games and vs Sev.

PART D: GAME REVIEW
1. "Practice your mistakes" works well but is hard to find. Make it obvious: a clear card right under the accuracy summary ("Fix your 4 mistakes →"), and a reminder at the end of the review. Also reachable from Puzzles > My mistakes.
2. Brilliant moves must be rarer: only a sacrifice (giving up material that can't be won straight back) that is the best or near-best move, isn't obvious (a weaker player's engine search at low depth wouldn't find it), and the position wasn't already completely winning. Write the rule in the code with a comment and tests with a few real examples.
3. Deeper review: analyse each position deeper (e.g. depth 18–20 or a time budget per move, whichever stays under about 30 s for a 40-move game on an average PC), and show the best line for every mistake.
4. Coach Ellis: his comments must be correct first. Every claim (a piece hangs, a fork, mate in N, a better move) has to match the engine and the position. Generate them from the engine's facts, not guesses, and add checks that throw out wrong claims. Then make him more fun: a warm, dry sense of humour, varied lines (no repeating the same phrase twice in one review), short. No jokes about the player. Translations as usual for new lines.

PART E: COURSES START AT YOUR LEVEL: ROUND DOWN
- Placement by skill level must never start a player in the middle of a course. If the level falls inside a course, start them at the beginning of that course (round down). Only whole courses below their level count as skipped.

PART F: PAYMENTS AND ANDROID WITHOUT THE PLAY STORE
- The app launches without the Play Store (website, APK from the website, desktop apps). Plus on Android goes through Paddle like web and desktop; keep Google Play Billing switched off.
- Wire Plus payments to Paddle fully in **sandbox**: checkout from the Plus section (web, desktop, Android in the browser), webhook to `paddle-webhook`, Plus appears, cancel/renew/refund are handled. Leave `PLUS_LIVE` off. In the summary, list exactly what the user must do to go live (Paddle account and verification, payout bank, product + prices $2.99/$19.99, the live keys in which place).
- Android update check: on start, compare the app version with the website's `downloads.json`; if newer, show "Update available" and open the APK download (same signing key, so it installs over the old one).

PART G: QA, RELEASE, INSTALL
- `npm run test:web` and all unit tests green; add tests for Part A, B (game survives switching pages), C (960 castling, FEN check, no rated takebacks) and E.
- Play a real online game between two test accounts on the live site: flags and pictures centred, rating change matches the formula, switching to Settings and back doesn't end the game.
- Bump to 1.9.1, release all five downloads, deploy the website, install on the user's PC, write the usual short summary with screenshots.
