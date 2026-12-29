"""New narrator lines that exist only in the promos (hook = something familiar + something strange, end = the answer). Cached in vo/ like the episode."""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R)
LINES = {
 'run': ("This mitten is running away.", 'tense'), 'died': ("Grandma died twelve hundred days ago.", 'ominous'),
 'present': ("Everybody loves a present. But this one is ticking.", 'tense'), 'forthem': ("It was never an alarm for him. It was an alarm for them.", 'ominous'),
 'sneeze': ("This dog is not allowed to sneeze.", 'tense'),
 'work': ("This man is frozen solid. And he's still at work.", 'tense'), 'last': ("He doesn't want the money. Going to work is just the last thing he remembers.", 'ominous'),
 'snowman': ("Whatever you do, don't look at this snowman.", 'tense'), 'back': ("Because the snowman looks back.", 'ominous'),
 'breath': ("When it's cold, everybody can see their breath. Except him.", 'tense'), 'notmitts': ("Because that isn't Mitts.", 'ominous'),
 'knits': ("Every grandma knits. But this one didn't stop when she died.", 'tense'), 'why': ("So why is she still knitting?", 'calm')}
if __name__ == '__main__':
    import voice; out = {}
    for k, (t, m) in LINES.items():
        l = {'w': 'N', 't': t, 'mood': m}; p = voice.synth(l); out[k] = {'t': t, 'wav': os.path.relpath(p, R), 'words': voice.word_times(p, t)}; print(k, out[k]['words'][-1], flush=True)
    json.dump(out, open(os.path.join(R, 'vo', 'promo_lines.json'), 'w'))
