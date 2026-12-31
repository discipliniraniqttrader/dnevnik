import React from "react";
import { Composition, registerRoot } from "remotion";
import { Clip } from "../Clip";
import { HayStage, TOTAL, WORDS } from "./stage";
const KEY = "army farm haystack stab general ring whole straw first out back magic old sock new right warm sword bigger everybody forty swords none stand 2014 artist needle eighteen hours gone two dropped again tomorrow searching".split(" "), make = () => new HayStage();
registerRoot(() => <Composition id="GateShort" component={() => <Clip make={make} words={WORDS} keys={KEY} />} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
