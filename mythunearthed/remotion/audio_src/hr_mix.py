# hr_mix.py NAME -> data/NAME_mix.wav : History Reloaded soundtrack (rebuilt 13.12.2026; the old short_mix/dsp/instruments were lost).
# Voice (data/NAME_voice.wav) on top of a synthesized score: tense pulse + riser under the cold open, a plucked groove under the fails,
# a one-beat drop + boom on the reveal, a fuller groove with pad/arp after it, an end sting. Soft whooshes on every shot cut
# (tools/hr/work/cuts.json from `npx tsx tools/hr/cuts.ts`). Music ducks under the voice. Master: -14 LUFS integrated, true peak <= -1.5 dBTP.
import json, os, subprocess, sys
import numpy as np
from scipy import signal

NAME = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, ".."); DATA = os.path.join(R, "data")
SR = 48000; rng = np.random.default_rng(11)
CFG = {  # bpm, chord roots (midi) per bar, minor?, reveal frame key in T
    "hr_hypocaust": dict(bpm=96, roots=[45, 45, 41, 43], reveal="wild"),
    "hr_yakhchal": dict(bpm=92, roots=[50, 50, 46, 48], reveal="built"),
    "hr_hannibal_rock": dict(bpm=100, roots=[43, 43, 39, 41], reveal="fire"),
    "hr_treadwheel_crane": dict(bpm=98, roots=[48, 48, 44, 46], reveal="wheel"),
    "hr_trebuchet": dict(bpm=100, roots=[45, 45, 41, 43], reveal="cw"),
    "hr_egypt_lock": dict(bpm=96, roots=[47, 47, 43, 45], reveal="pinlock"),
    "hr_archimedes_screw": dict(bpm=94, roots=[50, 50, 46, 48], reveal="climbs"),
    "hr_bouncing_bomb": dict(bpm=104, roots=[45, 45, 41, 43], reveal="boom"),
    "hr_submarine": dict(bpm=88, roots=[38, 38, 34, 36], reveal="behind"),
    "hr_iron_sword": dict(bpm=100, roots=[40, 40, 36, 38], reveal="hold"),
    "hr_mulberry": dict(bpm=96, roots=[43, 43, 39, 41], reveal="mulberry"),
    "hr_dugout_flood": dict(bpm=98, roots=[41, 41, 37, 39], reveal="floats"),
    "hr_wolf_palisade": dict(bpm=96, roots=[40, 40, 36, 38], reveal="weave"),
    "hr_bear_honey": dict(bpm=100, roots=[38, 38, 41, 36], reveal="counter"),
    "hr_lava_village": dict(bpm=92, roots=[36, 36, 39, 34], reveal="chain"),
    "hr_pirate_beach": dict(bpm=104, roots=[38, 38, 34, 36], reveal="hits"),
    "hr_bison_jump": dict(bpm=100, roots=[40, 40, 36, 38], reveal="jump"),
    "hr_snow_house": dict(bpm=96, roots=[38, 38, 34, 36], reveal="key"),
    "hr_fire_fungus": dict(bpm=98, roots=[40, 40, 43, 38], reveal="flames"),
    "hr_fish_weir": dict(bpm=98, roots=[38, 38, 41, 36], reveal="follow"),
    "hr_clay_cooler": dict(bpm=96, roots=[40, 40, 36, 38], reveal="seeps"),
    "hr_sand_filter": dict(bpm=96, roots=[36, 36, 40, 38], reveal="trickle"),
    "hr_dew_cloth": dict(bpm=94, roots=[38, 38, 34, 36], reveal="dew"),
    "hr_snowshoes": dict(bpm=92, roots=[36, 36, 33, 35], reveal="spread"),
    "hr_ice_claws": dict(bpm=104, roots=[38, 38, 34, 36], reveal="claws"),
    "hr_lean_to": dict(bpm=88, roots=[36, 36, 32, 34], reveal="back"),
    "hr_wolf_palisade": dict(bpm=100, roots=[45, 45, 41, 43], reveal="nogaps"),
}[NAME]
CJ = json.load(open(os.path.join(R, "tools/hr/work/cuts.json")))[NAME]; T = {k: v / 30 for k, v in CJ["T"].items()}; CUTS = CJ["cuts"]

def read(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64)
voice = read(os.path.join(DATA, NAME + "_voice.wav"))
D = json.load(open(os.path.join(DATA, NAME + "_words.json"))); W = D["words"]
DUR = T["end"]; N = int(DUR * SR); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
mus = np.zeros((2, N)); sfx = np.zeros((2, N))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR
def put(buf, x, t, g=1.0, pan=0.0):
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    th = (pan + 1) * np.pi / 4; x = x * np.array([[np.cos(th)], [np.sin(th)]]) * 1.414
    i = int(t * SR)
    if i >= N: return
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i); buf[:, i:i + n] += g * x[:, :n]
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r is not None: e *= np.exp(-np.arange(n) / (r * SR))
    return e

# ---------- instruments ----------
def pluck(f, d=0.6, bright=0.5):
    p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); buf = lp(buf, 2000 + 6000 * bright, 1); n = int(d * SR); y = np.zeros(n)
    for i in range(n): y[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return y * env(n, 0.002) * np.linspace(1, 0, n) ** 0.5
_PL = {}
def pl(m, d=0.5, b=0.5):
    k = (m, round(d, 2), b)
    if k not in _PL: _PL[k] = pluck(m2f(m), d, b)
    return _PL[k]
def kick(): t = tt(0.35); f = 45 + 80 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.3 * hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 120)
def shaker(): t = tt(0.06); return bp(rng.standard_normal(len(t)), 5000, 12000) * np.exp(-t * 70)
def snare(): t = tt(0.25); return 0.6 * bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 22) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
def bass(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t)); return lp(x, 400) * env(len(t), 0.01) * np.exp(-t * 2.5)
def pad(ms, d):
    t = tt(d); x = sum(signal.sawtooth(2 * np.pi * m2f(m) * (1 + dt) * t) for m in ms for dt in (-0.004, 0.0, 0.004))
    x = lp(x / (3 * len(ms)), 1400); e = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4); return x * e
def whoosh(d=0.45, lo=300, hi=5000):
    t = tt(d); u = t / d; n = rng.standard_normal(len(t)); y = np.zeros(len(t)); seg = 512
    for i in range(0, len(t), seg):
        c = lo * (hi / lo) ** np.sin(np.pi * u[min(i, len(t) - 1)] * 0.5) ** 1.5
        y[i:i + seg] = bp(n[max(0, i - 2048):i + seg], c * 0.7, min(c * 1.4, SR / 2 - 100))[-len(y[i:i + seg]):]
    return y * np.sin(np.pi * u) ** 2
def boom():
    t = tt(2.2); x = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.2) + 0.5 * lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 6)
    return x
def riser(d):
    t = tt(d); u = t / d; n = rng.standard_normal(len(t)); y = bp(n, 800, 6000) * u ** 2
    return y * 0.6 + 0.25 * np.sin(2 * np.pi * np.cumsum(200 + 600 * u ** 2) / SR) * u ** 2

# ---------- score ----------
BEAT = 60 / CFG["bpm"]; BAR = 4 * BEAT; Q = T.get("q", T.get("chop", 3.0)); RV = T[CFG["reveal"]]; LASTW = max(w["e"] for w in W)
ROOTS = CFG["roots"]; MINOR = [0, 3, 7]
# open: low pulse on 8ths + riser into the question
for i in range(int(Q / (BEAT / 2))):
    t0 = i * BEAT / 2; put(mus, bass(m2f(ROOTS[0] - 12), BEAT / 2), t0, 0.35 + 0.25 * (t0 / Q))
put(mus, riser(Q), 0, 0.35)
put(mus, pad([ROOTS[0] - 12 + k for k in MINOR], Q + 0.3), 0, 0.25)
# groove grid from the question on, aligned so a bar starts at Q; a one-beat drop before the reveal
def groove(a, b, full):
    nb = int(np.ceil((b - a) / BAR))
    for k in range(nb):
        t0 = a + k * BAR; r = ROOTS[k % 4]; ch = [r + x for x in MINOR]
        if full: put(mus, pad([c - 12 for c in ch] + [ch[2]], BAR + 0.1), t0, 0.22, 0)
        for s in range(16):
            ts = t0 + s * BEAT / 4
            if ts >= b - 0.02: break
            if s % 4 == 0: put(mus, kick(), ts, 0.55)
            if full and s in (4, 12): put(mus, snare(), ts, 0.22)
            put(mus, shaker(), ts, 0.10 if s % 2 else 0.16, 0.3)
            if s % 2 == 0: put(mus, bass(m2f(r - 12), BEAT / 2), ts, 0.38)
            pat = [0, 2, 1, 2, 0, 1, 2, 1] if not full else [0, 1, 2, 3, 2, 1, 2, 3]
            if s % 2 == 0:
                n = ch[pat[(s // 2) % 8] % 3] + (12 if pat[(s // 2) % 8] == 3 else 0) + 12
                put(mus, pl(n, 0.5, 0.4 if not full else 0.7), ts, 0.22, -0.35 if (s // 2) % 2 else 0.35)
groove(Q, RV - BEAT, False)
put(mus, riser(BEAT * 2), RV - BEAT * 2, 0.4)
put(mus, boom(), RV, 0.9)
groove(RV + BEAT, LASTW + 0.1, True)
# end sting: tonic chord + boom on the last word's end
put(mus, pad([ROOTS[0] - 12 + k for k in MINOR] + [ROOTS[0] + 7], 2.5), LASTW, 0.4); put(mus, boom(), LASTW, 0.5)
for k, x in enumerate(MINOR + [12]): put(mus, pl(ROOTS[0] + 12 + x, 1.5, 0.8), LASTW + 0.04 * k, 0.25, (k - 1.5) * 0.3)
# a short "fail" sting (descending two-note buzz + thud) on every red X
def failsfx():
    t = tt(0.55); f = np.where(t < 0.18, 311.0, 233.0); x = signal.square(2 * np.pi * np.cumsum(f) / SR) * 0.35
    x = lp(x, 1800) * np.exp(-np.maximum(0, t - 0.18) * 7) * np.minimum(1, t / 0.01)
    return x + 0.6 * np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 25)) / SR) * np.exp(-t * 12)
for c in CJ.get("fails", []):
    if 0.05 < c < DUR - 0.3: put(sfx, failsfx(), c, 0.55, float(rng.uniform(-0.2, 0.2)))
# whooshes on cuts (a hair before the cut), stronger on the question and reveal
for c in CUTS:
    if c <= 0.05 or c > DUR - 0.2: continue
    g = 0.5 if (abs(c - Q) < 0.05 or abs(c - RV) < 0.05) else 0.22
    put(sfx, whoosh(0.42), c - 0.3, g, float(rng.uniform(-0.4, 0.4)))

# ---------- reverb on music ----------
ir_t = tt(1.4); ir = rng.standard_normal((2, len(ir_t))) * np.exp(-ir_t * 4.5); ir = np.vstack([lp(ir[0], 5000), lp(ir[1], 5000)]); ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
wet = np.vstack([signal.fftconvolve(mus[c], ir[c])[:N] for c in range(2)]); mus = mus + 0.18 * wet

# ---------- ducking ----------
ve = np.abs(voice).max(axis=0)
k = int(0.05 * SR); vs = np.convolve(ve, np.ones(k) / k, "same"); vs = vs / (vs.max() + 1e-9)
duck_db = -9 * np.clip(vs * 4, 0, 1); r = np.exp(-1 / (0.2 * SR))
g = signal.lfilter([1 - r], [1, -r], duck_db); mus *= 10 ** (g / 20)   # smoothed gain, -9 dB under speech

mix = voice * 1.0 + mus * 0.5 + sfx * 0.5
# fades
fo = int(0.6 * SR); mix[:, -fo:] *= np.linspace(1, 0, fo); mix[:, :int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))

# ---------- master: -14 LUFS, true peak <= -1.5 dBTP ----------
def lufs(x):
    # BS.1770 K-weighting (48 kHz coefficients), 400 ms blocks, absolute + relative gating
    sos = np.vstack([signal.tf2sos(*[[1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]]),
                     signal.tf2sos(*[[1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]])])
    y = np.vstack([signal.sosfilt(sos, c) for c in x]); bl, hop = int(0.4 * SR), int(0.1 * SR)
    ms = np.array([np.mean(y[:, i:i + bl] ** 2, axis=1).sum() for i in range(0, y.shape[1] - bl, hop)])
    L = -0.691 + 10 * np.log10(ms + 1e-12); m = L > -70; rel = -0.691 + 10 * np.log10(ms[m].mean()) - 10
    return -0.691 + 10 * np.log10(ms[m & (L > rel)].mean())
def limit(x, ceil_db=-3.0):
    c = 10 ** (ceil_db / 20); pk = np.abs(x).max(axis=0); need = np.minimum(1, c / np.maximum(pk, 1e-9))
    la = int(0.003 * SR)
    gmin = np.minimum.reduce([np.roll(need, -s) for s in range(0, la, 16)])
    rel = np.exp(-1 / (0.08 * SR)); gs = signal.lfilter([1 - rel], [1, -rel], gmin - 1) + 1; gs = np.minimum(gs, gmin)
    return x * gs
for it in range(3):
    mix *= 10 ** ((-14 - lufs(mix)) / 20); mix = limit(mix)
mix = np.clip(mix, -0.776, 0.776)
out = os.path.join(DATA, NAME + "_mix.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", out], input=mix.T.astype(np.float64).tobytes(), check=True)
print(NAME, "mix", out, "dur", round(N / SR, 2), "lufs(est)", round(lufs(mix), 2), "peak dB", round(20 * np.log10(np.abs(mix).max()), 2))
