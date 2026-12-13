# assemble.py NAME -> data/NAME_voice.wav + data/NAME_words.json: open line (trimmed) + 0.15 s + body (pause after the question tightened)
import json, subprocess, sys, numpy as np
NAME = sys.argv[1]; SP = "/home/user/zenit/remotion/tools/hr/work"; R = "/home/user/zenit/remotion"; V = "/home/user/zenit/voices_b12/hr2"
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
SR = 48000
op = load(f"{V}/{NAME}_open.mp3"); OW = json.load(open(f"{SP}/{NAME}_open.json"))["words"]
x = op[:SR // 100 * 1]; e = np.array([np.sqrt(np.mean(op[i:i + 480] ** 2)) for i in range(0, len(op) - 480, 480)])
last = (np.where(20 * np.log10(e + 1e-9) > -40)[0][-1] + 1) * 0.01 + 0.04
op = op[: int(last * SR)]; n = int(0.02 * SR); op[-n:] *= np.linspace(1, 0, n)
GAP = 0.15
body = load(f"{SP}/{NAME}_body.wav"); B = json.load(open(f"{SP}/{NAME}_body.json"))["words"]
qe = max(w["e"] for w in B if w["sent"] == 0); s1 = min(w["s"] for w in B if w["sent"] == 1)
a, b = qe + 0.035, s1 - 0.025; cut = max(0.0, b - a)
if cut > 0:
    ia, ib = int(a * SR), int(b * SR); k = int(0.008 * SR)
    seg2 = body[ib:].copy(); seg2[:k] *= np.linspace(0, 1, k); body = np.concatenate([body[:ia] * np.r_[np.ones(ia - k), np.linspace(1, 0, k)], seg2])
off = len(op) / SR + GAP
out = np.concatenate([op, np.zeros(int(GAP * SR), np.float32), body]).astype(np.float32)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", f"{R}/data/{NAME}_voice.wav"], input=out.tobytes(), check=True)
words = [{**w, "sent": 0} for w in OW if w["s"] < last]
for w in B:
    sh = -cut if w["s"] >= b - 1e-6 else 0.0
    words.append({"w": w["w"], "s": round(w["s"] + sh + off, 3), "e": round(w["e"] + sh + off, 3), "sent": w["sent"] + 1})
dur = round(len(out) / SR + 0.1, 3)
json.dump({"duration": dur, "open_placeholder": False, "words": words}, open(f"{R}/data/{NAME}_words.json", "w"), indent=1)
q1 = min(w["s"] for w in words if w["sent"] == 2)
print(NAME, "open", round(last, 2), "q pause cut", round(cut, 3), "dur", dur, "first fail starts", round(q1, 2))
