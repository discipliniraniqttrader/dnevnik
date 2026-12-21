# rbx_mix.py NAME -> data/NAME_mix.wav: voice + a light synthesized upbeat loop (128 bpm: kick, clap, hats, plucky major chords, bass),
# ducked under the voice; master to -14 LUFS (ffmpeg loudnorm, two-pass), true peak <= -1.5 dBTP.
import json, subprocess, sys, numpy as np
N_ = sys.argv[1]; R = "/home/user/zenit/remotion"; SR = 48000
D = json.load(open(f"{R}/data/{N_}_words.json")); DUR = D["duration"]; N = int(DUR * SR)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"/home/user/zenit/voices_b12/rbx/{N_}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
ve = np.abs(v); a = 1 - np.exp(-1 / (0.08 * SR)); ve = lfilter([a], [1, a - 1], ve); duck = 1 - 0.55 * np.clip(ve / (ve.max() * 0.15), 0, 1)
m = m / np.max(np.abs(m)) * 0.18 * duck
fade = np.clip((DUR - t) / 0.6, 0, 1); out = (v * 0.9 + m) * fade
tmp = f"{R}/tmp/{N_}_pre.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ac", "2", tmp], input=out.astype(np.float64).tobytes(), check=True)
s = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(s[s.rindex("{"):])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", "48000", f"{R}/data/{N_}_mix.wav"], check=True); print("mix", N_)
