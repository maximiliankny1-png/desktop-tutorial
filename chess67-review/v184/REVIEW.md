# v1.8.4 review (11 Dec 2026)

Release chess67-v1.8.4 has the exe, AppImage, deb and APK (versionCode 22). The macOS dmg is still waiting for a GitHub runner; a background job re-deploys the website when it lands (it gives up after 3 h). The live `downloads.json` is 1.8.4.

## Verified live (fresh browser profile, storage and service worker cleared)
- **Defaults are exactly the user's choices:**
  - green board, Classic pieces (cburnett), Soft felt sound at 40%;
  - music on at 25%, appearance follows the device;
  - auto-queen off, move dots on;
  - engine Normal (14) with 3 lines.
- **Personal fields start empty:** chess.com name, display name. Only 2 keys in localStorage after a first visit.
- **Skill card on Home:** six names, no Elo numbers, "Not now".
  - "Complete beginner" → Play Sev · 100, and "Your rating vs Sev" 100 after a reload.
  - Sev's level buttons now include 100 and 250.
- **Screenshots:** app setup step (between name and email), Home card at 360 and 1280 in light and dark, default board on a clean profile.
- **Builder's measurements on production:**
  - Online moves reach the opponent in about 60 ms (69 ms at worst) over 20 fast moves, both boards match, and nothing rolls back.
  - Account switching on dev and prod: B never sees A's data, and A gets everything back.
- **Server:** only `make-move` changed (it waits for the move a reply answers, plus a warm-up ping). No new SQL, so `user_data` RLS is unchanged (own rows only).

## Open
1. **User:** in the installed 1.8.4 app, sign out, sign in with another account, then sign in again with your own. The builder couldn't test this inside the desktop app. Also play one more online game against the tester.
2. **Security (low, for 1.8.5):**
   - The instant moves use a public Realtime broadcast channel `game:<id>`. The receiver checks that each move is legal, and the server's copy always wins, so nobody can change a game. But anyone who knows a game's id (a random UUID) could show a fake move to a player for a moment, and the sender can claim any `at` time for the clocks.
   - Fix: make it a private channel (Realtime Authorization, RLS on `realtime.messages` limited to the game's two players) and compute the clocks from the receiver's own time.
3. Nit: after picking a skill on Home, the "Your rating vs Sev" card shows the old 1,000 until the page reloads.
4. ~~macOS dmg~~ DONE (reviewer, 11 Dec 19:30): `macos-latest` got no runner twice (cancelled after 15 min each time). The job is now on `macos-15`, and a by-hand run (`gh workflow run chess67-build --ref main -f macos=true -f tag=chess67-vX.Y.Z`) builds only the dmg and uploads it to that release. The dmg is on chess67-v1.8.4, and the website is re-deployed with it in `downloads.json`. Side effect of my first attempt: the exe, AppImage and deb on the release were rebuilt from the same 1.8.4 source, so their checksums differ from the build installed on the PC. `downloads.json` matches the release files.
