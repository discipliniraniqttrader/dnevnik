// History Reloaded "Egyptian pin lock", the slow build-up (lockbuild.ts): bright world, small lower-third captions with yellow key words.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { LockBuildStage, ELW, EL_FRAMES, EL_KEYS, elTags } from "./lockbuild";

export const HR_EGYPTLOCK_TOTAL = EL_FRAMES;
const make = () => new LockBuildStage();
const TAGS = elTags();
export const HistoryEgyptLockShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ELW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={EL_KEYS}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={84} stamp />)}
    </HRShell>
  );
};
