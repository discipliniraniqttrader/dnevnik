// History Reloaded "How to make a sword from rocks" (swordbuild.ts): dusk workshop, one continuous chain, close moving camera.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { SwordStage, ISW, IS_FRAMES, IS_KEYS, isTags } from "./swordbuild";

export const HR_IRONSWORD_TOTAL = IS_FRAMES;
const make = () => new SwordStage();
const TAGS = isTags();
export const HistoryIronSwordShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ISW} fog="#6a4a4a" fogNear={14} fogFar={120} capTop={0.74} labelSize={46} reelKeys={IS_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
