"""MITTS SURVIVES: THE HAVEN (feature episode, 16:9, ~20 min). Picks up the morning after Dead City.

Voices: N = narrator (am_michael ref), M = Mitts (NEW unique voice), T = Theo, O = Mrs. Okafor,
        P = Dr. Pell live, R = Dr. Pell over the radio, H = Harbor Station's automatic message.
A line is dict(w=voice, t=text, mood=..., cam=..., act=..., card=..., fx=...).
  mood: calm | warm | tense | panic | ominous | weak | whisper | glad
  cam:  wide | med | two | close X | follow X | shadows | reveal ...  (X = M T O B P)
  act:  "M:walk 1200; B:run 1400; T:sit"  (who:pose [target_x])   poses: stand walk run sit lie crouch point shush push cough
  card: name of an info card shown over the line (see engine/cards.js)
"""
S = []
def scene(id, set, title, clock, mood, lines, cast=None, **kw):
    S.append(dict(id=id, set=set, title=title, clock=clock, mood=mood, lines=lines, cast=cast or {}, **kw))
def L(w, t, mood="calm", **kw): return dict(w=w, t=t, mood=mood, **kw)

# ---------------------------------------------------------------- COLD OPEN: a flash-forward to tonight, then back to sunrise
scene("flash", "stadium", "Tonight", ("23:04", "23:05"), "ominous", [
    L("N", "Out in the dark, ten thousand pale heads lift at the same time.", "ominous", cam="at 1500 760 1.05", hide="M B", fx="lightsout"),
    L("X", "Mitts. Mitts. We remember you, Mitts.", "whisper", cam="med", set2="radioroom", fx="static"),
    L("M", "Biscuit. Stay close.", "whisper", cam="med"),
    L("N", "Tonight, every light in Haven is going to die. And four hundred people are going to find out what's waiting in the dark.", "ominous", cam="at 1500 520 .62", set2="stadium", hide="M B"),
    L("-", "", "ominous", cam="insert earlier", hold=1.6),
], cast={"M": (1000, "stand", -1), "B": (1130, "stand", -1)})
scene("hook", "street", "Cold open", ("5:58", "6:11"), "ominous", [
    L("N", "If the only thing keeping the monsters away is the sunrise... how many hours do you actually have?", "ominous", cam="at 1100 560 .86", act="M:walk 380; T:walk 130; O:walk 640; B:walk 490"),
    L("N", "Eleven. And the clock is already running.", "ominous", cam="wide", card="eleven"),
], cast={"M": (-700, "stand"), "T": (-950, "stand"), "O": (-440, "stand"), "B": (-590, "stand")})
scene("title", "title", "Title", ("6:11", "6:12"), "ominous", [], hold=3.0)

# ---------------------------------------------------------------- 1. DAY TWO (basement)
scene("wake", "basement", "Day Two", ("6:12", "7:02"), "warm", [
    L("N", "Day two. Mitts wakes up on a basement floor, with Biscuit's chin on his chest, and the best feeling in the world: nothing is trying to eat him.", "warm", cam="med", act="M:sit"),
    L("M", "Okay. Okay okay okay. We're alive. That's a really good start.", "glad", cam="close M"),
    L("N", "Upstairs, the house is silent. One thin line of daylight leaks through the little window, and every single one of the Pale is gone.", "calm", cam="wide"),
    L("N", "Mrs. Okafor is already awake, counting cans like a general counting soldiers.", "calm", cam="two O", act="M:stand 760"),
    L("O", "Forty-one cans. Eleven jugs of water. Three blankets. And four mouths. That's two weeks, Mitts. Two weeks, if nobody gets greedy.", "calm", cam="close O"),
    L("M", "Nobody's greedy. Biscuit is a little greedy.", "glad", cam="med"),
    L("N", "Biscuit thumps his tail, and does not deny it.", "warm", cam="close B"),
    L("N", "But in the corner, Theo hasn't moved.", "tense", cam="wide", act="M:walk 580"),
    L("N", "He's shaking under two blankets, grey as old paper, his bandaged hand lying on his chest like it belongs to someone else.", "tense", cam="close T"),
    L("M", "Theo? Hey. Theo. How are you feeling?", "tense", cam="two T"),
    L("T", "Fine. Just cold. It's just cold down here.", "weak", cam="close T"),
    L("N", "Mitts unwraps the bandage, very slowly.", "tense", cam="close T", act="M:crouch"),
    L("N", "Red lines. Crawling up Theo's wrist like roots under the skin.", "ominous", cam="insert hand", card="infect"),
    L("O", "That isn't cold. That's the glass from the pharmacy. It's gone bad.", "calm", cam="med", act="O:walk 830"),
    L("T", "How long?", "weak", cam="close T"),
    L("O", "Without medicine? Two days. Maybe three.", "tense", cam="close O"),
    L("M", "Then we find medicine. Today.", "tense", cam="close M", act="M:stand"),
    L("O", "Where, Mitts? Every pharmacy in this city was emptied years ago. You were standing in one yesterday.", "calm", cam="two O"),
    L("M", "I was too busy being terrified to take inventory.", "glad", cam="close M"),
    L("N", "That's the thing about Mitts. He's the most anxious person left alive, and somehow he keeps being the one who has to decide.", "warm", cam="wide"),
    L("M", "Okay. So what do we have? A basement. An old lady with a cane. A dog. And a friend who is slowly turning the colour of this wall.", "tense", cam="med"),
    L("O", "An old lady with a cane, who has kept every one of you alive since midnight. Remember that.", "tense", cam="close O"),
    L("T", "I'm right here, you know. I can hear everything.", "weak", cam="close T"),
    L("M", "Sorry, Theo.", "glad", cam="close M"),
], cast={"M": (900, "lie"), "B": (1020, "lie"), "T": (250, "sit"), "O": (1820, "stand")})

scene("radio", "basement", "The radio", ("7:14", "7:48"), "tense", [
    L("N", "Then, from the bottom of Mitts's backpack, the old police radio crackles to life.", "tense", cam="insert backpack", fx="static"),
    L("R", "Good morning, Mitts. Good morning, Theo. Good morning, Mrs. Okafor. And good morning, Biscuit.", "calm", cam="insert backpack"),
    L("N", "Nobody moves. Nobody breathes. Even Biscuit has gone still.", "whisper", cam="wide"),
    L("O", "Turn it off.", "tense", cam="close O"),
    L("R", "Please don't. Theo's hand is infected, and the red lines are climbing. We can help. We have a doctor, and medicine, and walls. Come to the stadium. Come in the daylight.", "warm", cam="insert backpack"),
    L("M", "How do they know about the red lines? We only just saw them ourselves.", "tense", cam="close M"),
    L("T", "Because they've been watching. Since the rooftop. That's what bait looks like, Mitts. A kind voice that knows your name.", "weak", cam="close T"),
    L("O", "A kind voice that knows your name is worse than a Pale. At least a Pale is honest about what it wants.", "tense", cam="close O"),
    L("N", "Mitts's thumb hovers over the button. To say no. To say yes. He honestly has no idea which.", "tense", cam="insert backpack"),
    L("O", "Don't answer. Not ever. Every word you send out is a flare, and they are very good at seeing flares.", "tense", cam="two O", card="answer"),
    L("N", "Then Theo's eyes roll back, and he slides sideways off the wall.", "panic", cam="wide", act="T:lie; M:run 560"),
    L("M", "Theo! Theo! Hey!", "panic", cam="close M"),
    L("N", "His forehead is on fire.", "tense", cam="close T"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "tense", cam="close M"),
    L("M", "A rule is a good thing. But I'm not letting somebody die for a rule.", "tense", cam="two O"),
    L("N", "Mrs. Okafor looks at him for a long, long time. Then she picks up her cane.", "calm", cam="close O", act="O:walk 820"),
    L("O", "Then we do this my way. Daylight only. Nobody talks. We walk where the sun walks. And when I say run, you don't ask why.", "tense", cam="close O"),
    L("M", "Deal.", "tense", cam="close M"),
    L("N", "Mitts packs the bag in under a minute. The radio stays off. The mittens stay on.", "calm", cam="wide", act="M:walk 640; B:walk 780; O:walk 900"),
    L("-", "", "calm", cam="wide", hold=2.2),
], cast={"M": (800, "stand"), "B": (950, "stand"), "T": (250, "sit"), "O": (1100, "stand")})

# ---------------------------------------------------------------- 2. THE SUN RULE (street)
scene("sun", "street", "The sun rule", ("8:05", "9:22"), "tense", [
    L("N", "Outside, the city is bright, and silent, and wrong. Not one Pale on the street.", "calm", cam="wide", act="M:walk 1000; T:walk 750; O:walk 1260; B:walk 1110"),
    L("M", "Where did they all go?", "tense", cam="med"),
    L("O", "Look at the shadows, little Mitts.", "whisper", cam="close O"),
    L("N", "In every dark doorway. Under every car. Behind every broken shop window. Waiting for the sun to leave.", "ominous", cam="shadows"),
    L("N", "The Pale hate the sunlight. So they hide from it. And the shadows are where they sleep.", "ominous", cam="shadows", card="sun"),
    L("M", "So we stay in the bright parts.", "tense", cam="med"),
    L("O", "We stay in the bright parts. And we never, ever forget that the sun moves.", "tense", cam="close O"),
    L("T", "Which means... the shadows... grow.", "weak", cam="close T"),
    L("N", "Eleven hours of daylight. The stadium is two point four kilometres away.", "calm", cam="wide", card="map1"),
    L("N", "They walk. Mitts, with Theo's arm over his shoulders. Mrs. Okafor in front, tapping her cane, one tap at a time. And Biscuit, his tag wrapped in a little red mitten so it can't jingle.", "calm", cam="follow M", act="M:walk 2600; T:walk 2350; O:walk 2860; B:walk 2710"),
    L("M", "Mrs. Okafor, how do you know all this stuff?", "calm", cam="two O"),
    L("O", "Three years in a basement, Mitts. You find out what the world is made of when it stops talking to you.", "warm", cam="close O"),
    L("N", "On a wall beside the road, someone has painted an arrow in bright yellow, with one word underneath it. Haven. And a little heart.", "calm", cam="at 2780 430 1.0"),
    L("O", "Hm. That's a very friendly arrow.", "tense", cam="close O"),
    L("M", "Is that bad?", "tense", cam="close M"),
    L("O", "Friendly is the most expensive thing there is, Mitts. Keep walking.", "tense", cam="close O"),
    L("N", "A block later, they pass a bakery. In its doorway, the shadows move.", "tense", cam="at 1215 520 1.0"),
    L("N", "Two pale hands curl around the doorframe, and stop, exactly where the sunlight starts.", "ominous", cam="insert hands"),
    L("N", "Mitts steps sideways, into the light. Slowly. And the hands slide back into the dark.", "tense", cam="med"),
    L("M", "Okay. It works. It actually works.", "whisper", cam="close M"),
], cast={"M": (640, "stand"), "T": (390, "stand"), "O": (900, "stand"), "B": (750, "stand")})


scene("rest", "street", "The schoolyard", ("9:05", "9:38"), "calm", [
    L("N", "Halfway there, Theo's legs give out. Mrs. Okafor steers them into the sunny yard of an old school, where a rusty merry-go-round sits perfectly still in the light.", "calm", cam="wide", act="M:walk 1050; T:walk 650; O:walk 1310; B:walk 1160"),
    L("N", "Theo sits in the sunshine with his eyes closed, and for one minute, it almost feels like a normal Tuesday.", "warm", cam="close T", act="T:sit; M:sit; O:stand"),
    L("T", "Mitts. Can I tell you something? I never told you what the Pale really were.", "weak", cam="close T"),
    L("M", "Theo, you don't have to.", "warm", cam="close M"),
    L("T", "In the cave, there were twelve of us. And when they woke up, we heard them whispering.", "weak", cam="close T"),
    L("N", "Theo closes his eyes.", "tense", cam="close T"),
    L("T", "They were saying names. Our names. One by one. Like they remembered us.", "weak", cam="close T"),
    L("M", "Remembered?", "whisper", cam="close M"),
    L("T", "They were people, Mitts. Every single one. And in the dark, they still remember who they were.", "weak", cam="close T"),
    L("O", "Then that radio. Saying our names.", "whisper", cam="close O"),
    L("N", "Nobody says it out loud. But all three of them are thinking the same thing.", "ominous", cam="wide"),
    L("-", "", "ominous", cam="wide", hold=2.0),
    L("N", "But up ahead, the street disappears. A highway has collapsed across the whole avenue, and the only way through is underneath it.", "tense", cam="at 2300 560 .82", act="M:walk 1500; T:walk 1250; O:walk 1760; B:walk 1610"),
    L("M", "Can we go around?", "tense", cam="med"),
    L("O", "Nine kilometres around. We don't have that much daylight. Not with him like this.", "tense", cam="two O"),
    L("M", "How dark is it under there?", "tense", cam="close M"),
    L("O", "Three hundred metres. And not one single street lamp.", "ominous", cam="close O"),
    L("-", "", "ominous", cam="at 2500 560 .82", hold=4.6, act="M:walk 2950; T:walk 2700; O:walk 3210; B:walk 3060"),
], cast={"M": (700, "stand"), "T": (450, "stand"), "O": (960, "stand"), "B": (810, "stand")})

# ---------------------------------------------------------------- 3. UNDER THE HIGHWAY
scene("under", "underpass", "Under the highway", ("9:40", "10:20"), "ominous", [
    L("N", "Under the highway, the world turns to concrete and shadow. Light falls through the cracks in the ceiling in a few thin golden pillars, like stepping stones across a black river.", "ominous", cam="wide", act="M:walk 480; T:walk 230; O:walk 740; B:walk 590"),
    L("O", "Light to light. Never stand in the dark any longer than you have to.", "whisper", cam="close O"),
    L("N", "And between those pillars of light, Mitts sees them. Hundreds of pale shapes, sitting along the walls. Asleep.", "ominous", cam="reveal"),
    L("T", "There's so many.", "whisper", cam="close T"),
    L("N", "Mitts takes his first step, and his shoe scrapes the gravel.", "tense", cam="low", act="M:walk 540"),
    L("N", "A hundred metres away, a pale head tilts, just a little. They hear everything.", "ominous", cam="shadows", card="noise"),
    L("N", "Mrs. Okafor tears a strip off her best cardigan, and wraps it around his shoe. It's the saddest sound Mitts has ever heard.", "warm", cam="two O", act="O:crouch"),
    L("N", "Light. Dark. Light. Dark. One soft step at a time.", "tense", cam="follow M", act="M:walk 1900; T:walk 1650; O:walk 2160; B:walk 2010"),
    L("N", "Halfway through, Theo coughs.", "panic", cam="close T", act="T:cough"),
    L("N", "The sound rolls through the tunnel like a bell.", "panic", cam="reveal"),
    L("N", "Every pale head turns.", "ominous", cam="shadows", fx="hit"),
    L("N", "And above them, a cloud slides over the sun. The golden pillars flicker, and go out.", "panic", cam="wide", fx="dark"),
    L("M", "Mrs. Okafor. The light is gone.", "panic", cam="close M"),
    L("O", "Then we run. Now!", "panic", cam="close O"),
    L("N", "The Pale rise from the dark everywhere, like a tide, faster in the shadows than anyone should be.", "panic", cam="follow M", act="M:run 4300; T:run 4050; O:run 4560; B:run 4410"),
    L("N", "Mitts drags Theo. And Mrs. Okafor, seventy years old, swings her cane at the thing that grabs her sleeve.", "panic", cam="med"),
    L("O", "Not the cardigan!", "panic", cam="close O"),
    L("N", "Ahead, a white rectangle of sky. The exit. The Pale reach it, and stop. Right at the edge of the sun, hissing, with their fingers over their faces.", "tense", cam="at 4560 600 .95", act="M:run 4950; T:run 4700; O:run 5210; B:run 5060"),
    L("N", "Mitts collapses onto the warm concrete, in the daylight, laughing and shaking at the same time.", "warm", cam="at 4980 640 1.3", act="M:lie; T:sit; O:stand"),
    L("M", "I really, really hate shadows.", "glad", cam="close M"),
    L("N", "Behind them, the dark is full of shapes, pressed against the edge of the sunlight like people pressed against a window.", "ominous", cam="at 4500 600 1.25"),
    L("N", "Mrs. Okafor looks sadly at her cardigan. One sleeve is gone.", "calm", cam="close O"),
    L("O", "Desmond bought me that.", "calm", cam="close O"),
    L("M", "Oh no. I am so sorry!", "panic", cam="close M"),
    L("O", "He had terrible taste. I'm thrilled.", "warm", cam="close O"),
], cast={"M": (-420, "stand"), "T": (-670, "stand"), "O": (-160, "stand"), "B": (-310, "stand")})

# ---------------------------------------------------------------- 4. HAVEN
scene("haven", "stadium", "Haven", ("11:30", "12:41"), "calm", [
    L("N", "Beyond the highway, rising over the rooftops: a giant stadium. Floodlights burning in broad daylight. A wall of buses and sandbags. Razor wire. Smoke from cooking fires.", "calm", cam="wide", act="M:walk 760; T:walk 510; O:walk 1020; B:walk 870"),
    L("N", "Haven.", "ominous", cam="wide", card="haven"),
    L("P", "You made it. Honestly, I wasn't sure you would.", "warm", cam="close P"),
    L("N", "On top of a bus stands a woman in teal scrubs and a headset, dark hair cut sharp at her chin. A calm voice Mitts would recognise anywhere.", "calm", cam="reveal"),
    L("M", "You're the radio.", "tense", cam="close M"),
    L("P", "Doctor Anya Pell. And yes, I'm the radio. Open the gate.", "warm", cam="close P"),
    L("N", "Chains rattle. The gate grinds open. And inside, Mitts stops walking.", "calm", cam="wide", set2="field"),
    L("N", "Vegetable beds, where the pitch should be. Laundry lines strung between the goalposts. Kids chasing a dog that isn't Biscuit.", "warm", cam="wide"),
    L("O", "Too clean.", "tense", cam="close O"),
    L("P", "Clean is a choice, Mrs. Okafor. We make it every morning.", "warm", cam="two P"),
    L("P", "Everyone here has a job. Wall duty. The gardens. A school in the east stand. And my job is to make sure that when somebody arrives, they stay.", "warm", cam="med"),
    L("O", "Stay. Interesting word.", "tense", cam="close O"),
    L("P", "I meant stay alive, Mrs. Okafor.", "warm", cam="close P"),
    L("N", "Pell smiles. It almost reaches her eyes.", "ominous", cam="close P"),
    L("N", "Mitts counts the faces. Four hundred people, and not one of them looks at the gate. Nobody looks outside. Nobody asks if anyone else is coming.", "tense", cam="wide"),
    L("M", "It's like they've all stopped waiting.", "whisper", cam="close M"),
    L("N", "In the infirmary, there's a real bed. Clean sheets. Pell cuts away the bandage, and doesn't even flinch.", "calm", cam="wide", set2="infirmary"),
    L("P", "Another eighteen hours and we'd be talking about his arm. Maybe more. But he'll live. That's a promise.", "calm", cam="close P"),
    L("N", "Antibiotics, in a real glass vial. Theo is asleep before the needle is even out.", "warm", cam="med"),
    L("M", "Thank you. I mean it. I honestly thought you were bait.", "glad", cam="close M"),
    L("P", "Mm. In a way, I was.", "calm", cam="close P"),
], cast={"M": (480, "stand"), "T": (230, "stand"), "O": (740, "stand"), "B": (590, "stand"), "P": (1800, "stand")})


# ---------------------------------------------------------------- 4b. BEDSIDE
scene("bedside", "infirmary", "The bedside", ("12:45", "13:10"), "calm", [
    L("N", "Hours pass. When Theo opens his eyes, the first thing he sees is a ceiling. A real ceiling, with a real light, and nothing breathing in the dark.", "calm", cam="wide"),
    L("T", "Am I dead? Because the bed is really nice.", "weak", cam="close T"),
    L("M", "Not even a little. You slept for six hours, and you snored the whole time.", "glad", cam="close M", act="B:walk 1760"),
    L("T", "Six weeks in a cave, and you tell me I snore.", "weak", cam="close T"),
    L("N", "Biscuit climbs onto the blanket, turns around three times, and lies down on Theo's good leg. Theo doesn't push him away.", "warm", cam="two T", act="B:sit"),
    L("T", "Mitts. Back in the cave, when I said I didn't remember how I got in there.", "weak", cam="close T"),
    L("M", "You said you woke up there.", "calm", cam="close M"),
    L("T", "I did. And I've been trying to remember the room before that. White walls. A woman's voice. Counting.", "whisper", cam="close T"),
    L("M", "Counting what?", "whisper", cam="close M"),
    L("T", "People. I think she was counting people.", "whisper", cam="close T"),
    L("N", "On the end of Theo's bed hangs a clipboard. Names. Numbers. Little ticks. And at the very bottom, in fresh ink: Theo. Returned.", "ominous", cam="insert clipboard"),
    L("N", "Mitts looks at the clipboard. Then at Theo. Then at the clipboard again.", "tense", cam="two T"),
    L("M", "Okay. Okay okay okay. Get some sleep, Theo. I'll be right outside.", "calm", cam="med"),
    L("N", "He isn't going to sleep. And he is absolutely not going to stay outside.", "ominous", cam="wide"),
], cast={"M": (980, "stand"), "T": (1610, "lie"), "B": (720, "stand")})

# ---------------------------------------------------------------- 4c. THE TOUR
scene("tour", "field", "The rules of Haven", ("13:15", "13:44"), "calm", [
    L("N", "Mrs. Okafor refuses to rest. She wants the tour, and she wants every rule written down.", "warm", cam="wide"),
    L("P", "Rule one. Everyone works. Rule two. Nobody goes past the wall after the sun is down.", "warm", cam="two P"),
    L("O", "That's what I said about my basement. It worked for three years.", "calm", cam="close O"),
    L("P", "Rule three. If you hear the bell, you go inside, and you do not ask why.", "calm", cam="close P"),
    L("M", "What happens if somebody asks why?", "tense", cam="close M"),
    L("P", "Nobody ever has. That's rather the point.", "calm", cam="close P"),
    L("N", "A little girl runs past with a paper crown on her head. She waves at Biscuit, and Biscuit wags so hard his whole back half wiggles.", "warm", cam="wide"),
    L("N", "Mitts almost smiles. Almost. Because on the far wall, a man in a hard hat is painting a number in white paint. Four hundred and one.", "tense", cam="at 2150 520 1.25"),
    L("M", "Four hundred and one. We were four.", "whisper", cam="close M"),
    L("O", "Four hundred and four, if you count the dog twice.", "calm", cam="close O"),
    L("P", "Biscuit counts once, Mrs. Okafor. Everybody counts once.", "warm", cam="close P"),
    L("N", "It is a lovely thing to say. And Mitts can't stop thinking about how fast she said it.", "ominous", cam="close M"),
], cast={"M": (700, "stand"), "O": (960, "stand"), "B": (820, "stand"), "P": (1220, "stand")})

# ---------------------------------------------------------------- 5. THE LIGHTS
scene("gen", "gen", "The lights", ("13:45", "14:20"), "ominous", [
    L("N", "Pell asks Mitts to walk with her. Down a concrete tunnel, into the belly of the stadium, to a room full of humming machines, and one enormous diesel generator.", "calm", cam="wide", act="M:walk 560; P:walk 1000; B:walk 440"),
    L("P", "This is Haven. Not the walls. Not the buses. This.", "calm", cam="close P"),
    L("N", "At night, the floodlights make a ring of white light around the whole stadium. And the Pale will not cross it.", "tense", cam="wide"),
    L("P", "Light is the one thing they respect. For three years, this machine has been the only reason four hundred people are alive.", "calm", cam="two P"),
    L("N", "She taps the fuel gauge. The needle is almost flat.", "ominous", cam="insert gauge", card="fuel"),
    L("P", "Two nights. Then the lights go out. And you know what happens when the lights go out.", "tense", cam="close P"),
    L("M", "So why the radio? Why know our names?", "tense", cam="close M"),
    L("P", "Because the last four fuel teams never came back. I needed people who could survive the dark. I needed people who already had.", "calm", cam="close P"),
    L("N", "The radio. The doctor. The warm voice. All of it, a net.", "ominous", cam="wide"),
    L("M", "You lied. You said food, and walls, and doctors.", "tense", cam="close M"),
    L("P", "I told you the kind half of the truth. We have walls. We have a doctor. And without fuel, none of it matters. There's a depot on Pier Road. Six jerrycans. That's all I'm asking.", "calm", cam="close P"),
    L("M", "And if I say no?", "tense", cam="close M"),
    L("P", "Then you say no, and Theo keeps his bed. I don't take medicine away from the sick. I'm not that.", "warm", cam="close P"),
    L("N", "Mitts walks back through the stadium, and finds Mrs. Okafor sitting beside Theo's bed with her cane across her knees.", "calm", cam="at 820 560 .9", set2="infirmary", hide="P", place="M:-420", act="M:walk 850 @2"),
    L("M", "There's a fuel depot on Pier Road. They need six jerrycans, before dark.", "tense", cam="two O"),
    L("O", "No.", "tense", cam="close O"),
    L("M", "It's two kilometres. It's daylight. And I know the rules now.", "tense", cam="close M"),
    L("O", "No. ...Fine. But I push the cart. And you do exactly what I tell you. Both of us. Back before dark.", "tense", cam="close O"),
    L("T", "Mitts... don't let her pick the route.", "weak", cam="close T"),
    L("O", "I heard that, Theo.", "warm", cam="close O"),
], cast={"M": (300, "stand"), "B": (180, "stand"), "P": (700, "stand"), "O": (0, "off"), "T": (0, "off")})

# ---------------------------------------------------------------- 6. PIER ROAD
scene("depot", "depot", "Pier Road", ("15:30", "17:02"), "tense", [
    L("N", "Pier Road. A graveyard of fuel tanks, throwing long black shadows across the concrete.", "ominous", cam="wide", act="M:walk 1560; O:push 1970; B:walk 1460"),
    L("N", "Mitts. Mrs. Okafor. Biscuit. And one squeaky little handcart.", "calm", cam="at 1500 640 1.15"),
    L("O", "Six cans. Fill them at the drum with the red cap. And never, ever stand in a tank's shadow longer than it takes to fill a can.", "tense", cam="close O"),
    L("N", "In the shade, the Pale are sleeping. Dozens of them, curled against the cold metal like cats.", "ominous", cam="shadows", act="M:walk 1666"),
    L("N", "Mitts cranks the pump handle. It screams.", "panic", cam="at 1720 620 1.6", act="M:pump", fx="squeak"),
    L("M", "Okay. That is not a quiet pump.", "panic", cam="close M", act="M:crouch"),
    L("N", "Mrs. Okafor pulls a little bottle out of her bag.", "calm", cam="close O", act="O:face -1"),
    L("O", "Cooking oil. Always carry cooking oil.", "warm", cam="close O"),
    L("N", "She drips it onto the crank. Silence. The best silence of Mitts's life.", "warm", cam="at 1740 640 1.6", act="O:pour; M:crouch"),
    L("M", "Mrs. Okafor, can I ask you something?", "calm", cam="two O", act="O:stand; M:pump"),
    L("O", "Not while you're pumping.", "tense", cam="close O"),
    L("M", "Why did you come? You could have stayed with Theo.", "calm", cam="close M"),
    L("O", "Because I waited three years in a basement for someone to knock on my door. I'm not waiting for anyone, ever again.", "warm", cam="close O"),
    L("N", "One can. Two cans. Three. And the sun slides lower, and the shadows grow long, black fingers across the ground.", "tense", cam="at 1500 640 1.15", card="cans", act="M:pump"),
    L("M", "Mrs. Okafor. The shadow is reaching the cart.", "tense", cam="close M", act="M:stand"),
    L("O", "Then fill faster.", "tense", cam="close O", act="M:pump"),
    L("N", "Five. Six. And Biscuit starts to growl.", "ominous", cam="close B", act="M:stand"),
    L("N", "Behind a tank, a pale figure stands up. And it isn't asleep.", "ominous", cam="at 1300 640 1.25"),
    L("N", "They push the cart, and the wheel squeals on every stone. And with every squeal, another pale head lifts out of the shade.", "panic", cam="follow M", act="M:run 2500; O:push 3000; B:run 2700"),
    L("O", "Leave the cart!", "panic", cam="close O"),
    L("M", "We can't! That's two nights of light!", "panic", cam="close M"),
    L("N", "Okay. Okay okay okay. Think, Mitts. They chase the loudest thing.", "tense", cam="close M"),
    L("M", "Mrs. Okafor. Take the cart. Go. I'm going to make some noise.", "tense", cam="two O"),
    L("O", "Absolutely not.", "tense", cam="close O"),
    L("M", "That wasn't a question. I know the rules now!", "panic", cam="close M", act="O:push 3900; M:walk 2730"),
    L("N", "Mitts grabs a wrench, and hammers the side of the nearest tank as loud as he can.", "panic", cam="at 2560 600 1.3", act="M:face -1; M:hammer"),
    L("N", "The sound rolls across the whole depot. And every single pale head turns toward the ringing tank, and away from the road.", "ominous", cam="reveal", fx="clang"),
    L("N", "Then he drops the wrench, hits the ground running, and Biscuit leads him straight to Mrs. Okafor and the cart.", "panic", cam="follow M", act="M:run 4500; O:push 4800; B:run 4650"),
    L("O", "That was the stupidest, bravest thing I have ever seen. Don't ever do it again.", "tense", cam="two O"),
    L("M", "Okay. Noted.", "glad", cam="close M"),
], cast={"M": (760, "stand"), "O": (1000, "push"), "B": (1350, "stand")})

# ---------------------------------------------------------------- 7. LIGHTS ON
scene("dusk", "stadium", "Lights on", ("17:10", "18:20"), "warm", [
    L("N", "The sun is touching the rooftops as they reach the gate.", "tense", cam="wide", act="M:walk 640; O:push 840; B:run 780"),
    L("P", "Six cans. You actually did it.", "warm", cam="close P"),
    L("N", "Pell counts them twice, like they're gold. Then the generator coughs, shudders, and roars. The whole stadium shakes.", "warm", cam="wide", act="P:walk 1200"),
    L("N", "And one by one, the floodlights blaze on.", "glad", cam="wide", fx="lights", card="light"),
    L("N", "A ring of white across the city. And beyond it, thousands of pale faces, gathered at the edge. Unable to cross.", "ominous", cam="at 1500 520 .62", hide="M O B P"),
    L("M", "That's all it takes. Light.", "whisper", cam="close M", set2="field"),
    L("P", "Light, and fuel. And somebody brave enough to go and fetch it.", "warm", cam="close P"),
    L("N", "Mitts finds Theo sitting up in bed, still burning with fever, but eating soup like it's the first food of his life.", "warm", cam="wide", set2="infirmary", hide="P", act="T:sit; M:walk 820"),
    L("T", "I thought you'd leave me. In the cave. On the girder. In the basement. Every single time, I thought: this is it. This is when he leaves me.", "weak", cam="close T"),
    L("M", "Theo. I'm anxious. I'm not stupid.", "glad", cam="close M"),
    L("N", "Theo laughs. It turns into a cough. And then it turns into something else, something he has been holding in for years.", "warm", cam="close T"),
    L("T", "Thank you, Mitts.", "weak", cam="close T"),
    L("N", "For the first time in a very long time, nobody is afraid of the dark.", "warm", cam="wide"),
], cast={"M": (420, "stand"), "O": (620, "push"), "B": (500, "stand"), "P": (1400, "stand"), "T": (0, "off")})


# ---------------------------------------------------------------- 7b. FIRELIGHT
scene("night", "field", "Firelight", ("20:40", "21:30"), "warm", [
    L("N", "As night falls, Haven glows. Four hundred people gather around little cooking fires on the pitch, and for the first time in years, somebody sings.", "warm", cam="wide"),
    L("N", "Mitts sits on the grass, Biscuit curled up at his side. Mrs. Okafor sits beside him, her cane across her lap.", "warm", cam="two O"),
    L("O", "Do you know why I never left that house, Mitts?", "calm", cam="close O"),
    L("M", "Because of the basement?", "calm", cam="close M"),
    L("O", "Because of Desmond. My husband. On the day of the bomb, he went out to find your grandmother, and bring her home. He promised he'd be back by dark.", "weak", cam="close O"),
    L("M", "My grandmother?", "whisper", cam="close M"),
    L("O", "She knitted those mittens for you, the winter before. She told me. She said, they'll keep him safe, Okafor. She was a terrible liar, your grandmother.", "warm", cam="close O"),
    L("M", "She knitted them for me.", "weak", cam="close M"),
    L("O", "And I kept a lantern in the basement window. Every single night. In case they were walking home.", "weak", cam="close O"),
    L("N", "Mitts looks down at the little yellow mittens he has worn for three years. And for the first time, he understands what he's been carrying.", "warm", cam="insert mitten"),
    L("M", "Okay. Okay okay okay. Thank you for waiting.", "weak", cam="close M"),
    L("O", "Don't you dare make me cry in front of four hundred people.", "warm", cam="close O"),
    L("-", "", "warm", cam="wide", hold=2.5),
], cast={"M": (620, "sit", 1), "B": (420, "lie", 1), "O": (1100, "sit", -1)})

# ---------------------------------------------------------------- 8. THE SIGNAL
scene("signal", "radioroom", "The signal", ("22:30", "23:10"), "ominous", [
    L("N", "That night, Mitts can't sleep. He climbs to the radio room, at the very top of the stadium. Pell is there, headphones on, the way she always is.", "calm", cam="wide"),
    L("P", "Every night. For three years. Every frequency. In case somebody, somewhere, is saying anything at all.", "warm", cam="close P"),
    L("N", "Static. Static. More static. And then...", "ominous", cam="insert bigradio", fx="static"),
    L("H", "This is Harbor Station, calling any survivor. The ships leave at dawn on the fifth of every month. There are no Pale on the water. Bring nothing but yourselves.", "calm", cam="insert bigradio"),
    L("N", "Pell goes completely still.", "tense", cam="close P"),
    L("P", "That message has been repeating for three years. I've never once been able to answer it.", "weak", cam="close P"),
    L("M", "Where is it?", "tense", cam="close M"),
    L("P", "The coast. Eleven hundred kilometres. And I've been waiting for someone brave enough to ask me that.", "calm", cam="two P", card="harbor"),
    L("M", "Okay. Okay okay okay. Think, Mitts.", "tense", cam="close M"),
    L("M", "Mrs. Okafor will never make it eleven hundred kilometres.", "tense", cam="med"),
    L("O", "Mrs. Okafor has been surviving since before you were born, little Mitts. When do we leave?", "warm", cam="two O", act="O:walk 1300"),
    L("N", "Biscuit barks, once. A happy bark. And from somewhere below, a hoarse voice calls out.", "warm", cam="close B"),
    L("T", "I'm coming too. Somebody has to carry the bags.", "glad", cam="med T", act="T:walk 1560"),
    L("N", "A boy. A dog. A runaway with a guilty conscience. And an old woman with a cane.", "warm", cam="wide"),
    L("N", "But out past the very last floodlight, one pale figure isn't looking at the stadium at all.", "ominous", cam="at 1500 520 .62", set2="stadium", hide="M T O B P"),
    L("N", "It's looking at the radio mast. And it's listening, too.", "ominous", cam="at 760 420 1.0"),
    L("N", "Its lips are moving. And on the desk, the radio crackles one more time.", "ominous", cam="insert bigradio", set2="radioroom", fx="static"),
    L("X", "Mitts. Mitts. We remember you, Mitts.", "whisper", cam="insert bigradio"),
    L("T", "That's not Harbor Station. That's them. That's how they whispered in the cave.", "whisper", cam="close T"),
    L("P", "That's impossible. They can't use a radio. They can't use anything.", "tense", cam="close P"),
    L("N", "Then, deep in the belly of the stadium, the generator coughs. Once. Twice.", "ominous", cam="wide", fx="cough"),
    L("P", "That's not the fuel. We filled it an hour ago. Somebody has turned it off.", "panic", cam="close P"),
    L("N", "And one by one, from the far side of the pitch, the floodlights begin to die.", "panic", cam="at 1500 520 .62", set2="stadium", hide="M T O B P", fx="lightsout"),
    L("N", "Out in the dark, ten thousand pale heads lift at the same time.", "ominous", cam="at 1500 760 1.05"),
    L("M", "Biscuit. Stay close.", "whisper", cam="close M", set2="radioroom"),
    L("N", "And the last light in Haven goes out.", "ominous", cam="wide", fx="blackout"),
    L("-", "", "ominous", cam="wide", hold=1.6),
], cast={"M": (1000, "stand"), "P": (620, "stand"), "B": (1130, "stand"), "O": (2500, "off"), "T": (2500, "off")})

scene("end", "end", "End card", ("23:10", "23:10"), "calm", [], hold=11.0)
