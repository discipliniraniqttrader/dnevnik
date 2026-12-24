// History Reloaded "Lean-to" (leantobuild.ts): toon look of hr_fire_fungus, a winter night camp.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { LeanToStage, LTW, LT_FRAMES, LT_KEYS, ltTags } from "./leantobuild";

export const HR_LEANTO_TOTAL = LT_FRAMES;
const make = () => new LeanToStage();
const TAGS = ltTags();
export const HistoryLeanToShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={LTW} fog="#2a3460" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={LT_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
