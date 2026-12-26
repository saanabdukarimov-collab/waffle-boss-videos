"""Sound for "Every excuse erases you": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/erased.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *

BEAT = 60 / 95.2


def rub(t, d=.6):
    """Eraser on paper: soft noise swelling with every stroke."""
    x = tt(d); put("fx", t, fade((filt(noise(d), [500, 2600], "band") + .8 * filt(noise(d), 500)) * np.abs(np.cos(48 * x)) ** 1.5, .03, .1), .75)


def scribble(t, d):
    """Pencil on paper: brighter, scratchier, quicker strokes."""
    x = tt(d); put("fx", t, fade(filt(noise(d), [2200, 8000], "band") * (.25 + np.abs(np.sin(60 * x)) ** 2), .01, .05), .5)


def alarm(t, n):
    for i in range(n):
        x = tt(.07); put("fx", t + i * .13, fade(np.sign(np.sin(2 * np.pi * 1950 * x)) * .5 + np.sin(2 * np.pi * 1950 * x), .003, .01), .1 if i % 4 != 3 else 0, .4)


alarm(.2, 7); alarm(27.1, 6)
for at, bubble in ((2.3, .9), (4.4, 3.2), (6.2, 5.0), (8.0, 6.8), (9.6, 8.5)):
    pop(bubble, .8); whoosh(at - .15, .35); rub(at)
for t, g in ((10.75, .9), (11.05, .5)): x = tt(.16); put("fx", t, fade(np.sin(2 * np.pi * np.cumsum(120 + 160 * np.exp(-x * 40)) / SR) * np.exp(-x * 22), .002), g)
whoosh(11.4, .7); pop(11.9, .5)
for i in range(6): x = tt(.2); put("fx", 11.2 + i * .75, fade(np.sin(2 * np.pi * 52 * x) * np.exp(-x * 16), .004), .7); put("fx", 11.4 + i * .75, fade(np.sin(2 * np.pi * 46 * x) * np.exp(-x * 18), .004), .5)  # heartbeat
pop(14.5, .5); thud(14.5); thud(16)
for i in range(5): scribble(16 + i * BEAT, BEAT * .8); pop(16 + i * BEAT + BEAT * .8, 1 + .12 * i)
ding(19.15, 88, .25)
for i in range(6): step(19.2 + i * .13, .2)
clank = lambda t, g: [put("fx", t, fade(np.sin(2 * np.pi * f * tt(.25)) * np.exp(-tt(.25) * 22), .001), g * a) for f, a in ((1240, 1), (2790, .6), (4130, .3))]
clank(20.25, .16); scribble(20.9, .2)
whoosh(21.6, .6); pop(21.75, .5); pop(22.1); whoosh(22.8, .4)
thud(23); clank(23, .3); whoosh(23.25, .6); whoosh(24.2, .9); ding(24.8, 91, .25); pop(24.25, 1.2)
master(sys.argv[1], ROOT_DIR / "music" / "erased.wav")
