Chess 67 v1.9.3: two loose ends from v1.9.2. Run git pull first. Work without asking, few turns, short output. Sonnet is fine.

1. Paddle sandbox test
   - Default payment link is now set in the sandbox (`https://chess-67.pages.dev/`, checkout approved).
   - Run the purchase test from the v1.9.2 handoff: `VITE_PLUS_TEST=1 npx vite build --mode development --outDir dist-e2e`, then `PLAN=monthly node scripts/test-v192-paddle.mjs` and `PLAN=yearly`.
   - Fix the script's selectors where needed. Pass = the webhook arrives on dev, Plus shows (golden king, limits gone), cancelling in the customer portal ends Plus. Use Paddle's test card 4242 4242 4242 4242, any future date, CVC 100.
2. Lichess import
   - Lichess now answers 404 to the anonymous `/api/games/user/{name}` export (checked 13 Dec for several users; `/api/user/{name}` still works). So always send the player's Lichess OAuth token with the export.
   - Not connected: show "Connect your Lichess account to import games" with the connect button, instead of "Something went wrong".
   - Connected: importing another user's public games also uses the token.
   - Test with the user's connected account if a token is saved on the PC; otherwise test the not-connected message, and say in the summary that the user should try one import.
3. Bump to 1.9.3, release the five downloads, deploy, install on the PC, short summary.
