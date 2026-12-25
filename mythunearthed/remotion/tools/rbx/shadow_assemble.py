# shadow_assemble.py VOICE.mp3 OUT.mp4 [tempo] [semitones] : fits the finished picture to a real voice. Aligns the words, retimes the rendered master sentence by sentence
# (burnt-in captions stay on their words), remixes score and effects on the new timing, encodes one upload file under 32 MB.
import json, os, re, subprocess, sys
import numpy as np
R = "/home/user/zenit/remotion"; S = "/tmp/claude-0/s/673309961611/scratchpad/shadow"; mp3, OUT = sys.argv[1:3]; tempo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0; semi = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0; sr = 48000
P = json.load(open(f"{R}/data/rbx_night_shadow_picture_words.json")); run = lambda *a: subprocess.run(a, check=True)
def align(wav, out):
    t = f"{S}/n.txt"; open(t, "w").write(json.load(open("/home/user/zenit/topics/rbx_night_shadow/script.json"))["narration"]); run(sys.executable, f"{R}/tools/hr/fwalign.py", wav, t, out); return json.load(open(out))["words"]
f = ["silenceremove=start_periods=1:start_threshold=-45dB"] + ([f"rubberband=tempo={tempo}:pitch={2 ** (semi / 12):.5f}"] if tempo != 1 or semi else []); run("ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", ",".join(f), "-ac", "1", "-ar", str(sr), f"{S}/v0.wav")
rd = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
W = align(f"{S}/v0.wav", f"{S}/w0.json"); x = rd(f"{S}/v0.wav"); n = W[-1]["sent"] + 1; G = [[w for w in W if w["sent"] == k] for k in range(n)]
# breathing room: every sentence keeps a short gap, story beats get a longer one; long pauses are tightened
BEAT = {10: .3, 13: .35, 18: .3, 25: .2, 27: .3, 31: .25, 34: .3, 35: .3, 36: .22, 37: .22, 38: .3, 39: .3, 40: .35, 41: .5, 43: .35, 44: .5}; cuts = [0]
env = np.convolve(np.abs(x), np.ones(960) / 960, "same")
for k in range(n - 1): a, b = int((G[k][-1]["e"] - .06) * sr), int((G[k + 1][0]["s"] + .05) * sr); b = max(b, a + 960); cuts.append(a + int(np.argmin(env[a:b])))
cuts.append(len(x)); out = np.zeros(int(.12 * sr)); new = []; thr = .02 * np.abs(x).max()
for k in range(n):
    s = x[cuts[k]:cuts[k + 1]].copy(); i = np.where(env[cuts[k]:cuts[k + 1]] > thr)[0]; lo, hi = (max(0, i[0] - 700), min(len(s), i[-1] + 1400)) if len(i) else (0, len(s)); s = s[lo:hi]; q = min(300, len(s) // 4); s[:q] *= np.linspace(0, 1, q); s[-q:] *= np.linspace(1, 0, q); o = len(out) / sr - (cuts[k] + lo) / sr
    new += [dict(w=w["w"], s=round(max(len(out) / sr, w["s"] + o), 3), e=round(w["e"] + o, 3), sent=k) for w in G[k]]; out = np.concatenate([out, s, np.zeros(int((.07 + BEAT.get(k, 0)) * sr))])
dur = np.ceil((len(out) / sr + 1.5) * 30) / 30; out = np.pad(out, (0, max(0, int(dur * sr) - len(out)))); import soundfile as sf; sf.write(f"{R}/data/rbx_night_shadow_voice.wav", out / abs(out).max() * .9, sr); json.dump(dict(duration=round(dur, 3), words=new), open(f"{R}/data/rbx_night_shadow_words.json", "w"))
# time map: sentence starts, plus the last word of each sentence, old picture frame <- new frame
X, Y = [0.0], [0.0]
for k in range(n):
    a = [w for w in P["words"] if w["sent"] == k]; b = [w for w in new if w["sent"] == k]
    for i in sorted({0, len(a) // 2, len(a) - 1}):
        if k == 0 and i == 0: continue
        if b[i]["s"] - .1 * (i == 0) > X[-1] + .05: X.append(b[i]["s"] - .1 * (i == 0)); Y.append(max(Y[-1], a[i]["s"] - .1 * (i == 0)))
X.append(dur); Y.append(P["duration"]); N = int(round(dur * 30)); idx = np.clip(np.round(np.interp(np.arange(N) / 30 + 1e-3, X, Y) * 30).astype(int), 0, 2577); print("dur", dur, "frames", N, "wps", round(len(new) / dur, 2), "picture speed", round(min(np.diff(Y) / np.diff(X)), 2), round(max(np.diff(Y) / np.diff(X)), 2), "sentence speed median", round(float(np.median(np.diff(Y) / np.diff(X))), 2))
run(sys.executable, f"{R}/tools/rbx/shadow_mix.py", f"{S}/vmix.wav")
kb = min(4200, int(30.2e6 * 8 / dur / 1000 - 200)); w, h = 1080, 1920; fs = w * h * 3 // 2; d = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f"{S}/master.mp4", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, bufsize=fs)
e = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{w}x{h}", "-r", "30", "-i", "-", "-i", f"{S}/vmix.wav", "-c:v", "libx265", "-preset", os.environ.get("PRESET", "medium"), "-b:v", f"{kb}k", "-x265-params", "log-level=error", "-tag:v", "hvc1", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
cur = -1; buf = b""
for j in idx:
    while cur < j:
        b_ = d.stdout.read(fs)
        if len(b_) < fs: break
        buf = b_; cur += 1
    e.stdin.write(buf)
e.stdin.close(); e.wait(); d.kill(); print("wrote", OUT, os.path.getsize(OUT), "kbps", kb)
