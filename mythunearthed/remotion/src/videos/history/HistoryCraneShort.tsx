// History Reloaded "Treadwheel crane", the slow build-up (cranebuild.ts): bright world, small lower-third captions with yellow key words.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { CraneBuildStage, CRW, CR_FRAMES, REEL_KEYS, crTags } from "./cranebuild";

export const HR_CRANE_TOTAL = CR_FRAMES;
const make = () => new CraneBuildStage();
const TAGS = crTags();
export const HistoryCraneShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={CRW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={REEL_KEYS}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={84} stamp />)}
    </HRShell>
  );
};
