# usage: psalign.py audio script.json out.json  -> word-level forced alignment (pocketsphinx), with sentence ids
import json, re, subprocess, sys
from pocketsphinx import Decoder
audio, script, out = sys.argv[1:4]
txt = json.load(open(script))["narration"] if script.endswith(".json") else open(script).read()
SENT = [s for s in re.split(r"(?<=[.!?])\s+", txt.strip()) if s]
NUM = {"218": "two eighteen", "BC": "b c", "37": "thirty seven"}
def norm(w):
    w = w.replace("-", " ")
    w = NUM.get(re.sub(r"[^\w]", "", w), w)
    return [x for x in re.sub(r"[^a-z' ]", " ", w.lower()).split() if x]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
d = Decoder(samprate=16000, bestpath=False)
toks, owner = [], []
for si, s in enumerate(SENT):
    for wi, w in enumerate(s.split()):
        for t in norm(w): toks.append(t); owner.append((si, wi, w))
for t in set(toks):
    if d.lookup_word(t) is None and t.endswith("'s") and d.lookup_word(t[:-2]): d.add_word(t, d.lookup_word(t[:-2]) + " Z", True)
PRON = {"noob": "N UW B", "jingled": "JH IH NG G AH L D", "hobbs": "HH AA B Z", "strainer": "S T R EY N ER", "noob's": "N UW B Z", "trebuchet": "T R EH B Y UW SH EH T", "reloading": "R IY L OW D IH NG", "shadoof": "SH AH D UW F", "goatskin": "G OW T S K IH N", "longboats": "L AO NG B OW T S", "cairns": "K EH R N Z", "bleats": "B L IY T S", "stampedes": "S T AE M P IY D Z", "snowbank": "S N OW B AE NG K"}
for t in set(toks):
    if d.lookup_word(t) is None and t in PRON: d.add_word(t, PRON[t], True)
miss = [t for t in set(toks) if d.lookup_word(t) is None]
if miss: print("OOV", miss)
d.set_align_text(" ".join(toks))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ("<s>", "</s>", "<sil>", "(NULL)") and not s.word.startswith("[")]
segs = [(re.sub(r"\(\d+\)$", "", w), a, b) for w, a, b in segs]
assert len(segs) == len(toks), (len(segs), len(toks))
words = {}
for (t, a, b), (si, wi, w) in zip(segs, owner):
    k = (si, wi)
    if k in words: words[k]["e"] = round(b, 3)
    else: words[k] = {"w": w, "s": round(a, 3), "e": round(b, 3), "sent": si}
W = [words[k] for k in sorted(words)]
dur = len(raw) / 32000
json.dump({"duration": round(dur, 3), "words": W}, open(out, "w"), indent=1)
for si, s in enumerate(SENT):
    ws = [w for w in W if w["sent"] == si]; print(si, ws[0]["s"], ws[-1]["e"], s)
