Chess 67 v1.10.1: exam translations. Run git pull first. Work without asking, few turns, short output. Big job: 1,210 questions (121 exams x 10) x 40 languages. Use Haiku for the translation batches (Sonnet only to check a sample per language), translate in batches per language and commit after each language so the work survives a usage limit; if the limit gets close, stop after a finished language and say which ones are done.


- Translate every exam question in Learn (10 per course since v1.9.0: question, answer choices, explanation) into the app's 40 other languages. Keep chess notation (SAN like Nf3, O-O), piece letters in diagrams, names and numbers unchanged.
- Store them per language (e.g. `public/locales/exams/<code>.json`, keyed by course/lesson/question id) and load them lazily with the chosen language; English stays the fallback for anything missing. Key points, lesson titles and videos stay English for now.
- Check: every language has every question, the right answer index never changes, placeholders/markup intact; add the check to `npm test`.


QA, RELEASE
- Tests green; switch the app to 3 languages and open an exam in each.
- Bump to 1.10.1 (Android versionCode +1), release all five downloads, deploy, install on the user's PC, short summary.
