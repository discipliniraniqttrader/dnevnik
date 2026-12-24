// History Reloaded "Ice claws" (icebuild.ts): toon look of hr_fire_fungus, a frozen lake.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { IceStage, ICW, IC_FRAMES, IC_KEYS, icTags } from "./icebuild";

export const HR_ICE_TOTAL = IC_FRAMES;
const make = () => new IceStage();
const TAGS = icTags();
export const HistoryIceShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ICW} fog="#e4eefc" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={IC_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
