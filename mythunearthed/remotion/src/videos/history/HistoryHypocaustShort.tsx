// History Reloaded v3 composition "Hypocaust": the Roman bath house cross-section (hypocaust.ts) in the shared HR shell.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell, TopTag, Stamps } from "./HRShell";
import { HypocaustStage, HCW, HC_FRAMES, HC_STAMPS, T } from "./hypocaust";

export const HR_HYPOCAUST_TOTAL = HC_FRAMES;
const make = () => new HypocaustStage();
export const HistoryHypocaustShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <HRShell make={make} words={HCW} fog="#e8dcc0">
      <TopTag f={f} a={T.q} b={T.fire} text="HOW DO YOU HEAT A STONE BATH HOUSE?" col="#ffd84a" size={80} />
      <Stamps f={f} list={HC_STAMPS} />
      <TopTag f={f} a={T.wild} b={T.lifted} text="ROME, 1ST CENTURY AD" size={64} />
      <TopTag f={f} a={T.pilae + 8} b={T.furnace} text="HYPOCAUST" col="#ffc94a" size={96} stamp />
    </HRShell>
  );
};
