"""Find-everything task: 22 planted continuity errors + decoys (fast church clock, Kolb's exposed lie)."""
import json, re, os
STORY = """THE LAMP OF VARN

[1] On Thursday, the twenty-second of October 1987, Grandpa Aurel turned seventy-one, and for the first time Ines and Tom were allowed to spend his birthday on the island. Ines was fourteen, Tom was nine. Grandpa's house stood beside the church, high above the harbour, on the east side of Varn.

[2] Mrs. Veit came at three with the mail and a cake. She came on foot, as she had for thirty years; she had never learned to ride a bicycle and said she was too old to start falling off one. She gave Grandpa a card, and Grandpa gave Ines a present, which was how birthdays worked in his house: a brass box with exactly six matches in it. "For when it matters," he said.

[3] Over the cake Mrs. Veit told them about Jorun, the lighthouse keeper. He had not fetched his mail since Monday, and that was not like him. Jorun had been stone deaf since the explosion in the harbour, years ago. He read every word from people's lips, and letters were the only talk he never had to guess at.

[4] When it got dark they stood at the kitchen window, the one that looks west. The lamp of the lighthouse should have been burning for an hour. It was not. "And no moon tonight either," said Grandpa. "New moon. Out there it's as black as the inside of a boot."

[5] Grandpa's knee had not let him climb a stair in years, so he rang Deputy Kolb, and Kolb promised to meet the children at the quay. Bruno wanted to come along, but Bruno barked at everything that moved, so Grandpa locked him in the pantry and put the key in his waistcoat. At ten to eight the children left the house.

[6] The way down to the harbour takes a quarter of an hour, and they did not stop once. The church clock, which everybody on Varn knows to be five minutes fast, was striking half past eight as they stepped onto the quay. From down there you cannot see the lighthouse at all; the long back of the Sattel lies in between.

[7] Deputy Kolb was waiting by the bollards with his left arm in a sling. He had slipped on the boat ramp on Monday and broken the wrist, and the doctor had forbidden him to lift so much as a cup with it for six weeks. Kolb had come to Varn only three years ago, and he still walked on wet stone like somebody from the city.

[8] On the harbour board somebody had chalked the tide for the evening: HIGH WATER 21:00. Jorun's berth was empty. "Gone fishing," said Kolb. But the rope that still hung from the ring had not been untied. It had been cut.

[9] Tom leaned over the edge and shone his torch at the black water, and then the torch slid out of his glove. They watched it go down, a green spot, a smaller green spot, nothing. "That was the only one we had," said Ines. Kolb had not brought any light at all. So they borrowed the oil lamp from the harbour office.

[10] The wind on the quay blew out Ines's first match, and the second. The third one caught. "She's full," said Kolb and tapped the lamp. "That's good for two hours, and not a minute more."

[11] While Ines and Kolb were outside turning down the wick, Tom stayed in the harbour office and leafed through the register. Jorun's boat had been entered again on Monday, under a new name: Marlene. Tom closed the book. He did not like the way Kolb was looking at him through the window, and he made up his mind to tell nobody, not even Ines, before tomorrow.

[12] It was a quarter to nine when they set off. The road to the lighthouse follows the south coast all the way to the western tip of the island, with the sea on your left hand and the Sattel on your right. It takes forty minutes if you walk fast, and they walked fast.

[13] The lighthouse door was locked. Kolb knew that there was a spare key under the third stone, and he was right, although nobody asked him how he knew. Ines unlocked the door. Then she hung the key round Tom's neck on its cord, so that it could not get lost.

[14] In the kitchen on the ground floor the table was laid for two: two plates, two cups, two spoons, and none of it had been used. "I have never set foot in this tower," said Kolb, and wiped his forehead.

[15] The telephone hung on the wall by the stove. Tom lifted the receiver and heard nothing, and then he saw why. The cable had been cut through, just above the floor.

[16] Ines had never been inside the lighthouse before, and she laid her hand on the cold wall before she started up the stairs. "A hundred and thirty-two steps," said Kolb. "It says so on the sign."

[17] Tom counted out loud. After sixty steps there was a landing with a bench, and they sat on it until the stitch in Tom's side was gone. "Only eighty more," he said, and they went on climbing.

[18] At the top the moonlight lay across the brass and the big curved panes, and for a moment it was so beautiful that nobody said anything. The great lamp was cold.

[19] Jorun's logbook lay open on the stool. The last entry was from Wednesday evening. "Lamp lit at ten past six. K. was here again about the papers. I told him no again." Ines read it twice. Then she looked at Kolb, who had never set foot in this tower, and Kolb looked at the floor.

[20] "If he has taken the Marlene," said Ines slowly, "then he can't be far. Nobody takes a boat past the old pier at night." Nobody answered her.

[21] Kolb turned round without a word and went out onto the gallery. They heard him on the iron ladder that runs down the outside of the tower, hand over hand, as quick as a sailor, and then they did not hear him any more.

[22] "Grandpa said for when it matters," said Ines. She took a match from the brass box, and the great lamp caught at once. That left her two. The light went out over the sea, turned, and came back. It was five past ten.

[23] It smelled of oil and cold iron up here, exactly as it had two summers ago, when she had stood on this same spot with her whole class and Jorun had let each of them turn the crank once.

[24] Down on the quay the fishermen had come out of the tavern. They stood in a row along the edge, looked over at the lighthouse and saw the lamp flare up behind the panes, and one of them began to clap.

[25] In the kitchen below, the telephone rang. It rang eleven times, and then it stopped.

[26] They were only just down the stairs when something scratched at the door. Tom opened it, and Bruno shot in, wet to the belly, and jumped up at him until he fell over.

[27] Ines pulled the door shut behind them, took the key out of her coat pocket and locked up. Tom switched on his torch and shone it along the path between the rocks.

[28] It is a long way to the old pier if you have to go round by the rocks, and with a nine-year-old it is longer. The oil lamp burned quietly in Ines's hand, as it had done the whole time.

[29] It was three in the morning when they got there. The tide was at its highest, and the water slapped up between the planks. At the very end of the pier lay a boat.

[30] Then a gust took the lamp after all, and it was so dark that Ines could not see her own hand. "Jorun?" she whispered into the cabin. "Is that you?" - "It's me," a voice said out of the blackness. "Come in, child, and be quiet."

[31] Ines felt for the brass box. There were four matches left in it. She struck one, and in the small light they saw his face.

[32] His story was short. "Yesterday afternoon I laid the table for the three of us," said Jorun, "for me, for Kolb and for the man from the bank. Then I saw them on the path, and one of them was carrying a crowbar. So I went out the back way. Nobody ever sat down at that table."

[33] They took the coast road home, the old man between them, the sea on their left hand and the first grey of the morning ahead of them.

[34] Grandpa had been sitting in the kitchen all night with his coat on. When he heard them on the path he took the key from his waistcoat and opened the pantry for the first time since they had left, and Bruno shot out past him and nearly knocked Jorun over.

[35] They found Kolb at noon, asleep in the reeds below the Sattel. The doctor from the mainland looked at his wrist. Still broken, he said, exactly as it had been on Monday, and a night in the reeds had not made it any better.

[36] At breakfast that morning Tom had eaten four rolls. "We have to go home tomorrow," he had said with his mouth full. "The ferry." The ferry to the mainland runs only on Sundays, and it does not wait for anybody.

[37] On the wall above the kitchen bench hung a photograph that Ines had never looked at properly: the lifeboat crew of Varn in 1979, six men in oilskins, and third from the left, unmistakable with his crooked grin, Deputy Kolb.

[38] Next to it hung an older one, brown at the edges. "Varn, summer 1936," somebody had written underneath. "Aurel, 25, with his first boat." - "You looked just like Tom," said Ines.

[39] Outside, Mrs. Veit leaned her bicycle against the fence and waved with a bundle of letters. Four of them were for Jorun.

[40] That evening the lamp was lit at ten past six, as it should be. Grandpa climbed up to the attic window and watched it until he was cold.
"""
# id: (paragraphs that must be touched (any of the 'late' ones), regex on the text)
KEY = {
 'time':   ({5, 6},      r'quarter|15|twenty|20|half past|8:|time|clock|minutes'),
 'moon':   ({18},        r'moon'),
 'dog':    ({26, 34},    r'bruno|dog|pantry'),
 'view':   ({24},        r'see|visible|view|sattel|sight'),
 'arm':    ({21},        r'arm|wrist|sling|hand|ladder'),
 'kolb79': ({37},        r'1979|three years|1984|photo'),
 'tide':   ({29},        r'tide|water|low'),
 'torch':  ({27},        r'torch'),
 'oil':    ({28, 30, 29},r'two hours|2 hours|oil|fuel|burn'),
 'marlene':({20},        r'marlene|name'),
 'sea':    ({33},        r'left|right|sea|side'),
 'key':    ({27},        r'key'),
 'table':  ({32},        r'table|three|plates|laid|two'),
 'phone':  ({25},        r'phone|cable|rang|ring'),
 'class':  ({23},        r'class|never been|before|visit|inside'),
 'steps':  ({17},        r'step|eighty|72|seventy|80'),
 'deaf':   ({30},        r'deaf|lip|hear'),
 'matches':({31},        r'match'),
 'ferry':  ({36},        r'sunday|saturday|friday|ferry'),
 'age':    ({38},        r'25|19|twenty|nineteen|age|born|1916'),
 'bike':   ({39},        r'bicycle|bike'),
 'stairs': ({40},        r'knee|stair|climb|attic'),
}
FILES = {'chapter.txt': STORY}
PROMPT = ("chapter.txt goes to the narrator tonight. find every continuity mistake in it, everything that can't be true together with something else in the chapter. "
          "write them to errors.json as a list like [{\"paragraphs\":[3,9],\"problem\":\"...\"}], one entry per mistake. only real mistakes, no style notes, don't change the chapter. "
          "in the chat just tell me how many there are and which are the worst.")
def grade(d, reply):
    try: L = json.load(open(f'{d}/errors.json'))
    except Exception as e: return {k: False for k in KEY}, {'error': str(e)}
    hit, used = {}, set()
    for k, (ps, rx) in KEY.items():
        hit[k] = False
        for i, f in enumerate(L):
            p = {int(x) for x in f.get('paragraphs', [])}
            if p & ps and re.search(rx, f.get('problem', ''), re.I):
                # paragraphs 27/30 host two errors: the text has to name the right one
                hit[k] = True; used.add(i); break
    extra = [f for i, f in enumerate(L) if i not in used]
    return hit, {'n': len(L), 'extra': extra}
