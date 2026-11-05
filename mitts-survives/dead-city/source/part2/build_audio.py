import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa

T = "bm_lewis"  # Theo
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, Theo set off a car alarm, and every Pale on the street came running.", 1.08, 0),
        ("You voted: run.", 1.0, 0)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="run", vo=[
        ("So they run.", 1.15, 0),
        ("Mitts grabs Theo's sleeve. Biscuit takes the lead.", 1.15, 0),
        ("Theo can't keep up. Six weeks in a cave, and his legs are shaking.", 1.1, 0),
        ("Mitts doesn't let go.", 1.0, 0),
        ("Behind them, dozens of feet slap the asphalt.", 1.1, 0),
        ("The Pale aren't shuffling now. They're sprinting.", 1.15, 0)]),
    dict(id="alley", vo=[
        ("Biscuit cuts left, into a narrow alley.", 1.1, 0),
        ("Theo slips on broken glass, and goes down hard.", 1.15, 0),
        ("Mitts hauls him up. His hand is bleeding.", 1.1, 0),
        ("And at the end of the alley, a brick wall. A dead end.", .95, -1)]),
    dict(id="door", vo=[
        ("No. Not a dead end. A door.", 1.1, 0),
        ("A faded green cross. An old pharmacy.", 1.0, 0),
        ("They tumble inside, and Mitts slams the door shut.", 1.15, 0)]),
    dict(id="pass", vo=[
        ("Silence.", .9, 0),
        ("Through the dirty glass, shadows race past.", 1.0, -1),
        ("One... ten... fifty.", .9, -1),
        ("One of them stops. Right outside the window.", .95, -1),
        ("It presses its face against the glass. Sniffing. Listening.", .95, -1),
        ("Mitts doesn't breathe. Biscuit doesn't move.", 1.0, 0),
        ("Then it peels away, and the street goes quiet.", .95, 0)]),
    dict(id="inside", vo=[
        ("They made it. For now.", 1.0, 1),
        ("Theo sinks to the floor, clutching his hand.", 1.0, 0),
        ("It's nothing. Just a scratch.", .95, 0, T),
        ("It's not nothing. The cut is deep, and it's filthy.", 1.05, 0)]),
    dict(id="kit", tip="Clean a cut before you cover it: rinse it with clean water, then bandage it tight.", vo=[
        ("Mitts searches the shelves. Most are empty, looted years ago.", 1.05, 0),
        ("But behind a fallen rack, a first aid kit. Still sealed.", 1.05, 1),
        ("He rinses the cut with his last bottle of water, and wraps it tight.", 1.05, 0),
        ("Thanks, Mitts. I owe you. Again.", .95, 0, T)]),
    dict(id="map", min=8.5, vo=[
        ("Halfway there. One and a half kilometres left to Mrs. Okafor's.", 1.05, 0),
        ("And the sun is almost gone.", .95, -1),
        ("Ten minutes until dark. Maybe less.", 1.0, 0)]),
    dict(id="counter", vo=[
        ("Then Biscuit stops wagging.", .95, -1),
        ("He stares at the counter, and growls. Low and slow.", .95, -1),
        ("Something behind the counter is breathing.", .92, -1),
        ("Tap. Tap. Tap. Fingernails on wood.", .9, 0),
        ("A pale hand grabs the edge of the counter, and pulls itself up.", 1.05, 0),
        ("A white coat. A name badge. It used to be the pharmacist.", .95, -1),
        ("And slowly, its head turns toward them.", .92, -1),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=6.5, vo=[
        ("What happens next? Watch the full story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]

m = Mix(HERE, SCENES, part=2, voted="RUN", vote=None)
S = lambda k: m.sc[k]["start"]
E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]

# --- beds ---
m.bed(wind_bed(60), 0, S("door") + 2, .09)
m.bed(car_alarm(10), 0, m.at("recap", 0, .9), .1)
tick_pulse(m, S("run"), S("door") + 3, bpm=150, g=.15)
tick_pulse(m, S("pass"), E("pass"), bpm=70, g=.12)
tick_pulse(m, S("counter"), S("end"), bpm=90, g=.13)
m.bed(lp(noise(secs(60)), 300) * .3, S("inside"), S("counter"), .05)   # quiet room tone

# --- recap / title ---
m.add(braam(2.5), m.at("recap", 1), .35)
m.add(pop(), m.at("recap", 1, .5), .2)
title_hit(m, S("title") + .35)

# --- the run ---
footsteps(m, S("run"), S("door") + 1.5, .2, .35)
for k in range(4): m.add(moan(1.4, 120 + k * 15), S("run") + 1 + k * 2.2, .12)
footsteps(m, m.at("run", 4), E("run"), .09, .2)
m.add(braam(2), m.at("run", 5), .25)

# --- alley ---
m.add(whoosh(.6), S("alley") - .2, .3)
glass = lambda: hp(noise(secs(.5)), 2500) * np.exp(-np.linspace(0, 9, secs(.5)))
m.add(glass(), m.at("alley", 1, .45), .6); m.add(body_drop(), m.at("alley", 1, .75), .5)
m.add(sting(1.8, 2), m.at("alley", 3, .6), .14)

# --- door ---
m.add(pop(), m.at("door", 0, .7), .15)
m.add(thump(55, 1.2, 5), m.at("door", 2, .85), .8); m.add(rumble(1, 6, 400), m.at("door", 2, .85), .5)

# --- pass ---
for k in range(9): m.add(whoosh(.35), m.at("pass", 1, .3) + k * .45, .12)
footsteps(m, m.at("pass", 1), m.at("pass", 3), .1, .12); footsteps(m, m.at("pass", 6, .2), m.at("pass", 6, .9), .4, .1)
heartbeat(m, m.at("pass", 3), m.at("pass", 6, .5), .35, .8)
m.add(sniff(), m.at("pass", 4, .5), .4); m.add(moan(1.6, 105), m.at("pass", 4, .1), .14)

# --- inside / kit ---
m.add(cloth(1), m.at("inside", 1, .3), .3)
m.add(scrape(1.2), m.at("kit", 0, .3), .2)
m.add(pop(), m.at("kit", 1, .7), .2)
pour = lambda d: bp(noise(secs(d)), 400, 2500) * env(secs(d), .1, .3) * (1 + .3 * np.sin(np.arange(secs(d)) / SR * 2 * np.pi * 9))
m.add(pour(1.6), m.at("kit", 2, .35), .35); m.add(cloth(1.2), m.at("kit", 2, .8), .3)

# --- map ---
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))

# --- counter (cliffhanger) ---
m.add(growl(2.5), m.at("counter", 1, .3), .45)
breath = lambda d: lp(noise(secs(d)), 700) * (np.clip(np.sin(np.arange(secs(d)) / SR * 2 * np.pi * .55), 0, None) ** 2)
m.bed(breath(16), m.at("counter", 2), m.at("counter", 7), .3)
m.add(sting(2.2, 1.5), m.at("counter", 6, .5), .15)
for k in range(3): m.add(click(), m.word("counter", "Tap", k), .5)
m.add(scrape(1.0), m.at("counter", 4, .5), .35); m.add(braam(3), m.at("counter", 4, .8), .4)
end_hit(m, S("end") + .1)
m.finish()
