# timing.py SLUG RATE : placeholder word timing (before the real voice) from the sentences in topics/SLUG/script.json
import json, re, sys
Z = "/home/user/dnevnik/mythunearthed"
def timing(slug, S, rate):
    W, T, n = [], .12, sum(len(s.split()) for s in S.values()); raw = lambda w: len(re.sub(r"\W", "", w)) + 3; tot = sum(raw(w) for s in S.values() for w in s.split()); gaps = .1 * sum(s.count(",") for s in S.values()) + .16 * len(S); f = (n / rate - gaps) / tot
    for k, s in S.items():
        for w in s.split(): d = raw(w) * f; W.append(dict(w=w, s=round(T, 3), e=round(T + d - .03, 3), sent=k)); T += d + (.1 if w.endswith(",") else 0)
        T += .16
    json.dump(dict(duration=round(T + .9, 2), placeholder=True, words=W), open(f"{Z}/remotion/data/{slug}_words.json", "w")); print(slug, n, "words", round(T + .9, 1), "s")
j = json.load(open(f"{Z}/topics/{sys.argv[1]}/script.json")); timing(sys.argv[1], dict(zip(j.get("sentence_ids", range(999)), j["sentences"])), float(sys.argv[2]))
