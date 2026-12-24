# fwalign.py audio script.txt out.json -> words.json {duration, words:[{w,s,e,sent}]}: faster-whisper word timings matched to the script
import json, re, subprocess, sys, difflib, numpy as np
from faster_whisper import WhisperModel
audio, script, out = sys.argv[1:4]
SENT = [s for s in re.split(r"(?<=[.!?])\s+", open(script).read().replace("\n", " ").strip()) if s]
SW = [(w, si) for si, s in enumerate(SENT) for w in s.split()]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32); dur = len(x) / 16000
segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(x, word_timestamps=True, language="en")
R = [(w.word.strip(), w.start, w.end) for sg in segs for w in sg.words]
n = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
sm = difflib.SequenceMatcher(None, [n(w) for w, _ in SW], [n(w) for w, _, _ in R], autojunk=False)
T = [None] * len(SW)
for a, b, k in sm.get_matching_blocks():
    for i in range(k): T[a + i] = (R[b + i][1], R[b + i][2])
for i in range(len(T)):  # fill unmatched words between neighbours
    if T[i] is None:
        j = i
        while j < len(T) and T[j] is None: j += 1
        s0 = T[i - 1][1] if i else 0.0; s1 = T[j][0] if j < len(T) else dur; k = j - i
        for q in range(k): T[i + q] = (s0 + (s1 - s0) * q / k, s0 + (s1 - s0) * (q + 1) / k)
W = [{"w": w, "s": round(t[0], 3), "e": round(t[1], 3), "sent": si} for (w, si), t in zip(SW, T)]
json.dump({"duration": round(dur, 3), "words": W}, open(out, "w"))
gaps = [W[i + 1]["s"] - W[i]["e"] for i in range(len(W) - 1)]
print("words", len(W), "matched", sum(k for *_, k in sm.get_matching_blocks()), "wps", round(len(W) / dur, 2), "longest pause", round(max(gaps), 2), "sentences", len(SENT))
