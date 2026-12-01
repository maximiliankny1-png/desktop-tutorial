# Research notes: what chess.com offers, and what Chess 67 does instead

Collected 1 Dec 2026 as the reference for Chess 67's feature set. Prices and plan contents change; check chess.com's membership page for current details.

## chess.com membership tiers (as reported by chess.com's help centre and blogs)

| Feature | Free (Basic) | Gold | Platinum | Diamond |
| --- | --- | --- | --- | --- |
| Puzzles | 3 / day | unlimited | unlimited | unlimited |
| Lessons | "New to Chess" + 1 / day | unlimited | unlimited | unlimited |
| Bots | limited | all | all | all |
| Game Review | limited (1 / day) | limited | unlimited | unlimited + Coach explanations |
| Puzzle Rush | limited | limited | limited | unlimited |
| Insights (stats) | no | no | no | yes |

Sources: [chess.com Premium plans](https://support.chess.com/en/articles/8562418-what-are-the-differences-between-membership-types), [Sept 2022 plan changes](https://support.chess.com/en/articles/8609584-september-1st-plan-changes), [Complete guide to chess.com features](https://www.chess.com/article/view/chesscom-features).

## chess.com Game Review: move classifications

From [chess.com's help centre](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-and-etc) and [Game Review terms](https://www.chess.com/terms/game-review):

- **Brilliant**: a good piece sacrifice; always the best or nearly best move.
- **Great**: the only good move in the position (everything else is much worse).
- **Best / Excellent / Good**: engine move / almost as good / decent.
- **Book**: opening theory.
- **Inaccuracy / Mistake / Blunder**: bands of lost expected points (exact thresholds unpublished).
- **Miss**: failing to punish the opponent's mistake.
- Accuracy uses an expected-points model.

## How Chess 67 covers the same ground (free, offline, unlimited)

| chess.com | Chess 67 |
| --- | --- |
| Lessons (paid) | **Courses**: 15 lessons in 5 courses (openings, tactics, checkmate patterns, middlegame strategy, endgames). Each is a free YouTube video, then key points written from the transcript, then practice (puzzles, a "find the move" position, or a coached game vs Sev), then a 5-question exam (pass = 80%). |
| Puzzles (3/day free) | **39,000 lichess puzzles** (CC0), rated (Elo-style), 60+ themes, difficulty selector, Rush and Streak modes. Unlimited. |
| Game Review (paid) | **Stockfish 18 review**: Brilliant/Great/Best/Excellent/Good/Book/Inaccuracy/Mistake/Miss/Blunder by win-% loss, lichess-style accuracy, game rating estimate, eval graph, best lines, plain-English explanations ("Hangs your knight: Nxe5 wins it", "Allows mate in 2"), Practice-your-mistakes. Unlimited. |
| Bots | **One bot, Sev**: Maia neural networks trained on human games (1100–1900), sampled for variety, with Stockfish guidance above 1900; chats and comments on your moves; lesson-coaching mode. |
| Openings (lessons/explorer, paid) | **Openings trainer**: all 3,865 lichess book lines, SM-2 spaced repetition. Plus an explorer, "what do humans play here" (Maia) and play-from-position. |
| Insights (Diamond) | **My weaknesses** card (most common mistake types from reviewed games), accuracy trend, My Elo history. |
| Profile | **chess.com link**: your live ratings via the free public API (`api.chess.com/pub/player/<user>` + `/stats`) and one-click game import for review. |

## YouTube lessons used (all verified via oEmbed + transcript at build time)

| Course | Lesson | Video | Channel |
| --- | --- | --- | --- |
| Openings | Three opening principles | [27tTpm_suWU](https://www.youtube.com/watch?v=27tTpm_suWU) | chessvideos |
| Openings | Opening rules to reach 1000 | [AoU1oU9JOGo](https://www.youtube.com/watch?v=AoU1oU9JOGo) | Tamara |
| Tactics | Forks, pins and skewers | [6RQJ8AuIzAE](https://www.youtube.com/watch?v=6RQJ8AuIzAE) | Robert Plunkett's Chess Lab |
| Tactics | The skewer | [2KlDixnZMhM](https://www.youtube.com/watch?v=2KlDixnZMhM) | ChessKid |
| Tactics | Checks, captures, threats | [u2o4M87hmDQ](https://www.youtube.com/watch?v=u2o4M87hmDQ) | FM ChessTrainer International |
| Mates | Every checkmate pattern | [bDqmIYepVVc](https://www.youtube.com/watch?v=bDqmIYepVVc) | Know Chess |
| Mates | Back rank, blind swine, hook, smothered | [rjKGq1duYP0](https://www.youtube.com/watch?v=rjKGq1duYP0) | michechess |
| Mates | Smothered mate | [AALJTAo_8tg](https://www.youtube.com/watch?v=AALJTAo_8tg) | The Mysterious Knight |
| Middlegame | Minority attack | [sJqxsDUdk8Y](https://www.youtube.com/watch?v=sJqxsDUdk8Y) | NM Sean Lei |
| Middlegame | Backward pawns | [D6uNg6NamOw](https://www.youtube.com/watch?v=D6uNg6NamOw) | Coach B |
| Middlegame | Hanging pawns | [Tgi7Fcv1gxk](https://www.youtube.com/watch?v=Tgi7Fcv1gxk) | michechess |
| Middlegame | Greek Gift sacrifice | [ps61M78Lef0](https://www.youtube.com/watch?v=ps61M78Lef0) | LionChess |
| Endgames | Opposition and key squares | [WTUtqOAtVfM](https://www.youtube.com/watch?v=WTUtqOAtVfM) | GM Huschenbeth |
| Endgames | Lucena position | [kd8SjTdCBt4](https://www.youtube.com/watch?v=kd8SjTdCBt4) | ChessDojo (GM Jesse Kraai) |
| Endgames | Philidor position | [oxgi0NsITU4](https://www.youtube.com/watch?v=oxgi0NsITU4) | Checkmate with Blake |

Practice positions for the strategy lessons were checked with Stockfish so the lesson's idea really is the top move: Greek Gift `Bxh7+`, Carlsbad `b4` (minority attack), Najdorf `Nd5` (backward d6 pawn), Philidor `...Rb6` holds the draw.
