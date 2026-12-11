# v1.8.3 review (11 Dec 2026)

The chess67-v1.8.3 release has all five files: exe, universal dmg, AppImage, deb and APK. The live `/downloads.json` is 1.8.3.

## Country picker: root cause found
Production was missing the EXECUTE grants for `authenticated`. Supabase's newer project defaults don't grant them, while the dev project still had the old ones. `get_profile` therefore failed with 42501, the profile stayed null and the select snapped back to "None". The user's row was there all along (country AT).

The same missing grants broke friends, challenges, presence, the queue and the edge functions' table access. **Online play has never worked on production before 1.8.3.**

The fix is `20261211120000_v183_grants.sql`, pushed to dev and prod.

## Security check of the grants migration: OK
- `anon` gets nothing new except `check_username` (as designed).
- `signin_attempt`, `email_for_username` and `finish_game` are revoked from `authenticated` again and stay with `service_role`.
- Table rights go to `service_role` only. `authenticated` keeps its narrow column grants and RLS.
- Watch out: `alter default privileges ... grant execute on functions to authenticated` exposes every FUTURE `public` function to signed-in users automatically. Any server-only function added later has to revoke that explicitly. Put this in the migration checklist.

## Verified from the screenshots
- **Account (prod, fresh test account):** name, "Member since December 11, 2026", Albania with its flag.
- **Setup:** the Name field matches the app's style, with ✓ and "Available" inside or under it.
- **Friends as a guest:** "Friends" heading, the new text, and Create account / Sign in.
- **Puzzles 1280:** Hint / Solution / Next puzzle / fullscreen in one centred row under the board.
- **Tests:** `test:web` 296/296, `test-v183` 59/59 plus 8/8 on prod.

## Open
1. **User:** in the installed app, open More > Account. Your name and the AT flag should show. Pick a country, restart and check that it stays.
2. **User:** play one real online game with a friend (a challenge plus chat). This has never been tested on production.
3. Nit: on desktop Puzzles, there's a big empty gap in the right column between the status card and the rating card.
4. Nit: the focused Name field shows a yellow ring around a green border, which reads as a double outline. Use one or the other.
