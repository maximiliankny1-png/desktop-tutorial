"""Mitts Explains Ep 5: "How does the Sun make its energy?" (~10 min, V2 + detail pass). Fable narrator, expressive read, light music bed."""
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
    dict(id="hook", lead=0.35, gap=0.2, min=3.4, vo=[
        ("How does the Sun actually make all of its energy?", 1.0, 0)]),
    dict(id="intro", lead=0.55, gap=0.62, vo=[
        ("Every morning it rises, it shines, and it keeps every living thing on Earth alive.", 1.0, 0),
        ("But what is actually going on in there?", 1.0, 0)]),
    dict(id="big", lead=0.55, gap=0.62, vo=[
        ("Every single second, the Sun releases more energy than humanity has used in its entire history.", 1.0, 0),
        ("It's so big that you could fit about one point three million Earths inside it.", 1.0, 0),
        ("And it holds more than ninety nine percent of all the mass in the solar system.", 1.0, 0),
        ("It's about a hundred and nine times wider than our planet.", 1.0, 0)]),
    dict(id="notfire", lead=0.55, gap=0.62, vo=[
        ("So what is it? Not fire. A Sun made of burning coal would have burned out within a few thousand years.", 1.0, 0),
        ("But the real Sun has been shining for four and a half billion years.", 1.0, 0),
        ("It's a giant ball of hydrogen and helium, so hot that its atoms are torn apart into a glowing soup called plasma.", 1.0, 0),
        ("Plasma is the fourth state of matter, after solid, liquid and gas, and most of the visible universe is made of it.", 1.0, 0)]),
    dict(id="history", lead=0.55, gap=0.62, vo=[
        ("For a long time, nobody knew how the Sun could shine for so long.", 1.0, 0),
        ("In the eighteen hundreds, scientists guessed it was slowly shrinking, which would only give it tens of millions of years.", 1.0, 0),
        ("But rocks and fossils showed that the Earth is far older than that.", 1.0, 0),
        ("Then in nineteen twenty, the astronomer Arthur Eddington suggested the Sun might be fusing hydrogen into helium.", 1.0, 0),
        ("And in the late nineteen thirties, Hans Bethe worked out exactly how it happens, and later won a Nobel Prize for it.", 1.0, 0)]),
    dict(id="gravity", lead=0.55, gap=0.62, vo=[
        ("And all of it is held together by gravity.", 1.0, 0),
        ("All that mass pulls inward, squeezing the centre of the Sun harder than anything on Earth.", 1.0, 0),
        ("In the core, the pressure is around two hundred and fifty billion times the air pressure at sea level.", 1.0, 0),
        ("The plasma there is about thirteen times denser than lead, and around fifteen million degrees hot.", 1.0, 0),
        ("Gravity squeezes in, the heat pushes out, and for billions of years the two have stayed in balance.", 1.0, 0),
        ("If gravity won, the Sun would collapse. If the heat won, it would blow itself apart.", 1.0, 0),
        ("Instead it corrects itself. If the core gets too hot, it expands, cools down, and slows its fusion again.", 1.0, 0)]),
    dict(id="repel", lead=0.55, gap=0.62, vo=[
        ("Down in the core, hydrogen nuclei, single protons, race around at incredible speeds.", 1.0, 0),
        ("To release energy, they need to fuse together. But there's a problem.", 1.0, 0),
        ("Every proton carries a positive charge, and like charges push each other away.", 1.0, 0),
        ("It's like pushing two strong magnets together. The closer they get, the harder they push back.", 1.0, 0),
        ("Even at fifteen million degrees, almost none of them are fast enough to break through that wall.", 1.0, 0)]),
    dict(id="tunnel", lead=0.55, gap=0.62, vo=[
        ("This is where quantum physics saves the day.", 1.0, 0),
        ("Tiny particles don't behave like little balls. They act a bit like waves, with a fuzzy position.", 1.0, 0),
        ("So every now and then, a proton simply appears on the other side of the wall. This is called quantum tunnelling.", 1.0, 0),
        ("Once two protons are that close, the strong nuclear force grabs them and holds them together.", 1.0, 0),
        ("Without tunnelling, the Sun would not shine at all, and neither would any other star.", 1.0, 0)]),
    dict(id="step1", lead=0.55, gap=0.62, vo=[
        ("But even then, the first step almost never works.", 1.0, 0),
        ("For the two protons to stick, one of them has to turn into a neutron, spitting out a positron and a neutrino.", 1.0, 0),
        ("This is so unlikely that an average proton in the core waits billions of years for it to happen.", 1.0, 0),
        ("It only works because the core holds an unimaginable number of protons.", 1.0, 0),
        ("In fact, a cubic metre of the Sun's core makes about as much heat as a compost heap.", 1.0, 0),
        ("The Sun is only this bright because its core is so incredibly enormous.", 1.0, 0)]),
    dict(id="chain", lead=0.55, gap=0.62, vo=[
        ("The result is deuterium, a heavier kind of hydrogen.", 1.0, 0),
        ("Within seconds, it catches another proton and becomes helium three, releasing a burst of gamma rays.", 1.0, 0),
        ("Later, two helium three nuclei collide, become helium four, and throw two protons back into the soup.", 1.0, 0),
        ("Four protons in, one helium nucleus out. This is called the proton proton chain.", 1.0, 0),
        ("There are other routes too, but in our Sun, this chain makes about ninety nine percent of the energy.", 1.0, 0)]),
    dict(id="emc2", lead=0.55, gap=0.62, vo=[
        ("Now here comes the magic trick.", 1.0, 0),
        ("If you weigh the helium nucleus, it's about zero point seven percent lighter than the four protons that made it.", 1.0, 0),
        ("That missing mass has turned into energy, just as Einstein's favourite equation, E equals m c squared, says it should.", 1.0, 0),
        ("Because the speed of light is a huge number, a tiny bit of mass becomes an enormous amount of energy.", 1.0, 0),
        ("Every second, the Sun turns about six hundred million tonnes of hydrogen into helium.", 1.0, 0),
        ("And around four million tonnes of mass simply vanish, as pure energy.", 1.0, 0),
        ("That's about the weight of tens of thousands of blue whales, disappearing every single second.", 1.0, 0)]),
    dict(id="neutrino", lead=0.55, gap=0.62, vo=[
        ("Some of that energy leaves right away.", 1.0, 0),
        ("The neutrinos from fusion barely interact with anything. They fly straight out of the Sun and reach Earth eight minutes later.", 1.0, 0),
        ("Right now, around sixty billion of them are passing through every square centimetre of your body, every second.", 1.0, 0),
        ("They pass through the entire Earth as if it wasn't there, so scientists catch them in giant tanks of water, deep underground.", 1.0, 0),
        ("Out of all those trillions, only a handful each day leave a tiny flash of light.", 1.0, 0)]),
    dict(id="walk", lead=0.55, gap=0.62, vo=[
        ("The rest of the energy, carried by the gamma rays, is not so lucky.", 1.0, 0),
        ("Around the core lies the radiative zone, where the plasma is so dense that light can barely move before it hits something.", 1.0, 0),
        ("A photon gets absorbed, then spat out again in a random direction, over and over, like a pinball.", 1.0, 0),
        ("If it could fly straight, it would cross this whole zone in about a second.", 1.0, 0),
        ("With every bounce the energy spreads out, and harsh gamma rays slowly turn into gentler light.", 1.0, 0),
        ("To cross this zone, the energy needs somewhere between ten thousand and a hundred and seventy thousand years.", 1.0, 0)]),
    dict(id="convect", lead=0.55, gap=0.62, vo=[
        ("Then it reaches the convection zone, the outer thirty percent of the Sun.", 1.0, 0),
        ("Here the plasma is cooler and more opaque, so the light gets stuck. Instead, the Sun starts to boil.", 1.0, 0),
        ("Hot plasma rises like bubbles in a pot, dumps its heat at the top, cools down, and sinks again.", 1.0, 0),
        ("From above, these bubbles look like grains of rice. Each one is about the size of a country, and lasts only around ten minutes.", 1.0, 0),
        ("Millions of them cover the whole surface, constantly bubbling, like a giant pot of boiling rice.", 1.0, 0)]),
    dict(id="surface", lead=0.55, gap=0.62, vo=[
        ("Finally, the energy reaches the photosphere, the part of the Sun that we can see.", 1.0, 0),
        ("It's about five and a half thousand degrees. Chilly, compared to the core.", 1.0, 0),
        ("Here the plasma is thin enough for light to escape freely into space.", 1.0, 0),
        ("After thousands of years trapped inside, the light crosses the hundred and fifty million kilometres to Earth in just over eight minutes.", 1.0, 0),
        ("So when you look at the Sun, you always see it as it was eight minutes ago.", 1.0, 0)]),
    dict(id="spectrum", lead=0.55, gap=0.62, vo=[
        ("And it's not only visible light. The Sun also gives off infrared, which we feel as heat, and ultraviolet, which gives you sunburn.", 1.0, 0),
        ("Most of its energy comes out as visible light, and if you mix all of those colours together, you get white.", 1.0, 0),
        ("So the Sun is actually white. It only looks yellow because our atmosphere scatters away some of the blue.", 1.0, 0),
        ("And our eyes evolved to see best right where sunlight is strongest.", 1.0, 0)]),
    dict(id="magnetic", lead=0.55, gap=0.62, vo=[
        ("The surface is also wild. The boiling plasma drags magnetic fields around and twists them into knots.", 1.0, 0),
        ("Where the fields are strongest, they block the heat from below, creating darker, cooler patches called sunspots.", 1.0, 0),
        ("Some sunspots are bigger than the entire Earth, and they come and go in a cycle of about eleven years.", 1.0, 0),
        ("When the twisted fields snap, they unleash solar flares, as powerful as billions of nuclear bombs.", 1.0, 0),
        ("Above it all floats the corona, at over a million degrees, far hotter than the surface. Scientists are still working out exactly why.", 1.0, 0),
        ("And the Sun constantly blows a wind of charged particles into space, over a million tonnes every second.", 1.0, 0),
        ("Luckily, Earth's magnetic field shields us from most of it, and funnels some of it to the poles, where it lights up the sky as auroras.", 1.0, 0)]),
    dict(id="earth", lead=0.55, gap=0.62, vo=[
        ("Only a tiny fraction of all that energy, less than one billionth, actually reaches the Earth.", 1.0, 0),
        ("But in just an hour and a half, more sunlight hits the Earth than all of humanity uses in a whole year.", 1.0, 0),
        ("But that's enough to power our weather, the winds, the rain and the ocean currents.", 1.0, 0),
        ("Plants catch it and turn it into food. So every bite you eat is, in a way, stored sunlight.", 1.0, 0),
        ("Even the coal and oil we burn are ancient sunlight, trapped by plants millions of years ago.", 1.0, 0)]),
    dict(id="fusion", lead=0.55, gap=0.62, vo=[
        ("Scientists are trying to copy this on Earth, in fusion reactors.", 1.0, 0),
        ("But we can't squeeze plasma with the gravity of a star. So our reactors have to make it even hotter, more than a hundred million degrees.", 1.0, 0),
        ("That's several times hotter than the core of the Sun.", 1.0, 0),
        ("In twenty twenty two, a lab in California finally got more energy out of a fusion reaction than its lasers put in.", 1.0, 0),
        ("A working fusion power plant, though, is still years away.", 1.0, 0)]),
    dict(id="future", lead=0.55, gap=0.62, vo=[
        ("The Sun is about four and a half billion years old, roughly halfway through its life.", 1.0, 0),
        ("And as it ages, it slowly gets brighter, about ten percent every billion years.", 1.0, 0),
        ("In about a billion years, that extra heat could start to boil away Earth's oceans.", 1.0, 0),
        ("In around five billion years, it will run out of hydrogen in its core and swell into a red giant, swallowing Mercury and Venus, and maybe Earth.", 1.0, 0),
        ("In the end, it will shrink into a white dwarf, a dense, glowing ember about the size of Earth, slowly cooling for trillions of years.", 1.0, 0)]),
    dict(id="stars", lead=0.55, gap=0.62, vo=[
        ("And our Sun is just one of the hundreds of billions of stars in the Milky Way, all doing the exact same thing.", 1.0, 0),
        ("Every one of them is a fusion reactor, held together by its own gravity.", 1.0, 0),
        ("Big stars burn hotter and faster, and use up their fuel in just a few million years.", 1.0, 0),
        ("Small red dwarfs sip their hydrogen so slowly that they can shine for trillions of years.", 1.0, 0)]),
    dict(id="end", lead=0.55, gap=0.62, min=6.0, tail=1.6, vo=[
        ("So the next time you feel sunshine on your face, remember, that energy was born in the core thousands of years ago.", 1.0, 0),
        ("It bounced around inside the Sun for ages, then raced through space for eight minutes, just to land on you.", 1.0, 0),
        ("And you put sunscreen on it.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=0, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
# the user's voice sits a little lower in the mix (user: "make my voice quieter for the video")
m.voice_clips = [(at, x * .6) for at, x in m.voice_clips]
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
# transitions
for sc in [s["id"] for s in SCENES][1:]: m.add(whoosh(.45), S(sc) - .35, .2)
m.add(bloop(700), A("big", 0, .3), .18); m.add(bloop(620), A("big", 1, .3), .18); m.add(bloop(760), A("big", 2, .2), .18); m.add(bloop(840), A("big", 3, .2), .18)
m.add(rumble_bed(4), A("notfire", 0, .3), .25); m.add(bloop(520), A("notfire", 1), .2)
for j in range(4): m.add(bloop(500 + 120 * j), A("notfire", 3) + .3 + j * .55, .16)
for j in range(5): m.add(bloop(560 + 60 * j), A("history", j) + .2, .14)
m.add(rumble_bed(6, 70), A("gravity", 1), .3); ticks(A("gravity", 2) + .3, A("gravity", 2) + 2.3); ticks(A("gravity", 3) + .5, A("gravity", 3) + 1.7)
m.add(boom() * .5, A("gravity", 5, .25), .3)
for j in range(6): m.add(zap(1500 + 100 * j), A("repel", 1) + .4 + j * .9, .1)
m.add(click(), A("repel", 3) + 1.2, .5); m.add(bloop(400), A("repel", 3) + 1.3, .18)
for j in range(3): m.add(zap(900, .5), A("tunnel", 2) + .6 + j * .25, .08)
m.add(bloop(900), A("tunnel", 3) + .8, .22); m.add(boom() * .3, A("tunnel", 3) + .85, .2)
for j in range(6): m.add(bloop(600 + 80 * j), A("tunnel", 4) + .3 + j * .15, .1)
m.add(zap(2200, .6), A("step1", 1) + 1.6, .14); ticks(A("step1", 2) + .3, A("step1", 2) + 2.7, .2, .08)
m.add(bloop(700), A("chain", 1) + 1, .2); m.add(zap(2600, .8), A("chain", 1) + 1.05, .16); m.add(boom() * .35, A("chain", 2) + 1.3, .22)
for j in range(4): m.add(bloop(500 + 100 * j), A("chain", 3) + j * .15, .14)
m.add(click(), A("emc2", 1) + 1.2, .4); m.add(bloop(900), A("emc2", 2) + .2, .24); ticks(A("emc2", 3) + .2, A("emc2", 3) + 1.8)
m.add(rumble_bed(5, 120), A("emc2", 4), .25)
for j in range(5): m.add(zap(3000, .25), A("neutrino", 0) + .5 + j * .6, .06)
m.add(bloop(880), A("neutrino", 2) + 2.4, .2); m.add(zap(1200, .9), A("neutrino", 4) + 1, .2)
for j in range(14): m.add(click(), A("walk", 1) + .3 + j * .45, .12)
ticks(A("walk", 5) + .4, A("walk", 5) + 2.8)
m.bed(boil(14), A("convect", 0), A("convect", 3) + 1, .22)
ticks(A("surface", 1), A("surface", 1) + 1.2); m.add(whoosh(1.2), A("surface", 3) + .4, .15)
m.add(bloop(500), A("spectrum", 0, .5), .16); m.add(bloop(800), A("spectrum", 1) + .3, .16)
m.add(boom(), A("magnetic", 3) + .9, .35); m.add(whoosh(1.5), A("magnetic", 5), .15)
for j in range(3): m.add(bloop(500 + 140 * j), A("earth", 2) + .5 + j * .9, .14)
m.add(rumble_bed(4, 200), A("fusion", 0) + .8, .2); ticks(A("fusion", 1) + .6, A("fusion", 1) + 2.6); m.add(boom() * .6, A("fusion", 3) + 1.2, .3)
m.add(rumble_bed(4, 60), A("future", 3) + .6, .35)
for j in range(4): m.add(bloop(700 + 100 * j), A("stars", 0) + .5 + j * .3, .1)
m.add(click(), A("end", 2) + .6, .4); m.add(bloop(520), A("end", 2) + .7, .2)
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
WORLD = {"intro": "beach", "end": "beach", "repel": "plasma", "tunnel": "plasma", "step1": "plasma", "chain": "plasma", "walk": "plasma", "convect": "plasma"}
for sc in [s["id"] for s in SCENES]:
    a0, a1 = S(sc), E(sc); kind = WORLD.get(sc, "space")
    if kind == "space": m.bed(space_bed(a1 - a0 + 1), a0, a1, .09, .8)
    if kind == "plasma": m.bed(plasma_bed(a1 - a0 + 1), a0, a1, .1, .8)
    if kind == "beach": m.bed(waves_bed(a1 - a0 + 1), a0, a1, .14, .8); m.add(gulls(a1 - a0), a0, .05)
    if sc != "hook": m.add(shimmer(1.0), a0 - .15, .05)
    for i in range(len(m.sc[sc]["lines"])): m.add(pop2(500 + 90 * ((i * 3 + len(sc)) % 7)), A(sc, i) + .3, .07)   # an element pops in on most lines
m.bed(waves_bed(4), A("neutrino", 2), A("neutrino", 3), .12, .5); m.add(birds(A("earth", 4) - A("earth", 3)), A("earth", 3), .06)
for sc, i, fr in [("emc2", 2, .1), ("magnetic", 3, .5), ("future", 3, .3), ("fusion", 3, .4), ("tunnel", 3, .3), ("notfire", 2, .1)]:
    tr = A(sc, i, fr); m.add(riser(1.4), tr - 1.0, .12); m.add(hit(), tr + .35, .3)
m.add(hit(), A("big", 0) + .5, .25); m.add(shimmer(2.0), A("stars", 0) + .3, .1); m.add(shimmer(1.6), A("tunnel", 4) + .2, .1)
m.finish()
