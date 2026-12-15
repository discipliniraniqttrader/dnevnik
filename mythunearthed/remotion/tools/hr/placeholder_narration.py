# placeholder_narration.py <script.json> <out_words.json> -> placeholder word timing from script "narration" (sentences split as psalign.py / make_words_real.py do). Replace with psalign.py once the voice exists.
import json, re, sys
script, out = sys.argv[1:3]
text = json.load(open(script))["narration"].strip()
SENT = [s for s in re.split(r"(?<=[.!?])\s+", text) if s]
def syl(w):
    c = re.sub(r"[^a-z0-9-]", "", w.lower())
    if "-" in c: return sum(syl(p) for p in c.split("-") if p)
    n = len(re.findall(r"[aeiouy]+", c))
    if c.endswith("e") and not c.endswith(("le", "ee")) and n > 1: n -= 1
    return max(1, n)
t, words = 0.1, []
for i, s in enumerate(SENT):
    for w in s.split():
        d = 0.1 + 0.16 * syl(w); words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "sent": i}); t += d + (0.12 if w.endswith(",") else 0.02)
    t += 0.45
json.dump({"duration": round(t + 0.4, 3), "placeholder": True, "words": words}, open(out, "w"), indent=0)
print(len(SENT), "sentences", round(t, 1), "s")
