"""Sound for "They got medals. He got a broom.": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/broom.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *

BEAT = 60 / 95.2


def cheer(t, d, g0, g1):
    """A stadium crowd: a band of noise with many small swells."""
    x = tt(d); swell = 1 + .18 * np.sin(2 * np.pi * 3.1 * x) + .15 * np.sin(2 * np.pi * 5.3 * x + 1) + .1 * np.sin(2 * np.pi * 8.7 * x + 2)
    y = filt(noise(d), [420, 1500], "band") + .5 * filt(noise(d), [1800, 3600], "band"); put("fx", t, fade(y * swell * np.linspace(g0, g1, len(x)), .15, .4))


def sweep(t, g=.3, d=.3, pan=0.0):
    x = tt(d); put("fx", t, fade(filt(noise(d), [1500, 7000], "band") * np.sin(np.pi * (x / d) ** .7) ** 1.4, .01, .04), g, pan)


cheer(0, 3.7, .3, .3); pop(.05)
for i in range(3): sweep(.1 + i * BEAT * 2, .4)
x = tt(.5); put("fx", 3.58, fade(filt(noise(.5), 900) * np.exp(-x * 9), .002), .8); thud(3.6)  # the lights go off
steps = []
dist = lambda u: 170 * u + 38 * u * u
n = 1
for k in np.linspace(0, 9.6, 9600):
    if dist(k) >= n * 195: steps.append(k); n += 1
for i, k in enumerate(steps): step(3.6 + k, .16 + .16 * k / 9.6, .15 * (-1) ** i); sweep(3.6 + k, .2, max(.12, .3 - .02 * k), .1)
x = tt(3.4); put("fx", 7, fade(filt(noise(3.4), [1200, 6500], "band"), .6, .6), .12)  # rain
for i in range(8): x = tt(.03); put("fx", 4 + i * 1.15, fade(np.sin(2 * np.pi * 1700 * x), .002, .01), .1)
cheer(13.3, 2.4, .1, .06); pop(13.35); whoosh(13.15, .35); pop(14.35, .9); x = tt(.2); put("fx", 15.2, fade(filt(noise(.2), [300, 1800], "band") * np.exp(-x * 30), .001), .8); step(15.45, .3)
x = tt(.45); put("fx", 16, fade(noise(.45) * np.exp(-x * 22), .0005), .9); thud(16)  # starting gun
for i in range(27): step(16.1 + i * .155, .26, .2 * (-1) ** i)
cheer(16.6, 4.0, .12, .5); pop(16.63)
for t in (17.5, 18.35, 19.2): whoosh(t - .15, .35); pop(t, 1.2)
cheer(20.1, 7.9, .55, .22); thud(20.15); whoosh(20.1, .5)
for i, m in enumerate((79, 83, 86, 91)): ding(20.2 + i * .1, m, .16)
whoosh(21.1, .4); pop(21.3); step(22.75, .3); step(23.2, .4)
for i in range(3): step(23.3 + i * .16, .2)
sweep(23.95, .45); pop(24.05)
for i in range(4): sweep(24.3 + i * BEAT * 2, .45); i and sweep(24.6 + i * BEAT * 2, .3, .3, .4)
step(25.2, .3, .3); step(25.55, .3, .5); ding(24.1, 88, .14)
master(sys.argv[1], ROOT_DIR / "music" / "broom.wav")
