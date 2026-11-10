"""Mitts Explains, Ep 1: "What happens when you dehydrate" -- narration (Chatterbox, calm Mitts voice) + sound."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "dead-city", "source"))
import zaudio
import numpy as np
from zaudio import *  # noqa
# calm, captivating delivery: low exaggeration + low cfg = slower, softer, warmer read
# human, engaging narrator (user, 6 Nov): Chatterbox's own built-in voice (from a real recording), saved as voices/human_ref.wav,
# warm delivery, then lowered 1 semitone with the resample trick (deeper + a touch slower; no phase vocoder)
zaudio.REFS["am_michael"] = "british_ref.wav"  # British narrator (user, 6 Nov): Chatterbox clone of a bm_fable reference (user picked Fable)
def calm_style(speed, voice):
    if speed >= 1.15: return .9, .3   # the hook: strong, punchy
    if speed >= 1.08: return .65, .42
    if speed <= .96: return .55, .35
    return .6, .4
zaudio.cb_style = calm_style
_cb = zaudio.tts_cb
R = 2 ** (1 / 12)
def deeper(text, speed, semis, path, voice="am_michael"):
    x = _cb(text, speed, semis, path, voice)
    return np.interp(np.arange(int(len(x) * R)) / R, np.arange(len(x)), x)
zaudio.tts_cb = deeper
# ---- per-line tonality (reports/Narration tonality for retention.md): contrast between lines is what holds attention ----
STYLES = {"hook": (.95, .3), "fact": (.7, .4), "calm": (.45, .5), "question": (.65, .4), "tension": (.62, .3),
          "warn": (.85, .45), "reveal": (.7, .3), "list": (.55, .45), "cta": (.7, .4)}
KIND = {}
def K(kind, *texts):
    for x in texts: KIND[x] = kind
K("hook", "What happens when you're dehydrating?", "Lose ten percent, and you're in real trouble.")
K("fact", "Your body is about sixty percent water.", "Your lungs? Even more. Around eighty percent!", "That's around two and a half litres, gone, every single day.",
  "Without any water, most people only last about three days. In the heat, even less.", "That's a real rehydration drink. Doctors use it all over the world.")
K("tension", "Lose just two percent of it, and your brain already starts to slip.", "So when the water stops coming in, the countdown starts.",
  "Your heart has to beat faster, just to push it around.", "You get dizzy. You stand up, and the whole world tilts.", "Your hands tingle. Your thinking turns slow and foggy.")
K("question", "First, where is all that water?", "So, how do you fix it?", "And if all you've got is dirty water? Build a filter.", "Your brain and your heart? About three quarters, water.",
  "Pale yellow is good. Dark, like apple juice? Drink something.")
K("warn", "Past ten percent, it's an emergency.", "Your kidneys can start to fail, and your organs struggle to keep going.", "Then boil it. A filter catches the dirt, but not the germs.")
K("reveal", "But here's the catch. By the time you're thirsty, you're already, behind.", "They hold on to every drop they can. That's why your pee turns dark.",
  "And water alone isn't everything. When you sweat, you lose salt too.")
K("list", "First, a layer of cloth on top.", "Then a layer of fine sand.", "Then crushed charcoal, the secret layer.", "After that, a layer of coarse sand.", "And gravel at the bottom.",
  "One litre of clean water. Six teaspoons of sugar. Half a teaspoon of salt.")
K("cta", "I'm Mitts. Stay hydrated. Stay alive.", "Follow, for more Mitts Explains!", "Drink before you're thirsty. Your brain will thank you.")
def styled(text, speed, semis, path, voice="am_michael"):
    ex, cfg = STYLES[KIND.get(text, "calm")]
    zaudio.cb_style = lambda sp, v: (ex, cfg)
    return deeper(text, speed, semis, path, voice)
# zaudio.tts_cb = styled  # user (9 Nov): put the old voice back -> per-line styles off, uniform warm read
SCENES = [
    dict(id="hook", lead=.0, gap=.25, vo=[
        ("This is what three days without water does to your body.", 1.0, 0),
        ("Your body is about sixty percent water.", 1.0, 0),
        ("Lose just two percent of it, and your brain already starts to slip.", 1.0, 0),
        ("Lose ten percent, and you're in real trouble.", .95, 0)]),
    dict(id="title", min=2.7, vo=[]),  # the draining DEHYDRATION title card (user, 10 Nov)
    dict(id="intro", vo=[
        ("Hi. I'm Mitts. I've watched every survival video ever made.", 1.0, 0),
        ("And out here, water is the thing that keeps you alive.", 1.0, 0),
        ("So let's look at what really happens, when you run dry.", 1.0, 0)]),
    dict(id="inside", gap=.35, vo=[
        ("First, where is all that water?", 1.0, 0),
        ("Your brain and your heart are about three quarters water.", 1.0, 0),
        ("Your lungs, even more. Around eighty percent.", 1.0, 0),
        ("Your muscles and kidneys, nearly eighty.", 1.0, 0),
        ("Your skin, about two thirds.", 1.0, 0),
        ("Even your bones are almost a third water.", 1.0, 0)]),
    dict(id="leak", vo=[
        ("And you're leaking it, all day long.", 1.0, 0),
        ("You breathe it out. You sweat it out. You pee it out.", 1.0, 0),
        ("That's around two and a half litres, gone, every single day.", 1.0, 0),
        ("So when the water stops coming in, the countdown starts.", .95, 0)]),
    dict(id="thirst", tip="Drink before you're thirsty. Thirst means you're already about 1-2% down.", vo=[
        ("At just one or two percent down, you feel thirsty.", 1.0, 0),
        ("Here's the catch. By the time you're thirsty, you're already behind.", 1.0, 0),
        ("Your focus slips. Your mood drops. A headache creeps in.", 1.0, 0)]),
    dict(id="blood", vo=[
        ("At three to five percent, your blood starts to get thicker.", 1.0, 0),
        ("There's less water in it, so it flows slower.", 1.0, 0),
        ("Your heart has to beat faster, just to push it around.", 1.0, 0),
        ("Your mouth goes dry. You sweat less, so you start to overheat.", 1.0, 0)]),
    dict(id="kidney", vo=[
        ("Meanwhile, your kidneys switch into saving mode.", 1.0, 0),
        ("They hold on to every drop they can. That's why your pee turns dark.", 1.0, 0),
        ("Pale yellow is good. Dark, like apple juice? Drink something.", 1.0, 0)]),
    dict(id="brain", vo=[
        ("At around six to eight percent, your brain starts to struggle.", 1.0, 0),
        ("You get dizzy. You stand up, and the whole world tilts.", 1.0, 0),
        ("Your hands tingle. Your thinking turns slow and foggy.", .95, 0)]),
    dict(id="danger", vo=[
        ("Past ten percent, it's an emergency.", .95, 0),
        ("Your kidneys can start to fail, and your organs struggle to keep going.", 1.0, 0),
        ("Without any water, most people only last about three days. In the heat, even less.", .95, 0)]),
    dict(id="fix", tip="Sweat takes salt too, so plain water alone can't fully fix it.", vo=[
        ("So, how do you fix it?", 1.0, 0),
        ("Small sips, not big gulps. Especially if you feel sick.", 1.0, 0),
        ("And water alone isn't everything. When you sweat, you lose salt too.", 1.0, 0),
        ("One litre of clean water. Six teaspoons of sugar. Half a teaspoon of salt.", .95, 0),
        ("That's a real rehydration drink. Doctors use it all over the world.", 1.0, 0)]),
    dict(id="filter", gap=.3, vo=[
        ("And if all you've got is dirty water? Build a filter.", 1.0, 0),
        ("A cloth on top.", 1.0, 0),
        ("Then fine sand.", 1.0, 0),
        ("Crushed charcoal.", 1.0, 0),
        ("Coarse sand.", 1.0, 0),
        ("And gravel at the bottom.", 1.0, 0),
        ("Then boil it. A filter catches the dirt, but not the germs.", 1.0, 0)]),
    dict(id="outro", vo=[
        ("Water is the first thing on every survival list. Now you know why.", 1.0, 0),
        ("Drink before you're thirsty. Your brain will thank you.", 1.0, 0),
        ("I'm Mitts. Stay hydrated. Stay alive.", .95, 0)]),
    dict(id="end", min=5.5, vo=[
        ("Follow for more Mitts Explains.", 1.0, 0)]),
]
m = Mix(HERE, SCENES, part=1, voted=None, vote=None)
if os.environ.get("VO_ONLY"): sys.exit()
S = lambda k: m.sc[k]["start"]; E = lambda k: m.sc[k]["start"] + m.sc[k]["dur"]
# ---- calm bed: soft major-7 pad that drifts, plus a slow music-box arpeggio ----
def pad(d, notes, g=1.0):
    n = secs(d); x = np.arange(n) / SR; y = np.zeros(n)
    for f in notes:
        for det in (-.6, .6): y += np.sin(2 * np.pi * (f + det) * x + det) * (.6 + .4 * np.sin(2 * np.pi * .07 * x + f))
    return lp(y, 1400) / len(notes) * g
def bell(f, d=1.4):
    n = secs(d); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x * 3.2) * np.minimum(1, x * 200)
CH = [[130.8, 164.8, 196, 246.9], [110, 130.8, 164.8, 196], [87.3, 110, 130.8, 164.8], [98, 123.5, 146.8, 196]]  # Cmaj7 Am7 Fmaj7 G
t, k, BAR = 0.0, 0, 4.0
while t < m.total:
    m.add(pad(BAR + 1.2, CH[k % 4]) * env(secs(BAR + 1.2), .9, 1.1), t, .22)
    for j in range(4): m.add(bell(CH[k % 4][(j * 3 + k) % 4] * 4, 1.6), t + j * 1.0 + .02, .035)
    t += BAR; k += 1
# ---- transitions / pops ----
for sc in ["intro", "inside", "leak", "thirst", "blood", "kidney", "brain", "danger", "fix", "filter", "outro", "end"]:
    m.add(whoosh(.35), S(sc) - .3, .12)
m.add(whoosh(.5), S("title") - .35, .2)
for j, f in enumerate([392, 523.3, 659.3, 784, 1046.5]): m.add(bell(f, 1.8), S("title") + .15 + j * .1, .12)
for k2 in range(5): m.add(drip(), S("title") + 1.1 + k2 * .28, .12)
def bloop(f=520): n = secs(.22); x = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 900 * x) * x * 1.0) * np.exp(-x * 18)
for sc in ["inside", "filter"]:
    for j in range(1, len(m.sc[sc]["lines"]) if sc == "inside" else 6): m.add(bloop(520 + 60 * j), m.at(sc, j) - .05, .18)
for w in ["breathe", "sweat", "pee"]: m.add(bloop(700), m.word("leak", w), .18)
for k2 in range(8): m.add(drip(), m.at("outro", 0) + k2 * .45, .12)
heartbeat(m, m.at("blood", 2), E("blood"), .22, .7)
m.add(pad(3, [73.4, 87.3, 110]) * env(secs(3), .3, 1.5), m.at("danger", 0), .35)
for j, f in enumerate([523.3, 659.3, 784, 1046.5]): m.add(bell(f, 2.0), S("end") + .1 + j * .12, .12)
m.finish()
