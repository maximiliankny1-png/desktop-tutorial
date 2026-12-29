"""Mitts asks for a like and a subscribe (mid-episode break). Change LINES per episode; clips are cached in vo/.  python likesub/voice.py"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R)
LINES = [("Okay, pause! Nobody move.", 'panic'), ("Somebody stole my voice, and I want it back.", 'tense'),
         ("So hit the like button, and subscribe for more.", 'warm'), ("Biscuit! Press the button.", 'tense'), ("Good boy. And... play!", 'warm')]
if __name__ == '__main__':
    import voice; out = []
    for t, m in LINES:
        l = {'w': 'M', 't': t, 'mood': m}; p = voice.synth(l); out.append({'t': t, 'wav': os.path.relpath(p, R), 'words': voice.word_times(p, t)}); print(t, out[-1]['words'], flush=True)
    json.dump(out, open(os.path.join(R, 'likesub', 'lines.json'), 'w'))
