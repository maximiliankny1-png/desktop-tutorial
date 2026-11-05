import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa
T, O = "bm_lewis", "bf_isabella"
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, they made it to Mrs. Okafor's. But so did the Pale.", 1.05, 0)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="basement", tip="Barricading a door? Brace heavy things against it so they push into the floor or a wall.", vo=[
        ("Downstairs. Into the basement. Go.", 1.05, 0, O),
        ("Mrs. Okafor grabs a lantern, and leads them down the steps.", 1.05, 0),
        ("Shelves of cans. Jugs of water. Blankets. Everything she promised.", 1.0, 1),
        ("Theo and Mitts slam the heavy basement door, and push a shelf against it.", 1.1, 0),
        ("Mrs. Okafor slides three heavy bolts across.", 1.0, 0)]),
    dict(id="night", vo=[
        ("Upstairs, the front door breaks.", 1.05, -1),
        ("Footsteps. Hundreds of them, moving through the house.", .95, -1),
        ("Then they find the basement door.", .95, -1),
        ("Bang. Bang. Bang.", .9, 0),
        ("The shelf shakes. The hinges groan.", 1.0, 0),
        ("Biscuit presses against Mitts's leg. Nobody breathes.", 1.0, 0),
        ("Biscuit doesn't growl. He just shakes.", 1.0, 0)]),
    dict(id="talk", vo=[
        ("They hate the light, you know. Sunrise. That's all we need.", .95, 0, O),
        ("I waited three years for someone to come back, you know.", .95, 0, O),
        ("Mitts squeezes her hand.", 1.0, 0),
        ("Mitts checks the clock. Two hours until sunrise.", 1.0, 0),
        ("The longest two hours of his life.", .95, -1)]),
    dict(id="hold", vo=[
        ("Just before dawn, a hinge snaps.", 1.05, -1),
        ("A pale arm reaches through the gap.", 1.05, 0),
        ("Theo throws his whole weight against the shelf. Mitts does too. Mrs. Okafor too.", 1.1, 0),
        ("They hold it. And hold it. And hold it.", .95, 0),
        ("Until their arms burn. Until they can't feel their hands.", 1.0, 0)]),
    dict(id="dawn", vo=[
        ("Then, a thin line of gold light, through the basement window.", .95, 1),
        ("Sunrise.", .9, 1),
        ("The pounding stops. Footsteps shuffle away.", .95, 0),
        ("And then, silence.", .9, 0),
        ("Mrs. Okafor starts to laugh.", 1.0, 1)]),
    dict(id="map", min=8.5, vo=[
        ("Three point one kilometres. One very long night.", 1.0, 0)]),
    dict(id="home", vo=[
        ("Mitts slides down to the floor, laughing and crying at the same time.", 1.0, 0),
        ("Biscuit licks his face.", 1.0, 1),
        ("We made it.", .95, 0, T),
        ("Welcome home, Mitts.", .95, 0, O),
        ("For the first time in a very long time, nobody is running.", .95, 0),
        ("Mitts survived the cave. He survived the dead city.", 1.0, 0),
        ("And this is only day one, of the rest of his life.", .95, 0),
        ("The end.", .9, 0)]),
    dict(id="end", min=7.0, vo=[
        ("Watch the whole story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=7, voted=None, vote=None)
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
m.add(braam(2.5), m.at("recap", 0, .6), .3); title_hit(m, S("title") + .35)
knock = lambda: thump(120, .3, 14) + hp(noise(secs(.3)), 700) * np.exp(-np.linspace(0, 16, secs(.3))) * .4
for k in range(16): m.add(knock(), S("recap") + 2 + k * .35, .25)
footsteps(m, m.at("basement", 1, .3), m.at("basement", 2), .3, .3)
m.add(scrape(1.6), m.at("basement", 3, .5), .45); m.add(thump(50, 1, 5), m.at("basement", 3, .9), .5)
m.add(rumble(1.5, 3, 400), m.at("night", 0, .5), .7)
footsteps(m, m.at("night", 1), m.at("night", 3), .12, .15)
for k, w in enumerate(["Bang", "Bang", "Bang"]): m.add(thump(70, .6, 6) + 0, m.word("night", "Bang", k), .8)
for k in range(30): m.add(knock(), m.at("night", 4) + k * .5, .3)
m.add(scrape(1.3), m.at("night", 4, .5), .35)
m.bed(lp(noise(secs(40)), 300) * .3, S("talk"), S("dawn"), .06)
ticks(m, S("talk"), S("hold"), .12)
m.add(click(), m.at("hold", 0, .6), .8); m.add(braam(3), m.at("hold", 0, .7), .4)
for k in range(12): m.add(knock(), m.at("hold", 2) + k * .4, .35)
heartbeat(m, S("hold"), S("dawn"), .4, .7)
m.add(swell(3, 600), S("dawn"), .3)
footsteps(m, m.at("dawn", 2, .4), m.at("dawn", 3), .5, .15)
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
end_hit(m, S("end") + .1)
m.finish()
