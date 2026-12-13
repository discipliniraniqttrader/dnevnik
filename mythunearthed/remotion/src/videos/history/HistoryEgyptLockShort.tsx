// History Reloaded MACHINE #3 composition "Egyptian pin lock" (egyptlock.ts) in the shared HR shell. Placeholder timing until the voice exists.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { EgyptLockStage, ELW, EL_FRAMES, T, elStamps } from "./egyptlock";

export const HR_EGYPTLOCK_TOTAL = EL_FRAMES;
const make = () => new EgyptLockStage();
const STAMPS = elStamps();
export const HistoryEgyptLockShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ELW} fog="#f0e4cc" fogNear={120} fogFar={700}>
      <TopTag f={f} a={T.q} b={T.rope} text="HOW DO YOU LOCK A DOOR WITHOUT METAL?" col="#ffd84a" size={78} />
      <TopTag f={f} a={T.rope} b={T.cut} text="ANCIENT EGYPT" />
      <TopTag f={f} a={T.built + 4} b={T.bolt - 2} text="PIN LOCK" col="#ffd84a" size={110} stamp />
      <TopTag f={f} a={T.bolt} b={T.free} text="SLOW MOTION" col="#9ad8ff" size={60} />
      <TopTag f={f} a={T.free} b={T.wrong} text="FULL SPEED" col="#ff8a2a" size={60} />
      <TopTag f={f} a={T.wrong} b={T.today} text="WRONG KEY" col="#ff5a2a" size={80} />
      <TopTag f={f} a={T.today} b={T.end} text="TODAY" col="#ffffff" size={80} />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
