Chess 67 v1.8.3: small polish from the v1.8.2 review (chess67-review/v182/REVIEW.md). Run git pull first. Work through it without stopping to ask the user. If a step needs permission or gets blocked, skip it, note why, and carry on with the rest. Work efficiently: few turns, short output.

FIXES (each needs a test or a screenshot check)
1. Setup → Name: the username input is an unstyled browser box (grey fill, thin white border, small text). Style it like the other text fields in the app: same rounded corners, padding, font size, border and focus ring, in light and dark. Show the live check inside the field on the right: ✓ (green) when free, ✗ (red) when taken or invalid, a small spinner while checking. Check the Email and Password fields on step 4 too and make them match. Screenshots at 360x740 and 1280x800, light and dark.
2. The Friends tab as a guest: the heading says "Play online". Make it "Friends", with a guest text like "Add friends, see who's online and send challenges. You need a free account for this." and the Create account / Sign in buttons. Add the strings to all 41 locales.
3. Puzzles on desktop (1280 and up): the fullscreen button sits alone under the "White to move" card with a big empty gap below. Move it into the button row under the board (Hint, Solution, Next puzzle, then a square icon button for fullscreen), keeping the row centred under the board with no scroll bars. Phone layout stays as it is. Rerun the v1.8.2 Playwright check (no scroll bars, row centre within 2 px of the board centre) at 360, 390, 768, 1280 and 1920.
4. Tests: run the full `npm run test:web` once (the 7 updated "seven tabs" / "no Esc" checks were never re-run) plus `npm test`. Everything must pass before tagging. Run it in the background if it takes long.
5. Country picker STILL broken in 1.8.2 (FIX THIS FIRST, it's the user's top bug). The user's screen recording (desktop app 1.8.2, signed in as the user's own production account, More > Account): the list opens, they click Albania / Armenia / Austria / Aruba, and the select jumps straight back to "None". No toast is visible. The same card shows the name as "…" and "Member since" with no date, so **`acc.profile` is null: the profile never loaded.** `CountrySelect` is controlled by `p?.country ?? ""`, so with no profile every pick snaps back to "None", and `updateProfile` has no `before` to apply optimistically.
   - Find out why the profile is null for this account on production. Use the CLI with the linked prod project, read-only queries only. Check:
     - Is there a `profiles` row for the user's auth id? The user signed up before email confirmation was on, and the `handle_new_user` trigger may have failed or not existed.
     - Does `get_profile(p_id)` return it, or error (look at the network response in the app's DevTools)?
     - Is `refreshProfile` called at all after a restored session in the Tauri app?
   - Fix the root cause.
     - If rows are missing: add a migration with a `security definer` function `ensure_profile()` that creates the caller's row from their auth metadata when it's missing. Call it from `refreshProfile` when `get_profile` returns null. Backfill any auth users without a profile, giving them a free username built from their metadata or email, and tell the user which accounts were touched.
     - If it's a client bug: fix it.
   - Never show "…" forever. While the profile loads, show a skeleton. If loading fails, show "Couldn't load your profile" with a Retry button, and disable the country select (and other profile edits) until the profile has loaded.
   - Keep the 1.8.2 retry and toast. Also log the Supabase error code and message to the console.
   - Test on production:
     - with the user's own account in the installed app: the name and date show, a picked country stays after a restart, and the flag appears next to the name;
     - with a fresh test account: pick a country, reload, check that it's still there, then delete the account.

RELEASE AND INSTALL
- Version 1.8.3, versionCode +1. Sign the APK, tag chess67-v1.8.3, and let CI build the exe, dmg, AppImage, deb and APK straight to the release.
- Run `npm run deploy` and check that the live /downloads.json and the download buttons point at 1.8.3.
- Install the Windows build silently over the old one (NSIS /S), start it once and check that it shows 1.8.3.
- Screenshots in chess67-review/v183/shots/. Add a CHECKLIST entry and a SESSION_HANDOFF note.
- At the end, write a short summary: what's done, what was skipped and why, and what the user has to do.
