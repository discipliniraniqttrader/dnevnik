# mixkit.py : small synth kit shared by the short mixes. Everything is synthesised here, no samples.
import json, os, subprocess
import numpy as np
R = "/home/user/zenit/remotion"; sr = 48000; r = np.random.default_rng(7)
T = lambda d: np.arange(int(d * sr)) / sr
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, c): return np.fft.irfft(np.fft.rfft(x) / (1 + (np.fft.rfftfreq(len(x), 1 / sr) / c) ** 4), len(x))
def bp(x, a, c): return lp(x, c) - lp(x, a)
nz = lambda d: r.normal(size=int(d * sr))
def boom(f0=52, d=1.1): x = T(d); return np.sin(2 * np.pi * (f0 * x + f0 * .5 * (1 - np.exp(-x * 18)) / 18)) * np.exp(-x * 4.2) + lp(nz(d), 700) * np.exp(-x * 11) * 1.6
def swish(d, a, c): x = np.arange(int(d * sr)) / int(d * sr); return bp(nz(d), a, c) * np.sin(np.pi * x) ** 2
def spark(up=True, d=.7):
    x = T(d); s = np.zeros(len(x)); q = [74, 77, 81, 86, 89, 93]; q = q if up else q[::-1]
    for i, m in enumerate(q): s += np.where(x > i * .06, np.sin(2 * np.pi * hz(m) * x) * np.exp(-(x - i * .06).clip(0) * 9), 0)
    return s / 3
def pop(): x = T(.12); return np.sin(2 * np.pi * (380 * x + 1400 * x ** 2)) * np.exp(-x * 26)
def click(): x = T(.05); return bp(nz(.05), 1800, 9000) * np.exp(-x * 160)
def rev(d=1.0): x = T(d) / d; return bp(nz(d), 300, 5000) * x ** 3
def crowd(d): x = T(d) / d; return bp(nz(d), 350, 2200) * np.sin(np.pi * x) ** .6 * (1 + .3 * np.sin(2 * np.pi * 7 * T(d)))
def fall(d=1.2): x = T(d); return bp(nz(d), 500, 4000) * np.exp(-x * 2.6) * .7 + np.sin(2 * np.pi * (300 * x - 110 * x ** 2)) * np.exp(-x * 3) * .25
def thunder(d=1.6): x = T(d); return bp(nz(d), 60, 900) * np.exp(-x * 2.4) * (1 + .6 * np.sin(2 * np.pi * 9 * x + 3 * np.sin(2 * np.pi * 2.3 * x))) + bp(nz(d), 1500, 9000) * np.exp(-x * 22)
def water(d=1.0, a=350, c=3800): x = T(d); return bp(nz(d), a, c) * np.minimum(1, x / .08) * np.minimum(1, (d - x) / .25).clip(0) * (1 + .35 * lp(nz(d), 14) / .02 * .02)
def splash(d=1.1): x = T(d); return bp(nz(d), 500, 6500) * np.exp(-x * 4) + .5 * np.sin(2 * np.pi * (130 * x + 40 * x * x)) * np.exp(-x * 9)
def bell(m=69, d=1.8): x = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (1.6 + k)) / (i + 1) for i, k in enumerate((1, 2.01, 2.76, 5.4)))
def wail(d=1.0, f0=300, f1=520, dist=2.0):   # a sung scream: harmonics with vibrato
    x = T(d); f = f0 + (f1 - f0) * np.minimum(1, x / (.5 * d)) + 12 * np.sin(2 * np.pi * 6.5 * x); p = 2 * np.pi * np.cumsum(f) / sr
    return lp(np.tanh(dist * sum(np.sin(k * p) / k for k in range(1, 7))), 3200) * np.sin(np.pi * np.minimum(1, x / d)) ** .5
def echoed(s, gap=.17, n=4, k=.55):
    o = np.zeros(len(s) + int(gap * n * sr))
    for i in range(n): a = int(i * gap * sr); o[a:a + len(s)] += s * k ** i
    return o
def knock(f=210): x = T(.12); return np.sin(2 * np.pi * f * x) * np.exp(-x * 38) + bp(nz(.12), 700, 4000) * np.exp(-x * 60) * .7
class Mix:
    def __init__(s, slug, ends=99):
        s.slug = slug; D = json.load(open(f"{R}/data/{slug}_words.json")); s.W = D["words"]; s.dur = D["duration"]; s.N = int(np.ceil(s.dur * 30) / 30 * sr); s.music = np.zeros(s.N); s.fx = np.zeros(s.N); s.duck = np.ones(s.N); s.ids = sorted({w["sent"] for w in s.W})
    def S(s, k): return next((w["s"] for w in s.W if w["sent"] >= k), s.dur)
    def w(s, k, i): q = [x["s"] for x in s.W if x["sent"] == k]; return q[min(i, len(q) - 1)]
    def put(s, b, t, x, g): i = max(0, int(t * sr)); x = x[:max(0, s.N - i)]; b[i:i + len(x)] += g * x
    def score(s, parts, chords, bpm):
        """parts: [(from, to, kind)]  kinds: play, low, sad, chase, wonder, epic, off"""
        bt = 60 / bpm; at = lambda t: next((p for a, b, p in parts if a <= t < b), "off"); P = s.put; M = s.music
        def pluck(m, d=.42, b=2600): x = T(d); f = hz(m); return lp(sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 7)), b) * np.exp(-x * 9)
        def pad(ch, d): x = T(d); q = sum(np.sin(2 * np.pi * hz(m + o) * x * (1 + e)) * a for m in ch for o, a in ((0, 1), (12, .4)) for e in (-.0025, .0025)); return q * np.minimum(1, np.minimum(x / .5, (d - x) / .5).clip(0)) / 6
        def kick(): x = T(.3); return np.sin(2 * np.pi * (48 * x + 5.5 * (1 - np.exp(-x * 34)))) * np.exp(-x * 13)
        def snare(): x = T(.2); return bp(nz(.2), 900, 7000) * np.exp(-x * 24) * .6 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * .6
        def hat(): x = T(.05); return bp(nz(.05), 6000, 14000) * np.exp(-x * 90)
        for b in range(int(s.dur / bt) + 1):
            t = b * bt; p = at(t); c = chords[(b // 4) % len(chords)]
            if p == "off": continue
            if b % 4 == 0: P(M, t, pad(c, 4 * bt + .3), dict(play=.3, low=.55, sad=.55, chase=.4, wonder=.5, epic=.6)[p])
            if p in ("play", "chase", "wonder", "epic"):
                for h, k in enumerate((0, 2, 1, 2)):
                    if p != "wonder" or h % 2 == 0: P(M, t + h * bt / 4, pluck(c[(k + b) % 3] + (24 if (b + h) % 4 == 3 or p == "wonder" else 12), .34, 3000), .13)
            if p in ("play", "chase", "epic"):
                x = T(bt * .9); P(M, t, np.tanh(2 * np.sin(2 * np.pi * hz(c[0] - 12) * x)) * np.exp(-x * 3), .2); P(M, t, kick(), .5)
                if b % 2: P(M, t, snare(), .18)
                for h in (0, .5): P(M, t + h * bt, hat(), .06)
            if p == "sad" and b % 2 == 0: P(M, t, pluck(c[(b // 2) % 3] + 24, 1.4, 1800), .22)
            if p == "low" and b % 2 == 0: P(M, t, kick(), .34)
    def hit(s, ev):
        for t, x, g in ev: s.put(s.fx, t, x / max(1e-9, np.abs(x).max()), g * .5)
    def hush(s, a, b, k=0.0, f=.05):
        q = np.arange(s.N) / sr; m = ((q - a) / f).clip(0, 1) * ((b - q) / f).clip(0, 1); s.duck *= 1 - (1 - k) * m
    def write(s, out, music=.62, fx=.8):
        q = s.duck.copy(); n = int(.06 * sr); q[-n:] *= np.linspace(1, 0, n); o = np.tanh(1.1 * (music * s.music + fx * s.fx)) * q; vp = f"{R}/data/{s.slug}_voice.wav"; has = os.path.exists(vp)
        if has:
            v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", vp, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)[:s.N]; v = np.pad(v, (0, s.N - len(v))); e = lp(np.abs(v), 6); o = .9 * v / np.abs(v).max() + o * (.36 - .18 * (e / e.max()).clip(0, 1))
        o *= .8 / np.abs(o).max(); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9", "-ar", str(sr), "-c:a", "pcm_s16le", out], input=o.tobytes(), check=True); print("mix", out, "voice" if has else "NO VOICE", round(s.N / sr, 2))
