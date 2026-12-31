import React from "react";
import { Composition, registerRoot } from "remotion";
import { Clip } from "../Clip";
import { SheepStage, TOTAL, WORDS } from "./stage";
const KEY = "army farm fake sheep cold warm sleeps wool wood pillow feathers general king eggs egg one lunch roll cracks boiled royal crown bed door photographers 1901 second every".split(" "), make = () => new SheepStage();
registerRoot(() => <Composition id="GateShort" component={() => <Clip make={make} words={WORDS} keys={KEY} />} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
