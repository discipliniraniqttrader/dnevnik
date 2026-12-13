// History Reloaded v3 composition "Yakhchal": the Persian ice house cross-section (yakhchal.ts) in the shared HR shell.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { YakhchalStage, YKW, YK_FRAMES, T, ykStamps } from "./yakhchal";

export const HR_YAKHCHAL_TOTAL = YK_FRAMES;
const make = () => new YakhchalStage();
const STAMPS = ykStamps();
export const HistoryYakhchalShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={YKW} fog="#f0e4cc" fogNear={120} fogFar={700}>
      <TopTag f={f} a={T.q} b={T.persia} text="HOW DO YOU MAKE ICE IN THE DESERT?" col="#ffd84a" size={80} />
      <TopTag f={f} a={T.persia} b={T.night} text="ANCIENT PERSIA" />
      <TopTag f={f} a={T.built + 6} b={T.wall} text="YAKHCHAL" col="#9ad8ff" size={110} stamp />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
