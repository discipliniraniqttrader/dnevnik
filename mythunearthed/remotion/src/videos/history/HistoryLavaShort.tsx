// History Reloaded "Lava is coming for your village" (lavabuild.ts): the wolf template with the 20.12 visual upgrade.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { LavaStage, LVW, LV_FRAMES, LV_KEYS, lvTags } from "./lavabuild";

export const HR_LAVA_TOTAL = LV_FRAMES;
const make = () => new LavaStage();
const TAGS = lvTags();
export const HistoryLavaShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={LVW} fog="#c8a080" fogNear={22} fogFar={320} capTop={0.74} labelSize={46} reelKeys={LV_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
