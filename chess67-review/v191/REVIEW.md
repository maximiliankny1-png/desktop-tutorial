# v1.9.1 review (13 Dec 2026)

**Verdict: good.** All five downloads are on the release, and the website serves 1.9.1. The builder's live two-account game passed: pictures centred, flags shown, the FIDE rating preview, no takebacks in rated games, and the game kept running in Settings with Puzzles locked.

- **Security:**
  - The new migration grants each function on purpose.
  - `finish_game` and `create_game` are server-only.
  - Players can only update `avatar` and `country` on their profile.
  - `is_plus` is set only by the subscriptions trigger.
  - OK.
- **Rating:** my prompt had the expected-score formula backwards. The builder used FIDE's real formula and tested it against FIDE's table. Good catch.
- **Paddle:** the sandbox wiring is done. It needs the user's account.
- **Lichess:** the user tested it and it works.
- **Next (v1.9.2):** Lichess fullscreen, Lichess game import, and a public `/plus` page for Paddle's website review.
- **Then (v1.10):** exam translations on Sonnet, the week of 14 Dec.
