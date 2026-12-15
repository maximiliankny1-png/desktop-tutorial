Chess 67 exam translations (now v1.10.3: 1.10.1 shipped the language confirmation, 1.10.2 the one-click updates). Run git pull first. **Resume, don't restart:** German is already done on branch `v1101-wip` (pipeline `scripts/exams-i18n.mjs` + `scripts/exams-i18n/`, `public/locales/exams/de.json`, loader in `src/lib/courses.ts`, all 121 lessons / 1,210 questions, structure checked). Merge `v1101-wip` into main first, then do the other 39 languages with the same pipeline. Small German fix: "Interferenz" should be "Verstellung" (the usual German chess term); check the glossary for other terms like it. Work without asking, few turns, short output. Big job: 1,210 questions (121 exams x 10) x 40 languages. Use Haiku for the translation batches (Sonnet only to check a sample per language), translate in batches per language and commit after each language so the work survives a usage limit; if the limit gets close, stop after a finished language and say which ones are done.


- Translate every exam question in Learn (10 per course since v1.9.0: question, answer choices, explanation) into the app's 40 other languages. Keep chess notation (SAN like Nf3, O-O), piece letters in diagrams, names and numbers unchanged.
- Store them per language (e.g. `public/locales/exams/<code>.json`, keyed by course/lesson/question id) and load them lazily with the chosen language; English stays the fallback for anything missing. Key points, lesson titles and videos stay English for now.
- Check: every language has every question, the right answer index never changes, placeholders/markup intact; add the check to `npm test`.


QUALITY GUARDS (Haiku does the bulk, so check it)
- Glossary first: for each language, build a short chess glossary (pieces, check, checkmate, stalemate, castling, en passant, pin, fork, skewer, file, rank, diagonal, opening/middlegame/endgame) from the app's existing UI translations in `public/locales/<code>.json` where they exist, and give it to every Haiku batch so terms stay consistent with the rest of the app.
- Small batches (about 1 course per call) with the JSON structure fixed; reject and redo any batch whose ids, answer count or answer order changed.
- Sonnet checks 15 random questions per language against the English (meaning, chess terms, correct answer still correct) and fixes or redoes the language if more than 1 is wrong. Report the per-language result.
- Languages where Haiku is weaker (e.g. bn, ur, fa, sw, and any the checks flag): translate those with Sonnet directly.

QA, RELEASE
- Tests green; switch the app to 3 languages and open an exam in each.
- Bump to 1.10.3 (Android versionCode +1), release all five downloads, deploy, install on the user's PC, short summary.

MACOS CATCH-UP (from v1.10.2)
- v1.10.2 shipped without macOS (no GitHub Mac runner). In this release, make sure the `macos` job runs and uploads `.dmg`, `.app.tar.gz` and `.app.tar.gz.sig`, then deploy without `--allow-missing` and check latest.json has `darwin-aarch64` and `darwin-x86_64`. If the Mac runner is still unavailable, release the rest and say so; don't block the release on it.
