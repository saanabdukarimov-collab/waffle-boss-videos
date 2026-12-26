"""Sound for "One brick a day": synthesised effects, plus a licensed track if one is supplied.
Usage: python3 sound.py out.wav
Put the track, already cut to 28 s with its drop at 16 s, at music/one-brick.wav (44.1 kHz stereo; music/ is not committed)."""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR / "src"))
from synth import *


def clack(t, g=.5, pan=.3):
    """A brick set down: two short woody-stone knocks and a little grit."""
    x = tt(.13); body = sum(np.sin(2 * np.pi * f * x) * a * np.exp(-x * d) for f, a, d in ((310, 1, 45), (740, .6, 70), (1530, .35, 95)))
    put("fx", t, fade(body + .3 * filt(noise(.13), [900, 5000], "band") * np.exp(-x * 60), .001), g, pan)


def thunder(t, g=1.0):
    x = tt(2.4); r = filt(noise(2.4), 260) * 5 * np.exp(-x * 1.7) * (1 + .6 * np.sin(2 * np.pi * 7 * x) * np.exp(-x * 2)); c = filt(noise(2.4), [700, 6000], "band") * np.exp(-x * 14)
    put("fx", t, fade(np.tanh(r + .9 * c), .002, .4), .6 * g)


def wind(t, d, g):
    x = tt(d); a = filt(noise(d), [250, 700], "band") * (1 + .5 * np.sin(2 * np.pi * .7 * x)) + .5 * filt(noise(d), [700, 1500], "band") * (1 + .8 * np.sin(2 * np.pi * 1.1 * x + 1))
    put("fx", t, fade(a, .7, .5), g)


def rainfall(t, d, g): put("fx", t, fade(filt(noise(d), [900, 8000], "band"), .15, .3), g)


thud(0)
for t in (1.55, 3.6): clack(t, .6)
pop(1.5, .8)
for c in (5, 10, 24): whoosh(c)
for i in range(8): clack(5 + .63 * i + .42, .5); step(5 + .63 * i + .1, .12, -.2); step(5 + .63 * i + .26, .12, -.1)
rainfall(6.26, 1.3, .06); pop(6.4, .7)
for t in (6.26, 7.52, 8.78): whoosh(t, .2)
pop(10.7, .6); pop(12.35, .5); thud(12.35); clack(13.3, .7); ding(13.35, 86, .3)
thud(14.35); wind(14, 6.3, .28); pop(14.3, .7)
for i, t in enumerate((16, 17.26, 18.52)): thunder(t, (1, .7, .55)[i])
rainfall(16, 4.2, .1); rainfall(20, 4, .05); whoosh(16.5, .8); thud(17.26)
x = tt(.45); put("fx", 20.2, fade(np.sin(2 * np.pi * np.cumsum(240 + 130 * x + 25 * np.sin(2 * np.pi * 19 * x)) / SR), .05, .1), .1, .2)  # door
pop(20.65); pop(22.0); ding(22.6, 84, .3); pop(22.85, 1.4)
clack(25.1, .7, -.4); thud(24.3); ding(25.9, 91, .2)
for i in range(4): put("fx", 24.6 + i * .5, keys(98 + (i * 5) % 7, .25), .05, .5)  # birds

fx = bus["fx"]; mix = fx * 1.0
track = ROOT_DIR / "music" / "one-brick.wav"
if track.exists():
    sr, m = wavfile.read(track); assert sr == SR and m.ndim == 2, "music must be 44.1 kHz stereo"
    m = m[:N] / 32768; mix[: len(m)] = mix[: len(m)] * .75 + m / np.abs(m).max() * .8
mix = np.tanh(mix); mix[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR))[:, None]
mix *= (.89 if track.exists() else .7) / np.abs(mix).max()
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
