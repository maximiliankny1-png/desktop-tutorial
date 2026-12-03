# Claude Code implementation handoff

Paste the prompt below into Claude Code from the repository root. Keep this file and `RESEARCH.md` beside the clickable mockup so the design decisions and references stay attached to the implementation.

---

<role>You are a senior product designer and frontend engineer implementing a finished Chess 67 interface. Treat the attached Chess 67 prototype, design spec, and research notes as the design source of truth. Your job is to translate it into the existing app with minimal interpretation and minimal unrelated code changes.</role>

<context>
Chess 67 is a free chess-learning app for website, Windows and Android, shared with friends. The repo already contains the real working app, engines, lessons, game state, board, storage, and navigation. The prototype is in `chess67/design/club-journal/`: open `gallery.html`, review the seven HTML screens and 28 desktop/phone light/dark previews, and read `SPEC.md` plus `RESEARCH.md` before editing. The design source is an implementation target, not a suggestion to invent a new visual direction.
</context>

<screens>
Implement the matching existing routes/components for Home, Play vs Sev, Game Review, Courses, an individual Lesson, Puzzles and Settings. Preserve all supporting destinations already present: analysis board, game import (Chess.com/Lichess/PGN), My games, board editor, coordinates trainer and 96 achievements. Keep all existing feature logic and data. Where the prototype uses sample content, bind to existing stores/routes rather than replacing real data with demo data.
</screens>

<visual_spec>
Use the prototype’s Source Sans 3 font, light/dark tokens, spacing, type scale, radii, shadows, icon placements, character art, responsive layouts and motion values from `SPEC.md`. Keep the visual tone warm, friendly, club-like and clearly instructional. Use original Chess 67 illustration only. Do not copy reference-site assets, marks, sounds, colors or page layouts. Avoid gradients, glass, generic KPI-card dashboards, emoji grids, extra fonts and new UI libraries. Keep illustration beside the chessboard and never above it.
</visual_spec>

<board_invariants>
The existing board component and its internal appearance remain exactly unchanged: squares, pieces, coordinates, last-move highlight, yellow arrows `#ffaa00`, red right-click squares `#eb6150`, and red premove squares. Do not add a frame, border treatment, art, tint, overlay, decorative background, animation or new wrapper styling to or over the board. Keep the existing board component, its input behavior, sizing logic and safe-area handling. Only change surrounding UI. In phone Game Review, put previous/current/next controls immediately under the board and Coach Ellis’s speech bubble directly below them. The controls must remain reachable without scrolling to step moves. Keep navigation flush to the phone’s bottom edge; keep content out of status-bar and home-indicator safe areas.
</board_invariants>

<feature_requirements>
Home: next lesson, daily puzzle, streak, XP, Elo, weekly activity, recent achievements, last game, openings due for review, Chess.com username link. Play vs Sev: animated original face states calm/thinking/smug/worried, adjustable Elo, clocks, takeback, resign/draw, multiple premoves and fullscreen focus mode. Courses: all 106 video lessons in 23 courses across Beginner/Intermediate/Skilled/Master; each lesson flows video → key points → practice → exam. Puzzles: rating, theme filter, hint, retry, puzzle rush. Openings: spaced repetition. Game Review: accuracy for both sides, game rating, all move classifications and their distinct icons, eval bar and graph, move list, Coach Ellis explanation for every move. Also Analysis, game import, My games, editor, coordinates trainer, 96 achievements, and Settings for piece sets, board colors, sound sets, Home music, 41 languages, engine and data import/export.
</feature_requirements>

<implementation_plan>
1. Inspect `chess67/CLAUDE.md`, `README.md`, `src/App.tsx`, `src/pages/`, `src/components/`, `src/styles.css`, and `src/design-v15.css`. Identify the existing route and store for each screen before editing.
2. Replace the old surrounding-page visual system with the prototype’s light/dark system; do not layer a new third theme on top of it. Keep board settings (piece set and square colors) independent from UI theme.
3. Reuse existing icons, stores, Board, Sev/Ellis faces, course data and handlers. Reuse or adapt existing original art from `src/components/art/` where it matches the supplied prototype. Avoid duplicate systems and new dependencies.
4. Implement the desktop and phone layouts in the existing React app, then connect every visible control to its existing action/state. Use a small focused component only when it removes repeated implementation work.
5. Add motion exactly as specified in `SPEC.md`: trigger, moving element, duration and easing; normal UI ≤250 ms, longer only for the listed rare success moments. Do not animate idle characters, keyboard shortcuts or the chessboard. Honor `prefers-reduced-motion`.
6. Compare the implementation against the included 1366×820 and 390×844 light/dark references. Fix overflow, missing controls and safe-area issues before finishing.
</implementation_plan>

<constraints>
Keep the diff focused on the interface. Do not redesign product behavior, remove features, rewrite engines/stores, change the board, add a dependency, or refactor unrelated files. Do not make up API behavior. Keep the app offline-capable and local font assets bundleable. Preserve keyboard access, visible focus, labels, contrast, reduced motion and multilingual text expansion.
</constraints>

<done_when>
All seven routes match the supplied light/dark desktop and phone references; the complete feature list above still works from existing app state; phone Game Review controls and Coach placement match the stated order; board visuals/interactions are untouched; UI choices and motion match `SPEC.md`; no content sits under system safe areas; there are no new runtime console errors. Run the existing project checks that are required for a UI change and report exactly what passed or failed. Do not leave temporary screenshot or test files behind.
</done_when>

<task>First inspect the repository and the supplied design files, then implement this interface in the existing Chess 67 app. Do not stop after describing a plan. At the end, summarize changed files, behavior preserved, screenshots compared, and verification results.</task>
