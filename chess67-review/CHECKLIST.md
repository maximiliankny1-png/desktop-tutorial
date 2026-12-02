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
- [ ] Pieces: default **Staunty** (CC BY-NC-SA, chess.com-style); Classic, Maestro and the original Chess 67 set selectable in Settings (see `HANDOFF.md`).
- [ ] Move list (SAN), back/forward with arrow keys, PGN copy/export.

## 3. Human bot (the important part)
- [ ] **Maia** nets (Lc0 weights trained on real human games per rating: 1100-1900, ~3 MB each). It plays the move a human at that Elo plays, so mistakes are natural, not random blunders. Run via ONNX Runtime (or bundled `lc0`).
- [ ] Sample from Maia's policy (low temperature) so it doesn't play the same game every time.
- [ ] Elo slider. Below 1100: Maia-1100 with higher temperature. Above 1900: Stockfish `UCI_LimitStrength` + `UCI_Elo`.
- [ ] Human-ish move delay (fast in openings/obvious recaptures, slower in complex spots).
- [ ] Time controls (none / 10+0 / 5+3 / 3+2), resign, draw, takeback toggle.
- [ ] RED FLAG to check: if the bot is just "Stockfish + random bad move", it's not what you asked for.

## 4. Analysis (free "Game Review")
- [ ] Stockfish 18 (native sidecar binary, or `stockfish.js` lite WASM ~7 MB). Multi-threaded if native.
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

## Waiting for the user

- [ ] **Auto-deploy of the website on every `chess67-v*` tag.** The `website` job in `.github/workflows/chess67-build.yml` is in place but switched off (`if: false`) until these two repo secrets exist (GitHub → desktop-tutorial → Settings → Secrets and variables → Actions → New repository secret):
  - `CLOUDFLARE_ACCOUNT_ID` = `b71b797f616f74ea1665f7ce96aaa5f2`
  - `CLOUDFLARE_API_TOKEN`: make it at dash.cloudflare.com → My Profile (top right) → API Tokens → **Create Token** → **Create Custom Token** → name "chess67 deploy", Permissions: **Account → Cloudflare Pages → Edit**, Account Resources: Include → your account → Continue to summary → Create Token. Copy it straight into the secret (it is shown once).
  - Then in the workflow change `if: false` on the `website` job back to `if: startsWith(github.ref, 'refs/tags/chess67-v')`. Until then deploy by hand from the PC: `npm run deploy` in `C:\Chess 67` (wrangler is logged in there).

## Review log
- 2026-12-01: plan + piece set made. Project not pushed to GitHub yet, so nothing to review.
- 2026-12-01: king redesigned (wide curved crown, flared body, double base, orb + cross); pieces 12% bigger; black rook rebuilt from parts (no white lines); king cross no longer cuts through its dome; pawn base narrower; knights checked facing left. Zoomed check: `qa_sheet.png`.
- 2026-12-01 (v1.0.0 review): pieces identical to approved set (all 12). Web build OK, no page errors. Tested: Sev replies with human moves (1.e4 e5 2.Nf3 d6, opening names shown), lesson flow (Watch > Key points > Practice > Exam) with embedded video, all 9 desktop pages, phone bottom tabs. Issues: (1) Settings unreachable on phone (not in bottom tabs, no other link), Openings/Import/My games only via Home cards; (2) courses thin: 15 lessons / 5 courses; (3) APK + signing key only on the user's PC, not on GitHub; (4) Actions release build still queued (private repo: macOS minutes cost 10x).
- 2026-12-01 (v1.1.0 review): pieces unchanged. 18 courses / 85 lessons (Beginner 4, Intermediate 5, Skilled 5, Master 4 courses), level filter + Continue learning card. Bright light theme, More tab reaches every page on phones, no page errors on 11 desktop pages + 6 phone tabs. Issues: (1) `npm run build` empties `chess67/dist/`, deleting the committed APK + installer: keep releases in `chess67/release/` instead; (2) phone Analyse: the move-navigation buttons sit partly under the bottom tab bar; (3) lesson thumbnail play icon covers the video title; (4) wooden sounds not checked by ear.
- 2026-12-01 (v1.1.1 review): GitHub build succeeded, release chess67-v1.1.1 has only Chess 67 files (Windows .exe, Linux .AppImage + .deb, Android .apk; linuxdeploy junk gone, Linux names matched the filter). APK now in chess67/release/ and survives web builds. Phone Analyse scrolled to the bottom: buttons clear of the tab bar, automated overlap check finds nothing. Home thumbnail play icon small in the corner, title readable. All earlier issues closed except the wooden sounds, which need checking by ear.
- 2026-12-02 (v1.2.0, builder on the PC): pieces now Staunty by default (licence-checked against lila's COPYING; Classic/Maestro/Chess 67 in Settings, credits in `public/pieces/LICENSE.md`). New app icon (original knight on forest green, checked 16-512 px and in Android round/squircle masks) and matching avatars for You and Sev. 21 new lessons / 5 courses (106 / 23): every one of the 106 videos returns 200 from YouTube oEmbed (exists + embeddable); new lessons' key points come from each video's chapters because YouTube IP-blocked transcript downloads (lesson says so). 96 achievements (was 29) in 8 categories with progress bars; old ids kept. Real CC0 wooden recordings for move (3 variants)/capture/castle/check/start/end. Redesign: one forest-green accent, neutral surfaces, flat cards, no gradients or UI emoji, type scale, compact Home actions (grouped list on phones), quiet empty states. Fixed: white-on-pale current move in the move list (old bug), Android content showing under the status bar on phones with a camera cutout (real insets via ThemeBars plugin), lesson link-button styling. Checked: `npm test` (Maia) pass, build OK, 11 pages x desktop/phone x light/dark with 0 page errors and 0 overlaps, game vs Sev in browser and on the emulator (tap-to-move, Maia replies), APK 1.2.0 (versionCode 4) installs over 1.1.1 on the emulator with the same signing cert, Windows build launches and loads existing user data. Open: wooden sounds still need a listen by ear on a real phone; re-check the 21 chapter-based lessons against transcripts when YouTube allows.
- 2026-12-02 (v1.2.0 review): `npm test` + `npm run build` pass. 88 screenshots (11 pages, desktop 1366x820 + Pixel 7, light + dark, phone pages scrolled to the bottom): no page errors, nothing under the tab bar, primary buttons 6.5:1 (light) / 7.2:1 (dark). APK cert SHA-256 8878ca3b (same key), versionCode 4. Pieces: Staunty default; Classic / Maestro / Chess 67 switch correctly; licences right (CC BY-NC-SA / GPLv2+) and credited in Settings > About. New lesson s-clearance: Watch > Key points > Practice (puzzle board flips for Black) > Exam work; exam options shuffled at runtime. Sev answered 1.e4 e5 2.Nf3 Nc6. 8 CC0 wooden sounds load (200), even levels (mean -25 to -31 dB). Icon checked. Open: (1) wooden sounds not yet heard by ear; (2) the 21 v1.2 lessons are written from chapters, re-check against transcripts; GitHub build succeeded: release chess67-v1.2.0 has Windows .exe, Linux .AppImage + .deb and the APK (same size as the signed one in release/).
- 2026-12-02 (v1.2.1, builder on the PC): (1) Sounds: all five sets from `design/sounds/options/` selectable in Settings > Sound (default Crisp tock), tap plays a sample; check uses each set's own check.mp3; start/end shared; all five Freesound sources re-checked as CC0, credited in `public/sounds/LICENSE.md` + About. (2) Premoves: queued from+to squares red, premove dots red-tinted. (3) Right-click drawing on every board: own SVG arrow layer, yellow #ffaa00 80%, 0.22 squares thick, knight arrows drawn as an L; right-click a square = red #eb6150 80% fill, again = clear, left-click clears all; live preview while dragging. (4) Game Review: own round classification icons (board corner, move list, panel); coach notes from the engine line + detectors with the better move as a green arrow, eval swing and Show line; overview with accuracy, game rating (accuracy + ACPL), clickable class counts, clickable graph, written summary (opening, decisive moment, best/worst moments, one thing to work on). Checked: browser test with every sound set decoding and playing move/capture/check/castle, all 8 knight-arrow directions verified as L shapes in both orientations, straight arrows, marks toggle/clear, premove red + played after Sev's reply; reviews of a 2926-vs-3304 chess.com blitz game (1 Brilliant: 44...Nxg3 sac before Bxf4+ fork), a Sev game and Legal's mate (5.Nxe5 Brilliant, 5...Bxd1 Blunder "allows mate in 2"); 11 pages x desktop/phone x light/dark with 0 errors and 0 overlaps, review tab clear of the phone tab bar; `npm test` pass, build OK; APK 1.2.1 versionCode 5 with the same cert, Windows installer built. Open: listen to the five sets on a real phone; explanations for quiet positional mistakes are still fairly generic ("lets your opponent improve").
- 2026-12-02 (v1.2.1 review): GitHub build succeeded (release has .exe, .AppImage, .deb, APK); APK cert 8878ca3b, versionCode 5; `npm test` + build pass; all 11 pages desktop + phone, light + dark: no errors, nothing under the tab bar. The 5 sound sets are byte-identical to `design/sounds/options/`, picker in Settings > Sound. Arrows: thick yellow, knight arrows are correct L shapes (both legs, all tested directions), engine arrow for Nf3 is an L too; right-click square = red fill. Review of Morphy's Opera Game: 16.Qb8+ Brilliant, 15...Nxd7 Blunder "allows mate in 2", Philidor named, game ratings 2250 / 1300-1400. Issues: (1) blunder note 15...Nxd7 has no "Better was ..." (should be 15...Qxd7), the green arrow is drawn on the played move, and "Show line" shows 15...Nxd7 16.Qb7 (played move + a wrong line); (2) review isn't deterministic: three runs of the same game gave Black 72.0 / 75.6 / 71.3 accuracy, rating 1300 vs 1400, and 14...Qe6 flipped between Inaccuracy and Good; (3) Good/Inaccuracy notes print "Better was X, which ..." twice (sentence + bullet); (4) the Brilliant note for 16.Qb8+ only says "Keeps a forced mate in 1" instead of explaining the queen sacrifice; (5) sounds still not heard by ear.
- 2026-12-02 (v1.2.2, builder on the PC): Game Review fixes. (1) Blunder notes now name the better move: when the played move was the "before" search's best yet rates as bad, it's re-searched with searchmoves excluding it; the green arrow and Show line use that move (Opera Game 15...Nxd7: "Better was Qxd7", line starts 15...Qxd7). (2) Reproducible reviews: fixed node budget per position (Fast 150k / Normal 400k / Strong 1M / Deep 3M), single-threaded workers, hash cleared before every position; three reviews of the Opera Game are identical (W 89.7 / B 85.1, game rating 2300 / 1850). (3) "Better was" is shown once (card's first line no longer repeats it). (4) Brilliant notes explain the sacrifice ("Qb8+ sacrifices the queen: after Nxb8, Rd8 is checkmate."). New `npm run test:review` covers all of this plus Legal's mate. Also checked: a Sev game still classifies sensibly, review screenshots desktop/phone light/dark, 11 pages x 2 themes with 0 errors/overlaps, v1.2.1 board/sound test still passes, `npm test`, build; APK 1.2.2 versionCode 6 same cert, Windows installer. Note: earlier saved reviews keep their old numbers until re-run.
- 2026-12-02 (v1.2.2 review): GitHub build succeeded, release has .exe/.AppImage/.deb/APK; APK cert 8878ca3b, versionCode 6; `npm test` + build pass. `npm run test:review` passes here too (with the preinstalled Playwright instead of Chrome): 3 identical Opera Game reviews (89.7 / 85.1, 2300 / 1850), 15...Nxd7 note now "Better was Qxd7", better line starts with Qxd7, 16.Qb8+ Brilliant "sacrifices the queen: after Nxb8, Rd8 is checkmate", no repeated "Better was", Legal's mate correct. All four v1.2.1 issues closed. Nits (not blocking): 15...Nxd7 (allows mate in 2) now counts as a Mistake, not a Blunder, because Black was already losing (win% < 20); the note "Qxd7, which wins a bishop" undersells that Qxd7 gives the queen back; Black's 1850 game rating looks generous. Sounds still not heard by ear.
- 2026-12-02 (v1.3.0, builder on the PC): website live at https://chess-67.pages.dev (Cloudflare Pages project `chess-67`; `chess67.pages.dev` was already taken by someone else). Installable PWA (manifest, knight icons, apple-touch-icon, iOS meta tags), service worker precaching all 108 files (23.6 MB) with per-file hashes, `_headers` (immutable assets, no-cache index/sw/data, application/wasm, no COOP/COEP), safe areas for notch/home bar, one-time iPhone "Add to Home Screen" hint, iOS audio unlock on first tap, Settings > Data export/import (file or text) and Settings > Install. First visit: ~0.3 MB (puzzle file no longer preloaded on Home on the web; engine and Maia load only when used, then the service worker caches everything in the background). Fixed on the way: Board editor unusable on phones (board squeezed to a thumbnail; now stacks), hardcoded dark colours (unfinished-game card, Openings list selection, analysis bar) unreadable in the light theme, keyboard hints hidden on touch screens. New `npm run test:web`: desktop Chrome, Pixel 7, iPhone 14 WebKit (home-screen app with simulated 47/34 px insets): 12 pages x light/dark layout + overlap + status/tab bar checks, game vs Sev, Game Review, lesson video embed, puzzle solved, openings line, sounds, offline reload + Sev offline, export/import, install hint. All pass locally and on the live URL. Not testable here: sound on iPhone (Playwright's Windows WebKit has no Web Audio), real-device Safari install.
