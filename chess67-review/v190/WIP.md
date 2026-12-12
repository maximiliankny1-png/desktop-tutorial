# v1.9.0 work in progress (12 Dec 2026, builder on the PC) - branch v190-wip, NOT released

Done and tested (npm test passes, 76 new unit checks; scripts/test-v190-backend.mjs: 38/38 on dev):
- Part 0: private Realtime channel game:<id> + RLS on realtime.messages (dev: 51 ms, third player refused); opponent clock from receiver time; CountUp fix for the Home rating card.
- Part A/G3/J: migration 20261212120000_v190_plus.sql (app_config plus_live/ads_live, subscriptions, is_plus/is_dev, dev-king avatar check, promo codes + redeem_promo, my_plus, plus_ids) - pushed to DEV only. Edge functions paddle-webhook, play-verify, plus-portal - deployed to DEV only. Client: lib/plus.ts, plusRules.ts, payments.ts (Paddle + PlayBilling Android plugin), pages/Plus.tsx, components/Plus.tsx (golden king, badge, limit card), limits in Puzzles/Review/Courses/Openings/Home stats. scripts/promo.mjs.
- Part B: 12 NC piece sets removed, migration to Classic, LICENSES.md, pieces/LICENSE.md, About credits.
- Part C: lib/lichess.ts + lichessRules.ts, pages/Lichess.tsx, Play > Lichess tab, fair-play lock, token in OS keychain (Tauri keyring cmds) / EncryptedSharedPreferences (SecureStorePlugin) / localStorage.
- Part G1/G2: one-page Game Review (BoardLayout `after`), Fix your mistakes (worst first, saved in My mistakes).
- Part H: COURSE_SKILL table (lib/courses.ts), skips; exams 10 questions (scripts/exams-v190 + add-v190-exams.mjs, Stockfish-checked); exams stay English like all course content (not translated: course content is English-only by design).
- Part I: components/Ads.tsx (own posters, ADS_LIVE plug-in point, Plus pop-up once per launch).
- Legal: terms Plus section, privacy Paddle/Google/Lichess; npm run legal done. 122 new strings in all 40 locales (scripts/i18n/v190).

LEFT TO DO: browser/screenshot checks (shots in chess67-review/v190/shots: paywall with VITE_PLUS_TEST=1 build + localStorage c67-test-plus-live=1, Play > Lichess, icons, avatars), npm run test:web, push migration + functions to PROD, give the developer account is_dev + Plus forever (SQL, by email, not committed), version 1.9.0 / versionCode 23, sign APK, tag, deploy, install, CHECKLIST entry, real Lichess game (needs a test account).
Blocked: setting PADDLE_WEBHOOK_SECRET on dev (auto-mode refused), so the correctly-signed webhook e2e test is skipped.

User to-do for turning Plus on: register the business; create + verify a Paddle account (then set VITE_PADDLE_CLIENT_TOKEN / VITE_PADDLE_ENV / VITE_PADDLE_PRICE_MONTHLY / _YEARLY in .env.production, notification destination = <prod>/functions/v1/paddle-webhook, secrets PADDLE_WEBHOOK_SECRET, PADDLE_API_KEY, PADDLE_ENV); Play Console merchant profile + subscriptions plus_monthly / plus_yearly, service account JSON as secret GOOGLE_PLAY_SERVICE_ACCOUNT, RTDN Pub/Sub push to play-verify?key=<PLAY_RTDN_KEY>; then `update public.app_config set value='true' where key='plus_live'`. Ads: business registration + EU consent banner + AdSense/AdMob ids, then ads_live.
