import React from "react";
import { Composition, registerRoot } from "remotion";
import { Clip } from "../Clip";
import { ToiletStage, TOTAL, WORDS } from "./stage";
const KEY = "toilet pot window guard downstairs ninety dark make tiny room hole falls moat swim wind blows shaft water perfect night knocks soldiers climbing château gaillard 1204 iron bars check".split(" "), make = () => new ToiletStage();
registerRoot(() => <Composition id="GateShort" component={() => <Clip make={make} words={WORDS} keys={KEY} />} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
