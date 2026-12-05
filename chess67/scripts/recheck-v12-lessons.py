"""v1.7: the 21 v1.2 lessons ("basis": "chapters") re-checked against their YouTube transcripts on 5 Dec 2026
(youtube-transcript-api). Lessons whose video teaches something different were rewritten; the rest were tightened
to what the video actually shows. All 21 now count as transcript-based (the "basis" flag is removed)."""
import json, os
D = os.path.join(os.path.dirname(__file__), "..", "data", "lessons")

def q(question, right, *wrong):
    return {"q": question, "options": [right, *wrong], "answer": 0}

FIX = {
 "b-cct": {"summary": [
   "When it's your move, go through a fixed checklist: first your checks, then captures (yours and what the opponent can take next), then threats you can create.",
   "Don't get tunnel vision when your opponent threatens something: look at the whole board and your own checks, captures and threats before you answer the threat.",
   "A check is only worth playing if the follow-up improves your position; after each forcing move, run the checklist again in the new position.",
   "Be willing to give a little material (a rook for a bishop) when the forcing line wins more a few moves later.",
   "When checks and captures don't give much, look for a threat that wins something bigger: forcing moves keep your opponent busy answering you."]},
 "b-blunders": {"title": "Touch, stop, put it back", "keyIdea": "If you pick up a piece and see the square is bad, put it back, take your hand away and think again.",
   "summary": [
   "Many blunders happen when we grab a piece and move it on autopilot: the queen lands on a square where it can simply be taken.",
   "Over the board you must move a piece you touch, but until you let go you can still choose its square. If you see the square is bad, don't let go there.",
   "Put the piece back on its starting square, take your hand off the board and think calmly: your hand blocks your view and makes you rush.",
   "Don't jump to any 'second plan' just because the first one failed: in the video's game only one queen move (Qg6) kept Black in the game, every other square lost.",
   "Online there's no touch-move, but the habit is the same: stop, go back to the position and look again before you click."],
   "exam": [
   q("You touched your queen and see her square is bad. What should you do first?", "Put her back on her starting square and think again", "Drop her there anyway", "Move a different piece", "Offer a draw"),
   q("Why take your hand off the board while thinking?", "It blocks your view and makes you rush", "It's against the rules to keep it there", "To save time on the clock", "So the opponent can't see your plan"),
   q("In the video's position, how many queen moves kept Black in the game?", "Only one", "Two", "Almost all of them", "None"),
   q("After your first idea fails, what's the mistake to avoid?", "Playing any other move quickly without checking it", "Taking a long think", "Looking at your opponent's threats", "Going back to the starting square")]},
 "b-clock": {"summary": [
   "Make a loose time budget before the game, for example about 15% for the opening, 45% for the middlegame and 40% for the endgame, and don't fall more than a few minutes behind your opponent.",
   "Check the clock after every move (writing your time on the scoresheet helps when you analyse later).",
   "Find out where you lose time: sharp openings you have to think through, endgames you don't know, or the first move after your preparation ends.",
   "Play forced moves quickly (the only way out of check, an obvious recapture) and keep your thinking for critical positions.",
   "Watch your opponent's clock too: up on time, still take the time the position needs; down on time, keep it simple with improving and forcing moves, and think on your opponent's time about your own plan."]},
 "i-plan": {"summary": [
   "A plan is a slow or fast way to improve your position and your winning chances, and it starts from what the position offers.",
   "Tactical plans change the position fast: you attack the king or pieces with threats, often when the kings are castled on opposite sides or one king is still in the centre.",
   "When you attack on one side of the board, it's usually better to keep the centre closed, so the opponent can't bring pieces across to defend or counter-attack.",
   "Strategic plans are slower: a piece trade that helps you (trading off the bishop that guards their king), a rook transfer, improving your pawns.",
   "The best plans join both: bring every piece to the side you're playing on, then turn the pressure into threats."],
   "exam": [
   q("What's the difference between a tactical and a strategic plan?", "Tactical plans create threats right away; strategic plans improve the position slowly", "Tactical plans only use pawns", "Strategic plans only happen in the endgame", "There is no difference"),
   q("You're attacking on one wing. What should you usually do with the centre?", "Keep it closed", "Open it at once", "Trade all central pawns", "Ignore it"),
   q("Which is an example of a strategic plan from the video?", "Trading off the bishop that guards the enemy king", "Giving a check every move", "Pushing every pawn", "Moving the king forward"),
   q("Why does a closed centre help an attack on the wing?", "The defender can't easily bring pieces across", "It traps your own pieces", "It forces a draw", "It opens files for both sides")]},
 "i-worst": {"summary": [
   "When you don't know what to do in a quiet position, find your worst-placed piece and improve it, and look for the opponent's worst piece too.",
   "Go through the checklist in order: pieces under attack, then undeveloped pieces, then undefended pieces, then unhelpful pieces that have no job.",
   "An undefended (loose) enemy piece from the checklist is a tactical target: threats against it can win material quickly.",
   "A bishop blocked by its own pawns is a typical unhelpful piece: plan to trade it for the opponent's good bishop.",
   "Rerouting a piece, developing your rooks onto useful files and offering trades of your bad pieces are all ways to improve."],
   "exam": [
   q("What comes first in the video's checklist?", "Pieces under attack", "Unhelpful pieces", "Pawns", "The king"),
   q("Which order does the checklist use?", "Under attack, undeveloped, undefended, unhelpful", "Unhelpful, undefended, undeveloped, under attack", "Pawns, pieces, king, queen", "Queen, rooks, bishops, knights"),
   q("What can you do with a bad bishop blocked by your pawns?", "Try to trade it for the opponent's good bishop", "Leave it forever", "Sacrifice it at once", "Push more pawns onto its colour"),
   q("Why look for the opponent's undefended pieces?", "They are targets for tactics", "They can never be attacked", "They are always traps", "They don't matter")]},
 "i-trades": {"title": "To take is a mistake", "keyIdea": "Don't start a trade that isn't forced, especially one that helps your opponent's pieces get active.",
   "summary": [
   "'To take is a mistake': in exchanges, capturing first is often wrong when nothing forces you to.",
   "Take when it's forced (otherwise you lose something) or when you simply win material: the rule is about trades, not free pieces.",
   "A capture that lets the opponent recapture with development (a queen or knight jumping forward) helps them activate their pieces.",
   "Instead of taking, you can let the opponent take on your terms: defend, so their capture develops one of your pieces.",
   "Pieces are stronger than pawns: giving the opponent a slightly worse pawn structure is often not worth activating their pieces."],
   "exam": [
   q("What does 'to take is a mistake' warn against?", "Starting an exchange that isn't forced", "Capturing a free piece", "Castling early", "Moving the queen"),
   q("When should you take anyway?", "When it's forced or wins material", "Never", "Only with the king", "Only in the endgame"),
   q("Why can a capture help the opponent?", "Their recapture activates or develops a piece", "It always loses a pawn", "It stalemates them", "It's against the rules"),
   q("What's more important than a small pawn-structure gain?", "Not activating the opponent's pieces", "Keeping every pawn", "Trading queens", "Pushing the h-pawn")]},
 "i-convert": {"summary": [
   "The most technical player isn't the one who wins fastest but the one who gives the opponent the least counterplay.",
   "Don't rush with a won position: no immediate pawn pushes or raids into the 7th rank before your pieces are ready.",
   "Phase one is activating the king; phase two is coordinating the pieces (a better square for the knight, a rook that shields your king from checks).",
   "Fix the opponent's pawns on the colour of their bishop and take away pawn breaks that could create counterplay; then push your passed pawn.",
   "Rubinstein's games show the method: every piece active and in harmony first, then the advantage converts by itself, often after a trade the defender has to accept."],
   "exam": [
   q("Which player gives the 'most technical' conversion?", "The one who allows the least counterplay", "The one who wins in the fewest moves", "The one who attacks the king", "The one who keeps every piece"),
   q("What is the first phase in Rubinstein's example?", "Activating and centralising the king", "Pushing the passed pawn at once", "Trading all the pawns", "Checking the enemy king"),
   q("Why fix the opponent's pawns on the colour of their bishop?", "It makes their bishop bad and removes counterplay", "It wins a pawn at once", "It forces a draw", "It opens their king"),
   q("Which player's games are a classic model of technique?", "Akiba Rubinstein", "Paul Morphy", "Mikhail Tal", "Adolf Anderssen")]},
 "i-knightend": {"title": "Knight endgames", "keyIdea": "A knight can stop a pawn by checking and forking, but not a rook pawn one step from queening; it can never mate alone.",
   "summary": [
   "A lone knight (or even two knights) can't force checkmate; with a knight only, a 'mate' is usually stalemate.",
   "Knight against a pawn: keep hopping the knight to give checks, because a king in check can't push its pawn.",
   "When no check is available, put the knight where a pawn push lets it fork king and pawn, then give it up for the pawn: a draw.",
   "A rook pawn one step from queening beats a knight once the enemy king attacks it: the knight runs out of squares.",
   "Knights love outposts (squares no enemy pawn can attack), get trapped when they grab pawns on the edge, and a king standing diagonally next to a knight can be checked two ways."],
   "exam": [
   q("Can king and two knights force mate against a lone king?", "No", "Yes, always", "Only on the edge", "Only with a pawn"),
   q("How does a knight stop a lone pawn with its king far away?", "By giving checks so the king can't push", "By standing behind the pawn", "By trading itself at once", "It can't"),
   q("Which pawn is the knight's worst enemy close to promotion?", "A rook pawn one step from queening", "A centre pawn on the third rank", "A doubled pawn", "A blocked pawn"),
   q("What is an outpost for a knight?", "A square defended by a pawn that no enemy pawn can attack", "Any square on the edge", "The square next to the enemy king", "A square on the first rank")]},
 "i-rvp": {"summary": [
   "Rook against pawn is usually a win, but with the pawn far advanced and its king supporting it, one wrong move can let it be a draw.",
   "Réti's 1928 study: the natural move (the rook straight down to the first rank) is a mistake, because it hands the move back to the defender at the wrong moment.",
   "The kings stand in opposition: whoever has to move must give way, so the attacker wants it to be the defender's turn (mutual zugzwang).",
   "The winning idea is a waiting rook move (Rd2 or Rd3, then back): the same position arises with the defender to move, and the attacking king gets through.",
   "In rook vs pawn endings count tempi and look for ways to pass the move instead of making the obvious one."],
   "exam": [
   q("What's wrong with the natural rook move in Réti's study?", "It leaves the attacker to move in a mutual zugzwang", "It's illegal", "It loses the rook at once", "It stalemates the defender"),
   q("When can rook vs pawn be a draw?", "When the pawn is far advanced and its king supports it", "When the rook is on the first rank", "Never", "When it's a centre pawn"),
   q("What does the winning rook move achieve?", "It passes the move so the defender has to give way", "It checks the king", "It captures the pawn", "It forces stalemate"),
   q("Who composed the classic study shown in the lesson?", "Richard Réti", "Philidor", "Lucena", "Capablanca")]},
 "m-zugzwang": {"summary": [
   "Zugzwang: a position where any move makes things worse, but you can't pass in chess.",
   "Ask 'what if my opponent could pass?' If they'd be fine but have to move into trouble, you're using zugzwang.",
   "It's common in endgames and blocked positions, like the video's opposite-coloured-bishop ending where every pawn was fixed.",
   "Take away the opponent's useful waiting moves (a pawn move, a free king move), then make your own quiet move and let them run out.",
   "In king and pawn endings, the opposition is the same idea: the side to move has to give way."],
   "exam": [
   q("What does zugzwang mean?", "Any move worsens the position, but you must move", "A draw by repetition", "A forced checkmate", "A pawn promotion"),
   q("Where is zugzwang most common?", "In endgames and blocked positions", "In the opening", "Only with queens on the board", "Never in real games"),
   q("How do you keep the zugzwang in your favour?", "Take away the opponent's waiting moves and keep one yourself", "Trade all the pieces", "Give lots of checks", "Push all your pawns"),
   q("In the video's ending, why couldn't the stronger side win without zugzwang?", "Everything was blockaded and defended", "There were no pawns", "The kings were in check", "It was a pawn race")]},
 "m-calc": {"summary": [
   "Calculation isn't about seeing as deep as possible: first understand the position (material, both kings), so you know what you need and which moves are even worth calculating.",
   "Golden rule: look at forcing forward moves, moves into the opponent's half of the board that check, capture or threaten.",
   "A move that only threatens a little gives the opponent time; prefer the most forcing option (a check) when the position calls for an attack.",
   "For each line, look for the opponent's best reply, especially their forcing replies, not the one you hope for.",
   "Stop when the position is quiet and evaluate it, and keep the final position clear in your mind before playing the first move."],
   "exam": [
   q("What should you do before calculating?", "Understand the position: material and king safety", "Calculate every legal move", "Play the first check you see", "Look at your clock"),
   q("What is the golden rule for candidate moves?", "Forcing forward moves", "Retreat first", "Quiet pawn moves", "Always trade queens"),
   q("Which opponent reply should you assume?", "Their best reply, especially forcing ones", "The one you hope for", "A random move", "A resignation"),
   q("When should you stop calculating a line?", "When the position is quiet and can be evaluated", "After exactly ten moves", "Never", "When you run out of pieces")]},
}
ALL = ["b-cct","b-blunders","b-notation","b-clock","i-plan","i-worst","i-trades","i-convert","i-knightend","i-wrongbishop","i-qvp","i-rvp",
       "s-clearance","s-interference","s-xray","s-desperado","s-windmill","m-zugzwang","m-twoweak","m-initiative","m-calc"]
for lid in ALL:
    p = os.path.join(D, lid + ".json")
    d = json.load(open(p, encoding="utf8"))
    d.update(FIX.get(lid, {}))
    d.pop("basis", None)
    json.dump(d, open(p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("updated", len(ALL), "rewritten/tightened", len(FIX))
