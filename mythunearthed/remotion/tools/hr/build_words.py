# build_words.py NAME [open.wav]  -> remotion/data/NAME_words.json (+ data/NAME_voice.wav). Without open audio: placeholder open span.
import json, re, sys, subprocess
NAME = sys.argv[1]; OPENW = sys.argv[2] if len(sys.argv) > 2 else None
SP = "/home/user/zenit/remotion/tools/hr/work"; R = "/home/user/zenit/remotion"
OPEN = {"hr_hypocaust": "This floor could burn your feet. And there's no fire in the room.",
        "hr_hannibal_rock": "This rock is blocking Hannibal's army. So they set it on fire.",
        "hr_yakhchal": "This is a freezer. In the desert. With no electricity."}[NAME]
B = json.load(open(f"{SP}/{NAME}_body.json"))
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", re.sub(r"[^a-z]", "", w.lower()))))
if OPENW is None:
    GAP, OD = 0.25, 3.4; ws = OPEN.split(); tot = sum(syl(w) for w in ws); t = 0.0; ow = []
    for w in ws: d = syl(w) / tot * OD; ow.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "sent": 0}); t += d
    off = OD + GAP; ph = True
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-t", str(off), "-i", "anullsrc=r=48000:cl=mono", "-i", f"{SP}/{NAME}_body.wav", "-filter_complex", "[0:a][1:a]concat=n=2:v=0:a=1", "-ac", "1", "-ar", "48000", f"{R}/data/{NAME}_voice.wav"], check=True)
else:
    ow = json.load(open(OPENW + ".json"))["words"]; off = float(sys.argv[3]); ph = False
words = ow + [{**w, "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3), "sent": w["sent"] + 1} for w in B["words"]]
dur = round(off + B["duration"] + 0.1, 3)
json.dump({"duration": dur, "open_placeholder": ph, "words": words}, open(f"{R}/data/{NAME}_words.json", "w"), indent=1)
print(NAME, "duration", dur, "open offset", off)
