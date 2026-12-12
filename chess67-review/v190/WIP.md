# v1.9.0 status (2026-12-12)

Released: `chess67-v1.9.0` (all five files), website live with downloads.json = 1.9.0, prod migration + the three
edge functions deployed, developer account on prod has is_dev + Plus forever. Details: CHECKLIST.md.

Open:
- Exam questions in all 41 languages: the app now loads `public/exams/<lang>.json` (built by
  `node scripts/i18n/exams/build.mjs` from `scripts/i18n/exams/<lang>.json`, same order as `source.json`, 4,964 strings).
  Translations not written yet; until then exams show in English.
- Signed Paddle webhook end to end: needs `PADDLE_WEBHOOK_SECRET` on dev (setting it was blocked).
- A real Lichess game (no test account).
