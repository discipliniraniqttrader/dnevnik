// History Reloaded MACHINE #4 composition "Archimedes screw" (screw.ts) in the shared HR shell. Placeholder timing until the voice exists.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { ScrewStage, ASW, AS_FRAMES, T, asStamps } from "./screw";

export const HR_ARCHSCREW_TOTAL = AS_FRAMES;
const make = () => new ScrewStage();
const STAMPS = asStamps();
export const HistoryArchimedesShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={ASW} fog="#e8eef0" fogNear={120} fogFar={700}>
      <TopTag f={f} a={T.q} b={T.buckets} text="HOW DO YOU LIFT A RIVER?" col="#ffd84a" size={84} />
      <TopTag f={f} a={T.buckets} b={T.pole} text="ANCIENT GREECE" />
      <TopTag f={f} a={T.built + 4} b={T.screwW - 2} text="ARCHIMEDES SCREW" col="#ffd84a" size={96} stamp />
      <TopTag f={f} a={T.screwW} b={T.pours} text="SLOW MOTION" col="#9ad8ff" size={60} />
      <TopTag f={f} a={T.pours} b={T.arch} text="FULL SPEED" col="#ff8a2a" size={60} />
      <TopTag f={f} a={T.dutch} b={T.end} text="TODAY" col="#ffffff" size={80} />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
