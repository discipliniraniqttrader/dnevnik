// History Reloaded "Treadwheel crane" in the reel style (cranereel.ts): bright world, small lower-third captions with yellow key words.
import React from "react";
import { HRShell } from "./HRShell";
import { CraneReelStage, CRW, CR_FRAMES, REEL_KEYS } from "./cranereel";

export const HR_CRANE_TOTAL = CR_FRAMES;
const make = () => new CraneReelStage();
export const HistoryCraneShort: React.FC = () => (
  <HRShell make={make} words={CRW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={REEL_KEYS} />
);
