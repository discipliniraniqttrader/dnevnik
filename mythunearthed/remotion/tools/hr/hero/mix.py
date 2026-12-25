# mix.py OUT.wav -> soundtrack for the lean-to hero cut: hr_mix score (+ voice, if data/hr_lean_to_voice.wav holds one) and synced foley.
# Event times are authored in reference frames (src/videos/history/hero/ref_words.json) and warped onto the live words, like warp.ts.
import json, os, subprocess, sys
import numpy as np
R = "/home/user/zenit/remotion"; sr = 48000; r = np.random.default_rng(3)
ref = json.load(open(f"{R}/src/videos/history/hero/ref_words.json")); live = json.load(open(f"{R}/data/hr_lean_to_words.json")); A = []
RW, LW = ref["words"], live["words"]
for s in sorted({w["sent"] for w in RW}):
    a = [w for w in RW if w["sent"] == s]; b = [w for w in LW if w["sent"] == s]
    if not b: continue
    A.append((a[0]["s"] * 30, b[0]["s"] * 30))
    if len(RW) == len(LW) and len(a) > 3: A.append((a[len(a) // 2]["s"] * 30, b[len(b) // 2]["s"] * 30))
A.append((ref["duration"] * 30, live["duration"] * 30)); X, Y = map(np.array, zip(*A)); L = lambda f: float(np.interp(f, X, Y))
C = dict(fall=44, sleep=81, idea=128, pile=141, dive=165, wind=192, gust=205, poles=254, cover=327, open=386, fire=434, lost=490, logs=551, bounce=632, warm=668, seep=698, shovel=764, trap=820, wide=871, bed=915)
cj = f"{R}/tools/hr/work/cuts.json"; J = json.load(open(cj)); J["hr_lean_to"] = dict(cuts=[round(L(v) / 30, 3) for k, v in C.items() if k not in ("idea", "gust")], fails=[], T=dict(q=L(C["pile"]), back=L(C["bounce"]), end=np.ceil(live["duration"] * 30)))
json.dump(J, open(cj, "w")); subprocess.run([sys.executable, f"{R}/audio_src/hr_mix.py", "hr_lean_to"], check=True)
rd = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
bed = rd(f"{R}/data/hr_lean_to_mix.wav"); N = len(bed); vo = rd(f"{R}/data/hr_lean_to_voice.wav"); has = np.abs(vo).max() > 0.02; f = np.zeros(N); t = np.interp(np.arange(N) / sr * 30, Y, X)
def lp(x, c): Q = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / sr); return np.fft.irfft(Q / (1 + (q / c) ** 4), len(x))
bp = lambda x, a, c: lp(x, c) - lp(x, a); nz = lambda n: r.normal(size=n); T = lambda d: np.arange(int(d * sr)) / sr
def put(fr, s, g):
    i = int(L(fr) / 30 * sr); s = s[:max(0, N - i)]; f[i:i + len(s)] += g * s
def thud(f0, d, n, c): x = T(d); return np.sin(2 * np.pi * (f0 * x + f0 * .6 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 9 / d * .6) + n * lp(nz(len(x)), c) * np.exp(-x * 16) * 3
def wood(p, d=.22): x = T(d); return sum(a * np.sin(2 * np.pi * q * p * x) * np.exp(-x * e) for q, a, e in ((210, 1, 22), (540, .6, 34), (1130, .3, 55))) + .5 * lp(nz(len(x)), 2500) * np.exp(-x * 60)
def swish(d, a, c): m = int(d * sr); return bp(nz(m), a, c) * np.sin(np.pi * np.arange(m) / m) ** 2
def tick(d, a, c, k): x = bp(nz(8192), a, c)[:int(d * sr)]; return x * np.exp(-np.arange(len(x)) / sr * k)
env = lambda *p: np.interp(t, [q[0] for q in p], [q[1] for q in p])
put(60, thud(62, .4, .9, 900), .5); put(177, thud(70, .4, .9, 1400), .45)
for k in (150, 162): put(k, thud(95, .25, 1, 3500), .4)
for i, k in enumerate((267, 280, 292, 304, 316)): put(k, wood(1 + .06 * i), .42)
for k in (142, 155, 166, 336, 349, 362): put(k, swish(.3, 500, 2200), .5)
for k in (338, 351, 364): put(k + 8, thud(105, .22, 1.1, 4200), .33); put(k + 7, swish(.35, 1500, 7000), .35)
for k in (439, 446, 453): put(k, tick(.12, 2500, 9000, 40), .8); put(k, np.sin(2 * np.pi * 3100 * T(.15)) * np.exp(-T(.15) * 40), .12)
x = T(.9); put(461, bp(nz(len(x)), 90, 900) * np.minimum(1, x / .06) * np.exp(-x * 4.5), 2.6)
for i, k in enumerate((571, 586, 601, 616)): put(k, wood(.62 + .05 * i, .35) + .8 * thud(70, .35, .5, 900), .42)
put(733, thud(140, .16, 1.2, 2600), .4)
for k in (777, 791, 804): put(k - 9, tick(.22, 900, 5000, 12), .6); put(k, swish(.3, 400, 1800), .5); put(k + 8, thud(58, .4, 1.1, 700), .5)
n = nz(N); f += bp(n, 250, 900) * env((0, .5), (44, .3), (128, .25), (140, .08), (196, .08), (207, 1.7), (246, 1.4), (256, .2), (386, .15), (398, .2), (404, 1.3), (430, 1.1), (438, .15), (698, .1), (712, .6), (760, .5), (766, .15), (868, .1), (873, 1.8), (911, 1.6), (916, .12), (966, .1)) * (1 + .35 * np.sin(t * .13)) * .55
f += bp(n, 900, 2600) * env((200, 0), (207, .8), (246, .6), (256, 0), (398, 0), (404, .5), (430, .4), (436, 0), (870, 0), (874, .8), (911, .7), (916, 0)) * (1 + .5 * np.sin(t * .21)) * .35
fire = env((462, 0), (466, 1), (697, 1), (699, 0), (820, 0), (822, .7), (870, .7), (873, .25), (914, .25), (917, .9), (966, .8)); f += bp(nz(N), 60, 420) * fire * .5; vis = np.where(fire > .2)[0]
for _ in range(190): i = int(r.choice(vis)); s = tick(.025, 1200, 8000, 220); s = s[:N - i]; f[i:i + len(s)] += s * (.1 + .5 * r.random() ** 2) * fire[i]
for _ in range(46): put(84 + 40 * r.random() ** .7, tick(.02, 2500, 9000, 260), .35 * r.random() + .08)
x = T(.3); put(128, np.sin(2 * np.pi * (500 * x + 1500 * x ** 2)) * np.exp(-x * 11), .16)
o = (1.0 * bed + .32 * f) if has else (.42 * bed + f); o *= .8 / abs(o).max()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", str(sr), "-c:a", "pcm_s16le", sys.argv[1]], input=o.tobytes(), check=True); print("mix", sys.argv[1], "voice" if has else "no voice", round(N / sr, 2), "s")
