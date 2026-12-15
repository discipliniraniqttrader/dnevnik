// History Reloaded "Trebuchet", slow build (15.12.2026, crane v3 style). One spot: a castle wall at z 30, the machine built at
// z 0 (camera on -x, +z = screen right; throws fly toward +z). Steps: wall -> a rock by hand (bounces) -> a rope sling swung by
// hand -> a long pole on a pivot (stone on the long end) -> 10 men pull -> 40 men -> they tire -> a box of rocks (COUNTERWEIGHT)
// -> the stone slides off -> a pouch on a rope (SLING) -> x2 -> the box shakes the frame -> the box on a HINGE -> reloading is slow
// -> a WINCH, two men -> again, again -> 100 KG, 300 M -> TREBUCHET -> a sack of dead animals.
import * as THREE from "three";
import words from "../../../data/hr_trebuchet_words.json";
import { BuildStage, C, M, box, cyl, xcyl, zcyl, L3, pop, out, win, MAN, sents, keyCam, O, E, cl, lerp, mesh, rodTo, V3, Cam, Word } from "./buildkit";

export const TBW = words.words as Word[];
export const TB_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(TBW, TB_FRAMES);
export const T = {
  q: s(1), wall: 0, hand: s(1), bounce: s(2), swing: s(3), farther: s(4), light: s(5), pole: s(6), ten: s(7), flies: s(8), notfar: s(9), more: s(10),
  forty: s(11), hundred: s(12), tired: s(13), box: s(14), drops: s(15), cw: s(16), slides: s(17), pouch: s(18), sling: s(19), whip: s(20),
  shakes: s(21), hinge: s(22), straight: s(23), reload: s(24), winch: s(25), two: s(26), again: s(27), again2: s(28), kilo: s(29), meters: s(30),
  name: s(31), animals: s(32), end: TB_FRAMES,
};
export const TB_CUTS = () => [T.hand, T.pole, T.slides, T.winch];
export const TB_KEYS = ["castle", "wall", "hand", "bounce", "rope", "swing", "farther", "light", "pole", "pivot", "ten", "flies!", "far", "more", "forty",
  "hundred", "exhausted", "rocks", "itself", "counterweight", "slides", "pouch", "sling", "twice", "shakes", "hinge", "straight", "faster", "forever",
  "winch", "two", "again", "hundred-kilo", "three", "trebuchet", "dead", "animals"];
export const tbTags = () => [{ a: T.again + 2, b: T.kilo - 2, text: "AGAIN!", col: "#ffd21e" }];

// ---------------- layout ----------------
const WZ = 30;                                 // castle wall front face
const P: V3 = [0, 6, 0], L1 = 9, L2 = 2.6;     // pivot, long arm, short arm
const A0 = Math.asin((0.7 - P[1]) / L1), A1 = 1.75;
const ROW = (i: number): V3 => [(i % 5 - 2) * 0.55, 0, 3.9 + Math.floor(i / 5) * 0.95];
const THROWER: V3 = [0, 0, 20];
const WINCH_Z = -10.2;

// ---------------- the arm: fires (up) and resets (down) ----------------
type Ev = { t: number; up: boolean; d: number };
const EVS = (): Ev[] => {
  const ev: Ev[] = [
    { t: T.flies - 6, up: true, d: 12 }, { t: T.more + 2, up: false, d: 26 },
    { t: T.hundred - 4, up: true, d: 12 }, { t: T.tired + 4, up: false, d: 30 },
    { t: T.drops + 4, up: true, d: 14 }, { t: T.cw + 14, up: false, d: 26 },
    { t: T.slides + 4, up: true, d: 14 }, { t: T.pouch - 26, up: false, d: 22 },
    { t: T.whip + 6, up: true, d: 12 }, { t: T.whip + 50, up: false, d: 22 },
    { t: T.shakes + 4, up: true, d: 12 }, { t: T.hinge - 22, up: false, d: 18 },
    { t: T.straight + 4, up: true, d: 11 },
    { t: T.two + 2, up: false, d: 34 },
    { t: T.again + 1, up: true, d: 10 }, { t: T.again + 14, up: false, d: 14 },
    { t: T.again2 + 1, up: true, d: 10 }, { t: T.again2 + 14, up: false, d: 16 },
    { t: T.meters - 4, up: true, d: 11 }, { t: T.name + 2, up: false, d: 28 },
    { t: T.animals + 36, up: true, d: 11 },
  ];
  let end = -1e9;                                         // never start a move before the previous one ends
  for (const e of ev) { e.t = Math.max(e.t, end + 2); end = e.t + e.d; }
  return ev.filter((e) => e.t < T.end);
};
const armA = (f: number) => {
  let a = A0;
  for (const e of EVS()) { if (f < e.t) break; const k = e.up ? Math.pow(cl((f - e.t) / e.d), 1.7) : E(f, e.t, e.t + e.d); a = e.up ? lerp(A0, A1, k) : lerp(A1, A0, k); }
  return a;
};
const fires = () => EVS().filter((e) => e.up);
const longEnd = (a: number): V3 => [0, P[1] + L1 * Math.sin(a), P[2] - L1 * Math.cos(a)];
const shortEnd = (a: number): V3 => [0, P[1] - L2 * Math.sin(a), P[2] + L2 * Math.cos(a)];
const cupAt = (a: number): V3 => { const l = longEnd(a); return [0, l[1] + 0.5 * Math.cos(a), l[2] + 0.5 * Math.sin(a)]; };
const hasSling = (f: number) => f >= T.pouch + 8;
/** the sling pouch: lies on the ground toward the pivot at rest, whips over the top as the arm swings */
const pouchAt = (f: number, a: number): V3 => {
  const l = longEnd(a), k = cl((a - A0) / (A1 - A0)), g = lerp(-0.25, 2.2, Math.pow(k, 1.6)), r = 2.5;
  const p: V3 = [0, l[1] + r * Math.sin(g), l[2] + r * Math.cos(g)]; p[1] = Math.max(0.32, p[1]); return p;
};
const parab = (a: V3, b: V3, h: number, u: number): V3 => { const p = L3(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };

// ---------------- shots ----------------
const KEYS = (): [number, O, boolean?][] => [
  [0, { c: [0, 4.5, WZ], d: 34, el: 8, az: -40 }],
  [T.hand - 10, { c: [0, 4.5, WZ - 1], d: 30, el: 8, az: -48 }],
  [T.hand + 10, { c: [0, 3.0, 23], d: 19, el: 8, az: -78 }],
  [T.light + 10, { c: [0, 3.2, 23], d: 20, el: 8, az: -76 }],
  [T.pole, { c: [0, 4.6, 0.5], d: 27, el: 10, az: -28 }, true],
  [T.ten + 10, { c: [0, 4.4, 3], d: 27, el: 10, az: -26 }],
  [T.flies + 2, { c: [0, 4.2, 7], d: 36, el: 10, az: -22 }],
  [T.forty + 10, { c: [0, 4.2, 6], d: 34, el: 12, az: -30 }],
  [T.hundred + 6, { c: [0, 5, 12], d: 40, el: 11, az: -86 }],
  [T.tired + 12, { c: [0, 2.6, 6], d: 23, el: 12, az: -34 }],
  [T.box + 10, { c: [0, 5.2, 1.2], d: 24, el: 10, az: -26 }],
  [T.drops + 8, { c: [0, 5.2, 12], d: 40, el: 11, az: -86 }],
  [T.slides, { c: [0, 5.2, -1], d: 30, el: 10, az: -24 }, true],
  [T.pouch + 4, { c: [0, 1.4, -6.2], d: 12, el: 14, az: -32 }],
  [T.whip + 4, { c: [0, 6, 12], d: 40, el: 11, az: -86 }],
  [T.shakes + 2, { c: [0, 5, 0.5], d: 27, el: 9, az: -24 }],
  [T.hinge + 10, { c: [0, 6.2, 1.8], d: 13, el: 8, az: -30 }],
  [T.straight + 4, { c: [0, 5.5, 4], d: 32, el: 10, az: -20 }],
  [T.reload + 6, { c: [0, 4.6, -2], d: 26, el: 9, az: -32 }],
  [T.winch, { c: [0, 1.6, WINCH_Z + 1], d: 12, el: 12, az: -42 }, true],
  [T.two + 20, { c: [0, 3.0, WINCH_Z + 4], d: 20, el: 10, az: -40 }],
  [T.again, { c: [0, 6, 12], d: 40, el: 11, az: -86 }],
  [T.kilo, { c: [0, 1.2, -6.8], d: 9, el: 14, az: -36 }, true],
  [T.meters + 4, { c: [0, 7, 14], d: 46, el: 13, az: -86 }],
  [T.name + 6, { c: [0, 5.5, 2], d: 36, el: 10, az: -16 }],
  [T.animals + 10, { c: [0, 1.4, -6.6], d: 11, el: 14, az: -36 }],
  [T.animals + 40, { c: [0, 6, 12], d: 40, el: 11, az: -86 }],
  [T.end, { c: [0, 7, 15], d: 46, el: 13, az: -86 }],
];

export class TrebuchetBuildStage extends BuildStage {
  arm!: THREE.Group; boxG!: THREE.Group; rigidBox!: THREE.Group; hingeG!: THREE.Group; cup!: THREE.Mesh; stone!: THREE.Mesh; rock!: THREE.Mesh; sack!: THREE.Group;
  pouch!: THREE.Mesh; frame!: THREE.Group; crenelFall!: THREE.Mesh; crack!: THREE.Group; hole!: THREE.Group; winchDrum!: THREE.Group;
  constructor() {
    super({ plaza: [[0, 14, 42]], avoid: (x, z) => Math.abs(x) < 16 && z > 20 && z < 50 });
    const R = this.root, wood = M(C.frame), dark = M(C.dark), wm = M(C.wood, 0.7);
    // the castle wall: big pale blocks, crenellations, a tower each side
    const W = this.grp("wall", [0, 0, WZ + 1.5]), ws = M("#cfc6b4"), ws2 = M("#bfb5a2");
    W.add(mesh(box(22, 9, 3), ws, [0, 4.5, 0]));
    for (let i = 0; i < 10; i++) if (i !== 5) W.add(mesh(box(1.3, 1.2, 3), i % 2 ? ws2 : ws, [-9.9 + i * 2.2, 9.6, 0]));
    for (const x of [-12.5, 12.5]) { W.add(mesh(box(5, 13, 5), ws2, [x, 6.5, 0.5])); for (let i = 0; i < 3; i++) W.add(mesh(box(1.2, 1.2, 1.2), ws, [x - 1.9 + i * 1.9, 13.6, -1.5])); }
    for (let i = 0; i < 6; i++) W.add(mesh(box(22.02, 0.06, 3.02), M("#b8ae9a"), [0, 1.5 * (i + 1), 0], false));
    this.crenelFall = mesh(box(1.3, 1.2, 3), ws2); R.add(this.crenelFall);          // crenel 5, knocked off by the sling shot
    this.crack = this.grp("crack", [0, 0, WZ - 0.02]); const ck = M("#5a5248");
    [[0, 5, 0.1, 1.6, 0.3], [0.5, 4.2, 0.1, 1.2, -0.6], [-0.6, 5.8, 0.1, 1.0, 0.8], [0.9, 5.6, 0.1, 0.9, 1.3]].forEach(([x, y, w, h, r]) => { const c = mesh(box(w, h, 0.05), ck, [x, y, 0], false); c.rotation.z = r; this.crack.add(c); });
    this.hole = this.grp("hole", [0, 0, WZ]); this.hole.add(mesh(box(3.4, 3.2, 0.1), M("#3a342c"), [0, 4.4, -0.03], false));
    for (let i = 0; i < 9; i++) this.hole.add(mesh(box(0.7 + 0.3 * (i % 3), 0.5, 0.7), i % 2 ? ws : ws2, [-1.6 + 0.4 * i, 0.25 + 0.25 * (i % 2), -1.2 - 0.3 * (i % 3)]));

    // the thrower (hand + swung sling) uses a small rock
    this.rock = mesh(new THREE.DodecahedronGeometry(0.22, 0), M(C.stone, 0.7)); R.add(this.rock);
    this.stone = mesh(new THREE.DodecahedronGeometry(0.42, 0), M(C.stone, 0.7)); R.add(this.stone);
    this.sack = new THREE.Group(); R.add(this.sack);
    for (let i = 0; i < 4; i++) this.sack.add(mesh(new THREE.SphereGeometry(0.38 - 0.05 * i, 14, 10), M(i % 2 ? "#7a5a3a" : "#8a6a44", 0.95), [0.15 * Math.sin(i * 2), 0.15 * i, 0.12 * Math.cos(i * 2)]));

    // the frame: two A-frames, base beams, axle
    this.frame = this.grp("frame");
    for (const x of [-1.25, 1.25]) {
      for (const z of [-3.2, 3.2]) { const l = mesh(cyl(0.18, 0.18, 1, 12), wood); rodTo(l, [x, 0, z], [x, P[1], 0]); this.frame.add(l); }
      this.frame.add(mesh(box(0.36, 0.36, 7.6), wood, [x, 0.18, 0]));
    }
    this.frame.add(mesh(box(2.86, 0.3, 0.36), wood, [0, 0.18, -3.4]));
    this.frame.add(mesh(xcyl(0.16, 2.9), dark, [0, P[1], 0]));
    // the arm (pivot at P): beam from -L1 (long) to +L2 (short); a cup on the long end
    this.arm = this.grp("arm", P);
    this.arm.add(mesh(box(0.36, 0.36, L1 + L2), wm, [0, 0, (L2 - L1) / 2]));
    this.arm.add(mesh(xcyl(0.3, 0.5), dark));
    this.cup = mesh(new THREE.CylinderGeometry(0.5, 0.32, 0.3, 16, 1, true), M(C.wood, 0.7)); (this.cup.material as THREE.Material).side = THREE.DoubleSide; this.cup.position.set(0, 0.32, -L1 + 0.1); this.arm.add(this.cup);
    // the counterweight box: rigid on the arm (step 14), then on a hinge (step 22)
    const mkBox = () => { const g = new THREE.Group(); g.add(mesh(box(1.7, 1.7, 1.9), M("#9a6a38"), [0, -0.95, 0])); for (let i = 0; i < 7; i++) g.add(mesh(new THREE.DodecahedronGeometry(0.32, 0), M(i % 2 ? C.stone : C.dstone, 0.8), [-0.5 + 0.33 * (i % 4), -0.02 + 0.1 * (i % 2), -0.5 + 0.35 * Math.floor(i / 2) % 1.2])); return g; };
    this.rigidBox = mkBox(); this.rigidBox.position.set(0, -0.15, L2 - 0.2); this.arm.add(this.rigidBox); this.P.rigidBox = this.rigidBox;
    this.hingeG = this.grp("hinge"); this.boxG = mkBox(); this.hingeG.add(this.boxG);
    for (const x of [-0.7, 0.7]) this.hingeG.add(mesh(box(0.08, 0.9, 0.12), M(C.iron, 0.4), [x, -0.45, 0]));
    this.hingeG.add(mesh(xcyl(0.13, 1.8), M(C.iron, 0.4)));
    // the sling pouch (leather) and the winch
    this.pouch = mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(C.leather, 0.9)); (this.pouch.material as THREE.Material).side = THREE.DoubleSide; R.add(this.pouch);
    const wch = this.grp("winch", [0, 0, WINCH_Z]);
    for (const x of [-1.1, 1.1]) { wch.add(mesh(box(0.3, 1.3, 0.4), wood, [x, 0.65, 0])); wch.add(mesh(box(0.4, 0.25, 2.2), wood, [x, 0.12, 0])); }
    this.winchDrum = new THREE.Group(); this.winchDrum.position.set(0, 1.0, 0); wch.add(this.winchDrum);
    this.winchDrum.add(mesh(xcyl(0.28, 2.0), dark)); this.winchDrum.add(mesh(xcyl(0.36, 0.9, 20), this.ropeM));
    for (const x of [-1.45, 1.45]) for (let i = 0; i < 4; i++) { const h = mesh(box(0.1, 1.5, 0.12), wm, [x, 0, 0]); h.rotation.x = (i * Math.PI) / 4; this.winchDrum.add(h); }
  }

  pose(f: number): Cam {
    this.begin();
    const a = armA(f), le = longEnd(a), se = shortEnd(a);
    // ---- wall damage ----
    const fs = fires(), F = (i: number) => fs[i]?.t ?? 1e9, rel = (i: number) => F(i) + 7;
    const sling5 = rel(4) + 22, crackT = rel(6) + 20, holeT = rel(9) + 24;
    this.crenelFall.visible = true;
    if (f < sling5) this.crenelFall.position.set(-9.9 + 5 * 2.2, 9.6, WZ + 1.5);
    else { const u = cl((f - sling5) / 18); this.crenelFall.position.set(1.1 + 0.6 * u, lerp(9.6, 0.6, u * u), WZ + 1.5 + 2.2 * u); this.crenelFall.rotation.set(1.4 * u, 0, 0.8 * u); }
    this.show("crack", f >= crackT); this.P.crack.scale.setScalar(Math.max(1e-3, pop(f, crackT, 8)));
    this.show("hole", f >= holeT);

    // ---- the thrower: a rock by hand, then a rope swung round ----
    let rockP: V3 | null = null;
    if (f >= T.hand - 10 && f < T.pole) {
      const k = pop(f, T.hand - 10, 8) * out(f, T.pole - 12, 8), tA = T.hand + 14, tB = T.farther - 4;
      const swinging = f >= T.swing + 8 && f < tB, throwing = (f >= tA - 8 && f < tA + 2) || (f >= tB - 4 && f < tB + 2);
      this.act("thrower", MAN(1), THROWER, 0, throwing ? "point" : "stand", f, swinging ? { armR: -2.9 } : {}).scale.setScalar(k);
      const hand: V3 = [0.25, 2.3, THROWER[2] + 0.1];
      if (f < tA) rockP = [0.3, 1.2, THROWER[2] + 0.3];
      else if (f < tA + 16) rockP = parab([0.3, 1.9, THROWER[2] + 0.5], [0, 3.2, WZ - 0.3], 1.8, (f - tA) / 16);
      else if (f < tA + 30) rockP = parab([0, 3.2, WZ - 0.3], [0.4, 0.22, WZ - 2.6], 0.6, (f - tA - 16) / 14);
      else if (f < T.swing + 8) rockP = null;
      else if (f < tB) { const g = (f - T.swing) * 0.55; rockP = [0.25 + 1.3 * Math.cos(g), 2.6, THROWER[2] + 0.1 + 1.3 * Math.sin(g)]; this.rope(hand, rockP, 0.5); }
      else if (f < tB + 20) rockP = parab([0.3, 2.8, THROWER[2] + 1.3], [0, 6.2, WZ - 0.3], 2.6, (f - tB) / 20);
      else if (f < tB + 34) rockP = parab([0, 6.2, WZ - 0.3], [-0.5, 0.22, WZ - 3.2], 0.8, (f - tB - 20) / 14);
    }
    this.rock.visible = !!rockP; if (rockP) this.rock.position.set(...rockP);

    // ---- the machine: frame + arm (one part), men, box, sling, hinge, winch ----
    const mk = this.part("frame", f, T.pole + 4, Infinity, 14); this.part("arm", f, T.pole + 14, Infinity, 14);
    (this.P.arm as THREE.Group).rotation.x = a;
    this.cup.visible = !hasSling(f);
    // the men: 10, then 40, pulling the short end down; they tire and go
    if (f >= T.ten - 10 && f < T.box + 10) {
      const n = f >= T.forty - 4 ? 40 : 10, tired = f >= T.tired + 10, pulling = !tired;
      for (let i = 0; i < n; i++) {
        const k = pop(f, (i < 10 ? T.ten - 10 : T.forty - 4) + (i % 10) * 0.8, 8) * out(f, T.box - 4 + (i % 7), 8); if (k <= 0) continue;
        const p = ROW(i);
        this.act(`m${i}`, MAN(i), p, Math.PI, tired ? "sit" : "stand", f + i, pulling ? { armR: -2.3, armL: -2.4, pitch: 0.12 } : { face: "frown" }).scale.setScalar(k);
      }
      if (pulling) for (const x of n > 10 ? [-0.9, 0.9] : [-0.3, 0.3]) this.rope([x * 0.3, se[1] - 0.1, se[2]], [x, 2.25, ROW(n - 1)[2]]);
      if (f >= T.ten + 4 && f < T.flies) this.labels.push({ t: "10 MEN", col: C.blue, p: [0, 2.2, 5], a: win(f, T.ten + 4, T.flies), off: [170, -200] });
      if (f >= T.forty + 4 && f < T.hundred) this.labels.push({ t: "40 MEN", col: C.blue, p: [0, 2.2, 8], a: win(f, T.forty + 4, T.hundred), off: [170, -220] });
      if (f >= T.tired + 12 && f < T.box) this.labels.push({ t: "3 SHOTS", col: C.red, p: [0, 1.5, 6], a: win(f, T.tired + 12, T.box), off: [-160, -220] });
    }
    // the counterweight: rigid box (14) -> on a hinge (22)
    const hingeT = T.hinge + 6, onHinge = f >= hingeT;
    const rb = f >= T.box + 6 && !onHinge ? pop(f, T.box + 6, 12) : 0; this.rigidBox.visible = rb > 0; this.rigidBox.scale.setScalar(Math.max(1e-3, rb));
    this.show("hinge", onHinge); if (onHinge) { this.P.hinge.position.set(...se); this.P.hinge.scale.setScalar(Math.max(1e-3, Math.min(1, 0.6 + 0.4 * pop(f, hingeT, 10)))); this.boxG.rotation.x = 0.12 * Math.sin((f - hingeT) * 0.15) * Math.exp(-(f - hingeT) / 60); }
    if (f >= T.cw && f < T.slides) this.labels.push({ t: "COUNTERWEIGHT", col: "#9a6a38", p: [0, se[1] - 1.0, se[2]], a: win(f, T.cw, T.slides), off: [-40, -330] });
    if (f >= hingeT + 6 && f < T.reload) this.labels.push({ t: "HINGE", col: C.iron, p: [0.9, se[1], se[2]], a: win(f, hingeT + 6, T.reload), off: [170, -180] });
    // the shaking frame (21): jitter while the rigid box fires
    const shake = f >= T.shakes + 6 && f < T.hinge - 4 ? 0.14 * Math.sin(f * 2.3) * out(f, T.hinge - 20, 14) : 0;
    this.P.frame.position.set(shake, 0, shake * 0.6); this.P.arm.position.set(P[0] + shake, P[1], P[2] + shake * 0.6);
    if (shake) this.labels.push({ t: "!", col: C.red, p: [1.3, 3, 0], a: win(f, T.shakes + 6, T.hinge - 4), off: [190, -160] });

    // ---- the projectile on the arm: cup (pole..slides), sling pouch (pouch..) ----
    const slingOn = hasSling(f);
    this.pouch.visible = slingOn; const pp = pouchAt(f, a);
    if (slingOn) { const s = pop(f, T.pouch + 8, 10); this.pouch.scale.setScalar(Math.max(1e-3, s)); this.pouch.position.set(...pp); this.rope([0, le[1], le[2]], pp, 0.55); }
    if (f >= T.sling && f < T.whip) this.labels.push({ t: "SLING", col: C.leather, p: pp, a: win(f, T.sling, T.whip), off: [140, -200] });
    // where is the stone? (one stone, reloaded before each shot)
    let sp: V3 | null = null, big = 1, isSack = false;
    if (f >= T.pole + 22) {
      sp = slingOn ? [pp[0], pp[1] + 0.25, pp[2]] : cupAt(a);
      const shots: { i: number; to: V3; h: number; d: number; bounce?: V3; slide?: boolean }[] = [
        { i: 0, to: [0, 0.42, 11], h: 3, d: 22 }, { i: 1, to: [0, 4.2, WZ - 0.4], h: 9, d: 26, bounce: [0.4, 0.42, WZ - 3] },
        { i: 2, to: [0, 0.42, 22], h: 7, d: 24 }, { i: 3, to: [0, 0.42, -9.5], h: 0.6, d: 14, slide: true },
        { i: 4, to: [1.1, 9.8, WZ + 0.4], h: 14, d: 22 }, { i: 5, to: [0, 6, WZ - 0.4], h: 9, d: 22, bounce: [-0.4, 0.42, WZ - 3] },
        { i: 6, to: [0, 5.2, WZ - 0.4], h: 9, d: 20 }, { i: 7, to: [0.5, 4.6, WZ - 0.4], h: 9, d: 18 }, { i: 8, to: [-0.5, 5, WZ - 0.4], h: 9, d: 18 },
        { i: 9, to: [0, 4.4, WZ - 0.4], h: 14, d: 24 }, { i: 10, to: [0, 16, WZ + 22], h: 12, d: 30 },
      ];
      for (const sh of shots) {
        const t0 = F(sh.i); if (f < t0) break;
        if (f >= F(sh.i + 1) - 16) continue;                                   // reloaded for the next shot
        const r0 = sh.slide ? t0 + 3 : rel(sh.i); if (f < r0) continue;       // still on the arm
        const from = sh.slide ? cupAt(lerp(A0, A1, 0.3)) : slingOn ? pouchAt(r0, armA(r0)) : cupAt(armA(r0));
        if (f < r0 + sh.d) sp = parab(from, sh.to, sh.h, (f - r0) / sh.d);
        else if (sh.bounce && f < r0 + sh.d + 14) sp = parab(sh.to, sh.bounce, 0.8, (f - r0 - sh.d) / 14);
        else if (f < r0 + sh.d + 40) sp = sh.bounce ?? (sh.to[1] < 1 ? sh.to : null);
        else sp = null;
      }
      if (f >= T.kilo - 8) big = 1.35;
      if (f >= T.animals - 4) isSack = true;
    }
    const showStone = !!sp && f >= T.pole + 22;
    this.stone.visible = showStone && !isSack; this.sack.visible = showStone && isSack;
    if (sp) { this.stone.position.set(...sp); this.stone.scale.setScalar(big * Math.max(1e-3, pop(f, T.pole + 22, 10))); this.stone.rotation.set(f * 0.2, f * 0.13, 0); this.sack.position.set(sp[0], sp[1] - 0.2, sp[2]); }
    if (f >= T.hundred + 8 && f < T.tired) this.labels.push({ t: "100 M", col: C.green, p: [0, 4.2, WZ - 0.5], a: win(f, T.hundred + 8, T.tired), off: [-160, -200] });
    if (f >= T.whip + 30 && f < T.shakes) this.labels.push({ t: "x2", col: C.green, p: [1, 9.8, WZ], a: win(f, T.whip + 30, T.shakes), off: [-180, -160] });
    if (f >= T.kilo && f < T.meters) this.labels.push({ t: "100 KG", col: "#7d8794", p: sp ?? [0, 1, -6], a: win(f, T.kilo, T.meters), off: [150, -200] });
    if (f >= T.meters + 10 && f < T.name) this.labels.push({ t: "300 M", col: C.green, p: [0, 4.4, WZ - 0.5], a: win(f, T.meters + 10, T.name), off: [-170, -220] });

    // ---- winch (25): two men crank it, a rope to the long end ----
    const wk = this.part("winch", f, T.winch + 4);
    const reloading = EVS().find((e) => !e.up && f >= e.t && f < e.t + e.d && e.t >= T.two);
    this.winchDrum.rotation.x = reloading ? (f - reloading.t) * 0.35 : 0;
    if (wk > 0.5) {
      this.rope([0, 1.36, WINCH_Z], [0, le[1] - 0.2, le[2]]);
      for (let i = 0; i < 2; i++) if (f >= T.two - 8) this.act(`c${i}`, MAN(i + 2), [i ? 1.95 : -1.95, 0, WINCH_Z], Math.PI / 2 * (i ? -1 : 1), reloading ? "stir" : "stand", f * 0.35).scale.setScalar(pop(f, T.two - 8 + i * 4, 8));
      if (f >= T.winch + 10 && f < T.again) this.labels.push({ t: "WINCH", col: C.dark, p: [-1.0, 1.6, WINCH_Z], a: win(f, T.winch + 10, T.again), off: [-120, -220] });
    }
    if (f >= T.name && f < T.animals) this.labels.push({ t: "TREBUCHET", col: C.wood, p: [0, P[1] + 0.4, 0], a: win(f, T.name, T.animals), off: [90, -330] });
    return this.end(keyCam(KEYS(), f));
  }
}
