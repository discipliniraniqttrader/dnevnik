import React from "react";
import { Composition, registerRoot } from "remotion";
import { Clip } from "../Clip";
import { HorseStage, TOTAL, WORDS } from "./stage";
const KEY = "army village fake horse needs teeth yours general never clean riding war back stretch trick two plus knock four times nobody's question wife misses nod win his other shake head everybody home 1904 berlin hoof reading faces wanted king tomorrow searching".split(" "), make = () => new HorseStage();
registerRoot(() => <Composition id="GateShort" component={() => <Clip make={make} words={WORDS} keys={KEY} />} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
