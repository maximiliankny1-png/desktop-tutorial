"""v1.7.4: the 16 v1.7 lessons that were written from each video's chapters ("basis": "chapters", YouTube blocked
transcript downloads on 6 Dec 2026) re-checked against their transcripts on 7 Dec 2026 (youtube-transcript-api 1.2.5,
all 16 downloaded). Wrong or invented points were rewritten to what the video actually teaches; lessons that matched
were left as they were. Every one of the 16 now carries "basis": "transcript" and "checked": "2026-12-07".
Run once: python scripts/recheck-v17-lessons.py, then node --experimental-strip-types scripts/build-courses.ts."""
import json, os
D = os.path.join(os.path.dirname(__file__), "..", "data", "lessons")

def q(question, right, *wrong):
    return {"q": question, "options": [right, *wrong], "answer": 0}

FIX = {
 # video: 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2; 6.Bc3? Bb4 7.Qd2 Bxc3 8.Qxc3?? Qc1#; the right move is 6.Nc3!
 "b-englund": {
   "keyIdea": "Against the Englund Gambit, after 5...Qxb2 don't play 6.Bc3?: 6...Bb4! and 8.Qxc3?? Qc1# is mate. 6.Nc3! is the answer.",
   "summary": [
   "The Englund Gambit (1.d4 e5) gives a pawn to drag White into tricky, unfamiliar positions. The video calls it dubious for Black (the Budapest, 1...Nf6 2.c4 e5, is the better try).",
   "The trap line: 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2. Up to here White has played well; the queen on b2 now hits the rook on a1.",
   "The natural 6.Bc3?, defending a1 and hitting the queen, is the mistake: 6...Bb4! pins the bishop, and after 7.Qd2 Bxc3 8.Qxc3?? Qc1# it's mate.",
   "The right move is 6.Nc3!: it defends nothing directly, but after ...Bb4 White plays Rb1, chases the queen to a3 and gets a strong attack with Nd5.",
   "Traps work because the losing move looks natural: before 'winning a tempo' on the queen, check every check and pin the opponent has."],
   "exam": [
   q("What is the Englund Gambit's first move for Black against 1.d4?", "1...e5", "1...d5", "1...Nf6", "1...f5"),
   q("In the trap line, what does Black's queen take on move 5?", "The b2 pawn", "The e5 pawn", "The f2 pawn", "The rook on a1"),
   q("Which White move walks into the trap?", "6.Bc3", "6.Nc3", "6.e3", "6.g3"),
   q("What is White's best answer to 5...Qxb2?", "6.Nc3", "6.Bc3", "6.Qd2", "6.Bxe5")]},
 # video: 4.e3? Bb4+ 5.Bd2 dxe3; best is 6.fxe3 (Black regains the pawn with ...Qh4+ g3 Qe4); 6.Bxb4? exf2+ 7.Ke2 fxg1=N+! 8.Rxg1 Bg4+ wins the queen
 "b-laskertrap": {
   "keyIdea": "In the Albin Countergambit, 4.e3? and 6.Bxb4? lose to 6...exf2+ 7.Ke2 fxg1=N+!, and after 8.Rxg1 Bg4+ the queen falls.",
   "summary": [
   "The Albin Countergambit (1.d4 d5 2.c4 e5) answers the Queen's Gambit with a counter-gambit; after 3.dxe5 d4 the pawn on d4 takes c3 away from White's knight.",
   "Challenging the d4 pawn with 4.e3? is already a step in the wrong direction: 4...Bb4+ 5.Bd2 dxe3! ignores the attack on the bishop.",
   "If White grabs 6.Bxb4?, then 6...exf2+ 7.Ke2 (the only way to keep the queen guarded) fxg1=N+! promotes to a knight with check, and after 8.Rxg1 Bg4+ wins the queen.",
   "Under-promotion is rare but real: promoting to a queen would allow Qxd8+ first, while the knight comes with check.",
   "White's best try after 5...dxe3 is to recapture at once with 6.fxe3; Black still wins the pawn back with ...Qh4+ g3 Qe4, hitting the rook and the loose pawns."],
   "exam": [
   q("Which opening contains the Lasker Trap?", "The Albin Countergambit", "The Queen's Gambit Declined", "The Slav Defence", "The London System"),
   q("Which White move starts the trouble?", "4.e3", "4.Nf3", "4.a3", "4.g3"),
   q("What does Black promote to with check?", "A knight", "A queen", "A rook", "A bishop"),
   q("After 5...dxe3, what is White's best move?", "6.fxe3, recapturing at once", "6.Bxb4", "6.Qa4+", "6.Nf3")]},
 # video: the pin, absolute vs relative, Q/B/R pin, "put pressure on the pinned piece", escaping (Ng5+, h3 + g4), a pinned piece doesn't protect
 "b-pin": {"summary": [
   "A pin: two enemy pieces stand on one line and your queen, rook or bishop attacks the front one, so it can't (or shouldn't) move.",
   "Absolute pin: the piece behind is the king, so the pinned piece can't legally move at all.",
   "Relative pin: the piece behind is valuable (often the queen); moving is legal, but you lose what's behind it.",
   "Don't rush to take the pinned piece: put pressure on it ('PP on the PP'), for example with a pawn, and it often falls with interest.",
   "A pinned piece doesn't really defend anything: a pawn pinned to its king can't recapture, which can set up a mate.",
   "Getting out of a pin: move away with check (like Ng5+), or ask the bishop with h3 and block with g4, sometimes trapping it."],
   "exam": [
   q("What is an absolute pin?", "A pin against the king: the piece can't legally move", "A pin against the queen", "Any pin by a queen", "A pin that can be broken"),
   q("Which pieces can pin?", "Bishops, rooks and queens", "Only knights", "Kings and pawns", "Only the queen"),
   q("What does 'put PP on the PP' mean?", "Put pressure on the pinned piece", "Push pawns past the pin", "Play passively when pinned", "Promote a pawn"),
   q("Why can a pinned pawn fail to defend?", "Capturing would expose its king, so it can't recapture", "Pawns never defend", "It can only move forward", "It's always attacked twice")]},
 # video: GM Smirnov's ten patterns
 "b-endprinciples": {
   "keyIdea": "Ten patterns: staircase mate, no stalemates, push or create passed pawns, active king, cut the king off, opposition, rooks behind passers.",
   "summary": [
   "The staircase mate: with two heavy pieces, cut the king off and give alternate checks; if the king attacks a rook, move it far away first.",
   "Avoid stalemate when you're far ahead: even Magnus Carlsen once stalemated a completely winning ending.",
   "The 3P rule: push passed pawns. No passed pawn? Pick the pawn most likely to become one and prepare its advance step by step; two connected passed pawns are almost unstoppable.",
   "Activate your king like a knight: bring it to the centre and attack with it. The flip side: cut off the opponent's king with a rook.",
   "In king and pawn endings, win the opposition instead of pushing the pawn too early; opposite-coloured bishops are drawish because the defender builds a fortress on his colour.",
   "Rooks belong behind passed pawns, yours or the opponent's. Queen against a pawn on the seventh: zigzag checks force the king in front of its pawn, then bring your king closer."],
   "exam": [
   q("What should the king do in the endgame?", "Become active and head to the centre, like a knight", "Stay in the corner", "Hide behind pawns", "Only move when in check"),
   q("Where do rooks belong in relation to passed pawns?", "Behind them", "In front of them", "Beside them", "On the back rank"),
   q("Why watch out for stalemate when winning?", "A stalemate is a draw, not a win", "Stalemate loses the game", "It only matters in blitz", "Stalemate gives the opponent a queen"),
   q("Why are opposite-coloured bishop endings often drawn?", "The defender can build a fortress on his bishop's colour", "Bishops can't move in endgames", "Both kings are stalemated", "Pawns can't promote")]},
 # video adds 7...Ke6 8.Nc3 and the Traxler (4...Bc5, met by Bxf7+)
 "b-friedliver": {"summary": [
   "The Fried Liver comes from the Two Knights Defense: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5, with knight and bishop both hitting f7 (against 3...Bc5, Ng5 just loses the knight to the queen).",
   "After 4...d5 5.exd5 the natural 5...Nxd5? is the mistake: 6.Nxf7! Kxf7 7.Qf3+ drags the king to e6.",
   "After 7...Ke6 White adds pressure on the pinned d5 knight with 8.Nc3, then castles and breaks with d4: in practice White wins most of these games.",
   "As Black, the main line is 5...Na5, hitting the bishop (6.Bb5+ c6): Black gives a pawn for fast development.",
   "Black's sharpest counter is the Traxler, 4...Bc5: don't take on f7 with the knight (...Bxf2+ follows), take with the bishop, Bxf7+, and keep a safe extra pawn."],
   "exam": [
   q("Which square do White's knight and bishop target in the Fried Liver?", "f7", "e5", "d5", "h7"),
   q("After 4...d5 5.exd5, which recapture allows the Fried Liver sacrifice?", "5...Nxd5", "5...Na5", "5...Qxd5", "5...b5"),
   q("What does 6.Nxf7 Kxf7 7.Qf3+ achieve?", "It drags Black's king into the open", "It wins a rook at once", "It forces a queen trade", "It castles White's king"),
   q("How should White answer the Traxler, 4...Bc5?", "Bxf7+, taking with the bishop", "Nxf7, forking queen and rook", "Resign", "Qf3")]},
 # video (Gotham): square, opposition, rook pawns, outflanking, shouldering, distant opposition, breakthroughs; no outside passer
 "b-kpbasics": {
   "title": "Outflanking, shouldering and distant opposition",
   "keyIdea": "Escort the pawn with your king, outflank and shoulder the enemy king, and use distant opposition when the kings are far apart.",
   "summary": [
   "The rule of the square: if the defending king can step into the square of the pawn, it catches it.",
   "King and pawn against king: the king leads, never beside or behind its pawn; the defender draws by staying in front of the pawn, and a rook pawn is almost always a draw.",
   "Outflanking: when the kings face each other, the attacker steps around the side to reach the key squares.",
   "Shouldering: use your king to body the enemy king away from where it wants to go, even before you push.",
   "Distant opposition: kings on the same file with three squares between them; taking it from far away can decide a race to the pawns.",
   "Breakthroughs: pawns can win on their own too, so before you trade into a pawn ending, check whether the opponent has a pawn break."],
   "exam": [
   q("What does the rule of the square tell you?", "Whether the king can catch a passed pawn", "Which squares a bishop controls", "Where to castle", "How many moves to checkmate"),
   q("How does the defender usually draw king and pawn vs king?", "By staying in front of the pawn", "By attacking the pawn from behind", "By running to the corner of the other side", "By moving next to the pawn"),
   q("What is 'shouldering'?", "Using your king to block the enemy king's path", "Pushing two pawns side by side", "Trading into a rook ending", "Checking with the queen"),
   q("What is distant opposition?", "Kings on the same file with three squares between them", "Kings on opposite corners", "Two kings side by side", "A king far from its pawns")]},
 # video: the seven Nakamura tips, including "simplify when you're up material or down on time"
 "i-blitz": {"summary": [
   "Never give up in blitz: the clock and the opponent's mistakes give you chances in lost positions; make them actually find the mate.",
   "Don't assume when premoving: hustlers play unexpected moves on purpose, so only premove when you're sure it's safe.",
   "Avoid long main-line theory; Nakamura picks sidelines (like 1.b3 or Nc3 against the Sicilian) to get opponents out of their preparation.",
   "Be a troublemaker: keep the position complex and make threats instead of simplifying, so the opponent has to find good moves quickly.",
   "Spend time only in critical positions where a forced win may be near; play the rest within seconds. Up material or short of time? Trade pieces: simple positions are fast to play.",
   "If you catch yourself talking to your mouse, stop and take a break before your rating drops."]},
 # video: a real opposite-castling Sicilian; key point is to make contact at once (g6!), every tempo counts
 "i-oppcastle": {"summary": [
   "When the kings castle on opposite sides, both sides can push pawns at the enemy king without weakening their own.",
   "It's a race: whoever makes contact first usually wins, so every move counts and a single wasted tempo can lose the game.",
   "Make contact as fast as possible: instead of preparing with h5 and Rg1, the strong move in the game was g6 at once, offering the pawn to open lines.",
   "The defender can keep files closed by not taking (for example ...Kh8 hiding behind the attacking pawn): bring rooks to the g-file anyway.",
   "Finish with sacrifices that remove the king's last defenders (Rxg7!, Nd5!) and look at checks first to find the mate."],
   "exam": [
   q("Why are pawn storms safer with opposite-side castling?", "Pushing pawns doesn't weaken your own king", "Pawns can't be captured", "It forces a queen trade", "The kings are already safe"),
   q("In opposite-side castling races, what matters most?", "Speed: making contact first", "Material", "Keeping every pawn", "Trading queens"),
   q("What was the key idea of g6 in the game?", "Making contact at once instead of preparing slowly", "Defending the king", "Trading rooks", "Stopping Black's queen"),
   q("How do such attacks often finish?", "A sacrifice that removes the king's last defenders", "A slow endgame", "A draw offer", "Castling again")]},
 # video: French game; h6 is a weakness when White can castle long; g4 offered to open the g-file; Bxh6 with g7 pinned; Rxg7!
 "i-h6attack": {"summary": [
   "Castling short after ...h6 is a mistake when the opponent can still castle long: the h6 pawn is a weakness and invites sacrifices by bishops and knights.",
   "As the defender with ...h6 played, wait for the opponent to commit before you castle; as the attacker, consider castling the other way.",
   "Make contact with the g-pawn: g4 can be offered as a sacrifice, because if Black takes, the g-file opens for your rooks (Rg1).",
   "With a rook on the g-file pinning the g7 pawn, Bxh6 wins the h-pawn and Rxg7! sacrifices tear the shelter apart.",
   "Find your top three candidate moves before you calculate; when you've opened lines, use them, don't drift into a slow plan."],
   "exam": [
   q("Why is a pawn on h6 a target?", "It's a weakness that invites sacrifices and pawn contact", "It protects the king completely", "It can promote soon", "It blocks the opponent's queen"),
   q("How does White use the g-pawn against the h6 structure?", "Push g4 to make contact or open the g-file", "Keep it on g2", "Trade it for a knight", "Push it to g3 only"),
   q("When does Bxh6 work in the game?", "When g7 is pinned by a rook on the g-file", "Always, at once", "Only in the endgame", "When Black's queen is on h6"),
   q("What should you find before calculating the attack?", "Your top candidate moves, forcing ones first", "A draw offer", "The longest line", "Your opponent's rating")]},
 # video: back rank + rook-and-knight (Arabian) mates, h7/h2 (battery, Greek gift, boomerang), g7/g2 (Bh6, dark-square clamp), dovetail, N+B clamps, smothered
 "i-matepatterns": {
   "title": "Mating patterns against the castled king",
   "keyIdea": "Back rank and rook-and-knight mates, the h7 and g7 squares, the dovetail, knight-and-bishop clamps and the smothered mate.",
   "summary": [
   "Rook mates: the back-rank mate (sometimes after a queen sacrifice that deflects an overloaded defender) and the rook-and-knight box, like the Arabian mate in the corner.",
   "The h7/h2 square: a queen and bishop battery mates there; remove the f6 knight that guards it, or play the Greek gift Bxh7+ and Ng5. The 'boomerang': take with the bishop first, then bring it back to cut the king's escape.",
   "The g7/g2 square: a queen and bishop battery, Bh6 when king and queen share the g-file, or a queen-and-bishop clamp on the dark squares when the dark-squared bishop is gone.",
   "The dovetail: a protected queen next to the king, diagonally, takes every escape square on the diagonal.",
   "Knight and bishop clamps: the bishop takes away the squares and the knight gives mate. The smothered mate: a knight mates a king boxed in by its own pieces, often after a queen sacrifice in the corner."],
   "exam": [
   q("Which square is the target in the most common mate on a castled king?", "h7 (h2 for White)", "a7", "e8", "d4"),
   q("What is a smothered mate?", "A knight mates a king surrounded by its own pieces", "A queen mates on the back rank", "Two rooks mate on the edge", "A pawn mates the king"),
   q("What makes the dovetail mate work?", "A protected queen beside the king takes its diagonal escapes", "A knight check from the corner", "A pawn on the seventh rank", "Two bishops side by side"),
   q("What is the Greek gift?", "Bxh7+ followed by Ng5 and the queen", "A rook sacrifice on g7", "A knight fork on f7", "A pawn storm on the queenside")]},
 # video: benchmarks and examples; contradicted the old "recaptures and openings are fine to play fast"
 "i-speed": {
   "keyIdea": "Don't rush the opening or snap recaptures; don't burn minutes on obvious moves. Set time benchmarks and keep close to your opponent's clock.",
   "summary": [
   "Playing too fast: rushing the opening in a longer game (a random queen sortie played in 8 seconds) leads to tunnel vision and blunders a few moves later.",
   "Don't snap back every capture: a pawn taken doesn't mean you must take back at once; look for something better first.",
   "When converting with more time, play good moves rather than just trying to flag the opponent: protect your pawns, keep threats and don't trade into a lost ending.",
   "Playing too slowly usually means you don't know the plans of your openings yet; if no move is an obvious blunder, just play the natural one.",
   "Set benchmarks: in a 3-minute game never be more than about a minute behind, in a 10-minute game about 90 seconds to two minutes; only think long a few times per game.",
   "Low on time with a big advantage: give checks, cut the king off and premove simple sequences. Practise fast instincts with bullet games or 30-second puzzles."],
   "exam": [
   q("What's the danger of playing too fast in the opening?", "A careless move leads to tunnel vision and a later blunder", "You run out of time", "You can't castle", "Nothing in a long game"),
   q("What's the danger of playing too slowly?", "No time left for the critical moments", "Playing too many good moves", "Winning on time", "Fewer blunders"),
   q("What does the video say about recapturing?", "Don't snap back automatically: check for something better", "Always recapture instantly", "Never recapture", "Only recapture with the queen"),
   q("What is a time benchmark?", "A limit like 'never more than a minute behind' in a 3-minute game", "A fixed opening repertoire", "The time control itself", "A clock that stops on draws")]},
 # video: what visualisation is, the common mistake of always moving pieces at home, Karpov game exercise 3 moves at a time
 "s-visual": {"summary": [
   "Visualisation is picturing a position in your mind, holding it in memory and imagining how the pieces move without moving them.",
   "In a tournament you can never move the pieces, yet at home most players move them all the time while analysing and solving puzzles: that's the biggest training mistake.",
   "Exercise: read three moves for each side of a master game, picture the position, then set it up and compare. Then four, five, six moves at a time.",
   "If the position in your head is blurry while the real board is clear, your problem isn't chess understanding but visualisation.",
   "The best players hold whole games in their head (blindfold simuls); with regular practice your picture gets sharper too."],
   "exam": [
   q("What is visualisation in chess?", "Picturing and moving pieces in your mind", "Memorising opening names", "Playing quickly", "Looking at the clock"),
   q("What's the common training mistake from the video?", "Always moving the pieces when analysing at home", "Playing too many games", "Studying endgames", "Using a clock"),
   q("How does the video's exercise work?", "Read a few moves, picture the position, then compare with the board", "Play blindfold games at once", "Solve puzzles on a phone", "Memorise one opening"),
   q("How should you increase the difficulty?", "Add more moves at a time: three, then four, then five", "Switch to bullet", "Remove your own pieces", "Play without a clock")]},
 # video: 2x2/3x3/4x4 = two/three/four moves per side read and pictured before playing them; endgame studies; few-reply moves
 "s-visual2": {
   "keyIdea": "Read two moves for each side, picture them, then play them out (then three, then four), and calculate simple endgames to the final position.",
   "summary": [
   "Once you recognise tactical patterns, the hard part is calculating and visualising the line clearly to its final position.",
   "The 2x2 exercise: from a game score, picture the next two moves for each side without moving the pieces, then play them. Move up to 3x3 and 4x4; it takes months, but even ten moves is real progress.",
   "Endgame studies are ideal training: few pieces, so it's easier to find candidate moves and calculate deep. Even calculating a wrong line trains your visualisation.",
   "Prefer moves that leave the opponent only one or two replies: they're easier to calculate to the end.",
   "Before you play a line you like, see the final position clearly and double-check it, especially for stalemate tricks."],
   "exam": [
   q("What is the 2x2 exercise?", "Picture two moves for each side, then play them out", "Study a 2x2 corner of the board", "Play two games at once", "Solve two puzzles a day"),
   q("Which positions are ideal for visualisation training?", "Endgames with few pieces", "Opening theory", "Full middlegames only", "Random positions"),
   q("Which candidate moves are easiest to calculate?", "Moves that leave the opponent very few replies", "Quiet waiting moves", "Moves that open the whole board", "The first move you see"),
   q("What should you see clearly before judging a line?", "The final position", "The opening name", "The clock", "Your opponent's rating")]},
 # video: coordinates from both sides, knight routes, counting controlled squares, mental arrows in real positions
 "s-squares": {
   "keyIdea": "Know every square's name from both sides of the board, and draw mental arrows for what every piece sees.",
   "summary": [
   "Visualisation means seeing which squares and pieces your pieces (and your opponent's) see, then changing the position in your head before you move.",
   "Learn the coordinates from both sides: the bottom-right corner is always a light square; read the file letter first, then the rank. Practise without coordinates on the board.",
   "Knight-route drills: find a safe path for a knight to a square without being captured, or the fewest moves to reach the enemy queen.",
   "Count the squares a piece controls and set up your own positions to drill it: it's how you stop hanging pieces.",
   "In real games, draw mental arrows: picture the exchanges (Bc4, ...Rxc4+, Kxc4) and what the pieces see afterwards before you play the first move."],
   "exam": [
   q("What's the base of visualisation?", "Knowing the squares and what each piece sees", "Memorising openings", "Playing fast", "Counting material"),
   q("What colour is the bottom-right corner square for both players?", "Light", "Dark", "It depends on the side", "Green"),
   q("What is the knight-route exercise?", "Find a safe path for a knight to a target square", "Count the knights on the board", "Trade knights for bishops", "Move the knight back home"),
   q("What should you picture before playing a move that starts exchanges?", "The position after the exchanges and what each piece sees", "The opening name", "Your opponent's rating", "Only your own king")]},
 # i-timetrouble, b-stalemate: the lesson matched the transcript (only small additions)
 "i-timetrouble": {"summary": [
   "Be at the board on time with your first moves ready: time on the clock is worth more than extra opening preparation.",
   "Play obvious, natural moves fairly quickly (taking an open file, developing the last piece); when several moves are about equally good, just pick one.",
   "Play forced or only moves immediately and calculate afterwards, on your opponent's time.",
   "Think during your opponent's move: guess their reply and prepare yours, so you can answer quickly.",
   "Write your time on the scoresheet after every move to see later where you spend too long (opening, tactics) and fix that area; stay focused when it's your move."]},
}
ALL = ["b-endprinciples", "b-englund", "b-friedliver", "b-kpbasics", "b-laskertrap", "b-pin", "b-stalemate", "i-blitz",
       "i-h6attack", "i-matepatterns", "i-oppcastle", "i-speed", "i-timetrouble", "s-squares", "s-visual", "s-visual2"]
if __name__ == "__main__":
    for lid in ALL:
        p = os.path.join(D, lid + ".json")
        d = json.load(open(p, encoding="utf8"))
        d.update(FIX.get(lid, {}))
        d["basis"] = "transcript"
        d["checked"] = "2026-12-07"
        with open(p, "w", encoding="utf8", newline="\n") as f:
            f.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("checked", len(ALL), "against transcripts; rewritten/tightened", len(FIX))
