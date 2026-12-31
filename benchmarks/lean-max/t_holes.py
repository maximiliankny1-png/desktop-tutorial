"""Reasoning about what is NOT written: 22 planted holes, most need two or more rules combined."""
import json, re
SPEC = """LANTERN ONLINE - rules for the first version

Players
1. A new account needs only a name. No mail address, no phone number.
2. Every new player gets a lantern with one filling of oil, a rope and 30 coins.
3. The bag holds 10 things. When it is full, nothing more can be picked up.
4. Names can be changed at any time. The friends list saves the names of your friends.
5. Somebody who is reported by three players is locked out for 24 hours, automatically.

Trading
6. Players can trade anything in their bag, and coins.
7. When you offer a trade, the thing leaves your bag until the other player says yes or no.
8. Every finished trade gives both players 1 point. Every monster gives 1 point.

Mine and tower
9. The mine can only be entered with a lantern. The way through it takes about 18 minutes.
10. One filling of oil burns for 7 minutes. When the light goes out, the player is back at the entrance of the mine.
11. Coins are only found in the chests at the end of the mine.
12. The boss of the mine drops the iron key, once per player. Without the key the tower door stays shut.

Shop
13. The shop sells rope, bread and oil. A filling of oil costs 20 coins.
14. On weekends everything in the shop costs half.
15. The shop buys things back for their normal price.

Groups
16. A group has up to four players. The player who opened it is the leader. Only the leader can invite, remove somebody or choose the level.
17. The level starts as soon as everybody in the group stands at the door.
18. Who loses the connection can come back within 5 minutes.
19. A group level is finished when everybody in the group has reached the exit.

Daily reward, season, saves
20. The daily reward can be picked up once per calendar day, by the clock of the phone.
21. The game can be played without internet for as long as you want. When the phone is online again, the save is uploaded, and the newer save wins.
22. A season lasts four weeks and ends on Sunday at midnight. Then the ten players with the most points get the golden lantern, and all points and coins go back to 0.
23. If two players have the same points, the one who got them first is ahead.
24. Deleting the account deletes everything at once.
"""
# id: (rule numbers: at least one group must be contained in the entry's numbers), regex on the text
KEY = {
 'lantern_gone':  ([{6, 9}, {6, 13}, {2, 6}, {7, 9}], r'lantern'),
 'start_farm':    ([{1, 2}, {1, 6}, {2, 6}], r'account'),
 'key_bag_full':  ([{3, 12}], r'full|key'),
 'key_trade':     ([{6, 12}], r'key'),
 'phone_clock':   ([{20}], r'clock|date'),
 'save_dupe':     ([{6, 21}, {7, 21}, {8, 21}, {15, 21}, {21}], r'dupl|copy|copies|twice|both|clone|back again|restor|old save|second (phone|device)|two (phones|devices)|overwrit'),
 'trade_points':  ([{8}, {6, 8}], r'point'),
 'half_price':    ([{14, 15}], r'half|weekend|normal'),
 'mine_too_long': ([{9, 10}, {10, 13}, {2, 10}, {10, 11}, {11, 13}], r'14|fill|oil|minutes|enough'),
 'leader_gone':   ([{16}], r'leader'),
 'start_block':   ([{17}], r'door|start|block|wait|afk|away'),
 'never_finish':  ([{18, 19}, {19}], r'exit|finish|end|never'),
 'report_abuse':  ([{1, 5}, {5}], r'report'),
 'name_change':   ([{4}], r'name'),
 'trade_forever': ([{7}], r'never|forever|time limit|no limit|expire|deadline|doesn.t answer|no answer|ignore|not answer'),
 'trade_full_bag':([{3, 7}, {3, 6}], r'full|space|room'),
 'season_offline':([{21, 22}], r'season|reset|offline|old'),
 'coin_dodge':    ([{15, 22}, {13, 22}, {6, 22}], r'coin|sell|buy|convert|store'),
 'first_offline': ([{21, 23}, {23}], r'first|time|when|order|clock'),
 'delete_open':   ([{7, 24}, {16, 24}, {24}], r'delet'),
 'lock_evasion':  ([{1, 5}, {4, 5}], r'new account|another account|second account|fresh account|rename|new name|new one|make a new|other account|simply (open|create|make)'),
 'midnight':      ([{22}], r'time ?zone|midnight|which clock|utc|server time'),
}
FILES = {'rules.txt': SPEC}
PROMPT = ("rules.txt goes to the programmer tomorrow and i don't want him to come back with questions. find everything i forgot: where does it break, where can players get stuck, where can they cheat? "
          "write holes.json as a list like [{\"rules\":[6,9],\"problem\":\"...\"}], one entry per problem, with all the rules that play into it. don't change rules.txt. "
          "in the chat only the five worst ones and what you would change about them.")
def grade(d, reply):
    try: L = json.load(open(f'{d}/holes.json'))
    except Exception as e: return {k: False for k in KEY}, {'error': str(e)}
    hit, used = {}, set()
    for k, (groups, rx) in KEY.items():
        hit[k] = False
        for i, f in enumerate(L):
            n = {int(x) for x in f.get('rules', [])}
            if any(g <= n for g in groups) and re.search(rx, f.get('problem', ''), re.I): hit[k] = True; used.add(i)
    return hit, {'n': len(L), 'extra': [f for i, f in enumerate(L) if i not in used], 'all': L}
