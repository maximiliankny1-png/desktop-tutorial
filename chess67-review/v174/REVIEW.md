# v1.7.4 review (7 Dec 2026)

Release chess67-v1.7.4 is tagged and live at https://chess-67.pages.dev. Checked on the live site at 375x812 with fresh storage.

## Verified
- Home: the lesson text and the circle no longer overlap.
- Game on phone: the nav row and Takeback/Draw/Resign sit right under the board, then the move list.
- A 2-move resignation plus its review gives 0 achievements (it was 5).
- Game Review: no 99 MB popup, the board runs edge to edge.
- Openings: the "Pick your openings" step shows, with the suggestions fitting the rating.
- Puzzles: "Rating 1200" is next to "White to move".
- Icons:
  - apple-touch-icon-v2.png at 180x180 and /apple-touch-icon.png at the root, both cached max-age=3600;
  - the manifest has no-cache and uses the -v2 icons.

## For later (small)
- The eval bar is gone from the phone Game Review. Add it back as a thin bar (about 6 px) above or below the board, so the board stays edge to edge.

## Still needs a real phone
- The iPhone icon: remove the app from the home screen, then add it again from Safari.
- Music, and how it behaves on iPhone.
