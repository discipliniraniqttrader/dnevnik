import React from "react";
import { Composition, registerRoot } from "remotion";
import { Clip } from "../Clip";
import { SnowStage, TOTAL, WORDS } from "./stage";
const KEY = "army village snowman hungry nose cold color general adorable hat scarf spear guarding camp never sleep soup best guard fire drip sneeze sick closer legs run runs everybody two snowmen gate 1690 walked chased whole winter".split(" "), make = () => new SnowStage();
registerRoot(() => <Composition id="GateShort" component={() => <Clip make={make} words={WORDS} keys={KEY} />} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
