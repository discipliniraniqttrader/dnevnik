# onset.py SLUG : moves the first word of a sentence to the moment it is really heard (whisper starts it too early after a pause)
import json, sys
import numpy as np, soundfile as sf
def snap(slug, R="/home/user/zenit/remotion"):
    x, r = sf.read(f"{R}/data/{slug}_voice.wav"); p = f"{R}/data/{slug}_words.json"; D = json.load(open(p)); W = D["words"]; h = r // 100; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); q = e < .02
    for a, b in zip(W, W[1:]):
        if a["w"][-1] not in ".?!\"": continue
        on = [k / 100 for k in range(max(6, int((a["e"] - .25) * 100)), min(int((b["s"] + .6) * 100), len(q))) if q[k - 6:k].all() and not q[k]]
        if on and .1 < (t := min(on, key=lambda t: abs(t - b["s"]))) - b["s"]: print(b["w"], b["s"], "->", t); b["s"] = round(t - .02, 3); b["e"] = round(max(b["e"], b["s"] + .08), 3)
    for a, b in zip(W, W[1:]): b["s"] = max(b["s"], a["s"] + .03); b["e"] = max(b["e"], b["s"] + .05)
    json.dump(D, open(p, "w"))
if __name__ == "__main__": snap(sys.argv[1])
