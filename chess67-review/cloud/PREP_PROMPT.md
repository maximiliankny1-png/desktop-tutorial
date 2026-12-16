**Model: run this on Sonnet.**

Chess 67: get releases running from GitHub, so cloud sessions can ship versions while the user travels (18-30 Dec). No version bump. Run git pull first. Work without asking, few turns, short output. Do this BEFORE 18 Dec.

Why: from 18 Dec, cloud Claude sessions build the next versions. They can't reach this PC: no signing keys, no wrangler/supabase login, no emulator. So everything that today runs on this PC at release time must run in GitHub Actions instead, triggered when the user merges a pull request from their phone.

TODAY ON THIS PC THESE NEED THE PC; MOVE EACH TO GITHUB ACTIONS
1. Android APK: build + sign in CI. Store the keystore as a base64 secret (`ANDROID_KEYSTORE_B64`, plus the alias and passwords) with `gh secret set` from the files in `C:\Chess 67\signing\`. Never commit the keystore. The APK must be signed with the same key as today, or it won't install over the old app; check the certificate fingerprint matches.
2. Website deploy: turn the `website` job on (`if:` instead of `if: false`). It needs `CLOUDFLARE_API_TOKEN`; the user makes that token (see below). It must run after all release assets are uploaded, so downloads.json / latest.json never point at missing files, and use `--allow-missing` only for macOS.
3. Supabase migrations: a job that runs `supabase db push` on the prod project when `supabase/migrations/` changed, with `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` secrets. It runs before the website deploy, and edge functions get deployed the same way if changed.
4. Release on merge: a workflow on push to `main` that, when `chess67/package.json` version is higher than the latest `chess67-v*` tag, creates the tag + release and runs all of the above (desktop builds incl. updater files, Android, macOS if a runner is free, migrations, website). Release notes come from `chess67-review/vNNNN/RELEASE_NOTES.md` if it exists.
5. Safety: the release workflow runs the unit tests and the production build first and stops if they fail. Add a manual "rollback" `workflow_dispatch` that re-deploys the previous release's website and marks the bad release as pre-release, so the update popup stops offering it.

THE USER DOES (the coordinator already gave them the steps; check `gh secret list` first, and only walk them through what is still missing):
- Cloudflare: My Profile -> API Tokens -> Create Token -> "Edit Cloudflare Workers" template, limited to the account, Pages: Edit. Then they paste it into `gh secret set CLOUDFLARE_API_TOKEN` (Read-Host, like the Paddle keys; never into the chat).
- Supabase: Account -> Access Tokens -> Generate. Same way into `SUPABASE_ACCESS_TOKEN`. The DB password into `SUPABASE_DB_PASSWORD`.

TEST IT FOR REAL
- Do a dry run: a test branch with a tiny change and version 1.10.2-test or similar on a fork-safe path (or use workflow_dispatch with a "dry_run" input that builds and signs everything but doesn't publish). Then confirm the signed APK's fingerprint matches the old one, the website build works in CI, and `supabase db push --dry-run` connects.
- Write `chess67-review/cloud/CI_STATUS.md`: what now runs in CI, which secrets exist (names only), what was tested, and anything still needing the PC. Commit and push.
