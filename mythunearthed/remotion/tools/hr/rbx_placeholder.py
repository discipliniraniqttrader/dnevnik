# rbx_placeholder.py NAME... -> data/NAME_words.json (one sent per sentence, ~3.0 words/s) until the voice exists
import json, re, sys
Z = "/home/user/zenit"
for name in sys.argv[1:]:
    nar = json.load(open(f"{Z}/topics/{name}/script.json"))["narration"]
    sents = [s.split() for s in re.split(r"(?<=[.!?])\s+", nar.strip()) if s]
    words, t = [], 0.3
    for si, g in enumerate(sents):
        for w in g:
            d = (len(re.sub(r"\W", "", w)) + 3) / 6.6 / 3.0
            words.append({"w": w, "s": round(t, 3), "e": round(t + d - 0.03, 3), "sent": si}); t += d
            if w.endswith(","): t += 0.12
        t += 0.3
    json.dump({"duration": round(t + 0.6, 2), "placeholder": True, "words": words}, open(f"{Z}/remotion/data/{name}_words.json", "w"))
    print(name, len(sents), "sentences", round(t, 2), "s")
