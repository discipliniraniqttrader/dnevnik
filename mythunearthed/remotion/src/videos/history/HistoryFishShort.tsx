// History Reloaded "Fish weir" (fishbuild.ts): toon look of hr_fire_fungus, a late-autumn river.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { FishStage, FWW, FW_FRAMES, FW_KEYS, fwTags } from "./fishbuild";

export const HR_FISH_TOTAL = FW_FRAMES;
const make = () => new FishStage();
const TAGS = fwTags();
export const HistoryFishShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={FWW} fog="#e8d8c0" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={FW_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
