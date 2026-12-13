# estimate_words.py -> data/hr_{hypocaust,hannibal_rock,yakhchal}_words.json, rebuilt WITHOUT audio after the 12.2026 container loss.
# Uses the sentence spans pocketsphinx printed for the _fast and _open voices (kept in the transcript), spreads each sentence's words
# over its span by letter count, then applies the same cuts as edit.py and the same splice as assemble.py. Word times are estimates
# (sentence starts are exact to ~10 ms); re-run psalign/edit/assemble on real voices to replace them.
import json, re
R = "/home/user/zenit/remotion"
FAST = {
"hr_hypocaust": """0 0.0 3.11 How do you heat a stone bath house, two thousand years ago?
1 3.27 4.67 Light a fire in the middle of the room?
2 4.84 6.34 Now everyone's choking on smoke.
3 6.47 8.02 Cut a hole in the roof for the smoke?
4 8.11 9.35 Now the heat goes out with it.
5 9.49 10.97 Bring in pots of hot coals?
6 11.03 12.77 Your feet are still on freezing stone.
7 12.94 14.79 Heat the water outside and carry it in?
8 14.93 16.43 It's cold by the time it arrives.
9 16.54 18.01 Make the slaves run faster?
10 18.07 18.75 They drop it.
11 18.9 20.59 So the Romans did something wild.
12 20.72 22.54 They lifted the entire floor.
13 22.61 24.43 Onto hundreds of little brick pillars.
14 24.52 31.63 Then they lit a furnace outside, and the hot air rushed under the floor, between the pillars, and up through hollow tiles hidden inside the walls.
15 31.72 33.24 The smoke went out through the walls.
16 33.3 34.36 The heat stayed in.
17 34.45 36.12 The whole room became the heater.
18 36.26 36.86 One problem.
19 37.0 38.14 It worked too well.
20 38.14 41.14 The floors got so hot, bathers had to wear wooden sandals.
21 41.14 42.26 Or they'd burn their feet.""",
"hr_hannibal_rock": """0 0.0 2.35 How do you get thirty-seven elephants over the Alps?
1 2.63 4.04 218 BC.
2 4.22 5.58 Hannibal is invading Rome.
3 5.84 6.78 Sail them to Italy?
4 6.94 8.6 The Roman navy owns the sea.
5 8.75 9.72 Go along the coast?
6 9.82 11.17 The Roman army is waiting there.
7 11.32 12.39 So, the mountains.
8 12.51 13.66 Just walk them over?
9 13.75 15.51 Snow, ice, cliffs.
10 15.63 17.69 Men and animals slide right off the path.
11 17.79 19.42 Locals roll boulders down on you.
12 19.57 21.02 You keep climbing anyway.
13 21.14 24.72 Until, near the top, a landslide has wiped out the only path.
14 24.84 26.66 And a giant rock blocks the way.
15 26.79 27.4 Smash it?
16 27.49 28.73 Swords bounce off.
17 28.73 29.3 Push it?
18 29.4 31.1 It weighs more than your whole army.
19 31.24 31.9 Go back?
20 32.0 33.1 Not after all this.
21 33.22 37.72 So Hannibal's men cut down trees, pile them around the rock, and set it all on fire.
22 37.84 41.18 When the rock is glowing hot, they pour sour wine all over it.
23 41.29 42.46 The rock cracks.
24 42.56 44.64 They hack a path through it, for days.
25 44.73 46.43 And the elephants walk into Italy.
26 46.57 47.94 Most of them died that winter.
27 48.01 48.81 But it didn't matter.
28 48.9 50.82 Hannibal was already in Italy.""",
"hr_yakhchal": """0 0.0 3.08 How do you make ice in the middle of the desert, without electricity?
1 3.26 4.16 Ancient Persia.
2 4.23 5.74 Forty-five degrees in summer.
3 5.89 7.04 Leave water out at night?
4 7.04 8.25 It barely gets cold enough.
5 8.37 9.9 Bring snow down from the mountains?
6 9.9 11.35 It's melted before you arrive.
7 11.49 12.35 Hide it in a hole?
8 12.35 13.79 The sun melts it by noon.
9 13.95 15.21 Build a roof over the hole?
10 15.28 16.08 Now it's an oven.
11 16.25 17.73 So the Persians built this.
12 17.83 21.0 First, a wall, as tall as a house, running east to west.
13 21.07 23.98 Its shadow keeps a shallow pool in the shade all day.
14 24.06 26.19 On cold winter nights, the water freezes.
15 26.28 33.08 Workers cut the ice, and carry it into a giant clay dome, with walls two meters thick, made of a special mortar that blocks the heat.
16 33.21 35.42 Under it, a pit dug deep into the ground.
17 35.51 37.46 Wind towers pull the warm air out.
18 37.46 38.8 And the ice stays frozen...
19 38.8 39.98 all summer long.
20 40.11 40.89 In a desert.
21 40.99 42.85 They even used it to make frozen desserts.
22 42.92 45.08 And some of these domes are still standing today.""",
}
OPEN = {
"hr_hypocaust": ("""0 0.0 1.71 This floor could burn your feet.
1 1.79 3.28 And there's no fire in the room.""", 3.31),
"hr_hannibal_rock": ("""0 0.0 2.05 This rock is blocking Hannibal's army.
1 2.23 3.7 So they set it on fire.""", 3.64),
"hr_yakhchal": ("""0 0.0 1.17 This is a freezer.
1 1.47 2.22 In the desert.
2 2.41 3.7 With no electricity.""", 3.6),
}
CUT = {"hr_hypocaust": ([3, 4, 9, 10], 21), "hr_hannibal_rock": ([1, 5, 6, 11, 12, 19, 20], 25), "hr_yakhchal": ([1, 2, 5, 6], 20)}

def words(spans):
    out = []
    for line in spans.strip().splitlines():
        i, s, e, txt = line.split(" ", 3); i, s, e = int(i), float(s), float(e)
        ws = txt.split(); L = [len(re.sub(r"\W", "", w)) + 1 for w in ws]; tot = sum(L); t = s
        for w, l in zip(ws, L):
            d = (e - s) * l / tot; out.append({"w": w, "s": round(t, 3), "e": round(t + d - 0.03, 3), "sent": i}); t += d
    return out

for name in FAST:
    W = words(FAST[name]); cut, last = CUT[name]
    ns = max(w["sent"] for w in W) + 1
    sp = {i: (min(w["s"] for w in W if w["sent"] == i), max(w["e"] for w in W if w["sent"] == i)) for i in range(ns)}
    keep = [i for i in range(last + 1) if i not in cut]
    runs, cur = [], []
    for i in keep:
        if cur and i != cur[-1] + 1: runs.append(cur); cur = []
        cur.append(i)
    runs.append(cur)
    lo = lambda i: 0.0 if i == 0 else (sp[i - 1][1] + sp[i][0]) / 2
    hi = lambda i: sp[i][1] + 0.06 if i == last else (sp[i][1] + sp[i + 1][0]) / 2
    Rg = [(lo(r[0]), hi(r[-1])) for r in runs]
    B, off, smap = [], 0.0, {}
    for a, b in Rg:
        for w in W:
            if a <= w["s"] < b and w["sent"] in keep:
                smap.setdefault(w["sent"], len(smap)); B.append({"w": w["w"], "s": w["s"] - a + off, "e": min(w["e"], b) - a + off, "sent": smap[w["sent"]]})
        off += b - a
    ospans, olast = OPEN[name]
    qe = max(w["e"] for w in B if w["sent"] == 0); s1 = min(w["s"] for w in B if w["sent"] == 1)
    a, b = qe + 0.035, s1 - 0.025; c = max(0.0, b - a); o = olast + 0.15
    out = [{**w, "sent": 0} for w in words(ospans)]
    for w in B:
        sh = -c if w["s"] >= b - 1e-6 else 0.0
        out.append({"w": w["w"], "s": round(w["s"] + sh + o, 3), "e": round(w["e"] + sh + o, 3), "sent": w["sent"] + 1})
    dur = round(o + off - c + 0.1, 3)
    json.dump({"duration": dur, "estimated": True, "words": out}, open(f"{R}/data/{name}_words.json", "w"), indent=1)
    print(name, "sentences", max(w["sent"] for w in out) + 1, "dur", dur, "first fail", min(w["s"] for w in out if w["sent"] == 2))
