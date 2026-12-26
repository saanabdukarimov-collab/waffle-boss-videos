"""Original score and sound effects for "Give first", synthesised from scratch (no samples).
Usage: python3 sound.py out.wav [--no-music]   120 BPM: one beat = 0.5 s, one bar = 2 s, the drop lands at 16 s."""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR, DUR = 44100, 28
N = SR * DUR
rnd = np.random.default_rng(7)
bus = {k: np.zeros((N, 2)) for k in ("music", "drums", "fx")}


def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind="low", order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def put(name, t, x, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    x = x[: N - i] * gain
    a = (pan + 1) * np.pi / 4
    bus[name][i:i + len(x), 0] += x * np.cos(a) * 1.2
    bus[name][i:i + len(x), 1] += x * np.sin(a) * 1.2


def fade(x, a=0.004, r=0.02):
    n, m = int(a * SR), int(r * SR)
    x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)
    return x


def keys(m, d=1.6, bright=1.0):
    t = tt(d); f = hz(m)
    return fade(sum(np.sin(2 * np.pi * f * h * t) * a * np.exp(-t * (2.2 + h * 1.5)) for h, a in ((1, 1), (2, .45 * bright), (3, .2 * bright), (4, .1 * bright))))


def pad(ms, d, cut=900):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-.06, .05):
            x += 2 * ((hz(m + det) * t + rnd.random()) % 1) - 1
    return fade(filt(x, cut), .35, .5) / len(ms)


def cowbell(m, d=.32):
    t = tt(d); f = hz(m)
    x = np.sign(np.sin(2 * np.pi * f * t)) + .7 * np.sign(np.sin(2 * np.pi * f * 1.5 * t))
    return fade(np.tanh(filt(x, [f * .8, min(f * 5, 9000)], "band") * 1.3) * np.exp(-t * 11))


def bass(m, d=.48):
    t = tt(d); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 45))) / SR
    return fade(np.tanh(2.4 * np.sin(ph)) * np.exp(-t * 2.2), .003, .05)


def kick():
    t = tt(.34); return fade(np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(48 + 150 * np.exp(-t * 38)) / SR)) * np.exp(-t * 9), .001)


def noise(d): return rnd.standard_normal(int(d * SR))
def clap(): t = tt(.24); return fade(filt(noise(.24), [900, 6000], "band") * (np.exp(-t * 20) + .6 * np.exp(-np.abs(t - .014) * 260)), .001)
def hat(d=.05): return fade(filt(noise(d), 7500, "high") * np.exp(-tt(d) * 60), .001)


# --- effects
def pop(t, up=1.0): x = tt(.1); put("fx", t, fade(np.sin(2 * np.pi * np.cumsum(420 * up + 5200 * x) / SR) * np.exp(-x * 32), .002), .34)
def whoosh(t, d=.4):
    x = noise(d); k = np.linspace(0, 1, len(x)); put("fx", t - d * .6, (filt(x, 900) * (1 - k) + filt(x, [900, 5000], "band") * k) * np.sin(np.pi * k) ** 2, .5)
def ding(t, m=88, g=.22): put("fx", t, keys(m, 1.4) + .5 * keys(m + 7, 1.4), g)
def thud(t): x = tt(.5); put("fx", t, fade(np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-x * 20)) / SR) * np.exp(-x * 7), .002), .9)
def step(t, g=.12, pan=0.0): x = tt(.06); put("fx", t, fade(filt(noise(.06), [180, 1100], "band") * np.exp(-x * 70), .002), g, pan)
def ha(t, f):
    x = tt(.17); src = 2 * ((np.cumsum(f * (1.12 - .5 * x)) / SR) % 1) - 1
    v = filt(src, [600, 1000], "band") * 1.4 + filt(src, [1100, 1500], "band") * .8 + filt(noise(.17), [900, 2500], "band") * .1 * np.exp(-x * 40)
    put("fx", t, fade(v * np.exp(-x * 11), .015, .04), .55, -.3)


CH = {"Am": (57, 60, 64), "F": (53, 57, 60), "C": (55, 60, 64), "G": (55, 59, 62), "Dm": (57, 62, 65)}
ROOT = {"Am": 33, "F": 29, "C": 36, "G": 31, "Dm": 38}

# --- score: one motif in the 3-3-2 rhythm of Brazilian funk, retold in the mood of each scene
S = .125  # a sixteenth
MOTIF = {"Am": (76, 76, 74, 72, 74, 76), "F": (72, 72, 69, 72, 74, 72), "C": (76, 79, 76, 74, 72, 74), "G": (71, 74, 71, 67, 69, 71)}
HITS = (0, 3, 6, 8, 11, 14)


def lead(m, d, prev=None):
    """Detuned saw lead with a short slide from the previous note."""
    t = tt(d); f = hz(m) * (1 + ((hz(prev) / hz(m) - 1) if prev else 0) * np.exp(-t * 55)); f = f * (1 + .006 * np.sin(2 * np.pi * 6 * t))
    x = sum(2 * ((np.cumsum(f * k) / SR) % 1) - 1 for k in (.994, 1, 1.007)) + .8 * np.sign(np.sin(2 * np.pi * np.cumsum(f / 2) / SR))
    return fade(np.tanh(filt(x, 4200) * .8) * (.35 + .65 * np.exp(-t * 6)), .004, .03)


def growl(m, d=.3):
    """Overdriven funk bass: the low sine stays clean, the grit sits on top so phones can play it."""
    t = tt(d); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-t * 40))) / SR
    grit = filt(np.tanh(9 * np.sin(ph) + 3 * np.sin(2 * ph)), [150, 2600], "band")
    return fade((np.sin(ph) + .55 * grit) * np.exp(-t * 3), .002, .04)


def tom(m): t = tt(.2); return fade(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .8 * np.exp(-t * 40))) / SR)) * np.exp(-t * 16), .001)


def chop(m, d=.16):
    """Sung 'eh' chop: a saw through vowel formants."""
    t = tt(d); src = 2 * ((np.cumsum(hz(m) * (1 + .1 * np.exp(-t * 30))) / SR) % 1) - 1
    return fade(sum(filt(src, [f * .88, f * 1.12], "band") * a for f, a in ((530, 1.5), (1840, 1), (2480, .6))) * np.exp(-t * 6), .008, .03)


def motif(t0, c, play, gain, up=0, pan=0.0):
    prev = None
    for h, m in zip(HITS, MOTIF[c]): put("music", t0 + h * S, play(m + up, prev), gain, pan); prev = m + up


def beat(t0, c, full=True, stop=16):
    root = ROOT[c] + (12 if ROOT[c] < 33 else 0)
    for h in (0, 3, 6, 10, 12):
        if h < stop: put("drums", t0 + h * S, kick(), .66 if h in (0, 6, 12) else .42)
    for h in (4, 7, 12, 15) if full else (4, 12):
        if h < stop: put("drums", t0 + h * S, clap(), .5 if h in (4, 12) else .26)
    for h, m in ((3, 50), (6, 55), (11, 50), (14, 57)):
        if full and h < stop: put("drums", t0 + h * S, tom(m), .26, .3)
    for h in range(0, 16, 2 if not full else 1):
        if h < stop: put("drums", t0 + h * S, hat(), (.1, .05, .17, .05)[h % 4], -.25)
    for h in HITS:
        if h < stop: put("music", t0 + h * S, growl(root), .27 if full else .22)


# 0-4 s: the hook, bouncy from the first frame
for b, c in enumerate(("Am", "F")):
    beat(b * 2, c, False); put("music", b * 2, pad(CH[c], 2.2, 1300), .16)
    motif(b * 2, c, lambda m, p: cowbell(m + 12, .3), .5, 0, .1); motif(b * 2, c, lambda m, p: keys(m, .6), .32)
# 4-8 s: the rival. Half-time, low and mocking
r = filt(noise(4.4), [700, 7000], "band"); put("fx", 3.9, fade(r, .3, .3), .05)
for b, c in enumerate(("Am", "F")):
    t0 = 4 + b * 2; put("music", t0, pad([m - 12 for m in CH[c]], 2.3, 600), .32); motif(t0, c, lambda m, p: lead(m, .3, p), .24, -12)
    for h in (0, 6): put("drums", t0 + h * S, kick(), .8); put("music", t0 + h * S, growl(ROOT[c] + (12 if ROOT[c] < 33 else 0), .6), .42)
    put("drums", t0 + 8 * S, clap(), .5)
    for h in range(0, 16, 2): put("drums", t0 + h * S, hat(), .09)
# 8-14 s: the gift. The same motif, slow, on piano and strings
slow = [(0, 76, 81), (1, 74, 77), (1.5, 72, 76), (2, 72, 69), (3, 74, 77), (3.5, 72, 76), (4, 76, 79), (4.75, 79, 84), (5.25, 76, 79)]
for b, c in enumerate(("Am", "F", "C")):
    put("music", 8 + b * 2, pad(CH[c], 2.7, 1500), .3); put("music", 8 + b * 2, pad([m + 12 for m in CH[c]], 2.7, 2200), .12); put("music", 8 + b * 2, keys(ROOT[c] + 12, 2.4), .3)
    for i in range(8): put("music", 8 + b * 2 + i * .25, keys(CH[c][(0, 1, 2, 1, 0, 1, 2, 1)[i]], 1, .5), .13, (-1) ** i * .35)
for t, m, h in slow: put("music", 8 + t, keys(m, 2, .8), .32); put("music", 8 + t, keys(h, 1.8, .4), .12, .2)
# 14-16 s: he gives up. Two bare chords, then the riser
put("music", 14, pad(CH["Dm"], 1.6, 700), .3); put("music", 14, keys(62, 2, .5), .4); put("music", 14, keys(65, 2, .5), .3); put("music", 14.75, keys(60, 1.4, .5), .35)
k = np.linspace(0, 1, SR); put("fx", 15, filt(noise(1), [500, 6000], "band") * k ** 3, .22)
for i in range(8): put("drums", 15.25 + i * (.75 / 8), clap(), .08 + .04 * i)
# 16-28 s: the drop
for b, c in enumerate(("Am", "F", "C", "G", "Am", "F")):
    t0 = 16 + b * 2; stop = 12 if b == 5 else 16
    beat(t0, c, True, stop); put("music", t0, pad([m + 12 for m in CH[c]], 2.2 if stop == 16 else 1.6, 2400), .15)
    prev = None
    for h, m in zip(HITS, MOTIF[c]):
        if h < stop: put("music", t0 + h * S, lead(m, .3, prev), .42); put("music", t0 + h * S, cowbell(m + 12, .26), .3, .2); prev = m
    for h in (2, 5, 10, 13):
        if h < stop: put("music", t0 + h * S, chop(57 if h < 8 else 60), .8, -.3)
put("music", 27.5, growl(33, .5), .5); put("music", 27.5, lead(69, .4), .2); put("drums", 27.5, kick(), .9); put("drums", 27.5, clap(), .5)

# --- effects on the picture
thud(0); pop(2.3)
for i in range(12): step(.2 + i * .3, .1, (-1) ** i * .4)
for c in (4, 8, 14, 20): whoosh(c)
pop(4.9, .6); thud(4.9)
for i in range(7): ha(6.2 + i * .2, 190 - 9 * (i % 3) - 4 * i)
pop(8.25); [step(8.15 + i * .2, .1, -.5) for i in range(6)]
pop(9.55, 1.2); pop(11.1); ding(11.55, 84, .26); [ding(12.2 + i * .22, 88 + 3 * (i % 2), .06) for i in range(5)]
pop(14.25, .7); thud(15.55); pop(15.95, 1.4); thud(16)
for i in range(46): step(15.8 + i * .032 + rnd.random() * .02, .16, rnd.uniform(-.8, .2))
crowd = filt(noise(3.4), [500, 2600], "band") * (1 + .35 * np.sin(2 * np.pi * 5.5 * tt(3.4))); put("fx", 17, fade(crowd, .5, .9), .09)
last = -1
for i in range(180):  # register ticks follow the counter: 1000 * k^2.2 between 16.8 and 19.8 s
    t = 16.8 + i / 60; n = int(1000 * ((t - 16.8) / 3) ** 2.2) // 25
    if n != last: last = n; x = tt(.035); put("fx", t, fade(np.sin(2 * np.pi * 2300 * x) * np.exp(-x * 120), .001), .1, .4)
ding(19.8, 91, .3); pop(20.15); pop(21.1, 1.2); pop(22.45); ding(22.85, 84, .26); pop(24.05, .8); thud(24.05); ding(24.1, 91, .16)

if "--no-music" in sys.argv:  # effects only, for adding a licensed track in the YouTube app
    bus["music"][:] = 0; bus["drums"][:] = 0

# --- mix: room, side-chain, limiter
ir = noise(1.3) * np.exp(-tt(1.3) * 5.5); ir = filt(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = np.stack([fftconvolve(bus["music"][:, c] + .5 * bus["fx"][:, c], np.roll(ir, 300 * c))[:N] for c in (0, 1)], 1)
duck = np.ones(N)
for i in range(23):
    a = int((16 + i * .5) * SR); d = tt(.3); duck[a:a + len(d)] = np.minimum(duck[a:a + len(d)], 1 - .45 * np.exp(-d * 11))
mix = (bus["music"] + .22 * wet) * duck[:, None] + bus["drums"] + bus["fx"]
mix = np.stack([filt(mix[:, c], 28, "high") for c in (0, 1)], 1)
mix = np.tanh(mix * (.8 if "--no-music" in sys.argv else 1.35)); mix[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR))[:, None]
mix *= (.5 if "--no-music" in sys.argv else .89) / np.abs(mix).max()
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
