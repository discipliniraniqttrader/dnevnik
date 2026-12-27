# giant_cut.py : shorter "last line" script and placeholder timing at the real reading speed. Sentence numbers stay as in the long version, so every shot keeps its number.
import json, re, subprocess
Z = "/home/user/dnevnik/mythunearthed"; p = f"{Z}/topics/rbx_last_line/script.json"; j = json.load(open(p)); o = dict(zip(j["sentence_ids"], j["sentences"]))
for k in (10, 17, 18, 27, 30): o.pop(k, None)
o[8] = "Every night at eight, my grandma climbs to his ear and sings him one song."; o[31] = "So I sang the last line."
j["sentences"], j["sentence_ids"] = list(o.values()), list(o); j["narration"] = " ".join(o.values()); json.dump(j, open(p, "w"), indent=1, ensure_ascii=False); open(f"{Z}/topics/rbx_last_line/script.txt", "w").write("\n".join(o.values()) + "\n")
def timing(slug, S, rate):
    W, T, n = [], .12, sum(len(s.split()) for s in S.values()); raw = lambda w: len(re.sub(r"\W", "", w)) + 3; tot = sum(raw(w) for s in S.values() for w in s.split()); gaps = .1 * sum(s.count(",") for s in S.values()) + .16 * len(S); f = (n / rate - gaps) / tot
    for k, s in S.items():
        for w in s.split(): d = raw(w) * f; W.append(dict(w=w, s=round(T, 3), e=round(T + d - .03, 3), sent=k)); T += d + (.1 if w.endswith(",") else 0)
        T += .16
    json.dump(dict(duration=round(T + .9, 2), placeholder=True, words=W), open(f"{Z}/remotion/data/{slug}_words.json", "w")); print(slug, n, "words", round(T + .9, 1), "s")
timing("rbx_last_line", o, 3.75); q = json.load(open(f"{Z}/topics/hr_river_pier/script.json"))["sentences"]; timing("hr_river_pier", dict(enumerate(q)), 3.45)
