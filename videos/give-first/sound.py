"""Original score and sound effects for "Give first", synthesised from scratch (no samples).
Usage: python3 sound.py out.wav [--no-music]   90 BPM slowed funk in D minor: one beat = 2/3 s, so every cut (4, 8, 14, 16, 20 s) falls on a beat."""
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



# --- score: one motif in the 3-3-2 rhythm of Brazilian funk, slowed down, retold in the mood of each scene
BAR = 8 / 3
S = BAR / 16
CH = {"Dm": (62, 65, 69), "Bb": (58, 62, 65), "F": (60, 65, 69), "C": (60, 64, 67), "Gm": (58, 62, 67)}
ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36}
MOTIF = {"Dm": (69, 69, 67, 65, 67, 69), "Bb": (65, 65, 62, 65, 67, 65), "F": (69, 72, 69, 67, 65, 67), "C": (64, 67, 64, 60, 62, 64)}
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


def sub808(m, d=.62):
    """Long slowed 808: a deep tail with enough drive to survive a phone speaker."""
    t = tt(d); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + 1.8 * np.exp(-t * 35))) / SR
    grit = filt(np.tanh(8 * np.sin(ph)), [180, 2200], "band")
    return fade((np.tanh(1.8 * np.sin(ph)) + .5 * grit * np.exp(-t * 3)) * np.exp(-t * 1.6), .002, .08)


def section(t):
    return "hook" if t < 4 else "rival" if t < 8 else "gift" if t < 14 else "quit" if t < 16 else "drop"


CHORDS = ("Dm", "Bb", "Dm", "Dm", "Bb", None, "Dm", "Bb", "F", "C", "Dm")
for b, c in enumerate(CHORDS):
    if not c: continue
    prev = None
    for h in range(16):
        t = b * BAR + h * S + 1e-6; part = section(t)
        if part in ("gift", "quit") or t > 27.2: prev = None; continue
        drop, dark = part == "drop", part == "rival"
        if h in (0, 6, 10) or drop and h == 3: put("drums", t, kick(), .72 if h != 3 else .4)
        if h in (4, 12) or drop and h in (7, 15): put("drums", t, clap(), .55 if h in (4, 12) else .26)
        if drop and h in (3, 6, 11, 14): put("drums", t, tom(48 + h % 4 * 3), .28, .3)
        if h % 2 == 0 or drop: put("drums", t, hat(.07 if h % 4 == 2 else .05), (.12, .05, .2, .05)[h % 4], -.25)
        if h in HITS:
            m = MOTIF[c][HITS.index(h)]
            put("music", t, sub808(ROOT[c], .5), .34 if drop else .28)
            if drop:
                put("music", t, lead(m, .42, prev), .42); put("music", t, cowbell(m + 12, .34), .34, .2); put("music", t, keys(m + 12, 1.2), .12, -.2)
            elif dark: put("music", t, lead(m - 12, .42, prev), .3); put("music", t, cowbell(m, .3), .16, .2)
            else: put("music", t, cowbell(m + 12, .34), .5, .1); put("music", t, keys(m, .9), .32)
            prev = m if drop else m - 12
        if drop and h in (2, 5, 10, 13): put("music", t, chop(50 if h < 8 else 53, .22), .8, -.3)
# held chords under the beat
for t, d, c, cut, g in ((0, 2.8, "Dm", 1300, .2), (2.667, 1.5, "Bb", 1300, .2), (4, 1.5, "Bb", 600, .3), (5.333, 2.8, "Dm", 600, .32),
                        (16, 2.9, "Dm", 2400, .2), (18.667, 2.9, "Bb", 2400, .2), (21.333, 2.9, "F", 2400, .2), (24, 2.9, "C", 2400, .2)):
    put("music", t, pad(CH[c], d, cut), g)
r = filt(noise(4.4), [700, 7000], "band"); put("fx", 3.9, fade(r, .3, .3), .05)
# 8-14 s: the gift. The same motif on piano and strings, no drums
for t, d, c in ((8, 2.9, "Dm"), (10.667, 2.9, "Bb"), (13.333, .9, "F")):
    put("music", t, pad(CH[c], d, 1500), .32); put("music", t, pad([m + 12 for m in CH[c]], d, 2200), .13); put("music", t, keys(ROOT[c] + 12, 2.4), .3)
    for i in range(2 if d < 1 else 8): put("music", t + i * 2 * S, keys(CH[c][(0, 1, 2, 1, 0, 1, 2, 1)[i]], 1.1, .5), .14, (-1) ** i * .35)
B = 2 / 3
for t, m, h in ((0, 69, 74), (1, 67, 70), (1.5, 65, 69), (2, 65, 62), (3, 67, 70), (4, 65, 69), (5, 69, 74), (5.75, 72, 77), (6.5, 69, 74), (7.5, 67, 70), (8, 69, 72)):
    put("music", 8 + t * B, keys(m, 2, .8), .34); put("music", 8 + t * B, keys(h, 1.8, .4), .12, .2)
# 14-16 s: he gives up. Bare chords, then the riser
put("music", 14, pad(CH["Gm"], 1.6, 700), .3)
for t, m in ((14, 58), (14, 62), (14 + B, 57), (14 + 2 * B, 55)): put("music", t, keys(m, 1.5, .5), .38)
k = np.linspace(0, 1, SR); put("fx", 15, filt(noise(1), [500, 6000], "band") * k ** 3, .22)
for i in range(8): put("drums", 14 + 2 * B + i * B / 8, clap(), .08 + .04 * i)
# last hit, on beat 41
put("music", 27.333, sub808(38, .6), .5); put("music", 27.333, lead(62, .55), .25); put("music", 27.333, keys(74, .6), .2); put("drums", 27.333, kick(), .9); put("drums", 27.333, clap(), .5)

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
ir = noise(1.8) * np.exp(-tt(1.8) * 3.6); ir = filt(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = np.stack([fftconvolve(bus["music"][:, c] + .5 * bus["fx"][:, c], np.roll(ir, 300 * c))[:N] for c in (0, 1)], 1)
duck = np.ones(N)
for i in range(18):
    a = int((16 + i * 2 / 3) * SR); d = tt(.3); duck[a:a + len(d)] = np.minimum(duck[a:a + len(d)], 1 - .45 * np.exp(-d * 11))
mix = (bus["music"] + .22 * wet) * duck[:, None] + bus["drums"] + bus["fx"]
mix = np.stack([filt(mix[:, c], 28, "high") for c in (0, 1)], 1)
mix = np.tanh(mix * (.8 if "--no-music" in sys.argv else 1.35)); mix[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR))[:, None]
mix *= (.5 if "--no-music" in sys.argv else .89) / np.abs(mix).max()
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
