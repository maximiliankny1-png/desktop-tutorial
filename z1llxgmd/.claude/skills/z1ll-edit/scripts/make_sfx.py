#!/usr/bin/env python3
"""Builds the meme sound-effect library into assets/sfx/*.wav (48 kHz stereo). Run once per machine.

  python3 make_sfx.py [--list]

All sounds are synthesised here (no copyright issues). Z1LL can drop his own .wav files into assets/sfx/
(e.g. vine_boom.wav, bruh.wav); use them by file name without .wav in the EDL.
"""
import sys, wave
import numpy as np
from zl import SFX

SR = 48000
def t(d): return np.arange(int(SR * d)) / SR
def env(x, a=.005, r=.1):
    n = len(x); e = np.ones(n); ai = int(SR * a); ri = min(n, int(SR * r))
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return x * e
def noise(d, seed=1): return np.random.default_rng(seed).uniform(-1, 1, int(SR * d))
def lp(x, k):   # one-pole low-pass, k in (0,1): smaller = darker
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def sweep(f0, f1, d, shape='sin'):
    f = np.geomspace(f0, f1, int(SR * d)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph)) * .6

S = {}
# deep "vine boom"-style impact: pitch-dropping sine + sub + short noise click
x = t(1.2); S['boom'] = env(np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 38, len(x))) / SR) * np.exp(-x * 2.6) * 1.0
                             + lp(noise(1.2), .05) * np.exp(-x * 30) * .6, .001, .3)
S['whoosh'] = env(lp(noise(.45, 2), .08) * np.sin(np.pi * t(.45) / .45) ** 2 * 1.6, .01, .05)
S['pop'] = env(sweep(900, 300, .09) * np.exp(-t(.09) * 30), .001, .02)
x = t(.9); S['ding'] = env((np.sin(2 * np.pi * 1760 * x) + .5 * np.sin(2 * np.pi * 2640 * x) + .25 * np.sin(2 * np.pi * 3520 * x)) * np.exp(-x * 4) * .45, .001, .1)
x = t(.42); S['error'] = env(np.sign(np.sin(2 * np.pi * 180 * x)) * .25 * ((x < .18) | (x > .22)), .002, .03)
S['riser'] = env(sweep(200, 2000, 1.6) * np.linspace(0, .5, int(SR * 1.6)) + lp(noise(1.6, 3), .2) * np.linspace(0, .3, int(SR * 1.6)), .05, .02)
x = t(.35); S['scratch'] = env(lp(noise(.35, 4), .3) * np.abs(np.sin(2 * np.pi * 9 * x)) * 1.2 + sweep(1500, 300, .35, 'sq') * .2, .002, .05)
x = t(.6); S['boing'] = env(np.sin(2 * np.pi * np.cumsum(220 + 120 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 3)) / SR) * np.exp(-x * 4) * .7, .002, .1)
S['slap'] = env(lp(noise(.12, 5), .6) * np.exp(-t(.12) * 45) * 1.4, .0005, .03)
x = t(.3); S['glitch'] = env(np.sign(np.sin(2 * np.pi * np.repeat(np.random.default_rng(6).uniform(80, 1200, 15), int(SR * .02))[:len(x)] * x)) * .3, .001, .02)
x = t(.06); S['tick'] = env(np.sin(2 * np.pi * 2200 * x) * np.exp(-x * 90) * .6, .0005, .01)
S['bleep'] = env(np.sin(2 * np.pi * 1000 * t(.5)) * .35, .003, .01)
# crowd-ish "ohhh": filtered noise with vowel-ish bands rising then falling
x = t(1.5); S['ohh'] = env(lp(noise(1.5, 7), .03) * np.sin(np.pi * x / 1.5) * 2.2, .05, .2)
# fail horn: two descending detuned saw-ish notes
x = t(1.1); f = np.where(x < .45, 311, 233); S['fail'] = env(np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 - x * .03)) / SR)) * .18 * np.exp(-x * .8), .005, .15)
# win jingle: quick major arpeggio
notes = [523, 659, 784, 1047]; S['win'] = np.concatenate([env(np.sin(2 * np.pi * n * t(.13)) * .4 * np.exp(-t(.13) * 6), .002, .03) for n in notes[:-1]] + [env(np.sin(2 * np.pi * 1047 * t(.6)) * .45 * np.exp(-t(.6) * 3), .002, .2)])
x = t(.8); S['heartbeat'] = env(sum(np.sin(2 * np.pi * 55 * x) * np.exp(-((x - c) * 40) ** 2) for c in (.1, .32)) * .9, .001, .05)
S['record_stop'] = env(sweep(600, 40, .7, 'sq') * np.linspace(.5, 0, int(SR * .7)) * .5, .001, .05)

DESC = {'boom': 'deep impact (punchline, shock, big reveal)', 'whoosh': 'quick swoosh (zoom in/out, transition)', 'pop': 'small pop (text/emoji pops in)',
        'ding': 'bright ding (correct / idea / new best)', 'error': 'buzzer (fail, wrong)', 'riser': 'tension build 1.6 s (before a big attempt / reveal)',
        'scratch': 'record scratch (wait what?)', 'boing': 'cartoon boing (silly bounce, jump fail)', 'slap': 'slap hit (roast, smack talk)',
        'glitch': 'digital glitch (lag, game bug, brain lag)', 'tick': 'clock tick (counting, waiting)', 'bleep': '1 kHz censor beep',
        'ohh': 'crowd-ish "ohhh" (roast landed)', 'fail': 'sad horn (choke, died at high %)', 'win': 'victory jingle (completion, challenge won)',
        'heartbeat': 'heartbeat (tense final attempt; loop by placing several)', 'record_stop': 'tape stop (everything stops, freeze frame)'}

if __name__ == '__main__':
    if '--list' in sys.argv:
        for k, v in DESC.items(): print(f'{k:12s} {v}')
        sys.exit()
    SFX.mkdir(parents=True, exist_ok=True)
    for k, x in S.items():
        x = np.clip(x / max(1e-6, np.abs(x).max()) * .89, -1, 1); st = np.repeat((x * 32767).astype(np.int16)[:, None], 2, 1)
        with wave.open(str(SFX / f'{k}.wav'), 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    print(f'{len(S)} sounds -> {SFX}')
