Sync first: powershell -ExecutionPolicy Bypass -File "C:\Chess 67\sync.ps1", then read CLAUDE.md.

Chess 67 v1.6.0: a new interface, "Today's three". It replaces the five v1.5 themes (Oxford Blue, Reading Room, Chapel, Exam Schools, Club Room) and the earlier "club-journal" design. Apps and website (one dist/).

The approved mockups are in chess67-review/design-v16/:
- dhome.png, dhome_dark.png, drev.png and phones.png;
- ui.html, which you can open in a browser with ?m=dhome | drev | phome | prev and &t=dark.

Match them closely. Use /emil-design-eng for press states, motion and spacing. The look is decided, so don't redesign it.

0. NEVER TOUCH THE CHESSBOARD
   - The board stays exactly as now: colours and the board picker, pieces and the piece-set picker, coordinates, highlights, the engine arrow, user arrows #ffaa00, right-click squares #eb6150, red premoves, and the move animation.
   - No art, frame or animation on or over the board.

1. TOKENS: one design, light + dark. Settings > Appearance: Light / Dark / Match device (default). Remove the five themes and their CSS.

   | token | light | dark |
   |---|---|---|
   | bg | #ffffff | #141418 |
   | surface-1 (cards) | #f4f4f6 | #1d1d23 |
   | surface-2 | #ebebef | #26262e |
   | line | #e4e4ea | #2d2d36 |
   | ink | #18181c | #f3f3f5 |
   | ink-2 | #55555f | #c2c2ca |
   | muted (small text) | #6e6e78 (4.5:1) | #8d8d98 |
   | highlight (the one accent) | #ffd23f, text on it always #18181c | same |
   | good / bad | #2f9e63 / #d9483b | same |

   - Primary buttons are ink with bg-coloured text. "Next" and "Continue" on board pages are yellow (highlight) with ink text. Secondary buttons are surface-1.
   - Radii: cards 20, buttons 12, chips 999, dock 20, dock/tab items 14.
   - The only shadow is on the desktop dock: 0 1px 0 rgba(24,24,28,.06), 0 8px 24px -12px rgba(24,24,28,.18).
   - No gradients, glows or textures.
   - theme-color meta = bg of the current mode.

2. FONT: Figtree (OFL), bundled locally as woff2 400/600/700/800 (no CDN).
   - Figtree only covers Latin. Keep the Source Sans 3 cyrillic / greek / vietnamese woff2 files already in public/fonts as the fallback for those scripts: font-family "Figtree, 'Source Sans 3', system-ui", with unicode-range on each @font-face.
   - Other scripts (ar, he, fa, hi, bn, th, zh, ja, ko) use the system font as now.
   - Remove the Source Sans 3 latin / latin-ext files.
   - h1: 42/800, -1px letter-spacing (phone 34).
   - Card titles: 30/800 (phone 26).
   - Section titles: 20/800.
   - Body: 15/400. Labels: 13/600.
   - tabular-nums on every number.
   - Sentence case, no all-caps, no italics.

3. THE MARKER: the signature touch. Key words in big headings get a yellow highlighter swipe behind them ("today's three", "Game review"...). Text on it is always #18181c, in dark mode too.
   - CSS as in ui.html `.mark::before`: inset left -.12em right -.18em top .42em bottom .02em; radius .18em .5em .22em .6em; rotate(-1.4deg) skewX(-8deg).
   - At most one marker per screen.

4. NAVIGATION = CHESS PIECES
   - Home = king, Learn = pawn, Puzzles = knight, Play = queen, Review = bishop, More = rook.
   - Icons are the cburnett white pieces (public/pieces/cburnett/w*.svg), always this set whatever piece set the user picks; inverted in dark mode.
   - Desktop: a floating dock centred at the bottom (ui.html .dock: 76x58 items, 30 px icons, label under). The active item is a yellow pill. On board pages the dock is scaled down (0.82) so the board keeps its full size; hide it in focus mode.
   - Phone: a tab bar with the same 6 pieces (26 px icons), reaching the very bottom edge (padding-bottom env(safe-area-inset-bottom), background to the edge).
   - Remove the sidebar.
   - Learn = Courses + Openings trainer (two tabs at the top).
   - Review = Game review + Analysis + My games + Import.
   - More = Achievements, Board editor, Coordinates, Settings, About.
   - Top bar: knight logo + "Chess 67" on the left; streak chip (flame), XP chip and the user avatar (yellow circle with initial) on the right.

5. HOME = "TODAY'S THREE" (dhome.png, phones.png)
   - Greeting h1, "Evening! Here's [today's three.]" by time of day, with the marker. Sub line: "A lesson, a puzzle and a game. About 25 minutes."
   - Three cards, each with a numbered step circle that turns into a green check when done today:
     1. Next lesson: big card; course + "Lesson 3 of 5"; title; one-line summary; ink "Continue" button; lesson progress pills (done = ink, current = yellow); spot art bottom-right.
     2. Daily puzzle with a mini board of today's puzzle (solved: "Mate in 2, solved", rating change in green).
     3. Play Sev: his face + a speech bubble with a short friendly line from his personality (rotate a few: rematch, opening he's practising, "go easy on me"...). Tapping it opens Play.
   - Week streak: 7 squares in the board's colours (Mon-Sun); an active day gets a yellow coin with an ink ring; the text says "6 days in a row" + what keeps it going.
   - Desktop only: a row of the user's 3 current courses, each with the level's piece (Beginner pawn, Intermediate knight, Skilled rook, Master king), title, level + progress and a thin ink progress bar.
   - Right column (desktop) / list (phone):
     - "Your rating" with a sparkline (ink line, yellow end dot);
     - "Recently earned" (3 medals + the newest name);
     - "Up next": openings due, last game → Review, chess.com link/import.
   - Keep everything Home has today (weekly XP, Elo, chess.com, achievements, stats); put anything not in the mockup in "Up next" or below it.

6. GAME REVIEW (drev.png, phones.png)
   - Desktop: player bars with faces + accuracy chip; eval bar + board on the left. On the right:
     - Coach Ellis (72 px face) with an ink-bordered speech bubble: class badge + "Brilliant · 16. Qb8+", the explanation, a small reason line;
     - 4 stat tiles: your accuracy, game rating, brilliants, blunders;
     - the eval graph;
     - the move list as chips (current = yellow);
     - « ‹ Back [Next move ›] ».
   - Phone, in this order: board → move bar directly under it (‹, previous / current / next move, yellow ›) → Ellis bubble. No scrolling needed to step through moves.

7. EVERY OTHER PAGE
   - Play, Puzzles, Learn (courses, lesson flow), Openings, Analysis, My games, Import, Achievements, Settings, Editor, Coordinates and About get the same tokens, font, cards, chips, buttons and nav.
   - One marker heading per page.
   - Sev's face on Play, the coach only in Review.
   - Course level headers use their piece; empty states use the existing spot art (src/components/art/) recoloured to ink + yellow.

8. MOTION (ease-out cubic-bezier(.23,1,.32,1); UI ≤ 250 ms; never from scale(0); nothing on keyboard actions; no looping idle animation)
   - Buttons, chips, dock and tab items: scale .97 on press, 120 ms.
   - Switching page: the newly active dock/tab piece does one small hop (translateY -4px and back, 220 ms).
   - Home's three cards: fade-up 8px, 40 ms apart, 250 ms. Only on the first open of the day.
   - A step completing: the number flips into the green check (180 ms) + a short burst of 6-8 tiny piece shapes (≈700 ms, once).
   - Streak kept: today's coin drops into its square with a small overshoot (300 ms, once a day).
   - XP / rating / accuracy numbers count up (400 ms).
   - Ellis's and Sev's bubbles crossfade text (150 ms); face moods crossfade as now.
   - Achievement toast slides up 12px + the medal pops 0.9→1 (220 ms).
   - Game over: the result card slides up (250 ms).
   - prefers-reduced-motion: opacity fades only.

9. KEEP everything else from v1.5.x:
   - focus mode, the premove queue, 41 languages (re-check de/fi/ar layouts with the new nav), faces, Stockfish 19 and the phone engine choice, classifications, sounds, music, export/import;
   - release files stay out of git.
   - Translate every new UI string, including Sev's lines on Home.

10. QA (lean, to save usage)
    - Run npm test, npm run test:review and npm run test:web once at the end.
    - Update test:web for the new nav: all pages, light + dark, desktop / Pixel 7 / iPhone 14, overlap check; tab bar bottom = viewport bottom; review move bar visible without scrolling.
    - Contrast ≥ 4.5:1 for all text in both modes.
    - Screenshots: Home, Play, Learn, Puzzles, Review in light + dark on desktop and phone. Compare them with the mockups and fix differences.

11. RELEASE
    - 1.6.0 everywhere (versionCode 12) and sign the APK with the usual key (8878ca3b).
    - Attach the APK + Windows installer to the GitHub release (not committed).
    - Tag chess67-v1.6.0, push, npm run deploy, check the live site.
    - Replace the Design section of CLAUDE.md with this design, add a short CHECKLIST.md entry and a short SESSION_HANDOFF.md note, and push to main.
    - Keep the final reply short and list what you couldn't test.
