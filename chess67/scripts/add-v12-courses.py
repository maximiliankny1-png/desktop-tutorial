"""SUPERSEDED: the texts were re-checked against transcripts in v1.7 (scripts/recheck-v12-lessons.py); don't re-run this.
v1.2: five new courses (21 lessons). Adds them to data/course-structure.json, data/videos.json and
data/lessons/<id>.json. Videos were checked public + embeddable (YouTube oEmbed and playable_in_embed) on
2 Dec 2026. YouTube blocked transcript downloads that day, so these key points and exams are written from
each video's chapter list and description plus standard chess theory ("basis": "chapters"); questions test
the concept, not a specific moment in the video. Re-running is safe (existing ids are replaced)."""
import json

V = {  # id: (title, author, minutes)
    "3nauCob1ZMQ": ('The BEST Way To Calculate In Chess | "The Checks, Captures, Threats Method"', "ChessCrafters", 14),
    "tis2YH_-pKs": ("How To Avoid Making Blunders | ChessKid", "ChessKid", 5),
    "b6PR885Rgb8": ("Learn Chess Notation - The Language of Chess! How to Read & Write Chess Moves! Basics for Beginners", "Chess Talk", 11),
    "wdwxErflrY0": ("7 Tips for Better Time Management in Chess", "Kamryn", 10),
    "u8MKyE9Qt8I": ("Chess Tips: How To Make a Plan", "GothamChess", 11),
    "lc4eh5gqIn4": ("This Is Your Worst Piece | Chess Middlegame Strategy", "Kamryn", 13),
    "IyCwrtM3BSk": ("When To Trade Pieces In Chess? [And When Not To]", "Remote Chess Academy", 11),
    "BVYZh6LZTd8": ("How To Win a Won Chess Game - Vital Advantage Conversion Strategies and Techniques", "Coach Kestony", 9),
    "Q0JWBcmVHsQ": ("Knight Endgames Crash Course - Tips and Tricks For Using Knights", "Chess Vibes", 13),
    "VJ3eB6_Ol24": ("Chess Endgame: Rook Pawn + Bishop of Wrong Color", "ChessNetwork", 3),
    "WFwuuR60o3k": ("Chess Lesson # 64: Queen vs Pawn on the 7th Rank | Fundamental Chess Endgame", "NM Robert Ramirez", 13),
    "Sf4DzGWYR7U": ("ROOK vs PAWN! Can you win?", "Remote Chess Academy", 6),
    "FKWgi4N2CJ8": ("Clearance Sacrifice in Chess | Chess Tactics", "ChessKid", 4),
    "0ehLrDd2pn4": ("4 Levels of INTERFERENCE (Chess Tactic)", "Chess Vibes", 16),
    "Bw8VIZGhfgI": ("Chess Tactics: X Ray", "thechesswebsite", 8),
    "L9B9mQO-CvI": ("Chess Lesson # 45: Desperado Chess Tactic", "NM Robert Ramirez", 7),
    "q5xDT62LrQE": ("This Tactic Is So Much Fun - Windmill Chess Tactic - Concepts + Examples", "Chess Vibes", 14),
    "yfHdvxgBiDk": ('What Is "Zugzwang" In Chess?', "Chess Vibes", 5),
    "5UdQGKpxM94": ("The Principle of Two Weaknesses", "agadmator's Chess Channel", 15),
    "4hQIKlwW1x4": ("Chess Tips: The Initiative", "GothamChess", 15),
    "C81vrCD0RcA": ("Chess Calculation is Hard UNTIL You Learn These 6 Rules", "Remote Chess Academy", 14),
}


def q(question, right, *wrong):
    return {"q": question, "options": [right, *wrong], "answer": 0}


def puzzles(themes, count, max_rating):
    return {"type": "puzzles", "themes": themes, "count": count, "maxRating": max_rating}


COURSES = [
    {
        "id": "b-thinking", "level": "Beginner", "title": "Think Before You Move",
        "description": "A simple thinking routine: look for checks, captures and threats, blunder-check, read notation and use your clock.",
        "lessons": [
            ("b-cct", "3nauCob1ZMQ", "A thinking routine for every move", puzzles(["hangingPiece", "fork"], 5, 1100), {
                "summary": [
                    "Before every move, list the forcing moves first: checks, then captures, then threats. Forcing moves limit your opponent's replies, so they are the easiest to calculate.",
                    "Do it for both sides: what checks, captures and threats does your opponent have? Their best forcing move is often the danger you must stop.",
                    "A move that comes with a threat (attacks a piece, threatens mate) keeps the initiative because your opponent has to answer it.",
                    "With kings castled on opposite sides, forcing moves against the king matter most: whoever attacks first with checks and threats often wins the race.",
                    "Forcing moves aren't always best, but checking them first means you rarely miss a tactic for either side.",
                ],
                "keyIdea": "Look at every check, capture and threat, for both sides, before choosing a move.",
                "exam": [
                    q("In what order does the CCT method look at moves?", "Checks, then captures, then threats", "Threats, then quiet moves, then checks", "Pawn moves first, then pieces", "Only captures"),
                    q("Why look at forcing moves first?", "They limit the opponent's replies, so they're easiest to calculate", "They are always the best move", "They save time on the clock no matter what", "They never lose material"),
                    q("Whose checks, captures and threats should you look at?", "Both yours and your opponent's", "Only yours", "Only your opponent's", "Only the queen's"),
                    q("What does a move 'with a threat' do?", "Forces the opponent to respond, keeping the initiative", "Lets the opponent choose freely", "Always wins the game at once", "Ends your turn twice"),
                ],
            }),
            ("b-blunders", "tis2YH_-pKs", "The blunder check", puzzles(["hangingPiece"], 5, 1000), {
                "summary": [
                    "A blunder is a move that throws away material or the game, usually because we didn't look at what our opponent can do next.",
                    "Blunder check: when you've chosen a move, imagine it on the board and ask: what are all my opponent's checks, captures and threats now?",
                    "Look especially at the square your piece is moving to and the pieces it stops defending when it leaves.",
                    "Count attackers and defenders on any piece that can be taken. If they can take it for free, find another move.",
                    "Make it a habit for every move, not just when the position looks dangerous. Most blunders happen in quiet positions.",
                ],
                "keyIdea": "Before you touch a piece, imagine the move made and check every reply your opponent has.",
                "exam": [
                    q("What is a blunder check?", "Imagining your move made, then looking for the opponent's checks, captures and threats", "Asking the opponent if the move is good", "Playing the first move you see", "Only checking moves with the queen"),
                    q("When should you do a blunder check?", "Before every move", "Only when you are losing", "Only in the endgame", "Only after the opponent blunders"),
                    q("A piece that moves can stop defending something. What should you check?", "What that piece was defending before it moved", "Nothing, defenders don't matter", "Only the king's safety", "Only pawns"),
                    q("An enemy piece attacks your knight twice and you defend it once. What happens if they capture?", "You lose material", "Nothing, it's even", "You win material", "The knight can't be captured"),
                ],
            }),
            ("b-notation", "b6PR885Rgb8", "Reading chess notation", puzzles(["mateIn1"], 4, 900), {
                "summary": [
                    "Files are the columns a to h, ranks are the rows 1 to 8, so every square has a name like e4 or g7 (file first, then rank).",
                    "Pieces have capital letters: K king, Q queen, R rook, B bishop, N knight. Pawns have no letter: e4 means a pawn moves to e4.",
                    "x means a capture (Nxf7, exd5), + means check, # means checkmate, = shows promotion (e8=Q).",
                    "Castling is O-O on the king's side and O-O-O on the queen's side.",
                    "If two identical pieces can reach the same square, add the file or rank they come from: Nbd2 or R1e2.",
                ],
                "keyIdea": "A move is written as piece letter + square (Nf3); pawns use only the square (e4).",
                "exam": [
                    q("What does Nf3 mean?", "A knight moves to f3", "A king moves to f3", "A pawn captures on f3", "The f3 pawn promotes"),
                    q("What does the # symbol mean?", "Checkmate", "Check", "Capture", "Castling"),
                    q("How is castling on the queen's side written?", "O-O-O", "O-O", "K-Q", "Kc1#"),
                    q("Two knights (on b1 and f3) can both go to d2. How do you write the b1 knight's move?", "Nbd2", "Nd2", "N1d2b", "Kd2"),
                ],
            }),
            ("b-clock", "wdwxErflrY0", "Using your clock well", puzzles(["mateIn1", "fork"], 5, 1000), {
                "summary": [
                    "Set rough time goals for the game: for example, how much time you want left after the opening and at move 20.",
                    "Glance at the clock regularly, yours and your opponent's, so time trouble never surprises you.",
                    "Play forced moves quickly (only legal move, obvious recaptures). Spend time on critical moments where the plan changes.",
                    "Notice your time-waster moves: long thinks over two equal moves, or re-checking lines you already calculated.",
                    "Think on your opponent's time: plan and calculate while they move, then use your own time to double-check.",
                ],
                "keyIdea": "Spend time on critical moments, play forced moves quickly, and keep an eye on both clocks.",
                "exam": [
                    q("Which moves should you play quickly?", "Forced moves such as obvious recaptures", "Every move in the middlegame", "Moves in complicated positions", "Moves where you're unsure"),
                    q("Where should you spend most of your time?", "Critical moments where the plan or result can change", "The first three opening moves", "Moves with only one legal option", "Resigning"),
                    q("What can you do while your opponent is thinking?", "Plan and calculate your next moves", "Nothing useful", "Move pieces in your head on their board", "Stop the clock"),
                    q("Why check your opponent's clock too?", "Their time trouble changes how you should play", "It's required by the rules", "It makes your clock run slower", "To distract them"),
                ],
            }),
        ],
    },
    {
        "id": "i-middlegame", "level": "Intermediate", "title": "Middlegame Plans",
        "description": "What to do after the opening: making a plan, improving your worst piece, trading at the right moment and converting an advantage.",
        "lessons": [
            ("i-plan", "u8MKyE9Qt8I", "How to make a plan", puzzles(["advantage"], 4, 1500), {
                "summary": [
                    "A plan starts from the position: look at pawn structure, weak squares, open files and where the kings are.",
                    "Tactical plans aim at concrete targets: a weak king, an undefended piece, a pinned piece.",
                    "Attack on the side of the board where you have more space or where your pawn chain points.",
                    "Positional plans improve your position slowly: put pieces on their best squares, take open files, create weaknesses.",
                    "Pawn moves change the structure for good, so use them with purpose (open a file, gain space, fix a weakness). The best plans join strategy and tactics.",
                ],
                "keyIdea": "Read the position (pawns, weaknesses, kings), pick a target, and move every piece toward it.",
                "exam": [
                    q("What should a plan be based on?", "Features of the position: pawn structure, weaknesses, open files, king safety", "The move you played last game", "Moving every piece once", "Whatever the opponent did last"),
                    q("Where should you usually attack?", "Where you have more space or where your pawns point", "Always on the queenside", "Where the opponent is strongest", "Nowhere, just wait"),
                    q("What's special about pawn moves?", "They can't go back, so they change the structure permanently", "They can be taken back next move", "They don't matter in the middlegame", "They are always attacking moves"),
                    q("What's an example of a positional plan?", "Putting a rook on an open file", "Giving a random check", "Moving the king to the centre in the middlegame", "Trading your best piece for a pawn"),
                ],
            }),
            ("i-worst", "lc4eh5gqIn4", "Improve your worst piece", puzzles(["quietMove"], 4, 1600), {
                "summary": [
                    "When you don't know what to do, find your worst-placed piece and improve it.",
                    "A checklist for a bad piece: does it have few safe squares? Is it blocked by its own pawns? Is it doing no job (not attacking or defending anything)?",
                    "Typical bad pieces: a bishop behind its own pawns, a knight on the rim, a rook on a closed file, a passive queen.",
                    "Fix it by rerouting it to a better square, opening lines for it, or trading it for a good enemy piece.",
                    "Use the same checklist on your opponent: keep their worst piece bad and avoid trading it off for them.",
                ],
                "keyIdea": "If you have no clear plan, find your worst piece and give it a better job.",
                "exam": [
                    q("What's a sign of a badly placed piece?", "It has few safe squares and no job to do", "It is defended by a pawn", "It's in the centre", "It was the last piece moved"),
                    q("Which is typically a bad bishop?", "One blocked by its own pawns on its colour", "One on a long open diagonal", "One pinning a knight", "One that has just captured"),
                    q("Which is NOT a way to improve a bad piece?", "Leaving it where it is forever", "Rerouting it to a better square", "Opening lines for it", "Trading it for a good enemy piece"),
                    q("What should you do about your opponent's worst piece?", "Keep it bad and avoid trading it off", "Trade your best piece for it", "Ignore it completely", "Help it get active"),
                ],
            }),
            ("i-trades", "IyCwrtM3BSk", "When to trade pieces", puzzles(["advantage", "capturingDefender"], 4, 1500), {
                "summary": [
                    "Trade when you're ahead in material: fewer pieces left means your extra material counts more.",
                    "Trade when you're under attack: every swap removes an attacker.",
                    "Trade your bad pieces for their good ones, and trade off a defender of something you want to win.",
                    "Avoid trades when you're behind, when you're attacking, or when the trade improves your opponent's position (for example, a recapture that fixes their pawns or opens a file for them).",
                    "Before trading, compare piece activity and pawn structure after the swap, not just the material.",
                ],
                "keyIdea": "Trade when ahead, when defending, or to remove a key defender; avoid trades that help your opponent.",
                "exam": [
                    q("You're a piece up. Should you trade pieces?", "Yes, fewer pieces makes your extra piece count more", "No, never trade when ahead", "Only trade pawns", "Only if you're short of time"),
                    q("You're attacking the king. What about trades?", "Usually avoid them, they remove attackers", "Trade every piece you can", "Trade your queen first", "It never matters"),
                    q("What's a good reason to trade a piece?", "To remove a defender of something you want to win", "Because the piece looks nice", "To give the opponent an open file", "To fix your own pawn structure badly"),
                    q("Besides material, what should you compare before trading?", "Piece activity and pawn structure afterwards", "The number of moves played", "The colour of the pieces", "Nothing else"),
                ],
            }),
            ("i-convert", "BVYZh6LZTd8", "Winning a won game", {
                "type": "game", "fen": "r5k1/pp3ppp/2p5/8/3P4/2P5/PP3PPP/R3R1K1 w - - 0 25", "side": "w", "elo": 1600, "coach": "generic",
                "goal": "You're a rook up. Take the open file, stop counterplay, trade the other rook and push your extra pawns home."}, {
                "summary": [
                    "A winning position still has to be won. Conversion is a technique: improve slowly, take no risks, keep control.",
                    "First stop counterplay: secure your king, cover entry squares, and don't let the opponent get active pieces or checks.",
                    "Trade pieces (not pawns) when you're ahead in material. Fewer pieces means fewer chances for the opponent.",
                    "Rubinstein's games show the method: put every piece on its best square, then break through on the side where you're stronger.",
                    "Don't rush: if there's no forced win, the safe improving move is usually better than a speculative attack.",
                ],
                "keyIdea": "When winning: prevent counterplay first, trade pieces, then convert slowly and safely.",
                "exam": [
                    q("What comes first when converting an advantage?", "Stopping the opponent's counterplay", "Attacking at any cost", "Trading all the pawns", "Offering a draw"),
                    q("When ahead in material, what should you trade?", "Pieces rather than pawns", "Pawns rather than pieces", "Nothing at all", "Only your king"),
                    q("Why don't you need to rush in a won position?", "The advantage stays; a slow safe plan wins with less risk", "Because the clock stops", "Because the opponent can't move", "Rushing is always best"),
                    q("Which player's games are a classic model of technique?", "Akiba Rubinstein", "Paul Morphy only in blitz", "Nobody plays endgames", "Only engines"),
                ],
            }),
        ],
    },
    {
        "id": "i-endings", "level": "Intermediate", "title": "Endgame Essentials II",
        "description": "Knight endings, the wrong-coloured bishop draw, queen against a pawn on the seventh and rook against pawn.",
        "lessons": [
            ("i-knightend", "Q0JWBcmVHsQ", "Knight endgames", puzzles(["knightEndgame"], 4, 1600), {
                "summary": [
                    "Knight endgames are like pawn endgames: the side with the more active king and the better pawns usually wins.",
                    "A knight is a short-range piece. It struggles against passed pawns far apart on both wings.",
                    "Knights fork. In the endgame, watch for forks of king and pawn or king and knight, especially after a pawn promotes.",
                    "A knight in front of a passed pawn is a good blockader. A knight can stop a pawn more easily when it's not a rook pawn.",
                    "Pawn grabbing with the knight can work, but count tempi: the knight takes time to come back.",
                ],
                "keyIdea": "In knight endings, king activity and passed pawns decide; knights hate pawns far apart on both wings.",
                "exam": [
                    q("Knight endgames are most similar to which endgames?", "Pawn endgames", "Queen endgames", "Opening theory", "Rook vs rook with no pawns"),
                    q("What's hard for a knight?", "Stopping passed pawns far apart on both wings", "Forking a king and a pawn", "Blocking a single pawn", "Moving to the centre"),
                    q("What tactic should you always watch for with knights?", "Forks", "Castling", "En passant", "Stalemate only"),
                    q("Why is grabbing pawns with the knight risky?", "The knight needs many moves to come back", "Knights can't capture pawns", "It's against the rules", "Pawns are worth more than knights"),
                ],
            }),
            ("i-wrongbishop", "VJ3eB6_Ol24", "The wrong-coloured bishop", {
                "type": "game", "fen": "7k/8/5K1P/8/8/8/4B3/8 b - - 0 1", "side": "b", "elo": 3000, "coach": "endgame",
                "goal": "You're Black. White's light-squared bishop can't control h8: keep your king in the corner and hold the draw."}, {
                "summary": [
                    "King, bishop and rook pawn (a- or h-pawn) against a lone king is often only a draw.",
                    "It's a draw when the bishop doesn't control the promotion square (the 'wrong' colour) and the defending king reaches the corner.",
                    "Example: an h-pawn promotes on h8, a dark square. A light-squared bishop can never drive the king out of h8, and the defender just shuffles between h8 and g8 (or h7).",
                    "With the right-coloured bishop, or with any other pawn, the extra bishop and pawn normally win.",
                    "Know this before trading into it: a whole extra bishop can be worth nothing here.",
                ],
                "keyIdea": "Rook pawn + bishop that can't cover the corner = draw if the defending king gets to the corner.",
                "exam": [
                    q("Which pawns can give the 'wrong bishop' draw?", "Rook pawns (a- and h-pawns)", "Centre pawns", "Any doubled pawn", "Only knight pawns"),
                    q("When is the bishop the 'wrong colour'?", "When it can't control the promotion square", "When it's dark-squared", "When it's light-squared", "When it's on the back rank"),
                    q("Where must the defending king go to draw?", "The promotion corner", "The centre", "The opposite corner", "Next to the bishop"),
                    q("h-pawn promoting on h8 (dark square) with a light-squared bishop: what's the result if Black's king reaches h8?", "Draw", "White wins easily", "Black wins", "White wins only with a queen sacrifice"),
                ],
            }),
            ("i-qvp", "WFwuuR60o3k", "Queen against a pawn on the seventh", {
                "type": "game", "fen": "Q7/8/8/8/8/8/3pk3/7K w - - 0 1", "side": "w", "elo": 3000, "coach": "endgame",
                "goal": "Stop the d-pawn: check or pin until the black king has to stand in front of its pawn, bring your king one step closer each time, then win the pawn and mate."}, {
                "summary": [
                    "Queen against a pawn on the seventh rank normally wins: the queen gives checks and pins until the enemy king has to block its own pawn.",
                    "Zig-zag method: each time the king steps in front of the pawn, you gain one free move to bring your own king closer. Repeat until you win the pawn.",
                    "Exception 1, rook pawn: the defending king hides in the corner and if you take away its moves it's stalemate, so it's usually a draw unless your king is already close.",
                    "Exception 2, bishop pawn: the defender can go to the corner too, because capturing the pawn would give stalemate. Again usually a draw unless your king is near.",
                    "If your king is already close (in the 'winning zone'), even the rook and bishop pawn cases can be won with mating ideas.",
                ],
                "keyIdea": "Zig-zag checks force the king in front of its pawn; use each free tempo to bring your king closer.",
                "exam": [
                    q("What is the zig-zag method's goal?", "Force the enemy king to stand in front of its own pawn", "Promote your own pawn", "Trade queens", "Stalemate the opponent"),
                    q("What do you do with the free move you gain?", "Bring your king one step closer", "Move the queen back to its start square", "Resign", "Push a pawn on the other wing"),
                    q("Which pawns are the usual exceptions (often a draw)?", "Rook pawns and bishop pawns", "Centre pawns and knight pawns", "Only doubled pawns", "There are no exceptions"),
                    q("Why can a bishop pawn be a draw?", "The defending king can go to the corner because taking the pawn would be stalemate", "The queen can't check diagonally", "Bishop pawns promote faster", "The rules forbid it"),
                ],
            }),
            ("i-rvp", "Sf4DzGWYR7U", "Rook against pawn", puzzles(["rookEndgame"], 4, 1600), {
                "summary": [
                    "Rook against a lone pawn is usually a win if your king can reach the pawn's path in time; if the pawn is far advanced with its king supporting it, it can be a draw.",
                    "Cut the enemy king off with your rook along a rank or file so it can't support its pawn.",
                    "Count moves: who gets there first, your king to the pawn or the pawn to the promotion square?",
                    "Checking the king from behind or the side can gain the tempo you need, and sometimes you must give checks to drive the king back before approaching.",
                    "Réti's famous study shows that one precise rook move (gaining a tempo) can turn a draw into a win.",
                ],
                "keyIdea": "Cut off the enemy king and count tempi; one well-timed rook check can win the race.",
                "exam": [
                    q("What does cutting off the king mean?", "Using the rook to block the king from crossing a rank or file", "Trading the king", "Moving your king to the corner", "Checkmating immediately"),
                    q("When can rook vs pawn be a draw?", "When the pawn is far advanced and its king supports it", "Never", "Always", "Only if it's a centre pawn"),
                    q("What should you count in these endings?", "Tempi: who arrives first", "The number of captured pieces", "How many moves have been played", "The rating difference"),
                    q("Who composed the classic study shown in the lesson?", "Richard Réti", "Bobby Fischer", "Magnus Carlsen", "José Capablanca"),
                ],
            }),
        ],
    },
    {
        "id": "s-tactics", "level": "Skilled", "title": "Advanced Tactics",
        "description": "Tactics beyond forks and pins: clearance, interference, X-ray, desperado and the windmill.",
        "lessons": [
            ("s-clearance", "FKWgi4N2CJ8", "The clearance sacrifice", puzzles(["clearance"], 4, 2000), {
                "summary": [
                    "A clearance sacrifice gives up a piece (often with tempo) to empty a square, file or diagonal for another piece.",
                    "The sacrificed piece is in the way: once it's gone, a stronger piece can use the line or square it was blocking.",
                    "Clearance often comes with a check or a capture so the opponent has no time to react.",
                    "In positions with opposite-coloured bishops, clearing a diagonal for your bishop can make an attack on the king unstoppable.",
                    "Ask: which of my pieces is blocking a better piece? Can I move it away with a threat?",
                ],
                "keyIdea": "Move or sacrifice a piece that's in the way so a stronger piece can use the square or line.",
                "exam": [
                    q("What is a clearance sacrifice?", "Giving up a piece to free a square or line for another piece", "Trading queens to clear the board", "Moving the king to clear the back rank", "Promoting a pawn"),
                    q("Why is clearance often done with a check or capture?", "So the opponent has no time to react", "Because the rules require it", "To lose material on purpose", "It never is"),
                    q("What question helps you spot clearance ideas?", "Which of my pieces is blocking a better piece?", "Which piece did I move last?", "How many pawns do I have?", "Is it my turn?"),
                    q("In which kind of position were clearance attacks shown?", "Opposite-coloured bishops in the middlegame", "Pawn endgames with no pieces", "Before any piece has moved", "Positions with only kings"),
                ],
            }),
            ("s-interference", "0ehLrDd2pn4", "Interference", puzzles(["interference"], 4, 2100), {
                "summary": [
                    "Interference puts a piece between an enemy piece and the square or piece it's defending, cutting the connection.",
                    "It works best against long-range pieces (rooks, bishops, queens) defending along a line.",
                    "The interfering piece is often sacrificed: if it's taken, the defence is broken anyway, and if it isn't, the line stays blocked.",
                    "Typical targets: a rook defending the back rank, a bishop guarding a promotion square, two rooks protecting each other.",
                    "Look for lines connecting an enemy defender to what it defends, then ask what piece can land on that line.",
                ],
                "keyIdea": "Block the line between a defender and what it protects.",
                "exam": [
                    q("What does interference do?", "Blocks the line between a defender and what it protects", "Pins a piece to its king", "Forks two pieces", "Trades queens"),
                    q("Interference works best against which pieces?", "Long-range pieces: rooks, bishops and queens", "Kings", "Pawns", "Knights only"),
                    q("Why can an interfering sacrifice still work if it's captured?", "Capturing it can break the defence anyway", "Captured pieces come back", "It can't be captured", "It always gives checkmate"),
                    q("What should you look for to find interference?", "Lines connecting an enemy defender to what it guards", "Pieces on their starting squares", "Doubled pawns", "The clock"),
                ],
            }),
            ("s-xray", "Bw8VIZGhfgI", "The X-ray", puzzles(["xRayAttack"], 4, 1900), {
                "summary": [
                    "An X-ray is an attack or defence through another piece: a rook, bishop or queen acts along a line even though a piece stands in between.",
                    "X-ray attack: when the piece in between moves or is captured, your long-range piece suddenly hits what's behind it.",
                    "X-ray defence: a rook behind another rook still defends a square on that file through the enemy piece after exchanges.",
                    "X-rays matter when counting exchanges: a queen behind a rook adds an extra attacker on the same line.",
                    "Use X-rays to add pressure without a direct attack, especially on open files and long diagonals.",
                ],
                "keyIdea": "A long-range piece works through the piece in front of it: count it in every exchange on that line.",
                "exam": [
                    q("What is an X-ray?", "A long-range piece acting through another piece on the same line", "A knight jumping over pieces", "A pawn capturing backwards", "A king moving two squares"),
                    q("Which pieces can X-ray?", "Rooks, bishops and queens", "Only knights", "Only pawns", "Only kings"),
                    q("Why do X-rays matter when counting exchanges?", "The piece behind adds an extra attacker or defender", "They make captures illegal", "They end the game", "They don't matter"),
                    q("Where are X-rays most common?", "On open files and long diagonals", "Only on the back rank in the opening", "Only in pawn endgames", "Never in real games"),
                ],
            }),
            ("s-desperado", "L9B9mQO-CvI", "The desperado", puzzles(["intermezzo", "sacrifice"], 4, 1900), {
                "summary": [
                    "A desperado is a piece that's going to be lost anyway, so it sells itself as dearly as possible before it's captured.",
                    "Typical case: in a trade, instead of recapturing at once, a doomed piece takes something else first (often with check) so you come out ahead.",
                    "Desperados often appear together with in-between moves (zwischenzug) and when both sides have pieces hanging at the same time.",
                    "Calculate carefully: when several pieces are attacked, ask which of yours is lost anyway and what the most it can grab is.",
                    "Watch for your opponent's desperados too: don't assume a trade goes as planned if their attacked piece can take something first.",
                ],
                "keyIdea": "If a piece is lost anyway, make it take as much as possible on its way out.",
                "exam": [
                    q("What is a desperado?", "A doomed piece that grabs as much material as it can before being taken", "A piece that hides in the corner", "A king walk", "A pawn that can't move"),
                    q("When do desperados usually appear?", "When both sides have pieces hanging at the same time", "Only in the opening", "Only after castling", "Only in pawn endgames"),
                    q("Which idea often goes together with a desperado?", "The in-between move (zwischenzug)", "Castling queenside", "Underpromotion to a bishop", "The fifty-move rule"),
                    q("In a trade, what should you watch for?", "The opponent's attacked piece taking something else first", "Nothing, trades always go as planned", "The clock only", "Whose king is bigger"),
                ],
            }),
            ("s-windmill", "q5xDT62LrQE", "The windmill", puzzles(["discoveredCheck"], 4, 2000), {
                "summary": [
                    "A windmill is a repeated discovered check: one piece gives check, the other piece moves away, capturing something, uncovering check again, and so on.",
                    "Classic setup: a rook on the seventh rank and a bishop (or queen) giving check along a diagonal to a king on g8 or h8.",
                    "The king can only shuffle between two squares, so each turn the moving piece grabs another piece or pawn.",
                    "Remove or deflect defenders first, and make sure the opponent can't block the check or escape the cycle.",
                    "The most famous example is Torre against Lasker (1925); Fischer also used windmill ideas.",
                ],
                "keyIdea": "Repeat discovered checks so one piece can capture something every move while the king shuffles.",
                "exam": [
                    q("What is a windmill?", "Repeated discovered checks that let a piece capture every move", "A king walk across the board", "A double pawn push", "Castling twice"),
                    q("What's a classic windmill setup?", "A rook on the seventh and a bishop checking along a diagonal", "Two knights on the first rank", "All pawns on the same file", "Queens traded off"),
                    q("Why does the windmill keep working?", "The king can only shuffle between two squares while the other piece takes material", "The opponent must resign", "Checks are illegal to answer", "The board rotates"),
                    q("Which famous game is the classic windmill?", "Torre vs Lasker, 1925", "The Immortal Game, 1851", "Deep Blue vs Kasparov, 1997", "Kasparov vs Topalov, 1999"),
                ],
            }),
        ],
    },
    {
        "id": "m-thinking", "level": "Master", "title": "Thinking Like a Master",
        "description": "Zugzwang, the principle of two weaknesses, the initiative and disciplined calculation.",
        "lessons": [
            ("m-zugzwang", "yfHdvxgBiDk", "Zugzwang", puzzles(["zugzwang"], 4, 2300), {
                "summary": [
                    "Zugzwang (German: 'compulsion to move') is a position where any move makes things worse, and passing isn't allowed.",
                    "It's most common in endgames and in blocked positions where few useful moves remain.",
                    "Opposition in king and pawn endings is a zugzwang weapon: the side to move has to give way.",
                    "Create it by taking away useful waiting moves: fix pawns, control key squares, keep a spare tempo (a pawn move) for yourself.",
                    "When nothing seems to work, ask: what if it were my opponent's move? If they'd be worse off, find a way to pass the move to them (triangulation, waiting move).",
                ],
                "keyIdea": "Zugzwang: every move hurts. Take away your opponent's waiting moves and keep a spare one yourself.",
                "exam": [
                    q("What does zugzwang mean?", "Any move worsens the position, but you must move", "A draw by agreement", "A special pawn capture", "Castling through check"),
                    q("Where is zugzwang most common?", "In endgames and blocked positions", "In the first five moves", "Only in queen endgames", "Never in real games"),
                    q("How can you keep the zugzwang in your favour?", "Keep a spare tempo (a waiting move) for yourself", "Trade all pawns quickly", "Give lots of checks", "Move the king to the corner"),
                    q("Which technique passes the move to your opponent in a king ending?", "Triangulation", "Castling", "En passant", "Underpromotion"),
                ],
            }),
            ("m-twoweak", "5UdQGKpxM94", "The principle of two weaknesses", puzzles(["rookEndgame", "advantage"], 4, 2200), {
                "summary": [
                    "One weakness can usually be defended. To win, create a second weakness far from the first.",
                    "Attack the first weakness to tie the defender's pieces down, then switch to the other side of the board.",
                    "The defender can't cover both: their pieces are too slow to switch, so one weakness falls.",
                    "Weaknesses aren't only pawns: an exposed king, a weak square, or a passive piece count too.",
                    "Top-level games such as So against Mamedyarov (2022) show the method: patient pressure, then a second front.",
                ],
                "keyIdea": "One weakness can be defended, two far apart usually can't: open a second front.",
                "exam": [
                    q("What does the principle of two weaknesses say?", "Create a second weakness far from the first so the defender can't hold both", "Never attack weaknesses", "Two pawns are always better than one", "Trade queens to win"),
                    q("Why attack the first weakness first?", "To tie the defender's pieces to it", "To win it immediately every time", "To trade your rooks", "To lose a tempo on purpose"),
                    q("Which of these can count as a weakness?", "An exposed king or a weak square", "A well-protected passed pawn", "A castled king with all pawns", "A bishop on a long open diagonal"),
                    q("Where should the second weakness be?", "Far from the first, on the other side of the board", "Right next to the first", "Behind your own pawns", "It doesn't matter"),
                ],
            }),
            ("m-initiative", "4hQIKlwW1x4", "The initiative", puzzles(["exposedKing", "attraction"], 4, 2200), {
                "summary": [
                    "Having the initiative means making threats your opponent has to answer, so you decide what happens next.",
                    "Initiative isn't only checks: controlling key empty squares and creating positional threats also keep the opponent busy.",
                    "Moves that develop or improve a piece with a threat (gaining tempo) build the initiative.",
                    "X-ray pressure and quiet threats can keep the initiative going when direct attacks run out.",
                    "The initiative is temporary: use it to gain something lasting (material, a better structure, a weak king) before it fades.",
                ],
                "keyIdea": "Keep making threats your opponent must answer, then cash the initiative in for something permanent.",
                "exam": [
                    q("What does it mean to have the initiative?", "You make threats the opponent must answer", "You have more pawns", "You castled first", "Your clock has more time"),
                    q("How can a move gain a tempo?", "By improving a piece while making a threat", "By moving a piece back", "By offering a draw", "By moving the king twice"),
                    q("Is the initiative permanent?", "No, it fades, so convert it into something lasting", "Yes, it lasts all game", "Only in the endgame", "Only with queens on the board"),
                    q("Besides checks, what can keep the initiative?", "Controlling key empty squares and positional threats", "Doing nothing", "Trading every piece", "Pushing the h-pawn without reason"),
                ],
            }),
            ("m-calc", "C81vrCD0RcA", "Disciplined calculation", puzzles(["veryLong"], 4, 2200), {
                "summary": [
                    "Calculation isn't about seeing as deep as possible: it's about calculating the right moves in the right order.",
                    "Start with candidate moves, beginning with the forcing ones (checks, captures, threats).",
                    "For each line, look for the opponent's best reply, especially their forcing replies, not the one you hope for.",
                    "Stop when the position is quiet and evaluate it (material, king safety, activity) instead of calculating forever.",
                    "Visualise clearly: keep track of where every piece is at the end of the line, and double-check the final position before playing the first move.",
                ],
                "keyIdea": "Pick candidates, check the opponent's best replies, stop at quiet positions and evaluate.",
                "exam": [
                    q("Which candidate moves should you consider first?", "Forcing moves: checks, captures and threats", "The quietest moves", "King moves only", "Moves you played last game"),
                    q("Which opponent reply should you assume?", "Their best reply, especially forcing ones", "The reply you hope for", "Whatever the engine played yesterday", "A random legal move"),
                    q("When should you stop calculating a line?", "When the position is quiet and can be evaluated", "Only after 20 moves", "Never", "As soon as you see a capture"),
                    q("What should you do before playing the first move of a long line?", "Double-check the final position and the pieces' locations", "Play it immediately", "Ask for a draw", "Calculate a different line"),
                ],
            }),
        ],
    },
]

structure = json.load(open("data/course-structure.json", encoding="utf8"))
videos = json.load(open("data/videos.json", encoding="utf8"))
new_ids = {c["id"] for c in COURSES}
structure["courses"] = [c for c in structure["courses"] if c["id"] not in new_ids]
# insert each new course after the last course of its level, so levels stay grouped
for c in COURSES:
    entry = {"id": c["id"], "level": c["level"], "title": c["title"], "description": c["description"], "lessons": []}
    for lid, vid, title, practice, text in c["lessons"]:
        entry["lessons"].append({"id": lid, "video": vid, "title": title, "practice": practice})
        t, a, m = V[vid]
        videos[vid] = {"title": t, "author": a, "minutes": m}
        json.dump({"title": title, **text, "basis": "chapters"}, open(f"data/lessons/{lid}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    last = max(i for i, x in enumerate(structure["courses"]) if x["level"] == c["level"])
    structure["courses"].insert(last + 1, entry)
json.dump(structure, open("data/course-structure.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(videos, open("data/videos.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("added", sum(len(c["lessons"]) for c in COURSES), "lessons in", len(COURSES), "courses")
