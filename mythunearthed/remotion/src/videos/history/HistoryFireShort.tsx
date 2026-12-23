// History Reloaded "Fire fungus" (firebuild.ts): the bison toon template in a winter birch wood.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { FireStage, FFW, FF_FRAMES, FF_KEYS, ffTags } from "./firebuild";

export const HR_FIRE_TOTAL = FF_FRAMES;
const make = () => new FireStage();
const TAGS = ffTags();
export const HistoryFireShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={FFW} fog="#f0dcc8" fogNear={30} fogFar={260} capTop={0.66} labelSize={46} reelKeys={FF_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
