# Chess 67: project memory (read first, every session)

**Start every session by syncing with GitHub:** run `git pull origin main` (repo `maximiliankny1-png/desktop-tutorial`, the app lives in the `chess67/` folder). GitHub `main` is the source of truth. A cloud Claude session also works on this project and pushes to `main`, so never work from a stale copy, and push when you finish something.

## The user
The owner writes short, casual messages and wants finished, working results, not options. Make sensible calls; only ask when it's genuinely ambiguous. Keep replies short. Personal app, shared with friends.

## What the app is
Free chess learning app (Tauri 2 for Windows/Linux/macOS, Capacitor for Android; React + Vite + chessground + chess.js). See `README.md` for the full feature list. Main point: **courses** (video, then key points, then practice, then exam, in 4 levels: Beginner, Intermediate, Skilled, Master), **puzzles**, **game reviews** (Stockfish 18), **one human-like bot "Sev"** (Maia, adjustable Elo, personality), the user's own Elo, an openings trainer (spaced repetition), achievements and XP, and a chess.com link (public API, no login).

## Rules and decisions
- **Platforms:** Windows + Android APK. No iOS (user dropped it). macOS only builds on manual trigger in Actions.
- **Release files** go in `chess67/release/` (NOT `dist/`, which every web build wipes). Release by tagging `chess67-vX.Y.Z`; the `chess67-build` workflow publishes a GitHub release with only `Chess 67_*` files plus the APK.
- **Signing key:** `C:\Chess 67\signing\`, backup `C:\Users\GRIGS\Documents\Chess67-signing-backup`. Never commit it. Always sign the APK with this key so updates install over the old version. Bump the Android version code every release.
- **Pieces:** being replaced on 2 Dec 2026 (user: the custom set looks irritating) with a professional, freely licensed 2D set in the chess.com style. Don't copy chess.com's own pieces or sounds (copyrighted). Whatever set is on `main` is the approved one; don't change it without being asked.
- **Sounds:** the user wants real wooden piece-on-board sounds (free-licensed recordings), not techy or synthesised ones.
- **Design:** must look professional and hand-made, not AI-generated (restrained colour, real typographic hierarchy, few generic gradient cards/emoji). Use the `emil-design-eng`, `apple-design` and `mobile-native` skills in `.claude/skills/`.
- **Quality:** screenshot every page on desktop and phone after UI changes; nothing may sit under the phone tab bar; run the browser tests + overlap check before pushing. YouTube lessons are embedded, never downloaded; key points and exams are written from transcripts at build time (no AI key at runtime).

## Where things are
- `chess67-review/CHECKLIST.md`: review checklist + dated review log (what's done and open).
- `chess67-review/HANDOFF.md`: piece set and handoff notes.
- `chess67-review/ABOUT.md`: plain-English summary for friends.
- Downloads: GitHub → desktop-tutorial → Releases (latest `chess67-v1.1.1`).
