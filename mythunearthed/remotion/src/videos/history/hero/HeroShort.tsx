import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "../HRShell";
import words from "../../../../data/hr_lean_to_words.json";
import { Word } from "../hrkit";
import { C, HERO_FRAMES, HeroStage } from "./herostage";

const W = (words.words as Word[]).filter((x) => x.sent <= 3); const make = () => new HeroStage();
export const HERO_TOTAL = HERO_FRAMES;
export const LeanToHero: React.FC = () => { const f = useCurrentFrame(); void Audio; void staticFile;
  return (
    <HRShell make={make} words={W} fog="#1f4276" fogNear={9} fogFar={62} capTop={0.68} labelSize={58} reelKeys={[]} capMax={6} toon mark="HISTORY RELOADED">
      <TopTag f={f} a={0} b={C.idea} text="-30° TONIGHT" col="#8fd4ff" size={104} stamp />
      <TopTag f={f} a={C.gust} b={C.poles} text="WIND" col="#8fd4ff" size={112} stamp />
      <TopTag f={f} a={296} b={HERO_FRAMES + 9} text="LEAN-TO" col="#ffd21e" size={108} stamp />
    </HRShell>
  ); };
