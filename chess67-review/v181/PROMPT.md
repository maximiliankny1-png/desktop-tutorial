Chess 67 v1.8.1: puzzle buttons on phone, settings categories and a window mode on desktop. Start only after v1.8.0 is released. Run git pull first.

1. PUZZLES ON PHONE (website on phone and Android app)
- Move Hint, Solution and Next puzzle directly under the board, so you never have to scroll during a puzzle.
- Order: board, then a row with Hint / Solution / Next puzzle, then the "White to move" box with the rating, then everything else (Rated / Daily / My mistakes / Themes / Rush / Streak, difficulty, …).
- At 375x812 and 360x740 the whole board and that button row must be visible without scrolling, above the bottom nav.
- Next puzzle is the main button once a puzzle is solved or failed (highlighted). Before that, Hint and Solution are the main ones.

2. PUZZLES IN FULLSCREEN / FOCUS MODE
- Keep Hint, Solution and Next puzzle visible in fullscreen too, in a compact row under the board.
- Smaller than normal, but still easy to tap: at least 44x44 px touch area and readable labels (icon + short text). Don't go icon-only if the icon isn't obvious.
- Check on phone, tablet and desktop.

3. SETTINGS IN CATEGORIES (desktop app and wide screens)
- Split Settings into categories, for example:
  - Account (sign-in, profile, password, delete account);
  - Customisation (theme, board, piece set, coordinates, animations, language);
  - Display / Video (window mode, see 4, plus UI scale and reduced motion);
  - Audio (music, sound effects, volumes);
  - Gameplay (premoves, auto-queen, confirm resign, takebacks);
  - Engine and analysis (engine choice, full-engine download, lines);
  - Notifications;
  - Data and privacy (sync, export, reset, privacy policy);
  - About.
  Use your judgement for the exact grouping, so that every existing setting has exactly one home.
- On desktop / wide screens: a category list on the left, with the selected category's settings on the right. Remember the last category.
- On phone: a list of categories, where tapping one opens its page with a back button.
- Add a search box at the top that filters settings by name across all categories.

4. WINDOW MODE (desktop app only, Tauri)
- In Display / Video, add a "Window mode" option:
  - Windowed: a normal resizable window with a title bar;
  - Windowed fullscreen: borderless and covering the whole screen, but you can still Alt+Tab instantly. Use no decorations plus the monitor's size and position, not an exclusive mode.
  - Fullscreen: real fullscreen (setFullscreen(true)).
- Save the choice and apply it on start. Also remember the window size and position for Windowed mode.
- F11 switches between the chosen fullscreen mode and Windowed. Esc leaves fullscreen only if no dialog is open.
- On multiple monitors, use the monitor the window is on.
- Hide this option on the website and in the Android app.

5. QA + RELEASE
- Screenshots before and after:
  - Puzzles at 375x812 (normal and fullscreen);
  - Settings at 1280x800 (two categories) and at 375x812;
  - the desktop app in all three window modes.
- Add the new strings to all 41 locales. Run the tests.
- Version 1.8.1, versionCode +1. Sign the APK, tag chess67-v1.8.1, release the APK and exe on GitHub, run `npm run deploy`. Add a CHECKLIST entry and a SESSION_HANDOFF note.

6. SMALL FIXES FROM THE v1.8.0 REVIEW (before QA)
- Rating farming: a rated game that ends (resign, timeout, disconnect claim) before each side has made 5 moves is not rated. Show "Too short to be rated" on the result card. Do this on the server in finish_game, and add a unit test.
- Phone, "Challenges for you": the opponent's name is cut off next to Accept/Decline. Put the name and time control on their own line, with the buttons below or at the right, with no cut-off at 360 px.
