"""MITTS SURVIVES: MESSAGE TWO (16:9, 1080p 60 fps). Starts on the second THE OTHER MITTS stopped: every radio said "Message two will begin at sunrise".

Voices: N narrator, M Mitts, T Theo, O Mrs. Okafor, G Grandma, C Captain Varga, P Dr. Pell, X the Returned, Y Billy (Mitts's voice), V Theo's mum (the message), H an unknown machine voice.
Same rules as THE OTHER MITTS (../RETENTION.md): hook = story, clock from the first minute, own colour world per scene, no shot over 4 s without something new,
a promise ("remember that") that pays off, and the biggest question of the series (why do the Returned wait?) answered inside the episode.
"""
S = []
def scene(id, set, title, clock, mood, lines, cast=None, **kw):
    S.append(dict(id=id, set=set, title=title, clock=clock, mood=mood, lines=lines, cast=cast or {}, **kw))
def L(w, t, mood="calm", **kw): return dict(w=w, t=t, mood=mood, **kw)

# ---------------------------------------------------------------- 1. SIX WORDS
scene("bhook", "bhook", "Six words", ("00:00", "00:01"), "ominous", [
    L("N", "At midnight, every Returned on Earth said the same six words.", "ominous", fx="hit"),
    L("X", "Message two will begin at sunrise.", "ominous"),
    L("N", "The man in the toll booth. The drivers on the bridge. The clown.", "ominous"),
    L("N", "Even the snowman.", "whisper"),
    L("N", "And then they all turned around. And looked at the same mountain.", "ominous", fx="hit"),
    L("N", "There's a tower on that mountain. With a red light. It's been dark for three years.", "ominous"),
    L("N", "It's not dark any more.", "whisper", fx="hum"),
])
# ---------------------------------------------------------------- 2. THE RED ENVELOPE
scene("bplan", "bplan", "The red envelope", ("00:05", "00:20"), "tense", [
    L("N", "Captain Varga puts a red envelope on the table. She has never shown it to anybody.", "tense"),
    L("C", "Every ship had one. Message one. Stay where you are. Wait for the next message.", "tense"),
    L("M", "Wait. That's why they're all waiting?", "whisper", fx="hit"),
    L("N", "Three years. In their cars. On their ladders. In the line for the toilet.", "weak"),
    L("N", "Nobody ever told them that they could stop.", "weak"),
    L("T", "And message two?", "whisper"),
    L("C", "Walk to the harbour. The ships will take you.", "tense"),
    L("N", "But there are no ships any more. There's only the sea.", "ominous", fx="hit"),
    L("M", "How many of them will hear it?", "whisper"),
    L("C", "All of them.", "whisper"),
    L("G", "Oh, lovely. I do like the seaside.", "warm"),
    L("N", "Nobody laughs.", "whisper"),
    L("P", "Theo. I knew I'd seen your face before. Your mother read the news.", "warm"),
    L("T", "She read the weather.", "weak"),
    L("N", "So. One tower. One mountain. Nine kilometres. And the sun comes up at twelve minutes past seven.", "tense", fx="tick"),
    L("O", "Then why are you all still standing here?", "tense"),
    L("N", "Oh, and one more thing. Every hour, the red light blinks. And every Returned goes blank. For ten seconds.", "ominous"),
    L("N", "Remember that. It's going to be a problem.", "glad"),
])
# ---------------------------------------------------------------- 2b. TWELVE STRONG FRIENDS (the hourly blink, shown once so it can hurt later)
scene("bsled", "bsled", "Twelve strong friends", ("00:40", "02:01"), "glad", [
    L("N", "The snowmobile is out of fuel. So Billy finds something better.", "calm"),
    L("N", "Twelve Returned. And one very long rope.", "glad", fx="hit"),
    L("N", "They never get tired. They never get cold. And they never ask, are we there yet?", "glad"),
    L("T", "Are we there yet?", "weak"),
    L("M", "Theo. It's been four minutes.", "tense"),
    L("N", "Over the hills! Through the forest! Past a very surprised owl!", "glad", fx="slide"),
    L("T", "Actually, this is really nice.", "warm"),
    L("N", "And then it's two o'clock.", "ominous", fx="tick"),
    L("N", "The red light blinks. And all twelve of them stop.", "ominous", fx="hit"),
    L("N", "The sled does not.", "whisper"),
    L("M", "Lean! Lean! Lean!", "panic"),
    L("N", "Under the rope! Between the legs! And into a very big pile of snow!", "panic", fx="crash"),
    L("X", "Message two will begin at sunrise.", "ominous"),
    L("N", "Eight. Nine. Ten. They wake up. And they look around for the sled.", "calm"),
    L("X", "Sorry.", "weak"),
])
# ---------------------------------------------------------------- 3. THE GRAND HOTEL
scene("blodge", "blodge", "The Grand Hotel", ("02:30", "02:48"), "ominous", [
    L("N", "At the bottom of the mountain, there's a grand hotel. With the only cable car to the top.", "ominous"),
    L("N", "Gold lamps. Red carpets. And a guest in every single chair.", "ominous"),
    L("X", "Welcome. Do you have a reservation?", "calm"),
    L("T", "Not again.", "whisper"),
    L("M", "We only need the cable car.", "tense"),
    L("X", "Do you have a reservation?", "calm"),
    L("N", "And every guest puts down his newspaper.", "ominous", fx="hit"),
    L("N", "Then Billy walks up to the desk. He thinks about it.", "tense"),
    L("Y", "Yes.", "warm"),
    L("N", "It's his second word. And it's a lie. Mitts has never been so proud.", "glad"),
    L("X", "Wonderful. Breakfast is at seven.", "warm", fx="ting"),
    L("N", "A porter comes to carry Theo's bags. Theo doesn't have any bags.", "calm"),
    L("N", "So he carries Theo.", "glad"),
    L("T", "Put me down! Sir! Sir!", "panic"),
    L("N", "The cable car only moves while somebody holds the lever. All the way down. All the time.", "tense", fx="creak"),
    L("Y", "Yes.", "warm"),
    L("M", "Are you sure, Billy?", "weak"),
    L("N", "Billy holds the lever.", "warm"),
])
# ---------------------------------------------------------------- 4. THE CABLE CAR (first big spectacle)
scene("bcable", "bcable", "The cable car", ("02:50", "03:06"), "tense", [
    L("N", "And up they go. Over the trees. Over the clouds.", "warm"),
    L("T", "Don't look down.", "whisper"),
    L("N", "Mitts looks down.", "calm"),
    L("N", "There is a lot of down.", "whisper"),
    L("N", "Theo holds on to Biscuit. Biscuit wishes he wouldn't.", "glad"),
    L("T", "I said something to her. My mum. On the last day.", "weak"),
    L("M", "What did you say?", "weak"),
    L("N", "And then it's three o'clock.", "ominous", fx="tick"),
    L("N", "The red light blinks. And down in the hotel, Billy's hand opens.", "ominous", fx="hit"),
    L("N", "The cable car stops.", "panic", fx="creak"),
    L("M", "Ten seconds! It's only ten seconds!", "panic"),
    L("N", "Eight. Nine. Ten. Billy blinks. Billy grabs the lever!", "tense"),
    L("N", "And it's frozen solid.", "ominous"),
    L("N", "Then there are footsteps. On the roof.", "whisper", fx="steps"),
    L("T", "We're two hundred metres up. Who's on the roof?", "whisper"),
    L("N", "A face comes down in front of the window.", "ominous", fx="hit"),
    L("X", "Maintenance.", "calm"),
    L("N", "He's been fixing this cable for three years. Nobody ever told him to stop.", "glad"),
    L("X", "Just a little ice.", "calm"),
    L("N", "He hits it with a hammer. The ice breaks off. It falls down. And it lands on the mountain.", "tense", fx="clonk"),
    L("N", "And the mountain wakes up.", "ominous", fx="rumble"),
    L("T", "Avalanche!", "panic"),
    L("N", "The whole mountain is coming down! And the first tower goes! And the second one!", "panic", fx="crash"),
    L("M", "Billy! Pull! Pull!", "panic"),
    L("N", "Billy pulls! The porter pulls! The lady from the front desk pulls!", "panic"),
    L("N", "The lever moves! And the cable car shoots up the mountain!", "glad", fx="slide"),
    L("N", "They crash into the top. And behind them, the cable snaps.", "panic", fx="crash"),
    L("T", "So how do we get back down?", "weak"),
    L("M", "One problem at a time.", "weak"),
])
# ---------------------------------------------------------------- 4b. THE WALTZ (added so the episode runs over 10 minutes; Theo's mum before we meet her)
scene("bice", "bice", "The waltz", ("03:54", "04:06"), "warm", [
    L("N", "Between them and the tower, there's a frozen lake. And on the lake, there's a party.", "warm"),
    L("N", "Forty Returned, on ice skates. They've been dancing the same waltz for three years.", "glad"),
    L("M", "We'll just walk around it.", "calm"),
    L("N", "Around it, that's two hours. Across it, that's two minutes.", "tense"),
    L("N", "So they step on the ice. And forty heads turn.", "ominous", fx="hit"),
    L("N", "Nobody is angry. They're just waiting for something.", "whisper"),
    L("M", "Theo. I think we have to dance.", "whisper"),
    L("N", "Mitts dances with Biscuit. It doesn't go well.", "glad"),
    L("N", "But Theo takes the hand of a lady in a red dress. And he flies.", "warm"),
    L("M", "Where did you learn that?", "glad"),
    L("T", "In our kitchen. My mum taught me.", "weak"),
    L("N", "And for a moment, he forgets what time it is.", "weak"),
    L("N", "It's four o'clock.", "ominous", fx="tick"),
    L("N", "The red light blinks. Forty dancers stop. All in one spot.", "ominous", fx="hit"),
    L("N", "And under their feet, the ice says something.", "whisper"),
    L("T", "We're too heavy! They have to get off the ice!", "panic"),
    L("M", "They can't walk! They're blank!", "panic"),
    L("N", "No. They can't walk. But they're on skates.", "tense"),
    L("N", "So Mitts pushes the first one.", "tense"),
    L("N", "The first one pushes the second one! The second one pushes the third one!", "panic", fx="slide"),
    L("N", "Forty frozen dancers slide over the lake. Like the politest train in the world.", "glad"),
    L("N", "And right behind them, the ice breaks!", "panic", fx="crash"),
    L("M", "Run, Biscuit! Run!", "panic"),
    L("N", "Eight. Nine. Ten.", "tense"),
    L("N", "The lady in the red dress opens her eyes. She's on the other side. And she's still holding Theo's hand.", "warm"),
    L("X", "Thank you for the dance.", "warm"),
    L("T", "Thank my mum.", "weak"),
])
# ---------------------------------------------------------------- 5. THE ELEVATOR (the like + subscribe break: the buttons in the lift)
scene("belev", "belev", "Going up", ("04:50", "05:02"), "glad", [
    L("N", "The tower has sixty floors. And one elevator.", "calm"),
    L("N", "The doors open. It's full.", "ominous", fx="ding"),
    L("N", "They get in anyway.", "whisper"),
    L("N", "Nobody says anything. Nobody ever says anything in an elevator.", "calm", fx="muzak"),
    L("X", "Cold today.", "calm"),
    L("T", "Yes. Very.", "whisper"),
    L("X", "Could be worse.", "calm"),
    L("N", "Floor nine. A man gets out. He looks around. He gets back in.", "glad", fx="ding"),
    L("X", "Wrong floor.", "calm"),
    L("T", "Mitts. What time is it?", "whisper"),
    L("M", "It's one minute to five.", "whisper", fx="tick"),
    L("N", "The light goes red. And four heads turn around. All the way around.", "ominous", fx="hit"),
    L("X", "Message two will begin at sunrise.", "ominous"),
    L("T", "I'm taking the stairs.", "panic"),
    L("N", "There are fifty-one floors to go. Theo takes the stairs.", "glad"),
])
# ---------------------------------------------------------------- 6. ON AIR
scene("bstudio", "bstudio", "On air", ("05:20", "06:02"), "weak", [
    L("N", "Mitts and Biscuit need two minutes to get to the top. Theo needs forty.", "glad", fx="ding"),
    L("T", "Don't. Say. Anything.", "weak"),
    L("M", "There was music.", "calm"),
    L("N", "The top floor. One long corridor. One red sign. On air.", "ominous"),
    L("N", "And the whole window is covered in paper stars.", "warm"),
    L("T", "She made these. Every Christmas.", "weak"),
    L("N", "Behind the glass, a woman sits at a microphone. One finger is on a button. She hasn't moved it for three years.", "ominous"),
    L("T", "Mum?", "weak"),
    L("N", "She doesn't turn around.", "weak"),
    L("N", "There are two tapes. Message one. And message two. And message two is already in the machine.", "tense"),
    L("N", "And there's a note. Hold to wait. Let go to play.", "ominous", fx="hit"),
    L("M", "They only listen to her. So she has to say something else. Theo, talk to her.", "tense"),
    L("T", "I can't. That's the problem.", "weak"),
    L("N", "The last day. Theo and his mum have a fight. It's about a haircut.", "weak"),
    L("T", "Don't ever talk to me again!", "panic", fx="hit"),
    L("N", "The Returned hold on to the last thing you told them.", "weak"),
    L("N", "So she never has.", "weak"),
])
# ---------------------------------------------------------------- 7. THE SEASIDE (Haven)
scene("bgate", "bgate", "The seaside", ("06:40", "06:44"), "tense", [
    L("N", "In Haven, Grandma puts on her coat.", "ominous"),
    L("G", "I mustn't miss the boat.", "calm"),
    L("O", "There is no boat.", "tense"),
    L("N", "Four hundred Returned are standing at the gate. All looking at the sea.", "ominous"),
    L("N", "So Mrs. Okafor takes the yellow wool. She ties one end to Grandma. And the other end to herself.", "tense"),
    L("G", "What are you doing, dear?", "calm"),
    L("O", "If you go, I go. And I hate swimming.", "tense"),
])
# ---------------------------------------------------------------- 8. THE WIRE (climax)
scene("bmast", "bmast", "The wire", ("06:50", "07:10"), "tense", [
    L("N", "Theo tells his mum everything. The cave. The river. The hat. She doesn't move.", "weak"),
    L("N", "And then all the lights go out.", "ominous", fx="dark"),
    L("N", "Up on the mast, the wire has snapped. Without it, nobody can hear anything.", "tense"),
    L("T", "But that's good! No message. Nobody walks into the sea!", "tense"),
    L("M", "And nobody ever wakes up.", "weak"),
    L("N", "Mitts thinks about Grandma. She has waited long enough.", "warm"),
    L("N", "So he goes outside.", "tense", fx="wind"),
    L("N", "Two hundred metres of ladder. And all of it is ice.", "tense"),
    L("N", "His foot slips!", "panic", fx="hit"),
    L("N", "He's got it. He's got it.", "whisper"),
    L("N", "One end of the wire is on the left. The other end is on the right. And they don't reach.", "tense"),
    L("N", "There's a piece missing. And it's about as big as Mitts.", "ominous"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "whisper"),
    L("N", "Ten thousand volts. And two yellow mittens.", "tense"),
    L("G", "They'll keep him safe.", "warm"),
    L("N", "He grabs both ends!", "panic", fx="zap"),
    L("N", "The lights come on. And Mitts is holding the wire. If Theo fails, he's holding it for the wrong message.", "tense"),
    L("M", "Theo! I trust you! Talk to her!", "panic"),
])
# ---------------------------------------------------------------- 9. SUNRISE
scene("bsun", "bstudio", "Sunrise", ("07:10", "07:13"), "weak", [
    L("N", "Eleven minutes past seven. The sky turns pink.", "tense", fx="tick"),
    L("T", "Mum. I didn't mean it.", "weak"),
    L("T", "You can talk to me again. Please. Talk to me.", "weak"),
    L("N", "Nothing.", "whisper"),
    L("N", "The sun comes over the mountain. And her finger lets go of the button.", "ominous", fx="hit"),
    L("N", "The tape starts to turn.", "panic", fx="tape"),
    L("V", "This is message two. Thank you for waiting.", "calm"),
    L("N", "Every head on Earth lifts up. Grandma takes one step. The yellow wool goes tight.", "panic"),
    L("V", "Please walk to the...", "calm"),
    L("N", "Click. A hand stops the tape.", "tense", fx="hit"),
    L("N", "It isn't Theo's.", "whisper"),
    L("V", "Theo? You still need a haircut.", "weak"),
    L("T", "Mum.", "weak"),
    L("N", "She looks at the microphone. She looks at the sun. And she moves a little closer.", "warm"),
    L("V", "Good morning, everybody. This is message two.", "warm"),
    L("V", "You don't have to wait any more. Go and find the person who's looking for you.", "warm"),
])
# ---------------------------------------------------------------- 10. GOOD MORNING
scene("bwake", "bwake", "Good morning", ("07:14", "07:30"), "glad", [
    L("N", "On the bridge, thirty car doors open. And this time, nobody gets back in.", "glad", fx="doors"),
    L("N", "The man in the toll booth takes off his hat. And he goes home.", "warm"),
    L("N", "On Juniper Lane, the lights on the ladder finally work.", "glad", fx="glow"),
    L("N", "And the line for the toilet moves!", "glad"),
    L("N", "Billy lets go of the lever. And he says his third word.", "warm"),
    L("Y", "Morning.", "glad"),
    L("N", "In Haven, Grandma wakes up. Tied to a very angry old lady.", "glad"),
    L("O", "Did you sleep well?", "tense"),
    L("G", "You're sitting on my wool, dear.", "warm"),
    L("N", "And up on the mast, Mitts is still holding on. His mittens are smoking. And he's laughing.", "glad"),
    L("T", "Mitts! You can let go now!", "glad"),
    L("M", "I can't feel my face!", "glad"),
])
# ---------------------------------------------------------------- 11. MESSAGE THREE
scene("bend", "bstudio", "Click", ("07:40", "07:41"), "ominous", [
    L("N", "They did it. The whole world is awake.", "glad"),
    L("V", "What's that on your head?", "warm"),
    L("T", "It's a hat, Mum.", "weak"),
    L("V", "I love it. You're still getting a haircut.", "warm"),
    L("N", "And then the machine goes click.", "ominous", fx="click"),
    L("N", "There's a third tape in it. Nobody put it there.", "ominous", fx="hit"),
    L("H", "Signal received. Thank you. Stay where you are. We are coming.", "ominous"),
    L("T", "Mum? Who is that?", "whisper"),
    L("V", "I don't know. I only recorded two.", "whisper", fx="hit"),
    L("N", "Far out over the sea, one red light goes on. Then ten. Then hundreds.", "ominous", fx="hum"),
    L("N", "And this time, Biscuit doesn't wag his tail.", "tense"),
    L("N", "He growls.", "whisper", fx="blackout"),
    L("-", "", "ominous", hold=1.4),
])
scene("end", "end", "End card", ("07:41", "07:41"), "calm", [], hold=7.0, day=18)
exec(open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "staging.py")).read()) if __import__("os").path.exists(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "staging.py")) else None
if __name__ == "__main__":
    n = sum(len(l["t"].split()) for s in S for l in s["lines"]); print(sum(len(s["lines"]) for s in S), "lines", n, "words", f"~{n/2.55*.75/60 + sum(len(s['lines']) for s in S)*.5/60:.1f} min")
