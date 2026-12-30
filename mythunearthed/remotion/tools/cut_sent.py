# cut_sent.py SLUG id [id ...] : takes whole script lines out of data/SLUG_voice.wav and data/SLUG_words.json (run after voice_fit). The other lines keep their numbers.
import json, sys
import numpy as np, soundfile as sf
R = "/home/user/dnevnik/mythunearthed/remotion"; slug = sys.argv[1]; D = json.load(open(f"{R}/data/{slug}_words.json")); x, r = sf.read(f"{R}/data/{slug}_voice.wav")
for k in map(int, sys.argv[2:]):
    W = D["words"]; a = min(w["s"] for w in W if w["sent"] == k) - .06; b = min(w["s"] for w in W if w["s"] > a + .1 and w["sent"] > k) - .06; i, j, n = int(a * r), int(b * r), int(.008 * r); L, H = x[:i].copy(), x[j:].copy()
    L[-n:] *= np.linspace(1, 0, n); H[:n] *= np.linspace(0, 1, n); x = np.concatenate([L, H]); D["words"] = [dict(w, s=round(w["s"] - (b - a) * (w["s"] > a), 3), e=round(w["e"] - (b - a) * (w["s"] > a), 3)) for w in W if w["sent"] != k]; print("cut line", k, round(b - a, 2), "s")
D["duration"] = round(np.ceil(len(x) / r * 30) / 30, 3); x = np.pad(x, (0, max(0, int(D["duration"] * r) - len(x)))); sf.write(f"{R}/data/{slug}_voice.wav", x, r); json.dump(D, open(f"{R}/data/{slug}_words.json", "w")); print(slug, D["duration"], "s")
