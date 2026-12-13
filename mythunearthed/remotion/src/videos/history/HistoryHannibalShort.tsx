// History Reloaded v3 composition "Hannibal's rock": the Alps cross-section (hannibalrock.ts) in the shared HR shell.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { HannibalStage, HNW, HN_FRAMES, T, hnStamps } from "./hannibalrock";

export const HR_HANNIBAL_TOTAL = HN_FRAMES;
const make = () => new HannibalStage();
const STAMPS = hnStamps();
export const HistoryHannibalShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={HNW} fog="#e4eaf0" fogNear={120} fogFar={700}>
      <TopTag f={f} a={0} b={T.bc} text="ELEPHANTS OVER THE ALPS?" col="#ffd84a" size={84} />
      <TopTag f={f} a={T.bc} b={T.sail} text="218 BC" />
      <TopTag f={f} a={T.invade + 6} b={T.sail} text="HANNIBAL" col="#ffc94a" size={96} stamp />
      <TopTag f={f} a={T.italy} b={T.end} text="ITALY" col="#9ad04a" size={96} stamp />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
