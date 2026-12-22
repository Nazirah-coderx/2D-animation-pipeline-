"""Sound design and final mix. Everything is synthesised here, so there is nothing
to license: a soft ambient pad, sea, wind, rain and the effects each shot asks for.

    python3 cutout/sound.py cutout/story/<id>.json cutout/audio/<id> shots.json mix.wav
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 48000
TARGET_LUFS = -14.2
story = json.loads(Path(sys.argv[1]).read_text())
audio_dir, info = Path(sys.argv[2]), json.loads(Path(sys.argv[3]).read_text())
out = Path(sys.argv[4])
DUR = info["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(1900)
T = np.arange(N) / SR


def filt(x, kind, freq, order=2):
    return sosfilt(butter(order, freq, kind, fs=SR, output="sos"), x)


def noise(n):
    return rng.standard_normal(n)


def norm(x, peak=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def rms_to(x, level):
    return x * level / (np.sqrt(np.mean(x ** 2)) + 1e-9)


def reverb(stereo, seconds=3.0, wet=0.35):
    """Smooth hall: convolution with decaying noise, a different tail per ear."""
    t = np.arange(int(seconds * SR)) / SR
    outp = np.zeros_like(stereo)
    for ch in range(2):
        ir = filt(noise(len(t)), "lowpass", 3200) * np.exp(-t * 6.9 / seconds)
        ir[: int(.02 * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        tail = fftconvolve(stereo[:, ch], ir)[: len(stereo)]
        outp[:, ch] = stereo[:, ch] * (1 - wet) + tail * wet
    return outp


def place(buf, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(N, i + len(x))
    if j <= i:
        return
    buf[i:j, 0] += x[: j - i] * gain * min(1, 1 - pan)
    buf[i:j, 1] += x[: j - i] * gain * min(1, 1 + pan)


def smooth_gain(want, attack, release):
    """Follow a wanted gain curve without ever bending the waveform itself: drop
    ahead of a peak, recover slowly after it."""
    look = int(attack * SR)
    floor = minimum_filter1d(want, 2 * look + 1)
    up = 1 - np.exp(-1 / (release * SR))
    g, held = np.empty_like(floor), 1.0
    for i, v in enumerate(floor.tolist()):
        held = v if v < held else held + (v - held) * up
        g[i] = held
    return uniform_filter1d(g, look)


def compress(x, threshold, ratio):
    level = np.sqrt(uniform_filter1d(x ** 2, int(.012 * SR)) + 1e-12)
    want = np.minimum(1, (level / threshold) ** (1 / ratio - 1))
    return x * smooth_gain(want, .006, .16)


def limit(stereo, ceiling):
    peak = np.max(np.abs(stereo), axis=1)
    return stereo * smooth_gain(np.minimum(1, ceiling / (peak + 1e-12)), .004, .09)[:, None]


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


# --- the soft ambient bed: slow warm chords that melt into one another -------
def ambient_pad(chords, hold=9.5, overlap=4.0):
    pad = np.zeros((N, 2))
    k, at = 0, -1.0
    while at < DUR:
        n = int((hold + overlap) * SR)
        t = np.arange(n) / SR
        env = np.sin(np.pi / 2 * np.clip(t / overlap, 0, 1)) ** 2 * np.sin(np.pi / 2 * np.clip((hold + overlap - t) / overlap, 0, 1)) ** 2
        chord = chords[k % len(chords)]
        for ch in range(2):
            x = np.zeros(n)
            for v, m in enumerate([chord[0] - 12] + chord):
                f = hz(m)
                breathe = .75 + .25 * np.sin(2 * np.pi * (.07 + .023 * v) * t + v * 1.7 + ch * 2.1)
                for det in (-.32, 0.0, .37):
                    ph = 2 * np.pi * (f + det * (1 + .25 * ch)) * t + rng.uniform(0, 6.28)
                    x += (np.sin(ph) + .13 * np.sin(2 * ph) + .035 * np.sin(3 * ph)) * breathe / (1 + .35 * v)
            x = filt(x * env, "lowpass", 1700)
            i = int(max(0, at) * SR)
            off = int(max(0, -at) * SR)
            j = min(N, i + n - off)
            if j > i:
                pad[i:j, ch] += x[off: off + j - i]
        k += 1
        at += hold
    # airy shimmer high above the chords
    for ch in range(2):
        air = filt(noise(N), "bandpass", [2400, 5200])
        pad[:, ch] += rms_to(air, 1) * .02 * (.5 + .5 * np.sin(2 * np.pi * T / 11.7 + ch * 2.4))
    return reverb(pad, 3.6, .5)


def chime(m, dur=4.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (.9 + k * .8)) / k ** 1.6 for k in (1, 2.0, 3.01)) * np.minimum(1, t / .03)


def groove(chords, bpm, hold=9.5):
    """A light walking pizzicato bass, soft shaker and offbeat chord plinks: comedy-sketch music."""
    out = np.zeros((N, 2))
    beat = 60 / bpm
    for k, at in enumerate(np.arange(0, DUR, beat)):
        chord = chords[int(max(0, at + 1) / hold) % len(chords)]
        i = int(at * SR)
        if k % 2 == 0:
            tn = np.arange(int(.38 * SR)) / SR
            m = chord[0] - 12 + (7 if k % 8 == 6 else 0)
            b = (np.sin(2 * np.pi * hz(m) * tn) + .3 * np.sin(2 * np.pi * hz(m) * 2 * tn)) * np.exp(-tn * 9) * np.minimum(1, tn / .004)
            place(out, b, at, .9, -.1)
        h = filt(noise(int(.05 * SR)), "highpass", 6500) * np.exp(-np.arange(int(.05 * SR)) / (.012 * SR))
        place(out, h, at + (beat / 2 if k % 2 else 0), .12 + .06 * (k % 2), .3)
        if k % 4 in (1, 3):
            tn = np.arange(int(.3 * SR)) / SR
            for mm in chord[1:]:
                pl = np.sin(2 * np.pi * hz(mm + 12) * tn) * np.exp(-tn * 11) + .25 * np.sin(2 * np.pi * hz(mm + 24) * tn) * np.exp(-tn * 18)
                place(out, pl, at + beat / 2, .14, rng.uniform(-.4, .4))
    return reverb(out, 1.2, .18)


music = rms_to(ambient_pad(story["ambient"]["chords"]), .036)
notes = np.zeros((N, 2))
chords = story["ambient"]["chords"]
for k, at in enumerate(np.arange(1.2, DUR - 3, 6.3)):
    chord = chords[int((at + 1) / 9.5) % len(chords)]
    place(notes, chime(chord[(k * 3) % len(chord)] + 12), at, .018, rng.uniform(-.5, .5))
music += reverb(notes, 3.5, .55)
if False and story["ambient"].get("groove"):  # owner: no beat/groove bed, pad only
    music += rms_to(groove(story["ambient"]["chords"], story["ambient"]["groove"]), .03)

# --- nature: sea, wind and rain follow the shot on screen --------------------
def follow(key, soften=.5):
    pts = []
    for s in info["shots"]:
        pts += [(s["start"] + .25, s[key]), (max(s["start"] + .26, s["end"] - .25), s[key])]
    t, v = zip(*pts)
    return np.interp(T, t, v)


sea_v, rain_v = follow("sea"), follow("rain")
nature = np.zeros((N, 2))
for ch in range(2):
    low = rms_to(filt(noise(N), "lowpass", 380), 1)
    mid = rms_to(filt(noise(N), "bandpass", [320, 1300]), 1)
    swell = .5 + .5 * np.sin(2 * np.pi * T / 6.4 + ch * 1.1) ** 2
    wind = rms_to(filt(noise(N), "bandpass", [220, 560]), 1) * (.6 + .4 * np.sin(2 * np.pi * T / 8.3 + ch))
    drops = rms_to(filt(noise(N), "bandpass", [1800, 6500]), 1)
    nature[:, ch] = (low * .7 * swell + mid * .22 * swell ** 3) * sea_v * .021 + wind * sea_v * .004 + drops * rain_v * .0065


# --- effects -----------------------------------------------------------------
def thunder(_=0, dur=3.4):
    t = np.arange(int(dur * SR)) / SR
    crack = filt(noise(len(t)), "bandpass", [400, 2800]) * np.exp(-t * 9)
    roll = filt(noise(len(t)), "lowpass", 170, 3) * np.exp(-t * 1.1) * (1 + .5 * np.sin(2 * np.pi * 5.5 * t))
    return norm(norm(crack) * .35 + norm(roll)) * np.minimum(1, t / .02)


def hit(_=0, freq=64, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    boom = np.sin(2 * np.pi * np.cumsum(freq * np.exp(-t * 3) + 28) / SR) * np.exp(-t * 2.8)
    return norm(boom + .15 * filt(noise(len(t)), "lowpass", 450) * np.exp(-t * 14)) * np.minimum(1, t / .008)


def thud(_=0):
    return hit(freq=110, dur=.5)


def whoosh(_=0, dur=.7):
    t = np.arange(int(dur * SR)) / SR
    return norm(filt(noise(len(t)), "bandpass", [260, 1900])) * np.sin(np.pi * t / dur) ** 2.5


def step(_=0, band=(200, 1300), decay=45):
    t = np.arange(int(.22 * SR)) / SR
    return norm(np.sin(2 * np.pi * 90 * t) * np.exp(-t * 38) + norm(filt(noise(len(t)), "bandpass", band)) * np.exp(-t * decay) * .55)


def splash(_=0):
    return step(band=(500, 3200), decay=22)


def wood(_=0):
    t = np.arange(int(.3 * SR)) / SR
    return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(176, 24), (283, 34), (410, 50)]) + .3 * filt(noise(len(t)), "bandpass", [600, 2200]) * np.exp(-t * 60))


def creak(_=0, dur=1.1):
    t = np.arange(int(dur * SR)) / SR
    f = 160 + 80 * t + 22 * np.sin(2 * np.pi * 7 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return norm(filt(saw * (noise(len(t)) * .2 + 1), "bandpass", [320, 1400])) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2


def crash(_=0):
    t = np.arange(int(2.8 * SR)) / SR
    x = norm(filt(noise(len(t)), "lowpass", 2000)) * np.minimum(1, t / .14) * np.exp(-t * 1.7)
    return norm(x + hit(freq=52, dur=2.8) * .6)


def clunk(_=0):
    t = np.arange(int(.9 * SR)) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t * 5) + 40) / SR) * np.exp(-t * 5) + .5 * filt(noise(len(t)), "bandpass", [900, 2600]) * np.exp(-t * 55))


def shimmer(_=0):
    x = np.zeros(int(4.5 * SR))
    for k, m in enumerate([74, 81, 86, 88, 93]):
        c = chime(m, 3.6)
        i = int(k * .17 * SR)
        x[i:i + len(c)] += c * (1 - k * .12)
    return norm(x)


def rise(length):
    t = np.arange(int(length * SR)) / SR
    return norm(filt(noise(len(t)), "lowpass", 700)) * (t / length) ** 2.4


def heart(length):
    x = np.zeros(int((length + 1) * SR))
    beat = hit(freq=48, dur=.45)
    for at in np.arange(0, length, .72):
        for off, g in ((0, 1), (.19, .6)):
            i = int((at + off) * SR)
            x[i:i + len(beat)] += beat[: len(x) - i] * g
    return norm(x)


def wash(length):
    t = np.arange(int(length * SR)) / SR
    return norm(filt(noise(len(t)), "bandpass", [200, 1100])) * (.55 + .45 * np.sin(2 * np.pi * t / 1.7)) * np.sin(np.pi * t / length) ** .6


def drip(_=0):
    t = np.arange(int(.35 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(700 + 900 * np.minimum(1, t * 14)) / SR) * np.exp(-t * 22)


def scratch(length):
    t = np.arange(int(length * SR)) / SR
    gate = (np.sin(2 * np.pi * 5.3 * t) > -.2) * (.6 + .4 * np.sin(2 * np.pi * 13 * t))
    return norm(filt(noise(len(t)), "bandpass", [2200, 6000])) * filt(gate.astype(float), "lowpass", 40)


def pour(length):
    """Seed running from a bag: a dense patter of tiny hard grains."""
    n = int(length * SR)
    x = np.zeros(n + 600)
    tick = filt(noise(480), "highpass", 2600) * np.exp(-np.arange(480) / 70)
    for i in rng.integers(0, max(1, n), int(length * 420)):
        x[i:i + 480] += tick * rng.uniform(.2, 1)
    return norm(x[:n]) * np.sin(np.pi * np.arange(n) / n) ** .5


def crackle(length):
    n = int(length * SR)
    x = rms_to(filt(noise(n), "lowpass", 600), .03)
    snap = filt(noise(900), "bandpass", [900, 4200]) * np.exp(-np.arange(900) / 90)
    for i in rng.integers(0, max(1, n - 900), int(length * 14)):
        x[i:i + 900] += snap * rng.uniform(.05, .6) ** 2 * 1.6
    return norm(x) * np.sin(np.pi * np.arange(n) / n) ** .4


def birds(length):
    n = int(length * SR)
    x = np.zeros(n)
    for at in np.arange(.05, length - .3, .47):
        t = np.arange(int(rng.uniform(.07, .13) * SR)) / SR
        f = rng.uniform(2600, 3900) + rng.uniform(-9000, 9000) * t
        chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 2
        i = int((at + rng.uniform(0, .15)) * SR)
        x[i:i + len(chirp)] += chirp[: max(0, n - i)]
    return norm(x)


# --- comedy and drama effects ---------------------------------------------------
def pop(_=0):
    t = np.arange(int(.14 * SR)) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(260 + 1500 * np.exp(-t * 40)) / SR) * np.exp(-t * 28))


def ding(_=0):
    t = np.arange(int(1.6 * SR)) / SR
    return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(1319, 3.2, 1), (2637, 5, .35), (3951, 9, .15)]) * np.minimum(1, t / .003))


def cashreg(_=0):
    """ka-ching: drawer clunk + ratchet then the bell."""
    x = np.zeros(int(1.9 * SR))
    d = noise(int(.12 * SR))
    d = filt(d, "lowpass", 900) * np.exp(-np.arange(len(d)) / SR * 40) * 1.2
    x[:len(d)] += d
    for i, at in enumerate((.02, .05, .08, .11, .14)):
        k = key()
        j = int(at * SR)
        x[j:j + len(k)] += k * .35
    t = np.arange(int(1.6 * SR)) / SR
    bell = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dd) * a for f, dd, a in [(2093, 4.2, 1), (3136, 6, .5), (4186, 9, .3), (5274, 14, .15)]) * np.minimum(1, t / .002)
    j = int(.16 * SR)
    x[j:j + len(bell)] += bell * .9
    return norm(x)


def trolley(length=1.6):
    """shopping trolley rolling: gritty rumble that wobbles, plus wheel clacks and a rattly basket."""
    n = int(length * SR)
    t = np.arange(n) / SR
    r = filt(noise(n), "bandpass", [140, 900]) * (.55 + .45 * np.sin(2 * np.pi * 7.5 * t))
    r += .4 * filt(noise(n), "bandpass", [2200, 5200]) * (.5 + .5 * np.sin(2 * np.pi * 11 * t + 1.3)) ** 3
    x = r * np.minimum(1, t / .08) * np.minimum(1, (length - t) / .25)
    for at in np.arange(.12, length - .1, .31):
        k = int(at * SR)
        c = filt(noise(int(.05 * SR)), "bandpass", [700, 2400]) * np.exp(-np.arange(int(.05 * SR)) / SR * 90)
        x[k:k + len(c)] += c * .8
    return norm(x)


def clink(_=0):
    t = np.arange(int(.5 * SR)) / SR
    return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(3140, 22, 1), (4720, 30, .7), (6310, 46, .5), (7900, 70, .3)]) * np.minimum(1, t / .0015))


def boing(_=0):
    t = np.arange(int(.9 * SR)) / SR
    f = 150 + 330 * np.exp(-t * 3.3) * (.55 + .45 * np.cos(2 * np.pi * 5.2 * t))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)) * np.minimum(1, t / .004)


def bonk(_=0):
    t = np.arange(int(.35 * SR)) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(260 * np.exp(-t * 9) + 110) / SR) * np.exp(-t * 14) + .35 * filt(noise(len(t)), "bandpass", [500, 1800]) * np.exp(-t * 70))


def gulp(_=0):
    t = np.arange(int(.38 * SR)) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(380 * np.exp(-t * 6) + 90) / SR) * np.exp(-t * 7) * (1 + .5 * np.sin(2 * np.pi * 22 * t)))


def wah(_=0):
    """Sad trombone: three falling notes and a long, wobbling last one."""
    notes, out = [(233, .38), (220, .38), (208, .38), (196, 1.2)], []
    for k, (f0, dur) in enumerate(notes):
        t = np.arange(int(dur * SR)) / SR
        vib = 1 + (.012 * np.sin(2 * np.pi * 5.5 * t) if k == 3 else 0)
        f = f0 * vib * (1 - .06 * (t / dur) ** 2 * (k == 3))
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        bright = 700 + 900 * np.sin(np.pi * np.clip(t / dur, 0, 1))
        x = sosfilt(butter(2, 1400, "lowpass", fs=SR, output="sos"), saw) * np.minimum(1, t / .03) * np.exp(-np.clip(t - dur * .7, 0, None) * 6)
        out.append(x)
    return norm(np.concatenate(out))


def sting(_=0):
    """A dramatic stab: a tight minor cluster, hard attack, quick fade."""
    t = np.arange(int(1.5 * SR)) / SR
    x = np.zeros(len(t))
    for m in (50, 57, 62, 65, 69):
        for det in (-.4, .4):
            saw = 2 * (((hz(m) + det) * t) % 1) - 1
            x += saw
    x = filt(x, "lowpass", 2600) * np.exp(-t * 3.4) * np.minimum(1, t / .004)
    return norm(x + .5 * hit(freq=70, dur=1.5)[: len(t)])


def tick(_=0):
    t = np.arange(int(.06 * SR)) / SR
    return norm(filt(noise(len(t)), "bandpass", [1800, 5200]) * np.exp(-t * 120))


# --- cinematic hits, cartoon voices and foley --------------------------------------
def duum(_=0):
    """The big 'DUUUMM': a sub sweep, a body thump, a noise slam and a long dark tail."""
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-t * 7)) / SR) * np.exp(-t * 1.25)
    body = np.sin(2 * np.pi * np.cumsum(92 + 90 * np.exp(-t * 9)) / SR) * np.exp(-t * 3.2)
    slam = filt(noise(n), "bandpass", [90, 1800]) * np.exp(-t * 14)
    tail = filt(noise(n), "lowpass", 240) * np.exp(-t * 1.5) * .35
    return norm(sub * 1.0 + body * .7 + slam * .55 + tail) * np.minimum(1, t / .004)


def bassdrop(_=0):
    t = np.arange(int(1.8 * SR)) / SR
    f = 28 + 140 * np.exp(-t * 3.2)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5)) * np.minimum(1, t / .01)


def boomsus(_=0):
    """Suspense boom: a slow swell that lands on a low hit."""
    n = int(2.6 * SR)
    t = np.arange(n) / SR
    swell = filt(noise(n), "lowpass", 420, 3) * (t / 1.1).clip(0, 1) ** 2.2 * (t < 1.1)
    k = int(1.1 * SR)
    land = np.zeros(n)
    h = hit(freq=52, dur=1.5)
    land[k:k + len(h)] += h[: n - k]
    return norm(norm(swell) * .55 + land)


def swell(length):
    t = np.arange(int(length * SR)) / SR
    return norm(filt(noise(len(t)), "highpass", 1800)) * (t / length) ** 3 * np.minimum(1, (length - t) / .02 + .0)


def slidewhistle(length=.7):
    t = np.arange(int(length * SR)) / SR
    f = 420 + 1500 * (t / length) ** 1.3
    return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + .01 * np.sin(2 * np.pi * 9 * t))) / SR)) * np.sin(np.pi * np.clip(t / length, 0, 1)) ** .5 * np.minimum(1, t / .01)


def bwomp(_=0):
    out = []
    for f0, dur in ((196, .22), (147, .5)):
        t = np.arange(int(dur * SR)) / SR
        saw = 2 * ((np.cumsum(f0 * (1 - .12 * t / dur)) / SR) % 1) - 1
        out.append(filt(saw, "lowpass", 900) * np.minimum(1, t / .015) * np.exp(-np.clip(t - dur * .55, 0, None) * 9))
    return norm(np.concatenate(out))


def squeak(_=0):
    t = np.arange(int(.2 * SR)) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(1700 + 900 * t / .2 + 80 * np.sin(2 * np.pi * 30 * t)) / SR) * np.sin(np.pi * t / .2) ** .6)


def gasp(_=0):
    t = np.arange(int(.42 * SR)) / SR
    env = np.sin(np.pi * np.clip(t / .42, 0, 1)) ** 1.6 * (1 + .4 * (t / .42))
    return norm(filt(noise(len(t)), "bandpass", [700, 3400]) * env)


def key(_=0):
    t = np.arange(int(.09 * SR)) / SR
    return norm(filt(noise(len(t)), "bandpass", [2200, 6500]) * np.exp(-t * 90) + .5 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 120))


def knock(_=0):
    x = np.zeros(int(.8 * SR))
    for at in (0, .18, .36):
        w = wood()
        i = int(at * SR)
        x[i:i + len(w)] += w * .9
    return norm(x)


def rimshot(_=0):
    x = np.zeros(int(1.6 * SR))
    for at, kind in ((0, "k"), (.22, "s"), (.44, "c")):
        n = int(1.0 * SR) if kind == "c" else int(.25 * SR)
        t = np.arange(n) / SR
        if kind == "k":
            h = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 14)
        elif kind == "s":
            h = filt(noise(n), "bandpass", [1200, 6000]) * np.exp(-t * 24) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .6
        else:
            h = filt(noise(n), "highpass", 4500) * np.exp(-t * 4.5)
        i = int(at * SR)
        x[i:i + n] += norm(h) * (.7 if kind == "c" else 1)
    return norm(x)


def zap(_=0):
    t = np.arange(int(.35 * SR)) / SR
    saw = 2 * ((np.cumsum(2400 * np.exp(-t * 11) + 180) / SR) % 1) - 1
    return norm(filt(saw, "lowpass", 5000)) * np.exp(-t * 7)


def sparkle(_=0):
    x = np.zeros(int(1.6 * SR))
    for k, m in enumerate((84, 88, 91, 96)):
        c = chime(m, 1.2)
        i = int(k * .07 * SR)
        x[i:i + len(c)] += c * (1 - k * .15)
    return norm(x)


MUTED = {'wah', 'bwomp'}  # owner: no 'loser' / sad-trombone sounds
EFFECTS = {f.__name__: f for f in (pour, crackle, birds, thunder, hit, thud, whoosh, step, splash, wood, creak, crash, clunk, shimmer, rise, heart, wash, drip, scratch, pop, ding, clink, boing, bonk, gulp, wah, sting, tick, duum, bassdrop, boomsus, swell, slidewhistle, bwomp, squeak, gasp, key, knock, rimshot, zap, sparkle, cashreg, trolley)}
sfx = np.zeros((N, 2))
for shot in info["shots"]:
    for name, at, gain, pan, length in shot["cues"]:
        if name in MUTED:
            continue
        place(sfx, EFFECTS[name](length) if length else EFFECTS[name](), at, gain * .62, pan)
sfx = reverb(sfx, 2.2, .22)

# --- mix: the narrator in front, everything else gently ducked ---------------
rate, voice = wavfile.read(audio_dir / "voice.wav")
voice = resample_poly(voice.astype(np.float64) / 32768, SR, rate)
voice = filt(voice, "highpass", 65)
# Kokoro's vocoder adds a hard-edged hiss plateau from about 6 to 10 kHz that turns harsh
# as each sentence dies away: roll it off, and tame what is left of the sibilance
voice = sosfilt(butter(6, 7600, "lowpass", fs=SR, output="sos"), voice)
voice = voice + .28 * sosfilt(butter(2, [2200, 4200], 'bandpass', fs=SR, output='sos'), voice)  # presence: a brighter, more alive read
_hi = sosfilt(butter(2, 4800, "highpass", fs=SR, output="sos"), voice)
_env = np.clip(uniform_filter1d(np.abs(_hi), int(SR * .012)) / (uniform_filter1d(np.abs(voice), int(SR * .012)) + 1e-6), 0, 1)
voice = voice - _hi * np.clip((_env - .35) * 1.2, 0, .55)  # de-ess only where the top end dominates
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
env = filt(np.abs(voice), "lowpass", 5, 1)
speech = env > .01
voice *= .13 / (np.sqrt(np.mean(voice[speech] ** 2)) + 1e-9)
voice = compress(voice, .17, 2.2)  # level control only: no clipping or saturation on the narrator
voice_st = np.stack([voice, voice], 1)  # dry and centred: no room or echo on the narrator
env = np.clip(filt(np.abs(voice), "lowpass", 2.2, 1), 0, None)
duck = 1 - .5 * np.clip(env / (np.percentile(env, 75) + 1e-9), 0, 1)
bed = (music + nature) * duck[:, None]
# music and effects are limited on their own bus first, so a big hit never makes the limiter pump the narrator
bus = limit(bed + sfx * (.65 + .35 * duck[:, None]), .55)
mix = bus + voice_st
fade = np.clip((DUR - T) / 1.4, 0, 1) * np.clip(T / .3, 0, 1)
mix *= fade[:, None]
out.parent.mkdir(parents=True, exist_ok=True)
save = lambda x: wavfile.write(out, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
# same loudness for every narrator and pace: limit the peaks, measure, and correct the level
CEILING = .76  # leaves headroom for the AAC encoder
gain = 1.6
for _ in range(4):
    final = limit(mix * gain, CEILING)
    save(final)
    report = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(out), "-af", "ebur128", "-f", "null", "-"],
                            capture_output=True, text=True, check=True).stderr
    loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])
    if abs(TARGET_LUFS - loudness) < .15:
        break
    gain *= 10 ** ((TARGET_LUFS - loudness) / 20)
reduced = 20 * np.log10(np.max(np.abs(final), axis=1) / (np.max(np.abs(mix * gain), axis=1) + 1e-9) + 1e-9)
print(f"loudness {loudness} LUFS | peaks held back more than 3 dB on {100 * np.mean(reduced[speech] < -3):.2f}% of speech")
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print(f"voice {db(voice_st[speech]):.1f} dB | ambient+nature under voice {db(bed[speech]):.1f} dB | effects {db(sfx):.1f} dB")
