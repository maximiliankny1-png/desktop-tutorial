# Chess 67

A personal chess learning app for **Windows** and **Android** (macOS/Linux build via GitHub Actions). Small (~20 MB), works offline, free forever.

## What's inside

- **Courses**: 15 lessons in 5 courses (Opening Foundations, Tactics Toolkit, Checkmate Patterns, Middlegame Strategy, Endgame Mastery). Each lesson goes:
  1. **Watch**: a free YouTube lesson, embedded (not downloaded).
  2. **Key points**: a summary written from the video's transcript at build time and shipped as JSON (`public/courses.json`). No AI key or internet needed.
  3. **Practice**: themed puzzles, a "find the move" position, or a **guided game** where the bot coaches you on the lesson's idea.
  4. **Exam**: 5 questions about the video, with a score; 80% to pass.
- **Puzzles**: 39,000 rated lichess puzzles (CC0), 60+ themes, difficulty levels, Puzzle Rush and Streak.
- **Game review**: Stockfish 18 classifies every move (Brilliant → Blunder), computes accuracy, draws an eval graph, shows best lines, explains in plain English *why* a move was bad ("Hangs your knight: Nxe5 wins it", "Allows a forced mate in 2"), and lets you **practise your mistakes**.
- **Sev, the one bot**: adjustable Elo (400–3000). It plays human moves via [Maia](https://maiachess.com) networks trained on real games, so its mistakes are human ones, not random blunders. It **chats** and comments on your moves, and coaches you in lesson games.
- **My Elo**: your own rating, updated after every rated game against Sev, with a history graph.
- **Openings trainer**: all 3,865 lichess book lines, drilled with **spaced repetition** (SM-2); popular openings first. Plus an opening explorer, "what do humans play here?" (Maia), and endgame drills.
- **chess.com link**: enter your username to see your chess.com ratings and import your games for free review (public API, no login). Lichess and PGN import too.
- Analysis board with live Stockfish, variations, board editor, PGN export, My games library, insights (your most common mistake types), dark and light themes, 8 board themes, and the original Chess 67 piece set.

## Install

| Platform | File | Notes |
| --- | --- | --- |
| Windows 10/11 | `dist/Chess 67_1.0.0_x64-setup.exe` | Not code-signed: if SmartScreen appears, click **More info → Run anyway**. Installs per user, no admin. |
| Android 6+ | `dist/Chess67.apk` | Signed with a self-made key. On the phone allow **Install unknown apps** for your browser/file manager, then open the APK. |
| macOS / Linux | GitHub Actions workflow `chess67-build` | Produces `.dmg` / `.AppImage` / `.deb`. macOS: right-click the app → **Open** the first time (unsigned). |

Everything except the YouTube videos and the chess.com/lichess import works offline.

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

Android signing reads `signing/keystore.properties` (not committed; create your own keystore with `keytool`).

Data scripts: `scripts/build_puzzles.py` (lichess puzzle subset), `scripts/build-openings.ts` (opening names/lines). Course content lives in `public/courses.json`; sources and research notes are in `docs/RESEARCH.md`.

## How the human bot works

`src/engines/maia/` is a dependency-free TypeScript implementation of the Leela Chess Zero network that Maia uses: protobuf weights, the 112-plane input encoding, SE-residual blocks and the convolutional policy head. Running it in plain JS needs no ONNX runtime and keeps the app small. For each position it predicts how likely a human at that rating is to play each legal move. Sev samples from that distribution (`src/engines/bot.ts`):

- **< 1100**: Maia-1100 with a higher temperature (more human slips).
- **1100–1900**: the nearest Maia network, lightly sharpened.
- **> 1900**: Maia-1900's human preferences guided by Stockfish (deeper and stricter as the Elo rises).
- Think time follows position complexity, and play gets sloppier in time trouble, like a person.

## Credits & licences

Stockfish 18 via stockfish.js (GPLv3) · Maia Chess networks, CSSLab University of Toronto (GPLv3) · lichess puzzle & opening databases (CC0) · chessground (GPLv3) · chess.js (BSD) · Tauri · Capacitor · lessons by the YouTube creators credited in each lesson · pieces: original Chess 67 set. Chess 67 is GPLv3.
