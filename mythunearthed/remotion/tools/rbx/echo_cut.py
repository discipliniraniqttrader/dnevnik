# echo_cut.py LONG.json : builds the shorter echo script from the long timing. Sentence numbers stay as in the long version, so every shot keeps its number.
import json, sys
Z = "/home/user/dnevnik/mythunearthed"; d = json.load(open(sys.argv[1])); o = {}
for w in d["words"]: o.setdefault(w["sent"], []).append(w)
CUT = {2, 7, 8, 9, 10, 17, 19, 22, 23, 26, 34, 35}
NEW = {11: "Then the Hush came, carrying a glass jar.", 16: "Nothing worth stealing.", 20: "So I ran straight at the Hush.", 27: "It blew me into the pond, and I saw two ripples meet.", 33: "And the loudest scream in the world made no sound.", 39: "The Hush begged, but he had no voice left."}
out, t, pe = [], 0.0, 0.0; est = lambda w: 0.10 + 0.045 * len(w.strip(".,"))
for k, ws in o.items():
    gap = ws[0]["s"] - (o[k - 1][-1]["e"] if k else 0)
    if k in CUT: continue
    t += gap; b = ws[0]["s"]
    if k in NEW:
        for w in NEW[k].split(): L = est(w); out.append({"w": w, "s": round(t, 3), "e": round(t + L, 3), "sent": k}); t += L + 0.015 + (0.12 if w.endswith(",") else 0)
        t = out[-1]["e"]
    else:
        for w in ws: out.append({**w, "s": round(t + w["s"] - b, 3), "e": round(t + w["e"] - b, 3)})
        t = out[-1]["e"]
K = 0.9   # a slightly quicker read: about 3.5 words a second with the pauses
for w in out: w["s"] = round(w["s"] * K, 3); w["e"] = round(w["e"] * K, 3)
t *= K
json.dump({"duration": round(t + 0.8, 2), "words": out}, open(f"{Z}/remotion/data/rbx_echo_words.json", "w"))
S = {}
for w in out: S.setdefault(w["sent"], []).append(w["w"])
p = f"{Z}/topics/rbx_echo/script.json"; j = json.load(open(p)); j["sentences"] = [" ".join(v) for v in S.values()]; j["sentence_ids"] = list(S); json.dump(j, open(p, "w"), indent=1, ensure_ascii=False)
open(f"{Z}/topics/rbx_echo/script.txt", "w").write("\n".join(j["sentences"]) + "\n")
print(round(t + 0.8, 1), "s", len(out), "words; Hush at", [w["s"] for w in out if w["sent"] == 11][0]); print("\n".join(f"{k:2d} {' '.join(v)}" for k, v in S.items()))
