"""The Gift, promos 2-7, third version (1 Jan 2027). Each one is a complete little story a stranger understands (see ../../RETENTION.md, THE PROMO STANDARD).
L(who, text, mood, gap=silence after the line, shots) : shots = 'name; word:name; +0.6:name; 50%:name'  (the first starts with the line, the others at a word, a time or a fraction)
B(seconds, shots) = a beat without voice.   N narrator  M Mitts  T Theo  O Mrs. Okafor  G Grandma  X the frozen people  Y the boy who isn't human  A the crowd"""
P = {}
def L(w, t, mood='tense', gap=.1, shots='', **k): return dict(w=w, t=t, mood=mood, gap=gap, shots=shots, **k)
def B(d, shots='', **k): return dict(w='-', t='', mood='', gap=0, dur=d, shots=shots, **k)

# 2. CURIOSITY / point of view: the viewer is the clock. Question: why is everybody scared of you?  Answer (last line): you wake the dead.
P[2] = dict(name='clock', lines=[
  L('N', "You're an alarm clock.", 'tense', .06),
  L('N', "So why is everybody so scared of you?", 'tense', .12),
  L('N', "This morning, they found you under a tree. Nobody knows who put you there.", 'tense', .1),
  L('O', "Nobody touch that box.", 'tense', .1),
  L('N', "The dog touches the box.", 'calm', .1),
  L('N', "You're set for nine o'clock tonight. And nobody can switch you off.", 'tense', .1),
  L('T', "You broke it!", 'panic', .05), L('M', "It was like that!", 'panic', .1),
  L('N', "So they have until nine to find out who sent you.", 'tense', .1),
  L('N', "Through a tunnel full of people who never wake up.", 'ominous', .1),
  L('T', "Stop ticking!", 'whisper', .15),
  L('N', "Down a mountain, on a road sign.", 'tense', .08),
  L('T', "It says stop!", 'panic', .05), L('M', "I can read!", 'panic', .1),
  L('N', "Across a lake that's breaking right behind you.", 'tense', .1),
  L('N', "Five seconds.", 'ominous', .1), B(1.9), B(1.5),
  L('T', "That's it?", 'calm', .35),
  L('N', "Nothing happens. Then, behind them, the snow starts to move.", 'ominous', .12),
  L('N', "You were never made to wake up people.", 'ominous', .15),
  L('N', "You wake the dead.", 'ominous', .55)])

# 3. SUSPENSE, then a joke. Question: what happens if he sneezes?  Answer: they say bless you.
P[3] = dict(name='sneeze', lines=[
  L('N', "If this dog sneezes, forty monsters wake up.", 'tense', .1),
  L('N', "And this tunnel is the only way out.", 'tense', .1),
  L('T', "Biscuit. Please.", 'whisper', .15),
  L('N', "So nobody talks. Nobody breathes. And nobody steps on a hand.", 'tense', .1),
  L('N', "Ten steps. A drop of water falls.", 'ominous', .1), B(1.1),
  L('N', "Twenty steps. Somebody's shoe squeaks.", 'ominous', .05), B(1.5),
  L('N', "Thirty steps. And his nose starts to itch.", 'tense', .05), B(1.1),
  L('M', "No. No no no no.", 'whisper', .08),
  L('N', "So the boy holds his nose shut.", 'tense', .05), B(2.1),
  L('N', "Daylight! They made it!", 'glad', .15),
  B(1.9), B(1.55),
  L('M', "Did they hear that?", 'whisper', .45), L('A', "Bless you.", 'calm', .8),
  L('T', "Thank you!", 'glad', .45),
  L('M', "Theo. Run!", 'panic', .25),
  L('N', "So down there, there's only one rule.", 'tense', .04)])

# 4. COMEDY. Question: why is a frozen man still at work?  Answer: his boss said he'd be right back.
P[4] = dict(name='toll', lines=[
  L('X', "Two coins, please.", 'calm', .06),
  L('N', "He froze three years ago. And he's still at work.", 'tense', .12),
  L('T', "Nobody has coins! The world ended!", 'panic', .2),
  L('X', "Two coins, please.", 'calm', .15),
  L('N', "And it's the only bridge. So they offer him everything they have.", 'tense', .1),
  L('M', "A button?", 'warm', .1), L('X', "No.", 'calm', .1),
  L('M', "Some very old candy?", 'warm', .1), L('X', "No.", 'calm', .1),
  L('T', "My sock?", 'warm', .75), L('X', "No.", 'calm', .2),
  L('N', "So one of them tries to sneak past.", 'tense', .1),
  L('N', "And in thirty frozen cars, thirty heads turn around.", 'ominous', .15),
  L('X', "There is a line, sir.", 'calm', .15),
  L('T', "Sorry. Sorry. Sorry.", 'weak', .15),
  L('N', "Then the dog pays.", 'tense', .1), B(.9),
  L('N', "And for the first time in three years, he smiles.", 'warm', .15),
  L('X', "Have a nice day.", 'calm', .25),
  L('M', "Why don't you just go home?", 'warm', .35),
  L('X', "My boss said, wait here. I'll be right back.", 'calm', .7),
  L('M', "I said that to my grandma.", 'weak', .6),
  L('X', "Next, please.", 'calm', .1)])

# 5. CONFESSION to the camera, comedy horror. Question: what does the snowman want?  Answer: his nose. Twist: the grandma who knits it died three years ago.
P[5] = dict(name='nose', lines=[
  L('M', "I just ate a snowman's nose.", 'panic', .1),
  L('M', "He's right behind me, isn't he?", 'weak', .15),
  L('M', "It was in my soup!", 'panic', .1),
  L('T', "That's a carrot.", 'calm', .08), L('M', "That's his carrot!", 'panic', .12),
  L('M', "Five minutes ago, he was at the end of the street.", 'tense', .1),
  L('M', "Then I blinked.", 'tense', .1), B(.75), B(.75), B(1.15),
  L('T', "Say sorry!", 'panic', .05), L('M', "Sorry!", 'panic', .1), B(.8),
  L('M', "He says no!", 'panic', .1),
  L('T', "Offer him a potato!", 'panic', .1), L('M', "He doesn't want a potato!", 'panic', .12),
  L('T', "Now he's angry about the potato, too!", 'panic', .15),
  L('M', "Did anybody lock the door?", 'whisper', .1), B(1.4),
  L('G', "Shoes off, dear.", 'calm', .3),
  L('M', "That's my grandma. She isn't scared of anything.", 'warm', .1),
  L('G', "Now, hold still.", 'calm', .05), B(1.4),
  L('M', "She knitted him a new nose!", 'glad', .15), B(.8),
  L('M', "My grandma is amazing.", 'glad', .2),
  L('M', "She died three years ago.", 'warm', .55),
  L('G', "More soup, dear?", 'warm', .25)])

# 6. RIDDLE / mystery. Question: which one isn't human?  Answer: the one without breath, and it was visible from the first frame.
P[6] = dict(name='double', lines=[
  L('N', "One of these two boys isn't human.", 'tense', .08),
  L('N', "You have five seconds.", 'tense', .1), B(4.0),
  L('N', "Too late. They let the wrong one in.", 'ominous', .12),
  L('N', "He knows everybody's name. He knows every joke.", 'tense', .1),
  L('N', "A little girl gives him a cookie. He says thank you. And he puts it in his pocket.", 'tense', .1),
  L('N', "With all the other ones.", 'ominous', .2),
  L('N', "At night, when everybody is asleep, he just stands there.", 'ominous', .2),
  L('N', "He never eats. He never blinks. And the dog won't go anywhere near him.", 'ominous', .15),
  L('N', "But one old lady looks at him a little longer.", 'tense', .1),
  L('N', "So she takes him for a walk.", 'tense', .12),
  L('N', "It's freezing. You can see her breath. You can even see the dog's breath.", 'tense', .15),
  L('N', "Now look at his.", 'ominous', .9), B(1.1),
  L('Y', "Don't tell them.", 'whisper', .35),
  L('N', "It was there in the very first second. Look again.", 'ominous', .05)])

# 7. EMOTION + a big picture. Question: why are there a thousand mittens?  Answer: one for every day he was late.
P[7] = dict(name='mittens', lines=[
  L('N', "He opened his grandma's door, and this came out.", 'tense', .1),
  L('N', "Mittens. Hundreds and hundreds of mittens. And every single one is his.", 'tense', .1),
  L('N', "But his grandma died three years ago.", 'ominous', .15),
  L('M', "Then why are they still warm?", 'weak', .15),
  L('N', "And somewhere in the house, somebody is still knitting.", 'ominous', .15),
  L('N', "So he digs.", 'tense', .1), B(.9),
  L('M', "Grandma?", 'weak', .3),
  L('G', "I'll come at Christmas, Grandma. I promise.", 'calm', .15),
  L('N', "Those are his words. The last thing he ever said to her.", 'warm', .15),
  L('N', "But he never came. So she waited. And every day, she knitted him one more.", 'warm', .1), B(1.5),
  L('N', "One for every single day that he was late.", 'warm', .7),
  L('M', "I'm here, Grandma. I'm here.", 'weak', .6),
  L('G', "You're late.", 'calm', .8),
  L('G', "Close the door, dear. Before they see you.", 'whisper', .5)])
