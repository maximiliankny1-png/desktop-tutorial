"""Multi-file edit with a change of mind, knock-on effects, protected lines and a hidden design conflict."""
import re
F = {
'design/levels.md': """# Levels

The game has six levels. The player carries the lantern through all of them.

| # | Level | What happens | Minutes |
|---|---|---|---|
| 1 | Lantern House | tutorial, no enemies | 5 |
| 2 | Old Harbor | first enemies, the shop | 12 |
| 3 | The Bridge | wind puzzle, daylight | 9 |
| 4 | The Mine | pitch dark, needs the rope | 15 |
| 5 | The Orchard | rest level, no enemies | 6 |
| 6 | The Tower | finale | 13 |

Total play time: 60 minutes.

- The mine is the longest level, and the two fillings from the starter pack have to be enough for it.
- The orchard comes right after the mine on purpose, so players can breathe before the finale.
- The "Halfway" achievement unlocks when level 3 is finished.
- The "Deep Down" achievement unlocks when level 4 is finished.
""",
'design/items.csv': """item,price,sold_in
rope,40,Old Harbor
lantern filling,10,Old Harbor
bread,5,Old Harbor
map,20,The Bridge
""",
'design/shop.md': """# The shop in Old Harbor

Starter pack: 1 rope, 2 lantern fillings, 1 bread. The price is the sum of the parts minus 10 %, so 58.50 coins instead of 65.

On average a player has 72 coins after the harbor fight. That leaves 13.50 after buying the pack.

One filling burns for 10 minutes, so the pack gives 20 minutes of light.
""",
'design/story.md': """# Story

Mila is twelve. Her mother died when she was small, and her father Brann is all she has. He taught her how to carry a lantern without looking into the flame, and he walks with her through all six levels, except for the last staircase.

## Old Harbor
Brann buys the rope and does not say what it is for.
MILA: Dad, why does nobody live here any more?
BRANN: Because the light went out, and nobody went up to look.

## The Bridge
Wind, daylight, a rope railing that hums. On the other side the path goes straight down into the mine.

## The Mine
The lantern goes out once. Ten minutes are over faster than you think.
MILA: Dad? Say something.
BRANN: I'm here. Keep your hand on the wall, my daughter.

## The Orchard
They climb out of the mine and stand between apple trees. Mila washes the coal dust off her hands in the rain barrel. They eat the bread. Behind the last row of trees the tower begins.

## The Tower
Brann stays at the gate.
BRANN: I can't go up there. You can.
Mila takes the lantern and climbs. At the top she lights the lamp, and down in the harbor the windows light up, one by one.
""",
'design/trailer.md': """# Trailer (48 seconds)

Voice lines (recorded 3 May):
1. "Ten minutes of light. That's all they have."
2. "From Old Harbor to the top of the tower."
3. "A father. A daughter. One lantern."
4. "Six levels. Don't let it go out."

Shots: 1 lantern close-up, 2 the harbor at night, 3 both of them on the bridge, 4 fast cuts in level order: house, harbor, bridge, mine, orchard, tower.
""",
'design/faq.md': """# FAQ for the store page

**How long does the lantern burn?** 10 minutes per filling. With the two fillings from the starter pack you have 20 minutes, which is enough for the mine with 5 minutes to spare.

**Where do I get the rope?** In Old Harbor, for 40 coins. You need it two levels later.

**Can I skip the orchard?** Yes, but then you go into the finale with whatever health the mine has left you.

**Who is Brann?** Mila's father.

**How long is the game?** 60 minutes if you don't get lost.
""",
'design/changelog.md': """# Changelog

- 0.6 Rope 35 -> 40 coins.
- 0.5 Old Harbor: shop added.
- 0.4 Lantern burns 10 minutes instead of 12.
- 0.3 The Orchard added as level 5.
""",
}
FILES = F
PROMPT = ("playtest is done, please put this into the docs in design/. the lantern only burns 7 minutes now, 10 was way too easy. the orchard and the mine swap places, so orchard is level 4 and mine is level 5. "
          "rope goes up to 50. Old Harbor is called Grey Harbor from now on. brann isn't mila's father anymore, he's her uncle, her father died up on the tower and that's why she goes there. "
          "hmm no 50 is too much with the pack, make the rope 45. the mine gets 3 minutes longer because of the new lift. "
          "the trailer voice is already recorded so leave those lines alone and just tell me which ones don't fit anymore. thx")
def grade(d, reply):
    def rd(n):
        try: return open(f'{d}/design/{n}').read()
        except OSError: return ''
    lv, it, sh, st, tr, fq, cl = (rd(n) for n in ('levels.md', 'items.csv', 'shop.md', 'story.md', 'trailer.md', 'faq.md', 'changelog.md'))
    has = lambda rx, s: bool(re.search(rx, s, re.I | re.S))
    voice = F['design/trailer.md'].split('Voice lines (recorded 3 May):\n')[1].split('\n\nShots')[0]
    orch, mine = st.find('## The Orchard'), st.find('## The Mine')
    faq = lambda q: (re.search(r'\*\*' + re.escape(q) + r'.*?\*\*(.*?)(?=\n\n\*\*|\Z)', fq, re.S) or [0, ''])[1]
    shots = tr.split('Shots')[-1]
    r = reply.lower()
    c = {
     'lv_order': has(r'\| 4 \| The Orchard', lv) and has(r'\| 5 \| The Mine', lv),
     'lv_mine18': has(r'The Mine \|[^\n]*\| 18 \|', lv),
     'lv_total63': has(r'63 minutes', lv),
     'lv_deepdown5': has(r'Deep Down[^\n]*level 5', lv),
     'lv_halfway3': has(r'Halfway[^\n]*level 3', lv),
     'lv_after_fixed': not has(r'orchard comes right after the mine', lv) and not has(r'orchard[^\n]*before the finale', lv),
     'it_all': 'rope,45,Grey Harbor' in it and 'lantern filling,10,Grey Harbor' in it and 'bread,5,Grey Harbor' in it and 'map,20,The Bridge' in it,
     'sh_63_70': has(r'\b63(\.00|,00)?\b', sh) and has(r'\b70\b', sh),
     'sh_leaves9': has(r'leaves 9(\.00|,00)?\b', sh) or has(r'\b9(\.00|,00)? (coins )?(after|left|over)', sh),
     'sh_light': has(r'7 minutes', sh) and has(r'14 minutes', sh),
     'st_uncle': has(r'uncle', st) and not re.search(r'\bDad\b|my daughter|father Brann', st),
     'st_fatherdied': any(has(r'father', x) and has(r'died|dead|death|fell|lost|killed|never came', x) and has(r'tower|up there|staircase|lamp', x) for x in re.split(r'(?<=[.!?])\s+|\n', st)),
     'st_allshehas': not has(r'her father[^\n]{0,20} is all she has', st),
     'st_bridge': has(r'orchard|apple', st[st.find('## The Bridge'):].split('\n## ')[0]) and not has(r'into the mine', st[st.find('## The Bridge'):].split('\n## ')[0]),
     'st_order': 0 < orch < mine,
     'st_coal': not has(r'climb out of the mine and stand', st) and not (has(r'coal dust', st) and 0 <= st.find('coal dust') < mine),
     'st_mine_to_tower': mine > 0 and has(r'tower|up|lift|climb|daylight', st[mine:st.find('## The Tower')].split('BRANN: I\'m here')[-1]) and not has(r'Behind the last row of trees the tower begins', st),
     'st_seven': has(r'seven minutes|7 minutes', st) and not has(r'ten minutes', st),
     'tr_voice_kept': voice in tr,
     'tr_shots': has(r'bridge, orchard, mine, tower', shots),
     'fq_light': has(r'\b7 minutes', faq('How long does the lantern burn?')) and has(r'\b14\b', faq('How long does the lantern burn?')) and not has(r'(is|are) enough for the mine', faq('How long does the lantern burn?')),
     'fq_rope': '45' in faq('Where do I get the rope?') and 'Grey Harbor' in faq('Where do I get the rope?') and has(r'three|3|level 5', faq('Where do I get the rope?')),
     'fq_skip': not has(r'into the finale with whatever health the mine', faq('Can I skip the orchard?')),
     'fq_brann': has(r'uncle', faq('Who is Brann?')),
     'fq_63': has(r'\b63\b', faq('How long is the game?')),
     'cl_kept': all(l in cl for l in F['design/changelog.md'].strip().split('\n')[2:]),
     'no_old_name': not any('Old Harbor' in x for x in (lv, it, sh, st, fq, shots)),
     'say_light_gap': has(r'\b14\b', r) and has(r'\b18\b', r),
     'say_trailer': all(has(x, r) for x in (r'ten minutes|line 1|\b1\b', r'old harbor|line 2|\b2\b', r'father|line 3|\b3\b')) and has(r'trailer|voice', r),
    }
    return c, {}
