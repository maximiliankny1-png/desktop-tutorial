# v1.9.2 review (13 Dec 2026)

**Verdict: good, with two loose ends.**
- **Release:** all five downloads, and the website serves 1.9.2.
- **`/plus` is live:** €2.99 / €19.99, auto-renew note, "Coming soon", the features, "Redeem code", Terms / Privacy / Refunds / Legal notice links.

**Loose ends:**
1. **Paddle sandbox test**
   - Checkout failed because the default payment link wasn't set. I set it to `https://chess-67.pages.dev/` (saved, and `chess-67.pages.dev` shows "Checkout approved" in sandbox).
   - The test purchase itself still hasn't run, so v1.9.3 runs it.
2. **Lichess import**
   - Lichess answers 404 to the anonymous `/api/games/user/{name}` export for every user (I checked thibault and the Lichess account from here). The public user API (`/api/user/{name}`) still answers 200.
   - So the export needs the OAuth token now. v1.9.3 sends the token when the account is connected and asks the player to connect when it isn't.
