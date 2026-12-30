"""Sound for "Dad's footprints were too big": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/footprints.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *

BEAT = 60 / 95.2


def crunch(t, g=.3, pan=0.0, d=.17):
    """A boot pressing into dry snow: a burst of tiny crackles."""
    x = tt(d); grains = (rnd.random(len(x)) > .93) * noise(d) * 2.2 + .35 * noise(d)
    put("fx", t, fade(filt(grains, [500, 5200], "band") * np.sin(np.pi * (x / d) ** .6), .004, .03), g, pan)


def at_steps(points, first, last, offset=0.0):
    """Times at which a walker following (time, step) points reaches each whole step."""
    ts, ss = zip(*points)
    return [(n, float(np.interp(n + offset, ss, ts))) for n in range(first, last + 1)]


def wind(t, d, g):
    x = tt(d); put("fx", t, fade(filt(noise(d), [250, 1100], "band") * (.55 + .45 * np.sin(2 * np.pi * x / 1.9)) * np.sin(np.pi * x / d), .3, .3), g)


for n, t in at_steps([(0, 3), (2.4, 6.8), (2.7, 7)], 4, 7, -.5) + at_steps([(3.8, 7), (12.3, 21.2), (13, 21.9)], 8, 22, -.5): crunch(t, .3, .25)
for n, t in at_steps([(0, .35), (2.15, 4)], 1, 3): pop(t - .32, .9 + .1 * n); crunch(t - .07, .22, -.3, .11)
thud(2.36); crunch(2.36, .6, -.2, .4); crunch(3.3, .25, -.2)
for n, t in at_steps([(3.5, 4), (12.3, 19.5), (13.9, 21)], 5, 21): crunch(t - .07, .16 + .012 * n, -.3, .11 + .003 * n); n < 11 and pop(t - .32, 1.0)
pop(3.95); pop(9.75); wind(0, 5, .12); wind(4.6, 6, .5); wind(12.6, 3.6, .16)
crunch(13.3, .5, .2, .3); pop(13.2, .7); pop(14.25); put("fx", 15.1, fade(np.sin(2 * np.pi * 2300 * tt(.2)) * np.exp(-tt(.2) * 30), .001), .1); ding(15.2, 84, .16)
thud(16); whoosh(15.8, .5); pop(16.35)
for n in range(20): crunch(16 + (n + .5) * BEAT / 1.04, .42, 0, .19)
for i in range(6): ding(18.6 + i * BEAT / 2, [76, 79, 83, 86, 88, 91][i], .07)
whoosh(20.5, 1.0)
for n in range(12): t = 20.9 + n * BEAT / 1.04; pop(t - .3, 1.2); crunch(t, .16, -.3, .11)
pop(21.95); ding(22, 88, .16)
master(sys.argv[1], ROOT_DIR / "music" / "footprints.wav")
