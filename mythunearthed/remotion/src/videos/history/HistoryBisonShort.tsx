// History Reloaded "Bison jump" (bisonbuild.ts): the wolf template with the 20.12 visual upgrade.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { BisonStage, BJW, BJ_FRAMES, BJ_KEYS, bjTags } from "./bisonbuild";

export const HR_BISON_TOTAL = BJ_FRAMES;
const make = () => new BisonStage();
const TAGS = bjTags();
export const HistoryBisonShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={BJW} fog="#f0c890" fogNear={110} fogFar={800} capTop={0.66} labelSize={46} reelKeys={BJ_KEYS} capMax={6} toon mark="HISTORY RELOADED">
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={t.size} stamp={t.stamp} />)}
    </HRShell>
  );
};
