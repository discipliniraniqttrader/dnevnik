// History Reloaded "A bear eats your food every night" (bearbuild.ts): the wolf template with the 20.12 visual upgrade.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { BearStage, BHW, BH_FRAMES, BH_KEYS, bhTags } from "./bearbuild";

export const HR_BEAR_TOTAL = BH_FRAMES;
const make = () => new BearStage();
const TAGS = bhTags();
export const HistoryBearShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={BHW} fog="#b8cce0" fogNear={22} fogFar={140} capTop={0.74} labelSize={46} reelKeys={BH_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
