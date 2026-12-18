// History Reloaded "A flood comes tonight" (dugoutbuild.ts): the hr_iron_sword template at a riverside village in a storm.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { DugoutStage, DFW, DF_FRAMES, DF_KEYS, dfTags } from "./dugoutbuild";

export const HR_DUGOUT_TOTAL = DF_FRAMES;
const make = () => new DugoutStage();
const TAGS = dfTags();
export const HistoryDugoutShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={DFW} fog="#5a4a50" fogNear={14} fogFar={120} capTop={0.74} labelSize={46} reelKeys={DF_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
