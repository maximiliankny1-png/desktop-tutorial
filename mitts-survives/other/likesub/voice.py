"""Mitts asks for a like and a subscribe (mid-episode break). Change LINES per episode; clips are cached in vo/.  python likesub/voice.py"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R)
LINES = [("Okay, pause! We're in the air, so I'll be quick.", 'panic'), ("If you want to see us land, hit the like button.", 'warm'),
         ("And subscribe for more.", 'warm'), ("Biscuit! Press the... Oh. Right. He's got my dog.", 'tense'), ("I'll do it myself. And... play!", 'warm')]
if __name__ == '__main__':
    import voice; out = []
    for t, m in LINES:
        l = {'w': 'M', 't': t, 'mood': m}; p = voice.synth(l); out.append({'t': t, 'wav': os.path.relpath(p, R), 'words': voice.word_times(p, t)}); print(t, out[-1]['words'], flush=True)
    json.dump(out, open(os.path.join(R, 'likesub', 'lines.json'), 'w'))
