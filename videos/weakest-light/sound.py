"""Sound for "His light was the weakest": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/weakest-light.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *

BEAT = 60 / 95.2


def tick(t, g=.1, pan=0.0, f=2100):
    """One ratchet click of a hand crank."""
    x = tt(.05); put("fx", t, fade(np.sin(2 * np.pi * f * x) * np.exp(-x * 130) + .6 * noise(.05) * np.exp(-x * 160), .001), g, pan)


def hum(t, d, f0, f1, g, pan=0.0):
    """Mains hum of a lamp, rising from f0 to f1."""
    x = tt(d); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(x))) / SR
    put("fx", t, fade((np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.linspace(.35, 1, len(x)), .15, .02), g, pan)


def crank(t0, t1, rate, g, pan, f=2100):
    """Clicks from t0 to t1; rate(t) is clicks per second."""
    t = t0
    while t < t1: tick(t, g, pan, f); t += 1 / rate(t)


def zap(t, g=.16):
    x = tt(.09); put("fx", t, fade(filt(noise(.09), 2600, "high") * (rnd.random(len(x)) > .55) * np.exp(-x * 30), .001), g, .35)


def clunk(t, g=.5):
    """A big breaker closing."""
    x = tt(.3); put("fx", t, fade(np.sin(2 * np.pi * np.cumsum(70 + 160 * np.exp(-x * 45)) / SR) * np.exp(-x * 14) + .35 * filt(noise(.3), [700, 3500], "band") * np.exp(-x * 45), .001), g)


crank(0, 3.5, lambda t: 15 if t < 2.7 else max(2.5, 15 - 16 * (t - 2.7)), .08, -.5, 2500)
crank(0, 13.8, lambda t: 9 + 13 * max(0, t - 3) / 10.8, .06, .5, 1800)
crank(0, 21, lambda t: 3 / BEAT, .09, 0, 1500)
x = tt(.5); put("fx", 3.3, fade(np.sin(2 * np.pi * np.cumsum(np.linspace(420, 60, len(x))) / SR), .02, .1), .16, -.5); step(4.1, .3, -.4)
hum(5, 8.8, 90, 260, .07, .4)
for t in np.sort(rnd.uniform(9.5, 13.7, 22)): zap(t, .06 + .12 * (t - 9.5) / 4.2)
for i in range(6): x = tt(.09); put("fx", 11.2 + i * .42, fade(np.sin(2 * np.pi * 1180 * x), .004, .02), .09, .4)
clunk(13.8, 1.0); thud(13.8)
for i in range(16): x = tt(.3); put("fx", 13.84 + rnd.random() * .5, fade(np.sin(2 * np.pi * rnd.uniform(3000, 7800) * x) * np.exp(-x * 26), .001), .07, rnd.uniform(0, .8))
whoosh(14.0, .7)
thud(16); clunk(16, .9); whoosh(16.1, 1.2); pop(16.63)
for i in range(1, 7): clunk(16 + i * BEAT / 2, .45); ding(16 + i * BEAT / 2, 76 + [0, 2, 4, 7, 9, 12, 14][i], .1)
whoosh(20.3, .9)
for i in range(5): step(21.4 + i * .22, .2)
pop(21.8); clunk(22.5, .5); ding(22.55, 88, .2); whoosh(22.8, .5)
for i in range(4): step(23.4 + i * .22, .16)
clunk(23.35, .5); ding(23.5, 91, .2)
crank(24.3, 28, lambda t: 3 / BEAT, .12, 0, 1500); pop(24.7); whoosh(24.75, .8)
master(sys.argv[1], ROOT_DIR / "music" / "weakest-light.wav")
