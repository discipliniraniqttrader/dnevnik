// History Reloaded "Bouncing bomb" (WW2), the slow build with visible fails (bombbuild.ts): bright world, small lower-third captions.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { BombBuildStage, BBW, BB_FRAMES, BB_KEYS, bbTags } from "./bombbuild";

export const HR_BOUNCEBOMB_TOTAL = BB_FRAMES;
const make = () => new BombBuildStage();
const TAGS = bbTags();
export const HistoryBouncingBombShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={BBW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={BB_KEYS}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={84} stamp />)}
    </HRShell>
  );
};
