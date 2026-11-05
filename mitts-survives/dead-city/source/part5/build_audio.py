import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa
T = "bm_lewis"
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, a voice on the radio said: we can see you.", 1.05, 0),
        ("And lights blinked on, on the rooftop across the street.", 1.0, 0)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="lights", vo=[
        ("The lights on the rooftop flicker. Then they go dark.", 1.0, 0),
        ("Haven. I knew it. They use the radio as bait.", 1.05, 0, T),
        ("Mitts doesn't wait to find out. They run.", 1.15, 0),
        ("Down an alley. Through a parking lot. Past a burned out bus stop.", 1.1, 0),
        ("They don't stop until the lights are far behind them.", 1.0, 0)]),
    dict(id="bus", tip="Resting at night? Pick a spot with one way in, and take turns keeping watch.", vo=[
        ("Two streets later, they find a burned out city bus, lying on its side.", 1.05, 0),
        ("They crawl inside, through a broken window.", 1.0, 0),
        ("And for the first time in hours, they stop.", .95, 0),
        ("Mitts takes first watch. Biscuit falls asleep on his lap.", 1.0, 0),
        ("Theo sleeps sitting up, holding his hurt hand.", 1.0, 0),
        ("Outside, the city is quiet. Too quiet.", .95, -1)]),
    dict(id="map", min=8.5, vo=[
        ("Half a kilometre from Mrs. Okafor's. So close.", 1.0, 0),
        ("They just have to survive until it's quiet.", 1.0, 0)]),
    dict(id="secret", vo=[
        ("In the dark, Theo starts to talk.", .95, -1),
        ("I wasn't lost in that cave, Mitts. I was hiding.", .95, 0, T),
        ("There were twelve of us. We went down looking for supplies.", 1.0, 0, T),
        ("We went too deep. We woke them up.", .92, -1, T),
        ("Some of them never came back up. Not as people.", .95, -1, T),
        ("I ran. I left the others behind.", .95, 0, T),
        ("Mitts doesn't say anything.", .95, 0),
        ("So that's what Theo meant, back in the cave. They're not ready yet.", 1.0, -1),
        ("I'm sorry. I should have told you.", .95, 0, T),
        ("Mitts looks at him for a long time. Then he nods. We keep going, he says. Together.", 1.0, 0)]),
    dict(id="scratch", vo=[
        ("Then, a scratch on the metal.", .95, -1),
        ("Biscuit's eyes snap open. He growls.", 1.05, 0),
        ("Scratch. Scratch. All around the bus.", .95, -1),
        ("Through the cracked windshield, Mitts sees them. Dozens of pale faces.", 1.0, -1),
        ("They're surrounded.", .9, -1),
        ("Biscuit backs into Mitts's lap, still growling.", 1.0, 0)]),
    dict(id="cliff", vo=[
        ("A hand smashes through the window, right next to Theo.", 1.15, 0),
        ("And it grabs his arm.", 1.1, 0),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=7.0, vo=[
        ("What happens next? Watch the full story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=5, voted=None, vote=None)
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
m.bed(wind_bed(60), 0, m.total, .09)
m.add(braam(2.5), m.at("recap", 0, .6), .3); title_hit(m, S("title") + .35)
m.add(click(), m.at("lights", 0, .5), .4)
footsteps(m, m.at("lights", 2, .6), S("bus") + 2, .2, .3)
m.add(cloth(1.4), m.at("bus", 1, .3), .3)
m.bed(lp(noise(secs(60)), 300) * .3, S("bus"), S("cliff"), .05)
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
moans(m, S("secret"), S("scratch"), 4, .04)
m.add(sting(2.2, 1.4), m.at("secret", 3, .4), .12)
scr = lambda: bp(noise(secs(.6)), 1200, 4000) * env(secs(.6), .05, .2)
for k in range(10): m.add(scr(), m.at("scratch", 0, .6) + k * 1.3 + (k % 3) * .2, .25)
m.add(growl(2.5), m.at("scratch", 1, .4), .45)
heartbeat(m, m.at("scratch", 2), m.at("cliff", 0), .4, .75)
moans(m, m.at("scratch", 3), E("cliff"), 8, .1)
glass = lambda: hp(noise(secs(.6)), 2500) * np.exp(-np.linspace(0, 8, secs(.6)))
m.add(glass(), m.at("cliff", 0, .5), .8); m.add(braam(3), m.at("cliff", 1, .4), .4)
end_hit(m, S("end") + .1)
m.finish()
