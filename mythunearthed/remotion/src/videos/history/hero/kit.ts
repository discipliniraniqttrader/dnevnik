// Shared bits of the lean-to cut: IK targets, easings, the shelter's dimensions and the shot list (reference frames, see warp.ts).
import { V3, cl, lerp } from "../hrkit";
import { Tgt } from "./rig";
export const C = { fall: 44, sleep: 81, idea: 128, pile: 141, dive: 165, wind: 192, gust: 205, poles: 254, cover: 327, open: 386, fire: 434, lost: 490, logs: 551, bounce: 632, warm: 668, seep: 698, shovel: 764, trap: 820, wide: 871, bed: 915, end: 966 };
export const TR = { y: 1.25, z: 0.4, r: 0.165 }, BUTT = -1.3, PL = 2.9, BZ = -0.15, FZ = 1.75, WZ = 2.62;
export const PHI = Math.atan2(TR.y + TR.r + 0.05, TR.z - BUTT);
export const w = (x: number, y: number, z: number): Tgt => ({ s: "w", v: [x, y, z] }), c = (x: number, y: number, z: number): Tgt => ({ s: "c", v: [x, y, z] }), p = (x: number, y: number, z: number): Tgt => ({ s: "p", v: [x, y, z] });
export const mixV = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const mixT = (a: Tgt, b: Tgt, u: number): Tgt => ({ s: b.s, v: mixV(a.v, b.v, u) });
export const out = (x: number) => 1 - (1 - cl(x)) ** 3, inn = (x: number) => cl(x) ** 2.2;
export const back = (x: number) => { const t = cl(x) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
export const damp = (f: number, t0: number, fr = 0.9, k = 0.16) => (f < t0 ? 0 : Math.exp(-(f - t0) * k) * Math.cos((f - t0) * fr));
/** a point on the roof slope: d up along the poles, n out of the roof */
export const slope = (x: number, d: number, n: number): V3 => [x, 0.02 + d * Math.sin(PHI) + n * Math.cos(PHI), BUTT + d * Math.cos(PHI) - n * Math.sin(PHI)];
