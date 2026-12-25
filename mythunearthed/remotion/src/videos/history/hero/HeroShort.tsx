import React from "react";
import { getInputProps, useCurrentFrame } from "remotion";
import { HRShell, TopTag } from "../HRShell";
import words from "../../../../data/hr_lean_to_words.json";
import { Cam, Word } from "../hrkit";
import { HeroStage } from "./herostage";
import { C } from "./kit";
import { TOTAL, toLive, toRef } from "./warp";

class Warped extends HeroStage { pose(f: number): Cam { return super.pose(toRef(f)); } }
const W = words.words as Word[], make = () => new Warped(); export const HERO_TOTAL = TOTAL;
const COLD = "#8fd4ff", HOT = "#ffb03a", KEY = "#ffd21e";
const TAGS: [number, number, string, string, number][] = [[0, C.idea, "-30° TONIGHT", COLD, 104], [C.gust, C.poles, "WIND", COLD, 112], [296, C.cover + 24, "LEAN-TO", KEY, 108], [401, C.fire, "OPEN FRONT", COLD, 104], [501, C.logs, "HEAT LOST", HOT, 104], [575, C.bounce, "GREEN LOGS", "#a6e06a", 104],
  [647, C.seep, "HEAT WALL", HOT, 108], [706, C.shovel, "COLD ROOF", COLD, 104], [839, C.wide, "WARM AIR", HOT, 108], [C.wide, C.bed, "-30° OUTSIDE", COLD, 100], [C.bed + 3, C.end + 12, "+10° IN BED", HOT, 104]];
export const LeanToHero: React.FC = () => { const f = useCurrentFrame(), clean = !!getInputProps().clean;   // clean = no captions or tags, for thumbnails
  return (
    <HRShell make={make} words={clean ? [] : W} fog="#1f4276" fogNear={9} fogFar={62} capTop={0.68} labelSize={58} reelKeys={[]} capMax={6} toon mark={clean ? undefined : "HISTORY RELOADED"}>
      {!clean && TAGS.map(([a, b, t, col, s]) => <TopTag key={t} f={f} a={a ? Math.round(toLive(a)) : 0} b={Math.round(toLive(b))} text={t} col={col} size={s} stamp />)}
    </HRShell>
  ); };
