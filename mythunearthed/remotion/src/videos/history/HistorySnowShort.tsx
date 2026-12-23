// History Reloaded "Snow house" (snowbuild.ts): the bison toon template on the arctic plain.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { SnowStage, SHW, SH_FRAMES, SH_KEYS, shTags } from "./snowbuild";

export const HR_SNOW_TOTAL = SH_FRAMES;
const make = () => new SnowStage();
const TAGS = shTags();
export const HistorySnowShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={SHW} fog="#e0e8f4" fogNear={120} fogFar={500} capTop={0.66} labelSize={64} reelKeys={SH_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
