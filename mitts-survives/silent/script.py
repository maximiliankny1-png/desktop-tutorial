"""MITTS SURVIVES: SILENT NIGHT (Christmas feature episode, 16:9, 20+ min, 1080p 60 fps). Picks up from THE RIVER ("See you in Haven").

Voices: N narrator, M Mitts, T Theo, O Mrs. Okafor, C Captain Ines Varga, P Dr. Pell, K Marlow, R Haven radio, X the Returned whispering.
Same syntax as river/script.py. Rules (user, 22 Dec): research what makes animated stories blow up and do that; smoother animation;
a GRADUAL turn to winter and Christmas (frost -> first snow -> deep snow -> Christmas Eve at Haven); every detail the narrator says is shown.
Research applied: a cold open on the strongest moment (Christmas Eve, the carol sung back from the dark), then every scene closes one
question and opens the next (mini-cliffhangers every 2-3 minutes), heart and humour between the scares (Mrs. Okafor, Biscuit's crown,
Theo's paper stars, the mittens), a holiday hook that grows out of the story instead of being pasted on, and a cliffhanger at the end.
winter = 0..1 per scene (frost, snow on the ground, falling snow); xmas = 0..1 (lights, tree, decorations).
"""
S = []
def scene(id, set, title, clock, mood, lines, cast=None, **kw):
    S.append(dict(id=id, set=set, title=title, clock=clock, mood=mood, lines=lines, cast=cast or {}, **kw))
def L(w, t, mood="calm", **kw): return dict(w=w, t=t, mood=mood, **kw)

# ---------------------------------------------------------------- COLD OPEN: Christmas Eve, the wall, the carol sung back
scene("eve", "wall", "Christmas Eve", ("23:41", "23:46"), "ominous", [
    L("N", "Christmas Eve. Snow is falling on Haven, and four hundred people are singing.", "warm", cam="at 1400 420 .6", set2="field", place="M:800; B:1080; T:420"),
    L("N", "And outside the wall, in the dark, somebody is singing it back.", "ominous", cam="at 1500 560 .62", fx="hit", set2="wall", place="M:900; B:700; T:1300"),
    L("X", "Silent night. Holy night. All is calm.", "whisper", cam="at 2300 760 1.25"),
    L("N", "Hundreds of pale faces, standing in the snow. Every one of them looking up at Mitts.", "ominous", cam="at 2200 700 .8"),
    L("X", "Mitts. Little Mitts. It's cold out here. Let us in.", "whisper", cam="close M"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "whisper", cam="close M"),
    L("N", "Ten days earlier.", "ominous", cam="insert tendays"),
], cast={"M": (900, "stand"), "B": (720, "stand"), "T": (1300, "stand")}, day=17, winter=1, xmas=1, night=1)
scene("title", "title", "Title", ("23:46", "23:46"), "ominous", [], hold=3.4, day=8)

# ---------------------------------------------------------------- 1. FROST (deck, morning after the river)
scene("xfrost", "deck", "The first frost", ("07:10", "07:40"), "calm", [
    L("N", "The morning after the river, Mitts wakes up and his breath is a little white cloud.", "calm", cam="close M"),
    L("N", "There is frost on the deck. On the railings. On the ropes. Even on Biscuit's paper crown.", "calm", cam="wide"),
    L("N", "Biscuit sniffs the frost, sneezes, and looks very offended.", "glad", cam="close B"),
    L("M", "That's winter, buddy. It came early.", "warm", cam="talk M"),
    L("N", "Mrs. Okafor is already up, wrapped in two blankets, with a pencil and a little calendar she drew herself.", "calm", cam="talk O"),
    L("O", "Fifteenth of December. Do you know what that means?", "warm", cam="talk O"),
    L("M", "We're still alive?", "calm", cam="talk M"),
    L("O", "It means nine days to Christmas, young man.", "glad", cam="talk O"),
    L("N", "Mitts hasn't thought about Christmas in three years. Nobody has. After the bomb, December was just another cold month.", "calm", cam="close M"),
    L("O", "Before the bomb, I sang in a choir every Christmas Eve. Forty years. Never missed one.", "warm", cam="talk O"),
    L("O", "This year, I'd like to sing again. Somewhere warm. With a roof.", "warm", cam="talk O"),
    L("N", "Theo is standing at the railing, looking down at the open hatch. He hasn't moved since sunrise.", "calm", cam="at 1350 560 .9"),
    L("N", "The hold is still empty. Forty chains lying in the dark.", "ominous", cam="insert holdempty"),
    L("M", "You okay?", "calm", cam="talk M", act="M:walk 860 +.1; B:walk 650 +.6"),
    L("T", "I can still hear them. Very far away now. Like a radio in another house.", "weak", cam="talk T"),
    L("M", "What are they saying?", "whisper", cam="talk M"),
    L("T", "They're not saying anything. They're humming. The same tune, over and over.", "weak", cam="talk T"),
    L("T", "I think I know it. I just can't remember from where.", "weak", cam="talk T"),
    L("N", "Then something small and white drifts down out of the grey sky.", "calm", cam="at 1100 420 1.1", fx="snowstart"),
    L("N", "It lands right on the end of Biscuit's nose. And melts.", "glad", cam="close B"),
    L("N", "Biscuit looks up. Then another one lands. And another.", "glad", cam="close B"),
    L("N", "The first snow of the year is falling on the Cormorant.", "warm", cam="wide"),
    L("O", "Well. Somebody up there is listening.", "glad", cam="talk O"),
    L("N", "Biscuit jumps and snaps at the snowflakes, round and round, until his crown falls off.", "glad", cam="at 760 600 .95"),
    L("N", "Mitts laughs. Out loud. For the first time since the hold.", "warm", cam="close M"),
], cast={"M": (600, "stand"), "B": (390, "stand"), "O": (180, "sit"), "T": (1200, "stand")}, day=8, winter=.25)

# ---------------------------------------------------------------- 2. THE WHEELHOUSE: the plan, the river is freezing
scene("xplan", "wheel", "The plan", ("08:20", "08:45"), "calm", [
    L("N", "Up in the wheelhouse, Captain Varga has the river map spread out on the chart table.", "calm", cam="wide"),
    L("C", "We're here. Haven is here. One hundred and ten kilometres.", "calm", cam="insert rivermap"),
    L("C", "If the river stays open, we're there in two days. Long before them.", "calm", cam="talk C"),
    L("M", "And if it doesn't stay open?", "tense", cam="talk M"),
    L("N", "The captain taps the thermometer by the window. Minus four. And falling.", "tense", cam="insert thermo"),
    L("C", "Then it freezes. And we walk.", "tense", cam="talk C"),
    L("N", "Mitts picks up the radio and tries Haven again. Doctor Pell's channel. Nothing. Only snow and static.", "tense", cam="at 1700 560 1.1", act="M:walk 1700", fx="static"),
    L("M", "Haven, this is Mitts. Can you hear me? Haven, please come in.", "tense", cam="talk M"),
    L("N", "Nothing. And then, very faintly, under the static, somebody humming.", "ominous", cam="close M", fx="static"),
    L("N", "Theo, in the doorway, goes completely still.", "ominous", cam="talk T"),
    L("T", "That's it. That's the tune.", "whisper", cam="talk T"),
    L("N", "The captain switches the radio off. Click.", "tense", cam="insert radiooff"),
    L("C", "One rule on my ship. Remember?", "tense", cam="talk C"),
    L("M", "Nobody answers them.", "whisper", cam="talk M"),
    L("C", "Full speed. We're not waiting for the ice.", "tense", cam="talk C"),
    L("N", "She pushes the throttle all the way forward, and the old engine roars.", "tense", cam="insert throttle", fx="engine"),
], cast={"C": (960, "stand"), "M": (1460, "stand", -1), "B": (1250, "sit"), "T": (-160, "stand")}, day=8, winter=.3)

# ---------------------------------------------------------------- 3. ICE: the ship slows, faces under the ice
scene("xice", "deck", "The ice", ("15:05", "15:40"), "tense", [
    L("N", "By the afternoon, the river is changing.", "calm", cam="wide"),
    L("N", "Thin plates of ice float past the ship. White, flat and round, like dinner plates.", "calm", cam="insert iceplates"),
    L("N", "Then bigger ones. As big as tables. They knock against the hull. Bump. Bump.", "tense", cam="insert iceplates", fx="ice"),
    L("O", "Is that bad? That sounds bad.", "tense", cam="talk O"),
    L("M", "That's bad.", "tense", cam="talk M"),
    L("N", "The snow is heavier now. It sticks to the deck and the railings, and Biscuit leaves little paw prints wherever he goes.", "calm", cam="at 620 640 1.0", act="B:walk 400 +.3"),
    L("N", "Then the ship shudders, and slows, and with a long, low groan, it stops.", "tense", cam="wide", fx="groan"),
    L("N", "All around them, the river is white. The ice has closed in from both banks.", "ominous", cam="wide"),
    L("C", "That's it. She's not going any further. Not until spring.", "tense", cam="talk C"),
    L("N", "Mitts leans over the railing and looks down at the ice.", "tense", cam="at 1500 560 1.0", act="M:walk 1500"),
    L("N", "It's clear, like glass. He can see the dark water underneath it.", "calm", cam="insert underice"),
    L("N", "And then he sees a face.", "ominous", cam="insert underice", fx="hit"),
    L("N", "A pale face, right under the ice. Eyes open. Drifting slowly past, upstream. Against the current.", "ominous", cam="insert underice"),
    L("N", "Then another one. And another. A long line of them, walking along the bottom of the river.", "ominous", cam="insert underice"),
    L("M", "They're under us. They're walking under the ice.", "whisper", cam="close M"),
    L("C", "They don't need to breathe. They don't need to stop.", "ominous", cam="talk C"),
    L("N", "The last one in the line stops right under Mitts. It turns its head, and looks up at him through the ice.", "ominous", cam="insert underice2"),
    L("N", "It has a red beard.", "ominous", cam="insert underice2"),
    L("C", "Tomas.", "weak", cam="talk C"),
    L("N", "Tomas lifts one hand, and puts it flat against the ice. Right under the captain's feet.", "ominous", cam="insert underice2", fx="knock"),
    L("N", "Then he turns, and walks on into the dark. Towards Haven.", "ominous", cam="insert underice2"),
    L("N", "Biscuit growls at the ice. Low, and long.", "ominous", cam="close B", place="B:1150"),
], cast={"M": (760, "stand"), "B": (580, "stand"), "O": (180, "sit"), "T": (-200, "stand"), "C": (1950, "stand", -1)}, day=8, winter=.45)

# ---------------------------------------------------------------- 4. LEAVING THE SHIP
scene("xleave", "deck", "Leaving the ship", ("07:30", "08:00"), "calm", [
    L("N", "The next morning, the Cormorant is frozen solid, and the snow on the deck is up to Mitts's ankles.", "calm", cam="wide"),
    L("N", "Sixty kilometres to Haven. On foot. In the snow. With a seventy-year-old woman and a dog in a crown.", "calm", cam="wide"),
    L("O", "I heard that.", "glad", cam="talk O"),
    L("N", "The captain stands in front of her crew. Twenty-five people, wrapped up against the cold.", "calm", cam="at 2950 560 .72"),
    L("C", "You stay with the ship. Keep the stove going. Keep the door locked. I'll be back by the new year.", "calm", cam="talk C"),
    L("C", "My brother is out there. I'm bringing him home.", "tense", cam="talk C"),
    L("N", "Benny the cook runs up and pushes a tin into Mitts's hands. A real tin of Christmas biscuits, with a red bow on the lid.", "glad", cam="at 1000 560 1.0"),
    L("M", "Where did you even find this?", "glad", cam="talk M"),
    L("N", "Benny just grins, taps his nose, and runs back to his kitchen.", "glad", cam="at 1300 560 .85"),
    L("N", "Then Mitts drags something across the deck. The old hatch cover from the lifeboat, with two ropes tied to the front.", "calm", cam="at 1100 600 .85", act="M:walk 1150; M:walk 760 +3.2"),
    L("M", "Mrs. Okafor. Your sleigh.", "glad", cam="talk M"),
    L("O", "I'm not getting in that.", "calm", cam="talk O"),
    L("M", "Sixty kilometres. In the snow.", "calm", cam="talk M"),
    L("O", "Help me in, then. And mind the cane.", "calm", cam="talk O"),
    L("N", "They lower the gangplank onto the frozen river, and one by one, they walk down onto the ice.", "calm", cam="at 800 520 .5", set2="icedown", place="C:1500; T:1850; B:2150; M:2500", act="C:walk -1000 +.2; T:walk -620 +.9; B:run -330 +1.6; M:walk -60 +2.2"),
    L("N", "The ice creaks, but it holds.", "tense", cam="at -150 640 .9"),
    L("N", "Mitts looks back once. The Cormorant sits in the ice behind them, grey and silent, with twenty-five people waving from the deck.", "calm", cam="at 1700 380 .48", act="M:face 1; T:face 1; C:face 1"),
    L("N", "Biscuit barks goodbye. Twice.", "glad", cam="close B", act="B:face 1"),
], cast={"M": (760, "stand"), "B": (580, "stand"), "O": (180, "sit"), "T": (2050, "stand"), "C": (2450, "stand", 1)}, day=9, winter=.55)

# ---------------------------------------------------------------- 5. THE SNOW ROAD: the sleigh, the footprints
scene("xsnow", "snowfield", "The snow road", ("09:10", "13:40"), "calm", [
    L("N", "The road to Haven is buried. There's only snow, and fences, and the tops of old cars sticking out like sleeping animals.", "calm", cam="wide"),
    L("N", "Mitts pulls the sleigh. Mrs. Okafor sits in it like a queen, wrapped in her blankets, holding Benny's tin of biscuits.", "warm", cam="at 600 560 .7", act="M:walk 900 +.2; B:run 1300 +.1; T:walk 100 +.8; C:walk -250 +1.1"),
    L("O", "Left a bit. Left. Mind the bump.", "glad", cam="talk O"),
    L("M", "There's no bump. It's all bump. It's all snow.", "tense", cam="talk M"),
    L("N", "Theo walks behind, with the captain. His hands are pushed deep into his sleeves. His fingers are white with cold.", "calm", cam="at 0 560 .9"),
    L("N", "Biscuit runs ahead and dives into a snowdrift, and comes up with snow all over his face.", "glad", cam="at 2000 620 .9", act="B:run 2300 +.2"),
    L("N", "Mitts stops to breathe. And he looks down at the snow in front of the sleigh.", "calm", cam="at 1500 600 .85", act="M:walk 1350; T:walk 600 +.3; C:walk 220 +.5"),
    L("N", "There are footprints. Bare footprints. Dozens of them. All going the same way. Towards Haven.", "ominous", cam="insert footprints"),
    L("C", "They're a day ahead of us. Maybe more.", "tense", cam="talk C"),
    L("T", "Their feet don't get cold. Mine do.", "weak", cam="talk T"),
    L("N", "In the middle of the field, there's a little round shape in the snow. Mitts digs it out with his mitten.", "calm", cam="at 1850 620 1.0", act="M:walk 1860"),
    L("N", "It's a Christmas bauble. Red glass. Not even broken. Somebody must have dropped it years ago.", "warm", cam="insert bauble"),
    L("N", "Mitts wipes it clean and puts it in his pocket. He doesn't know why. It just feels right.", "warm", cam="close M"),
    L("N", "For six days, they walk. From first light until dark. The snow gets deeper every day.", "calm", cam="at 2400 560 .6", act="M:walk 2950 +.2; B:run 3500 +.1; T:walk 2300 +.6; C:walk 1900 +.9"),
    L("N", "On the sixth afternoon, the sky is the colour of dishwater, and the snow is coming down hard.", "calm", cam="at 2700 540 .6"),
    L("N", "Then, at the side of the road, they see a sign. A big wooden reindeer with one antler, and a line of letters.", "calm", cam="at 3300 520 .8"),
    L("N", "Ridley's Christmas Trees and Gas. Open every day.", "warm", cam="insert sign"),
    L("O", "Christmas trees. Now that's a sign.", "glad", cam="talk O"),
    L("N", "Behind the sign, a little road leads off through the snow, between two rows of dark, enormous pine trees.", "calm", cam="at 3500 520 .7", act="M:walk 3250; T:walk 2650 +.5; C:walk 2250 +.9; B:walk 3700 +.3"),
], cast={"M": (300, "stand"), "O": (-40, "sit"), "B": (700, "stand"), "T": (-500, "stand"), "C": (-850, "stand")}, day=9, winter=.75, day2=14)

# ---------------------------------------------------------------- 6. RIDLEY'S: the gas station, the lights, the radio
scene("xshop", "shop", "Ridley's", ("14:10", "15:30"), "calm", [
    L("N", "Ridley's is a little gas station with a shop, and a field of old Christmas trees behind it. The trees have grown wild, three times taller than they should be.", "calm", cam="at 1300 440 .5"),
    L("N", "On the roof, there's a plastic Santa, faded pink by the sun, with snow on his hat.", "glad", cam="at 2000 200 1.0"),
    L("N", "The door is open. The captain goes in first, with the flare pistol in her hand.", "tense", cam="at 2000 560 .7", act="C:walk 3120"),
    L("N", "Nothing moves. Just dust, and tinsel, and the smell of old pine needles.", "calm", cam="at 2400 540 .62", act="M:walk 2750 +.1; T:walk 2380 +.5; B:run 2130 +.9; O:walk 1850 +2.2"),
    L("N", "Theo finds a box under the counter. It's full of Christmas lights. Real ones, the little coloured kind.", "warm", cam="insert lightsbox"),
    L("T", "These were my favourite. When I was small. We had them in the window.", "warm", cam="talk T"),
    L("T", "My mum used to cut paper stars and stick them on the glass. Every year.", "warm", cam="talk T"),
    L("N", "It's the first thing Theo has remembered about his family in six weeks.", "warm", cam="close T"),
    L("N", "Mrs. Okafor finds a box of candles, and Biscuit finds a dog biscuit shaped like a bone, and eats it before anyone can stop him.", "glad", cam="at 2000 600 .95"),
    L("N", "Behind the counter, there's an old radio, with a crank on the side.", "calm", cam="at 2780 520 1.1"),
    L("N", "Mitts winds it up, and turns the dial. And a voice comes through, loud and clear.", "tense", cam="insert crankradio", fx="static"),
    L("K", "This is Haven. Christmas Eve, eight o'clock, on the field. Everybody's welcome. Bring a candle.", "glad", cam="insert crankradio"),
    L("M", "Marlow! That's Marlow!", "glad", cam="talk M"),
    L("K", "And if anyone's out there, listening on the road. Come home. We've saved you a seat.", "warm", cam="insert crankradio"),
    L("M", "Haven! Marlow, it's Mitts! Can you hear me?", "panic", cam="talk M"),
    L("N", "But it's only a recording. The same message, playing over and over.", "calm", cam="close M"),
    L("N", "Then the message stops. And another voice comes on the radio. A voice that sounds exactly like Marlow.", "ominous", cam="insert crankradio", fx="static"),
    L("X", "Come home. We've saved you a seat.", "whisper", cam="insert crankradio"),
    L("N", "Mitts turns it off. Fast.", "tense", cam="close M"),
    L("C", "They're learning his voice.", "ominous", cam="talk C"),
    L("T", "They're learning the party.", "ominous", cam="talk T"),
    L("N", "Mitts looks at the box of Christmas lights. Then at Theo.", "calm", cam="at 2550 540 .9"),
    L("M", "Take them. We're bringing them to Haven.", "warm", cam="talk M"),
], cast={"M": (800, "stand"), "B": (150, "stand"), "O": (-100, "stand"), "T": (450, "stand"), "C": (1150, "stand")}, day=15, winter=.8, xmas=.3)

# ---------------------------------------------------------------- 7. THE CAMP: Christmas stories, the mittens, the hum in the dark
scene("xcamp", "pinecamp", "The fire", ("21:30", "23:10"), "calm", [
    L("N", "That night, they make camp in the shelter of the old trees. Mitts builds a fire, and the snow hisses where it touches the flames.", "calm", cam="wide"),
    L("N", "Theo hangs one string of Christmas lights on a branch, just for the colour. There are no batteries. They stay dark.", "warm", cam="at 1300 420 .85"),
    L("N", "Mrs. Okafor opens Benny's tin. Inside, there are twelve little biscuits shaped like stars, with white sugar on top.", "warm", cam="insert tin"),
    L("O", "Two each. And one for the dog. No arguments.", "glad", cam="talk O"),
    L("N", "Biscuit eats his in one bite, and then stares at everyone else's.", "glad", cam="close B"),
    L("C", "We used to do Christmas on the ship. Before. Tomas would dress up as Santa. He was terrible at it.", "warm", cam="talk C"),
    L("C", "He always laughed too early, and gave the game away.", "warm", cam="talk C"),
    L("O", "My husband carved the turkey every year. Badly. Forty years, and he never once got it right.", "warm", cam="talk O"),
    L("M", "My grandma knitted these. My last Christmas before the bomb.", "warm", cam="talk M"),
    L("N", "Mitts holds up his hands. The little yellow mittens, a bit thin now at the thumbs.", "warm", cam="insert mittens"),
    L("N", "Across the fire, Theo is holding his hands over the flames. They're shaking. His fingers are almost blue.", "calm", cam="close T"),
    L("N", "Mitts looks at his mittens for a long time.", "calm", cam="close M"),
    L("N", "Then he pulls them off, walks round the fire, and holds them out to Theo.", "warm", cam="at 1100 560 .9", act="M:walk 1020 +1.6"),
    L("T", "No. Mitts, no. Those are your grandma's.", "weak", cam="talk T"),
    L("M", "She made them for keeping somebody's hands warm. So. Merry Christmas.", "warm", cam="talk M"),
    L("N", "Theo puts them on, very carefully, like they might break.", "warm", cam="close T"),
    L("T", "Nobody has given me anything in a long time.", "weak", cam="talk T"),
    L("N", "Mrs. Okafor sniffs loudly and says it's the smoke.", "glad", cam="talk O", act="M:walk 700 +.3"),
    L("N", "Then, far away across the snow, in the dark, somebody starts humming.", "ominous", cam="at 2500 560 .8", fx="hum"),
    L("N", "Then more voices join in. Dozens of them. Slow and soft and perfectly together.", "ominous", cam="at 2500 560 .8"),
    L("T", "That's the tune. Mitts, that's what they've been humming.", "whisper", cam="talk T"),
    L("O", "It's Silent Night. That's a Christmas carol. The choir sang it every year.", "whisper", cam="talk O"),
    L("M", "Why would they sing a Christmas carol?", "whisper", cam="talk M"),
    L("T", "Because that's what Haven is practising. Every night, on the field. They've been listening.", "ominous", cam="talk T"),
    L("N", "The singing goes on until the fire burns down to embers. Then it stops, all at once.", "ominous", cam="wide"),
    L("N", "Biscuit sleeps pressed against Theo all night. For the first time ever.", "warm", cam="at 1100 640 1.0"),
], cast={"M": (560, "sit"), "B": (330, "lie"), "O": (180, "sit"), "T": (1250, "sit", -1), "C": (1600, "sit", -1)}, day=15, winter=.85, xmas=.35, night=1)

# ---------------------------------------------------------------- 8. THE RAILCAR: overtaking the Returned
scene("xrail", "rail", "The railcar", ("08:40", "12:20"), "tense", [
    L("N", "In the morning, the captain finds the old railway line, buried under the snow. And on a siding, a little railcar. The kind you pump by hand.", "calm", cam="wide"),
    L("M", "I know these. We rode one of these to the sea.", "glad", cam="talk M"),
    L("N", "They lift the sleigh onto the back, with Mrs. Okafor still sitting in it, and Biscuit on her lap.", "glad", cam="at 860 560 .8"),
    L("O", "Like a queen. I told you.", "glad", cam="talk O"),
    L("N", "Mitts and Theo grab the pump handle. Up, down. Up, down. Theo's mittens are yellow on the black handle.", "calm", cam="at 860 560 .95"),
    L("N", "The railcar starts to roll, slowly at first, then faster, pushing the snow off the rails in two white waves.", "tense", cam="wide", fx="rail"),
    L("N", "The forest flies past. Snow falls from the branches as they pass.", "calm", cam="wide"),
    L("N", "Then the trees open up, and the line runs straight across a wide white valley. And Mitts sees them.", "tense", cam="wide"),
    L("N", "The Returned. Hundreds of them. Walking in a long dark line through the snow, right beside the railway.", "ominous", cam="at 1200 600 .55"),
    L("N", "They're barefoot. They're not wearing coats. The snow is settling on their heads and shoulders, and they don't brush it off.", "ominous", cam="at 1400 640 .9"),
    L("C", "Don't slow down. Whatever happens, don't slow down.", "tense", cam="talk C"),
    L("N", "The railcar rattles past them. And as it passes, every single head turns to follow it.", "ominous", cam="at 1000 600 .6", fx="hit"),
    L("X", "Mitts. Theo. Little Mitts.", "whisper", cam="wide"),
    L("N", "At the front of the line, there's a big man with a red beard, with snow in his beard.", "ominous", cam="at 1100 600 .8"),
    L("X", "Ines.", "whisper", cam="at 1100 600 .8"),
    L("N", "The captain's hands tighten on the rail. But she doesn't answer him. She doesn't even turn her head.", "tense", cam="talk C"),
    L("N", "Then the railcar is past them, and the line of pale figures gets smaller and smaller behind them in the snow.", "tense", cam="wide"),
    L("M", "We passed them. We're ahead.", "glad", cam="talk M"),
    L("T", "Not by much.", "tense", cam="talk T"),
    L("N", "Behind them, far away in the white valley, the line of pale figures doesn't stop. It just keeps walking.", "ominous", cam="wide"),
    L("N", "Mitts pumps harder. Up, down. Up, down. Until his arms burn.", "tense", cam="at 860 560 1.0"),
], cast={"M": (420, "stand"), "T": (1100, "stand", -1), "B": (800, "sit"), "O": (760, "sit"), "C": (1440, "sit")}, day=16, winter=.92, xmas=.35)

# ---------------------------------------------------------------- 9. HAVEN: arrival, the lights
scene("xarrive", "stadium", "Haven", ("16:10", "16:40"), "warm", [
    L("N", "It's nearly dark when they see it. The old stadium on the hill. Haven.", "warm", cam="at 900 470 .5", act="M:walk 600 +.2; B:walk 300 +.3; T:walk 0 +.5; C:walk -350 +.7"),
    L("N", "And Haven is shining.", "warm", cam="wide", card="haven"),
    L("N", "There are Christmas lights along the top of the walls. Red, green and gold. Hundreds of them, glowing in the snow.", "warm", cam="at 1550 300 .8"),
    L("N", "Over the gate, somebody has painted a big wooden sign. Merry Christmas, Haven.", "warm", cam="insert xmassign"),
    L("N", "Mrs. Okafor stands up in her sleigh, all by herself, and doesn't say anything at all.", "warm", cam="talk O"),
    L("N", "The gate opens. And there's Marlow, with a Santa hat on his head, and a big grin.", "glad", cam="at 1500 560 .75", act="K:walk 1750 +.4"),
    L("K", "Mitts! Look at you! You're alive! You're all alive!", "glad", cam="talk K"),
    L("N", "Behind him come the kids. Then Doctor Pell, in a long coat, with snow on her glasses.", "warm", cam="at 1500 560 .72", act="P:walk 1350 +1.4"),
    L("P", "You took the long way round, Mitts.", "warm", cam="talk P"),
    L("N", "Mrs. Okafor climbs out of the sleigh, walks straight up to Doctor Pell, and gives her a hug that nearly knocks her glasses off.", "glad", cam="at 1200 560 .9", act="O:walk 1060 +.3"),
    L("P", "Hello to you too, Mrs. Okafor.", "glad", cam="talk P", act="O:walk 1000 +1.2"),
    L("M", "Doctor Pell. They're coming. The Returned. Hundreds of them.", "tense", cam="talk M"),
    L("N", "The kids go quiet. Marlow's grin disappears.", "tense", cam="at 1550 600 .9"),
    L("P", "Then you'd better come inside. All of you. Quickly.", "tense", cam="talk P", act="P:walk 1565 +.6; K:walk 1565 +1.4; O:walk 1565 +2.2; M:walk 1565 +3.0; B:run 1565 +3.6; T:walk 1565 +4.4"),
    L("N", "The captain walks through the gate last. She stops, and looks back down the hill, at the white empty road.", "ominous", cam="at 1200 580 .85", act="C:walk 1400 +2.2; C:face -1 +4.6"),
    L("N", "Then the gate closes behind her. Clang.", "tense", cam="at 1300 500 .6", fx="gate", act="C:walk 1565 +.1"),
], cast={"M": (300, "stand"), "B": (0, "stand"), "O": (930, "sit"), "T": (-300, "stand"), "C": (-650, "stand"), "K": (1565, "off"), "P": (1565, "off", -1)}, day=16, winter=1, xmas=.8)

# ---------------------------------------------------------------- 10. THE FIELD: Christmas at Haven, Pell's decision
scene("xfield", "field", "Christmas at Haven", ("17:05", "18:30"), "warm", [
    L("N", "Inside, the stadium is covered in snow. And in the middle of the field, there's a Christmas tree.", "warm", cam="at 1500 470 .5"),
    L("N", "A real one. Ten metres tall, dragged up the hill by forty people. Covered in tin stars and paper chains and lights.", "warm", cam="at 1450 250 .62"),
    L("N", "Kids are throwing snowballs. Somebody is roasting chestnuts in an old oil drum. There's music.", "glad", cam="wide"),
    L("N", "Mitts takes the red glass bauble out of his pocket, and hangs it on the lowest branch.", "warm", cam="at 1150 520 1.0", act="M:walk 960"),
    L("N", "It's the only real bauble on the whole tree.", "warm", cam="insert bauble2"),
    L("N", "Theo walks all the way round the tree, slowly, looking up, with his mouth open, like a little kid.", "warm", cam="at 1600 400 .7", act="T:walk 1300 +.2; T:walk 2000 +4.2"),
    L("T", "I'd forgotten they were this big.", "warm", cam="talk T"),
    L("N", "Doctor Pell listens to the whole story. The hold. The ice. The faces. The footprints. The railway.", "calm", cam="talk P"),
    L("P", "How long until they get here?", "tense", cam="talk P"),
    L("C", "Walking, without stopping? Tomorrow night.", "tense", cam="talk C"),
    L("K", "Tomorrow night is Christmas Eve.", "weak", cam="talk K"),
    L("M", "We should cancel it. Turn the lights off. Keep everybody quiet. Inside.", "tense", cam="talk M"),
    L("N", "Doctor Pell looks around the field. At the tree. At the kids. At four hundred and one people who haven't had a Christmas in three years.", "calm", cam="wide"),
    L("P", "We have walls. We have a gate. We have people on the walls, all night.", "calm", cam="talk P"),
    L("P", "They've taken enough from us. They don't get Christmas too. It goes ahead.", "tense", cam="talk P"),
    L("N", "Marlow claps his hands once, very loudly, and everybody cheers.", "glad", cam="talk K"),
    L("N", "Mitts doesn't cheer. He looks at Theo. And Theo is looking at the wall.", "ominous", cam="close M"),
], cast={"M": (620, "stand"), "B": (380, "stand"), "O": (150, "stand"), "T": (2000, "stand", -1), "C": (3050, "stand", -1), "P": (2700, "stand", -1), "K": (2350, "stand", -1)}, day=16, winter=1, xmas=1)

# ---------------------------------------------------------------- 11. CHRISTMAS EVE DAY: preparations, the kitchen, the stars
scene("xprep", "field", "Christmas Eve", ("11:00", "17:30"), "warm", [
    L("N", "Christmas Eve. Mrs. Okafor takes one look at Haven's kitchen, and takes over the whole thing.", "glad", cam="at -300 520 .8"),
    L("O", "Who made this gravy? Nobody touches the gravy but me.", "glad", cam="at -200 520 1.0"),
    L("N", "By noon, there are pies in every oven, and the whole stadium smells of onions and cinnamon.", "warm", cam="at -400 520 .7"),
    L("N", "Theo spends the whole day at a table with the kids, cutting paper stars. Hundreds of them. Exactly like his mum used to make.", "warm", cam="at 2050 560 .9"),
    L("N", "The kids stick them on every window in Haven.", "warm", cam="at 1300 560 .7"),
    L("N", "Mitts climbs the tree with a ladder, and Theo hands him the box of lights from Ridley's.", "warm", cam="at 1150 380 .62", act="M:walk 1010 +.1; T:walk 760 +.6"),
    L("N", "Marlow connects them to the generator. And the old lights from the gas station light up, red and blue and green, right at the top of the tree.", "glad", cam="at 1700 300 .6", fx="lightson"),
    L("N", "The kids scream with joy. Biscuit barks at every single light.", "glad", cam="close B"),
    L("N", "And the captain spends the whole day up on the wall, alone, looking down the road.", "calm", cam="at 1800 520 .8", set2="wall", place="C:1800", hide="M B O T K"),
    L("N", "As the sun goes down, the snow starts again. Big, slow flakes.", "calm", cam="at 1500 470 .55"),
    L("N", "Mitts climbs up to join her, with a hot pie wrapped in a cloth, and holds it out. She doesn't take it. She doesn't even look at it.", "calm", cam="at 1600 540 .85", act="M:walk 1420 +.2"),
    L("N", "Up on the wall, the captain lifts her binoculars.", "tense", cam="at 1800 520 1.0"),
    L("N", "At the bottom of the hill, at the edge of the trees, something is moving.", "ominous", cam="insert binoculars"),
    L("C", "They're here.", "ominous", cam="talk C"),
], cast={"M": (700, "stand"), "B": (480, "stand"), "O": (-150, "stand", -1), "T": (2050, "sit", -1), "C": (3300, "off", -1), "K": (2600, "stand", -1)}, day=17, winter=1, xmas=1)

# ---------------------------------------------------------------- 12. THE CAROL: the concert, the song comes back
scene("xcarol", "field", "Silent Night", ("20:00", "20:40"), "warm", [
    L("N", "Eight o'clock. Four hundred and one people stand around the tree on the field, every one of them holding a candle.", "warm", cam="at 1450 420 .5"),
    L("N", "Mrs. Okafor stands at the front, in a borrowed red coat. Forty years in a choir, and she's never been this nervous.", "warm", cam="talk O"),
    L("O", "All together now. Nice and gentle.", "warm", cam="talk O"),
    L("N", "And Haven sings. Silent Night. Softly, under the snow.", "warm", cam="wide", fx="carol"),
    L("N", "Mitts sings too. Badly. Biscuit howls along with him.", "glad", cam="close M"),
    L("N", "Up on the wall, the guards are singing as well. Just for a moment, nobody is watching the road.", "warm", cam="at 2300 380 .8"),
    L("N", "Then the song ends. And the field goes quiet.", "calm", cam="wide"),
    L("N", "And from outside the wall, out in the dark, the song begins again.", "ominous", cam="wide", fx="hit"),
    L("X", "Silent night. Holy night.", "whisper", cam="at 2300 380 .8"),
    L("N", "Hundreds of voices. Exactly the same tune. Exactly the same words. Exactly Mrs. Okafor's voice, leading them.", "ominous", cam="talk O"),
    L("N", "Mrs. Okafor drops her candle in the snow.", "tense", cam="talk O"),
    L("N", "And the candles go out, one by one, all around the field, as people start to back away from the walls.", "tense", cam="at 1450 470 .5"),
], cast={"M": (620, "stand"), "B": (380, "stand"), "O": (1300, "stand", -1), "T": (950, "stand"), "C": (3300, "off", -1), "P": (1800, "stand", -1), "K": (2150, "stand", -1)}, day=17, winter=1, xmas=1, night=1)

# ---------------------------------------------------------------- 13. THE WALL: the knocking, Tomas, Theo sings
scene("xwall", "wall", "The wall", ("20:45", "23:55"), "ominous", [
    L("N", "Mitts runs up the stairs to the top of the wall, with Biscuit right behind him.", "panic", cam="at 300 560 .6", act="M:run 1000 +.2; B:run 700 +.5"),
    L("N", "Below, in the snow, under the floodlights, the Returned are standing in rows. Hundreds of them. Snow on their heads. Snow on their shoulders.", "ominous", cam="at 2200 700 .8"),
    L("N", "They're not climbing. They're not pushing. They're just standing. And looking up.", "ominous", cam="at 2200 700 .8"),
    L("N", "Then, down at the gate, somebody knocks. Three short. Three long. Three short.", "ominous", cam="at 2700 760 1.1", fx="knock"),
    L("N", "The captain is at Mitts's side. The big man at the gate has a red beard.", "tense", cam="talk C", act="C:walk 450"),
    L("X", "Ines. It's Christmas, Ines. Let us in.", "whisper", cam="at 2700 760 1.1"),
    L("C", "Tomas. Please. Go away.", "weak", cam="talk C"),
    L("N", "She said it. She answered him.", "ominous", cam="close M"),
    L("N", "And all at once, every face down there turns towards her voice.", "ominous", cam="at 2200 700 .8", fx="hit"),
    L("X", "Tomas. Please. Go away. Tomas. Please. Go away.", "whisper", cam="at 2200 700 .8"),
    L("N", "Doctor Pell comes up the stairs, out of breath, with Marlow and the flare pistol.", "tense", cam="at 200 560 .7", act="P:walk 115 +.2; K:walk -220 +.8; T:walk -620 +1.2"),
    L("P", "Lights off. Everybody off the field. If they get over that wall.", "tense", cam="talk P"),
    L("N", "But Theo pushes past them. He walks right up to the edge of the wall, and looks down.", "tense", cam="at 1000 560 .6", act="T:walk 1720 +.1"),
    L("M", "Theo! Theo, get back!", "panic", cam="talk M"),
    L("T", "They're not here to hurt anybody, Mitts. Listen to them.", "calm", cam="talk T"),
    L("T", "Let us in. It's cold. Come home. They're copying the things that people said to them. The last things.", "weak", cam="talk T"),
    L("T", "They don't want to get in. They just want to be somewhere they were wanted.", "weak", cam="talk T"),
    L("N", "Theo takes off the yellow mittens, and puts them in his pocket. And then, all alone on the wall, he starts to sing.", "warm", cam="close T"),
    L("T", "Silent night. Holy night. All is calm. All is bright.", "weak", cam="close T", fx="theosings"),
    L("N", "His voice is thin and shaky and a bit out of tune. It's not Mrs. Okafor's voice. It's not anybody else's voice. It's his.", "warm", cam="at 1700 520 .9"),
    L("N", "And down in the snow, the Returned stop whispering.", "calm", cam="at 2200 700 .8"),
    L("N", "They listen.", "calm", cam="at 2200 700 .8"),
    L("N", "Mitts walks up next to Theo, and sings too. Then Mrs. Okafor, at the top of the stairs, in her borrowed red coat.", "warm", cam="at 700 560 .55", act="M:walk 1380; O:walk -650 +.6"),
    L("N", "Then the captain. Then Marlow. Then Doctor Pell. Then, one by one, the whole of Haven, on the wall and on the field.", "warm", cam="wide", fx="choir"),
    L("N", "And below them, in the snow, one by one, the Returned sit down.", "warm", cam="at 2200 700 .8"),
    L("N", "They sit in the snow like children at a school concert, with their pale faces turned up to the light, and they listen to the end.", "warm", cam="at 2200 700 .8"),
    L("N", "The big man at the gate is the last one standing. He looks up at his sister for a long time.", "calm", cam="at 2700 760 1.1"),
    L("N", "Then he sits down too.", "warm", cam="at 2700 760 1.1"),
    L("C", "Merry Christmas, Tomas.", "weak", cam="talk C"),
    L("N", "This time, nobody copies her.", "warm", cam="close M"),
], cast={"M": (-1000, "off"), "B": (-1150, "off"), "O": (-1100, "off"), "T": (-1300, "off"), "C": (-1100, "off"), "P": (-1100, "off"), "K": (-1200, "off")}, day=17, winter=1, xmas=1, night=1)

# ---------------------------------------------------------------- 14. CHRISTMAS MORNING: gifts, the footprints, the present
scene("xmorn", "field", "Christmas morning", ("07:50", "08:40"), "warm", [
    L("N", "Christmas morning. Mitts wakes up on the floor of the stands, under three blankets, with Biscuit asleep on his chest.", "warm", cam="at 700 700 1.1"),
    L("N", "The snow has stopped. The sky is pale blue. Everything is white and quiet and new.", "warm", cam="at 1450 430 .5"),
    L("N", "He runs up to the wall, and looks over.", "tense", cam="at 900 540 .6", act="M:run 1500 +.1; B:run 1250 +.3", set2="wall", hide="O T P K", place="C:1900"),
    L("N", "The Returned are gone. Hundreds of little hollows in the snow, where they sat all night. And footprints, going away down the hill. Into the trees.", "calm", cam="insert hollows"),
    L("N", "The captain is already there. She's holding something. A knitted hat, frozen stiff. It was sitting in the snow, right in front of the gate.", "warm", cam="talk C"),
    L("C", "It's his. I knitted it for him. Ten years ago. Badly.", "weak", cam="talk C"),
    L("N", "She puts it in her coat. She's smiling. And crying. At the same time.", "warm", cam="talk C"),
    L("N", "In the stadium, the presents are small. A pencil. A bar of soap. A pair of socks with no holes in them.", "warm", cam="at 1300 480 .55", set2="field", place="O:100; B:400; M:650; T:1000; P:1800; K:2150; C:2550"),
    L("N", "Mrs. Okafor gives Biscuit a new collar, with a little silver bell on it. Biscuit runs in circles, jingling, for ten minutes.", "glad", cam="at 350 600 .9"),
    L("N", "And Theo gives Mitts a paper star. With one word written on it, in pencil. Brother.", "warm", cam="insert star"),
    L("N", "Mitts doesn't say anything. He can't.", "warm", cam="close M"),
    L("N", "So he hugs Theo instead. Theo is so surprised, he drops the yellow mittens in the snow.", "glad", cam="at 850 560 1.0", act="M:walk 720"),
    L("O", "It's the smoke. It's very smoky in here.", "glad", cam="talk O", act="M:walk 660 +.6"),
    L("N", "Then a little girl comes running across the field.", "calm", cam="at 1300 500 .55"),
    L("N", "She's pointing at the snow by the tree.", "tense", cam="at 1600 560 .8"),
    L("N", "There are footprints. Bare footprints. One set. Coming in from the wall. Walking across the whole field. Right up to the Christmas tree.", "ominous", cam="insert treeprints", fx="hit"),
    L("N", "But the gate was locked all night. And the guards never saw anybody climb in.", "ominous", cam="close M"),
    L("N", "Under the tree, where the footprints stop, there's a present. Wrapped in a page from an old newspaper. Tied with a piece of chain.", "ominous", cam="insert present"),
    L("N", "On the tag, in shaky, pale writing, it says: For Mitts.", "ominous", cam="insert present2"),
    L("N", "Biscuit growls. Low, and long.", "ominous", cam="close B", fx="blackout"),
    L("-", "", "ominous", cam="wide", hold=1.6),
], cast={"M": (620, "lie"), "B": (660, "lie"), "O": (150, "stand"), "T": (1000, "stand", -1), "C": (2600, "off", -1), "P": (1800, "stand", -1), "K": (2150, "stand", -1)}, day=18, winter=1, xmas=1)

scene("end", "end", "End card", ("08:40", "08:40"), "calm", [], hold=11.0, day=18)
