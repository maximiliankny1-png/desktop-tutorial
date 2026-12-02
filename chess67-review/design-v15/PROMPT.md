Sync first: powershell -ExecutionPolicy Bypass -File "C:\Chess 67\sync.ps1", then read CLAUDE.md.

Chess 67 v1.5.0: replace the v1.4 look ("club tournament kit": Archivo, DSEG7 segment digits, vinyl green, clock keys) with five selectable themes. Apps and website (one dist/).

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

4. QA: run npm test, npm run test:review and npm run test:web.
   - Add a test:web pass that switches through all five themes on desktop, Pixel 7 and iPhone 14.
   - Screenshot every page in every theme on desktop and phone with the overlap check (nothing under the status bar or tab bar).
   - Contrast: body text ≥ 4.5:1 and the accent button text ≥ 4.5:1 in every theme. Fix any token that fails and say which.
   - In Game Review on Pixel 7 and iPhone 14, the move bar must be visible without scrolling.

5. RELEASE:
   - Bump to 1.5.0 everywhere (versionCode 10) and sign the APK with the usual key (8878ca3b). Put the Windows installer in release/.
   - Tag chess67-v1.5.0, push, run npm run deploy, and check the live site.
   - Update the Design section of CLAUDE.md (replace the v1.4 notes with the theme table and font rules), add a v1.5.0 entry to chess67-review/CHECKLIST.md, update SESSION_HANDOFF.md, and push to main.
   - Tell me what you couldn't test.
