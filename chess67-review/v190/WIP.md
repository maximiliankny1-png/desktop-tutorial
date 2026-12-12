# v1.9.0 status (12 Dec 2026, builder on the PC) - branch v190-wip

Built and tested, waiting only for the production steps:
- `npm test` passes (76 v1.9.0 checks); `npm run test:web` 296/296 (desktop openings check fixed: the test now scrolls the board clear of the dock); `scripts/test-v190-backend.mjs` 38/38 on dev; `scripts/shots-v190.mjs` all passed, shots in `shots/`.
- Version 1.9.0, APK versionCode 23 signed (cert 8878ca3b) in `C:\Chess 67\release\Chess67.apk`.

Still to do, in this order (each needs production access):
1. `supabase db push --remote=nklszmlsmtlrlhtniybf --yes` (migration 20261212120000_v190_plus.sql).
2. `supabase functions deploy paddle-webhook play-verify plus-portal --use-api --project-ref nklszmlsmtlrlhtniybf --yes`.
3. Developer account on prod: `update public.profiles set is_dev = true where id = (select id from auth.users where email = '<your email>')` and a `subscriptions` row (source 'dev', plan 'forever', status 'active', external_id 'dev').
4. Merge v190-wip into main, tag `chess67-v1.9.0`, `npm run deploy`, upload the APK, install the exe from CI (NSIS /S), CHECKLIST entry.
The website must not be deployed before step 1: the 1.9.0 client uses the private live-game channel, which needs the migration's Realtime policies.
