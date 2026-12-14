Chess 67 v1.10.2: one-click updates. Run git pull first. Work without asking, few turns, short output.

Goal (user, 15 Dec): when the app is older than the website, the app itself says "Update available" with an **Update** button, and that button updates the app. Every user gets it, on every platform, synced to the website's version. Nobody should have to go to the website and download by hand again.

ONE SOURCE OF TRUTH
- The website's `/downloads.json` (already written at every deploy from the newest GitHub release) decides what "newest" is. Add two fields: `min_version` (default: none) and `notes` (2-3 short "What's new" lines from the release notes, English is fine).
- Only offer an update for a platform when that platform's file is really in the release (e.g. no popup on Mac until the .dmg/.app.tar.gz is uploaded). Make sure deploy writes downloads.json only after all assets are up.

THE POPUP (all apps)
- Replace the Android banner (`UpdateBanner.tsx`, `lib/update.ts`) with one shared modal: "Update available · Chess 67 {version}", the notes, buttons **Update** and **Later**. Translated with the usual t() keys.
- Check on app start and when the app comes back to the front (at most once an hour). "Later" hides it until the next start; it comes back next start (drop the per-version snooze).
- Never show it during a game (online, Sev, Lichess); show it when the game ends.
- If the app is below `min_version`, there is no Later: the popup stays until they update (for server changes old apps can't handle).
- While updating: progress bar, then the app restarts on the new version. On failure: "Update failed" plus a "Download from the website" fallback link.

DESKTOP (Windows, macOS, Linux AppImage): Tauri updater
- Add `tauri-plugin-updater` (+ `tauri-plugin-process` for the restart), with an updater key pair from `npx tauri signer generate`. Keep the private key in `C:\Chess 67\signing\` (never commit it) and set it as the GitHub Actions secrets `TAURI_SIGNING_PRIVATE_KEY` / `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` with `gh secret set`. Public key goes in `tauri.conf.json`.
- Build the updater artifacts in CI (`createUpdaterArtifacts`), upload them plus a `latest.json` to the release, and point the updater endpoint at the website (e.g. `https://chess-67.pages.dev/latest.json`, written at deploy) so it stays in sync with downloads.json.
- .deb installs can't self-update: there, Update opens the download page instead.

ANDROID (APK, no Play Store)
- Update downloads the new APK inside the app (progress bar) and opens Android's installer (FileProvider is already there; add `REQUEST_INSTALL_PACKAGES`). The first time, Android asks to "allow installs from this source": show one short line explaining that before sending them to that setting, then continue the install when they come back.
- Same signing key as before, so it installs over the old app and keeps the data. Delete the downloaded APK after.

WEBSITE
- The site is always new on reload, but an open tab or the installed web app can be old: if downloads.json is newer than the loaded build, show the same popup with **Reload** instead of Update (clear the service worker cache first).

SMALL FIX
- Home shows "Play Sev · 1200" but the rating card shows "1,000" for a new player (`Home.tsx` ~line 273 vs ~421). Use the player's real starting rating from the skill question in both places.

TEST, then release
- Test the real flow, not just the code: install 1.10.1 on Windows, release 1.10.2, start the old app, press Update, and check it restarts on 1.10.2 with settings and login kept. Same on the Android emulator/APK. Note: users still on 1.10.1 or older have no updater yet; Android ones still get the old banner, desktop ones need one last manual download.
- Bump to 1.10.2 (Android versionCode +1), release all downloads (+ updater files), deploy, install on the user's PC, short summary that names anything you couldn't test (e.g. Mac).
