# HR_RULES: measurable rules for History Reloaded (from the winners' data, 25.12.2026)

Sources:
- HR_ANALYSIS.md
- data/analytics/analytics_hr_28d_2026-12-23.csv
- voices_b12/hr3/analytics/hr_crane_retention.csv: the ONLY per-second curve we have
- hr_now_17_12.csv
- INTROS.md, MAKE_IT_BETTER.md
- the winners' scripts: topics/hr_treadwheel_crane and topics/hr_bouncing_bomb
- the shot lists: cranebuild.ts, fishbuild.ts

Honest limits:
- Per-second retention exists only for the crane.
- The threat-format clips (flood, wolves, bear, lava, pirates, bison) have only aggregate numbers: 39–51% engaged, 63–82% viewed.
- Our new no-voice clips are not published, so their drop points below are PREDICTIONS from the known drop patterns. They are not measurements.

## 0. What the winners measure

| | Crane (winner) | Bomb | Siege mine | Our threat clips |
|---|---|---|---|---|
| Views / engaged % | 14.5k / 58.2% | 3.2k / 50.5% | 6.1k / 49.7% | 1.0–2.5k / 39–46% |
| Length | 74 s | 40 s | 40 s | 42–55 s |
| Sentences / avg s per sentence | 36 / 2.0 s | 12 / ~3.3 s | n/a | 13–17 / 2.8–3.9 s |
| Frame 1 | the 3-ton stone + men already pushing | the dam (the target) | a static wall (the known drop) | family standing / person standing |
| Mechanism (the thing being built) first visible | 0 s; first fix (logs) at 6.3 s | the first attempt in sentence 2 | ~10 s (the known weak spot) | fish weir V: 20.5 s; lean-to roof: 13 s |
| Camera setups | 2 (one continuous build + one ending insert) | few | few | 14–16 |
| Build is cumulative (each fix stays on screen) | yes, 12 steps on one object | yes | duel, one location | no: cuts between places (camp, river, rack, family) |
| Payoff | "Now four men lift what fifty couldn't move" = the title paradox, on screen | "Boom" + a twist fact | a big collapse | a family eating + a recap line |

Crane retention (index):
- 0 s: 150; 5 s: 116; 10 s: 97; 15 s: 93. Then about 1 point lost per 3 s, flat all the way through the build (30 s: 83; 60 s: 75).
- The only late drop is the trailing fact at 70–74 s (69 → 59).
- Takeaways:
  1. The opening 5 s is where viewers are lost.
  2. A cumulative build holds them.
  3. Anything after the payoff loses them.

## 1. Rules (each scored 1–10 per script, and PASS/FAIL per clip)

R1. **FIRST 2 S = THREAT + MECHANISM SITE, IN MOTION.**
- Frame 1 shows the place where the mechanism will be built (the river, the jar, the shelter spot), with something already moving: fish darting, a splash, a strike.
- Forbidden: an establishing shot, a family standing, a static person, text on a static frame.
- Data: 5 of 7 clips lose the most viewers at 3.5–4.7 s after a static open; the siege mine's biggest drop was its 0–3 s static wall.
- Measure: subject motion within frame 0–10, and the mechanism site in frame 1.

R2. **MECHANISM VISIBLE BY 6 S.**
- The first build step (the first stick or part placed) is on screen by 6.0 s. Crane: 6.3 s.
- The first FAIL is shown by 4 s (the problem made visible).

R3. **SCREEN SHARE.**
- At least 80% of runtime has the mechanism or build as the main subject: centered, taking ≥30% of the frame.
- Character-only or face shots: ≤10% of runtime.
- A head is never more than 15% of frame height. The crane shows its workers small and full-body, and the machine always fills the frame.

R4. **CUMULATIVE BUILD, ONE LOCATION.**
- Every "so you…" adds ONE physical part that stays visible to the end.
- One location; no cuts to a camp or a family mid-clip.
- ≤6 camera setups in total. Cut only when a new part appears; otherwise hold or slowly push in.

R5. **RHYTHM.**
- Average ≤2.6 s per sentence, and every sentence names a visible change (crane: 2.0 s).
- Each fail appears on screen within 1.0 s of being named.
- Delete any line that does not change the mechanism. That includes lines about feelings, "think like…", family reactions, and "every morning…" exposition without a visible change.

R6. **PAYOFF = THE TITLE NUMBER, THEN END.**
- The last sentence states the title's number or paradox while the finished mechanism and its result are on screen, as a number tag.
- The clip ends ≤1.5 s after it. No recap, no family epilogue, no "this is X, used since…" tail (crane: −10 points in the last 4 s).

R7. **LENGTH 35–45 S** (36–40 s gives 81–85% viewed; 65 s gives 67%).

R8. **TITLE = "How <who> <did paradox/number>".**
- The number in the title is the same number shown in the payoff.
- The threat goes in sentence 1, not in the title.

## 2. Where our clips lose viewers (predicted, pattern → cause)

| Clip | Time | What is on screen | Matching known drop | Cause |
|---|---|---|---|---|
| fish_weir | 0–4.5 s | family + empty rack, standing | static open (3.5–4.7 s loss in 5/7 clips) | R1: no motion, no river |
| fish_weir | 8–20 s | jab/grab close-ups, "think like the fish", two top views | siege mine 5–10 s "empty" shots | R2: mechanism first at 20.5 s; R5: exposition lines |
| fish_weir | 37–48 s | smoking rack, family eating | siege recap and crane tail | R6: payoff at 35 s, then 12 s of tail |
| lean_to | 0–13 s | man lying in the snow, bough bed | static open | R1/R2: roof starts at 13 s |
| lean_to | 46–55 s | "+10° in bed", "sleep all night" | tail | R6 |
| cooler / filter / dew / ice | 0–5 s | a person standing or reacting | static open | R1 |

## 3. Line-by-line: crane vs fish_weir (current)

| Step | Crane | Fish (current) | Verdict |
|---|---|---|---|
| 1 | "You need to put a three-ton block of marble on top of a temple." (problem, object in frame) | "Winter comes in a week, and your family has nothing stored to eat." (family, no river) | FAIL R1 |
| 2 | "Fifty men push it. It barely moves." (fail, visible) | "The river is full of fish, but all you have is sticks." | weak: setup, no action |
| 3 | "So you put logs underneath. Now it rolls." (+part) | "So you jab with a sharp stick. Splash. The fish is gone." | OK fail, but not a part that stays |
| 4 | "But only on flat ground." (new problem) | "So you grab with your hands. It slips right out." | a second fail with no build: cut |
| 5 | "So you tie a rope…" (+part) | "So you think like the fish." | no visible change: cut |
| 6 | "…The rope burns their hands." (fail) | "Every morning, they swim downstream." | exposition: merge into a visible line |
| 7–12 | +beams, +wheel, +2nd wheel, +3rd/4th/5th, +axle, +treadwheel: each one stays | "drive sticks… V" / "basket" / "fish follow" / "can't find the way back out" | only 2 parts in total |
| payoff | "Now four men lift what fifty couldn't move." = title | "Hundreds of fish, smoked and dried. And your family eats all winter, thanks to a fence of sticks." | number vague; 12 s tail |

## 4. Shot rules (a hard FAIL if any is broken)

- S1: No face filling the frame. A head is ≤15% of frame height.
- S2: No body cropped at the waist or chest, unless it is an intentional hand-action close-up.
- S3: No camera inside or behind geometry, and no foreground occluder over the subject.
- S4: The subject of the line is fully visible and readable within 0.3 s of the shot start.
- S5: Every shot shows the thing the caption names.
- S6: Lighting is readable: the subject is not in a black shadow, and the background is not blown out.
- S7: No floating or clipping props.
- S8: Storyboard composition: the mechanism centered, and the hero in a consistent screen position (the same side across shots).

## 5. QA gate (per clip)

1. 2 fps stills sheet BEFORE render → topics/<slug>/qa/qa_pre.md with PASS/FAIL per shot × S1–S8, plus R1–R7 for the clip. Fix until zero FAIL.
2. Render with concurrency 1.
3. 2 fps sheet from the mp4 → topics/<slug>/qa/qa_post.md. Report only if all PASS.

## Taken from third-party references (tools/ext, read only, nothing run)

- **lemo-opuscar DIRECTOR.md / TECHNIQUE.md**:
  - At key beats the subject fills at least 1/3 of the frame height. For us, "subject" means the mechanism, not the face.
  - Every shot needs a reason, and at least 4 distinct camera moves per clip. Our ≤6 setups each get a slow push or pull, never a static hold.
  - A failure has to stay on screen long enough to be understood. Each "But …" problem gets a visual of at least 1.5 s (wind arrows, heat arrows, cold arrows).
  - Subtitles must never cover the subject. Captions sit in the lower third and the mechanism stays centered above them.
  - The most common failures listed there are the same as ours: subject too small or on the frame edge, too dark, colour on the same colour. These are added to the QA gate as S1, S6 and S8.
  - Sound: every visible action gets a sound, and there are 2 near-silences before the turn. This applies at the mix stage.
- **video-talkcraft SKILL.md ("anti-slideshow" camera)**:
  - The camera keeps a very slow push or pull inside every shot, while motion elsewhere is kept to a minimum.
  - New elements arrive only on beat boundaries (the sentence that names them), never "one element per line".
  - No empty stage for more than 1.5 s at the start of a shot.
  - A beat payoff must land at least 0.7 s before the cut. Each fix payoff here lands within 1 s of its sentence start.
  - The rest (Chinese talking-head pipeline, B-roll rules) does not apply.
- **explainer-video**: not used yet; reserved for a later pass on visual grammar.
- **earshot** (code-rendered SFX, CPU): for the SFX layer at the mix stage. Per the coordinator, it will be installed after the clip passes the picture QA. I read the package before running anything; its network code is limited to optional model/licence hub scripts, which won't be used.

## hr_lean_to: audit and retention prediction

- **Script**:
  - Cut from 54.6 s to 34.6 s, and from 24 sentences to 16.
  - The hook is threat plus danger in 1.4 s ("Minus thirty tonight", with heavy snowfall and the -30° tag on the man lying on the snow).
  - The chain is kept: bed → wind → poles + cover → open front → fire → heat escapes → reflector wall → cold roof → snow → payoff "-30 → +10".
  - Dead lines cut: "thanks to branches, snow and fire", the recap lines and the descriptive adjectives.
- **Setups**: 5 (hook close-wide, master, roof back-high, shovel back-high, payoff wide). Mechanism on screen in about 95% of frames; the face takes up no shot.
- **Predicted risk seconds**:
  - 0–4 s: a static man lying down, saved by the snow and the -30 tag. Main swipe risk.
  - 4–11 s: same framing for 11 s (bed and wind). The wind arrows at 8.7 s refresh it, but this is the longest single setup and a likely mid-dip.
  - 27.8–29.7 s: the snow layer reads as a flat white slab, a weak visual.
  - 31–34.6 s: the payoff is clear; the end comes about 1.5 s after "+10", which fits R6.
