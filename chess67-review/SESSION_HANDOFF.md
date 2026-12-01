# Chess 67: handoff from the reviewer chat (1 Dec 2026)

## Roles
- **Builder:** the user's terminal Claude Code on their Windows PC (`C:\Chess 67`). It writes the app, holds the Android signing key and the emulator, builds, signs, tags releases.
- **Reviewer (this cloud chat):** can't reach the PC (Remote Control folder sharing is listed but not offered to cloud sessions). Works only through GitHub repo `maximiliankny1-png/desktop-tutorial`: pulls `main`, builds the web app, screenshots every page (desktop 1366x820 + Pixel 7), checks Actions/releases with `gh api`, logs findings in `CHECKLIST.md`, and writes paste-ready prompts for the builder. Branch `claude/serene-dijkstra-4tr4im`, merged into `main` after each change.

## Read first
- `chess67/CLAUDE.md`: project memory (rules, decisions, paths).
- `chess67-review/CHECKLIST.md`: checklist + dated review log (v1.0.0, v1.1.0, v1.1.1).
- `chess67/README.md`: full feature list. `chess67-review/ABOUT.md`: summary for friends.

## Status
- **Released:** `chess67-v1.1.1` (GitHub release has a Windows .exe, Linux .AppImage/.deb and an Android .apk; the build workflow works). 85 lessons / 18 courses in 4 levels, light redesign, More tab, daily puzzle, XP, 29 achievements, board vision trainer.
- **Files:** release builds in `chess67/release/` (`dist/` gets wiped by web builds). Signing key `C:\Chess 67\signing\` + backup in `Documents\Chess67-signing-backup`, never in Git.
- **Repo:** there's no separate chess67 repo; the app is the `chess67/` folder in desktop-tutorial. The user offered/was offered a split, but nothing was decided.

## Open / next
1. **v1.2 overhaul** (user, 1 Dec; prompt handed to the builder, NOT scheduled here): (1) replace the custom pieces with a freely licensed professional 2D set in the chess.com style (not chess.com's own: copyrighted), old set kept as an option; (2) app icon + profile picture; (3) more courses + many more achievements; (4) real recorded wooden move sounds (free licence); (5) a professional, hand-made-looking redesign (emil-design-eng / apple-design skills). Then sign, tag `chess67-v1.2.0`. When the builder pushes, review it.
2. **Sync PC folder:** prompt given to the builder to make `C:\Chess 67` match GitHub with `CLAUDE.md` at its root and a one-step sync. Unconfirmed.
3. The user hasn't confirmed v1.1.1 installed on their phone/PC (they had trouble finding the release; direct links: `https://github.com/maximiliankny1-png/desktop-tutorial/releases/tag/chess67-v1.1.1`).
4. No scheduled checks are active (user stopped them).

## How the user works
Short casual messages, wants finished results and paste-ready prompts, terse replies. Don't schedule anything unless asked. Send APKs/screenshots with SendUserFile.
