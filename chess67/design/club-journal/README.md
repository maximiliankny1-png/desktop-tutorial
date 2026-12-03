# Chess 67 · Club Journal

Seven responsive screen mockups for the website, Windows app and Android app. Open `home.html` or any screen directly. Use the moon/sun button to switch themes, or add `?theme=dark` / `?theme=light` to a URL. At widths up to 700 px, the screens use the phone layout and edge-to-edge bottom navigation.

Open `gallery.html` to browse all 28 PNG previews with device-size and theme selectors. `SPEC.md` contains the design reasoning, full color/type/layout tokens, navigation map and animation list. `RESEARCH.md` records the chess-product, learning-science and design-prompt research. `CLAUDE_IMPLEMENTATION.md` is the ready-to-paste implementation prompt for the existing app.

The chessboard is a reserved, neutral grey square in Play, Game Review and Puzzles. The mockups do not draw, frame, cover or animate anything on it. Replace the placeholder with the existing board component.

## Try the interactions

- Home: select a day in the practice chart, keep the streak, replay an achievement, edit the linked username, or open the opening-review prompt.
- Play: change strength and clock, run a demo game to its win state, queue premoves, take back, offer a draw, resign, and enter focus mode. Sev reacts to the position.
- Game Review: step through moves with the controls or move list; Coach Ellis and the evaluation respond to the selected move.
- Courses: switch learning levels to see their syllabuses. Lesson: play/pause the video, visit the four steps, and complete practice positions to unlock the exam state.
- Puzzles: filter themes, reveal a hint or answer, mark the sample puzzle solved, retry, and run or pause Puzzle Rush.
- Settings: change theme, music, sound and board-colour selections; the prototype can download a sample export or choose an import file.

## Screens

- `home.html` — next lesson, puzzle, streak, XP, Elo, practice week, achievement, last game, openings due and linked chess.com name.
- `play.html` — Sev, strength and clock controls, takeback, resign/draw, premove queue and focus mode.
- `review.html` — reserved board, next/previous controls, Coach Ellis, accuracy, game rating, evaluation, graph and move classifications.
- `courses.html` — four learning levels and the 23-course/106-lesson library.
- `lesson.html` — video, key points, practice and exam sequence.
- `puzzles.html` — rating, themes, hint, retry and Puzzle Rush.
- `settings.html` — theme, piece set, board colours, sounds, music, language, engine and data transfer.

Source Sans 3 is included as a local WOFF2, with its SIL Open Font License in `assets/SourceSans3-OFL.txt`, so the mockups work offline and can travel as a self-contained folder.

The Home next-lesson scene uses original Chess 67 illustration in `assets/home-study.svg`; it stays away from every chessboard.

The HTML and CSS form a clickable prototype. Chess play, video playback, PGN parsing, and cloud sync remain illustrative states; the reserved chessboard never accepts UI overlays or animation. Details and motion values live in `SPEC.md`.
