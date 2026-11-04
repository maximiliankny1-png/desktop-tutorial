import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from zaudio import *  # noqa

T = "bm_lewis"  # Theo
SCENES = [
    dict(id="hook", lead=.1, vo=[
        ("Sixteen hours underground. Mitts, Biscuit and Theo finally made it out of the cave.", 1.08, 0),
        ("But down in the city, the streets are moving.", .95, -1)]),
    dict(id="title", min=2.8, vo=[]),
    dict(id="hill", vo=[
        ("Mitts wipes the rain from his eyes, and looks closer.", 1.05, 0),
        ("Those aren't people. Not anymore.", .92, -1),
        ("They're pale. They're slow. And there are hundreds of them.", 1.0, 0)]),
    dict(id="theo", vo=[
        ("We call them the Pale.", .95, 0, T),
        ("They crawled up out of the deep caves, after the bomb.", 1.0, 0, T),
        ("They can't see much. But they hear everything.", .95, -1, T),
        ("Mitts stares at him. Theo knew. The whole time, he knew.", 1.02, 0)]),
    dict(id="clock", vo=[
        ("The sun is sinking. Less than an hour of light left.", 1.05, 0),
        ("And Theo says the Pale get faster in the dark.", 1.0, -1),
        ("Mitts takes a breath. He's watched every survival video ever made.", 1.1, 0),
        ("Rule one. Find shelter before dark.", 1.0, 0)]),
    dict(id="okafor", vo=[
        ("Then he remembers. Mrs. Okafor.", 1.0, 0),
        ("His old neighbour. Seventy years old. Tough as nails.", 1.05, 0),
        ("And a basement full of canned food.", 1.05, 1)]),
    dict(id="map", min=8.5, vo=[
        ("Three kilometres across the city. Thirty-eight minutes on foot.", 1.05, 0),
        ("Straight through the middle of everything.", .95, -1)]),
    dict(id="descend", vo=[
        ("They slide down the muddy hill, and slip into the streets.", 1.1, 0),
        ("Rusted cars. Vines on everything. Total silence.", .95, 0)]),
    dict(id="jingle", vo=[
        ("Then, a tiny jingle.", 1.0, 0),
        ("Biscuit's name tag.", 1.0, 0),
        ("Ten metres away, a Pale turns its head.", 1.0, -1),
        ("Mitts freezes. Biscuit freezes. Nobody breathes.", 1.15, 0),
        ("It sniffs the air. It takes one step closer.", .95, -1),
        ("Then it shuffles away.", .95, 0)]),
    dict(id="mitten", tip="Sneaking? Wrap or tape anything that rattles: keys, tags, zips, cans.", min=7.5, vo=[
        ("Mitts pulls off one of his grandma's mittens, and wraps it around the tag.", 1.1, 0),
        ("No more jingle.", 1.0, 1)]),
    dict(id="road", vo=[
        ("Six blocks later, a main road, packed with wrecked cars.", 1.05, 0),
        ("And packed with Pale. Dozens of them, standing still, like they're asleep.", 1.0, -1),
        ("The only way across is right between them.", 1.0, 0)]),
    dict(id="cross", vo=[
        ("Step. Wait. Step.", .85, 0),
        ("Theo goes first. Then Biscuit. Then Mitts.", 1.0, 0),
        ("Halfway across, a Pale twitches.", 1.0, -1),
        ("Mitts drops flat behind a car.", 1.15, 0)]),
    dict(id="under", vo=[
        ("Two grey feet stop right next to his face.", .95, -1),
        ("His heart is pounding so loud, he's sure it can hear it.", 1.1, 0),
        ("Then the feet shuffle on.", .95, 0),
        ("Mitts crawls the rest of the way.", 1.05, 0)]),
    dict(id="made", vo=[
        ("They made it. Twenty minutes until dark. Almost there.", 1.05, 1)]),
    dict(id="alarm", vo=[
        ("Theo leans on a car to catch his breath.", 1.0, 0),
        ("And the car alarm goes off.", 1.2, 1),
        ("Every Pale on the street turns toward them.", .95, -1),
        ("They're not shuffling anymore. They're running.", 1.15, 0),
        ("Okay. Okay okay okay. Think, Mitts.", 1.15, 0)]),
    dict(id="end", min=6.5, vo=[
        ("Run, or hide? You decide. Comment below.", 1.0, 0)]),
]

m = Mix(HERE, SCENES, part=1, voted=None, vote=["RUN", "HIDE"])
S = lambda k: m.sc[k]["start"]
E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]

# --- beds: rain on the hill, wind in the city, a low pulse that speeds up ---
m.bed(rain_bed(30), 0, E("theo"), .10)
m.bed(rain_bed(30), E("theo"), E("okafor"), .05)
m.bed(wind_bed(60), 0, m.total, .10)
moans(m, S("hook") + 4, E("hill"), 6, .07)
tick_pulse(m, S("clock"), E("okafor"), bpm=80, g=.12)
tick_pulse(m, S("road"), S("alarm"), bpm=96, g=.13)
tick_pulse(m, m.at("alarm", 1), E("alarm"), bpm=140, g=.16)

# --- hits and spot effects ---
m.add(braam(3), m.at("hook", 1), .35)
title_hit(m, S("title") + .35)
m.add(sting(1.8), m.at("hill", 1), .12)
m.add(moan(2.2, 95), m.at("theo", 2, .4), .14)
m.add(sting(2.0, 1.6), m.at("theo", 3), .1)
ticks(m, S("clock"), E("clock"), .1)
m.add(pop(), m.at("okafor", 0, .6), .25)
m.add(whoosh(.7), S("map") - .3, .25)
for k in range(5): m.add(pop(), S("map") + 4.1 + k * .07, .08 / (k + 1))
m.add(mud_slide(1.8), m.at("descend", 0, .2), .5)
footsteps(m, m.at("descend", 1), E("descend"), .45, .25)
m.add(jingle(), m.at("jingle", 0, .55), .5); m.add(jingle(), m.at("jingle", 1, .2), .3)
m.add(moan(1.6, 110), m.at("jingle", 2, .5), .16)
m.add(braam(2), m.at("jingle", 3), .25)
heartbeat(m, m.at("jingle", 3), m.at("jingle", 5, .8), .35)
m.add(sniff(), m.at("jingle", 4, .1), .35); m.add(step(), m.at("jingle", 4, .75), .6)
footsteps(m, m.at("jingle", 5), E("jingle"), .7, .2)
m.add(cloth(1.4), m.at("mitten", 0, .4), .35)
m.add(pop(), m.at("mitten", 1, .3), .15)
moans(m, S("road"), E("cross"), 7, .07)
for k, ln in enumerate((0, 0)): m.add(step(), m.at("cross", 0, .05 + .65 * k), .5)
m.add(sting(1.4, 3), m.at("cross", 2, .5), .14)
m.add(body_drop(), m.at("cross", 3, .5), .5)
heartbeat(m, S("under"), m.at("under", 2, .5), .5, .7)
m.add(step(), m.at("under", 0, .6), .55); m.add(step(), m.at("under", 0, .9), .4)
footsteps(m, m.at("under", 2), m.at("under", 3), .6, .25)
m.add(cloth(1.8), m.at("under", 3), .25)
m.add(pop(), S("made") + .3, .12)
m.add(car_alarm(E("alarm") - m.at("alarm", 1, .97)), m.at("alarm", 1, .97), .22)
m.add(braam(3), m.at("alarm", 1, .97), .4)
m.add(moan(2.5, 100), m.at("alarm", 2, .3), .2); m.add(moan(2.2, 130), m.at("alarm", 2, .5), .18)
footsteps(m, m.at("alarm", 3), E("alarm"), .18, .25)
end_hit(m, S("end") + .1)
m.finish()
