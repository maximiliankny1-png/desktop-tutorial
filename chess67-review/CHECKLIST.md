# Chess 67: build plan + review checklist

What I check every time the project is pushed. Order = priority.

## 1. App shell (small, downloadable)
- [ ] **Tauri** (Rust + system webview), not Electron. Installer ~5-15 MB vs ~150 MB.
- [ ] Builds: Windows `.msi/.exe`, macOS `.dmg`, Linux `.AppImage`. One GitHub Release with all three, so friends just download.
- [ ] Works fully offline (engine, puzzles, analysis bundled).
- [ ] App name "Chess 67", own icon, remembers window size + settings.
- [ ] Unsigned-app note for friends: Windows "More info > Run anyway", macOS right-click > Open.

## 2. Board
- [ ] Rules via `chess.js` (castling through check, en passant, promotion picker, stalemate, threefold, 50-move, insufficient material).
- [ ] Drag AND click-to-move, legal-move dots, last-move + check highlight, flip board, move sounds.
- [ ] Themes: Green (#eeeed2/#769656), Grey (#e8e8e8/#9a9a9a), Black & White (#f0f0f0/#4a4a4a), Blue. Saved in settings.
- [ ] Pieces: **FINAL, user-approved** Chess 67 set in `chess67-review/pieces/` (see `HANDOFF.md`).
- [ ] Move list (SAN), back/forward with arrow keys, PGN copy/export.

## 3. Human bot (the important part)
- [ ] **Maia** nets (Lc0 weights trained on real human games per rating: 1100-1900, ~3 MB each). It plays the move a human at that Elo plays, so mistakes are natural, not random blunders. Run via ONNX Runtime (or bundled `lc0`).
- [ ] Sample from Maia's policy (low temperature) so it doesn't play the same game every time.
- [ ] Elo slider. Below 1100: Maia-1100 with higher temperature. Above 1900: Stockfish `UCI_LimitStrength` + `UCI_Elo`.
- [ ] Human-ish move delay (fast in openings/obvious recaptures, slower in complex spots).
- [ ] Time controls (none / 10+0 / 5+3 / 3+2), resign, draw, takeback toggle.
- [ ] RED FLAG to check: if the bot is just "Stockfish + random bad move", it's not what you asked for.

## 4. Analysis (free "Game Review")
- [ ] Stockfish 17 (native sidecar binary, or `stockfish.js` lite WASM ~7 MB). Multi-threaded if native.
- [ ] Inputs: bot games auto-saved; paste PGN; **chess.com username import** via the free public API (`api.chess.com/pub/player/<user>/games/archives`, no login, no subscription).
- [ ] Per move: eval, best move arrow, classification (Best / Excellent / Good / Inaccuracy / Mistake / Blunder) by win-% drop, not raw centipawns.
- [ ] Accuracy % per side, eval bar, eval graph (click to jump), "show best line" and "try from here vs bot".
- [ ] Depth setting (quick ~14 / deep ~22), progress bar, results cached so re-opening is instant.

## 5. Puzzles
- [ ] Lichess puzzle database (CC0). Ship a 20-50k subset (~3-6 MB), not the full 4M.
- [ ] Your own puzzle rating (Glicko-style), puzzles picked near your rating.
- [ ] Theme filter (fork, pin, mate in 2, endgame...), hint, show solution, retry failed.
- [ ] Opponent's first move auto-plays; wrong move = fail, but let you continue.
- [ ] Bonus: turn your own blunders from analysed games into puzzles.

## 5b. Phones
- [ ] Android `.apk` (signed, sideloadable). No iOS.
- [ ] Tap-to-move, full-width board, bottom tabs, safe areas, works offline.

## 5c. Learning (user's main point, 1 Dec)
- [ ] Courses for every topic (openings, middlegame, endgame, tactics...) built from free YouTube videos (embedded).
- [ ] Lesson flow: video > AI summary of main points (pre-generated JSON) > practice position/puzzle or a guided bot game > exam questions with score.
- [ ] Openings trainer: every book opening (Lichess chess-openings), spaced repetition.
- [ ] One bot, adjustable Elo, personality (chat + move comments).
- [ ] User Elo rating + history; chess.com username link (ratings + game import).
- [ ] Research notes on chess.com features used as reference.

## 6. Data + polish
- [ ] Local storage (SQLite or JSON in app data dir): games, analysis, puzzle history, rating, settings.
- [ ] Stats page: rating over time, accuracy trend, most common mistake type.
- [ ] No crash when engine is busy and you click fast / start a new game mid-analysis.
- [ ] Size check: installer < 40 MB total (with engine + Maia + puzzles).

## 7. Visual QA (zoom in, every screen)
- [ ] Pieces centred in squares, same size on every theme, not blurry at any window size (SVG, not PNG).
- [ ] Nothing overlaps: move list, eval bar, clocks, buttons at the smallest window size.
- [ ] Highlight colours readable on every board theme (last move, check, legal dots, selected square).
- [ ] Promotion picker, game-over dialog, empty states (no games yet, no puzzles left) all look finished.
- [ ] Light and dark app theme both checked.

## Review log
- 2026-12-01: plan + piece set made. Project not pushed to GitHub yet, so nothing to review.
- 2026-12-01: king redesigned (wide curved crown, flared body, double base, orb + cross); pieces 12% bigger; black rook rebuilt from parts (no white lines); king cross no longer cuts through its dome; pawn base narrower; knights checked facing left. Zoomed check: `qa_sheet.png`.
- 2026-12-01 (v1.0.0 review): pieces identical to approved set (all 12). Web build OK, no page errors. Tested: Sev replies with human moves (1.e4 e5 2.Nf3 d6, opening names shown), lesson flow (Watch > Key points > Practice > Exam) with embedded video, all 9 desktop pages, phone bottom tabs. Issues: (1) Settings unreachable on phone (not in bottom tabs, no other link), Openings/Import/My games only via Home cards; (2) courses thin: 15 lessons / 5 courses; (3) APK + signing key only on the user's PC, not on GitHub; (4) Actions release build still queued (private repo: macOS minutes cost 10x).
- 2026-12-01 (v1.1.0 review): pieces unchanged. 18 courses / 85 lessons (Beginner 4, Intermediate 5, Skilled 5, Master 4 courses), level filter + Continue learning card. Bright light theme, More tab reaches every page on phones, no page errors on 11 desktop pages + 6 phone tabs. Issues: (1) `npm run build` empties `chess67/dist/`, deleting the committed APK + installer: keep releases in `chess67/release/` instead; (2) phone Analyse: the move-navigation buttons sit partly under the bottom tab bar; (3) lesson thumbnail play icon covers the video title; (4) wooden sounds not checked by ear.
- 2026-12-01 (v1.1.1 review): GitHub build succeeded, release chess67-v1.1.1 has only Chess 67 files (Windows .exe, Linux .AppImage + .deb, Android .apk; linuxdeploy junk gone, Linux names matched the filter). APK now in chess67/release/ and survives web builds. Phone Analyse scrolled to the bottom: buttons clear of the tab bar, automated overlap check finds nothing. Home thumbnail play icon small in the corner, title readable. All earlier issues closed except the wooden sounds, which need checking by ear.
