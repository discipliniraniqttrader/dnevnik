// Short.tsx: the castle-gate clip
import React from "react";
import { Clip } from "../Clip";
import { GateStage, TOTAL, WORDS } from "./stage";
export const GATE_TOTAL = TOTAL;
const KEY = "raiders running minute gate rope second burn iron ram holes shoot smash both back front cage roof farmer hay cart ropes stands linlithgow castle 1313 check".split(" "), make = () => new GateStage();
export const GateShort: React.FC = () => <Clip make={make} words={WORDS} keys={KEY} />;
