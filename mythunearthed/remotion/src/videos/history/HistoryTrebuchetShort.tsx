// History Reloaded MACHINE #2 composition "Trebuchet" (trebuchet.ts) in the shared HR shell. Placeholder timing until the voice exists.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { TrebuchetStage, TBW, TB_FRAMES, T, tbStamps } from "./trebuchet";

export const HR_TREBUCHET_TOTAL = TB_FRAMES;
const make = () => new TrebuchetStage();
const STAMPS = tbStamps();
export const HistoryTrebuchetShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={TBW} fog="#e8ecf0" fogNear={160} fogFar={900}>
      <TopTag f={f} a={T.q} b={T.hand} text="HOW DO YOU BREAK A CASTLE FROM FAR AWAY?" col="#ffd84a" size={76} />
      <TopTag f={f} a={T.hand} b={T.bounce} text="EUROPE, 13TH CENTURY" />
      <TopTag f={f} a={T.lever} b={T.tired} text="40 MEN" col="#ffffff" size={90} />
      <TopTag f={f} a={T.built + 4} b={T.arm - 2} text="TREBUCHET" col="#ffd84a" size={110} stamp />
      <TopTag f={f} a={T.arm} b={T.stone} text="SLOW MOTION" col="#9ad8ff" size={60} />
      <TopTag f={f} a={T.again} b={T.armies} text="FULL SPEED" col="#ff8a2a" size={60} />
      <Stamps f={f} list={STAMPS} />
    </HRShell>
  );
};
