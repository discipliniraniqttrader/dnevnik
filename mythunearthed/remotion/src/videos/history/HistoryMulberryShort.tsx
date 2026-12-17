// History Reloaded "Mulberry harbour" (mulberrybuild.ts): dusk sea, one continuous build, close moving camera.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { MulberryStage, MBW, MB_FRAMES, MB_KEYS, mbTags } from "./mulberrybuild";

export const HR_MULBERRY_TOTAL = MB_FRAMES;
const make = () => new MulberryStage();
const TAGS = mbTags();
export const HistoryMulberryShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={MBW} fog="#7a5a5a" fogNear={300} fogFar={2200} capTop={0.74} labelSize={46} reelKeys={MB_KEYS} capMax={6}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
