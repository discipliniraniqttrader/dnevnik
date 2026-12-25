# shadow_mix.py OUT.wav : original score + synced effects for rbx_night_shadow (+ voice when data/rbx_night_shadow_voice.wav exists). Everything is synthesised here.
import json, os, subprocess, sys
import numpy as np
R = "/home/user/zenit/remotion"; sr = 48000; r = np.random.default_rng(11); D = json.load(open(f"{R}/data/rbx_night_shadow_words.json")); W = D["words"]; N = int(np.ceil(D["duration"] * 30) / 30 * sr)
S = lambda k: next(w["s"] for w in W if w["sent"] == k) if k < 46 else D["duration"]
w_ = lambda k, i: [w["s"] for w in W if w["sent"] == k][i]
T = lambda d: np.arange(int(d * sr)) / sr; music = np.zeros(N); fx = np.zeros(N)
def lp(x, c): return np.fft.irfft(np.fft.rfft(x) / (1 + (np.fft.rfftfreq(len(x), 1 / sr) / c) ** 4), len(x))
bp = lambda x, a, c: lp(x, c) - lp(x, a); nz = lambda d: r.normal(size=int(d * sr)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(b, t, s, g):
    i = max(0, int(t * sr)); s = s[:max(0, N - i)]; b[i:i + len(s)] += g * s
# ---- score: D minor, 124 bpm; each story part has its own density ----
bt = 60 / 124; CH = [(50, 53, 57), (46, 50, 53), (41, 45, 48), (48, 52, 55)]
def pluck(m, d=.42, b=2600): x = T(d); f = hz(m); return lp(sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 7)), b) * np.exp(-x * 9)
def pad(ch, d): x = T(d); s = sum(np.sin(2 * np.pi * hz(m + o) * x * (1 + q)) * a for m in ch for o, a in ((0, 1), (12, .4)) for q in (-.0025, .0025)); return s * np.minimum(1, np.minimum(x / .5, (d - x) / .5).clip(0)) / 6
def brass(m, d): x = T(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * x + .3 * np.sin(2 * np.pi * 5 * x)) / k for k in range(1, 11)); return lp(s, 1500) * np.minimum(1, x / .05) * np.exp(-x * 1.6)
def kick(): x = T(.3); return np.sin(2 * np.pi * (48 * x + 5.5 * (1 - np.exp(-x * 34)))) * np.exp(-x * 13)
def snare(): x = T(.2); return bp(nz(.2), 900, 7000) * np.exp(-x * 24) * .6 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * .6
def hat(): x = T(.05); return bp(nz(.05), 6000, 14000) * np.exp(-x * 90)
P = [(0, S(8), "day"), (S(8), S(11), "low"), (S(11), S(12), "day"), (S(12), S(17), "sad"), (S(17), S(19), "walk"), (S(19), S(27), "games"), (S(27) , S(29), "sad"), (S(29), S(34), "games"), (S(34), S(40), "low"), (S(40), S(42), "hush"), (S(42), S(45), "epic"), (S(45), D["duration"], "hush")]
part = lambda t: next((p for a, b, p in P if a <= t < b), "hush"); n = int(D["duration"] / bt)
for b in range(n):
    t = b * bt; p = part(t); c = CH[(b // 4) % 4]
    if b % 4 == 0: put(music, t, pad(c, 4 * bt + .3), dict(day=.32, low=.5, sad=.55, walk=.4, games=.35, hush=.45, epic=.6)[p])
    if p in ("day", "games", "walk", "epic"):
        for h, k in enumerate((0, 2, 1, 2)): put(music, t + h * bt / 4, pluck(c[(k + b) % 3] + (24 if (b + h) % 4 == 3 else 12), .3, 3200 if p != "walk" else 1600), .13)
        x = T(bt * .9); put(music, t, np.tanh(2 * np.sin(2 * np.pi * hz(c[0] - 12) * x)) * np.exp(-x * 3), .22)
    if p == "sad" and b % 2 == 0: put(music, t, pluck(c[(b // 2) % 3] + 24, 1.4, 1800), .22)
    if p in ("day", "games", "epic"):
        put(music, t, kick(), .55)
        if b % 2: put(music, t, snare(), .2)
        for h in (0, .5): put(music, t + h * bt, hat(), .07)
    if p in ("games", "epic") and b % 4 == 0: put(music, t, brass(c[0] + 12, 1.6), .13); put(music, t, brass(c[2] + 12, 1.6), .08)
    if p in ("low", "hush") and b % 2 == 0: put(music, t, kick(), .32)
# ---- effects ----
def boom(f0=52, d=1.1): x = T(d); return np.sin(2 * np.pi * (f0 * x + f0 * .5 * (1 - np.exp(-x * 18)) / 18)) * np.exp(-x * 4.2) + lp(nz(d), 700) * np.exp(-x * 11) * 1.6
def swish(d, a, c): x = np.arange(int(d * sr)) / int(d * sr); return bp(nz(d), a, c) * np.sin(np.pi * x) ** 2
def roar(d=1.0, f0=74): x = T(d); f = f0 * (1 + .35 * np.sin(np.pi * x / d)) + 6 * lp(nz(d), 25) * 20; s = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / sr) + 1.5 * lp(nz(d), 500) * 3); return lp(s, 1300) * np.sin(np.pi * np.minimum(1, x / d)) ** .7
def spark(up=True, d=.7): x = T(d); s = np.zeros(len(x)); q = [74, 77, 81, 86, 89, 93]; q = q if up else q[::-1]; [s.__iadd__(np.where(x > i * .06, np.sin(2 * np.pi * hz(m) * x) * np.exp(-(x - i * .06).clip(0) * 9), 0)) for i, m in enumerate(q)]; return s / 3
def pop(): x = T(.12); return np.sin(2 * np.pi * (380 * x + 1400 * x ** 2)) * np.exp(-x * 26)
def click(): x = T(.04); return bp(nz(.04), 1800, 9000) * np.exp(-x * 160)
def rev(d=1.0): x = T(d) / d; return bp(nz(d), 300, 5000) * x ** 3
def crowd(d): x = T(d) / d; return bp(nz(d), 350, 2200) * np.sin(np.pi * x) ** .6 * (1 + .3 * np.sin(2 * np.pi * 7 * T(d)))
def fall(d=1.2): x = T(d); return bp(nz(d), 500, 4000) * np.exp(-x * 2.6) * .7 + np.sin(2 * np.pi * (300 * x - 110 * x ** 2)) * np.exp(-x * 3) * .25
E = [(0, swish(.7, 200, 2400), .8), (.15, spark(), .4), (.3, roar(.6, 95), .22), (S(0) + (S(1) - S(0)) / 2, swish(.35, 600, 5000), .6), (S(1) + .25, spark(), .5), (S(2), swish(.3, 600, 5000), .6), (S(2) + .2, roar(.7, 118), .3), (S(3), swish(.4, 700, 6000), .7), (S(4) + .1, boom(), .75), (S(4) + .5, boom(60, .6), .35), (S(5) + .15, swish(.6, 200, 1800), .8), (S(5) + .5, spark(), .25), (S(6) - .1, swish(.9, 120, 1200), 1.0), (S(6) + .72, boom(44, 1.5), 1.0), (S(6) + .95, roar(1.0), .5), (S(7) + .35, swish(.3, 300, 2600), .8), (S(7) + .55, boom(70, .4), .6), (S(8), swish(.5, 300, 2600), .4),
  (w_(9, 2), click(), 1.0), (w_(9, 2) + .05, fall(.9), .5), (S(10) + .12, boom(58, .8), .95), (S(11), spark(), .35), (S(11) + .1, crowd(2.2), .5), (S(12) + .1, swish(1.0, 200, 1500), .4), (S(12) + 1.4, fall(.7), .3), (S(13), boom(46, 1.4), .45), (S(14) + .1, click(), .7), (S(16), crowd(1.4), .3), (S(18) + .2, swish(.3, 500, 4000), .45), (S(18) + .8, swish(.3, 500, 4000), .45), (S(18) + 1.3, pop(), .4), (S(19) - .2, rev(.7), .5), (S(19), crowd(2.6), .9), (S(19) + .55, boom(50, 1.2), .6), (S(20), spark(), .5), (S(21) + .1, boom(), .6), (S(21) + .5, boom(), .5), (S(22), roar(1.1, 66), .35),
  (S(23), bp(nz(.55), 150, 2600) * np.exp(-T(.55) * 3), 1.3), (S(24), swish(.45, 900, 8000), 1.2), (S(25) + .26, boom(48, 1.0), 1.1), (S(26), roar(.6, 60), .25), (w_(27, 2) - .1, swish(.3, 300, 2600), .9), (w_(27, 2) + .15, boom(64, .6), .9), (w_(27, 2) + .35, fall(.9), .5), (S(28), boom(42, 1.4), .4), (S(29), swish(.6, 700, 4000), .6), (w_(29, 1) + .3, pop(), .7), (S(30), swish(1.3, 150, 1800), 1.1), (S(30) + .25, roar(1.0, 86), .5), (S(30) + (S(31) - S(30)) * .52 + .23, boom(46, 1.3), 1.1), (S(31) + .3, bp(nz(1.4), 1500, 6000) * np.exp(-T(1.4) * 1.5), .3), (S(32), roar(.8, 105), .35), (S(32) + 1.1, boom(46, 1.2), .7), (S(33), roar(1.2, 56), .6), (S(33), boom(40, 1.4), .8), (S(34), swish(2.0, 90, 900), 1.3),
  (w_(35, 3), click(), 1.3), (S(36), boom(40, 1.6), .8), (S(37), boom(40, 1.6), .8), (S(38), boom(40, 1.6), .8), (S(38) + .15, fall(.6), .4), (S(39), fall(1.6), .9), (S(39) + .1, roar(1.1, 80), .35), (w_(41, 5) - 1.0, rev(1.0), .9), (w_(41, 5), boom(36, 2.4), 1.2), (S(43), swish(1.6, 100, 900), .8), (S(44) + .7, boom(36, 2.2), 1.0), (S(44) + .7, spark(True, 1.0), .5), (S(45), boom(44, 1.6), .4), (D["duration"] - 1.5, rev(1.2), .6), (D["duration"] - .3, boom(40, .3), .8)]
for t, s, g in E: put(fx, t, s / max(1e-9, abs(s).max()), g * .5)
q = np.ones(N); tt = np.arange(N) / sr
for t in (S(36) - .1, w_(41, 5) - .15): q *= 1 - .8 * np.exp(-((tt - t) / .22) ** 2)   # a breath of silence before the two big beats
q[-int(.06 * sr):] *= np.linspace(1, 0, int(.06 * sr)); vp = f"{R}/data/rbx_night_shadow_voice.wav"; has = os.path.exists(vp); o = np.tanh(1.1 * (.62 * music * q + .8 * fx))
if has:
    v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", vp, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)[:N]; v = np.pad(v, (0, N - len(v))); e = lp(np.abs(v), 6); o = .9 * v / abs(v).max() + o * (.34 - .16 * (e / e.max()).clip(0, 1))
o *= .8 / abs(o).max(); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", str(sr), "-c:a", "pcm_s16le", sys.argv[1]], input=o.tobytes(), check=True); print("mix", sys.argv[1], "voice" if has else "no voice", round(N / sr, 2))
