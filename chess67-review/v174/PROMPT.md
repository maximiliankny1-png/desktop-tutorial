Chess 67 v1.7.4: fixes from the review of v1.7.3 on the live site, at phone size (375x812) and on desktop (1280x800). Do all of it, test it, then release.

1. HOME
- On the "today's three" lesson card, the description text runs underneath the yellow pawn circle, on both phone and desktop. Keep the text in its own column, or move the circle so they never overlap. Check this at 320, 375 and 1280 px wide.

2. GAME SCREEN ON PHONE (normal mode, not focus mode)
- While you play, the move buttons (|< < > >| and fullscreen) and Takeback, Draw and Resign sit below the move list and Sev's chat, so you have to scroll away from the board to reach them. Put that row of buttons directly under the board, the way focus mode already does, then the move list, then the chat.
- In Sev's chat the name shows twice: "Sev" in the header and again as "Sev" in front of the message. Remove the second one.

3. GAME REVIEW ON PHONE
- Opening Game Review on phone web brings up "Download the full engine (99 MB)?" straight away. On phone web, use the lite engine by default, don't ask, and keep the 99 MB download as an option in Settings (show it only on Wi-Fi or desktop).
- The review board has side margins, while the game board runs edge to edge. Make them match (edge to edge on phone).

4. ACHIEVEMENTS
- A new player who resigned after 2 moves got 5 achievements at once: "Clean game", "Precision", "Self-reflection", "Late night chess" and "Let's play". Accuracy and quality achievements (Clean game, Precision and similar) need a finished game of at least 20 moves by the player that ended in checkmate, a time-out or an agreed result, not a resignation in the first 10 moves. Go through all 96 and give each a sensible minimum.
- When several unlock at once, show one toast per achievement in a queue, not one toast with the names joined by commas.

5. MORE TAB
- The More page shows "Achievements / Board editor / Coordinates" as a top tab bar AND as the same cards below. Keep only the cards on the More page itself; the tab bar can stay on the sub-pages.

6. OPENINGS TRAINER
- A new user starts on "0/3865 lines" with random lines. Add a first step "Pick your openings": suggest 1 for White and 1 against 1.e4 and 1 against 1.d4, based on the rating (beginner: Italian, Caro-Kann or e5, Queen's Gambit Declined or the London). The trainer then only drills the chosen families, with "Add more openings" to grow the list. "All lines" stays as an option.
- The Learn panel repeats the opening's description that is already shown above the move prompt. Show it once.

7. PUZZLES ON PHONE
- In Rated mode, the puzzle rating and the +/- change after each puzzle aren't visible above the fold. Show "Rating 1200" and the result (+8 / -12) next to "Black to move".

8. COURSES (content clean-up, no new lessons)
- Some lessons overlap:
  - "King and pawn endgames" / "King and pawn basics";
  - "Every checkmate pattern" / "Six checkmate patterns";
  - "Forks, pins and skewers" next to separate "The pin", "The skewer" and "The double attack";
  - "Opening traps to know" next to the "Common Opening Traps" course.
- Merge or rename them so every lesson teaches something different, and keep the lesson count honest in the header.
- Still open from v1.7.3: check the 16 new lessons against their transcripts. If YouTube blocks the downloads on this PC, use the video's chapter list plus the description, and mark in the lesson data which ones were checked against a transcript and which weren't.

9. IPHONE HOME-SCREEN ICON STILL OLD
- The server already sends the new icon (/icons/apple-touch-icon.png is the yellow knight with "67"). But it keeps the same file name and is cached for 7 days (max-age=604800), and iOS copies the icon once, when the site is added to the home screen.
- Fix:
  - rename it to a versioned file (e.g. /icons/apple-touch-icon-v2.png) and do the same for the manifest icons;
  - add sizes="180x180" and also a plain /apple-touch-icon.png at the root;
  - set a short cache (e.g. max-age=3600) for icons and the manifest in public/_headers.
- In the release note, tell the user to delete the home-screen app and add it again from Safari, because iOS never refreshes an existing icon.

10. QA + RELEASE
- Run the tests. Before and after, take screenshots at 375x812 and 1280x800, light and dark, of: Home, Play setup, a game in progress, Game Review, Openings trainer, Puzzles, More.
- Add the new strings to all 41 locales.
- Version 1.7.4, versionCode +1. Sign the APK, tag chess67-v1.7.4, release the APK and exe on GitHub, run `npm run deploy`.
- Add a CHECKLIST entry and a SESSION_HANDOFF note.
