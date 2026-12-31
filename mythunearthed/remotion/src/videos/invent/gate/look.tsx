// look.tsx: test views of the castle, the gate and the people (not a clip)
import React from "react";
import { Composition, registerRoot } from "remotion";
import * as THREE from "three";
import { Man, stride } from "../man";
import { View } from "../view";
import { CAST, GateWorld } from "./world";
class Look extends GateWorld { pose(f: number) { this.begin(f); const m = this.men; const r = (i: number, x: number, z: number, a: number) => m[i].set(f, { p: [x, 0, z], ry: Math.PI, m: "grin", brow: -0.8, ...stride(a), R: { c: [0.42, 0.75, 0.2] }, gR: true });
    if (f === 0) { this.c.cut(false); this.c.door(1.2, 1.2); for (let i = 0; i < 8; i++) r(i, (i % 3) * 1.1 - 1.2, 6 + i * 1.1, i * 1.7); return this.end({ pos: [6, 3.2, 22], look: [0, 5.5, 0], fov: 46 }); }
    if (f === 1) { this.c.cut(true); this.g1.set(4.5, -1.7, "wood"); this.g2.set(4.5, -6.3, "grid"); this.you.set(f, { p: [0.3, 5.07, -4], ry: 1.2, m: "smile" }); r(0, 0, -2.6, 0); r(1, 0.5, -4.6, 2); return this.end({ pos: [13.5, 6.4, 5.5], look: [0, 4.6, -4], fov: 46 }); }
    if (f === 2) { this.c.cut(false); this.c.door(0.7, 0.7); this.you.set(f, { p: [0.4, 0, -2.6], ry: Math.PI + 0.2, m: "grit", brow: -0.6 }); return this.end({ pos: [0.6, 1.6, -5], look: [0.2, 1.5, 0], fov: 50 }); }
    if (f < 8) { const i = f - 3, q: Man = [this.you, this.men[0], this.men[1], this.men[2], this.farmer][i]; q.set(f, { p: [0, 0, 8], ry: 0.35, m: (["smile", "grin", "grit", "o", "smile"] as const)[i], brow: [0.3, -0.8, -0.8, 1, 0.2][i], R: { c: [0.42, 0.7, 0.25] }, L: { c: [-0.3, 0.02, 0.3] }, gL: true }); return this.end({ pos: [0.3, 1.5, 11.2], look: [0, 1.05, 8], fov: 40 }); }
    if (f === 8) { this.c.cut(true); this.g1.set(4.5, -1.7, "grid"); this.g2.set(4.5, -6.3, "grid"); this.cart.set(-4, { f, walk: 0 }); this.farmer.set(f, { p: [-1.5, 0, -9.2], ry: 2.6, m: "smile" }); return this.end({ pos: [12.5, 4.4, 2.5], look: [0, 3.4, -4.6], fov: 46 }); }
    if (f === 9) { this.c.cut(false); this.g1.set(0.15, -1.7, "iron"); this.ram.set(4.5, 0.2); return this.end({ pos: [5, 2.6, 9], look: [0, 2.2, 0], fov: 48 }); }
    this.c.cut(false); this.fx.fire(f, [0, 0.2, 7], 1.2, 2.4); this.fx.smoke(f, [0, 2, 7], 0.8, 3); this.fx.dust(8, [3, 0, 7], 30, 1.5, 0.4); return this.end({ pos: [1.5, 2.2, 14], look: [1, 1.8, 7], fov: 46 }); } }
void THREE; void CAST;
registerRoot(() => <Composition id="GateShort" component={() => <View make={() => new Look()} />} durationInFrames={11} fps={30} width={1080} height={1920} />);
