// History Reloaded "Wolves come tonight. You only have sticks" (wolfbuild.ts): the hr_dugout_flood template at a sheep pen by the woods.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { WolfStage, WPW, WP_FRAMES, WP_KEYS, wpTags } from "./wolfbuild";

export const HR_WOLF_TOTAL = WP_FRAMES;
const make = () => new WolfStage();
const TAGS = wpTags();
export const HistoryWolfShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={WPW} fog="#6a5a60" fogNear={16} fogFar={120} capTop={0.74} labelSize={46} reelKeys={WP_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
