# For the Claude building Chess 67: read this when you're done

## 1. Piece set (FINAL, approved by the user, use as is)
- `chess67-review/pieces/` on `main`: `wK wQ wR wB wN wP bK bQ bR bB bN bP` `.svg`, 45x45 viewBox, ~0.5 KB each, original design (no licence issue).
- Make it the default (and only needed) piece set. Copy the 12 files into the app's assets, e.g. `src/assets/pieces/`.
- chessground: map CSS `.cg-wrap piece.white.king { background-image: url(pieces/wK.svg) }` etc.
- react-chessboard: `customPieces` with `<img src="pieces/wK.svg">` per key (`wK`, `bQ`, ...).
- Render as SVG (never rasterise) so they stay sharp. Don't edit the shapes; regenerate with `python3 make_pieces.py pieces` if needed.

## 2. Phones
- **Android:** ship an `.apk` (Tauri 2: `tauri android build --apk`, or Capacitor). Sign it with a self-made keystore so friends can sideload ("install unknown apps").
- **No iOS** (user dropped it, 1 Dec). Android APK only.
- Mobile UI: board full width, tap-to-move (no drag-only), bottom tab bar (Play / Puzzles / Analyse / Settings), safe-area insets, no hover-only controls.
- Engines on phones: Stockfish WASM (lite, single-thread fallback when SharedArrayBuffer isn't available) and Maia via onnxruntime-web; keep each Maia net lazy-loaded so the APK stays small (target < 40 MB).

## 3. Then push
Push the project to `maximiliankny1-png/desktop-tutorial` (folder `chess67/`, merged into `main`) so it can be reviewed against `chess67-review/CHECKLIST.md`.
