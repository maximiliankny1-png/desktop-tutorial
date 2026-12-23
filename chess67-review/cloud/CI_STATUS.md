# Chess 67: releases from GitHub Actions

**Releasing is fully in CI. Merging a version bump into `main` releases it.** Nothing needs the user's PC.

## How
`chess67-build` runs on every push to `main` that touches `chess67/`. If `package.json` has a higher version than the newest `chess67-vX.Y.Z` tag:
tests + build -> draft release -> Windows, Linux, Android (signed) -> Supabase (only new migrations / changed functions) -> publish (creates the tag) -> website.
macOS (Intel runner, about 30 min; the Apple-chip runners never picked the job up) builds on the side and redeploys the website when done, so a slow Mac runner doesn't hold up the rest.
If anything fails before "publish", nothing public changes (database/functions may already be updated).

The version must match in `package.json`, `tauri.conf.json` and Android `versionName`, and `versionCode` must go up, or the run stops at once.
Release notes: `chess67-review/vNNNN/RELEASE_NOTES.md` (NNNN = version without dots, so 1.10.4 = `v1104`).
Migrations must keep older app versions working (users don't update at the same moment).

## When something goes wrong
- **A job failed:** Actions > the run > "Re-run failed jobs".
- **No Mac runner** (the run shows red, everything else is released): "Re-run failed jobs" later.
- **Bad release:** Actions > `chess67-rollback` > Run workflow > type `rollback`. It marks the newest release "pre-release" and puts the previous website back.
  People who already updated stay on it (no downgrades): release a fixed, higher version. Database changes are not undone.
- **Dry run:** Actions > `chess67-build` > Run workflow with `dry_run` ticked. Builds and signs everything, publishes nothing.

## Secrets (names only)
`ANDROID_KEYSTORE_B64`, `ANDROID_KEY_ALIAS`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`,
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`

## Tested (16 Dec)
Dry runs on GitHub (nothing published, live site untouched):
- unit tests + production build;
- Windows, Linux, Android and macOS builds, uploaded to a throw-away draft release (deleted after);
- APK certificate `8878ca3b...d50d` = the one on the PC, so it installs over the current app;
- Supabase `db push --dry-run` connects ("up to date"), functions list works;
- website build + downloads.json in CI, Cloudflare token can read the Pages project;
- merging to `main` without a version bump releases nothing;
- rollback in preview mode picks the right two releases.

Not tested until the first real release: publishing the release (tag), the real website deploy, pushing a migration,
deploying functions, the second website deploy after macOS, and an actual rollback.

## Still needs the PC
- Installing on the PC / a phone and looking at it: nothing in CI tries the app on a real device.
