import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa
T, O = "bm_lewis", "bf_isabella"
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, a pale hand smashed through the bus window, and grabbed Theo.", 1.05, 0),
        ("Trapped inside a bus. Surrounded.", .95, -1)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="fight", vo=[
        ("Mitts grabs Theo's other arm, and pulls.", 1.15, 0),
        ("Biscuit bites the pale hand. Hard.", 1.15, 0),
        ("It lets go.", 1.0, 0),
        ("Mitts kicks open the emergency hatch, and they climb out.", 1.1, 0),
        ("And they run. Across the bus, onto a wall, over a fence.", 1.15, 0),
        ("Behind them, the Pale pour out of the alley.", 1.0, -1)]),
    dict(id="street", vo=[
        ("Then Mitts stops. He knows this street.", 1.0, 1),
        ("Before the bomb, he walked down it every single day.", 1.0, 0),
        ("The bakery. The blue mailbox. The cracked fountain.", 1.0, 0),
        ("And at the end of the street, a little brick house with boarded windows.", 1.0, 0),
        ("Mrs. Okafor's.", .95, 1),
        ("Still standing.", .95, 0)]),
    dict(id="map", min=8.5, vo=[
        ("Two hundred metres. One street left.", 1.0, 0),
        ("So close.", 1.0, 1)]),
    dict(id="door", tip="Agree on a secret knock with people you trust. It tells them it's really you.", vo=[
        ("They sprint to the door. Mitts knocks. Three times, then twice. The old knock.", 1.1, 0),
        ("Nothing.", .9, -1),
        ("Mitts's heart sinks. Is she even still alive?", 1.0, -1),
        ("He knocks again.", 1.0, 0),
        ("Then the little slot in the door slides open.", .95, 0),
        ("Mitts? Little Mitts from next door?", 1.0, 0, O),
        ("Get inside. Now.", 1.05, 0, O),
        ("Mitts almost cries. She's alive.", 1.0, 1),
        ("Biscuit wags so hard, his whole body wiggles.", 1.0, 1)]),
    dict(id="theo", vo=[
        ("But when Theo steps forward, the door stops.", 1.0, -1),
        ("Not him. I don't know him.", 1.0, 0, O),
        ("Mitts looks at Theo. At his bleeding hand. At the street behind him.", 1.0, 0),
        ("The Pale are coming. Hundreds of them.", 1.0, -1),
        ("Thirty seconds. Maybe less.", 1.0, 0),
        ("Mitts steps back, right next to Theo. Then we both stay outside, he says.", 1.0, 0),
        ("Mrs. Okafor stares at him for a long, long time.", .95, -1),
        ("Fine. Both of you. Hurry.", 1.05, 0, O)]),
    dict(id="cliff", vo=[
        ("They tumble inside. The door slams. Three locks. A bar.", 1.15, 0),
        ("And then, the pounding starts.", .95, -1),
        ("Dozens of fists. On the door. On the windows. On the walls.", 1.05, 0),
        ("The wood starts to crack.", 1.0, -1),
        ("Mrs. Okafor grabs a lantern from the hook. Not up here, she says.", 1.0, 0),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=7.0, vo=[
        ("What happens next? Watch the full story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=6, voted=None, vote=None)
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
m.bed(wind_bed(60), 0, m.total, .09)
m.add(braam(2.5), m.at("recap", 0, .6), .3); title_hit(m, S("title") + .35)
moans(m, 0, S("street"), 8, .1)
m.add(growl(1.5), m.at("fight", 1, .2), .45)
m.add(thump(60, .6, 6), m.at("fight", 3, .4), .6)
footsteps(m, m.at("fight", 4), S("street") + .5, .18, .3)
m.add(sting(1.6, 2), m.at("street", 3, .2), .1)
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
knock = lambda: thump(140, .25, 18) + hp(noise(secs(.25)), 800) * np.exp(-np.linspace(0, 20, secs(.25))) * .4
for k, dt in enumerate([0, .35, .7, 1.25, 1.6]): m.add(knock(), m.at("door", 0, .55) + dt, .6)
for k, dt in enumerate([0, .35, .7]): m.add(knock(), m.at("door", 2, .2) + dt, .6)
m.add(scrape(.5), m.at("door", 3, .5), .3)
moans(m, m.at("theo", 2), E("cliff"), 12, .1)
for k in range(4): m.add(click(), m.at("cliff", 0, .5) + k * .3, .5)
m.add(thump(55, 1, 5), m.at("cliff", 0, .3), .6)
for k in range(24): m.add(knock(), m.at("cliff", 1, .6) + k * .32 + (k % 3) * .05, .45)
m.add(scrape(1.4), m.at("cliff", 3, .3), .4); m.add(braam(3), m.at("cliff", 3, .4), .4)
end_hit(m, S("end") + .1)
m.finish()
