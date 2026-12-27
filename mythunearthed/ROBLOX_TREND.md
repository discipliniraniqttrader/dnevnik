# "In this town..." Roblox-animation Shorts trend (research 21.12.2026)

Sources: web search only. Direct fetches of the guide pages (clippie.ai, oakgen.ai, videohighlight.com) and YouTube/TikTok are blocked
in this sandbox, so the notes come from search-result summaries of Know Your Meme ("Huss huss huss / In this town everybody goes out
partying except me"), Oakgen/Clippie how-to guides, a Virlo trend tracker ("Roblox Storytelling") and compilation titles
("In This Town / In This World Roblox Story Compilation"). Treat exact numbers as best estimates.

## Origin
- A TikTok Roblox animation by @larpniverse, 13 Nov 2026, captioned "While they are out partying": a blocky avatar dribbles a basketball
  and deadpans "in this town, everybody goes out partying... except me", panting "huss, huss, huss" between lines. It became a lip-dub
  meme and then a story template ("In this town / In this world...") now leading the Roblox-storytelling niche, with hour-long compilations.

## Format
- **Hook wording:** first words are always "In this town," (or "In this world,") + ONE strange town-wide rule:
  "In this town, everyone X..." The rule is the hook; no intro, no title card beyond the phrase itself.
- **Structure:** rule -> 2-4 fast escalating examples of the rule -> hard cut to the exception ("...except me" / "but one guy...")
  -> the payoff where the exception wins (or the rule backfires). Ends ON the punchline, no outro, often loopable.
- **Length / pacing:** 15-35 s. New shot on every sentence (roughly a cut every 1.5-3 s; list beats like "The pool. The door." get
  their own ~1 s cut). Action is already running in frame 1.
- **Voice:** calm, flat, deadpan narration; the joke relies on the narrator NOT sounding excited. Short sentences, pauses between list items.
- **Captions:** burned-in, big bold white text with a heavy black outline, center/lower-middle, 1-3 words at a time
  (many viewers watch muted). Key words often coloured.
- **Camera:** game-like third-person: wide establishing shots of the town/map, low "hero" angles on the exception character,
  quick punch-ins for list beats. Mostly static or slow push; small shake on impacts.
- **Characters:** blocky R6-style avatars, simple printed faces (smile, shock, smirk), stiff toy poses (arms straight out, idle bob,
  pointing, flailing). Default "noob" yellow/blue/green palette for the underdog; flashy accessories (shades, chains) for rivals.
- **Colours / look:** bright saturated plastic, studded baseplates, blue sky, hard sunlight and shadows; at the twist a mood shift
  (storm grey, lava orange, night).
- **Music / SFX:** low-volume looping game/lofi or funk beat under the voice (the original spawned funk and "Jersey" remixes);
  game-style SFX (pops, "oof" falls, whooshes) on beats.

## How we adapt it (original stories only)
- Both rbx scripts rewritten to open "In this town, ..." with a rule, list beats, and an exception payoff (tiny house; lava floor).
- Shell: yellow "IN THIS TOWN..." hook badge over the rule sentence, a quick white pop on every sentence cut, 1-2 word outlined captions,
  "town"/"everyone" highlighted. Original blocky avatars, no logos, names, UI or game assets.
- Temp voice: local kokoro am_michael, calm delivery. Final voice should be a deadpan ElevenLabs read of the same lines.

## Owner's priority reference: reel DgLb6WotY0w (analysed 21.12.2026)
rea-video decompose (no VLM) + local whisper ASR (rea-video asr backend not installed). Storyboard: 74 shots over 1:55, avg 1.6 s/shot.
- **Hook:** "In this town, there's [one giant absurd thing]... and somewhere inside, [one prize]." Then a stakes line
  ("worth more than the whole town; nobody has ever found it") and a sight gag ("he's been digging since nine; he's 41; found a boot").
- **Narrator:** first-person kid avatar introduces himself ~13 s in ("My name is X, and in our town, everybody Y"). Calm, dry, TTS-like
  voice; jokes land by understatement. One mid-roll self-promo line (we skip it).
- **Middle = world-building gag list**, a new shot per joke (0.6-2.7 s): how the town economy works (a cow is the bank), tools tier list
  (pitchfork, leaf blower, vacuum, dynamite -> neighbour lives in a crater), cheaters, overpowered grandma, a pet frog that jumps in
  ("now I'm looking for a frog in a haystack; that's worse"), random finds (car keys, a piano, dad).
- **Act 3:** "the whole town said enough" -> everyone at once (crowd swarm shots), the pile shrinks in stages, one straw left,
  the mayor lifts it: nothing. Beat of silence, a burp gag.
- **Twist/ending:** the prize was on a side character all along (grandma's hairpin, first shot), a callback to the cheater joke, then a
  rewatch prompt: "it was in this video the whole time, did you see it before I did?" -> loop.
- **Camera:** low, at avatar height or slightly below, wide lens; a giant set piece fills the background; frequent medium close-ups of
  faces; crowd shots from ground level; gentle drift on every shot, no static frames. Hay particles in the air.
- **Look:** bright saturated blocky avatars with expressive printed faces, varied outfits (grandma, mayor in a top hat, farmer),
  sunny sky with fluffy clouds, warm golden palette from the hero prop. Small word stickers ("digs", "school", "neighbor") in-frame.
- **Audio:** voice-led; soft music bed (~76 BPM); a few SFX on cuts.

### Gap vs our v1 clips and plan for v2
- v1 = 27-32 s, third-person narrator, camera often high/far. Matching the reference means 60-90 s, a first-person narrator,
  ~40 shots, low cameras, and a hidden-object callback. That needs new longer stages, not edits to the v1 ones.
- Draft v2 (original): "In this town, the floor turns to lava every day at noon. My name is Dex, and in our town, everybody owns
  stilts..." / "In this town, there's a mansion so big it has its own weather... and somewhere inside, one golden key." Hidden-object callback
  planted in shot 1 in both.

## Second reference: U62htHO08QI (14:45 creator tutorial, analysed 22.12.2026)
A creator walks through 7 versions of building "In this town" shorts with Claude in Roblox Studio (everything coded, frame by frame),
measured against 180+ viral/flop references. Rules it states (paraphrased):
- **Length/story:** hits tell a WHOLE story in 71-108 s, with names and exact numbers, people actually talking; never silent
  (v1 had ~25% silence = flop). Story > animation: same channel/look, one story 140k likes vs next 5.5k.
- **Hook:** a face from the very first frame (flop pattern = aerial shot, hero tiny, first face at 3.6 s). First line: a rule nobody has
  heard, said as if normal ("In this town, everyone is a burger. Except me.").
- **Places, not shots:** build one ALIVE place (a cafe or street with background people drinking, talking, turning around when
  something happens) and let the camera travel through it; one continuous move instead of 5 cuts. Avoid random extras with no context
  and late reactions ("more is not better").
- **Camera:** default = "player camera": wide lens, ABOVE head height, the place and its people in frame. Measured fix: frames with 2+
  people 0% -> 44%, close-ups 70% -> 7%. Full figures. Don't put the camera in tree crowns or nights too dark for faces.
- **Look:** real Roblox engine look: natural light, real street kits, classic blocky avatars; pros barely animate: they POSE characters
  and SWAP FACES (meme faces, about 35 expressions, but don't spam the shock face). No half-transparent parts (they flicker).
- **Cast:** every character has an archetype readable from across the street, with ONE strong colour (nerd, goth, karen mom, ...), plus a recurring
  sidekick name (Kevin).
- **Ending:** hide details early that come back at the end; an ending that flips the start; a comment-bait question.
- **Captions:** single word, white bold with a black outline, lower-middle; a few key words coloured.
- **Narrator voice (examples at 9:20 and 11:00):** young male, teen/young-adult, neutral American, fast (~3.5-4 words/s), deadpan
  Gen-Z delivery with slang ("bro", "locked in", "lowkey"), short punchy sentences, catchphrase refrain ("huss, huss, huss").

### Voice spec (for ElevenLabs candidates)
Male, 15-20 sounding, mid pitch (not deep), neutral General American, fast but clear (~200-230 wpm), flat deadpan with small smirks,
no announcer energy, dry pauses before punchlines, natural "bro" delivery. Temp: kokoro **am_puck** at speed 1.15 (closest youthful
male in the local set; am_michael sounds too adult/announcer).

### What changes in our build (v2 look)
Natural skin tones, rounded clear-coated plastic parts, big-eye meme faces with brows, layered and spiky hair, printed shirts, grass
ground, soft painted clouds, deeper blue sky, stronger sun; single-word captions. Next, to match more closely: bigger faces, a
player-camera default (wide, above head, 2+ people), one alive place per act with background extras acting, and fewer cuts with travelling moves.

## Measured numbers: DgLb6WotY0w vs our ball-pit cut (Dec 2026)
| metric | reference | ball pit v1 |
|---|---|---|
| shots (pixel-diff detector) | 49 in 115.8 s | 49 in 76.7 s |
| mean shot length | 2.36 s (rea-video: 1.56 s, 74 shots) | 1.57 s |
| median global camera motion (px/s at 180 px width) | 4.9 | 4.2 |
| share of near-static frames (<3 px/s) | 0.32 | 0.40 |
| median frame-to-frame activity (mean abs diff) | 9.1 | 8.4 |
| high-band transients (SFX proxy) per s | 0.98 | 1.09 |
| voice f0 median | 208 Hz (high, young) | am_puck (lower) |

Takeaways: cut rate and SFX density were not the problem. The gaps are what moves inside the frame and how the world reads:
1. The world is a full volume of material: straw fills the frame edge to edge, with flying straw particles in almost every shot. Our pit has gaps and a pad rim.
2. Characters walk and run toward the camera holding props raised (pitchforks, dynamite), and crowds move in step. Ours mostly stand and swap poses.
3. Hard sun shadows on the ground, plus close-up portraits sunk into the material.
4. Camera: slow push and drift inside a shot, low to the ground, with characters entering the frame.
5. Voice: higher and younger than am_puck. ElevenLabs is pending.
6. No clipping: bodies sink into the material instead of intersecting each other.

## Reference 3: DgS3ZOtJrJS "HUSS HERO" (66.4 s); the owner flags it for script and style
Measured with the same tools:

| metric | value |
|---|---|
| shots | 44 |
| cuts per second | 0.66 |
| mean shot length | 1.51 s |
| median camera motion | 4.3 px/s |
| share of static frames | 0.36 |
| median activity | 8.2 |
| SFX transients per second | 1.13 |

**Script formula**
- Line 1 is the rule of the town, said in under 2.5 s: "In this town, every time you huss, you get one dollar." The catchphrase sound effect follows straight away.
- Next come escalating examples, one person per line, each a two-beat joke: grandma husses in her sleep, then woke up a millionaire. Each beat gets one shot.
- "And me?" brings in the narrator, the biggest case, with a run of fast gags at about 1 per 1.6 s.
- The turn: "Then it got out of hand." The material piles up from the streets to the roofs to a wave.
- The climax is a threat to grandma, and the narrator saves her with a reversal of the rule (the backwards huss).
- Last comes a reset loop ("my piggy bank, empty, so I started over") plus the catchphrase.
- A repeated catchphrase SFX ("HUSS!") with a matching visual payoff, such as $1 bills popping out, appears about every 10 s.

**Style**
- Flatter toon shading than DgLb6: matte, low-poly, bright saturated sky with flat cartoon clouds.
- A drone fly-down over the whole town for the opening, then close-ups where the face fills the frame.
- Face swaps on almost every word: brows angry, then eyes squeezed shut on the catchphrase, then mouth open.
- Props pop into the frame, money particles everywhere, and the material rises in the town as a mesh surface.

**Lessons for us**
- Our line 1 is 6.2 s and three clauses long. Cut it to one rule line of 2.5 s or less.
- Add a recurring catchphrase/SFX beat.
- Do more face close-ups with expression swaps.
- Open with a drone fly-down.
- End on a loop.

## Gap audit v3 against HUSS (DgS3ZOtJrJS) and DgLb6, with fixes (23.12.2026)
| Area | References | Ball pit v2 | Fix in v3 |
|---|---|---|---|
| World size and places | 5-8 distinct places (street, bedroom, school, bus, bank), wide street vistas | one place: circling the pit | 5 places: Theo's street (16 houses, road, lamps, cars, his house with a mailbox and fence), the town square (plaza, fountain, golden sheep statue, bunting), Doris's columned bank, the gear shop interior, and the pit |
| Landmark scale | the money/straw rises to the roofs, a huge mass | pit 26 units, reads as a toy | a ball "sea" backdrop 340 units wide and 38 high behind the pit, visible from the street |
| Depth | distant hills and skyline | flat horizon | ring of 14 hills (r 330) plus 40 skyline blocks (r 230) |
| Lighting | hard sun, clear lit side and shadow side | pale, soft, almost no shadow | 3-step cel (toon) shading on every material; hemisphere 1.15 -> 0.6; sun 3.0; shadow map 4096 over a 90-unit box that follows the camera |
| Contact shadows | dark patch under feet | none | soft blob under every grounded character |
| Colour | strong red, blue and purple clothes | washed out | shirt and pant saturation x1.3 (skin tones untouched) |
| Ambient occlusion | baked darkening in corners | none | not done (cel shading plus contact shadows cover most of the look) |
| Sky | deep blue to pale horizon, flat cartoon clouds | same | kept |
| Buildings | varied houses with trims, two storeys, chimneys | identical boxes | 8 wall and 5 roof colours, 1-2 storeys, window sills, trims, chimneys, a shop awning |
| Props | mailboxes, cars, signs, money piles | few | cars, mailbox, fence, lamps, trees, signs, buckets, ladders, ball piles, lifeguard chair, a full gear shelf wall |
| Hero object | the money reads as $1 bills | the diamond read as a light | a brilliant-cut faceted mesh in 4 pinks with white facets, unlit so it never blooms; a sparkle-star sticker |
| Particles | $1 bills flying in nearly every shot | flying balls only | flying balls from diggers, a pop-up digger, balloons, birds (no money-like particles: our story has none) |
| Camera | wide lens 55-70 above head height, drone openers, close face punch-ins | mostly right | kept; new places add wide street vistas |
| Font | small white bold sans with black outline, one word, lower middle | Arial Black 78 px, yellow key words | kept (same family and placement) |

## Action pass v5 (owner: "narration says an action but they only wave")
- YouTube search and download (yt-dlp) is blocked by the session proxy (403), so a fresh "in this town" top-15 scrape was NOT possible. The findings below come from the refs already measured (HUSS HERO, DgLb6) and the skill's 12-hit vs 5-flop data.
- Rule: every verb in the voice gets its own readable pose in the same shot (verb-to-pose sync). Hits show the verb within about 0.3 s of the word. Arm-waving idle is never used as a stand-in.
- New poses in rbxkit: dig, throw, clap, hold, give, dive, cross, pickup.
- Mapping:
  - dig: crowd diggers holding nets and rakes; Theo digging with the strainer.
  - dive: Hobbs leaps into the pit with a ball splash.
  - hold: Hobbs with the sock; the feeder checking the ball; Theo holding net, rake and blower at the shop.
  - throw: the feeder throws the ball to the sheep.
  - coins: real gold coins fly from the sheep to the feeder and from Theo to the counter.
  - clap / cross: grandpa crosses his arms, then claps.
  - sit: Ivy sits with the lollipop.
  - pickup: the mayor bends and lifts the ball, and the ball stays in his hand.
- Glitch audit:
  - Automated single-frame-pop scan of v4 found frames 2062 (a camera shake on "Nothing", now removed) and 2138-2139 (the crowd behind the sheep popping from per-frame occluder culling).
  - Culling now tests against the shot's start and end cameras, so nothing toggles within a shot.
  - Hobbs and the mayor are exempt from culling in their own shots.
  - Lamps are hidden in the grandpa shot.

## Voice note for next time
- PJ's voice (ElevenLabs) is too slow for this format.
- The target "In this town" voice is high-pitched, fast and energetic, at about 4.5+ words per second, like the laSenu Kokoro setup. Pick or tune for that before animating, because all timing hangs off the voice.

## Approved recipe (25.12.2026, rbx_night_shadow; the owner: "the voice is 1 to 1")
- **Voice, use it for every Blox Stories short:** ElevenLabs "PJ - Casual Young Storyteller", pitched up about 4 semitones and sped up to about 4.1 words/s. This replaces the note that PJ is too slow: the raw take is, the processed one is right. Never send out or schedule a cut without a voice.
- Credit line in the description: `Voice: ElevenLabs (elevenlabs.io)`.
- **Assembly:** `remotion/tools/rbx/shadow_assemble.py VOICE.mp3 OUT.mp4` aligns the words, tightens pauses (about 4.35 words/s in the final cut), retimes the finished picture sentence by sentence and remixes the sound. About 2 minutes, no new render. Then +4 dB with a limiter: about -14.5 LUFS.
- **Story:** each power is named, explained and shown in action; one clear rule; the hero wins with that rule; twist; "PART 2?".
- **Picture:** a new place or angle for each sentence, giant creatures, no covered faces, big top tag and small captions.

## Winner study: reel DhZaC0tq2p4 (Instagram, 937,898 likes, 3,913 comments, 124.5 s; seen 27.12.2026)
Beats (transcript timings): rule 0-4 s; two funny family examples 4-9 s; hero and "useless" power at 9 s; jokes about the damage; an insult planted at 18 s; villain at 21 s with one visible effect (the world loses color); the villain dismisses the hero at 30 s; a personal loss at 36 s (the loud little sister goes silent); a failed attack reveals a REAL fact at 42-48 s (white is all colors together, black absorbs all); the hero wins with that fact; a complete ending and a last-line joke. No "part 2".
- 3.4 words/s against our 4.35 in rbx_night_shadow. Hero at 9 s against our 14 s.
- Cuts measured at 0.96/s, the same as ours, so our cut rate is NOT the problem. (The copy is heavily compressed, treat the count as approximate.)
- What rbx_night_shadow lacks: humor, someone the hero loves, a real fact, a full ending.
- Take the structure and the pacing. Story, characters, wording and assets are always our own.
- First script built on it: topics/rbx_echo/script.txt (draft, not approved, no voice yet).

## Winners of the last months (HERALD, 27.12.2026; table: research_winners/winners_rbx.csv)
Watched in full: HwSX4fLgFJQ (11.06M views, channel median 149k, 144 s), AYQRwR8ghkY (136k on a 552-subscriber channel, 89 s), AhvwsbRtYjg (473k, median 1,850, 38 s).
- **The giant (11M):** the rule is the first sentence ("it only moves in the dark") and the giant fills frame one. Then a tender habit (dad flashes the lighthouse three times: I love you) turns out to be what brings the giant closer. The child finds it from a clue (three steps, stop), breaks the town's rule, and the last line turns it around (three steps further away). 3.5 words/s.
- **The password:** one rule, a stranger who looks like dad, small wrong details one by one (mushrooms, the dog's name), a phone message as proof. 3.7 words/s.
- **The locker:** two people, one tight place, dialogue, 4.4 words/s. School romance; not our kind of story.
- **Length is not the problem.** 144 s got 11M. What we lacked was one clear rule, one danger you see at once, and a riddle the viewer can solve with the hero. This is a reading of three clips, not proof.
- The most liked comment under the giant (10,000 likes) argues with the story ("find someone to turn the light on"). A small debatable detail brings comments.
- Next script on this model: topics/rbx_last_line/script.txt.
