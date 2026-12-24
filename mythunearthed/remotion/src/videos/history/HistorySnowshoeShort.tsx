// History Reloaded "Snowshoes" (snowshoebuild.ts): toon look of hr_fire_fungus, a winter spruce forest.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { SnowshoeStage, SSW, SS_FRAMES, SS_KEYS, ssTags } from "./snowshoebuild";

export const HR_SNOWSHOE_TOTAL = SS_FRAMES;
const make = () => new SnowshoeStage();
const TAGS = ssTags();
export const HistorySnowshoeShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={SSW} fog="#eaf0f8" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={SS_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
