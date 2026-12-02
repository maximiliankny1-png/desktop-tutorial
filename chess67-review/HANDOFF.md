# For the Claude building Chess 67: read this when you're done

## 1. Piece sets (v1.2, 2 Dec 2026)
- **Default: Staunty** (sadsnake1, CC BY-NC-SA 4.0, as shipped by lichess.org). The user found the custom set irritating and asked for a professional, freely licensed 2D set in the chess.com style; Staunty is the closest match (Staunton shapes, soft shading, clear outlines). Compared at 72 px and 110 px against cburnett, maestro, merida, cardinal and california.
- Also in Settings → Board → Pieces: **Classic** (cburnett, Colin M.L. Burnett, GPLv2+), **Maestro** (sadsnake1, CC BY-NC-SA 4.0) and the original **Chess 67** set (this folder's `pieces/`, kept unchanged).
- Files: `chess67/public/pieces/<set>/wK.svg` ... `bP.svg`, unmodified. Credits: `chess67/public/pieces/LICENSE.md` + Settings → About. CC BY-NC-SA means the app must stay free/non-commercial unless those sets are swapped out.
- chessground CSS per set is generated in `src/main.tsx` (`.pieces-<set> piece.<role>.<color>`). Existing users are moved to Staunty once (`pieceSetMigrated`), then their own choice sticks.
- Never copy chess.com's own pieces or sounds (copyrighted).

## 1b. Icon, avatars, sounds (v1.2)
- App icon: an original cream knight with a carved mane on forest green `#24503a`; generator + sources in `chess67/design/icon/` (Tauri icons via `npx tauri icon`, Android adaptive foreground/legacy/round, favicon). Checked at 16/32/48/96/192/512 px and in round and squircle masks.
- Avatars: `public/avatars/you.svg` (pawn) for the player, `sev.svg` (knight) for Sev.
- Sounds: real CC0 recordings (Freesound 629181 Amatsuuu, 555190 taure), cut by `chess67/design/sounds/make_sounds.py`; credits in `public/sounds/LICENSE.md`. lichess's wooden set is not free, don't use it.

## 2. Phones
- **Android:** ship an `.apk` (Tauri 2: `tauri android build --apk`, or Capacitor). Sign it with a self-made keystore so friends can sideload ("install unknown apps").
- **No iOS** (user dropped it, 1 Dec). Android APK only.
- Mobile UI: board full width, tap-to-move (no drag-only), bottom tab bar (Play / Puzzles / Analyse / Settings), safe-area insets, no hover-only controls.
- Engines on phones: Stockfish WASM (lite, single-thread fallback when SharedArrayBuffer isn't available) and Maia via onnxruntime-web; keep each Maia net lazy-loaded so the APK stays small (target < 40 MB).

## 3. Then push
Push the project to `maximiliankny1-png/desktop-tutorial` (folder `chess67/`, merged into `main`) so it can be reviewed against `chess67-review/CHECKLIST.md`.
