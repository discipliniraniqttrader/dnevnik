# silent-cut word timing for rbx_night_shadow (about 3.2 words/s, longer pauses after the story beats); replaced by a real alignment once there is a voice
import json, re
Z = "/home/user/zenit"; nar = json.load(open(f"{Z}/topics/rbx_night_shadow/script.json"))["narration"]; W = []; t = 0.15
PAUSE = {0: .1, 3: .3, 5: .3, 7: .3, 10: .3, 13: .4, 15: .3, 18: .35, 20: .15, 22: .15, 25: .12, 27: .3, 29: .3, 31: .3, 32: .2, 33: .2, 34: .4, 35: .3, 36: .25, 37: .25, 38: .3, 39: .3, 40: .35, 41: .5, 42: .25, 43: .35, 44: .55}
for si, g in enumerate(s.split() for s in re.split(r"(?<=[.!?])\s+", nar.strip())):
    for w in g:
        d = (len(re.sub(r"\W", "", w)) + 3) / 6.6 / 4.0; W.append(dict(w=w, s=round(t, 3), e=round(t + d - .02, 3), sent=si)); t += d + (.1 if w.endswith(",") else 0)
    t += .14 + PAUSE.get(si, .06)
json.dump(dict(duration=round(W[-1]["e"] + 1.7, 3), words=W), open(f"{Z}/remotion/data/rbx_night_shadow_words.json", "w"))
S = {}
for w in W: S.setdefault(w["sent"], []).append(w)
print(round(W[-1]["e"] + 1.7, 2), " ".join(f"{k}:{round(g[0]['s']*30)}" for k, g in S.items()))
