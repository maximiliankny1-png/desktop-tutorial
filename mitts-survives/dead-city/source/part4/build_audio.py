import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa
T, R = "bm_lewis", "af_sarah"
SCENES = [
    dict(id="recap", lead=.1, vo=[
        ("Last time, the girder snapped, with Theo still on it.", 1.05, 0),
        ("Below him, nothing but black water.", .95, -1),
        ("And Mitts was too far away to reach him.", 1.0, -1)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="hang", vo=[
        ("Theo slams into the girder and grabs on, legs dangling over the river.", 1.1, 0),
        ("Mitts drops flat and reaches out.", 1.1, 0),
        ("His mitten slips. He grabs again. Got him.", 1.1, 0),
        ("With everything he has, Mitts drags Theo onto solid ground.", 1.05, 0),
        ("Behind them, the rest of the girder falls into the river.", 1.0, -1),
        ("No way back now.", .95, -1),
        ("Theo lies on the ground, gasping.", 1.0, 0),
        ("Thank you. That's twice now.", .95, 0, T),
        ("Mitts just nods. He can't even speak.", 1.0, 0)]),
    dict(id="map", min=8.5, vo=[
        ("They're across. Eight hundred metres to go.", 1.0, 0),
        ("And somewhere out there, someone is listening.", .95, -1),
        ("Eight hundred metres, through the darkest part of the city.", 1.0, 0)]),
    dict(id="car", vo=[
        ("On the far side, an old police car sits in the middle of the road.", 1.0, 0),
        ("Its radio is crackling.", .95, 0),
        ("Is anyone out there? This is Haven. We have food. We have walls. We have doctors.", 1.0, 0, R),
        ("Come to the stadium. You'll be safe here.", .95, 0, R),
        ("Mitts stares at the radio. Food. Walls. Doctors.", 1.0, 0),
        ("Real food. Real walls. A real bed.", 1.0, 1),
        ("Mitts hasn't slept in a real bed for three years.", 1.0, 0)]),
    dict(id="argue", tip="Found a radio? Listen before you talk, and never tell strangers where you are.", vo=[
        ("No. Mitts, listen to me. Nobody gives anything away for free. Not anymore.", 1.05, 0, T),
        ("But Theo's hand is bleeding through the bandage again.", 1.0, 0),
        ("And Mrs. Okafor's is still a long way away.", 1.0, 0),
        ("Mitts picks up the radio.", 1.0, 0),
        ("Theo shakes his head. But Mitts has already decided.", 1.0, 0),
        ("He has to try.", 1.0, 0)]),
    dict(id="talk", vo=[
        ("He presses the button. He tells them his name. He tells them there are three of them.", 1.05, 0),
        ("Silence.", .9, 0),
        ("Static. Nothing. Mitts holds his breath.", .95, 0),
        ("Then the voice comes back. Calm. Friendly.", .95, 0),
        ("Hello, Mitts. We know.", .95, 0, R),
        ("We can see you.", .9, 0, R)]),
    dict(id="cliff", vo=[
        ("Mitts spins around.", 1.15, 0),
        ("On the rooftop across the street, a light blinks on.", 1.0, 0),
        ("Then another. And another.", 1.0, -1),
        ("Someone is watching them.", .95, -1),
        ("Shapes. Standing behind the lights. Not moving.", .95, -1),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=7.0, vo=[
        ("What happens next? Watch the full story on our YouTube channel, Mitts Survives.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=4, voted=None, vote=None)
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
m.bed(wind_bed(60), 0, m.total, .1)
m.bed(lp(noise(secs(60)), 900) * .6, 0, S("car"), .08)
moans(m, 0, S("car"), 6, .05)
m.add(braam(2.5), m.at("recap", 0, .6), .3); title_hit(m, S("title") + .35)
m.add(thump(60, .8, 5), m.at("hang", 0, .3), .5); heartbeat(m, S("hang"), m.at("hang", 3, .8), .35, .7)
m.add(cloth(.6), m.at("hang", 2, .3), .3); m.add(cloth(1.2), m.at("hang", 3, .4), .3)
m.add(rumble(2, 2.5, 300), m.at("hang", 4, .3), .9); m.add(thump(40, 2, 3), m.at("hang", 4, .9), .5)
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
static = lambda d: hp(noise(secs(d)), 2000) * (.5 + .5 * np.abs(np.sin(np.arange(secs(d)) / SR * 2 * np.pi * 1.7)))
m.bed(static(30), S("car"), S("cliff"), .05)
m.add(static(.8), m.at("car", 2) - .4, .25); m.add(static(.5), m.at("talk", 3) - .3, .25)
m.add(click(), m.at("talk", 0, .25), .5)
heartbeat(m, m.at("talk", 1), m.at("cliff", 1), .4, .8)
m.add(braam(3), m.at("talk", 4, .6), .4)
for k in range(3): m.add(thump(70, .5, 8), m.at("cliff", 1, .7) + k * .7, .25)
m.add(sting(2.2, 1.6), m.at("cliff", 3), .15)
end_hit(m, S("end") + .1)
m.finish()
