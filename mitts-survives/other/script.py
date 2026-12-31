"""MITTS SURVIVES: THE OTHER MITTS (16:9, 1080p 60 fps). Starts on the second THE GIFT stopped: the boy in the red headband on the wall.

Voices: N narrator, M Mitts, T Theo, O Mrs. Okafor, G Grandma, C Captain Varga, X the Returned, Y the other Mitts (Mitts's own voice), V the recorded message (new).
What changed after reviewing THE GIFT (see ../RETENTION.md): the hook IS the story (no rewind), the clock runs from the first minute, every scene has
its own colour world, no shot over 4 s without something new, faces show fear or joy instead of a constant frown, and the mystery pays off inside the episode.
"""
S = []
def scene(id, set, title, clock, mood, lines, cast=None, **kw):
    S.append(dict(id=id, set=set, title=title, clock=clock, mood=mood, lines=lines, cast=cast or {}, **kw))
def L(w, t, mood="calm", **kw): return dict(w=w, t=t, mood=mood, **kw)

# ---------------------------------------------------------------- 1. TWO OF THEM (on top of the wall)
scene("awall", "awall", "Two of them", ("21:24", "21:28"), "ominous", [
    L("N", "This is Mitts.", "tense"),
    L("N", "And this is also Mitts.", "ominous", fx="hit"),
    L("N", "Same headband. Same hoodie. Same worried face.", "tense"),
    L("N", "But only one of them is breathing.", "ominous"),
    L("M", "Okay. Okay okay okay.", "whisper"),
    L("Y", "Okay. Okay okay okay.", "whisper"),
    L("M", "Stop that!", "tense"),
    L("Y", "Stop that.", "ominous"),
    L("N", "Mitts lifts one hand. So does he. Mitts hops on one leg. So does he.", "tense"),
    L("T", "Which one of you do I hit?", "tense"),
    L("M", "Him!", "panic"),
    L("Y", "Him.", "ominous"),
    L("N", "But there's somebody here that you can't fool. Biscuit.", "calm"),
    L("M", "Biscuit! Come here, boy!", "warm"),
    L("Y", "Biscuit. Come here, boy.", "whisper"),
    L("N", "Biscuit looks left. Biscuit looks right.", "tense"),
    L("N", "And he walks straight to the wrong one.", "ominous", fx="hit"),
    L("N", "He sits down on two bare, blue feet. And he wags his tail.", "ominous"),
    L("M", "Biscuit? It's me.", "weak"),
    L("N", "The boy picks him up. He takes one step back. And there is no more wall.", "panic", fx="hit"),
    L("N", "Mitts looks over the edge. There's nobody there. Just footprints. Running.", "tense"),
    L("C", "Mitts! There's a storm coming! Minus forty!", "panic"),
    L("C", "At midnight, I close this gate. With you, or without you.", "tense"),
    L("M", "He's got my dog.", "tense"),
    L("N", "Two and a half hours. One dog. Go!", "panic", fx="tick"),
])
# ---------------------------------------------------------------- 2. THE FOOTPRINTS
scene("atrack", "atrack", "The footprints", ("21:40", "22:05"), "tense", [
    L("N", "Bare feet are easy to follow.", "calm"),
    L("N", "Past the pines. Over the stream. And straight through a hedge.", "tense"),
    L("N", "He didn't go around it.", "calm"),
    L("T", "Doesn't he feel the cold?", "tense"),
    L("M", "He doesn't feel anything.", "tense"),
    L("T", "He felt Biscuit.", "weak"),
    L("N", "And then the footprints stop. In the middle of an empty field.", "ominous", fx="hit"),
    L("N", "Theo looks left. Mitts looks right.", "tense"),
    L("N", "Nobody looks up.", "whisper"),
    L("N", "One light goes on. Then ten. Then a thousand.", "ominous", fx="glow"),
    L("N", "They're standing under a Ferris wheel.", "ominous", fx="hit"),
    L("T", "I hate this already.", "whisper"),
])
# ---------------------------------------------------------------- 3. THE FUNFAIR
scene("afair", "afair", "The funfair", ("22:05", "22:20"), "ominous", [
    L("N", "A funfair. Nobody has been here for three years.", "ominous"),
    L("N", "That's not quite true.", "whisper"),
    L("N", "Twenty Returned are standing in line for the toilet. They've been standing there since the bomb.", "glad"),
    L("N", "And a clown is holding a red balloon. He holds it out to Theo.", "ominous"),
    L("M", "Don't take the balloon.", "whisper"),
    L("T", "I'm not going to take the balloon.", "whisper"),
    L("X", "For you.", "weak"),
    L("N", "Theo takes the balloon.", "calm", fx="squeak"),
    L("M", "Theo!", "tense"),
    L("T", "He looked sad!", "tense"),
    L("N", "And then the music starts.", "ominous", fx="organ"),
    L("N", "There! On the carousel! On the white horse!", "panic", fx="hit"),
    L("N", "Mitts jumps on. He takes the brown horse. Right behind them.", "panic"),
    L("N", "And round they go. Mitts is two horses behind.", "tense"),
    L("N", "He is always two horses behind.", "calm"),
    L("T", "You know you're going in a circle, right?", "calm"),
    L("M", "I know!", "panic"),
    L("N", "The boy looks back at him. And he laughs. Like a kid who's playing a game.", "ominous"),
    L("N", "Then he jumps off. And he runs into a long black building. With a hundred lights on the front.", "tense"),
    L("T", "Hall of Mirrors. No. No, no, no. Absolutely not.", "panic"),
])
# ---------------------------------------------------------------- 4. THE HALL OF MIRRORS (first big spectacle)
scene("amirror", "amirror", "The hall of mirrors", ("22:20", "22:34"), "ominous", [
    L("N", "Inside, there are a hundred Mittses.", "ominous", fx="hit"),
    L("T", "One of you was already hard work.", "tense"),
    L("N", "A hundred heads turn to the left. A hundred heads turn to the right.", "ominous"),
    L("N", "And one of them isn't a reflection.", "whisper"),
    L("M", "How do we find him?", "whisper"),
    L("T", "Breathe out.", "whisper"),
    L("N", "A hundred Mittses breathe out. A hundred little clouds.", "calm", fx="breath"),
    L("N", "Ninety-nine.", "ominous", fx="hit"),
    L("N", "And the last one puts a finger on his lips.", "whisper"),
    L("M", "Where's my dog?", "tense"),
    L("Y", "Where's my dog?", "ominous"),
    L("N", "Then he says it again. Slower.", "ominous"),
    L("Y", "My dog.", "weak"),
    L("N", "Crash! Straight through the mirror!", "panic", fx="glass"),
    L("T", "That's seven years of bad luck.", "calm"),
    L("M", "How much worse can it get?", "tense"),
    L("N", "On the floor, there's a paper crown. And under the crown, an address.", "ominous"),
    L("N", "Mitts knows that address.", "whisper"),
    L("M", "That's my house.", "whisper", fx="hit"),
])
# ---------------------------------------------------------------- 5. THE SNOW DRAGON (second spectacle; the like + subscribe break freezes them in mid-air)
scene("acoast", "acoast", "The Snow Dragon", ("22:36", "22:50"), "panic", [
    L("N", "His house is eight kilometres away. On the other side of the river.", "tense"),
    L("T", "We'll never make it.", "weak"),
    L("N", "Then Theo sees the fastest way down. And he wishes he hadn't.", "tense"),
    L("N", "The Snow Dragon. The biggest roller coaster in the country.", "ominous", fx="hit"),
    L("N", "The man is still standing at his lever. And he holds up a stick.", "calm"),
    L("X", "You must be this tall.", "calm"),
    L("N", "Theo is tall enough. Mitts is not.", "glad"),
    L("M", "I've been too short for this since I was nine!", "tense"),
    L("N", "So Theo puts his hat on him.", "warm"),
    L("X", "Enjoy your ride.", "warm", fx="creak"),
    L("N", "Up they go. Click. Click. Click.", "tense", fx="click"),
    L("T", "Did anybody check this thing?", "tense"),
    L("M", "Not for three years.", "calm"),
    L("N", "From the top, you can see everything. The river. The city. And the storm. A white wall, as high as the sky.", "ominous"),
    L("N", "And then they go down!", "panic", fx="slide"),
    L("T", "I want my mum!", "panic"),
    L("N", "Left! Right! Upside down!", "panic", fx="slide"),
    L("N", "Through a snowdrift! Through a billboard! Through somebody's washing!", "panic"),
    L("M", "I can't see anything!", "panic"),
    L("T", "You don't want to!", "panic"),
    L("N", "Because in front of them, the track just stops.", "ominous", fx="hit"),
    L("N", "And they fly.", "whisper", fx="air"),
    L("N", "Over the river! Over the rooftops! And down!", "panic", fx="slide"),
    L("N", "Straight into six metres of soft, deep, beautiful snow.", "glad", fx="crash"),
    L("T", "Never again.", "weak"),
    L("N", "The balloon is fine.", "calm"),
    L("N", "Mitts looks around. And he knows this roof.", "ominous", fx="hit"),
])
# ---------------------------------------------------------------- 6. THE LAUNDRY ROOM
scene("ahome", "alaundry", "The laundry room", ("22:55", "23:10"), "ominous", [
    L("N", "Eleven floors down. Past the door with his own name on it. He doesn't stop.", "weak"),
    L("N", "All the way down, to the laundry room.", "ominous", fx="creak"),
    L("M", "This is where I was, when it happened. Forty-one days. All alone.", "weak"),
    L("N", "His notes are still on the wall.", "calm"),
    L("N", "Day three. Boil the water. Day nine. Talk to yourself. It helps.", "calm"),
    L("N", "But under every note, somebody has copied it. Again. And again. And again.", "ominous", fx="hit"),
    L("N", "The first ones are only scribbles. The last ones are perfect.", "ominous"),
    L("T", "Mitts. I don't think you were alone.", "whisper", fx="hit"),
    L("N", "Behind the last washing machine, there's a hole in the wall. As big as a small dog.", "ominous"),
    L("N", "And in front of the hole, there's a cookie.", "whisper"),
    L("M", "That's for the rat.", "calm"),
    L("T", "What rat?", "tense"),
])
# ---------------------------------------------------------------- 7. FORTY-ONE DAYS (flashback)
scene("aflash", "alaundry", "The rat", ("DAY 2", "DAY 41"), "warm", [
    L("N", "Day two. Something is scratching behind the wall. It must be a rat. A big one.", "tense", fx="scratch"),
    L("N", "So Mitts does the only sensible thing. He gives it a cookie.", "glad"),
    L("N", "Every night, one cookie. Every morning, it's gone.", "calm"),
    L("N", "And he talks to it.", "calm"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "weak"),
    L("N", "At nine o'clock, his alarm clock rings. And he calls for help on the radio.", "calm", fx="alarm"),
    L("M", "Come in. Come in. Is anybody there? Please. Come in.", "weak"),
    L("N", "Nobody ever answers.", "weak"),
    L("N", "Day forty-one. Something comes out of the hole. And it isn't a rat.", "ominous", fx="hit"),
    L("N", "It's a small brown dog. With a cookie in his mouth.", "warm"),
    L("M", "Hello, Biscuit.", "warm"),
    L("N", "They left the same day. And Mitts left the lamp on. Because the rat didn't like the dark.", "warm"),
    L("N", "He never looked through the hole.", "ominous", fx="hit"),
])
# ---------------------------------------------------------------- 8. BEHIND THE WALL
scene("abehind", "alaundry", "Behind the wall", ("23:12", "23:38"), "weak", [
    L("N", "So now he looks.", "whisper"),
    L("N", "And an eye looks back.", "ominous", fx="hit"),
    L("N", "Behind the wall, there's another room. No door. No window. Just one little lamp. It's still on.", "weak"),
    L("N", "And a boy, with a dog on his knees.", "warm"),
    L("N", "The hoodie is from Mitts's own washing. The headband is a piece of curtain.", "calm"),
    L("M", "It was you. I was talking to you.", "weak"),
    L("Y", "Okay. Okay okay okay.", "whisper"),
    L("N", "They're the last words that anybody ever said to him. So he kept them.", "weak"),
    L("M", "But why did you open our gate?", "weak"),
    L("Y", "Come in. Come in. Is anybody there? Please. Come in.", "weak"),
    L("N", "Nobody ever told him that it's just something people say on the radio.", "weak"),
    L("N", "He thought it meant, come in.", "warm", fx="hit"),
    L("N", "So he let everybody in.", "warm"),
])
# ---------------------------------------------------------------- 9. TWO OLD LADIES AND A CLOCK
scene("atea", "atea", "The clock", ("23:20", "23:24"), "glad", [
    L("N", "At the same time, in Haven, two old ladies are taking the clock apart.", "calm"),
    L("O", "That is not how you hold a screwdriver.", "tense"),
    L("G", "I was holding screwdrivers before you were born, dear.", "warm"),
    L("O", "I'm seventy.", "tense"),
    L("G", "Exactly.", "warm"),
    L("N", "The cover comes off. And there are more words behind it. The sentence never stopped there.", "ominous", fx="hit"),
    L("O", "Mitts! Come in! Your clock! It doesn't say thanks for leaving.", "tense"),
    L("O", "It says, thanks for leaving the light on.", "weak"),
])
# ---------------------------------------------------------------- 10. BILLY
scene("abilly", "alaundry", "Billy", ("23:38", "23:44"), "weak", [
    L("N", "It was never a threat. It was a thank-you card.", "warm"),
    L("M", "I'm so sorry. I thought you were a rat.", "weak"),
    L("Y", "Rat.", "glad"),
    L("N", "He seems quite happy with that.", "glad"),
    L("N", "Then Mitts looks at Biscuit's tag. The gold one. With the B. He has never looked at the back.", "tense"),
    L("N", "Billy's dog.", "whisper", fx="hit"),
    L("N", "He was stuck in there. So he pushed his own dog out through the hole. So that one of them could go.", "weak"),
    L("M", "Billy? Is that you? Are you Billy?", "weak"),
    L("N", "And the boy says the first word in three years that belongs to him.", "warm"),
    L("Y", "Billy.", "weak"),
    L("N", "Biscuit looks at Billy. He looks at Mitts. He doesn't know where to sit.", "warm"),
    L("N", "So he sits in the middle.", "warm"),
    L("T", "I'm not crying. It's dusty in here.", "weak"),
    L("T", "Mitts. It's a quarter to twelve.", "tense", fx="tick"),
])
# ---------------------------------------------------------------- 11. THE STORM (climax)
scene("astorm", "astorm", "Minus forty", ("23:45", "23:59"), "panic", [
    L("N", "Outside, the storm is already here.", "panic", fx="wind"),
    L("N", "Minus forty. You can't even see your own hand.", "tense"),
    L("N", "Theo's eyebrows freeze. The balloon freezes. And falls down.", "calm", fx="clonk"),
    L("N", "Ten steps. Twenty steps. And Mitts falls.", "tense"),
    L("T", "Get up! Mitts! Please get up!", "panic"),
    L("N", "But Billy doesn't feel the wind. He looks at Mitts. And he picks up the radio.", "tense"),
    L("Y", "Come in. Come in. Is anybody there?", "weak"),
    L("N", "And for the first time, somebody answers.", "whisper"),
    L("X", "Coming.", "weak", fx="hit"),
    L("N", "One lamp in the snow. Then ten. Then hundreds.", "warm", fx="glow"),
    L("N", "The clown! The man from the roller coaster! The whole line for the toilet!", "glad"),
    L("N", "They stand shoulder to shoulder. Two long rows, all the way to Haven. And between them, there's no wind at all.", "warm"),
    L("N", "So three boys and one small dog walk home, right through the middle.", "warm"),
    L("X", "Mind your step.", "warm"),
    L("N", "Eleven fifty-nine!", "panic", fx="tick"),
    L("C", "Come on! Come on, come on!", "panic"),
    L("N", "And the gate closes behind them.", "glad", fx="gate"),
])
# ---------------------------------------------------------------- 12. MESSAGE ONE
scene("aend", "atea", "Eleven seconds", ("00:00", "00:01"), "warm", [
    L("G", "You're late. Again.", "warm"),
    L("N", "Grandma counts the boys. One. Two. Three. She starts a new pair of mittens.", "warm", fx="needles"),
    L("N", "And the six cookies on the table? There was one for each of them. The small one is for Biscuit.", "warm"),
    L("N", "Billy takes a bite. And everything is good.", "glad"),
    L("N", "For eleven seconds.", "ominous"),
    L("N", "Then every radio in Haven switches itself on.", "ominous", fx="static"),
    L("V", "That was message one. Message two will begin at sunrise.", "calm"),
    L("N", "Grandma's needles stop. Billy drops his cookie. And all of the Returned say it. Together.", "ominous", fx="hit"),
    L("X", "Message two will begin at sunrise.", "ominous"),
    L("M", "What's message two?", "whisper"),
    L("C", "Nobody was ever supposed to hear message two.", "whisper", fx="hit"),
    L("N", "But Theo isn't listening. Theo is looking at the radio.", "ominous"),
    L("N", "He knows that voice.", "whisper"),
    L("T", "That's my mum.", "whisper", fx="blackout"),
    L("-", "", "ominous", hold=1.2),
])
scene("end", "end", "End card", ("00:01", "00:01"), "calm", [], hold=7.0, day=18)
exec(open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "staging.py")).read()) if __import__("os").path.exists(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "staging.py")) else None
if __name__ == "__main__":
    n = sum(len(l["t"].split()) for s in S for l in s["lines"]); print(sum(len(s["lines"]) for s in S), "lines", n, "words", f"~{n/2.55*.75/60 + sum(len(s['lines']) for s in S)*.5/60:.1f} min")
