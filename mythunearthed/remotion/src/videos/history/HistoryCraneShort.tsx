// History Reloaded MACHINE #1 composition "Treadwheel crane" (crane.ts) in the shared HR shell. Placeholder timing until the voice exists.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { CraneStage, CRW, CR_FRAMES, T, crStamps } from "./crane";

export const HR_CRANE_TOTAL = CR_FRAMES;
const make = () => new CraneStage();
const STAMPS = crStamps();
export const HistoryCraneShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={CRW} fog="#efe4d0" fogNear={140} fogFar={900}>
      <TopTag f={f} a={T.q} b={T.ropes} text="HOW DO YOU BUILD A TEMPLE WITH NO ENGINES?" col="#ffd84a" size={76} />
      <TopTag f={f} a={T.ropes} b={T.fifty} text="ROME, 1ST CENTURY AD" />
      <TopTag f={f} a={T.built + 4} b={T.rope - 2} text="TREADWHEEL CRANE" col="#ffd84a" size={100} stamp />
      <TopTag f={f} a={T.rope} b={T.climb} text="SLOW MOTION" col="#9ad8ff" size={60} />
      <TopTag f={f} a={T.many} b={T.few} text="FULL SPEED" col="#ff8a2a" size={60} />
      <TopTag f={f} a={T.years} b={T.cath} text="MEDIEVAL EUROPE" />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
