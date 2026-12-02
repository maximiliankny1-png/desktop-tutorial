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
   - Each theme is a set of CSS tokens plus its board colours and at most one small signature touch, all on ONE shared layout:
     - Desktop: left sidebar nav; board in the middle; review/side panel on the right.
     - Phone: bottom tabs, board full width, and in Game Review the move bar (‹ prev, current move, next ›) directly under the board, then the coach note, then the stats.

   | Theme | bg | surface | text | muted | line | accent (text on it) | board light / dark | signature |
   |---|---|---|---|---|---|---|---|---|
   | Oxford Blue | #fcfcfd | #ffffff | #14171c | #6b7280 | #dfe3ea | #002147 (#fff) | #e9edf2 / #8fa3bd | active nav item underlined in the accent |
   | Reading Room | #f4f6f3 | #ffffff | #1d211f | #6e766f | #d5ddd6 | #2f5d46 (#fff) | #eef0e6 / #7f9c86 | coach notes as margin notes with a left rule (desktop: notes column left of the board) |
   | Chapel (dark) | #1a2130 | #222b3c | #e8e6df | #8e98aa | #2f3a4f | #e3b456 (#1a2130) | #ece2c6 / #6a7d9b | board frame with a gently arched top and a tiny rose mark; active nav item has an arched top |
   | Exam Schools | #fdfdfb | #fdfdfb | #191b20 | #6f737c | #dfe6ef | #1f3354 (#fff) | #f3f1ea / #b6bfcc | square corners, 1.5px ink borders, a thin grey margin line beside the nav, coach note titled "Examiner's note" |
   | Club Room | #fafaf8 | #ffffff | #1c1f1d | #6f746f | #e3e5e1 | #1f3d2e (#fff) | #ecd6b0 / #b5885a | dark green sidebar / tab bar, flat oak frame #7a5230 around the board |

   - Keep shared functional colours across all themes:
     - Last move: yellow tint.
     - Classification icons: their existing palette.
     - Engine/"better move" arrow: green.
     - User arrows (#ffaa00) and right-click squares (#eb6150): unchanged.
     - Premove squares: red.
   - No gradients, glows or textures on any UI surface.
   - Board colours follow the theme by default; the board picker in Settings stays and overrides it.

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
