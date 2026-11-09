"""Sound for the 10 s style preview: drone, risers, whooshes, switch click, heartbeat, ripple pings, slam, knocks.
python3 audio.py out.wav   (all synthesized with numpy/scipy)"""
import sys, numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile
SR = 44100; N = SR * 10; rng = np.random.default_rng(7)
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return lfilter(b, a, x)
out = np.zeros(N)
def add(t0, x, g=1.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]; out[i:i + len(x)] += x * g
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)
def noise(d): return rng.standard_normal(int(d * SR))
def sine(f, d): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * t)
def sweep_noise(d, f0, f1, q=.5):  # whoosh: band noise whose centre sweeps f0->f1
    n = noise(d); t = np.linspace(0, 1, len(n)); y = np.zeros_like(n); steps = 24
    for k in range(steps):
        a, b = int(k / steps * len(n)), int((k + 1) / steps * len(n)); f = f0 * (f1 / f0) ** (k / steps)
        y[a:b] = bp(n, max(60, f * .6), min(SR / 2 - 100, f * 1.6))[a:b]
    return y * np.sin(np.pi * t) ** 1.5
# --- bed: warm drone that turns dark at the blackout, red-hall low rumble
t = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.4 * t + np.sin(t * .7))) * (.07 + .05 * (t > 7.2))
drone *= np.where(t < 4.0, 1, .7)
add(0, drone)
add(0, lp(noise(2.6), 900) * .06 * np.linspace(.3, 1, int(2.6 * SR)))             # wind over the skyline
# --- hook: riser into the zoom-through (0.9 -> 2.6)
r = sweep_noise(1.7, 300, 5200); add(.9, r, .45)
add(.9, sine(110, 1.7) * np.linspace(0, 1, int(1.7 * SR)) ** 2 * .12)
add(2.55, lp(noise(.5), 600) * env(int(.5 * SR), .005, .12), .5)                   # soft thump on arrival in the room
# --- room: footsteps, switch click, thunk (blackout)
for k in range(6):
    add(2.85 + k * .17, lp(noise(.08), 700) * env(int(.08 * SR), .003, .02), .22)
add(3.72, hp(noise(.03), 2500) * env(int(.03 * SR), .0005, .006) * 1.0, .9)        # click
add(3.72, bp(noise(.04), 800, 3000) * env(int(.04 * SR), .0005, .008), .5)
add(3.76, sine(62, .8) * env(int(.8 * SR), .002, .22), .65)                        # lights-out thunk
add(3.8, lp(noise(.5), 300) * env(int(.5 * SR), .01, .15), .3)
# --- dark: iris-open shh, heartbeat, flashlight flicker ticks
add(4.0, sweep_noise(.5, 500, 2200), .22)
for k in range(7):
    t0 = 4.3 + k * .72
    for o, g in ((0, .5), (.17, .32)): add(t0 + o, sine(52, .22) * env(int(.22 * SR), .004, .06), g)
for tk in (4.9, 4.97): add(tk, hp(noise(.02), 3000) * env(int(.02 * SR), .0005, .004), .4)
# --- tunnel: spin whoosh + card pop + ripple pings
add(5.25, sweep_noise(.55, 250, 4200), .55)
add(5.6, sine(70, .4) * env(int(.4 * SR), .002, .1), .5)
add(5.78, (sine(660, .25) + .4 * sine(990, .25)) * env(int(.25 * SR), .002, .07), .22)
for k, f in enumerate((880, 740, 622)): add(6.25 + k * .38, sine(f, .6) * env(int(.6 * SR), .002, .22), .13)
add(6.95, sweep_noise(.4, 400, 1400), .18)
# --- red hall: slam, sub boom, growl
add(7.2, noise(.35) * env(int(.35 * SR), .001, .09), .55)
add(7.2, sine(44, 1.2) * env(int(1.2 * SR), .002, .4), .9)
add(7.2, lp(noise(1.0), 500) * env(int(1.0 * SR), .002, .3), .45)
g = lp(noise(1.2), 380) * (.6 + .4 * np.sin(2 * np.pi * 14 * np.arange(int(1.2 * SR)) / SR)) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR)))
add(7.6, g, .5)
add(8.4, sweep_noise(.4, 300, 900), .18)
# --- door: three knocks, red flash
for k in (.12, .5, .88):
    t0 = 8.8 + k
    add(t0, sine(95, .3) * env(int(.3 * SR), .001, .07), .85); add(t0, lp(noise(.1), 1200) * env(int(.1 * SR), .001, .02), .85)
add(9.7, sine(40, .3) * env(int(.3 * SR), .003, .12), .3)
# fade out, normalise
out *= np.minimum(1, (10 - t) / .35)
out = np.tanh(out * 1.3) * .9
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16))
