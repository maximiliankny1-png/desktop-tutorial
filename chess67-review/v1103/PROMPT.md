Chess 67 v1.10.3: Game Review 2.0 (+ macOS catch-up). Run git pull first. Big job: use Opus, work without asking, commit after each part, short output. Read the whole prompt before starting.

WHY (user, 16 Dec): the review says a ~600 player played like ~2800, and the explanations are thin. The user doesn't want a quick patch. They want a review that looks at the whole game, works out what really happened and why, and only then gives a rating, with every move explained properly. Target: as close to chess.com's Game Review as possible, explained better than chess.com.

What exists now (check it yourself):
- `src/lib/review.ts`: Stockfish 19, 500k nodes, multipv 2; Lichess-style accuracy; `estimateElo()` (~line 188) maps accuracy straight to Elo, so 85% comes out ~2100. That is the 2800 bug: at 600 level, 75-90% accuracy is normal once a blunder has decided the game.
- `src/lib/classify.ts`: chess.com expected-points thresholds. Keep them.
- `src/lib/coach.ts` (161 lines): Ellis picks lines by move class. Thin.
- The engine is native on desktop and single-threaded WASM on the website and Android.

The design has 6 layers. Each one feeds the next. Nothing in a later layer may claim something an earlier layer didn't prove.

LAYER 1: A STRONGER ENGINE PASS
- Two passes:
  - Quick pass: what we have now. Shows the review within seconds.
  - Deep pass: runs in the background and updates the page live, with no jumps; a small "Deepening analysis…" indicator. It re-analyses every critical moment (Layer 3) and every move classified Inaccuracy or worse, Great or Brilliant, at about 4x nodes with multipv 3, so the "best move" and "only move" calls are solid.
- Strongest engine per platform:
  - Website: multi-threaded Stockfish 19 WASM when the browser allows it. Needs COOP/COEP headers in `public/_headers`. First check those headers don't break Paddle, the Lichess login or YouTube embeds; if they do, only turn them on for the review route or keep single-threaded.
  - Android: a native Stockfish 19 binary (arm64-v8a + armeabi-v7a) instead of WASM, if it fits in the APK (keep the WASM as a fallback).
  - Desktop: already native; use all cores minus one.
- Lichess cloud eval (`/api/cloud-eval`, free, no login): for opening and early-middlegame positions it often has depth 30-50 evals. Use it when it exists. Be polite with the rate (few requests, cache results, skip quietly on 429).
- Keep the Settings strength options; "Normal" should now mean quick pass + deep pass.

LAYER 2: FACTS FOR EVERY MOVE (pure code, no guessing)
For every move compute and store:
- Before and after: eval, win %, expected-points loss, best move + best line (PV), second-best (gap: "only move"?), and the class.
- What the move did, using chess.js + static exchange evaluation (SEE):
  - development, castling, captures (fair trade / won material / lost material), checks, threats it creates;
  - pieces it leaves hanging;
  - pawn-structure changes (doubled, isolated, passed pawns);
  - king-safety changes (pawn shield, open files near the king);
  - piece activity (mobility change).
- What the move missed. Detect these motifs in the best line and in the opponent's threat:
  - hanging piece, fork, pin, skewer, discovered attack or check, double attack;
  - back-rank mate, mate-in-N, trapped piece, overloaded or removed defender;
  - promotion, winning a pawn race, simplification into a won endgame.
  Only report a motif if the line actually proves it (e.g. a fork means after the move one piece really attacks 2+ undefended or higher-value targets and the PV wins material).
- What the opponent threatened before the move, and whether the move dealt with it.

LAYER 3: THE WHOLE GAME, REASONED
From Layer 2, build a game report (a typed object, unit-tested):
- Phases: where the opening ended (book depth + ECO name), and where the endgame started. Accuracy and a chess.com-style icon per phase for each player.
- Key moments (3-6): the biggest win% swings and the positions where only one move held. For each: what happened, what should have happened, and what it cost.
- The game's story in a few facts:
  - who was better when;
  - when it was decided (the move after which the result stopped changing);
  - whether a winning position was converted or thrown away (conversion);
  - whether a lost position was defended well (resilience);
  - and, when clock times are known, time trouble.
- Patterns per player across the game, e.g.:
  - "left pieces hanging 3 times";
  - "missed 2 forks";
  - "king stayed in the centre until move 15";
  - "strong endgame technique";
  - "good opening, followed theory for 9 moves".
- Each player's 1-2 strengths and the 1-2 things to work on. Link each to the matching course or puzzle theme in the app.

LAYER 4: GAME RATING (after the reasoning, from the whole game)
- Calibrate on real data, not hand-picked anchors:
  - Use the Lichess open database (database.lichess.org): games with `[%eval …]` comments come with both players' ratings.
  - Take a few thousand games spread over 400-2600 and compute our per-side features: accuracy, capped ACPL, rate of each move class, accuracy per phase, how they played critical/only-move positions, conversion and resilience, the biggest single loss, how often pieces were left hanging, missed tactics, and game length.
  - Fit a simple model (e.g. ridge regression or small gradient boosting exported as plain coefficients or trees). The fitting script goes in `scripts/`. Ship only the model, not the data.
- Skip opening-book moves and moves made after the game was already decided (eval beyond ±5 for the stretch) from the rating features, like chess.com.
- Blend toward ratings we know (the Chess 67 rating, Lichess headers, the skill-question rating), more strongly for short or one-sided games. Never more than ~600 away from a known rating unless the play really supports it.
- Show a "Game Rating" per player, rounded to 50, with "Why this rating" underneath (2-3 lines from Layer 3, e.g. "Accurate opening, but 2 blunders in the middlegame and a missed mate in 2"). Under 15 moves per side: "Too short to rate".
- Targets, measured on a held-out test set: median error under ~200, and 90% of games within ~400. Games rated 400-800 must come out in roughly that range. Put the numbers in the summary.

LAYER 5: EXPLANATIONS (every move, in plain words)
- Write the text from the Layer 2-3 facts with templates that have enough variety (several phrasings per situation, picked by seed). No made-up claims: every sentence comes from a proven fact.
- Every move gets:
  - one line on what the move does;
  - for Inaccuracy or worse: what goes wrong, shown concretely (e.g. "After Bxf7+ your queen on d8 is undefended, so you lose it after Ng5+"), plus the better move and why it's better in one or two sentences ("Nf3 develops and defends e5; then the fork on c7 doesn't work");
  - for Great or Brilliant: why it's special.
- Buttons per move:
  - "Show line": plays the PV on the board with arrows.
  - "What was the threat?": shows the opponent's idea.
  - "Retry": already exists for mistakes.
- Coach Ellis talks about the key moments and the story (Layer 3): fun, but only true things (no "you played like a grandmaster" for a 600 game).
- Explanations are translated with the usual t() keys and placeholders; it's fine if only English is perfect for now. The exam translations come later in 1.10.4.

LAYER 6: THE PAGE (one page, as now)
- Order, top to bottom:
  1. Players + Game Rating + accuracy.
  2. "Why this rating".
  3. The eval graph with key moments marked.
  4. A phase table (opening / middlegame / endgame per player).
  5. Key moments (clickable).
  6. Move list with classes.
  7. The selected move's explanation.
  8. "Practice your mistakes".
  9. Strengths / work on.
- It must stay fast and readable on a phone.

QUALITY CHECK (required before release)
- Reproduce the bug first: run the old review on the user's real games (games table in Supabase; their Lichess games if their token is available) and on 30 rated Lichess games across 400-2400. Write down estimate vs real rating, then compare with the new system.
- A claim checker in the tests: for 50 reviewed games, every motif claim is re-verified against the engine line (fork really wins material, mate really mates, a hanging piece really hangs). 0 false claims allowed.
- Compare accuracy on 10 games with Lichess's own analysis of the same game. Within ~5 points, or explain why not.
- Brilliant/Great stay rare at low level. In a typical 600 game: 0-1 brilliants and several mistakes and blunders.
- Write 3 full sample reviews (a 600 game, a 1500 game, a 2200 game) to `chess67-review/v1103/samples/` as text plus screenshots (phone + desktop), so the coordinator can check the explanations.

MACOS CATCH-UP (from v1.10.2)
- v1.10.2 shipped without macOS because GitHub had no Mac runner.
- Make sure the `macos` job runs and uploads `.dmg`, `.app.tar.gz` and `.app.tar.gz.sig`.
- Then deploy without `--allow-missing` and check that latest.json has `darwin-aarch64` and `darwin-x86_64`.
- If the Mac runner is still unavailable, release the rest and say so.

RELEASE
- If a part turns out much bigger than expected, ship Layers 1-4 + the bug fix first as 1.10.3 and note what's left for 1.10.4. Never release a half-working layer.
- Bump to 1.10.3 (Android versionCode +1), release all downloads + updater files, and deploy.
- Check that the update popup offers 1.10.3 on the user's PC.
- Short summary: before/after rating numbers, test-set error, engine per platform, and anything not done.
