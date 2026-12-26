"""Shared instruments and effects for the shorts, synthesised with NumPy (no samples)."""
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


def master(out, track):
    """Write the effects bus to `out`, over the supplied music track if that file exists."""
    mix = bus["fx"].copy()
    if track.exists():
        sr, m = wavfile.read(track); assert sr == SR and m.ndim == 2, "music must be 44.1 kHz stereo"
        m = m[:N] / 32768; mix[: len(m)] = mix[: len(m)] * .75 + m / np.abs(m).max() * .8
    mix = np.tanh(mix); mix[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR))[:, None]
    mix *= (.89 if track.exists() else .7) / np.abs(mix).max()
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
