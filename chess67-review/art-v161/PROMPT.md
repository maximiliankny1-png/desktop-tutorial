Sync first. Chess 67 v1.7.0 (versionCode 13). Keep usage low, don't re-explore what you know. The board itself (colours, pieces, arrows, highlights, premoves) stays as is; only what's around it changes.

1. NEW ART (ready-made in chess67-review/art-v161/, preview.png shows it all)
   - Faces: replace the drawings in Faces.tsx with sev_{calm,thinking,smug,worried}.svg and ellis_{pleased,neutral,concerned,facepalm}.svg. Same mood logic, 150 ms crossfade, same sizes and places (all moods share one viewBox, nothing jumps).
   - Logo: logo_mark.svg in the top bar (logo_mark-dark.svg in dark mode). logo_icon.svg -> 1024 PNG (Figtree 800 loaded or "67" outlined) -> every app icon: npx tauri icon, Android adaptive icon (yellow background layer, art inside the safe zone), favicon, PWA icons 192/512 + maskable, apple-touch-icon.

2. FIXES
   - Dark mode: the Settings header (sticky, on scroll) stays light. Every sticky header/bar uses the mode's tokens.
   - Phone website: remove the white border/padding around the chessboard in normal games, when the board is small, and in Openings > Explorer. The board fills its container edge to edge.
   - Fullscreen/focus mode: keep Resign, Offer draw and Take back on the side; hide everything else.
   - Move list: shown by default in games, with an X (top right) to hide it and a small button to bring it back; remember the choice.

3. MUSIC: the lobby music plays everywhere except during an active game and in Puzzles (same volume/mute setting, fades in/out on switching).

4. SEV / RATING
   - Sev's Elo goes down to 250 (was 400) and the picker moves in steps of 25 (not 50).
   - If chess.com is linked, use that rating as your in-game rating against bots. Let me pick which one (rapid default, blitz, bullet) in Settings; refresh it on open. Without chess.com, keep the current rating.
   - Add a "Recommended" button in the Elo picker: sets Sev to your rating + 50 (rounded to 25).

5. MORE CHESS PIECE STYLES: add more piece sets to the piece-set picker in Settings (lichess's free sets with a clear licence, e.g. alpha, merida, california, cardinal, maestro, fresca, chessnut, tatiana, governor, kosal, leipzig, pirouetti...). Each with a preview in the picker; the user's current choice stays. Credit them in About.

6. COURSES (content pass)
   - Audit every course: weak or missing YouTube videos (swap in better ones: well-known channels, embeddable, still online, matching the lesson), lessons that are thin, gaps in the topics.
   - Add new courses for what's not covered (e.g. endgame basics, pawn structures, attacking the king, defence, calculation, common opening traps, time management) and more lessons in the existing ones, same format (video + key points + practice + exam).
   - Re-check the 21 chapter-based lessons against their transcripts while you're at it.
   - Optional: more puzzles if a free licensed source is easy (lichess puzzle DB is CC0).

7. OPENINGS TRAINER: make it a better way to learn.
   - Every opening gets a short "Learn" panel: the idea in 2-3 sentences, the main line, and a video (embedded YouTube) or link explaining it.
   - Train mode: step through the line with hints, then drill it with spaced repetition (lines you miss come back sooner), show what each move does in one line.
   - Explorer: no white border (see 2).

8. QA + RELEASE
   - npm test, test:review, test:web once at the end (add: dark-mode sticky header, fullscreen buttons, move list hide/show, no border around the board on Pixel 7 / iPhone 14, music off in games/puzzles).
   - Translate every new UI string (41 languages). Course content stays English.
   - 1.7.0 everywhere (versionCode 13), sign the APK (8878ca3b), tag chess67-v1.7.0, attach APK + exe to the release, npm run deploy, check the live site.
   - CHECKLIST.md entry, short SESSION_HANDOFF.md note, push. Short reply listing what you couldn't do or test.
