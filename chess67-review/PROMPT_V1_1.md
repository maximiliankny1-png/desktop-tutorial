Chess 67 v1.1. Pull main in maximiliankny1-png/desktop-tutorial first. The review is in chess67-review/CHECKLIST.md (Review log, v1.0.0 entry). I'm away, so make sensible calls and don't stop to ask. Do all of this:

1. PHONE NAVIGATION: Settings can't be reached on phones. Add a 6th bottom tab "More" that opens a list with Openings, Import games, My games and Settings. Every page must be reachable on a phone.

2. COURSES ARE HARD TO FIND: I couldn't find the video courses. Make Courses the first thing on Home (a big "Continue learning" card with the next lesson), and keep Courses as a bottom tab.

3. WAY MORE COURSES, IN 4 LEVELS: Beginner, Intermediate, Skilled, Master. Each level gets its own section and colour, and a level filter at the top of Courses.
   - Aim for 80+ lessons across 15+ courses. For example: Beginner: rules and checkmates, basic tactics, opening principles, simple endgames. Intermediate: tactics toolkit, checkmate patterns, opening repertoire for White and for Black, pawn endgames. Skilled: positional play, pawn structures, calculation, attacking the king, defence, rook endgames. Master: prophylaxis, imbalances, advanced endgames, deep opening theory, classic games of world champions.
   - Same lesson format as now: video, then key points, then practice, then an exam. Check every video exists and can be embedded, write the key points and exam questions from each transcript, and check practice positions with Stockfish.
   - Show progress per course and per level, and unlock a level badge when you pass every exam in it.

4. WOODEN MOVE SOUNDS: replace the current techy/modern sounds with a warm, woody, classical wooden board sound: a wooden piece being set down on a wooden board. Make separate sounds for move, capture (a heavier clack), castle (two quick knocks), check and game end. Synthesise them yourself or use CC0 samples. Keep them short and natural, not clicky.

5. REDESIGN, BRIGHTER AND NICER: run `git pull` and read `.claude/skills/emil-design-eng/SKILL.md` (UI polish) and `.claude/skills/mobile-native/SKILL.md` (making it feel like a real phone app), and follow them. Make the light theme the default, bright and warm, with clear colour accents per section and level, friendlier cards, good spacing, smooth subtle motion, and nice empty states. Keep dark mode as an option. Keep my approved pieces exactly as they are. Screenshot every page on desktop and phone before and after, and check nothing overlaps or looks unfinished.

6. EXTRA FEATURES (add the ones that fit well): a daily puzzle with a streak counter; XP and levels for lessons, puzzles and games; puzzles made from my own blunders in reviewed games; a board-vision / coordinates trainer; achievements; a weekly progress summary on Home.

7. APK AND SIGNING KEY: rebuild and sign the APK with the same key, so it installs over the old one. Also copy the C:\Chess 67\signing\ folder to a second safe place on this PC (e.g. Documents\Chess67-signing-backup) and tell me both locations. Never push the key to GitHub.

8. MAC/LINUX BUILD: the chess67-build GitHub Action for tag chess67-v1.0.0 was stuck "queued". Check it with `gh`. If it's blocked by billing or private-repo minutes, make the workflow build Windows + Linux by default and macOS only on manual trigger. Then tag chess67-v1.1.0.

9. Test everything end to end again (including on the Android emulator), then commit and push to main. At the end, give me a short summary: what's new, where the APK is, and anything that didn't work.
