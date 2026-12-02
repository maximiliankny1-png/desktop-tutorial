Sync first: powershell -ExecutionPolicy Bypass -File "C:\Chess 67\sync.ps1", then read CLAUDE.md.

Chess 67 v1.5.0: replace the v1.4 look ("club tournament kit": Archivo, DSEG7 segment digits, vinyl green, clock keys) with five selectable themes, plus interface languages, faces for Sev and a review coach, the strongest engine for analysis, and chess.com-accurate move classes. Apps and website (one dist/).

The approved mockups are in chess67-review/design-v15/: f2_blue, g2_reading, h2_chapel, i2_exam and j2_club. Each has a .png (desktop review, phone home, phone review) and a .html you can open in a browser. Match them closely. Use /emil-design-eng for the details (press states, motion, spacing). The look is decided, so don't redesign it.

1. FONT (all themes): Source Sans 3 only (OFL). Bundle it locally (woff2, weights 400/600/700) so it works offline and in the PWA. No Google Fonts CDN.
   - 400 for text, 600 for headings and big numbers. Use tabular-nums wherever numbers change (ratings, accuracy, clocks, move list).
   - No italics, no ALL-CAPS or letter-spaced labels, sentence case everywhere.
   - Remove Archivo, DSEG7 and the serif/display fonts from the bundle and the CSS.

2. THEMES: Settings > Appearance > Theme, a picker with a small preview of each.
   - Default is Oxford Blue. Saved in c67:settings; existing users get Oxford Blue once.
   - The old light/dark switch goes. Chapel is the dark theme. "Match device" (on by default) uses Oxford Blue in light mode and Chapel in dark mode until the user picks a theme themselves.
   - THE THEMES ARE ONLY FOR EVERYTHING AROUND THE CHESSBOARD. THE BOARD ITSELF DOES NOT CHANGE. The mockups show the board in theme colours and with frames; ignore that part.
     - The board stays exactly as it is now in every theme:
       - its colours, the board picker in Settings and the selected piece set;
       - coordinates, last-move and check highlights, and legal-move dots;
       - the classification icons on the board and the engine/"better move" arrow;
       - user arrows chess.com yellow #ffaa00 at 80%, right-click squares red #eb6150 at 80%, and premove squares red.
     - No theme adds a frame, border, arch, rose mark or tint on or around the board.
   - Each theme is a set of CSS tokens for the UI around the board plus at most one small signature touch, all on ONE shared layout:
     - Desktop: left sidebar nav; board in the middle; review/side panel on the right.
     - Phone: bottom tabs, board full width, and in Game Review the move bar (‹ prev, current move, next ›) directly under the board, then the coach note, then the stats.

   | Theme | bg | surface | text | muted | line | accent (text on it) | signature (never on the board) |
   |---|---|---|---|---|---|---|---|
   | Oxford Blue | #fcfcfd | #ffffff | #14171c | #6b7280 | #dfe3ea | #002147 (#fff) | active nav item underlined in the accent |
   | Reading Room | #f4f6f3 | #ffffff | #1d211f | #6e766f | #d5ddd6 | #2f5d46 (#fff) | coach notes as margin notes with a left rule (desktop: notes column left of the board) |
   | Chapel (dark) | #1a2130 | #222b3c | #e8e6df | #8e98aa | #2f3a4f | #e3b456 (#1a2130) | active nav item and the next-lesson card have a gently arched top; small rose mark next to the app name |
   | Exam Schools | #fdfdfb | #fdfdfb | #191b20 | #6f737c | #dfe6ef | #1f3354 (#fff) | square corners, 1.5px ink borders on cards and buttons, a thin grey margin line beside the nav, coach note titled "Examiner's note" |
   | Club Room | #fafaf8 | #ffffff | #1c1f1d | #6f746f | #e3e5e1 | #1f3d2e (#fff) | dark green sidebar / tab bar |

   - No gradients, glows or textures on any UI surface.

3. KEEP everything from v1.4.x:
   - Focus mode, the premove queue and the phone fixes (incl. v1.4.1 top spacing).
   - All piece sets and sound sets, and the Home-only music.
   - Pieces: keep each user's chosen set. New installs default to Staunty.

4. INTERFACE LANGUAGES (interface only)
   - Translate only the UI: nav, buttons, labels, settings, toasts, dialogs, empty states, achievement names and descriptions, and the review's fixed labels (Brilliant, Blunder, Accuracy...).
   - Do NOT translate courses, lesson titles and text, key points, exams, YouTube videos, opening names, puzzle themes or chess notation (SAN stays K Q R B N). Coach speech (section 6) stays English for now.
   - Use react-i18next or a small own t() helper. Move every UI string into src/locales/en.json; no hard-coded UI text left, enforced by a test that fails on new hard-coded strings in src/pages and src/components.
   - No AI at runtime. Translate at build time into at least these 40: es, fr, de, it, pt-BR, pt-PT, nl, pl, cs, sk, hu, ro, bg, ru, uk, sr, hr, sl, el, tr, ar, he, fa, hi, bn, ur, id, ms, vi, th, zh-Hans, zh-Hant, ja, ko, sv, nb, da, fi, et, lt.
     - Write natural, casual chess wording (the words chess players in that language actually use), keep {placeholders}, and handle plurals with ICU/i18next plural rules.
     - Add scripts/i18n-check that fails on missing keys or placeholders in any locale.
   - Settings > Language: "Match device" (default, from navigator.languages, fallback English) plus the list, each language in its own name (Deutsch, Български...).
   - Load the chosen locale lazily (not all 40 on first visit); the service worker caches it.
   - RTL (ar, he, fa, ur): dir="rtl" on the shell with logical CSS (margin-inline etc.). The chessboard, move list and notation stay LTR.
   - Check the layout with the longest language (de and fi) and with ar on desktop and phone: no clipped buttons, no text under the tab bar.

5. SEV GETS A FACE
   - Give Sev a cartoon person portrait instead of the knight avatar.
   - Use Open Peeps by Pablo Stanley (CC0, openpeeps.com), bundled as local SVGs, or draw an original flat-vector person in the same spirit. No stock photos or anything with an unclear licence. Credit it in Settings > About anyway.
   - Make 4 expressions of the same person, shown in the player bar during a game and in Sev's chat:
     - calm: default;
     - thinking: while Sev is choosing a move;
     - smug: when Sev is clearly better or you just blundered;
     - worried: when Sev is clearly worse.
     - Switch with a 150 ms crossfade, no bouncing.
   - The portrait sits on the player bar, never on the board. Keep "you.svg" for the user (or offer a few Open Peeps for the user to pick in Settings > Profile).

6. THE COACH (Game Review only)
   - One fixed character, a different Open Peeps / flat-vector person from Sev, e.g. an older club coach with glasses and a cardigan, named "Coach Ellis". He only appears in Game Review (and the review summary), nowhere else.
   - He talks in a speech bubble for every move you step to. Use the existing explain.ts / reviewSummary.ts output, rewritten as spoken coaching in short sentences:
     - what the move does;
     - why it is good or bad, with the concrete reason (hanging piece, fork, pin, mate threat, weak king, lost tempo...);
     - what was better and why.
   - Expressions: pleased (Brilliant/Great/Best), neutral (Excellent/Good/Book), concerned (Inaccuracy/Mistake/Miss), facepalm (Blunder).
   - Improve the generic notes for quiet positional moves (the old "lets your opponent improve" text). Name the actual idea: which piece gets worse or better, which square or file, which pawn becomes weak.
   - Placement:
     - Desktop: in the right panel above the move list.
     - Phone: below the move bar, so the move bar stays directly under the board. The bubble replaces the current coach-note card.
     - Never over the board.

7. STRONGEST ENGINE FOR ANALYSIS (Sev stays Maia)
   - Check github.com/official-stockfish/Stockfish/releases for the newest stable release (18 or newer) and use it with its FULL NNUE network, not the current "lite" build (public/engine/stockfish-18-lite-single.*).
     - Windows/Linux apps: the native Stockfish binary as a Tauri sidecar (pick the fastest build the CPU supports: avx2 / bmi2 / sse41-popcnt fallback).
     - Android: a native arm64 build if you can call it from Capacitor, otherwise the full-NNUE single-threaded WASM.
     - Website: the full-NNUE single-threaded WASM, lazy-loaded the first time a review or analysis starts and cached by the service worker. Still no COOP/COEP (YouTube).
   - Keep reviews reproducible: fixed node budget per position, ucinewgame before each one, single thread for reviews. Live analysis may use more threads on native.
   - Raise the node budgets where native is faster, so a Normal review still finishes in about the same time.
   - GPL: show Stockfish's licence and a source link in About.
   - npm run test:review must still pass (3 identical Opera Game reviews, 15...Nxd7 -> better Qxd7, 16.Qb8+ Brilliant, Legal's mate). Update its expected numbers if the stronger net changes them, and say how they changed.

8. CLASSIFICATIONS MUST MEAN WHAT CHESS.COM'S MEAN (we're the free substitute)
   - Read chess.com's help article on how moves are classified ("How are moves classified? What is a blunder or brilliant?", support.chess.com) and align src/lib/review.ts with it. Use our own icons and colours as now.
   - Their model is expected points lost (0-1, i.e. win% / 100). As I understand it:
     - Best = the engine's top move;
     - Excellent ≤ 0.02;
     - Good ≤ 0.05;
     - Inaccuracy ≤ 0.10;
     - Mistake ≤ 0.20;
     - Blunder > 0.20.
   - Ours today, in win-% loss: Best < 0.6, Excellent < 2.5, Good < 6, Inaccuracy < 12, Mistake < 22, Blunder ≥ 22. So Good, Inaccuracy and Mistake are a bit too lenient. Confirm the thresholds against the article and change them.
   - Check the special ones against their definitions:
     - Brilliant: a good piece sacrifice, best or nearly best, not when already completely winning, and the position isn't bad after.
     - Great: the only good move, or a critical move that changes the result.
     - Miss: failing to punish the opponent's mistake.
     - Book: opening theory.
     - Also add any class from the article that we lack.
   - Add a test file with 10+ positions, one or more per class, each with the class chess.com would give and why (cite the rule). It must pass.

9. QA: run npm test, npm run test:review and npm run test:web.
   - Add a test:web pass that switches through all five themes on desktop, Pixel 7 and iPhone 14.
   - Also check: German, Finnish and Arabic UI on phone + desktop; Sev's expressions changing during a game; Coach Ellis's bubble on desktop and phone review; full-NNUE engine loading on the website and offline after the first review.
   - Screenshot every page in every theme on desktop and phone with the overlap check (nothing under the status bar or tab bar).
   - Contrast: body text ≥ 4.5:1 and the accent button text ≥ 4.5:1 in every theme. Fix any token that fails and say which.
   - In Game Review on Pixel 7 and iPhone 14, the move bar must be visible without scrolling.

10. RELEASE:
   - Bump to 1.5.0 everywhere (versionCode 10) and sign the APK with the usual key (8878ca3b). Put the Windows installer in release/.
   - Tag chess67-v1.5.0, push, run npm run deploy, and check the live site.
   - Update the Design section of CLAUDE.md (replace the v1.4 notes with the theme table and font rules), add a v1.5.0 entry to chess67-review/CHECKLIST.md, update SESSION_HANDOFF.md, and push to main.
   - Tell me what you couldn't test.
