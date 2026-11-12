"""Mitts Explains Ep 6: "What happens to your body when you stop sleeping?" (~8 min, landscape, the user's own voice)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "dead-city", "source"))
import zaudio
import numpy as np
from zaudio import *  # noqa
zaudio.REFS["am_michael"] = "british_ref.wav"
def calm_style(speed, voice):   # user, 11 Nov: "has to sound intriguing, not monotone" -> more expressive than ep1's .6/.4
    return .85, .3
zaudio.cb_style = calm_style
_cb = zaudio.tts_cb
R = 2 ** (1 / 12)
def deeper(text, speed, semis, path, voice="am_michael"):
    x = _cb(text, speed, semis, path, voice)
    return np.interp(np.arange(int(len(x) * R)) / R, np.arange(len(x)), x)
# zaudio.tts_cb = deeper   # the user's own voice: no pitch change


SCENES = [
    dict(id="hook", lead=0.35, gap=0.2, min=3.0, vo=[  # Hook
        ("What happens to your body when you stop sleeping?", 1.0, 0)]),
    dict(id="intro", lead=0.55, gap=0.62, vo=[  # Intro
        ("Mitts has decided that sleep is a waste of time.", 1.0, 0),
        ("He's going to stay awake for as long as he possibly can. Biscuit is not impressed.", 1.0, 0),
        ("Let's see how far he gets.", 1.0, 0)]),
    dict(id="why", lead=0.55, gap=0.62, vo=[  # Why we sleep at all
        ("We spend about a third of our lives asleep. If you live to ninety, that's around thirty years with your eyes closed.", 1.0, 0),
        ("For a long time, scientists weren't really sure why. Sleeping makes animals helpless, and an easy target for predators.", 1.0, 0),
        ("And yet, almost every animal that has been studied sleeps in some way. Even fruit flies and jellyfish have sleep-like states.", 1.0, 0),
        ("Something this risky only survives evolution if it's absolutely essential.", 1.0, 0)]),
    dict(id="forces", lead=0.55, gap=0.62, vo=[  # Two forces
        ("Two things decide when you feel sleepy.", 1.0, 0),
        ("The first is your body clock, a tiny cluster of cells deep in your brain that runs on a cycle of roughly twenty four hours.", 1.0, 0),
        ("It's set by light hitting your eyes. When it gets dark, it tells your body to release a hormone called melatonin, which says it's night time.", 1.0, 0),
        ("The second is sleep pressure. Every hour you're awake, a chemical called adenosine slowly builds up in your brain.", 1.0, 0),
        ("The more of it there is, the sleepier you feel. Sleep is what clears it away.", 1.0, 0)]),
    dict(id="coffee", lead=0.55, gap=0.62, vo=[  # Why coffee works
        ("This is also how coffee works.", 1.0, 0),
        ("Caffeine fits into the same spots in your brain that adenosine normally plugs into, and blocks them.", 1.0, 0),
        ("The adenosine is still there. Your brain just can't feel it for a while.", 1.0, 0),
        ("That's why, when the caffeine wears off, the tiredness hits you all at once.", 1.0, 0)]),
    dict(id="cycles", lead=0.55, gap=0.62, vo=[  # What happens while you sleep
        ("Sleep isn't one long switch off. Every night, you go through cycles of about ninety minutes, four or five times.", 1.0, 0),
        ("In deep sleep, your brain waves slow down, your body repairs tissue, and growth hormone is released.", 1.0, 0),
        ("In REM sleep, your eyes dart around, your brain becomes almost as active as when you're awake, and most of your vivid dreams happen.", 1.0, 0),
        ("To stop you acting them out, your body switches off most of your muscles. You're basically paralysed every night, and you don't even notice.", 1.0, 0)]),
    dict(id="dreams", lead=0.55, gap=0.62, vo=[  # Why we dream
        ("Everybody dreams, every night, even people who swear they don't.", 1.0, 0),
        ("Most dreams are simply forgotten within minutes of waking up.", 1.0, 0),
        ("Nobody knows for sure why we dream. One idea is that dreams help us process emotions and practise for real situations.", 1.0, 0),
        ("Another is that they're a side effect of the brain sorting and storing memories. It might be a bit of both.", 1.0, 0)]),
    dict(id="paralysis", lead=0.55, gap=0.62, vo=[  # Stuck between worlds
        ("Sometimes, the switch that paralyses your muscles stays on for a moment after you wake up.", 1.0, 0),
        ("You're awake, you can see your room, but you can't move. This is called sleep paralysis.", 1.0, 0),
        ("Because your brain is still half dreaming, people often feel a presence in the room, or see shapes that aren't there.", 1.0, 0),
        ("It's terrifying, but harmless, and it usually passes within a minute. Around one in thirteen people experience it at least once.", 1.0, 0)]),
    dict(id="clean", lead=0.55, gap=0.62, vo=[  # Cleaning the brain
        ("While you sleep, your brain also takes out the trash.", 1.0, 0),
        ("In experiments with mice, scientists found that during sleep, fluid flows through the brain much faster, washing away waste that builds up during the day.", 1.0, 0),
        ("One of those waste products is a protein linked to Alzheimer's disease.", 1.0, 0),
        ("Your brain also uses sleep to sort through the day, strengthening important memories and letting go of the rest.", 1.0, 0)]),
    dict(id="yawn", lead=0.55, gap=0.62, vo=[  # Why we yawn
        ("Mitts is yawning already. And there's a good chance you just yawned too.", 1.0, 0),
        ("Yawning is contagious. Even reading or hearing about it can set it off.", 1.0, 0),
        ("Scientists still argue about why we yawn. One idea is that it helps cool the brain down.", 1.0, 0),
        ("Whatever the reason, it's one of the first signs your body wants to sleep.", 1.0, 0)]),
    dict(id="h16", lead=0.55, gap=0.62, vo=[  # Hour 16 to 24
        ("So, back to Mitts. For the first sixteen hours or so, everything is fine. That's a normal day.", 1.0, 0),
        ("But after about seventeen hours awake, his reaction time is about as slow as someone with a small amount of alcohol in their blood.", 1.0, 0),
        ("By twenty four hours, it's similar to being legally drunk in many countries.", 1.0, 0),
        ("He starts to feel irritable. His focus slips. He reads the same sentence three times.", 1.0, 0)]),
    dict(id="micro", lead=0.55, gap=0.62, vo=[  # Microsleeps
        ("Then his brain starts to cheat.", 1.0, 0),
        ("Parts of it begin to fall asleep for a few seconds at a time, even while his eyes are open. These are called microsleeps.", 1.0, 0),
        ("Mitts doesn't even notice them. He just suddenly realises he's missed the last few words.", 1.0, 0),
        ("Behind the wheel of a car, a few seconds is all it takes. Tired driving causes a huge number of crashes every year.", 1.0, 0)]),
    dict(id="h36", lead=0.55, gap=0.62, vo=[  # Hour 36 to 48
        ("By a day and a half, his body is clearly struggling.", 1.0, 0),
        ("His immune system gets weaker. In one study, people who slept less than six hours a night were about four times more likely to catch a cold when they were exposed to the virus.", 1.0, 0),
        ("His hunger hormones go haywire. The hormone that makes you hungry goes up, and the one that tells you you're full goes down.", 1.0, 0),
        ("That's why, when you're exhausted, you crave sugar and junk food. Mitts has eaten an entire box of donuts.", 1.0, 0)]),
    dict(id="h72", lead=0.55, gap=0.62, vo=[  # Hour 72
        ("After three days without sleep, things get strange.", 1.0, 0),
        ("Mitts's vision starts playing tricks on him. Edges shimmer. Shadows seem to move.", 1.0, 0),
        ("He starts seeing things that aren't there, and hearing sounds that nobody made.", 1.0, 0),
        ("He can become paranoid, confused, and lose track of time completely. His brain is desperately trying to sleep, with or without his permission.", 1.0, 0)]),
    dict(id="record", lead=0.55, gap=0.62, vo=[  # The record
        ("So how long can a human go?", 1.0, 0),
        ("In 1964, a seventeen year old student called Randy Gardner stayed awake for about two hundred and sixty four hours. That's eleven days.", 1.0, 0),
        ("By the end, he had trouble speaking, his memory was failing, and he was hallucinating.", 1.0, 0),
        ("After it was over, he slept for about fourteen hours, and seemed to recover.", 1.0, 0),
        ("Guinness World Records no longer accepts attempts to break this record, because it's just too dangerous.", 1.0, 0)]),
    dict(id="die", lead=0.55, gap=0.62, vo=[  # Can you die from it?
        ("In experiments in the 1980s, rats that were kept awake completely died within about two to three weeks.", 1.0, 0),
        ("In humans, there's an extremely rare inherited disease called fatal familial insomnia.", 1.0, 0),
        ("A faulty protein slowly damages the part of the brain that controls sleep, until the person can no longer sleep at all.", 1.0, 0),
        ("It is always fatal. Thankfully, it only affects a few families in the entire world.", 1.0, 0)]),
    dict(id="debt", lead=0.55, gap=0.62, vo=[  # Catching up
        ("For the rest of us, the more common problem isn't one sleepless night. It's sleeping a little too little, night after night.", 1.0, 0),
        ("Scientists call this sleep debt. And unlike money, you can't really pay it all back in one long weekend lie in.", 1.0, 0),
        ("Over years, too little sleep is linked to heart disease, diabetes, depression, and a higher risk of dementia.", 1.0, 0),
        ("Most adults need around seven to nine hours a night. Teenagers need even more.", 1.0, 0)]),
    dict(id="animals", lead=0.55, gap=0.62, vo=[  # Animals do it differently
        ("Other animals have found some clever ways to sleep.", 1.0, 0),
        ("Dolphins sleep with only half of their brain at a time, so they can keep swimming and come up to breathe.", 1.0, 0),
        ("Some birds, like frigatebirds, can sleep while flying, in short naps of just a few seconds.", 1.0, 0),
        ("Wild elephants sleep only about two hours a day, one of the shortest sleep times ever recorded in a mammal.", 1.0, 0),
        ("And brown bats sleep for around twenty hours a day. Honestly, relatable.", 1.0, 0)]),
    dict(id="nap", lead=0.55, gap=0.62, vo=[  # The power of a nap
        ("If you can't get enough sleep at night, a short nap can help.", 1.0, 0),
        ("In a famous NASA study, pilots who took a nap of about twenty six minutes were much more alert afterwards.", 1.0, 0),
        ("The trick is to keep it short, under about twenty minutes, so you wake up before falling into deep sleep.", 1.0, 0),
        ("Wake up in the middle of deep sleep, and you'll feel groggy for a while. Scientists call that sleep inertia.", 1.0, 0)]),
    dict(id="teens", lead=0.55, gap=0.62, vo=[  # Teenagers aren't lazy
        ("And if you're a teenager who can't fall asleep before midnight, it's not entirely your fault.", 1.0, 0),
        ("During puberty, the body clock shifts later, by up to two hours.", 1.0, 0),
        ("So teenagers naturally feel awake late at night, and struggle to get up early for school.", 1.0, 0),
        ("Some schools that moved their start times later saw students sleep more, and get better grades.", 1.0, 0)]),
    dict(id="tips", lead=0.55, gap=0.62, vo=[  # How to sleep better
        ("So, how do you actually get better sleep?", 1.0, 0),
        ("Get some daylight in the morning. It sets your body clock.", 1.0, 0),
        ("Avoid caffeine in the afternoon. Half of a coffee's caffeine can still be in your body six hours later.", 1.0, 0),
        ("Keep your bedroom dark and cool, and try to go to bed at roughly the same time every night.", 1.0, 0),
        ("And maybe put your phone down. Yes, this one.", 1.0, 0)]),
    dict(id="end", lead=0.55, gap=0.62, min=6.0, tail=1.6, vo=[  # Ending
        ("So after a few days without sleep, Mitts was slower, hungrier, sicker, and seeing things that weren't there.", 1.0, 0),
        ("He finally gave up, and slept for fourteen hours straight.", 1.0, 0),
        ("Biscuit was asleep the whole time. Biscuit wins.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=0, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
m.voice_clips = [(at, x * .6) for at, x in m.voice_clips]   # the user's voice sits a little lower in the mix
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
W_ = lambda sc, w, n=0: m.word(sc, w, n)

def pad(d, notes, g=1.0):
    n = secs(d); x = np.arange(n) / SR; y = np.zeros(n)
    for f in notes:
        for det in (-.7, .7): y += np.sin(2 * np.pi * (f + det) * x + det) * (.6 + .4 * np.sin(2 * np.pi * .1 * x + f))
    return lp(y, 1800) / len(notes) * g
def pluck(f, d=.7):
    n = secs(d); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * 2 * f * x) + .15 * np.sin(2 * np.pi * 3 * f * x)) * np.exp(-x * 7) * np.minimum(1, x * 300)
def bloop(f=520): n = secs(.22); x = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 900 * x) * x) * np.exp(-x * 18)
def tick(): n = secs(.05); x = np.arange(n) / SR; return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 120)
def ticks(t0, t1, step=.12, g=.1):
    t = t0
    while t < t1: m.add(tick(), t, g); t += step
CH = [[146.8, 185, 220, 277.2], [123.5, 146.8, 185, 220], [110, 138.6, 164.8, 220], [130.8, 164.8, 196, 246.9]]  # Dmaj7 Bm7 A C
t, k, BAR, BEAT = 0.0, 0, 2.4, .3
while t < m.total + 1:
    m.add(pad(BAR + .9, CH[k % 4]) * env(secs(BAR + .9), .4, .9), t, .2)
    for j in range(8): m.add(pluck(CH[k % 4][(j * 2 + k) % 4] * 2 * (2 if j % 4 == 3 else 1)), t + j * BEAT, .045)
    t += BAR; k += 1
A = lambda sc, i=0, f=0.0: m.at(sc, i, f)
def rumble_bed(d, f=90): n = secs(d); return lp(noise(n), f) * env(n, .5, .8)
def boil(d):
    n = secs(d); x = np.zeros(n); R = np.random.default_rng(3)
    for k in range(int(d * 14)): i = int(R.random() * (n - secs(.08))); x[i:i + secs(.08)] += np.sin(2 * np.pi * (300 + R.random() * 500) * np.arange(secs(.08)) / SR) * np.exp(-np.arange(secs(.08)) / SR * 60) * .5
    return x
def zap(f0=1800, d=.35): n = secs(d); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (f0 - 1400 * tt / d) * tt) * np.exp(-tt * 9)
def boom(): return thump(45, 1.6, 3.5) + np.pad(rumble(1.2, 5, 400), (0, secs(1.6) - secs(1.2))) * .8
# ---------- Kurzgesagt-style sound layer: soft pops on appearances, shimmers, risers into reveals, sub hits, ambience per world ----------
RG = np.random.default_rng(7)
def pop2(f=600):
    n = secs(.12); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * (f * 1.6 - f * .8 * tt / .12) * tt) * np.exp(-tt * 38)
    x[:secs(.004)] += RG.standard_normal(secs(.004)) * .3; return x
def shimmer(d=1.2):
    n = secs(d); x = np.zeros(n)
    for k in range(14):
        f = 1800 + RG.random() * 2600; i = int(RG.random() * (n - secs(.5))); tt = np.arange(secs(.5)) / SR; x[i:i + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * .5
    return x * env(n, .1, .4)
def riser(d=1.4):
    n = secs(d); tt = np.arange(n) / SR; u = tt / d; return (bp(noise(n), 300, 6000) * u ** 2 * .6 + np.sin(2 * np.pi * (200 + 900 * u ** 2) * tt) * u ** 3 * .4) * np.minimum(1, (d - tt) * 30)
def hit(): return thump(42, 1.4, 4) * 1.2 + np.pad(lp(noise(secs(.6)), 500) * np.exp(-np.linspace(0, 6, secs(.6))), (0, secs(1.4) - secs(.6))) * .5
def space_bed(d):
    n = secs(d); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 82.4 * tt + 1) * .3 + lp(noise(n), 160) * .8) * (.8 + .2 * np.sin(2 * np.pi * .07 * tt))
def plasma_bed(d):
    n = secs(d); x = lp(noise(n), 300) * .9
    for k in range(int(d * 22)): i = int(RG.random() * (n - secs(.03))); x[i:i + secs(.03)] += hp(noise(secs(.03)), 2500) * np.exp(-np.linspace(0, 8, secs(.03))) * (.3 + RG.random() * .5)
    return x
def waves_bed(d):
    n = secs(d); tt = np.arange(n) / SR; return lp(noise(n), 900) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * tt / 6.5)) ** 2)
def gulls(d):
    n = secs(d); x = np.zeros(n)
    for k in range(max(1, int(d / 5))):
        i = int(RG.random() * max(1, n - secs(.6))); tt = np.arange(secs(.5)) / SR; f = 1500 + 500 * np.sin(2 * np.pi * 3 * tt); x[i:i + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * .4
    return x
def birds(d):
    n = secs(d); x = np.zeros(n)
    for k in range(int(d * 1.5)):
        i = int(RG.random() * max(1, n - secs(.2))); tt = np.arange(secs(.12)) / SR; f = 3000 + 1500 * np.sin(2 * np.pi * 25 * tt); x[i:i + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 20) * .35
    return x
def room_tone(d): n = secs(d); return lp(noise(n), 400) * .5
def tick_tock(t0, t1, g=.06):
    t = t0; k = 0
    while t < t1: m.add(click() * (1 if k % 2 else .6), t, g); t += .5; k += 1
def snore(d=2.2): n = secs(d); tt = np.arange(n) / SR; return lp(noise(n), 300) * np.maximum(0, np.sin(2 * np.pi * tt / d)) ** 3 * 1.2
ROOM = ["intro", "paralysis", "yawn", "h16", "micro", "h36", "h72", "end"]; BRAIN = ["forces", "coffee", "clean", "cycles"]
for sc in [s["id"] for s in SCENES]:
    a0, a1 = S(sc), E(sc)
    if sc in ROOM: m.bed(room_tone(a1 - a0 + 1), a0, a1, .08, .6); tick_tock(a0, a1)
    elif sc in BRAIN: m.bed(plasma_bed(a1 - a0 + 1) * .5, a0, a1, .06, .8)
    elif sc in ["animals"]: m.bed(waves_bed(a1 - a0 + 1), a0, a1, .12, .8)
    else: m.bed(space_bed(a1 - a0 + 1), a0, a1, .07, .8)
    if sc != "hook": m.add(whoosh(.45), a0 - .35, .2); m.add(shimmer(1.0), a0 - .15, .05)
    for i in range(len(m.sc[sc]["lines"])): m.add(pop2(500 + 90 * ((i * 3 + len(sc)) % 7)), A(sc, i) + .3, .07)
for sc in ["intro", "h16", "end"]:
    t = S(sc) + .5
    while t < E(sc) - 1: m.add(snore(), t, .08); t += 2.6
for sc, i in [("micro", 0), ("h72", 0), ("record", 1), ("die", 2)]: m.add(riser(1.4), A(sc, i) - 1.0, .12); m.add(hit(), A(sc, i) + .35, .28)
m.finish()
