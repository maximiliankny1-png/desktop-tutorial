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

## YouTube lessons used (85 lessons; every video checked with oEmbed for embedding, key points and exams written from its transcript)

| Level | Course | Lesson | Video | Channel |
| --- | --- | --- | --- | --- |
| Beginner | Rules & First Checkmates | How the pieces move | [RpbQjiJ5ops](https://www.youtube.com/watch?v=RpbQjiJ5ops) | Coach Dat |
| Beginner | Rules & First Checkmates | Special moves & official rules | [8qzdvJMhGtE](https://www.youtube.com/watch?v=8qzdvJMhGtE) | Fischy Stream |
| Beginner | Rules & First Checkmates | Check, checkmate & stalemate | [nBo_S7_hrcI](https://www.youtube.com/watch?v=nBo_S7_hrcI) | Mr.Animate |
| Beginner | Rules & First Checkmates | Checkmate with king and queen | [Cbh2pRvM3aU](https://www.youtube.com/watch?v=Cbh2pRvM3aU) | Chess Talk |
| Beginner | Rules & First Checkmates | Checkmate with king and rook | [wVSCgbKa1ZM](https://www.youtube.com/watch?v=wVSCgbKa1ZM) | Chess Vibes |
| Beginner | Rules & First Checkmates | The ladder mate with two rooks | [IEWVPI4fncc](https://www.youtube.com/watch?v=IEWVPI4fncc) | Chess99 |
| Beginner | Basic Tactics | Piece values and counting | [5f8lt_XMeRs](https://www.youtube.com/watch?v=5f8lt_XMeRs) | kingscrusher |
| Beginner | Basic Tactics | Hanging pieces | [_HDAro044Cs](https://www.youtube.com/watch?v=_HDAro044Cs) | Chess Vibes |
| Beginner | Basic Tactics | Forks, pins and skewers | [6RQJ8AuIzAE](https://www.youtube.com/watch?v=6RQJ8AuIzAE) | Robert Plunkett's Chess Lab |
| Beginner | Basic Tactics | The double attack | [HNFR315mdxA](https://www.youtube.com/watch?v=HNFR315mdxA) | the chess nerd |
| Beginner | Basic Tactics | Discovered attacks | [XTNplr3nwck](https://www.youtube.com/watch?v=XTNplr3nwck) | Chess Vibes |
| Beginner | Opening Principles | The three opening principles | [27tTpm_suWU](https://www.youtube.com/watch?v=27tTpm_suWU) | chessvideos |
| Beginner | Opening Principles | Opening rules to reach 1000 | [AoU1oU9JOGo](https://www.youtube.com/watch?v=AoU1oU9JOGo) | Tamara |
| Beginner | Opening Principles | Stopping Scholar's Mate | [WB51ZZwAdeg](https://www.youtube.com/watch?v=WB51ZZwAdeg) | Chessscape |
| Beginner | Opening Principles | Opening traps to know | [YCB4_Fj0WKQ](https://www.youtube.com/watch?v=YCB4_Fj0WKQ) | Chess Explained |
| Beginner | Simple Endgames | King and pawn endgames | [w3ig5za3c2M](https://www.youtube.com/watch?v=w3ig5za3c2M) | Remote Chess Academy |
| Beginner | Simple Endgames | Opposition and key squares | [WTUtqOAtVfM](https://www.youtube.com/watch?v=WTUtqOAtVfM) | GM Huschenbeth |
| Beginner | Simple Endgames | The rule of the square | [glLDHDxP9IY](https://www.youtube.com/watch?v=glLDHDxP9IY) | NM Robert Ramirez |
| Intermediate | Tactics Toolkit | The skewer | [2KlDixnZMhM](https://www.youtube.com/watch?v=2KlDixnZMhM) | ChessKid |
| Intermediate | Tactics Toolkit | Deflection | [1p9yaWZKNKY](https://www.youtube.com/watch?v=1p9yaWZKNKY) | Chess Vibes |
| Intermediate | Tactics Toolkit | The decoy | [eSZU_tuXinE](https://www.youtube.com/watch?v=eSZU_tuXinE) | thechesswebsite |
| Intermediate | Tactics Toolkit | Removing the defender | [hoNzyPVHgOo](https://www.youtube.com/watch?v=hoNzyPVHgOo) | Chess.com |
| Intermediate | Tactics Toolkit | Overloading | [8CbZhNeeC_M](https://www.youtube.com/watch?v=8CbZhNeeC_M) | Mr.Animate |
| Intermediate | Tactics Toolkit | The in-between move | [R1sPLpkroyI](https://www.youtube.com/watch?v=R1sPLpkroyI) | NM Robert Ramirez |
| Intermediate | Tactics Toolkit | Checks, captures and threats | [u2o4M87hmDQ](https://www.youtube.com/watch?v=u2o4M87hmDQ) | FM ChessTrainer International |
| Intermediate | Checkmate Patterns | Every checkmate pattern | [bDqmIYepVVc](https://www.youtube.com/watch?v=bDqmIYepVVc) | Know Chess |
| Intermediate | Checkmate Patterns | Back rank, blind swine, hook, smothered | [rjKGq1duYP0](https://www.youtube.com/watch?v=rjKGq1duYP0) | michechess |
| Intermediate | Checkmate Patterns | Smothered mate in action | [AALJTAo_8tg](https://www.youtube.com/watch?v=AALJTAo_8tg) | The Mysterious Knight |
| Intermediate | Checkmate Patterns | Anastasia's mate | [gVUP46W2Zwo](https://www.youtube.com/watch?v=gVUP46W2Zwo) | The Chess Viking |
| Intermediate | Checkmate Patterns | Legal's trap | [wZzULdU0_Yo](https://www.youtube.com/watch?v=wZzULdU0_Yo) | thechesswebsite |
| Intermediate | Opening Repertoire for White | The Italian Game | [5aM6KP2VJtk](https://www.youtube.com/watch?v=5aM6KP2VJtk) | Volclus |
| Intermediate | Opening Repertoire for White | The Ruy Lopez | [xD0iTgHMQVQ](https://www.youtube.com/watch?v=xD0iTgHMQVQ) | Remote Chess Academy |
| Intermediate | Opening Repertoire for White | The Scotch Game | [_r4QNfOzPik](https://www.youtube.com/watch?v=_r4QNfOzPik) | Remote Chess Academy |
| Intermediate | Opening Repertoire for White | The London System | [49H728S_VjM](https://www.youtube.com/watch?v=49H728S_VjM) | GothamChess |
| Intermediate | Opening Repertoire for White | The Queen's Gambit | [mtsabsZ4wG4](https://www.youtube.com/watch?v=mtsabsZ4wG4) | GothamChess |
| Intermediate | Opening Repertoire for Black | The Sicilian Defence | [qM4e7g2RukI](https://www.youtube.com/watch?v=qM4e7g2RukI) | GothamChess |
| Intermediate | Opening Repertoire for Black | The Caro-Kann | [rmbU97iftC8](https://www.youtube.com/watch?v=rmbU97iftC8) | GothamChess |
| Intermediate | Opening Repertoire for Black | The French Defence | [5pec-u6PSvA](https://www.youtube.com/watch?v=5pec-u6PSvA) | GothamChess |
| Intermediate | Opening Repertoire for Black | The King's Indian setup | [kK0cq6UBt1Y](https://www.youtube.com/watch?v=kK0cq6UBt1Y) | GothamChess |
| Intermediate | Opening Repertoire for Black | The Slav Defence | [cs54KXnGc-0](https://www.youtube.com/watch?v=cs54KXnGc-0) | GothamChess |
| Intermediate | Pawn Endgames | The outside passed pawn | [2je4VBzRT_g](https://www.youtube.com/watch?v=2je4VBzRT_g) | ChessMood |
| Intermediate | Pawn Endgames | Triangulation | [k6JfylrgCYE](https://www.youtube.com/watch?v=k6JfylrgCYE) | thenewboston Games |
| Intermediate | Pawn Endgames | Pawn breakthroughs | [lrvOamrFJiw](https://www.youtube.com/watch?v=lrvOamrFJiw) | ChessGeek |
| Skilled | Positional Play | Good vs bad bishops | [phI82EetT_w](https://www.youtube.com/watch?v=phI82EetT_w) | thechesswebsite |
| Skilled | Positional Play | Outposts | [o1T7TuP0Ad0](https://www.youtube.com/watch?v=o1T7TuP0Ad0) | thechesswebsite |
| Skilled | Positional Play | Rooks on open files | [oRu-j6e6ZS8](https://www.youtube.com/watch?v=oRu-j6e6ZS8) | Coach Kestony |
| Skilled | Positional Play | Spotting weaknesses | [YKEXns2Ed_0](https://www.youtube.com/watch?v=YKEXns2Ed_0) | GothamChess |
| Skilled | Positional Play | Using a space advantage | [VagEmjwDJXU](https://www.youtube.com/watch?v=VagEmjwDJXU) | Coach Kestony |
| Skilled | Pawn Structures | The minority attack | [sJqxsDUdk8Y](https://www.youtube.com/watch?v=sJqxsDUdk8Y) | NM Sean Lei |
| Skilled | Pawn Structures | Beating the backward pawn | [D6uNg6NamOw](https://www.youtube.com/watch?v=D6uNg6NamOw) | Master your Chess with Coach B. |
| Skilled | Pawn Structures | Hanging pawns | [Tgi7Fcv1gxk](https://www.youtube.com/watch?v=Tgi7Fcv1gxk) | michechess |
| Skilled | Pawn Structures | The isolated queen's pawn | [K66S5y9Uxcs](https://www.youtube.com/watch?v=K66S5y9Uxcs) | ChessDawg |
| Skilled | Pawn Structures | Using pawns in the middlegame | [h58-sBkPQt8](https://www.youtube.com/watch?v=h58-sBkPQt8) | GothamChess |
| Skilled | Calculation & Attacking the King | Candidate moves | [KRzxn_ujqZA](https://www.youtube.com/watch?v=KRzxn_ujqZA) | GM Akash Ganesan |
| Skilled | Calculation & Attacking the King | Attacking the king: the rule of +2 | [fvNxQBrx86I](https://www.youtube.com/watch?v=fvNxQBrx86I) | GothamChess |
| Skilled | Calculation & Attacking the King | The Greek Gift sacrifice | [ps61M78Lef0](https://www.youtube.com/watch?v=ps61M78Lef0) | LionChess |
| Skilled | Calculation & Attacking the King | Pawn storms | [3omrdCztGnE](https://www.youtube.com/watch?v=3omrdCztGnE) | Chess Vibes |
| Skilled | Calculation & Attacking the King | Sacrifices on f7 | [a6uV491btII](https://www.youtube.com/watch?v=a6uV491btII) | Remote Chess Academy |
| Skilled | The Art of Defence | How to defend | [hF7JCxBRPxY](https://www.youtube.com/watch?v=hF7JCxBRPxY) | GothamChess |
| Skilled | The Art of Defence | Surviving a pawn storm | [OtFQhd-pSZQ](https://www.youtube.com/watch?v=OtFQhd-pSZQ) | Chess Vibes |
| Skilled | The Art of Defence | Defending against a kingside attack | [3omEIWSouyU](https://www.youtube.com/watch?v=3omEIWSouyU) | Coach Kestony |
| Skilled | The Art of Defence | Building a fortress | [k8yZE4p0arw](https://www.youtube.com/watch?v=k8yZE4p0arw) | Chessfactor |
| Skilled | Rook Endgames | The Lucena position | [kd8SjTdCBt4](https://www.youtube.com/watch?v=kd8SjTdCBt4) | ChessDojo |
| Skilled | Rook Endgames | The Philidor draw | [oxgi0NsITU4](https://www.youtube.com/watch?v=oxgi0NsITU4) | Checkmate with Blake |
| Skilled | Rook Endgames | Active rooks win endgames | [7lgb7lcD5TE](https://www.youtube.com/watch?v=7lgb7lcD5TE) | ChessCrafters |
| Skilled | Rook Endgames | The Tarrasch rule | [OBjiR3r1JWc](https://www.youtube.com/watch?v=OBjiR3r1JWc) | JozarovвЂ™s chess channel |
| Master | Prophylaxis & Imbalances | Prophylaxis | [LFwAFd0HN18](https://www.youtube.com/watch?v=LFwAFd0HN18) | Chessable |
| Master | Prophylaxis & Imbalances | Imbalances | [zp5K_EhAw0c](https://www.youtube.com/watch?v=zp5K_EhAw0c) | Master your Chess with Coach B. |
| Master | Prophylaxis & Imbalances | The exchange sacrifice | [xjibgvhSWkU](https://www.youtube.com/watch?v=xjibgvhSWkU) | The Pawn Of Chess |
| Master | Prophylaxis & Imbalances | Bishop vs knight | [XVdW89dxTUs](https://www.youtube.com/watch?v=XVdW89dxTUs) | Mayhem Chess |
| Master | Prophylaxis & Imbalances | The bishop pair | [7NHsF_3wwnM](https://www.youtube.com/watch?v=7NHsF_3wwnM) | Chess Explained |
| Master | Advanced Endgames | The Vancura defence | [qjfonKn7APQ](https://www.youtube.com/watch?v=qjfonKn7APQ) | GM Huschenbeth |
| Master | Advanced Endgames | Bishop + knight checkmate | [dHnz4U7qjfk](https://www.youtube.com/watch?v=dHnz4U7qjfk) | Chess Vibes |
| Master | Advanced Endgames | Opposite-coloured bishops | [KbYeqfEJ1bU](https://www.youtube.com/watch?v=KbYeqfEJ1bU) | AV Chess Lab |
| Master | Advanced Endgames | The Réti idea | [6WktW0S92ek](https://www.youtube.com/watch?v=6WktW0S92ek) | Chess.com |
| Master | Deep Opening Theory | The Najdorf Sicilian | [8H5Vvp1cJCY](https://www.youtube.com/watch?v=8H5Vvp1cJCY) | Krishna Prem |
| Master | Deep Opening Theory | The Berlin Defence | [jO08gBGl2RI](https://www.youtube.com/watch?v=jO08gBGl2RI) | Checkmate with Blake |
| Master | Deep Opening Theory | The Grünfeld Defence | [2A-pYN5nCK4](https://www.youtube.com/watch?v=2A-pYN5nCK4) | Krishna Prem |
| Master | Deep Opening Theory | The Catalan | [nMuvv1HksL4](https://www.youtube.com/watch?v=nMuvv1HksL4) | GothamChess |
| Master | Classic Games of World Champions | Morphy's Opera Game (1858) | [Z-2FpiEzeYI](https://www.youtube.com/watch?v=Z-2FpiEzeYI) | agadmator's Chess Channel |
| Master | Classic Games of World Champions | The Immortal Game (1851) | [AaKWUiiEHgA](https://www.youtube.com/watch?v=AaKWUiiEHgA) | agadmator's Chess Channel |
| Master | Classic Games of World Champions | Fischer's Game of the Century (1956) | [A82NI_42kgY](https://www.youtube.com/watch?v=A82NI_42kgY) | agadmator's Chess Channel |
| Master | Classic Games of World Champions | Capablanca's simple strategy | [o9fs2G5opd0](https://www.youtube.com/watch?v=o9fs2G5opd0) | ChessDawg |
| Master | Classic Games of World Champions | Tal's greatest queen sacrifice | [vBhnjG-sIRU](https://www.youtube.com/watch?v=vBhnjG-sIRU) | Chess Talk |
| Master | Classic Games of World Champions | Kasparov's Immortal (1999) | [uDi6s89ooak](https://www.youtube.com/watch?v=uDi6s89ooak) | agadmator's Chess Channel |

All practice positions were checked with Stockfish 18 (depth 20): every "find the move" position has the lesson's move as the engine's top choice (e.g. Legal's mate `Nxe5`, Greek Gift `Bxh7+`, Réti `Kg7`, Opera Game `Qb8+`, Immortal Game `Qf6+`, Fischer `...Be6`, Kasparov `Rxd4`), mating drills are winning, and opening/middlegame drills start within about ±0.5.

Eight videos originally picked had no captions at all (mostly ChessKid); they were replaced with captioned videos on the same topic.
