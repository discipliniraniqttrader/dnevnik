# placeholder_words.py NAME [NAME...] -> data/NAME_words.json from topics/NAME/script.json, with NO audio.
# Words are spread at ~2.9 words/s overall, pauses included (letters-weighted), with pauses after commas (0.12 s), sentence ends (0.28 s) and the
# question (0.35 s). Sentence 0 = the whole "open"; the narration repeats the open, so it is dropped from the body.
# "..." inside a sentence ("a temple... with no engines?") does not end it. Replace with psalign/edit/assemble once voices exist.
import json, re, sys
R = "/home/user/zenit/remotion"; Z = "/home/user/zenit"
WPS = 2.9

def sentences(t):
    t = re.sub(r"\s+", " ", t.strip()); out, cur = [], []
    toks = t.split(" ")
    for i, w in enumerate(toks):
        cur.append(w); nx = toks[i + 1] if i + 1 < len(toks) else ""
        end = re.search(r"[.?!]$", w) and not (w.endswith("...") and nx[:1].islower())
        if end or not nx: out.append(cur); cur = []
    return out

for name in sys.argv[1:]:
    S = json.load(open(f"{Z}/topics/{name}/script.json"))
    op, nar = sentences(S["open"]), sentences(S["narration"])
    body = nar[len(op):]
    assert [" ".join(s) for s in nar[:len(op)]] == [" ".join(s) for s in op], "narration does not start with the open"
    groups = [sum(op, [])] + body
    words, t = [], 0.0
    mean = sum(len(re.sub(r"\W", "", w)) + 2 for g in groups for w in g) / sum(len(g) for g in groups)
    for si, g in enumerate(groups):
        for w in g:
            d = (len(re.sub(r"\W", "", w)) + 2) / mean / WPS
            if re.sub(r"\D", "", w): d *= 1.4                       # numbers are read slower
            words.append({"w": w, "s": round(t, 3), "e": round(t + d - 0.03, 3), "sent": si}); t += d
            if w.endswith(","): t += 0.12
            elif w.endswith("..."): t += 0.25
            elif re.search(r"[.?!]$", w): t += 0.35 if si == 1 else 0.28
    k = (len(words) / WPS) / t                                         # overall rate (pauses included) = WPS
    for w in words: w["s"] = round(w["s"] * k, 3); w["e"] = round(w["e"] * k, 3)
    dur = round(t * k + 0.1, 3)
    json.dump({"duration": dur, "estimated": True, "placeholder": True, "wps": WPS, "words": words}, open(f"{R}/data/{name}_words.json", "w"), indent=1)
    print(name, "sentences", len(groups), "words", len(words), "dur", dur)
    for si, g in enumerate(groups): print(f"  {si:2d} {next(w['s'] for w in words if w['sent'] == si):6.2f}  {' '.join(g)}")
