# Chess 67: licences of everything we ship (checked for commercial use, 12 Dec 2026, v1.9.0)

Chess 67 sells an optional subscription (Chess 67 Plus) from v1.9.0. Every asset below was checked for commercial
use; anything licensed for non-commercial use only was removed. Credits are also in Settings > About.

| What | Where | Licence | Commercial use | Notes |
|---|---|---|---|---|
| Piece sets | `public/pieces/` | GPLv2+, GPLv3+, AGPLv3+, Apache 2.0, MIT, CC BY 4.0, CC BY-SA 4.0, CC0, Sahi Font License 1.0, ours | yes | Per set in `public/pieces/LICENSE.md`. The 12 CC BY-NC-SA sets were removed in v1.9.0. |
| Navigation icons | `public/pieces/cburnett/` | GPLv2+ (Colin M.L. Burnett) | yes | Unmodified; the golden king (Plus) is our own drawing on cburnett's outline, under the same GPLv2+. |
| Move sounds | `public/sounds/` | CC0 1.0 (Freesound); sets 10-13 ours (synthesized) | yes | `public/sounds/LICENSE.md`. Not the lichess sounds (not free). |
| Lobby music | `public/music/` | CC BY 4.0, Kevin MacLeod (incompetech.com) | yes, with credit | Credit lines exactly as he asks: `public/music/LICENSE.md` and Settings > About. |
| Stockfish 19 | `public/engine/` (web/Android), desktop sidecar | GPLv3 | yes | Source offered: link in Settings > About (official-stockfish/Stockfish, nmrugg/stockfish.js). |
| Maia networks | `public/maia/` | GPLv3 (CSSLab, University of Toronto) | yes | Source: github.com/CSSLab/maia-chess, linked in About. |
| chessground | npm | GPLv3 | yes | The app's own source is public (github.com/maximiliankny1-png/desktop-tutorial). |
| chess.js | npm | BSD-2-Clause | yes | |
| React, Vite, Tauri, Capacitor, supabase-js | npm / cargo | MIT / Apache 2.0 | yes | |
| Flags | `public/flags/` | MIT (flag-icons, Panayiotis Lipiridis) | yes | `public/flags/LICENSE.md`. |
| Fonts | `public/fonts/` | SIL OFL 1.1 (Sofia Sans, Source Sans 3) | yes | Licence files next to the fonts. |
| Faces (Sev, Coach Ellis), spot art, logo, app icon, avatars | `design/`, `src/components/` | ours | yes | Drawn for Chess 67. |
| Puzzles | `public/puzzles/` | CC0 (lichess puzzle database) | yes | |
| Opening names | `public/openings*.json` | CC0 (lichess-org/chess-openings) | yes | |
| Course texts (key points, exams, practice) | `public/courses.json` | ours | yes | Written by us. YouTube videos are only embedded (never downloaded, never paywalled). |
| Lichess API | `src/lib/lichess.ts` | Lichess API terms | yes (no logo) | "Play on Lichess" uses the official Board API with the player's own token; Lichess is credited in About with a link; the Lichess logo is not used. |

Removed in v1.9.0 because the licence forbids commercial use (no written permission): the piece sets Staunty, Maestro,
Cardinal, Fresca, Tatiana, Gioco, IC Pieces, Dubrovny, California, Caliente, Anarcandy and Cooke (CC BY-NC-SA 4.0).
Never used: chess.com assets, the lichess sound set, `alpha`, `leipzig`, `companion`, `governor`, `kosal`.
