// History Reloaded v3 composition "Hannibal's rock": the Alps cross-section (hannibalrock.ts) in the shared HR shell.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { HannibalStage, HNW, HN_FRAMES, T, hnStamps, HN_SLOW } from "./hannibalrock";

export const HR_HANNIBAL_TOTAL = HN_FRAMES;
const make = () => new HannibalStage();
const STAMPS = hnStamps();
export const HistoryHannibalShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={HNW} fog="#d6e0ea" fogNear={90} fogFar={900} capTop={0.74}>
      <TopTag f={f} a={T.q} b={T.q2} text="ELEPHANTS OVER THE ALPS?" col="#ffd84a" size={84} />
      <TopTag f={f} a={T.q2} b={T.invade} text="THE ALPS, 218 BC" size={72} />
      <TopTag f={f} a={T.invade} b={T.sail} text="HANNIBAL" col="#ffc94a" size={96} stamp />
      <TopTag f={f} a={T.italy} b={T.end} text="ITALY" col="#9ad04a" size={96} stamp />
      <TopTag f={f} a={HN_SLOW.a} b={HN_SLOW.b} text="SLOW MOTION" col="#9ad8ff" size={60} />
      <TopTag f={f} a={T.hack} b={T.walkin} text="FOR DAYS..." col="#ffffff" size={60} />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
