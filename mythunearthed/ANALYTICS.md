# ANALYST: YouTube Shorts algorithm + our data → actions

Role: HELM is also the analyst. Every analysis ends with concrete changes to scripts, intros, times or titles.

## How the Shorts algorithm decides (working model)
1. **Swipe rate (stayed vs swiped away)** is gate #1. Below ~60% "stayed", the video gets no second wave. Target: 70%+.
2. **Average % viewed** is gate #2. Above 80% the video goes to the next audience pool; above 100% means rewatches (the siege mine had this).
3. **Rewatches / loops**: the ending should flow back into the start (a seamless loop).
4. **Engagement**: shares > comments > likes. Subscribers per 1000 views signals a "channel worth following".
5. **Testing waves**: 200–500 → 1–5k → 10–50k → 100k+. Each wave is judged anew on 1 and 2.
6. **Upload time**: matters only for the first wave (the first 1–2 h). Match it to the audience heatmap (Studio → Audience), not to Bulgarian time.
7. **Consistency**: 1–2 per day, with no long breaks.

## Metrics to collect per video (from the HERALD CSV)
Slot (day/time), intro type (A/B/C from INTROS.md), length, stayed%, avg % viewed, views at 48 h, subs gained, shares.

## Decision rules
- stayed < 60% → the first 2 s are bad: change the hook (image + first sentence).
- stayed OK, but % viewed < 70% → the middle sags: more fails/steps, shorter text.
- % viewed > 85% with few views → a title/topic problem: change the topic category.
- Time: compare views at 48 h by slot. Move to the best slot after 5+ data points per slot.
- Every Monday: a table of the top 3 and bottom 3 videos, one lesson from each, recorded in INTROS.md and MAKE_IT_BETTER.md.

## Status
- 15.12: requested the full export from HERALD (CSV + heatmap + retention curves of the top 3). Waiting for "analytics uploaded" in the voices artifact (analytics/).

## ANALYSIS 15.12 (HR export from HERALD, lifetime to 14.12)
- Stayed to watch: secret 64.9, siege 64.4, gatehouse 61.7, garderobe 61.2, colosseum 57.6, priest 56.5, tomb 36.7. All are below the 70% target.
- Intro: a THREAT or opponent in sentence 1 wins (attack / enemy searches). A passive one ("building a tomb") fails at 36.7%. A date first (priest) is weaker.
- 5 of 7 clips have the biggest loss at 3.5–4.7 s, right after the first sentence or the first cut. Rule: give a visual payoff or the conflict by 3 s, with no static setup.
- Length: 36–40 s gives 81–85% viewed; 65 s gives 67%. The new builds are 52–74 s, which is a risk. Test them; if they come in under 70%, cut to ≤45 s.
- Lifecycle: each video lives about 2 days (4582 → 318 views 2 days after the last post). 99.6% of viewers are new, so the channel lives only on the feed. Daily posting is mandatory.
- Audience: US 25%, GB 7%, IN 6%; ages 25–44 are 54%. The heatmap peaks 18:00–24:00 Sofia, so keep the 18:00 and 21:00 slots.
- The 2025 hit "Top 10 Insane WW2 Stories" got 9.1k views, 94% viewed, 65.8% stayed. Test WW2 machines in the build format.
- Shares are about 0 and subs are 43 in total. The ending needs a reason to share or follow.

## 16.12 NEW DATA + REEL Dg9ioAYhUUg (werewolf tower)
- Trebuchet (69 s): 77 views, 51.5% stayed, ~51% viewed. Lock (52 s): 174 views, 58.1% stayed, 67% viewed. Both are worse than the old 36–40 s duels.
- Our best: siege mine and secret message, both are a DUEL against an enemy. Our worst: builds against nature or physics, with no opponent.
- Reel: the same build formula ("so you… but…"), but EVERY fail comes from a living antagonist (the werewolf). "You" is a person on screen in danger, there is a mystery and a twist ending ("thank you"), and it is 67 s.
- CONCLUSION: the format alone is not the problem. The missing piece is an ANTAGONIST and stakes. Every step must answer the enemy's move, and the clip must end with a twist, not "This is X".
- Next test: a WW2 submarine against a destroyer (depth charges). ≤45 s, night mood, one enemy, every fail caused by the enemy, twist ending.

## 16.12 REEL Dgexd7Rx-8Y (sugarcane press, 11M views) — the formula to copy
- No antagonist, so an enemy is NOT required. The differences from us:
  - Pace: one continuous chain ("but... so you..."), a new upgrade every 3–4 s, about 17 steps in 66 s. We have about 8 steps, with pauses.
  - Frame 1 is the process already happening (a log rolling over cane, juice spraying). We open on a static setup.
  - Satisfying process visuals: liquid, crushing, glow. A transformation from raw material to finished product.
  - Close camera that is always moving, with a cut every ~1 s. Fails are shown by action and SFX, not by red ✗ labels.
  - End: "Congratulations, you just built X, one failure at a time" plus the brand tag "BUILT BY FAILURE".
- Crane (74 s): ~1500 fast, then stopped. This is typical: the test wave passed on stayed % (~67%), but there was no next pool. Most likely cause: low average % viewed at 74 s and few likes and shares. A second wave can come 1–3 days later.

## 18.12 — CRANE BREAKOUT (hr_treadwheel_crane): 13–14k views, ~80% viewed
- Second wave came. Proof the format works: problem in sentence 1 → step-by-step "but… so you…" chain → each fail shown → final machine.
- Mid-clip retention is flat/high = the build chain works. Keep it as the core of every clip.
- Loss 1: first 2–3 s. The opening line "You need to put a three-ton block..." is an instruction with no person/threat on screen yet. FIX: frame 1 = the person + the problem already in action (men straining at the stone), and the first line carries stakes ("...or the temple is never finished").
- Loss 2: last 1–2 s. After the payoff ("four men lift what fifty couldn't move" / name of the machine) the clip adds a trailing fact ("one is still hidden inside a cathedral roof"). Viewers leave at the payoff. FIX: end ON the payoff, max 1 short line after it, ideally a line that loops into the opening frame (seamless loop = rewatch % above 100).
- Template for all next clips: crane chain + sword villager/threat opening + payoff as the last line + loop.

## 21.12 PLAYBOOK (YouTube only; Petar: no cross-posting)
WORKS: crane 12.6k/80% stayed/86% viewed (problem→fail chain→machine); siege 6.1k; one person + threat + deadline (sword/flood/wolf/bear/lava); fails shown by action; 33–40 s; ending on the payoff; daylight + textures + density + particles + DoF (bear look).
DOESN'T WORK: abstract/dark scenes (mulberry, submarine), no enemy, idle camera spins, frame 1 = a person standing, trailing facts after the payoff, 60+ s, tomb-style lists (37% stayed), red ✗ fails.
NEXT TOPICS (big stakes, visual spectacle, known build): pirates at dawn / only a beach (spiked stakes, net, fire ship); a siege tower is coming / only mud (wet hides, moat, counter-ram); a desert caravan without water (solar still, dew trap); a tidal wave warning / only a hill (stone terraces); bandits on a bridge (drawbridge, counterweight); a wildfire / only shovels (firebreak, backburn); a frozen lake rescue (ladder spread, rope chain); locusts eating the harvest (smoke, ditches, nets).
Rule: if a clip passes 70% stayed in its first 2 hours, make a sequel on the same threat within 24 h.
