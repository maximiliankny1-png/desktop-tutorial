Chess 67 v1.9.2: small update (Lichess fullscreen + game import, a public Plus page for Paddle's review). Run git pull first. Work through it without asking. Use few turns and short output. Sonnet is fine for this one.

PART A: LICHESS
1. Fullscreen in Lichess games: the same fullscreen button and layout as our own online games (phone and desktop, the clock and move list stay usable). Leaving fullscreen never ends or resigns the game.
2. Import Lichess games: in Game Review (next to the existing import), "From Lichess": type a Lichess username (or use the connected Lichess account), load their recent games through the public Lichess API (`/api/games/user/{username}`, NDJSON, `max=30`, with PGN, respecting rate limits and showing a friendly message on 429), list them (opponent, result, time control, date), and open any of them in Game Review. Chess960 and custom-start games must open from their real start position. No Lichess token needed for public games; if the account is connected, use the token so private/unlisted games also show.

PART B: A PUBLIC PLUS PAGE (Paddle reviews the website before approving live payments)
- Add a public page `/plus` on the website, reachable from the footer and from the Plus section, that shows even while `plus_live` is off: what Plus includes, the prices (€2.99 / month, €19.99 / year; the user set the Paddle prices in euros. Where Paddle is configured, show the price from Paddle's price preview in the visitor's currency, otherwise the euro prices), that it renews automatically and can be cancelled any time, and links to Terms, Privacy, the refund/withdrawal section and the legal notice (provider name, address in Bulgaria, contact email; the user lives in Bulgaria, so no Austrian/German "Impressum" wording, just "Legal notice"). Same look as the app, all 41 languages for the short texts. No buy button while `plus_live` is off ("Coming soon").
- Change every other place that still says $2.99 / $19.99 (Plus section, ads posters, terms) to €2.99 / €19.99.
- Check that Terms name Paddle as the reseller/merchant of record for payments and say how refunds work (Paddle handles them). Update `scripts/legal-pages.mjs` if not, and run `npm run legal`.

PART D: PADDLE SANDBOX TEST (the user set up the sandbox account on 13 Dec)
- The public sandbox values are in `.env.development` (client token, monthly and yearly price IDs, all in EUR). The user sets `PADDLE_ENV=sandbox`, `PADDLE_API_KEY` and `PADDLE_WEBHOOK_SECRET` on the dev Supabase project (mxjjwtahnrluwwtrosse) themselves. If `supabase secrets list --project-ref mxjjwtahnrluwwtrosse` doesn't show them yet, skip this part and say so.
- On the dev build: buy monthly Plus with Paddle's test card (4242 4242 4242 4242, any future date, CVC 100), check the webhook arrives, Plus shows (golden king, limits gone), then cancel in the customer portal and check Plus ends. Same for yearly. Report what passed.

PART C: QA, RELEASE
- Tests green; one real Lichess import on the live site; `/plus` checked on phone and desktop.
- Bump to 1.9.2, release all five downloads, deploy, install on the user's PC, short summary.
