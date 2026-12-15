// History Reloaded "Archimedes screw", the slow build-up (screwbuild.ts): bright world, small lower-third captions with yellow key words.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { ScrewBuildStage, ASW, AS_FRAMES, AS_KEYS, asTags } from "./screwbuild";

export const HR_ARCHSCREW_TOTAL = AS_FRAMES;
const make = () => new ScrewBuildStage();
const TAGS = asTags();
export const HistoryArchimedesShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ASW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={AS_KEYS}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={84} stamp />)}
    </HRShell>
  );
};
