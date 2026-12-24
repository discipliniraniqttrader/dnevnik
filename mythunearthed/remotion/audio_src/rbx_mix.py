# rbx_mix.py NAME -> data/NAME_mix.wav: voice + a light synthesized upbeat loop (128 bpm: kick, clap, hats, plucky major chords, bass),
# ducked under the voice; master to -14 LUFS (ffmpeg loudnorm, two-pass), true peak <= -1.5 dBTP.
import json, os, subprocess, sys, numpy as np
NV = os.environ.get("NOVOICE") == "1"  # no-voice cut: music + SFX only, written to data/NAME_nv_mix.wav
N_ = sys.argv[1]; R = "/home/user/zenit/remotion"; SR = 48000
D = json.load(open(f"{R}/data/{N_}_words.json")); DUR = D["duration"]; N = int(DUR * SR)
raw = b"" if NV else subprocess.run(["ffmpeg", "-v", "error", "-i", f"/home/user/zenit/voices_b12/rbx/{N_}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); v = np.pad(v, (0, max(0, N - len(v))))[:N]
t = np.arange(N) / SR; bpm = 128; beat = 60 / bpm; m = np.zeros(N); rng = np.random.default_rng(3)
def add(x0, sig):
    i = int(x0 * SR); j = min(N, i + len(sig))
    if i < N: m[i:j] += sig[: j - i]
def env(L, a=0.005, d=0.2): n = int(L * SR); e = np.exp(-np.arange(n) / SR / d); e[: int(a * SR)] *= np.linspace(0, 1, int(a * SR)); return e
f = lambda k: 440 * 2 ** ((k - 69) / 12)
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
nb = int(DUR / beat) + 1
for b in range(nb):
    x = b * beat; ch = prog[(b // 4) % 4]
    tk = np.arange(int(0.25 * SR)) / SR; add(x, 0.9 * np.sin(2 * np.pi * (50 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 14))
    if b % 2: add(x, 0.25 * rng.standard_normal(int(0.15 * SR)) * env(0.15, 0.001, 0.04))
    for h in (0, 0.5): add(x + h * beat, 0.08 * rng.standard_normal(int(0.05 * SR)) * env(0.05, 0.001, 0.012) * (1.6 if h else 1))
    tb = np.arange(int(beat * SR)) / SR; add(x + 0.5 * beat, 0.35 * np.sign(np.sin(2 * np.pi * f(ch[0] - 24) * tb)) * env(beat, 0.004, 0.12) * 0.5)
    if b % 2 == 0 or b % 4 == 3:
        tp = np.arange(int(0.4 * SR)) / SR; add(x + (0.5 * beat if b % 4 == 3 else 0), sum(0.12 * np.sin(2 * np.pi * f(k + 12) * tp) * (1 + 0.3 * np.sin(2 * np.pi * f(k + 24) * tp)) for k in ch) * env(0.4, 0.003, 0.12))
from scipy.signal import lfilter
# ---- SFX: a whoosh on every sentence cut, plus word-cued hits from data/NAME_sfx.json {"kind": ["word", ...]} or [[sec, kind]] ----
import os
fx = np.zeros(N)
def addfx(x0, sig):
    i = int(x0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N: fx[i:j] += sig[: j - i]
def noise(L): return rng.standard_normal(int(L * SR))
def lp(x, k): return lfilter([k], [1, k - 1], x)
def sfx(kind):
    tt = lambda L: np.arange(int(L * SR)) / SR
    if kind == "whoosh": L = 0.35; x = noise(L); e = np.sin(np.pi * tt(L) / L) ** 2; return 0.5 * (lp(x, 0.05) * 6 + 0.3 * x) * e
    if kind == "pop": u = tt(0.09); return 0.6 * np.sin(2 * np.pi * (500 + 900 * u / 0.09) * u) * np.exp(-u * 40)
    if kind == "boing": u = tt(0.5); return 0.5 * np.sin(2 * np.pi * (180 + 120 * np.sin(2 * np.pi * 9 * u)) * u) * np.exp(-u * 6)
    if kind == "thud": u = tt(0.35); return 0.9 * np.sin(2 * np.pi * (90 * np.exp(-u * 8) + 40) * u) * np.exp(-u * 12) + 0.2 * lp(noise(0.35), 0.1) * np.exp(-u * 20)
    if kind == "chime": u = tt(0.9); return sum(0.18 * np.sin(2 * np.pi * fr * u) * np.exp(-u * 4) for fr in (1568, 2093, 2637))
    if kind == "splash":
        u = tt(0.7); return sum(0.35 * np.sin(2 * np.pi * (300 + 500 * rng.random()) * u) * np.exp(-((u - d) * 60) ** 2) for d in rng.random(18) * 0.5) + 0.25 * lp(noise(0.7), 0.3) * np.exp(-u * 6)
    if kind == "crowd": u = tt(1.2); return 0.25 * lp(noise(1.2), 0.08) * 5 * np.sin(np.pi * u / 1.2)
    if kind == "faint": u = tt(0.8); return 0.4 * np.sin(2 * np.pi * (700 * np.exp(-u * 2)) * u) * np.exp(-u * 2)
    return np.zeros(1)
W = D["words"]; ns = max(w["sent"] for w in W) + 1
for i in range(1, ns):
    st = min(w["s"] for w in W if w["sent"] == i); addfx(max(0, st - 0.12), 0.5 * sfx("whoosh"))
sp = f"{R}/data/{N_}_sfx.json"
if os.path.exists(sp):
    S = json.load(open(sp))
    for kind, keys in (S.items() if isinstance(S, dict) else []):
        for k in keys:
            if isinstance(k, (int, float)): addfx(k, sfx(kind)); continue
            occ = int(k.split("#")[1]) if "#" in k else 0; kw = k.split("#")[0]
            hits = [w["s"] for w in W if w["w"].lower().strip(".,!?'\"").startswith(kw)]
            if len(hits) > occ: addfx(hits[occ], sfx(kind))
ve = np.abs(v) + (1e-9 if NV else 0); a = 1 - np.exp(-1 / (0.08 * SR)); ve = lfilter([a], [1, a - 1], ve); duck = np.ones(N) if NV else 1 - 0.55 * np.clip(ve / (ve.max() * 0.15), 0, 1)
m = m / np.max(np.abs(m)) * (0.42 if NV else 0.18) * duck
fade = np.clip((DUR - t) / 0.6, 0, 1); fx = fx / max(1e-6, np.max(np.abs(fx))) * 0.32 * (1 - 0.35 * np.clip(ve / (ve.max() * 0.15), 0, 1))
out = (v * 0.9 + m + fx) * fade
tmp = f"{R}/tmp/{N_}_pre.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ac", "2", tmp], input=out.astype(np.float64).tobytes(), check=True)
s = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(s[s.rindex("{"):])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", "48000", f"{R}/data/{N_}{'_nv' if NV else ''}_mix.wav"], check=True); print("mix", N_)
