// History Reloaded "Pirates land at dawn" (piratebuild.ts): the wolf template with the 20.12 visual upgrade.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { PirateStage, PBW, PB_FRAMES, PB_KEYS, pbTags } from "./piratebuild";

export const HR_PIRATE_TOTAL = PB_FRAMES;
const make = () => new PirateStage();
const TAGS = pbTags();
export const HistoryPirateShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={PBW} fog="#cfe8f0" fogNear={40} fogFar={420} capTop={0.74} labelSize={46} reelKeys={PB_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
