// History Reloaded "Clay cooler" (coolerbuild.ts): toon look of hr_fire_fungus, a hot courtyard.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { CoolerStage, CCW, CC_FRAMES, CC_KEYS, ccTags } from "./coolerbuild";

export const HR_COOLER_TOTAL = CC_FRAMES;
const make = () => new CoolerStage();
const TAGS = ccTags();
export const HistoryCoolerShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={CCW} fog="#fff0d0" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={CC_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
