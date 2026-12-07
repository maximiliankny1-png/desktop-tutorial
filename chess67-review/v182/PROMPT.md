Chess 67 v1.8.2: email confirmation, a Linux build for 1.8.1, a download section on the website, and a quick setup on first start in the app. Work through it without stopping to ask the user. If a step needs permission or gets blocked, skip it, note why, and carry on with the rest. Work efficiently: few turns, short output.

PART A: QUICK FIXES (do these in a subagent with model "sonnet")
1. EMAIL
- Brevo SMTP is enabled and saved on the production Supabase project (ref nklszmlsmtlrlhtniybf), with the sender chess67support@gmail.com.
- Turn on email confirmation and apply the Chess 67 email templates (confirm signup, reset password, change email), with the redirect to https://chess-67.pages.dev/auth/callback.
- Test that the sign-up and "Forgot password" emails arrive. If you can't create test accounts on production, skip the test and say so.
2. CI
- Delete the old GitHub Actions artifacts (the storage is full), so the builds work again.
- Add the missing Linux build (AppImage + deb) to the chess67-v1.8.1 release.
3. BUTTON
- Give "Upload a picture" in Settings → Profile a proper button style, like the other secondary buttons.

PART B: DOWNLOAD SECTION (website only)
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

PART C: QUICK SETUP ON FIRST START (desktop app and Android app)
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

PART D: QA, RELEASE, INSTALL
- Tests: unit tests for the setup steps (username check, skip/offline logic) plus a Playwright run of the setup on a fresh profile. Screenshots of every setup screen at 360x740 and 1280x800, and of the website's download section at 375x812 and 1280x800, light and dark, in chess67-review/v182/shots/.
- Add the new strings to all 41 locales.
- Version 1.8.2, versionCode +1. Sign the APK, tag chess67-v1.8.2, release on GitHub with the exe, the dmg, the AppImage, the deb and the APK. Run `npm run deploy` and check that the download buttons on the live site fetch 1.8.2.
- Install on the user's PC: when the release is done, install the new Windows build silently over the old one (the NSIS installer with /S), and start it once to check that it opens and shows 1.8.2. If 1.8.2 fails to build, install 1.8.1 instead.
- Add a CHECKLIST entry and a SESSION_HANDOFF note.
- At the end, write a short summary: what's done, what was skipped and why, and what the user has to do.
