// Dev composition: the HR cast line-up (poses, faces, hats, props) for checking character detail. Frame = variant.
import React from "react";
import { useCurrentFrame } from "remotion";
import { HRShell } from "./HRShell";
import { HRStage, Cam, PersonOpts, skinTone, side, elephant, poseElephant } from "./hrkit";

const CAST: [PersonOpts, string, string, string][] = [
  [{ tunic: "#c22a22", legs: "#c22a22", robe: true, hair: "#4a3020", hat: "laurel", hatCol: "#5a8a2a", sash: "#e8c050", belt: "#e8c050", beard: "#4a3020" }, "stand", "smile", "scroll"],
  [{ tunic: "#f0ece0", legs: skinTone(2), skin: skinTone(2), hair: "#6a4a2a", belt: "#c8b890" }, "walk", "grin", "cup"],
  [{ tunic: "#9a8460", legs: "#6a5a40", skin: skinTone(3), hair: "#1a1410", hat: "headband", hatCol: "#c8a060", belt: "#4a3a2a" }, "carry", "frown", "log"],
  [{ tunic: "#3a5aa0", legs: "#e8dcc0", skin: skinTone(1), hair: "#2a1e16", beard: "#2a1e16", hat: "persian", hatCol: "#e8c050", sash: "#c23a2a", belt: "#e8c050", cape: "#7a2a6a", robe: true }, "point", "o", "torch"],
  [{ tunic: "#b03020", legs: "#5a3a22", skin: skinTone(2), hair: "#3a2a1a", hat: "roman", hatCol: "#d03030", belt: "#6a4a2a", cape: "#a02a20", shield: "#c03020" }, "stand", "calm", "spear"],
  [{ tunic: "#e8dcc0", legs: "#8a7a5a", skin: skinTone(4), hair: "#1a1410", hat: "turban", hatCol: "#f0ece0", belt: "#8a5a30" }, "dig", "grin", "pick"],
  [{ tunic: "#6a7a50", legs: "#4a4030", skin: skinTone(5), hat: "hood", hatCol: "#5a4a3a", belt: "#3a2a1a" }, "kneel", "frown", "bucket"],
  [{ tunic: "#d8a84a", legs: skinTone(0), skin: skinTone(0), hair: "#c89050" }, "cheer", "grin", "ice"],
];
class Lineup extends HRStage {
  constructor() { super({ skyTop: "#4a8ad8", skyHor: "#f2e2c0", sun: [-20, 30, 10], shadow: 20 }); this.groundPlane("#b8a888", 40); }
  pose(f: number): Cam {
    this.reset(); const v = Math.floor(f / 10) % 4, close = f % 10 >= 5;
    CAST.forEach(([o, p, face, held], i) => this.act("c" + i, o, [0, 0, -3.5 + i], -Math.PI / 2 + (v === 1 ? 0.6 : v === 2 ? -0.6 : 0), v === 3 ? "walk" : p, f * 0.3 + i * 0.7, { face, held }));
    this.finish();
    const k = f % 5; // close-ups walk along the line
    return close ? side(0, 1, { z: -3.5 + (k * 2 + (v % 2)), y: 1.95, d: 1.9, h: 0.0, yaw: 0 }, { z: -3.5 + (k * 2 + (v % 2)), y: 1.95, d: 1.9, h: 0.0, yaw: 0 })(0)
      : side(0, 1, { z: 0, y: 1.0, d: 9.5, h: 0.3, yaw: v === 1 ? -20 : 0 }, { z: 0, y: 1.0, d: 9.5, h: 0.3, yaw: 0 })(0);
  }
}
const make = () => new Lineup();
export const HRCharTest: React.FC = () => { useCurrentFrame(); return <HRShell make={make} words={[]} fog="#e8dcc0" fogNear={200} fogFar={600} />; };

// elephant check: side, 3/4 front, front, small (30%) and trunk curl variants; frame selects the view
class Herd extends HRStage {
  constructor() { super({ skyTop: "#4a8ad8", skyHor: "#e8eef4", sun: [-20, 30, 10], shadow: 30 }); this.groundPlane("#eef2f6", 40); }
  pose(f: number): Cam {
    this.reset();
    for (let i = 0; i < 3; i++) { const g = this.prop("e" + i, () => { const e = elephant({ blanket: ["#5a2a8a", "#a8302a", "#2a5a8a"][i] }); e.scale.setScalar(0.75); return e; });
      g.position.set(1.7, 0, -6 + i * 6); g.rotation.set(0, 0, 0); poseElephant(g, f * 0.5 + i, { curl: [0.1, 1, -0.6][i], flap: [0.5, 1, 0.2][i] }); }
    this.finish();
    const v = f % 5;
    const views: [number, number, number, number][] = [[0, 9, 0, 1.6], [3, 7, -40, 1.8], [6, 6, -75, 1.8], [0, 30, -10, 2.0], [-6, 7, -20, 1.6]];
    const [z, d, yaw, y] = views[v];
    return side(0, 1, { z, y, d, h: 0.4, yaw }, { z, y, d, h: 0.4, yaw })(0);
  }
}
const makeHerd = () => new Herd();
export const HRElephantTest: React.FC = () => { useCurrentFrame(); return <HRShell make={makeHerd} words={[]} fog="#e8eef4" fogNear={200} fogFar={600} />; };
