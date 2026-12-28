"""MITTS SURVIVES: THE GIFT (16:9, 1080p 60 fps). Picks up from SILENT NIGHT (a present under the tree: "For Mitts").

Voices: N narrator, M Mitts, T Theo, O Mrs. Okafor, C Captain Varga, G Grandma (new), X the Returned, Y the other Mitts (Mitts's own voice).
Written to the pacing rules in ../RETENTION.md (user, 28 Dec: weak hooks, retention falls after the first seconds/minutes, rework the pacing):
 - frame one is the strangest image of the episode, already moving; the title is an overlay, never a stop; no calm restart after the hook
 - one goal, one ticking clock on screen, one yellow thread to follow
 - short sentences, a new picture every 2-3 s, a joke or a scare every 20-30 s
 - spectacle at about 3 min (the sign ride) and about 6 min (the room of mittens, then the voice on the radio); a new question closes every scene
 - the calm, emotional scene sits in the middle, after the viewer is invested; the ending never says it is the ending
"""
S = []
def scene(id, set, title, clock, mood, lines, cast=None, **kw):
    S.append(dict(id=id, set=set, title=title, clock=clock, mood=mood, lines=lines, cast=cast or {}, **kw))
def L(w, t, mood="calm", **kw): return dict(w=w, t=t, mood=mood, **kw)

# ---------------------------------------------------------------- HOOK: the mitten is moving
scene("ghook", "field", "The mitten", ("09:11", "09:12"), "tense", [
    L("N", "Something is pulling this mitten across the snow.", "tense", cam="insert pull", cut="0.62:at 1750 600 .95", fx="hit", act="M:run 2500 +.9; B:run 2150 +1.0"),
    L("N", "Nobody is touching it.", "ominous", cam="insert pull2"),
    L("N", "It was a Christmas present, from a woman who died twelve hundred days ago.", "ominous", cam="insert photo", cut="0.62:insert photo2"),
    L("M", "Grandma?", "whisper", cam="close M", place="M:2100; B:1750"),
    L("N", "And there was something else in the box. It's ticking.", "ominous", cam="insert clock", fx="tick"),
    L("N", "Wait. Go back one minute.", "calm", cam="insert rewind", fx="rewind"),
], cast={"M": (1150, "stand"), "B": (900, "stand")}, day=18, winter=1, xmas=1)

# ---------------------------------------------------------------- 1. THE BOX
scene("gbox", "field", "The box", ("09:10", "09:20"), "tense", [
    L("N", "Christmas morning in Haven. The gate was locked all night. But bare footprints go right up to the tree.", "tense", cam="insert prints", cut="0.5:at 1300 560 .72"),
    L("O", "Nobody touch that box.", "tense", cam="talk O"),
    L("N", "Biscuit touches the box.", "glad", cam="at 1440 760 1.7"),
    L("N", "The box goes tick.", "ominous", cam="insert boxtick", fx="tick"),
    L("T", "Mitts. Why is it ticking?", "tense", cam="close T"),
    L("N", "Everybody takes three big steps back. Mitts takes one step forward.", "tense", cam="at 1300 580 .75", cut="0.6:at 1330 640 1.4", act="O:walk 420 +.1; C:walk 30 +.1; T:walk 2230 +.1; B:walk 900 +.1; M:walk 1300 +2.1"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "whisper", cam="close M"),
    L("N", "He pulls off the chain. He tears off the paper.", "tense", cam="insert unwrap"),
    L("N", "An alarm clock. Set for nine o'clock tonight.", "ominous", cam="insert clock", fx="tick"),
    L("N", "And one small yellow mitten.", "calm", cam="insert mitten"),
    L("T", "Is that yours?", "calm", cam="talk T", act="T:walk 1780 +.1"),
    L("M", "No. You're wearing mine.", "calm", cam="talk M"),
    L("N", "Only one person ever knitted these. Mitts's grandma. She was in the city when the bomb fell.", "ominous", cam="insert photo", cut="0.55:insert photo2"),
    L("N", "And the wool is still warm.", "whisper", cam="close M"),
    L("N", "Then the loose thread goes tight.", "ominous", cam="insert thread", fx="tight"),
    L("N", "And the mitten jumps right out of his hand!", "panic", cam="at 1500 640 1.2", fx="hit"),
    L("N", "Across the field! Past the paper stars! Straight at the wall!", "panic", cam="at 2000 600 .85", cut="0.55:at 2700 600 .85", act="T:run 3380 +.0; M:run 3000 +.3; B:run 2700 +.4"),
    L("N", "Biscuit catches it! And something, on the other end, pulls back.", "panic", cam="insert tug", fx="tight"),
], cast={"M": (1080, "stand"), "B": (1290, "stand"), "O": (680, "stand"), "C": (290, "stand"), "T": (1850, "stand", -1)}, day=18, winter=1, xmas=1)

# ---------------------------------------------------------------- 2. THE DRAIN MOUTH (inside the wall)
scene("ghole", "drainin", "The hole in the wall", ("09:12", "09:25"), "tense", [
    L("N", "The thread goes behind the firewood. Into an old drain. A drain that nobody knew was there.", "tense", cam="at 760 600 .8", cut="0.45:at 1200 720 1.5", act="M:walk 800 +.5; B:run 1010 +.1"),
    L("C", "So that's how it got in.", "tense", cam="talk C", act="C:walk -330 +.0"),
    L("O", "And if one of them can get in, so can four hundred.", "tense", cam="talk O"),
    L("N", "The thread twitches. Three times. Like somebody waving.", "ominous", cam="insert twitch", fx="tight"),
    L("M", "She's on the other end. I'm going.", "tense", cam="talk M"),
    L("O", "It's a trap, young man. It has bait, and a string.", "tense", cam="talk O"),
    L("M", "I know. But I made her a promise.", "weak", cam="close M"),
    L("T", "Then I'm coming too. Brother.", "warm", cam="talk T"),
    L("C", "We'll block it behind you. Nothing else gets in.", "tense", cam="talk C"),
    L("O", "Be back before that clock rings.", "tense", cam="talk O"),
    L("N", "Nobody knows what happens at nine. Nobody wants to find out.", "ominous", cam="insert clockhud", fx="tick"),
], cast={"M": (420, "stand"), "B": (640, "stand"), "O": (40, "stand"), "C": (-900, "stand"), "T": (1560, "stand", -1)}, day=18, winter=1, xmas=0)

# ---------------------------------------------------------------- 3. THE PIPE
scene("gpipe", "pipe", "The pipe", ("09:26", "09:50"), "ominous", [
    L("N", "The pipe is black, and wet, and very long. The yellow thread runs down the middle, into the dark.", "ominous", cam="at 500 600 .85", cut="0.5:at 900 640 1.05", act="M:walk 1050 +.3; T:walk 420 +.3; B:run 1300 +.0"),
    L("N", "And with every step, Biscuit's new silver bell goes ting.", "calm", cam="at 1250 700 1.5", fx="ting"),
    L("T", "What did you promise her?", "calm", cam="talk T"),
    L("N", "She phoned him, the night before the bomb. She asked when he was coming to see her.", "warm", cam="insert phone"),
    L("M", "I'll come at Christmas, Grandma. I promise.", "weak", cam="insert phone2"),
    L("N", "He never came.", "weak", cam="close M"),
    L("N", "Ting.", "whisper", cam="close B", fx="ting"),
    L("N", "And something in the dark breathes in.", "ominous", cam="at 2100 660 1.1", fx="breath"),
    L("N", "It's one of the Returned. Sitting against the wall. Fast asleep.", "ominous", cam="at 2100 700 1.5"),
    L("T", "Mitts. The bell.", "whisper", cam="talk T"),
    L("N", "Mitts closes his hand around the bell.", "tense", cam="insert bell"),
    L("N", "One step past it. Two steps. Three. Theo isn't even breathing.", "whisper", cam="at 1900 640 .95", act="B:run 2680 +.0; M:walk 2440 +.5; T:walk 1800 +.6"),
    L("N", "Biscuit sneezes.", "glad", cam="close B", fx="sneeze"),
    L("N", "The eyes open.", "ominous", cam="insert eyes", fx="hit"),
    L("N", "And it isn't one. The whole wall is moving!", "panic", cam="at 1900 640 .8"),
    L("T", "Run!", "panic", cam="close T"),
    L("N", "Light! The end of the pipe! And after the end of the pipe, there's nothing. Just a very steep hill.", "panic", cam="at 3100 620 .85", cut="0.32:at 3700 620 .85; 0.72:insert cliff", act="B:run 4500 +.0; M:run 4180 +.45; T:run 3800 +.55"),
], cast={"M": (420, "stand"), "B": (700, "stand"), "T": (40, "stand")}, day=18, winter=1, night=1)

# ---------------------------------------------------------------- 4. THE SIGN RIDE (first big spectacle, ~3 min)
scene("gslope", "slope", "Stop", ("09:50", "09:52"), "panic", [
    L("N", "They land on an old road sign. And the sign starts to slide.", "panic", cam="ride 0 .95", cut="0.5:ride 1 1.2", fx="slide"),
    L("M", "No no no no no!", "panic", cam="ride 2 1.9"),
    L("N", "Down the hill! Between the trees! Sixty kilometres an hour, on a sign that says stop!", "panic", cam="ride 0 .8", cut="0.4:ride 3 1.1; 0.72:insert stopsign", fx="slide"),
    L("T", "It says stop!", "panic", cam="ride 5 1.7"),
    L("M", "I can read!", "panic", cam="ride 2 1.9"),
    L("N", "Forty Returned come pouring out of the pipe. And they are fast.", "panic", cam="ride 4 .72"),
    L("T", "Left! Lean left!", "panic", cam="ride 5 1.7"),
    L("N", "A tree! A fence! A post box!", "panic", cam="ride 0 1.0"),
    L("N", "A buried car! It's a ramp!", "panic", cam="ride 6 .85", fx="slide"),
    L("N", "And for one second, everything goes quiet.", "whisper", cam="ride 0 .9", fx="air"),
    L("N", "Biscuit loves this.", "glad", cam="ride 7 2.6"),
    L("N", "Bang! The sign breaks in half!", "panic", cam="ride 0 1.0", fx="hit"),
    L("N", "They stop at a little white fence. And behind them, the Returned stop too. Every single one.", "tense", cam="ride 8 .8", cut="0.45:ride 4 .72"),
    L("T", "Why did they stop?", "whisper", cam="ride 5 1.6"),
    L("N", "Nobody answers. Because the thread is moving again. And there's a sign. Juniper Lane, ten kilometres.", "ominous", cam="insert juniper"),
    L("M", "That's her street.", "whisper", cam="ride 2 1.9"),
], cast={}, day=18, winter=1)

# ---------------------------------------------------------------- 4b. THE TOLL BOOTH
scene("gtoll", "toll", "The toll booth", ("11:50", "12:05"), "tense", [
    L("N", "Two hours later, the thread runs into a toll booth. It's the only way over the bridge.", "tense", cam="at 700 580 .8", cut="0.5:at 1500 560 .75", act="M:walk 960 +.1; B:run 1200 +.1; T:walk 560 +.1"),
    L("N", "And there's a man in the window. He's pale. He's covered in ice. And he's still at work.", "ominous", cam="at 1330 620 1.6", cut="0.6:at 1330 600 2.3"),
    L("X", "Two coins, please.", "weak", cam="at 1330 600 2.3"),
    L("T", "Is he serious?", "whisper", cam="close T"),
    L("M", "Nobody has had coins for three years.", "tense", cam="close M"),
    L("X", "Two coins, please.", "weak", cam="at 1330 600 2.3"),
    L("N", "So Theo tries to lift the barrier.", "tense", cam="at 1800 620 1.0", place="T:1600", fx="creak"),
    L("N", "And in every car on the bridge, a pale head turns around.", "ominous", cam="at 3150 600 .72", fx="hit"),
    L("T", "Not touching it. Nobody's touching it.", "whisper", cam="close T"),
    L("N", "Mitts empties his pockets. A paper star. Some string. And a very old sweet.", "calm", cam="insert pockets"),
    L("X", "Two coins. Please.", "ominous", cam="at 1330 600 2.3"),
    L("N", "And a long, cold arm comes out of the window.", "ominous", cam="at 1130 620 1.3"),
    L("N", "Biscuit steps back. And his bell goes ting.", "calm", cam="close B", fx="ting"),
    L("N", "The arm stops. The man likes the bell.", "whisper", cam="at 1200 610 1.5"),
    L("M", "Oh, no. Not his bell.", "weak", cam="close M"),
    L("N", "Biscuit thinks about it. Then he lifts his chin.", "warm", cam="close B"),
    L("N", "One silver bell. The man holds it up to his ear. And he smiles.", "warm", cam="insert counter", cut="0.38:at 1330 600 2.3", fx="ting"),
    L("N", "The barrier goes up.", "glad", cam="at 1950 540 .85", fx="creak"),
    L("X", "Have a nice day.", "warm", cam="at 1330 600 2.3"),
    L("N", "They walk past the frozen cars. Thirty drivers, waiting in line for three years.", "ominous", cam="at 2500 580 .75", cut="0.5:at 3100 580 .8", place="T:2060", act="T:walk 3560 +.0; B:run 3200 +.9; M:walk 2860 +.8"),
    L("T", "I hate this road.", "whisper", cam="talk T"),
    L("N", "And Theo leans on a car.", "calm", cam="at 3560 620 1.15"),
    L("N", "The alarm goes off!", "panic", cam="insert caralarm", fx="horn"),
    L("N", "And every door on the bridge opens at the same time.", "ominous", cam="at 3150 580 .7", fx="doors"),
    L("M", "Theo!", "panic", cam="close M"),
    L("T", "I know!", "panic", cam="close T"),
    L("X", "Back in line, please.", "calm", cam="at 1330 600 2.3"),
    L("N", "And all thirty of them get back in their cars. And close the doors.", "glad", cam="at 3150 580 .7", fx="doors2"),
    L("T", "I love this road.", "glad", cam="close T"),
], cast={"M": (380, "stand"), "B": (640, "stand"), "T": (0, "stand")}, day=18, winter=1)

# ---------------------------------------------------------------- 5. JUNIPER LANE
scene("glane", "lane", "Juniper Lane", ("15:40", "16:10"), "ominous", [
    L("N", "They follow the thread all day. And when the sky turns purple, there it is.", "calm", cam="insert trek", cut="0.6:at 500 560 .72"),
    L("N", "Every house has a candle in the window. A wreath on the door. Somebody has swept the path.", "ominous", cam="at 560 560 1.35", cut="0.36:at 640 600 1.7; 0.7:at 900 640 1.0", act="M:walk 420 +.1; B:run 660 +.0; T:walk 20 +.1"),
    L("T", "Who lives here?", "whisper", cam="talk T"),
    L("M", "Nobody. Not for three years.", "whisper", cam="talk M"),
    L("N", "A man on a ladder is hanging up Christmas lights. The lights don't work. And the man is pale.", "ominous", cam="at 1420 480 1.0", cut="0.6:at 1470 380 2.0"),
    L("N", "A woman holds out a tray of cookies. They're made of snow.", "ominous", cam="at 2200 620 1.3"),
    L("X", "Drive safe. Text me when you get there.", "whisper", cam="at 2200 560 2.0"),
    L("N", "Two children pat a snowman. And pat it. And pat it.", "ominous", cam="at 3020 700 1.35"),
    L("T", "They're doing the last normal thing they remember.", "weak", cam="talk T"),
    L("N", "Then the yellow thread twitches. And every head in the street turns to look at it.", "ominous", cam="insert twitch2", cut="0.42:at 1800 560 .62", fx="tight"),
    L("N", "So they walk. Slowly. Don't run. Don't shout. Don't look at the snowman.", "whisper", cam="at 1700 600 .85", cut="0.55:at 2400 600 .85", act="B:run 3480 +.0; M:walk 3240 +.3; T:walk 2840 +.4"),
    L("N", "Mitts looks at the snowman.", "whisper", cam="close M", act="M:face -1 +.2"),
    L("N", "The snowman blinks.", "ominous", cam="insert snowman", fx="hit"),
    L("N", "Number seventeen. The last house. The thread goes under the door.", "tense", cam="at 4150 560 .85", cut="0.55:at 4300 760 1.6", act="M:walk 4080 +.0; B:walk 3860 +.1; T:walk 3560 +.0"),
    L("N", "Mitts lifts his hand to knock. And the door opens by itself.", "ominous", cam="at 4200 620 1.25", fx="creak"),
], cast={"M": (0, "stand"), "B": (240, "stand"), "T": (-400, "stand")}, day=18, winter=1)

# ---------------------------------------------------------------- 6. NUMBER SEVENTEEN (second big spectacle, ~6 min)
scene("groom", "granny", "Number seventeen", ("16:12", "17:30"), "warm", [
    L("N", "Inside, everything is yellow.", "whisper", cam="at 1100 520 .72", fx="glow"),
    L("N", "Mittens. On the lamps. On the walls. From the floor to the ceiling. Hundreds, and hundreds, of little yellow mittens.", "ominous", cam="at 700 380 1.3", cut="0.25:at 1300 300 1.3; 0.5:at 1100 520 .72", act="M:walk 760 +.3; B:run 480 +1.3; T:walk 160 +1.7"),
    L("N", "Twelve hundred and twenty-one. One for every day that he didn't come.", "weak", cam="insert tally"),
    L("N", "And in the corner, in a big green chair, somebody is knitting.", "ominous", cam="at 1750 600 1.1", cut="0.55:insert needles", fx="needles"),
    L("N", "Her feet are bare. And wet. And blue.", "ominous", cam="insert feet"),
    L("M", "Grandma?", "whisper", cam="close M"),
    L("N", "The needles stop.", "whisper", cam="insert needles2"),
    L("G", "I'll come at Christmas, Grandma. I promise.", "weak", cam="close G"),
    L("N", "It's her voice. But those are his words. The last ones he ever said to her.", "weak", cam="close M", cut="0.5:insert phone2"),
    L("N", "The Returned hold on to the last thing you told them. And they wait.", "weak", cam="at 1250 560 .95"),
    L("N", "Mitts kneels down in front of her. He pulls on the mitten. It's a bit small now.", "warm", cam="at 1450 640 1.2", cut="0.5:insert putmitten", act="M:walk 1395 +.0; M:kneel +2.0"),
    L("M", "It's Christmas, Grandma. I came.", "weak", cam="at 1500 640 1.6"),
    L("N", "Nothing.", "whisper", cam="close G"),
    L("N", "And then one cold hand comes up, and pats his cheek.", "warm", cam="at 1500 640 1.9"),
    L("G", "You're late.", "warm", cam="close G"),
    L("N", "Nobody ever said that to her. Those are new words. And the Returned don't have new words.", "tense", cam="close M", cut="0.55:close T"),
    L("T", "Mitts. She's waking up.", "whisper", cam="talk T"),
    L("G", "And you're thin. Who's this one? He's thin as well.", "warm", cam="close G"),
    L("T", "Merry Christmas, ma'am.", "glad", cam="close T"),
    L("G", "Sit down, all of you. There's soup.", "warm", cam="close G"),
    L("N", "The soup is snow. With one orange carrot in it.", "glad", cam="insert soup"),
    L("T", "It's delicious, ma'am.", "weak", cam="close T"),
    L("N", "Outside, a snowman is looking for his nose.", "glad", cam="insert nonose"),
    L("G", "I told the others to let you pass. They're good people. A bit slow.", "warm", cam="close G"),
    L("N", "And that's when the old radio on the shelf switches itself on.", "ominous", cam="insert oldradio", fx="static"),
    L("Y", "Nine o'clock, everybody. When I call, you come home.", "ominous", cam="insert oldradio2"),
    L("N", "Theo looks at Mitts. Mitts's mouth is closed.", "ominous", cam="close T", cut="0.45:close M", act="M:stand +.0"),
    L("T", "Mitts. That's your voice.", "whisper", cam="talk T", fx="hit"),
], cast={"M": (300, "stand"), "B": (40, "stand"), "T": (-180, "stand"), "G": (1760, "sit", -1)}, day=18, winter=0)

# ---------------------------------------------------------------- 7. THE CALLER
scene("gcall", "granny", "The boy who calls", ("17:30", "17:34"), "ominous", [
    L("G", "That's the boy who calls us. When he calls, I'm not me any more. I just walk.", "weak", cam="close G"),
    L("M", "Walk where?", "tense", cam="talk M"),
    L("G", "There's a big place, with lights. He's going to open the gate for us. From the inside.", "weak", cam="close G", cut="0.35:insert vision"),
    L("M", "What does he look like?", "tense", cam="talk M"),
    L("G", "A nice boy. Green hoodie. Red headband. He carried your present for me.", "warm", cam="close G", cut="0.35:insert carrier"),
    L("N", "The bare footprints. Right up to the tree.", "ominous", cam="insert prints2", fx="hit"),
    L("T", "Mitts. There's another you.", "whisper", cam="talk T"),
    L("M", "There can't be another me. One of me is already too much.", "tense", cam="close M"),
    L("N", "And he never left Haven. He's been inside since last night.", "ominous", cam="insert inside"),
    L("N", "Haven. Four hundred and one people. Mrs. Okafor. The captain.", "ominous", cam="insert vision2"),
    L("M", "Mrs. Okafor! Come in! Somebody's going to open the gate!", "panic", cam="close M"),
    L("N", "Static.", "ominous", cam="insert walkie", fx="static"),
    L("Y", "Don't worry, Mitts. I'm already here.", "whisper", cam="insert walkie2", fx="hit"),
], cast={"M": (1180, "stand"), "B": (900, "stand"), "T": (400, "stand"), "G": (1760, "sit", -1)}, day=18, winter=0)

# ---------------------------------------------------------------- 8. HAVEN: the boy with the headband
scene("gtea", "field", "The boy with the headband", ("19:40", "19:44"), "ominous", [
    L("N", "Haven. Seven forty. Mrs. Okafor is pouring herself a proper cup of tea.", "calm", cam="at 200 560 .8", cut="0.45:insert teapour"),
    L("N", "And a boy walks past her. Red headband. Green hoodie.", "ominous", cam="at 500 600 .95"),
    L("O", "Mitts! You're back early. Where's Theo?", "warm", cam="close O"),
    L("N", "He stops. He doesn't turn around.", "ominous", cam="insert backhead"),
    L("Y", "Okay. Okay okay okay.", "whisper", cam="insert backhead"),
    L("N", "That's exactly what Mitts always says. But something is wrong.", "tense", cam="close O"),
    L("N", "It's twelve below zero. Her breath is a white cloud.", "tense", cam="insert breath1"),
    L("N", "He doesn't have any breath.", "ominous", cam="insert breath2", fx="hit"),
    L("N", "Mrs. Okafor puts down her tea. She thinks about it. And she picks it up again.", "tense", cam="at 100 640 1.4"),
], cast={"O": (60, "stand")}, day=18, winter=1, xmas=1, night=1)

# ---------------------------------------------------------------- 8b. THE KEY
scene("gfake", "field", "The key", ("19:46", "19:55"), "ominous", [
    L("N", "The boy walks through Haven as if he lives there.", "ominous", cam="at 420 580 .85"),
    L("N", "A little girl gives him a cookie. He doesn't eat it. He puts it in his pocket, with the others.", "ominous", cam="at 640 640 1.2", cut="0.55:insert cookies"),
    L("N", "Captain Varga is counting the firewood. She doesn't look up.", "calm", cam="at 1500 600 .95"),
    L("Y", "Captain? The lock on the gate is frozen. I can fix it.", "calm", cam="at 1400 600 1.15"),
    L("C", "Good boy. Here's the key.", "warm", cam="close C"),
    L("N", "His hand is so cold that the key sticks to it.", "ominous", cam="insert key", fx="hit"),
    L("N", "One minute later, Mrs. Okafor comes running. With her tea.", "tense", cam="at 1150 600 .95", place="O:200", act="O:run 1180 +.2"),
    L("O", "Where's Mitts?", "tense", cam="talk O"),
    L("C", "Fixing the gate. I gave him the key.", "calm", cam="talk C"),
    L("N", "Mrs. Okafor points at the snow.", "tense", cam="insert prints3"),
    L("O", "Since when does Mitts not wear shoes?", "tense", cam="close O", fx="hit"),
    L("N", "The captain looks at the footprints. Then she runs.", "panic", cam="at 1900 600 .85", act="C:run 3300 +1.4"),
    L("C", "I'll take the gate!", "panic", cam="insert runC"),
    L("O", "I'll take my tea.", "calm", cam="close O"),
], cast={"O": (-900, "stand"), "C": (1620, "stand", 1)}, day=18, winter=1, xmas=1, night=1)

# ---------------------------------------------------------------- 9. THE SNOWMOBILE
scene("gride", "ride", "Grandpa's snowmobile", ("20:05", "20:52"), "panic", [
    L("N", "Eleven kilometres away, Grandma opens the garage.", "tense", cam="garage 0 .8", fx="creak"),
    L("N", "Under a sheet, under three years of dust: Grandpa's snowmobile. With flames on it.", "glad", cam="garage 1 1.15"),
    L("G", "Don't tell your mother.", "warm", cam="garage 2 2.0"),
    L("N", "It takes ten minutes to dig it out. And ten more to make it start.", "tense", cam="garage 3 1.3", fx="engine"),
    L("N", "Fifty-five minutes left. Go!", "panic", cam="insert clockhud2", cut="0.62:ridecam 0 .8", fx="engine"),
    L("N", "Mitts drives! Theo holds on to Biscuit! And Grandma sits at the back, and knits!", "panic", cam="ridecam 1 1.5", cut="0.27:ridecam 2 1.5; 0.6:ridecam 3 1.7"),
    L("N", "Down Juniper Lane! Every pale head turns. One of them waves.", "glad", cam="ridecam 5 .8"),
    L("N", "The toll booth! And the barrier is already up!", "glad", cam="ridecam 6 .8"),
    L("X", "Your change, sir.", "warm", cam="insert change"),
    L("N", "And Mitts catches the bell!", "glad", cam="insert bellcatch", fx="ting"),
    L("G", "You. The thin one. Are you warm enough?", "warm", cam="ridecam 3 2.0"),
    L("T", "No, ma'am!", "panic", cam="ridecam 2 1.6"),
    L("N", "So she knits him a hat. In four minutes. At eighty kilometres an hour.", "glad", cam="ridecam 3 1.9", cut="0.6:insert hat"),
    L("N", "Over the hills! Under the northern lights! The fastest way home is straight across the lake.", "glad", cam="ridecam 0 .7", cut="0.5:insert map"),
    L("N", "And the ice goes crack.", "ominous", cam="insert crack", fx="crack"),
    L("T", "Mitts! The ice!", "panic", cam="ridecam 2 1.6"),
    L("M", "I know!", "panic", cam="ridecam 1 1.7"),
    L("T", "It's getting closer!", "panic", cam="ridecam 2 1.6"),
    L("M", "I know!", "panic", cam="ridecam 1 2.2"),
    L("N", "The crack is racing them across the lake. And the crack is winning!", "panic", cam="insert top", fx="crack"),
    L("N", "Grandma throws out everything heavy. The toolbox! The spare wheel! Grandpa's trophy!", "panic", cam="ridecam 3 1.25"),
    L("G", "Not the knitting.", "calm", cam="ridecam 3 2.2"),
    L("N", "They hit the bank! And the whole lake falls in behind them!", "panic", cam="ridecam 4 .75", fx="crash"),
    L("N", "And then the engine coughs. And dies.", "ominous", cam="ridecam 7 1.0", fx="cough"),
    L("T", "No. No, no, no!", "panic", cam="ridecam 8 1.8"),
    L("N", "One kilometre from Haven. Ten minutes left.", "tense", cam="ridecam 7 .7"),
    L("N", "Grandma gets off. She walks to the front. And she kicks it.", "tense", cam="ridecam 9 1.15", fx="kick"),
    L("N", "The engine starts!", "glad", cam="ridecam 10 1.1", fx="engine"),
    L("G", "That's how your grandpa did it.", "warm", cam="ridecam 3 2.2"),
    L("T", "Be honest. How do I look in this hat?", "tense", cam="ridecam 2 1.7"),
    L("M", "Theo! We have eight minutes!", "panic", cam="ridecam 1 1.8"),
    L("G", "Very handsome, dear.", "warm", cam="ridecam 3 2.2"),
    L("N", "There's Haven. Eight minutes to nine. And the gate is already opening.", "ominous", cam="insert gateopen", fx="hit"),
], cast={}, day=18, winter=1, night=1)

# ---------------------------------------------------------------- 10. THE RADIO ROOM
scene("gradio", "radioroom", "Young man", ("20:56", "21:00"), "ominous", [
    L("N", "Mrs. Okafor climbs up to the radio room. Tea in one hand. Cane in the other.", "tense", cam="insert stairs"),
    L("N", "The door is locked.", "ominous", cam="insert lockdoor", fx="creak"),
    L("N", "Mrs. Okafor is seventy years old. She has one bad knee. And one very good cane.", "tense", cam="insert caneup"),
    L("N", "Bang!", "panic", cam="insert doorbang", fx="hit"),
    L("N", "The boy is sitting at the transmitter, with his back to her.", "ominous", cam="at 1150 600 .95", act="O:walk 1500 +.1"),
    L("O", "Tell me something. What do I call you, when you're being silly?", "tense", cam="close O"),
    L("N", "He thinks about it for much too long.", "ominous", cam="insert backhead2"),
    L("Y", "Mitts?", "whisper", cam="insert backhead2"),
    L("O", "Young man. I call you young man.", "tense", cam="close O", fx="hit"),
    L("Y", "I know all his words. I don't know what they mean.", "ominous", cam="insert backhead2"),
    L("N", "And slowly, the boy turns around.", "ominous", cam="insert turnface", fx="creak"),
    L("N", "The clock on the wall says nine.", "ominous", cam="insert wallclock", fx="tick"),
    L("N", "He pushes the button.", "ominous", cam="insert button", fx="hum"),
], cast={"O": (2050, "stand", -1)}, day=18, winter=0, night=1)

# ---------------------------------------------------------------- 11. NINE O'CLOCK
scene("ggate", "gatehill", "Nine o'clock", ("21:00", "21:04"), "ominous", [
    L("N", "The alarm clock rings!", "panic", cam="insert clockring", fx="alarm"),
    L("N", "And a low hum comes out of every speaker. Every radio. Even out of the snow.", "ominous", cam="insert speakers", fx="hum"),
    L("N", "All over the hill, pale heads lift up.", "ominous", cam="at 1700 520 .7"),
    L("N", "And Grandma's needles stop.", "whisper", cam="insert needles2"),
    L("M", "Grandma? No. No no no. Stay with me.", "panic", cam="talk M"),
    L("N", "Her eyes go empty. She stands up. And she walks.", "ominous", cam="close G", cut="0.55:at 900 600 .95", act="G:walk 1750 +2.2"),
    L("N", "Hundreds of them, walking to the open gate. And Grandma, right in the middle.", "ominous", cam="at 1900 520 .6"),
    L("N", "At the gate, the captain pushes. Ten people push. It won't close.", "panic", cam="insert gatepush"),
    L("C", "Push! Everybody, push!", "panic", cam="insert gatepush2"),
    L("N", "The key is still in the lock. Broken in half.", "ominous", cam="insert brokenkey", fx="hit"),
    L("N", "But she's still holding the wool. And Mitts is still wearing the mitten.", "tense", cam="insert bothends"),
    L("N", "The thread goes tight.", "tense", cam="at 1300 620 .95", fx="tight"),
    L("N", "He could pull. He doesn't pull.", "weak", cam="close M"),
    L("M", "Grandma. It's Christmas. I came. I'm right here.", "weak", cam="close M"),
    L("N", "One more step. And one more. The thread starts to break.", "tense", cam="insert fray", act="G:walk 2050 +.0"),
    L("N", "Upstairs, Mrs. Okafor looks at the transmitter. Then she looks at her tea.", "tense", cam="insert teatrans"),
    L("O", "What a waste.", "calm", cam="insert teaface"),
    L("N", "And she pours!", "panic", cam="insert teazap", fx="zap"),
    L("N", "The hum dies.", "calm", cam="at 1900 520 .6", fx="dark"),
    L("N", "And everybody stops. Hundreds of them. One step from the gate.", "calm", cam="at 2850 600 .72"),
    L("N", "Then, very slowly, Grandma turns around.", "warm", cam="close G", act="G:face -1 +.9"),
    L("G", "Why are you standing in the snow without a hat?", "warm", cam="close G"),
    L("N", "Mitts laughs, and cries, and holds on to her as if she could blow away.", "warm", cam="at 1800 620 1.4", act="M:run 1870 +.0"),
    L("N", "By the gate, a big man with a red beard stops in front of Captain Varga.", "tense", cam="at 3150 600 1.15"),
    L("X", "Merry Christmas, Ines.", "weak", cam="at 3150 560 1.7"),
    L("C", "Merry Christmas, Tomas.", "weak", cam="at 3150 560 1.7"),
    L("N", "And all over the hill, the Returned look down at their hands. Like people who fell asleep on a train, and just woke up.", "warm", cam="at 2500 560 .8", cut="0.45:insert hands"),
], cast={"M": (560, "stand"), "B": (240, "stand"), "T": (-160, "stand"), "G": (1000, "sit", -1), "C": (3420, "stand", -1)}, day=18, winter=1, night=1)

# ---------------------------------------------------------------- 12. WHAT CLOCK?
scene("gclock", "gatehill", "What clock?", ("21:20", "21:24"), "ominous", [
    L("M", "Thank you for the present, Grandma. The mitten. And the clock.", "warm", cam="talk M"),
    L("G", "What clock?", "calm", cam="close G"),
    L("N", "Nobody moves.", "whisper", cam="at 1500 600 .95"),
    L("G", "I made you a mitten, love. I never sent a clock.", "calm", cam="close G", fx="hit"),
    L("T", "Then who did?", "whisper", cam="close T"),
    L("N", "Mitts takes out the clock. He turns it over. Somebody has scratched three words into the back.", "ominous", cam="insert clockback"),
    L("N", "Thanks for leaving.", "whisper", cam="insert clockback2"),
    L("N", "And it's his own handwriting.", "ominous", cam="close M", fx="hit"),
    L("N", "Upstairs, the radio room is empty. The window is open.", "ominous", cam="insert openwindow"),
    L("N", "On the table, there are six cookies. In a row. Nobody has taken a bite.", "ominous", cam="insert sixcookies"),
    L("N", "And on top of the wall, in the snow, a boy in a red headband lifts one hand. And waves.", "ominous", cam="insert waver"),
    L("N", "Now, Biscuit always growls at danger. Always.", "tense", cam="close B"),
    L("N", "Biscuit looks up at the boy on the wall.", "ominous", cam="at 1000 700 1.5"),
    L("N", "And he wags his tail.", "whisper", cam="insert wag", fx="blackout"),
    L("-", "", "ominous", cam="insert wag", hold=1.4),
], cast={"M": (1330, "stand"), "B": (980, "stand"), "T": (560, "stand"), "G": (1720, "stand", -1)}, day=18, winter=1, night=1)

scene("end", "end", "End card", ("21:24", "21:24"), "calm", [], hold=9.0, day=18)
if __name__ == "__main__":
    n = sum(len(l["t"].split()) for s in S for l in s["lines"]); print(sum(len(s["lines"]) for s in S), "lines", n, "words", f"~{n/2.85/60:.1f} min")
