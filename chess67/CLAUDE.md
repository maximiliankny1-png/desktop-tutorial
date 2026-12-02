# Chess 67: project memory (read first, every session)

**Start every session by syncing with GitHub.** Repo `maximiliankny1-png/desktop-tutorial`, the app lives in the `chess67/` folder; GitHub `main` is the source of truth. A cloud Claude session also works on this project and pushes to `main`, so never work from a stale copy, and push when you finish something.
- On the user's PC: run `powershell -ExecutionPolicy Bypass -File "C:\Chess 67\sync.ps1"`. It makes `C:\Chess 67` exactly `chess67/` (+ `chess67-review/` and `.claude/skills`) and leaves `signing\`, `node_modules`, build output and `android\local.properties` alone. Local edits in `C:\Chess 67` get overwritten by the next sync: commit from the full checkout at `C:\Chess 67\.sync\repo` (or mirror your work into it first, excluding `signing`, build dirs, `sync.ps1` and the root `CLAUDE.md`).
- Anywhere else (cloud): `git pull origin main`.

## The user
The owner writes short, casual messages and wants finished, working results, not options. Make sensible calls; only ask when it's genuinely ambiguous. Keep replies short. Personal app, shared with friends.

## What the app is
Free chess learning app (Tauri 2 for Windows/Linux/macOS, Capacitor for Android; React + Vite + chessground + chess.js). See `README.md` for the full feature list. Main point: **courses** (video, then key points, then practice, then exam; 106 lessons in 23 courses over 4 levels: Beginner, Intermediate, Skilled, Master), **puzzles**, **game reviews** (Stockfish 18), **one human-like bot "Sev"** (Maia, adjustable Elo, personality), the user's own Elo, an openings trainer (spaced repetition), 96 achievements and XP, and a chess.com link (public API, no login).

## Rules and decisions
- **Platforms:** Windows + Android APK. No iOS (user dropped it). macOS only builds on manual trigger in Actions.
- **Release files** go in `chess67/release/` (NOT `dist/`, which every web build wipes). Release by tagging `chess67-vX.Y.Z`; the `chess67-build` workflow publishes a GitHub release with only `Chess 67_*` files plus the APK.
- **Signing key:** `C:\Chess 67\signing\`, backup `C:\Users\GRIGS\Documents\Chess67-signing-backup`. Never commit it. Always sign the APK with this key so updates install over the old version (cert SHA-256 starts `8878ca3b`). Bump the Android version code every release (v1.2.0 = 4).
- **Android build on the PC:** `JAVA_HOME=C:\Android\jdk21` (Gradle 8.11 can't run on the system JDK 25), SDK `C:\Android\sdk`, AVD `chess67` for testing.
- **Pieces (v1.2, 2 Dec 2026):** default is **Staunty** (sadsnake1, CC BY-NC-SA 4.0, from lichess), chosen as the closest freely licensed match to the chess.com look. Also selectable in Settings: **Classic** (cburnett, GPLv2+), **Maestro** (CC BY-NC-SA 4.0) and the old original **Chess 67** set. Credits in `public/pieces/LICENSE.md` and Settings → About. Never copy chess.com's own pieces or sounds (copyrighted). Don't change the default without being asked.
- **Sounds (v1.2):** real recordings of wooden pieces on a wooden board, CC0 from Freesound (Amatsuuu "Chess_foley", taure "Board Game Pieces"), cut and EQ'd by `design/sounds/make_sounds.py`: 3 move variants, capture, castle, check, start, end. Credits in `public/sounds/LICENSE.md`. The lichess wooden sound set is NOT free (listed under exceptions in lila's COPYING), don't use it. Synthesis is only a fallback while files load.
- **App icon + avatars (v1.2):** one idea: an original cream knight silhouette with a carved mane line, on forest green `#24503a`. Sources and generator in `design/icon/` (all sizes: Tauri icons, Android adaptive icon + legacy/round, favicon). Avatars `public/avatars/you.svg` (pawn) and `sev.svg` (knight).
- **Design (v1.2):** one accent (the icon's forest green), neutral warm surfaces, flat cards with hairline borders, no decorative gradients, no emoji in the UI (line icons from `components/icons.tsx` instead), real type scale. The v1.2 token layer is at the end of `src/styles.css`. Use the `emil-design-eng`, `apple-design` and `mobile-native` skills in `.claude/skills/`. Android gets its real status/gesture bar heights from the `ThemeBars` plugin (`--sat`/`--sab`).
- **Quality:** screenshot every page on desktop and phone (light and dark) after UI changes; nothing may sit under the phone tab bar or status bar; run `npm test`, `npm run build` and the overlap check before pushing. YouTube lessons are embedded, never downloaded; check every video with YouTube oEmbed (200 = exists and embeddable). Key points and exams are written from transcripts at build time (no AI key at runtime). Exception: the 21 v1.2 lessons (`scripts/add-v12-courses.py`, `"basis": "chapters"`) were written from each video's chapters and description because YouTube blocked transcript downloads that day; the app says so on the lesson. Re-check them against the transcripts when possible.

## Where things are
- `chess67-review/CHECKLIST.md`: review checklist + dated review log (what's done and open).
- `chess67-review/HANDOFF.md`: piece set, icon, sounds and handoff notes.
- `chess67-review/ABOUT.md`: plain-English summary for friends.
- Downloads: GitHub → desktop-tutorial → Releases (latest `chess67-v1.2.0`).
