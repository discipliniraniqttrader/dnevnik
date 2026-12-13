#!/usr/bin/env python3
# usage: make_words_real.py <voice.mp3|wav> <script.json> <out.json>
# Real narration timing: speech segments from ffmpeg silencedetect (-38 dB, 0.15 s), sentences from script "narration"
# snapped to the nearest detected pause, words spread by syllable weight inside each sentence's speech time.
import json, re, subprocess, sys
mp3, script, out = sys.argv[1:4]
text = json.load(open(script))["narration"].strip()
SENT = [s for s in re.split(r"(?<=[.!?])\s+", text) if s]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
log = subprocess.run(["ffmpeg", "-nostats", "-i", mp3, "-af", "silencedetect=n=-38dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]; se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = []  # (start, end) silences
for i, a in enumerate(ss): sil.append((a, se[i] if i < len(se) else dur))
segs, t = [], 0.0
for a, b in sil:
    if a > t + 0.02: segs.append((t, a))
    t = b
if t < dur - 0.02: segs.append((t, dur))
segs = [(max(a, 0.03) if k == 0 else a, b) for k, (a, b) in enumerate(segs)]
def syl(w):
    c = re.sub(r"[^a-z0-9-]", "", w.lower())
    if "-" in c: return sum(syl(p) for p in c.split("-") if p)
    if c.endswith("'s"): c = c[:-2]
    n = len(re.findall(r"[aeiouy]+", c))
    if c.endswith("e") and not c.endswith(("le", "ee")) and n > 1: n -= 1
    if c.endswith("ed") and not c.endswith(("ted", "ded")) and n > 1: n -= 1
    return max(1, n)
def wt(w): return syl(w) + 0.35 * len(re.sub(r"[^A-Za-z0-9]", "", w)) / 4
sw = [sum(wt(w) for w in s.split()) for s in SENT]
Ls = [b - a for a, b in segs]; L = sum(Ls)
def u_at(k): return sum(Ls[:k + 1])  # speech time at the end of segment k (candidate boundary after seg k)
cands = list(range(len(segs) - 1)); bounds = []; last = -1
for i in range(len(SENT) - 1):
    want = sum(sw[:i + 1]) / sum(sw) * L
    left = len(SENT) - 2 - i  # boundaries still to place after this one
    ok = [k for k in cands if k > last and len(cands) - 1 - cands.index(k) >= left]
    k = min(ok, key=lambda k: abs(u_at(k) - want)); bounds.append(k); last = k
print("segments", len(segs), "sentences", len(SENT), "bounds", bounds)
words, k0 = [], 0
for i, s in enumerate(SENT):
    k1 = bounds[i] if i < len(bounds) else len(segs) - 1
    sg = segs[k0:k1 + 1]; k0 = k1 + 1
    ws = s.split(); x = [wt(w) for w in ws]; tot = sum(x); Lg = sum(b - a for a, b in sg); cum = 0
    def tmap(u):
        for a, b in sg:
            if u <= b - a + 1e-9: return a + u
            u -= b - a
        return sg[-1][1]
    for w, v in zip(ws, x):
        a, b = cum / tot * Lg, (cum + v) / tot * Lg; cum += v
        words.append({"w": w, "s": round(tmap(a + 1e-6), 3), "e": round(tmap(b), 3), "sent": i})
json.dump({"duration": round(dur + 0.5, 3), "words": words}, open(out, "w"), indent=1)
print(len(words), dur + 0.5)
