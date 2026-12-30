# voice_fit.py SLUG VOICE.mp3 [tempo] [semitones] [tail] : real voice -> data/SLUG_voice.wav + data/SLUG_words.json
# Aligns the words to the script, keeps the script's sentence numbers, tightens long pauses between and inside sentences.
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
Z = "/home/user/zenit"; R = f"{Z}/remotion"; slug, mp3 = sys.argv[1:3]; tempo, semi, tail = [float(a) for a in (sys.argv[3:] + ["1", "0", "0.9"][len(sys.argv) - 3:])]; sr = 48000
J = json.load(open(f"{Z}/topics/{slug}/script.json")); text = " ".join(J["sentences"]) if "sentences" in J else J["narration"]; ids = J.get("sentence_ids"); tmp = tempfile.mkdtemp()
f = ["silenceremove=start_periods=1:start_threshold=-45dB"] + ([f"rubberband=tempo={tempo}:pitch={2 ** (semi / 12):.5f}"] if tempo != 1 or semi else [])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", ",".join(f), "-ac", "1", "-ar", str(sr), f"{tmp}/v.wav"], check=True); open(f"{tmp}/t.txt", "w").write(text)
subprocess.run([sys.executable, f"{R}/tools/hr/fwalign.py", f"{tmp}/v.wav", f"{tmp}/t.txt", f"{tmp}/w.json"], check=True)
W = json.load(open(f"{tmp}/w.json"))["words"]; x, _ = sf.read(f"{tmp}/v.wav"); stops = [w["e"] for i, w in enumerate(W) if i + 1 == len(W) or W[i + 1]["sent"] != w["sent"]]
if "sentences" in J:   # number the words by script line, always: a line may hold two sentences, and the aligner may join two, so equal counts prove nothing
    L = [q for q, s in enumerate(J["sentences"]) for _ in s.split()]; assert len(L) == len(W), (len(L), len(W)); [w.update(sent=q) for w, q in zip(W, L)]
n = W[-1]["sent"] + 1; assert ids is None or len(ids) == n, (n, len(ids))
env = np.convolve(np.abs(x), np.ones(960) / 960, "same"); thr = .02 * np.abs(x).max(); quiet = env < thr
# every silence longer than the cap is cut down to the cap: longer after a sentence than inside one
ends = np.array(stops); keep = np.ones(len(x), bool); i = 0; cut = 0
while i < len(x):
    if not quiet[i]: i += 1; continue
    j = i
    while j < len(x) and quiet[j]: j += 1
    cap = .26 if np.min(np.abs(ends - i / sr)) < .3 else .13; L = (j - i) / sr
    if L > cap and j < len(x): a = i + int(cap * .55 * sr); b = j - int(cap * .45 * sr); keep[a:b] = False; cut += (b - a) / sr
    i = j
pos = np.cumsum(keep) / sr; at = lambda t: float(pos[min(len(pos) - 1, max(0, int(t * sr)))]); lead = .1; y = x[keep]; 
B = {int(k): t for k, t in J.get("beats", {}).items()}   # story beats: extra silence after chosen sentences
last = np.where(np.abs(y) > thr)[0][-1] + int(.08 * sr); y = y[:last]

sid = lambda q: ids[q] if ids else q; out = []; p0 = 0; off = {}; add = 0.0
for q in range(n):   # insert the beats right before the next sentence
    off[q] = add; nx = next((w for w in W if w["sent"] == q + 1), None)
    if nx and sid(q) in B: c = int((at(nx["s"]) - .05) * sr); out += [y[p0:c], np.zeros(int(B[sid(q)] * sr))]; p0 = c; add += B[sid(q)]
y = np.concatenate(out + [y[p0:]])
words = [dict(w=w["w"], s=round(at(w["s"]) + lead + off[w["sent"]], 3), e=round(max(at(w["e"]), at(w["s"]) + .06) + lead + off[w["sent"]], 3), sent=ids[w["sent"]] if ids else w["sent"]) for w in W]; dur = np.ceil((lead + len(y) / sr + tail) * 30) / 30
o = np.concatenate([np.zeros(int(lead * sr)), y]); o = np.pad(o, (0, max(0, int(dur * sr) - len(o)))); sf.write(f"{R}/data/{slug}_voice.wav", o / np.abs(o).max() * .9, sr); json.dump(dict(duration=round(dur, 3), words=words), open(f"{R}/data/{slug}_words.json", "w"))
print(slug, "duration", round(dur, 2), "silence cut", round(cut, 2), "words/s", round(len(words) / dur, 2)); S = {}
for w in words: S.setdefault(w["sent"], w["s"])
print({k: round(v, 1) for k, v in S.items()})
import sys as _s; _s.path.insert(0, f"{R}/tools"); from onset import snap; snap(slug)
