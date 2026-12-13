Chess 67 v1.9.3: Lichess import, Game Review reset, piece sets and sounds (Paddle is left for later: the user does it in one sitting). Run git pull first. Work without asking, few turns, short output. Sonnet is fine.

1. Lichess import
   - Lichess now answers 404 to the anonymous `/api/games/user/{name}` export (checked 13 Dec for several users; `/api/user/{name}` still works). So always send the player's Lichess OAuth token with the export.
   - Not connected: show "Connect your Lichess account to import games" with the connect button, instead of "Something went wrong".
   - Connected: importing another user's public games also uses the token.
   - Test with the user's connected account if a token is saved on the PC; otherwise test the not-connected message, and say in the summary that the user should try one import.
2. Game Review resets when the app restarts
   - Closing and reopening the app (desktop, Android, or a fresh website visit/reload) starts Game Review empty: no old review is restored. Saved games (online, vs Sev, Lichess) stay saved and can be reviewed again from the list.
   - Switching tabs inside the app while it's open keeps the review as now.
3. Piece sets and sounds
   - The 12 sets removed in v1.9.0 (Staunty, Maestro, Cardinal, Fresca, Tatiana, Gioco, IC Pieces, Dubrovny, California, Caliente, Anarcandy, Cooke) are CC BY-NC-SA: they can't come back while Plus is sold, unless their authors give written permission. Don't add them back. Instead:
   - Add every lichess piece set (github.com/lichess-org/lila, `public/piece/`) whose licence allows commercial use and that we don't ship yet. Check each set's licence in lila's COPYING/README, add it to `public/pieces/LICENSE.md` and `LICENSES.md`, skip anything unclear.
   - Draw 3 new original piece sets of our own (SVG, all 12 pieces each, consistent style, readable at 32 px, good on both light and dark boards), each clearly different: e.g. a classic carved-wood look, a clean modern flat set, and a bold high-contrast set. Name them, licence "ours".
   - Add 3-4 new move-sound sets (move, capture, check, castle, game end): CC0 from Freesound or synthesized by us. Credit them in `public/sounds/LICENSE.md`.
   - Show all new sets in Settings with previews. Anyone still pointing at a removed set stays on Classic.
4. Bump to 1.9.3, release the five downloads, deploy, install on the PC, short summary.
