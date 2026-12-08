Chess 67 v1.8.2: bug fixes, a Friends tab, a download section on the website, and a quick setup on first start in the app. Run git pull first; the 1.8.1 fixes (email confirmation, Linux build, Upload button) should already be done. Work through it without stopping to ask the user. If a step needs permission or gets blocked, skip it, note why, and carry on with the rest. Work efficiently: few turns, short output.

PART 0: BUGS AND FIXES FROM THE USER'S TESTING (do these first; each needs a test that fails before the fix)
1. Settings don't save. The name and some other settings get lost. Every setting must save the moment it changes (the name field on input with a short debounce, and on blur). Nothing is lost when you leave Settings, switch tabs, close the app or sign in. Find the root cause; a likely suspect is the 1.8.0 sync overwriting newer local settings with an older server copy or defaults. Per-setting "last changed" timestamps and the newest one wins. Test: change every setting, switch tabs, reload, sign out and in: everything stays.
2. The board customisation resets to the default after switching tabs a few times (e.g. Play → Puzzles → Board editor). Probably the same root cause as 1, or the board editor/another screen writing default board settings. Fix it and add a test that switches tabs 20 times and checks that the board theme and pieces stay.
3. Country picker in account creation / profile: the list opens, but choosing a country does nothing. Fix it (check the select's value/onChange and that the save to profiles.country works under RLS, column grant `country`). Test on desktop and phone.
4. Esc: remove "Esc leaves fullscreen" completely. Only F11 (and the fullscreen button) switches. Esc still closes dialogs.
5. Portrait screens: the whole app must be usable when the window or screen is portrait (a rotated monitor, a narrow window, a tablet upright). When the window is taller than it is wide, or narrower than the desktop breakpoint, use the phone layout: board edge to edge, bottom nav, nothing cut off or overlapping. Check at 1080x1920, 800x1280 and a 600x1000 window.
6. Bots ignore the chess.com rating. More shows the imported chess.com rating, but Sev games use the Chess 67 rating since 1.8.0. Bring back the old rule: if a chess.com rating is imported, Sev's strength and the default bot level use it (the 1.8.0 online Glicko ratings must not replace it). Show which rating Sev uses on the Play setup ("Sev matches your chess.com rating 1450"). Add a test.
7. A 7th main tab, "Friends", in the bottom nav (Home, Learn, Puzzles, Play, Review, Friends, More), with its own icon. It holds:
   - add friend;
   - the friends list with online status;
   - challenges received and sent;
   - Challenge buttons and the invite link.
   Move Friends out of the Play sub-tabs; Play keeps Sev and Online/random opponent. Show the challenge badge on Friends.
   7 tabs must fit at 360 px: smaller labels, or icons only with labels under 380 px. No overflow, at least 44 px touch targets.

8. Puzzle buttons look broken (Hint, Solution, Next puzzle). The user's actual report: the buttons are glitched VISUALLY: they show scroll bars and aren't centered. Fix the layout first:
   - No scroll bars anywhere in or around the button row (find the element with overflow auto/scroll or a fixed height that's too small; buttons must size to their content, labels never clipped or wrapped awkwardly).
   - The row is centered under the board, buttons equal height, even gaps, same style as the other buttons in the app.
   - Check every mode (Rated, Daily, My mistakes, Themes, Rush, Streak) at 360, 390, 768, 1280 and 1920 px wide, in fullscreen and in the desktop app (Windows scroll bars show up there even when Chrome hides them), in light and dark. Screenshot each and confirm no scroll bars and centered.
   - Add a Playwright check: for the button row and each button, scrollWidth <= clientWidth and scrollHeight <= clientHeight, and the row's centre is within 2 px of the board's centre.
   While there, make sure they also behave like this:
   - Hint: the 1st press highlights the piece to move, the 2nd press shows the target square too. The puzzle then counts as "solved with hint" (no rating gain in Rated). It works at every step of multi-move puzzles, not just the first.
   - Solution: plays the remaining correct moves with animation, marks the puzzle as failed (rating loss in Rated, once), then enables Next.
   - Next puzzle: always loads a new puzzle right away; no double load, no stale board or old highlights, the move list and timer reset. Before the puzzle is finished:
     - in Themes / My mistakes / Daily it simply skips;
     - in Rated it asks once "Skip? Counts as a loss" and then loads the next one.
     Never greyed out with no explanation.
   - Each press works on the first tap (no double-tap needed, no tap going through to the board), and the buttons never stay disabled after a puzzle ends.
   - Add Playwright tests for each button in Rated and Themes, including fast repeated taps.

PART A: DOWNLOAD SECTION (website only)
- On the website, More gets a "Download the app" section. Hide it completely in the desktop app (Tauri) and the Android app (Capacitor).
- One card each:
  - Windows (.exe);
  - macOS (.dmg);
  - Linux (AppImage and .deb);
  - Android (APK).
  Each card shows the version and file size, and has a big download button.
- Highlight the card for the visitor's own system (from the user agent), e.g. "Recommended for your computer".
- iPhone/iPad: no download. Show short "Add to Home Screen" steps for Safari instead.
- The links always point to the newest chess67-v* release:
  - either stable asset names with github.com/…/releases/latest/download/…;
  - or a small JSON written at build/deploy time (e.g. /downloads.json) with the URLs and sizes.
  - Don't call the GitHub API from the visitor's browser on every visit.
  Make sure "latest" can't point at a non-Chess-67 release in this repo.
- macOS build:
  - Add a macOS job to the release workflow (macos-latest, tauri-action, universal or arm64 + x64 .dmg).
  - It isn't signed or notarised, so under the Mac button add a short note: "First time: right-click the app → Open". Note in SESSION_HANDOFF that signing needs an Apple Developer account ($99/year).
- Show checksums (SHA-256) under a small "Details" toggle.
- Add a "Download the app" link in the website footer or About that leads here too.

PART B: QUICK SETUP ON FIRST START (desktop app and Android app)
- On the first start of the app, if no one is signed in, show a short quick setup before the app opens. Don't show it on the website, where guest mode stays as it is.
- Screens (one per step, with a progress dot row and big buttons):
  1. Welcome: logo, "Welcome to Chess 67", and two buttons: "Create account" and "I already have an account" (that one opens sign-in).
  2. Picture (optional): pick one of the built-in avatars or upload a picture. The upload stays on the device, like the 1.7.2 local picture; online accounts keep using built-in avatars, so there's nothing to moderate. Add a "Skip" button.
  3. Name: a unique username with the existing rules (3-20 characters, a-z 0-9 _, the blocked words). Check that it's free live while typing (check_username, debounced), with a clear ✓ or "Taken, try …" with 2-3 free suggestions.
  4. Email and password: email + password (at least 8 characters) + the unticked "I agree to the Terms and Privacy policy" checkbox + the minimum age 14 note.
  5. Done: "Check your email to confirm your account". They can use the app right away and confirm later. Show a small banner until the email is confirmed, with "Resend email".
- After the setup, open Home. Their guest progress on this device merges into the account like in 1.8.0.
- Offline on first start: show "You're offline. Set up your account later" and open the app. Show the setup again on the next start when online.
- Allow a small "Not now" on the Welcome screen that opens the app as a guest. Show the setup again on the next start, but at most 3 times, then only through More → Account.
- It must work on a 360x740 phone and a 1280x800 window, light and dark, with the keyboard not covering the fields on Android.

PART C: QA, RELEASE, INSTALL
- Tests: unit tests for the setup steps (username check, skip/offline logic) plus a Playwright run of the setup on a fresh profile. Screenshots of every setup screen at 360x740 and 1280x800, and of the website's download section at 375x812 and 1280x800, light and dark, in chess67-review/v182/shots/.
- Add the new strings to all 41 locales.
- Version 1.8.2, versionCode +1. Sign the APK, tag chess67-v1.8.2, release on GitHub with the exe, the dmg, the AppImage, the deb and the APK. Run `npm run deploy` and check that the download buttons on the live site fetch 1.8.2.
- Install on the user's PC: when the release is done, install the new Windows build silently over the old one (the NSIS installer with /S), and start it once to check that it opens and shows 1.8.2.
- Add a CHECKLIST entry and a SESSION_HANDOFF note.
- At the end, write a short summary: what's done, what was skipped and why, and what the user has to do.
