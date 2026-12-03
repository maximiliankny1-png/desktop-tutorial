# Chess 67 · Interface spec

## Design idea

Chess 67 feels like a good local chess club that happens to fit in your pocket: the home screen is a personal practice journal, lessons read like coaching notes, and the strongest green marks the next useful move. Warm off-white and charcoal-green surfaces make chess study feel approachable without borrowing a competitor's colors or characters.

The home lesson prompt now includes an original, expressive knight-and-pawn spot illustration. Its loose-piece arrow quietly previews the lesson's idea, so the visual is part of the teaching rather than decoration.

## Decisions that belong to Chess 67

- **Instead of the usual left sidebar and stat-card dashboard:** Home is a practice journal with one clear next lesson, a single week strip and a quiet right-hand column for the things due today. It brings the requested learning loop to the front.
- **Instead of making every feature a rounded tile:** courses use a numbered syllabus, settings use a readable preference sheet, and review uses a move scorecard beside the board. Each structure matches the work on that screen.
- **Instead of a generic mascot:** Sev and Coach Ellis are original, simple club characters with distinct expressions and roles. Their art stays beside the board so it never competes with a position.
- **Instead of decorative board chrome:** each board gets a plain grey square. Existing board squares, coordinates, pieces and move marks can be inserted unchanged.
- **Instead of a separate mobile app navigation gap:** the five most-used destinations sit in a bottom bar that extends through the home-indicator inset; secondary tools remain reachable from Games and the profile/settings menu.
- **Instead of a themed display font:** Source Sans 3 keeps lesson notes and move notation easy to scan and can be shipped with the app for offline use.
- **Instead of using a mascot as wallpaper:** the Home illustration shows a specific lesson idea, and Sev/Ellis react only when the learner changes state. This makes the characters useful teachers, not idle decoration.

## Colour tokens

Every token is a hex value; status colors retain their meaning in both themes.

| Token | Light | Dark | Use |
|---|---|---|---|
| Page | `#F4F3EC` | `#1E2824` | Main ground |
| Surface | `#FFFEFA` | `#28342E` | Controls, dialogue and nav |
| Surface raised | `#E9E9DF` | `#34423A` | Switch tracks and quiet fills |
| Ink | `#1F2C27` | `#EFF1E8` | Main text |
| Muted ink | `#69756E` | `#AAB8AD` | Secondary labels |
| Rule | `#D5D8CE` | `#48574D` | Dividers and outlines |
| Club green | `#315A46` | `#A4C7A8` | Active navigation, links and learning marks |
| Green lift | `#426F56` | `#BDD8B8` | Activity bars and secondary green |
| Action surface | `#315A46` | `#426F56` | Primary button and next-lesson feature |
| Green wash | `#E2EEE3` | `#34493B` | Learning status |
| Brick | `#BD543E` | `#EE9478` | Streak flame, urgent feedback |
| Brick wash | `#F6E5DD` | `#493830` | Mistake feedback |
| Brass | `#D7AD4A` | `#E2C36E` | Small wins and earned marks |
| Brass wash | `#F4E9C9` | `#484130` | Progress badges and emphasis |
| Chessboard placeholder | `#C7C9C4` | `#505550` | Empty reserved board area only |

Character illustration colors: Sev's face `#E9C28A`, hair `#3D5143`, features `#26362C`, smile `#7B4E39`, cheek `#D88875`; Ellis uses `#E4C69E`, hair `#536856`, features `#2D382E`, smile `#8C5944`, jacket `#BD543E`. They are original inline SVGs.

Other illustration and status colors: feature title `#F5F2E7`, feature helper text `#E1E9DC`, feature eyebrow `#D5E0D1`; evaluation brilliant-move mark `#DCEBED` with ink `#357B7C`; book-move mark `#89671D`; board placeholder label `#515852`; lesson-video placeholder `#D6D3C8` with label `#4B514A`; feature rings `#FFFFFF21` and `#FFFFFF09`. Board-colour swatches: sage `#A9C49B`, wood `#D1B592`, slate `#9EAFBF`, rose `#C9B0AD`.

## Type

Source Sans 3, variable weights 400–700, SIL Open Font License 1.1. The mockups load the bundled Latin WOFF2 from `assets/` with the license alongside it; they do not depend on a network font service.

| Role | Size / weight |
|---|---|
| Page title | 34 / 700 desktop; 25–27 / 700 phone |
| Feature title | 25 / 700 |
| Section title | 22 / 700 desktop; 19 / 700 phone |
| Lesson title | 20–22 / 700 |
| Body | 15 / 400 desktop; 14 / 400 phone |
| Button / navigation | 13–14 / 600–700 |
| Supporting text | 12–13 / 400–600 |
| Eyebrow / metadata | 10–11 / 700, uppercase, 1.25 px tracking |

## Spacing, shape and depth

- Four-pixel base: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48 px.
- Radius: 8 px controls, 9 px primary buttons, 14 px coach speech bubble, 22 px lesson feature, 50% for badges and avatars. Board corners remain square.
- Shadows: one quiet surface shadow, `0 12px 30px #1B2B2114` in light mode and `0 14px 36px #0000003D` in dark mode. No glow or glass blur.
- Content width: 1,160 px; reading text stays in short lines. Phone gutter: 16 px. Main page top spacing: 32 px desktop, 21 px phone.

## Icon set and placement

One original 24 px rounded-line SVG set, 1.8 px stroke, inherits its text color. It is embedded in `shared.js`, so it works offline. Navigation: Home, Learn, Puzzles, Play, Games. Tasks: chess piece (brand), arrow (continue), flame (streak), clock (time control), trophy (achievement), review graph, puzzle piece, book (courses), bulb (hint), rotate (takeback/retry), flag (resign), expand (focus), sun/moon (theme), target (rating), upload/download (data), globe (language), volume (sound), check (best move), and distinct move marks for brilliant, great, best, excellent, good, book, inaccuracy, mistake, miss and blunder. Sev and Ellis use separate, hand-composed inline face drawings rather than icon-font faces.

In the full navigation, **Games** opens My Games, Game Review, Analysis Board, Import Game, Board Editor and Coordinates Trainer. The profile menu opens Settings, Achievements (96 with individual progress), friends and account sync. Home links to the spaced-repetition Openings Trainer and the achievement list. Lesson steps always follow Video → Key points → Practice → Exam. Imports accept chess.com, lichess and PGN. Settings includes all 41 languages. Sev's face has four states: calm when the game begins, thinking during a reply, smug after a planned tactic, worried when under threat.

## Prototype interaction states

- The Games and profile menus open in place. Home chart columns, streak and recent achievement respond to pointer and keyboard activation.
- Play controls show takeback, draw, resign confirmation and queued premoves. Starting and finishing the sample game changes Sev's expression and shows a win state. Focus mode clears the surrounding navigation while leaving its exit control and the board controls reachable.
- Review move arrows and move rows select the same ply; Coach Ellis and the evaluation follow that selection.
- Course levels swap the sample syllabus. Lesson steps select Video, Key points, Practice or Exam; three completed practice positions unlock a short sample exam.
- Puzzle themes filter the prompt; Hint, Retry, Show answer and I found it each produce a distinct state. Puzzle Rush has a start/pause countdown.
- Settings switches, swatches and selectors respond immediately. Export downloads sample progress; Import lets the user choose a local file.

These are clickable learning flows with sample content. They do not play chess, parse imports, stream lessons or sync an account. They keep all response text, characters and celebration marks outside the reserved board.

## Animation list

Normal interface motion is 250 ms or less. Easing uses `ease-out`; no layout dimensions animate. No motion is attached to keyboard shortcuts. The board and anything drawn inside its square never animates.

| Trigger | What moves | Duration / easing | Reduced-motion fallback |
|---|---|---|---|
| Games or profile menu opens | Menu fades in and moves down 4 px | 150 ms, ease-out | Menu appears in place |
| Home opens | Original knight-and-pawn lesson illustration fades in and rises 6 px | 240 ms, ease-out; once per page open | Illustration appears in place |
| Pointer enters a primary button | Button rises 1 px | 110 ms, ease-out | No movement |
| User selects a day in the practice chart | Selected bar lifts 2 px; day total updates | 120 ms, ease-out | Highlight changes in place |
| User switches light/dark | Page, controls and navigation colors crossfade; moon changes to sun (or back) | 180 ms, ease-out | Immediate color swap |
| User turns a preference switch on/off | Switch thumb slides 18 px | 180 ms, ease-out | Thumb changes position immediately |
| User changes Sev's expression | Face settles from 94% to full size beside the board | 180 ms, ease-out | Expression changes in place |
| User selects a course level | Active level's text and fill change | 140 ms, ease-out | Active state changes in place |
| Coach explains a newly selected move | Speech text fades in and rises 4 px inside its existing bubble | 180 ms, ease-out | Text swaps in place |
| User reveals a puzzle hint | Hint text fades in and rises 4 px below the board | 180 ms, ease-out | Hint appears in place |
| Puzzle solved | A chess-knight mark beside the puzzle prompt grows from 88% to 100%; rating settles | 520 ms, ease-out | Show the solved mark and rating without motion |
| Lesson or exam passed | A brass king badge settles into the passed exam panel | 620 ms, ease-out | Show completed state immediately |
| Achievement unlocked | Its own trophy medallion scales from 88% to 100% once | 560 ms, ease-out | Show unlocked medallion immediately |
| Daily streak kept | Flame icon beside the streak count warms from 90% to 100% once | 460 ms, ease-out | Show the updated count immediately |
| Game won | A king mark joins the result heading and settles once, away from the board | 680 ms, ease-out | Show the result without movement |
| Sev changes turn or reads a tactic | Expression crossfades calm → thinking, or settles into smug/worried when the position calls for it | 180 ms, ease-out | Expression changes immediately |
| Course lesson step completed | Step check fades and scales from 85% to 100% | 180 ms, ease-out | Check appears immediately |

The `prefers-reduced-motion: reduce` rule removes movement and transitions. Rare celebrations happen only on their listed success states; there are no idle loops. The practice timer runs only after a player starts Puzzle Rush.
