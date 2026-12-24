// History Reloaded "Dew cloth" (dewbuild.ts): toon look of hr_fire_fungus, a gravel desert.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { DewStage, DCW, DC_FRAMES, DC_KEYS, dcTags } from "./dewbuild";

export const HR_DEW_TOTAL = DC_FRAMES;
const make = () => new DewStage();
const TAGS = dcTags();
export const HistoryDewShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={DCW} fog="#ffe0b0" fogNear={30} fogFar={220} capTop={0.66} labelSize={56} reelKeys={DC_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
