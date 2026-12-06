# Chess 67

A personal chess learning app for **Windows**, **Android** and **any browser** (macOS/Linux build via GitHub Actions). Small (~20 MB), works offline, free forever.

**Play it in your browser: https://chess-67.pages.dev** (PC, Android, iPhone/iPad Safari; installable as an app, works offline after the first visit).

## What's inside

- **Courses**: 121 lessons in 27 courses across 4 levels: **Beginner** (rules, first checkmates, stalemate, basic tactics including the pin, opening principles, common opening traps (Fried Liver, Englund, Lasker), simple endgames with king-and-pawn basics and endgame principles, a thinking routine: checks/captures/threats, blunder check, notation, the clock), **Intermediate** (tactics, mating patterns, attacking the king, time management and blitz, repertoires for White and Black, pawn endgames, middlegame plans, knight/bishop/queen/rook endings), **Skilled** (positional play, pawn structures, attack, visualisation, defence, rook endgames, advanced tactics: clearance, interference, X-ray, desperado, windmill) and **Master** (strategy, advanced endgames, opening theory, classic games, zugzwang, two weaknesses, initiative, calculation). Each level has its own marker colour, a level filter, progress per course and per level, and a badge when you pass every exam in it. Each lesson goes:
  1. **Watch**: a free YouTube lesson, embedded (not downloaded).
  2. **Key points**: a summary written from the video's transcript (or, for the v1.2 lessons, its chapter list) at build time and shipped as JSON (`public/courses.json`). No AI key or internet needed.
  3. **Practice**: themed puzzles, a "find the move" position, or a **guided game** where the bot coaches you on the lesson's idea (all positions checked with Stockfish).
  4. **Exam**: 5 questions about the video, with a score; 80% to pass.
- **Home**: a big "Continue learning" card with your next lesson, the daily puzzle, a weekly progress summary and your level.
- **Daily puzzle + streak**, **XP and levels** (Pawn → King), **96 achievements** in 8 categories with progress bars, and **puzzles from your own blunders** (made from your reviewed games).
- **Board vision**: a 30-second coordinates trainer (find the square), as White or Black.
- **Move sounds**: real recordings (CC0, Freesound) in **nine sets** to choose from in Settings → Sound: wooden (Deep thud, Crisp tock (default), Roomy tock, Soft felt, Bright click, Small wood), Marble, Soft plastic and a Minimal click; tap one to hear it. Each set has three move variants, capture, check (the set's own, firmer move sound) and castle; game start and end are shared. See `public/sounds/LICENSE.md`.
- **Lobby music**: four calm Kevin MacLeod tracks (CC BY 4.0) that play on every page except during an active game, in Puzzles and while a lesson video is open; they fade in after your first tap and fade out on switching (Settings → Sound → Music, on by default at a low volume).
- **Focus mode**: one button on every board (Play, Review, Puzzles, Openings, lesson practice) hides everything except the board, the players/clocks and a small move bar; real fullscreen where the device allows it, Esc or the exit button leaves.
- **Home = "Today's three"** (v1.6): a lesson, a puzzle and a game for today, each ticked off when done, with your week of active days, your rating and what's up next. Navigation is a row of chess pieces (desktop dock / phone tab bar).
- **Puzzles**: 39,000 rated lichess puzzles (CC0), 60+ themes, difficulty levels, Puzzle Rush and Streak.
- **Game review**: Stockfish 18 classifies every move (Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder) with our own round icons on the board, in the move list and in the review panel. Every non-best move gets a coach note written locally from the engine line and simple detectors (hangs a piece, allows a fork/pin/skewer or mate, misses a win, king safety, development, open files...), e.g. "Rxg3 allows Bxf4+, forking your king and rook. Better was Be5...", with the better move as a green arrow, the eval swing and **Show line**. The overview shows each side's accuracy, an estimated game rating (accuracy + average centipawn loss), clickable counts per move class, a clickable eval graph and a written summary (opening, where it was decided, best and worst moments, one thing to work on). Brilliant is kept rare: a real sacrifice that's the best or near-best move and not losing, and its note says what was given up and what it forces ("Qb8+ sacrifices the queen: after Nxb8, Rd8 is checkmate"). Reviews are reproducible: the same game and strength setting always give the same result. Then **practise your mistakes**.
- **Sev, the one bot**: adjustable Elo (250–3000, in steps of 25, with a **Recommended** button: your rating + 50). Your rating is your chess.com rating when the account is linked (rapid, blitz or bullet, picked in Settings), otherwise your rating from games vs Sev. It plays human moves via [Maia](https://maiachess.com) networks trained on real games, so its mistakes are human ones, not random blunders. It **chats** and comments on your moves, and coaches you in lesson games.
- **My Elo**: your own rating, updated after every rated game against Sev, with a history graph.
- **Openings trainer**: all 3,865 lichess book lines, drilled with **spaced repetition** (SM-2; missed lines and hints bring a line back sooner); popular openings first. New lines are stepped through with arrows, every move gets a one-line explanation, and each opening has a **Learn** panel (the idea, the main line and an embedded video for 41 opening families). Plus an opening explorer, "what do humans play here?" (Maia), and endgame drills.
- **chess.com link**: enter your username to see your chess.com ratings and import your games for free review (public API, no login). Lichess and PGN import too.
- **Board drawing like chess.com**: right-drag for thick yellow arrows (knight moves drawn as an L), right-click a square to fill it red, right-click again to clear, left-click clears all. **Premoves**: queue several moves ahead while Sev thinks; they show as numbered red squares and play one per reply (right-click or tap an empty square to clear them).
- Analysis board with live Stockfish, variations, board editor, PGN export, My games library, insights (your most common mistake types), light and dark modes (Match device by default), 9 board themes (Vinyl by default), and 26 piece sets: **Staunty** (default) plus Classic, Maestro, Merida, California, Cardinal, Fresca, Tatiana, Pirouetti, Chessnut, Gioco, IC Pieces, Dubrovny, Caliente, Anarcandy, Cooke, Fantasy, Celtic, Spatial, MPChess, Papercut, Totoy, RhosGFX, Pixel, Shapes (all freely licensed, via lichess) and the original Chess 67 set.

## Install

| Platform | File | Notes |
| --- | --- | --- |
| Any browser | **https://chess-67.pages.dev** | Nothing to install. iPhone/iPad: in Safari tap **Share → Add to Home Screen**; Android Chrome: **Install app** (or Settings → Install). Works offline after the first visit. Progress is saved per device: move it with **Settings → Data → Export / Import my data**. |
| Windows 10/11 | `release/Chess 67_1.3.0_x64-setup.exe` | Not code-signed: if SmartScreen appears, click **More info → Run anyway**. Installs per user, no admin. |
| Android 6+ | `release/Chess67.apk` | Signed with a self-made key; v1.1 uses the same key, so it installs over v1.0 and keeps your progress. On the phone allow **Install unknown apps** for your browser/file manager, then open the APK. |
| Linux | GitHub release `chess67-v1.3.0` | `.AppImage` / `.deb`, built by the `chess67-build` workflow. |
| macOS | `chess67-build` workflow, **Run workflow** with *macos* ticked | macOS runners are only started on manual trigger. macOS: right-click the app → **Open** the first time (unsigned). |

Everything except the YouTube videos and the chess.com/lichess import works offline (the website too, through its service worker).

## Build from source

Requirements: Node 20+, Rust stable (+ MSVC Build Tools on Windows); for Android: JDK 21 and the Android SDK (platform 35).

```bash
npm install
npm run tauri dev            # desktop dev mode
npm run tauri build          # desktop installer -> src-tauri/target/release/bundle/
npm test                     # Maia engine sanity checks

npm run build && npx cap sync android
cd android && ./gradlew assembleRelease   # -> android/app/build/outputs/apk/release/
```

Website (Cloudflare Pages, project `chess-67`):

```bash
npx wrangler login           # once
npm run deploy               # build + deploy dist/ to https://chess-67.pages.dev
npm run test:web             # Playwright: desktop Chrome, Pixel 7, iPhone 14 (WebKit) against the built site
npm run test:web -- https://chess-67.pages.dev   # same against the live site
```

The `website` job in `chess67-build` can redeploy on every `chess67-v*` tag, but is off (`if: false`) until the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are added (see `chess67-review/CHECKLIST.md`). Until then deploy with `npm run deploy`. The build writes `dist/sw.js` (offline cache of every file, see `vite.config.ts`); `public/_headers` sets caching and the wasm type. No COOP/COEP headers: they would break the YouTube embeds, and Stockfish is single-threaded.

Android signing reads `signing/keystore.properties` (not committed; create your own keystore with `keytool`).

Tests: `npm test` (Maia), `npm run test:review` (Game Review regression in Chrome: reproducibility, Opera Game, Legal's mate), `npm run test:web` (website on 3 devices: every page light/dark with an overlap check, Sev, review, lesson video, puzzle, sounds, offline, data export/import, focus mode, a 3-premove queue, review navigation under the board on phones, music only on Home).

Data scripts: `scripts/build_puzzles.py` (lichess puzzle subset), `scripts/build-openings.ts` (opening names/lines). Course content lives in `public/courses.json`; sources and research notes are in `docs/RESEARCH.md`.

## How the human bot works

`src/engines/maia/` is a dependency-free TypeScript implementation of the Leela Chess Zero network that Maia uses: protobuf weights, the 112-plane input encoding, SE-residual blocks and the convolutional policy head. Running it in plain JS needs no ONNX runtime and keeps the app small. For each position it predicts how likely a human at that rating is to play each legal move. Sev samples from that distribution (`src/engines/bot.ts`):

- **< 1100**: Maia-1100 with a higher temperature (more human slips).
- **1100–1900**: the nearest Maia network, lightly sharpened.
- **> 1900**: Maia-1900's human preferences guided by Stockfish (deeper and stricter as the Elo rises).
- Think time follows position complexity, and play gets sloppier in time trouble, like a person.

## Credits & licences

Stockfish 18 via stockfish.js (GPLv3) · Maia Chess networks, CSSLab University of Toronto (GPLv3) · lichess puzzle & opening databases (CC0) · chessground (GPLv3) · chess.js (BSD) · Tauri · Capacitor · lessons by the YouTube creators credited in each lesson · pieces via lichess.org: Staunty, Maestro, Cardinal, Fresca and Tatiana by sadsnake1 and California by Jerry S. (CC BY-NC-SA 4.0), Classic by Colin M.L. Burnett and Merida by Armando Hernandez Marroquin (GPLv2+), Pirouetti by pirouetti (AGPLv3+), plus the original Chess 67 set (`public/pieces/LICENSE.md`) · sounds: Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA, loganzsound and DesignDean on Freesound (CC0) · music: Kevin MacLeod (incompetech.com), CC BY 4.0 (`public/music/LICENSE.md`) · fonts: Archivo and DSEG7 (SIL OFL 1.1) · app icon and avatars: original (`design/icon/`). Chess 67 is GPLv3.
