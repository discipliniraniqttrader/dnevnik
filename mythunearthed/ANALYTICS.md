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
