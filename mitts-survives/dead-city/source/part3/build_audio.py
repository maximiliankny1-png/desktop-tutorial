import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa
T = "bm_lewis"
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, something stood up behind the pharmacy counter.", 1.05, 0),
        ("A Pale. In a white coat. Staring right at them.", .95, -1)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="sneak", vo=[
        ("It can't see much. But it can hear everything.", .95, -1),
        ("So Mitts doesn't move. Not a finger.", 1.0, 0),
        ("The pharmacist tilts its head. Listening.", .95, -1),
        ("Then Mitts picks up an empty pill bottle, and throws it across the room.", 1.05, 0),
        ("Clatter.", 1.0, 0),
        ("The Pale lunges toward the sound.", 1.15, 0),
        ("And they slip out the back door.", 1.1, 0)]),
    dict(id="night", vo=[
        ("Outside, the last light is fading.", .95, -1),
        ("Three. Two. One.", .9, 0),
        ("Night.", .9, -1),
        ("And all across the city, the Pale start to howl.", .95, -1),
        ("They're faster now. We have to keep moving.", 1.05, 0, T),
        ("So they run. Through backyards. Over a fence. Down to the water.", 1.1, 0)]),
    dict(id="river", vo=[
        ("Between them and Mrs. Okafor's, there's only one thing left. The Grey River.", 1.0, 0),
        ("And only one way across. The old iron bridge.", 1.0, 0),
        ("Or what's left of it.", .95, -1),
        ("Rusted iron. Missing pieces. And a very long drop.", .95, -1)]),
    dict(id="map", min=8.5, vo=[
        ("One kilometre to go. But first, the bridge.", 1.0, 0)]),
    dict(id="bridge", vo=[
        ("The middle of the bridge collapsed years ago.", 1.0, 0),
        ("All that's left is one rusty girder, stretched across the gap.", 1.0, 0),
        ("Thirty metres long. Barely wider than a shoe.", 1.0, -1),
        ("Far below, black water rushes over broken concrete.", .95, -1),
        ("If you fall, the river takes you. No second chances.", .95, -1)]),
    dict(id="cross", tip="Crossing something narrow? Look where you're going, not down. Arms out for balance.", vo=[
        ("Mitts goes first, with Biscuit zipped inside his hoodie.", 1.05, 0),
        ("Arms out. Eyes on the far side. Never look down.", .95, 0),
        ("Step. Wobble. Step.", .9, 0),
        ("He makes it. Then he turns around.", 1.0, 1),
        ("Inside his hoodie, Biscuit hasn't made a sound. Good boy.", 1.0, 1)]),
    dict(id="theo", vo=[
        ("Theo is frozen at the edge, shaking.", 1.0, 0),
        ("I can't. Mitts, I can't do it.", 1.0, 0, T),
        ("Behind him, the howling is getting closer.", .95, -1),
        ("Theo steps onto the girder. One step. Two. Halfway.", 1.0, 0),
        ("Look at me, Mitts says. Not at the water.", 1.0, 0)]),
    dict(id="cliff", vo=[
        ("Then the girder groans.", .92, -1),
        ("A bolt snaps.", 1.1, 0),
        ("And the whole thing drops, with Theo still on it.", 1.1, 0),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=7.0, vo=[
        ("What happens next? Watch the full story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=3, voted=None, vote=None)
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
m.bed(lp(noise(secs(40)), 300) * .3, 0, E("sneak"), .05)
m.add(braam(2.5), m.at("recap", 1), .3); title_hit(m, S("title") + .35)
heartbeat(m, S("sneak"), m.at("sneak", 3), .3, .9)
m.add(sniff(), m.at("sneak", 2, .4), .35)
m.add(whoosh(.5), m.at("sneak", 3, .8), .25)
for k in range(5): m.add(click(), m.at("sneak", 4, .1) + k * .09, .5 / (k + 1))
m.add(step(), m.at("sneak", 5, .3), .7); m.add(moan(1.4, 120), m.at("sneak", 5, .2), .18)
m.add(cloth(.8), m.at("sneak", 6, .4), .3)
m.bed(wind_bed(60), S("night"), m.total, .1)
for k in range(3): m.add(thump(45, .8, 5), m.word("night", "Three") + k * .9, .25)
m.add(braam(3), m.at("night", 2), .35)
for k in range(8): m.add(moan(2.6, 150 + k * 9), m.at("night", 3) + k * .7, .1)
moans(m, S("river"), S("cliff"), 10, .05)
m.bed(lp(noise(secs(60)), 900) * .6, S("river"), S("end"), .07)   # rushing river
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
creak = lambda d: bp(noise(secs(d)), 300, 900) * (np.sin(np.arange(secs(d)) / SR * 2 * np.pi * 3) > .6) * .8
m.add(creak(1.2), m.at("cross", 2), .3); m.add(creak(1.2), m.at("theo", 3, .5), .25)
heartbeat(m, m.at("theo", 3), m.at("cliff", 1), .35, .7)
m.add(creak(2.2), m.at("cliff", 0), .45)
m.add(click(), m.at("cliff", 1, .5), .9); m.add(thump(60, .8, 4), m.at("cliff", 1, .5), .4)
m.add(rumble(1.5, 3, 300), m.at("cliff", 2, .6), .8); m.add(braam(3), m.at("cliff", 2, .6), .4)
end_hit(m, S("end") + .1)
m.finish()
