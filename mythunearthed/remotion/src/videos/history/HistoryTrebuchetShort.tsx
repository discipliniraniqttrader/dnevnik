// History Reloaded "Trebuchet", the slow build-up (trebbuild.ts): bright world, small lower-third captions with yellow key words.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "./HRShell";
import { TrebuchetBuildStage, TBW, TB_FRAMES, TB_KEYS, tbTags } from "./trebbuild";

export const HR_TREBUCHET_TOTAL = TB_FRAMES;
const make = () => new TrebuchetBuildStage();
const TAGS = tbTags();
export const HistoryTrebuchetShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={TBW} fog="#d6ebff" fogNear={250} fogFar={1500} capTop={0.74} labelSize={46} reelKeys={TB_KEYS}>
      {TAGS.map((t, i) => <TopTag key={i} f={f} a={t.a} b={t.b} text={t.text} col={t.col} size={84} stamp />)}
    </HRShell>
  );
};
