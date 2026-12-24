// History Reloaded "Sand filter" (filterbuild.ts): toon look of hr_fire_fungus, an Indian village.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { FilterStage, SFW, SF_FRAMES, SF_KEYS, sfTags } from "./filterbuild";

export const HR_FILTER_TOTAL = SF_FRAMES;
const make = () => new FilterStage();
const TAGS = sfTags();
export const HistoryFilterShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={SFW} fog="#ffe8c8" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={SF_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
