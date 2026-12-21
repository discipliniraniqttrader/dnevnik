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
