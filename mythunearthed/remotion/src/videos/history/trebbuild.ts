// History Reloaded "Trebuchet", slow build (15.12.2026, crane v3 style). One spot: a castle wall at z 30, the machine built at
// z 0 (camera on -x, +z = screen right; throws fly toward +z). Steps: wall -> a rock by hand (bounces) -> a rope sling swung by
// hand -> a long pole on a pivot (stone on the long end) -> 10 men pull -> 40 men -> they tire -> a box of rocks (COUNTERWEIGHT)
// -> the stone slides off -> a pouch on a rope (SLING) -> x2 -> the box shakes the frame -> the box on a HINGE -> reloading is slow
// -> a WINCH, two men -> again, again -> 100 KG, 300 M -> TREBUCHET -> a cow over the wall (hard cut on the last frame).
// Coordinator notes 15.12: one hero 3/4 angle (az -55) for the machine, push-ins only after the whole-machine view; a castle
// (towers, gate); impact puffs; men in lines on two ropes; dotted release arcs; the wall cracks, then a chunk collapses.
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
export const TB_CUTS = () => [T.pole];
export const TB_KEYS = ["castle", "wall", "hand", "bounce", "rope", "swing", "farther", "light", "pole", "pivot", "ten", "flies!", "far", "more", "forty",
  "hundred", "exhausted", "rocks", "itself", "counterweight", "slides", "pouch", "sling", "twice", "shakes", "hinge", "straight", "faster", "forever",
  "winch", "two", "again", "hundred-kilo", "three", "trebuchet", "dead", "animals"];
export const TB_FAILS = () => [T.bounce + 2, T.light + 4, T.notfar + 2, T.tired + 6, T.slides + 22, T.shakes + 26, T.reload + 6];
export const tbTags = () => [{ a: T.again + 2, b: T.kilo - 2, text: "AGAIN!", col: "#ffd21e" }];

// ---------------- layout ----------------
const WZ = 30;                                 // castle wall front face
const P: V3 = [0, 6, 0], L1 = 9, L2 = 2.6;     // pivot, long arm, short arm
const A0 = Math.asin((0.7 - P[1]) / L1), A1 = 1.75;
const ROW = (i: number): V3 => [(i % 2 ? 1 : -1) * 0.95, 0, 4.4 + Math.floor(i / 2) * 0.72];   // two lines, one per rope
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
    { t: Math.max(T.animals + 30, T.end - 70), up: true, d: 11 },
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
const HERO: O = { c: [0, 4.6, -1.5], d: 36, el: 12, az: -55 };            // the one machine angle: 3/4 side, wall behind
const WIDE: O = { c: [0, 6, 16], d: 50, el: 12, az: -55 };             // flights: machine + wall
const PUSH = (c: V3, d: number): O => ({ c, d, el: 12, az: -55 });
const CWP: V3 = [0, 5.2, 2.0], POUCHP: V3 = [0, 0.7, -4.9];
const WALLV: O = { c: [0, 6, WZ - 2], d: 26, el: 8, az: -55 };          // the wall: crack, then the chunk falls
const rel6 = () => fires()[6].t + 7, rel8 = () => fires()[8].t + 7;
const KEYS = (): [number, O, boolean?][] => [
  [0, { c: [-2, 5, 26], d: 38, el: 10, az: -66 }],
  [T.hand - 6, { c: [0, 4, 22.5], d: 30, el: 9, az: -68 }],
  [T.light + 10, { c: [0, 4.2, 23], d: 31, el: 9, az: -66 }],
  [T.pole, HERO, true],
  [T.ten + 10, PUSH([0, 3.6, 3], 32)],
  [T.flies + 2, WIDE],
  [T.forty, PUSH([0, 3.6, 5], 34)], [T.forty + 30, PUSH([0, 3.2, 8], 34)],
  [T.hundred + 6, WIDE],
  [T.tired + 12, PUSH([0, 3, 7], 32)],
  [T.box, HERO], [T.box + 24, PUSH(CWP, 22)], [T.drops + 4, HERO], [T.drops + 20, WIDE],
  [T.cw, HERO], [T.cw + 16, PUSH(CWP, 22)], [T.slides, HERO],
  [T.pouch, HERO], [T.pouch + 26, PUSH(POUCHP, 14)], [T.sling + 10, PUSH(POUCHP, 16)], [T.whip + 4, WIDE],
  [T.shakes + 2, HERO],
  [T.hinge, HERO], [T.hinge + 20, PUSH(CWP, 19)], [T.straight, HERO],
  [rel6() + 8, WALLV], [rel6() + 40, WALLV],
  [T.reload + 6, PUSH([0, 4, -3], 36)],
  [T.winch, PUSH([0, 3.6, -4], 36)], [T.winch + 24, PUSH([0, 1.4, -9.6], 14)], [T.two + 20, PUSH([0, 2.6, -8.2], 24)],
  [T.again, WIDE],
  [rel8() - 10, WALLV], [rel8() + 30, WALLV],
  [Math.max(T.kilo, rel8() + 44), PUSH(POUCHP, 16)],
  [T.meters + 4, { c: [0, 8, 22], d: 60, el: 12, az: -55 }],
  [T.name, HERO], [T.animals, HERO], [T.animals + 20, PUSH(POUCHP, 14)],
  [Math.max(T.animals + 30, T.end - 70), PUSH(POUCHP, 15)],
  [T.end, { c: [0, 12.5, 27], d: 42, el: 6, az: -55 }],
];

export class TrebuchetBuildStage extends BuildStage {
  arm!: THREE.Group; boxG!: THREE.Group; rigidBox!: THREE.Group; hingeG!: THREE.Group; cup!: THREE.Mesh; stone!: THREE.Mesh; rock!: THREE.Mesh; cow!: THREE.Group; chunk!: THREE.Group; crackB!: THREE.Group; rubble!: THREE.Group; impacts: THREE.Mesh[] = []; dots: THREE.Mesh[] = [];
  pouch!: THREE.Mesh; frame!: THREE.Group; crenelFall!: THREE.Mesh; crack!: THREE.Group; winchDrum!: THREE.Group;
  constructor() {
    super({ plaza: [[0, 14, 42]], avoid: (x, z) => Math.abs(x) < 16 && z > 20 && z < 50 });
    const R = this.root, wood = M(C.frame), dark = M(C.dark), wm = M(C.wood, 0.7);
    // the castle: a wall in segments (a centre chunk can fall out), crenels, two towers, a gate
    const W = this.grp("wall", [0, 0, WZ + 1.5]), ws = M("#cfc6b4"), ws2 = M("#bfb5a2"), ln = M("#b8ae9a");
    const seg = (g: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, oy = 0) => {
      g.add(mesh(box(x1 - x0, y1 - y0, 3), ws, [(x0 + x1) / 2, (y0 + y1) / 2 - oy, 0]));
      for (let y = 1.5; y < 9; y += 1.5) if (y > y0 + 0.1 && y < y1 - 0.1) g.add(mesh(box(x1 - x0 + 0.02, 0.06, 3.02), ln, [(x0 + x1) / 2, y - oy, 0], false));
    };
    seg(W, -11, -2.2, 0, 9); seg(W, 2.2, 11, 0, 9); seg(W, -2.2, 2.2, 0, 4.5);
    for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) W.add(mesh(box(1.3, 1.2, 3), i % 2 ? ws2 : ws, [-9.9 + i * 2.2, 9.6, 0]));
    for (const x of [-12.5, 12.5]) { W.add(mesh(box(5, 13, 5), ws2, [x, 6.5, 0.5])); for (let i = 0; i < 3; i++) W.add(mesh(box(1.2, 1.2, 1.2), ws, [x - 1.9 + i * 1.9, 13.6, -1.5])); }
    const gate = M(C.frame, 0.7);                                                             // the gate: two wooden leaves + iron bands
    W.add(mesh(box(3.4, 4.4, 0.3), M("#a89c86"), [-6.6, 2.2, -1.55])); W.add(mesh(box(2.8, 3.9, 0.2), gate, [-6.6, 1.95, -1.7]));
    for (const y of [1, 2.9]) W.add(mesh(box(2.82, 0.14, 0.22), M(C.iron, 0.5), [-6.6, y, -1.72], false));
    W.add(mesh(box(0.06, 3.9, 0.22), M(C.dark), [-6.6, 1.95, -1.72], false));
    // the chunk above the centre: pivots on its bottom front edge and falls out toward the machine
    this.chunk = this.grp("chunk", [0, 4.5, WZ]); const ch = new THREE.Group(); this.chunk.add(ch);
    seg(ch, -2.2, 2.2, 4.5, 9, 4.5); ch.position.z = 1.5; ch.add(mesh(box(1.3, 1.2, 3), ws2, [-1.1, 5.1, 0]));
    this.crenelFall = mesh(box(1.3, 1.2, 3), ws); R.add(this.crenelFall);          // crenel 5, knocked off by the first sling shot
    this.crack = new THREE.Group(); this.crack.position.set(0, -4.5, -0.03); this.chunk.add(this.crack); const ck = M("#5a5248");
    [[0, 6, 0.12, 1.8, 0.3], [0.55, 5.1, 0.12, 1.3, -0.6], [-0.7, 6.9, 0.12, 1.1, 0.8], [1.0, 6.6, 0.12, 1.0, 1.3], [-0.3, 5.0, 0.12, 0.9, -1.1]].forEach(([x, y, w, h, r]) => { const c = mesh(box(w, h, 0.05), ck, [x, y, 0], false); c.rotation.z = r; this.crack.add(c); });
    this.rubble = this.grp("rubble", [0, 0, WZ]);
    for (let i = 0; i < 7; i++) this.rubble.add(mesh(box(0.6 + 0.3 * (i % 3), 0.45, 0.6), i % 2 ? ws : ws2, [-2.4 + 0.8 * i, 0.22, -5.2 - 0.4 * (i % 3)]));
    // impact puffs and the dotted release arc
    for (let i = 0; i < 6; i++) { const m = new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 1, transparent: true }); const p = mesh(new THREE.SphereGeometry(1, 12, 8), m, [0, 0, 0], false); p.visible = false; R.add(p); this.impacts.push(p); }
    for (let i = 0; i < 28; i++) { const d = mesh(new THREE.SphereGeometry(0.16, 10, 6), M("#ffffff", 0.6, 0.35), [0, 0, 0], false); d.visible = false; R.add(d); this.dots.push(d); }

    // the thrower (hand + swung sling) uses a small rock
    this.rock = mesh(new THREE.DodecahedronGeometry(0.22, 0), M(C.stone, 0.7)); R.add(this.rock);
    this.stone = mesh(new THREE.DodecahedronGeometry(0.42, 0), M(C.stone, 0.7)); R.add(this.stone);
    // a cartoon cow (white with black patches, pink snout, horns), facing +z
    this.cow = new THREE.Group(); R.add(this.cow); const cw = M("#ffffff", 0.7), cb = M("#222222", 0.7), pk = M("#f4a0b0", 0.7);
    this.cow.add(mesh(box(0.8, 0.7, 1.4), cw, [0, 0.85, 0])); this.cow.add(mesh(box(0.82, 0.4, 0.5), cb, [0, 0.95, -0.2], false)); this.cow.add(mesh(box(0.5, 0.3, 0.3), cb, [0.16, 1.05, 0.45], false));
    this.cow.add(mesh(box(0.5, 0.5, 0.55), cw, [0, 1.25, 0.9])); this.cow.add(mesh(box(0.42, 0.24, 0.16), pk, [0, 1.12, 1.22]));
    for (const x of [-0.2, 0.2]) { this.cow.add(mesh(box(0.08, 0.2, 0.08), M(C.ivory), [x, 1.6, 0.85])); this.cow.add(mesh(box(0.06, 0.06, 0.02), cb, [x * 0.8, 1.35, 1.18], false)); }
    for (const x of [-0.28, 0.28]) for (const z of [-0.5, 0.5]) this.cow.add(mesh(box(0.16, 0.55, 0.16), cw, [x, 0.27, z]));
    this.cow.add(mesh(box(0.06, 0.5, 0.06), cw, [0, 0.8, -0.74])); this.cow.add(mesh(box(0.42, 0.12, 0.3), pk, [0, 0.46, -0.2], false));

    // the frame: two A-frames, base beams, axle
    this.frame = this.grp("frame");
    this.crackB = new THREE.Group(); const zk = M("#2a1a0e");
    [[0, 0, 0.5, 0.7], [0.12, 0.28, 0.4, -0.6], [-0.1, -0.3, 0.35, -0.5]].forEach(([y, z, l, r]) => { const c = mesh(box(0.06, l, 0.07), zk, [0, y, z], false); c.rotation.x = r; this.crackB.add(c); });
    this.crackB.position.set(-1.45, 3, -1.6); this.crackB.rotation.x = 0.49; this.frame.add(this.crackB);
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
    const sling5 = rel(4) + 22, crackT = rel(6) + 20, holeT = rel(8) + 18;
    const hits: [number, V3][] = [];
    this.crenelFall.visible = true;
    if (f < sling5) this.crenelFall.position.set(-9.9 + 5 * 2.2, 9.6, WZ + 1.5);
    else { const u = cl((f - sling5) / 18); this.crenelFall.position.set(1.1 + 0.6 * u, lerp(9.6, 0.6, u * u), WZ + 1.5 + 2.2 * u); this.crenelFall.rotation.set(1.4 * u, 0, 0.8 * u); }
    this.crack.visible = f >= crackT; this.crack.scale.setScalar(Math.max(1e-3, pop(f, crackT, 8)));
    const fall = cl((f - holeT) / 20); this.show("chunk", true); this.chunk.rotation.x = -1.57 * fall * fall; this.chunk.position.y = 4.5 * (1 - fall * fall);
    this.show("rubble", f >= holeT + 20); if (f >= holeT + 20) hits.push([holeT + 20, [0, 1, WZ - 3]]);
    if (f >= sling5) hits.push([sling5 - 2, [1.1, 9.6, WZ]]);

    // ---- the thrower: a rock by hand, then a rope swung round ----
    let rockP: V3 | null = null;
    if (f >= T.hand - 10 && f < T.pole) {
      const k = pop(f, T.hand - 10, 8) * out(f, T.pole - 12, 8), tA = Math.max(T.hand + 14, T.bounce - 18), tB = T.farther - 4;
      const swinging = f >= T.swing + 8 && f < tB, throwing = (f >= tA - 8 && f < tA + 2) || (f >= tB - 4 && f < tB + 2);
      this.act("thrower", MAN(1), THROWER, 0, throwing ? "point" : "stand", f, swinging ? { armR: -2.9 } : {}).scale.setScalar(k);
      const hand: V3 = [0.25, 2.3, THROWER[2] + 0.1];
      hits.push([tA + 16, [0, 3.2, WZ - 0.3]], [tB + 20, [0, 6.2, WZ - 0.3]]);
      if (f < tA) rockP = [0.3, 1.2, THROWER[2] + 0.3];
      else if (f < tA + 16) rockP = parab([0.3, 1.9, THROWER[2] + 0.5], [0, 3.2, WZ - 0.3], 1.8, (f - tA) / 16);
      else if (f < tA + 30) rockP = parab([0, 3.2, WZ - 0.3], [0.4, 0.22, WZ - 2.6], 0.6, (f - tA - 16) / 14);
      else if (f < T.swing + 8) { const u = E(f, tA + 30, tA + 56); rockP = [0.4, 0.22, lerp(WZ - 2.6, WZ - 6.5, u)]; }   // rolls back toward him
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
      if (pulling) for (const sd of [-1, 1]) this.rope([sd * 0.15, se[1] - 0.1, se[2]], [sd * 0.72, 1.3, ROW(n - 1)[2] + 0.5]);
      if (f >= T.ten + 4 && f < T.flies) this.labels.push({ t: "10 MEN", col: C.blue, p: [0.9, 2.2, 6], a: win(f, T.ten + 4, T.flies), off: [170, -200] });
      if (f >= T.forty + 4 && f < T.hundred) this.labels.push({ t: "40 MEN", col: C.blue, p: [0.9, 2.2, 12], a: win(f, T.forty + 4, T.hundred), off: [170, -220] });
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
    this.crackB.visible = f >= T.shakes + 24 && f < T.hinge + 6; this.crackB.scale.setScalar(Math.max(1e-3, pop(f, T.shakes + 24, 8)));
    // ---- the failed attempts: a red X on each (the mix adds a fail sting at TB_FAILS) ----
    const X = (t: number, p: V3, off: [number, number], len = 40) => { if (f >= t && f < t + len) this.labels.push({ t: "@x", col: C.red, p, a: pop(f, t, 8) * out(f, t + len - 8, 8), off }); };
    X(T.bounce + 2, [0.4, 0.3, WZ - 4], [150, -170]);
    X(T.light + 4, [0, 6.2, WZ - 0.3], [-150, 140]);
    X(T.notfar + 2, [0.6, 0.42, 9.6], [150, -180]);
    X(T.tired + 6, [0.9, 1.0, 9], [170, 120], 60);
    X(T.slides + 22, [0, 0.42, -9.5], [150, -180]);
    X(T.shakes + 26, [-1.4, 3, -1.6], [-170, -150], 50);
    X(T.reload + 6, longEnd(a), [-160, 160], 50);

    // ---- the projectile on the arm: cup (pole..slides), sling pouch (pouch..) ----
    const slingOn = hasSling(f);
    this.pouch.visible = slingOn; const pp = pouchAt(f, a);
    if (slingOn) { const s = pop(f, T.pouch + 8, 10); this.pouch.scale.setScalar(Math.max(1e-3, s)); this.pouch.position.set(...pp); this.rope([0, le[1], le[2]], pp, 0.55); }
    if (f >= T.sling && f < T.whip) this.labels.push({ t: "SLING", col: C.leather, p: pp, a: win(f, T.sling, T.whip), off: [140, -200] });
    // where is the stone? (one stone, reloaded before each shot)
    let sp: V3 | null = null, big = 1, isCow = false, arc: { from: V3; to: V3; h: number; r0: number; d: number } | null = null;
    if (f >= T.pole + 22) {
      sp = slingOn ? [pp[0], pp[1] + 0.25, pp[2]] : cupAt(a);
      const shots: { i: number; to: V3; h: number; d: number; bounce?: V3; slide?: boolean }[] = [
        { i: 0, to: [0.6, 0.42, 9.6], h: 2.4, d: 20 }, { i: 1, to: [0, 4.2, WZ - 0.4], h: 9, d: 26, bounce: [0.4, 0.42, WZ - 3] },
        { i: 2, to: [0, 0.42, 22], h: 7, d: 24 }, { i: 3, to: [0, 0.42, -9.5], h: 0.6, d: 14, slide: true },
        { i: 4, to: [1.1, 9.8, WZ + 0.4], h: 14, d: 22 }, { i: 5, to: [0, 6, WZ - 0.4], h: 9, d: 22, bounce: [-0.4, 0.42, WZ - 3] },
        { i: 6, to: [0, 5.2, WZ - 0.4], h: 9, d: 20 }, { i: 7, to: [0.5, 4.6, WZ - 0.4], h: 9, d: 18 }, { i: 8, to: [0, 5.6, WZ - 0.4], h: 9, d: 18 },
        { i: 9, to: [0, 0.4, WZ + 70], h: 26, d: 46 },
        { i: 10, to: [0, 0.4, WZ + 50], h: 12, d: Math.max(30, (T.end - rel(10)) / 0.45) },
      ];
      for (const sh of shots) {
        const t0 = F(sh.i); if (f < t0) break;
        const reload = Math.min(F(sh.i + 1) - 16, sh.i === 3 ? T.pouch + 10 : sh.i === 9 ? T.animals - 4 : 1e9);
        if (f >= reload) continue;                                             // reloaded for the next shot
        const r0 = sh.slide ? t0 + 3 : rel(sh.i); if (f < r0) continue;       // still on the arm
        const from = sh.slide ? cupAt(lerp(A0, A1, 0.3)) : slingOn ? pouchAt(r0, armA(r0)) : cupAt(armA(r0));
        if (sh.i === 4 || sh.i >= 9) arc = { from, to: sh.to, h: sh.h, r0, d: sh.d };
        if (sh.to[2] < WZ && sh.to[1] > 1 && sh.i !== 4) hits.push([r0 + sh.d, sh.to]);
        if (f < r0 + sh.d) sp = parab(from, sh.to, sh.h, (f - r0) / sh.d);
        else if (sh.bounce && f < r0 + sh.d + 14) sp = parab(sh.to, sh.bounce, 0.8, (f - r0 - sh.d) / 14);
        else if (f < r0 + sh.d + 40) sp = sh.bounce ?? (sh.to[1] < 1 ? sh.to : null);
        else sp = null;
      }
      if (f >= T.kilo - 8) big = 1.35;
      if (f >= T.animals - 4) isCow = true;
    }
    const showStone = !!sp && f >= T.pole + 22;
    this.stone.visible = showStone && !isCow; this.cow.visible = showStone && isCow;
    if (sp) {
      this.stone.position.set(...sp); this.stone.scale.setScalar(big * Math.max(1e-3, pop(f, T.pole + 22, 10))); this.stone.rotation.set(f * 0.2, f * 0.13, 0);
      const flying = !!arc && f >= arc.r0; this.cow.position.set(sp[0], sp[1] - (flying ? 0.9 : 0.25), sp[2]); this.cow.scale.setScalar((flying ? 2 : 0.75) * pop(f, T.animals - 4, 10) + 1e-3);
      this.cow.rotation.set(flying ? -0.5 - 0.02 * (f - arc!.r0) : 0, flying ? 0.3 : 0, flying ? 0.25 : 0);
    }
    // the dotted release arc (first sling shot, 300 m, the cow)
    let nd = 0;
    if (arc && f >= arc.r0 && f < arc.r0 + arc.d + 40) {
      const u1 = cl((f - arc.r0) / arc.d), fa = out(f, arc.r0 + arc.d + 26, 14);
      for (let k = 1; k < this.dots.length; k++) { const u = k / (this.dots.length - 1); if (u > u1 - 0.02) break; const d = this.dots[nd++]; d.visible = fa > 0.02; d.position.set(...parab(arc.from, arc.to, arc.h, u)); d.scale.setScalar(Math.max(1e-3, fa) * (1 + u * 1.8)); }
    }
    for (let k = nd; k < this.dots.length; k++) this.dots[k].visible = false;
    // impact puffs: the most recent hit within 16 frames
    const hit = hits.filter(([t]) => f >= t && f < t + 16).sort((x, y) => y[0] - x[0])[0];
    this.impacts.forEach((pf, k) => {
      pf.visible = !!hit; if (!hit) return; const u = (f - hit[0]) / 16, ang = k * 1.05;
      pf.position.set(hit[1][0] + Math.cos(ang) * 0.9 * u, hit[1][1] + Math.sin(ang) * 0.7 * u + 0.3 * u, hit[1][2] - 0.4 - 0.5 * u);
      pf.scale.setScalar(0.35 + 0.6 * u); (pf.material as THREE.MeshStandardMaterial).opacity = 0.9 * (1 - u);
    });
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
      for (let i = 0; i < 2; i++) if (f >= T.two - 8 && f < T.kilo) this.act(`c${i}`, MAN(i + 2), [i ? 1.95 : -1.95, 0, WINCH_Z], Math.PI / 2 * (i ? -1 : 1), reloading ? "stir" : "stand", f * 0.35).scale.setScalar(pop(f, T.two - 8 + i * 4, 8));
      if (f >= T.winch + 10 && f < T.again) this.labels.push({ t: "WINCH", col: C.dark, p: [-1.0, 1.6, WINCH_Z], a: win(f, T.winch + 10, T.again), off: [-120, -220] });
    }
    if (f >= T.name && f < T.animals) this.labels.push({ t: "TREBUCHET", col: C.wood, p: [0, P[1] + 0.4, 0], a: win(f, T.name, T.animals), off: [90, -330] });
    return this.end(keyCam(KEYS(), f));
  }
}
