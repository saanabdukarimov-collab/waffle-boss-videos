"""Sound for "His dog missed 0": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/his-dog.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *


def voice(t, d, f, g, lo, hi):
    """A dog's voice: a bright buzz following the pitch curve f, through a mouth-shaped band."""
    x = tt(d); ph = 2 * np.pi * np.cumsum(f(x / d) * np.ones_like(x)) / SR
    y = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9)) + .5 * noise(d)
    put("fx", t, fade(filt(y, [lo, hi], "band") * np.sin(np.pi * (x / d) ** .5) ** 1.5, .004, .03), g)


def bark(t, g=.32): voice(t, .15, lambda u: 330 + 330 * np.sin(np.pi * u), g, 350, 2600)
def whine(t, d=.55, g=.09): voice(t, d, lambda u: 900 - 280 * u + 25 * np.sin(40 * u), g, 600, 3000)
def jingle(t, g=.05): x = tt(.12); put("fx", t, fade((np.sin(2 * np.pi * 5200 * x) + .6 * np.sin(2 * np.pi * 7350 * x)) * np.exp(-x * 45), .001), g, .2)
def paws(t, n, gap, g=.1):
    for i in range(n): step(t + i * gap, g); (i % 2 == 0) and jingle(t + i * gap)


paws(.05, 9, .16); bark(1.8); pop(1.75, .9); pop(2.35); whine(3.1)
for i in range(4):
    t = 5 + 1.25 * i; paws(t, 3, .13); pop(t + .05, 1 + .12 * i); pop(t + .45, .7)
    if i: whoosh(t - .12, .3)
whine(9.55, .4)
x = tt(4.5); put("fx", 10.3, fade(filt(noise(4.5), 420) * (.5 + .5 * np.sin(2 * np.pi * x / 2.2)) ** 2, .2, .2), .5)  # breathing
thud(10.5); whoosh(14.0, .5); pop(14.35); jingle(14.9, .08); jingle(15.05, .08); bark(15.35); bark(15.62)
thud(16)
for i in range(13): step(16 + i * .37, .2); step(16.18 + i * .37, .1, .3); jingle(16.1 + i * .37)
for t, up in ((17.26, 1.1), (18.52, 1.2), (19.78, 1.3)): whoosh(t - .15, .35); pop(t, up)
bark(16.5); bark(18.8)
whoosh(20.85, .4); paws(21, 4, .22, .08); whine(21.75, .5)
for i in range(7): step(22 + i * .12, .16); x = tt(.05); put("fx", 22.02 + i * .12, fade(noise(.05) * np.exp(-x * 90), .001), .06)
pop(22.85); whoosh(23.3, .5); thud(23.88); bark(24.05); ding(24.2, 88, .2)
whoosh(24.35, .5); ding(24.75, 91, .22); bark(25.6, .22); bark(25.85, .22)
for i in range(10): step(24.6 + i * .33, .13)
master(sys.argv[1], ROOT_DIR / "music" / "his-dog.wav")
