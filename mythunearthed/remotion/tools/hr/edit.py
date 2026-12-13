# edit.py NAME  -> cuts sentences from the _fast voice, writes body wav + words (body only) + edited narration
import json, re, subprocess, sys
NAME = sys.argv[1]; SP = "/home/user/zenit/remotion/tools/hr/work"
CUT = {"hr_hypocaust": ([3, 4, 9, 10], 21), "hr_hannibal_rock": ([1, 5, 6, 11, 12, 19, 20], 25), "hr_yakhchal": ([1, 2, 5, 6], 20)}[NAME]
cut, last = CUT
A = json.load(open(f"{SP}/{NAME}_ps.json")); W = A["words"]
ns = max(w["sent"] for w in W) + 1
sp = {i: (min(w["s"] for w in W if w["sent"] == i), max(w["e"] for w in W if w["sent"] == i)) for i in range(ns)}
keep_s = [i for i in range(last + 1) if i not in cut]
# keep ranges: contiguous runs of kept sentences, bounded at the mid-gap to neighbours
runs, cur = [], []
for i in keep_s:
    if cur and i != cur[-1] + 1: runs.append(cur); cur = []
    cur.append(i)
runs.append(cur)
def lo(i): return 0.0 if i == 0 else (sp[i - 1][1] + sp[i][0]) / 2
def hi(i): return sp[i][1] + 0.06 if i == last else (sp[i][1] + sp[i + 1][0]) / 2
R = [(round(lo(r[0]), 3), round(hi(r[-1]), 3)) for r in runs]
print("keep", R)
src = f"/home/user/zenit/voices_b12/hr2/{NAME}_fast.mp3"
fl = []; 
for k, (a, b) in enumerate(R):
    fl.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-0.012:.3f}:d=0.012[s{k}]")
fl.append("".join(f"[s{k}]" for k in range(len(R))) + f"concat=n={len(R)}:v=0:a=1[o]")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-filter_complex", ";".join(fl), "-map", "[o]", "-ac", "1", "-ar", "48000", f"{SP}/{NAME}_body.wav"], check=True)
out, off, sent_map = [], 0.0, {}
for (a, b) in R:
    for w in W:
        if a <= w["s"] < b and w["sent"] in keep_s:
            sent_map.setdefault(w["sent"], len(sent_map))
            out.append({"w": w["w"], "s": round(w["s"] - a + off, 3), "e": round(min(w["e"], b) - a + off, 3), "sent": sent_map[w["sent"]]})
    off += b - a
txt = json.load(open(f"/home/user/zenit/topics/{NAME}/script.json"))["narration"]
SENT = [s for s in re.split(r"(?<=[.!?])\s+", txt.strip()) if s]
json.dump({"duration": round(off, 3), "words": out, "narration": " ".join(SENT[i] for i in keep_s)}, open(f"{SP}/{NAME}_body.json", "w"), indent=1)
print(NAME, "body", round(off, 2), "s")
for i in keep_s: print(" ", SENT[i])
