// History Reloaded "Treadwheel crane" v3 (14.12.2026): the slow build-up (Petar: "the cat-shelter gradation"). One spot beside
// the temple, the same bright clean world as cranereel.ts. The problem first (a 3-ton marble block, a glowing slot on the temple
// top), then one small step per sentence, each adding ONE visible part that stays: 50 men push -> logs -> a rope from the wall ->
// shear legs -> a top pulley -> a pulley on the stone (1/2) -> 3rd, 4th, 5th pulley (1/5) -> the rope pile -> a log windlass
// with handles -> LEGS > ARMS -> the handles grow into the big wheel -> walk, wind, rise -> no brake -> the stone set -> the name,
// then the cathedral roof. Layout as cranereel: cut plane x = 0, camera on -x, +z = screen right; rope plane x = RX.
import * as THREE from "three";
import words from "../../../data/hr_treadwheel_crane_words.json";
import { HRStage, E, cl, lerp, mesh, rodTo, clock, hash, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const CRW = words.words as Word[];
export const CR_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(CRW);
const NS = Math.max(...CRW.map((w) => w.sent)) + 1;
const s_ = (i: number) => (i < NS ? S(i) : CR_FRAMES);
// sentence starts (see script.json narration): 0 problem, 1 push, 2 barely, 3 logs, 4 rolls, 5 flat ground, 6 rope from the wall,
// 7 too heavy, 8 burns, 9 two beams, 10 pull down, 11 still heavy, 12 wheel at the top, 13 smoother, 14 just as heavy, 15 second
// wheel, 16 half, 17 third, 18 fourth, 19 fifth, 20 pulley block, 21 five times lighter, 22 five times longer, 23 log with handles,
// 24 arms weak, 25 legs strong, 26 giant wheel, 27 hamsters, 28 walk, 29 winds, 30 rises, 31 stop/backwards, 32 nobody stops,
// 33 four men, 34 treadwheel crane, 35 cathedral
export const T = {
  q: s_(1), open: 0, push: s_(1), barely: s_(2), logs: s_(3), rolls: s_(4), flat: s_(5), wall: s_(6), heavy1: s_(7), burn: s_(8), legs: s_(9),
  pullDown: s_(10), heavy2: s_(11), pulley: s_(12), smooth: s_(13), same: s_(14), second: s_(15), half: s_(16), third: s_(17), fourth: s_(18),
  fifth: s_(19), block: s_(20), lighter: s_(21), longer: s_(22), windlass: s_(23), weak: s_(24), strong: s_(25), wheel: s_(26), hamster: s_(27),
  walk: s_(28), winds: s_(29), rises: s_(30), stop: s_(31), back: NS > 31 ? SW(31, "backwards") : CR_FRAMES, nobody: s_(32), four: s_(33), crane: s_(34),
  cath: s_(35), end: CR_FRAMES,
};
export const CR_CUTS = () => [T.cath];
// every failed attempt is shown failing (Petar 15.12): the push stalls and slides back, the logs hit the step, the rope will not
// lift, the pulley changes nothing, the weak arms let the crank slip back, the wheel runs backwards -> a red X + a fail sting each
export const CR_FAILS = () => [T.barely + 16, T.flat + 14, T.heavy1 + 16, T.heavy2 + 12, T.same + 10, T.weak + 12, T.back + 4];
export const REEL_KEYS = ["three-ton", "fifty", "barely", "logs", "rolls", "flat", "rope", "heavy", "hands", "beams", "pull", "wheel", "smoother", "second", "half",
  "third", "fourth", "fifth", "pulley", "lighter", "longer", "log", "weak", "legs", "strong", "giant", "hamsters", "walk", "winds", "rises", "backwards", "nobody",
  "four", "treadwheel", "cathedral"];
export const crTags = () => [
  { a: T.strong + 4, b: T.wheel + 6, text: "LEGS > ARMS", col: "#ffd21e" },
  { a: T.four + 6, b: T.crane - 2, text: "4 MEN = 50 MEN", col: "#ffd21e" },
];

// ---------------- palette ----------------
const C = {
  grass: "#8fcf62", plaza: "#f0dfb2", river: "#4fb0ea", trunk: "#8a5a32", leaf: ["#4fb54f", "#67c45a", "#3fa84a"],
  marble: "#fbf6ea", temple: "#f3e7cc", podium: "#e2d1ae", stone: "#a9b1bd", rope: "#ffc41a", wheel: "#d88a3a", frame: "#a8642c", axle: "#6e4422",
  stay: "#7a5a3a", ramp: "#b07a44", wall: "#f8eedb", roof: "#d8603a", cath: "#efe2c8", slate: "#5f7290", glass: "#bfe0ff", win: "#38598e", red: "#e8362a",
};
const M = (c: string, r = 0.8, e = 0) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r }); if (e) { m.emissive.set(c); m.emissiveIntensity = e; } return m; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0: number, r1: number, h: number, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
const xcyl = (r: number, len: number, n = 28) => cyl(r, r, len, n).rotateZ(Math.PI / 2);   // a cylinder along x

// ---------------- layout ----------------
const RX = -0.9;                          // rope plane (stone, pulleys, drum, the slot)
const AZ = -1, WR = 2.6, WX = -2.5, WW = 0.7;   // axle z, wheel radius, wheel centre x, half width
const TOPY = 11.5, LEGB: [V3, V3] = [[RX - 3.5, 0, 2], [RX + 3.5, 0, 2]], TOPW = 1.2;
const ZAP0 = 2.95, ZAP1 = 5.15, PR = 0.35;   // crossbar z before / after the A-frame tips forward; the stone hangs at z = zap + PR
const SH = 0.4, SLOT_Y = 7.6, LOGR = 0.22, Y0 = SH + 2 * LOGR;   // stone half height, slot centre, log radius, stone on logs
const Z0 = -8, ZB = 3.3;                  // stone start / where the logs stop it (the temple base)

// ---------------- the story in numbers ----------------
const stoneZ = (f: number) => {
  const nudge = Z0 + 0.45 * E(f, T.push + 15, T.barely + 4) - 0.32 * E(f, T.barely + 6, T.barely + 18);
  // the logs: rolls to the temple step, bumps into it, rebounds (logs only work on flat ground)
  return lerp(nudge, ZB, E(f, T.rolls, T.flat + 4)) + 0.32 * Math.sin(Math.PI * E(f, T.flat + 2, T.flat + 12)) - 0.22 * E(f, T.flat + 10, T.flat + 18);
};
const zap = (f: number) => lerp(ZAP0, ZAP1, E(f, T.four + 4, T.four + 34));
const lift1 = (f: number) => 0.66 * E(f, T.lighter + 5, T.longer - 5);              // the pulley block: a little
const crankP = (f: number) => 0.5 * E(f, T.windlass + 40, T.weak) - 0.3 * E(f, T.weak + 4, T.weak + 16) + 0.8 * E(f, T.strong + 4, T.wheel - 4);   // weak arms slip back
const stoneY = (f: number) => {
  let y = lerp(SH, Y0, E(f, T.logs + 16, T.logs + 26)) + lift1(f) + 0.6 * crankP(f);     // 2.1 by the wheel
  for (const t of [T.heavy1 + 2, T.heavy2]) y += 0.14 * Math.sin(Math.PI * E(f, t, t + 16));   // a straining hop, falls back
  if (f >= T.walk) y = lerp(y, 8.7, E(f, T.walk, T.stop));
  if (f >= T.stop) y = lerp(8.7, 6.6, E(f, T.stop + 8, T.back + 14));
  if (f >= T.nobody) y = lerp(6.6, 8.7, E(f, T.nobody + 4, T.four));
  if (f >= T.four) y = lerp(8.7, SLOT_Y, E(f, T.four + 36, T.four + 60));
  return y;
};
const stoneAt = (f: number): V3 => [RX, stoneY(f), f < T.legs ? stoneZ(f) : zap(f) + PR];
const grow = (f: number) => E(f, T.wheel + 4, T.wheel + 34);                           // handles -> big wheel
const axleY = (f: number) => lerp(1.15, 2.9, grow(f));
const theta = (f: number) => 7 * crankP(f) + (f >= T.walk ? (stoneY(f) - stoneY(T.walk - 1)) / 0.47 : 0);
/** backOut pop 0..1 for a part that appears at t */
const pop = (f: number, t: number, len = 12) => { const x = cl((f - t) / len); if (x <= 0) return 0; const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const out = (f: number, t: number, len = 10) => 1 - E(f, t, t + len);
/** sheave k (1..5) appears at: */
const SHEAVE = () => [T.pulley + 4, T.second + 4, T.third + 2, T.fourth + 2, T.fifth + 2];
const nSheaves = (f: number) => SHEAVE().filter((t) => f >= t).length;

// ---------------- cast ----------------
const TUN = ["#e0483a", "#3a7ae0", "#2fa85a", "#f08a24", "#8a5ad0", "#18a8b8"];
const MAN = (i: number): PersonOpts => ({ tunic: TUN[i % TUN.length], legs: "#5a4030", skin: skinTone(1 + (i % 4)), hair: ["#1a1410", "#3a2414", "#5a3a20"][i % 3], hat: "none", belt: "#3a2a1a" });
const WALL_D: [number, number] = [0.635, 0.774];
const wallPos = (i: number): V3 => [2.0 + WALL_D[0] * 0.55 * i, 6.0, 6.85 + WALL_D[1] * 0.55 * i];
const groundPos = (i: number): V3 => [RX + (i % 2 ? 0.3 : -0.3), 0, -2.0 - 0.8 * i];
const crankPos = (i: number): V3 => [-3.0 + 0.5 * i, 0, AZ - 1.4];
const asidePos = (i: number): V3 => [-3.0 + 0.5 * i, 0, AZ - 3.2];
const wheelPos = (i: number): V3 => { const dz = i < 2 ? -0.25 : -1.0; return [WX + (i % 2 ? 0.36 : -0.36), 2.9 - Math.sqrt((WR - 0.08) ** 2 - dz * dz) + 0.035, AZ + dz]; };
const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------- camera ----------------
type O = { c: V3; d: number; el: number; az: number; fov?: number };
const camOf = (o: O): Cam => { const el = (o.el * Math.PI) / 180, az = (o.az * Math.PI) / 180;
  return { pos: [o.c[0] - o.d * Math.cos(el) * Math.cos(az), o.c[1] + o.d * Math.sin(el), o.c[2] + o.d * Math.cos(el) * Math.sin(az)], look: o.c, fov: o.fov ?? 36 }; };
const mixO = (a: O, b: O, k: number): O => ({ c: L3(a.c, b.c, k), d: lerp(a.d, b.d, k), el: lerp(a.el, b.el, k), az: lerp(a.az, b.az, k), fov: lerp(a.fov ?? 36, b.fov ?? 36, k) });
const KEYS = (): [number, O][] => ([
  [0, { c: [RX, 1.3, -3.6], d: 28, el: 13, az: -80 }],
  [T.push - 6, { c: [RX, 1.1, -4.5], d: 25, el: 14, az: -76 }],
  [T.push + 24, { c: [RX, 1.2, -10.5], d: 21, el: 16, az: -48 }],
  [T.logs + 12, { c: [RX, 0.8, -7.6], d: 12, el: 14, az: -34 }],
  [T.rolls + 12, { c: [RX, 1.2, -5], d: 17, el: 14, az: -34 }],
  [T.flat + 24, { c: [RX, 1.4, 2.6], d: 17, el: 12, az: -30 }],
  [T.wall + 24, { c: [0.8, 4.6, 5.6], d: 27, el: 28, az: 22 }],
  [T.legs - 2, { c: [0.8, 4.8, 5.8], d: 25, el: 28, az: 26 }],
  [T.legs + 14, { c: [RX, 5.8, 1.6], d: 31, el: 9, az: -22 }],
  [T.pullDown + 20, { c: [RX, 5.4, 0.2], d: 30, el: 9, az: -26 }],
  [T.pulley + 8, { c: [RX, 9.6, 3.0], d: 18, el: 6, az: -30 }],
  [T.same + 10, { c: [RX, 9.4, 3.0], d: 19, el: 6, az: -24 }],
  [T.second + 12, { c: [RX, 5.6, 2.6], d: 25, el: 7, az: -24 }],
  [T.third + 4, { c: [RX, 6.4, 3.0], d: 24, el: 7, az: -27 }],
  [T.lighter + 4, { c: [RX, 5.6, 1.4], d: 28, el: 8, az: -20 }],
  [T.longer + 8, { c: [RX, 2.2, -3.0], d: 16, el: 14, az: -38 }],
  [T.windlass + 18, { c: [-1.8, 1.6, -1.4], d: 14, el: 14, az: -30 }],
  [T.strong + 10, { c: [-2.0, 1.7, -1.4], d: 13, el: 12, az: -22 }],
  [T.wheel + 34, { c: [-1.7, 4.0, -0.4], d: 23, el: 9, az: -20 }],
  [T.walk + 4, { c: [-1.4, 5.0, 0.4], d: 28, el: 8, az: -14 }],
  [T.rises + 10, { c: [-1.0, 6.0, 1.2], d: 33, el: 10, az: 6 }],
  [T.stop + 12, { c: [-1.6, 5.2, 1.0], d: 28, el: 7, az: -8 }],
  [T.four + 4, { c: [-0.6, 6.0, 2.5], d: 32, el: 10, az: 8 }],
  [T.crane + 4, { c: [0.2, 6.0, 3.0], d: 42, el: 14, az: 20 }],
  [T.cath - 1, { c: [0.4, 6.2, 3.4], d: 46, el: 15, az: 24 }],
] as [number, O][]).sort((a, b) => a[0] - b[0]);
const CATH = (f: number): O => mixO({ c: [0, 14, 392], d: 80, el: 10, az: -36 }, { c: [0, 16.2, 400], d: 21, el: 14, az: -16 }, lerp(cl((f - T.cath) / (T.end - T.cath)), E(f, T.cath, T.end), 0.5));
const camAt = (f: number): O => {
  if (f >= T.cath) return CATH(f);
  const K = KEYS(); let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const [a, oa] = K[i], [b, ob] = K[i + 1], x = cl((f - a) / Math.max(1, b - a));
  return mixO(oa, ob, x * x * (3 - 2 * x));
};

export class CraneBuildStage extends HRStage {
  P: Record<string, THREE.Object3D> = {};
  ropes: THREE.Mesh[] = []; nRope = 0; legs: THREE.Mesh[] = []; stays: THREE.Mesh[] = []; uprights: THREE.Mesh[] = [];
  stone!: THREE.Group; ghost!: THREE.Mesh; ghostM!: THREE.MeshStandardMaterial; logs: THREE.Mesh[] = [];
  wheel!: THREE.Group; rims!: THREE.Group; drum!: THREE.Group; coil!: THREE.Mesh; axle!: THREE.Mesh; arrow!: THREE.Group;
  topB!: THREE.Group; botB!: THREE.Group; sheaves: THREE.Object3D[] = []; hanger!: THREE.Mesh; botLink!: THREE.Mesh; pile: THREE.Mesh[] = [];
  constructor() {
    super({ skyTop: "#3f8fe2", skyHor: "#c4e3ff", sun: [-30, 60, -20], shadow: 70, sunI: 2.4 });
    this.hemi.color.set("#f2f7ff"); this.hemi.groundColor.set("#b8a888"); this.hemi.intensity = 1.25;
    this.groundPlane(C.grass, 200);
    const R = this.root, add = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = R) => { parent.add(o); return o; };
    const grp = (k: string, p: V3 = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; R.add(g); return g; };
    const wood = M(C.frame), dark = M(C.axle), wm = M(C.wheel, 0.7), ropeM = M(C.rope, 0.6, 0.12);
    // world: plazas, river, trees, clouds
    const disc = (r: number, c: string, p: V3) => { const d = mesh(new THREE.CircleGeometry(r, 64), M(c, 1), p); d.rotation.x = -Math.PI / 2; d.castShadow = false; return add(d); };
    disc(42, C.plaza, [2, 0.01, 0]); disc(36, C.plaza, [0, 0.01, 400]);
    const riv = add(mesh(new THREE.PlaneGeometry(22, 1400), M(C.river, 0.25), [100, 0.02, 100], false)); riv.rotation.x = -Math.PI / 2;
    const tree = (x: number, z: number, s: number, i: number) => {
      const g = add(new THREE.Group()); g.position.set(x, 0, z); g.scale.setScalar(s);
      g.add(mesh(cyl(0.3, 0.38, 3.2, 10), M(C.trunk), [0, 1.6, 0])); g.add(mesh(new THREE.SphereGeometry(2.3, 20, 14), M(C.leaf[i % 3], 0.9), [0, 4.6, 0]));
    };
    for (let i = 0; i < 46; i++) {
      const a = hash(i * 3.1) * Math.PI * 2, r = 50 + hash(i * 7.7) * 28, x = 2 + r * Math.cos(a), z = r * Math.sin(a);
      if (x > 8 && x < 52 && z < -10 && z > -150) continue;          // the city
      if (Math.abs(x - 1.8) < 22 && z < 5) continue;                   // the ramp and its side slopes
      if (x < -30 && z > -10 && z < 70) continue;                     // camera side
      tree(x, z, 0.9 + 0.4 * hash(i * 1.3), i);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2, r = 34 + 6 * hash(i);
      if (Math.cos(a) < -0.2) continue;                               // keep the camera side open
      tree(r * Math.cos(a), 400 + r * Math.sin(a), 1 + 0.3 * hash(i * 2.2), i);
    }
    const cloudM = M("#ffffff", 1, 0.45);
    for (let i = 0; i < 14; i++) {
      const a = -1.4 + (i / 13) * 2.8 + 0.1 * hash(i), r = 260 + 120 * hash(i * 5.3), g = add(new THREE.Group());
      g.position.set(r * Math.cos(a), 45 + 40 * hash(i * 2.9), 150 + r * Math.sin(a)); g.scale.setScalar(6 + 4 * hash(i * 4.1));
      for (let j = 0; j < 5; j++) { const s = mesh(new THREE.SphereGeometry(1, 16, 12), cloudM, [(j - 2) * 1.3, j % 2 ? 0.5 : 0, 0.4 * hash(i + j)], false); s.scale.setScalar(j === 2 ? 1.6 : 1.1); g.add(s); }
    }

    // the temple under construction
    const tm = grp("temple");
    tm.add(mesh(box(7.4, 0.5, 10.4), M(C.podium), [1.8, 0.25, 9.8])); tm.add(mesh(box(6.8, 0.5, 9.8), M(C.podium), [1.8, 0.75, 9.8]));
    tm.add(mesh(box(2.2, 5, 7.4), M(C.temple), [2.3, 3.5, 10.3]));
    for (const x of [RX, 4.2]) for (let i = 0; i < 5; i++) {
      const z = 5.5 + 2 * i;
      tm.add(mesh(cyl(0.42, 0.46, 5.8, 24), M(C.marble, 0.6), [x, 4.1, z])); tm.add(mesh(box(1.0, 0.2, 1.0), M(C.marble, 0.6), [x, 7.1, z])); tm.add(mesh(box(1.0, 0.2, 1.0), M(C.marble, 0.6), [x, 1.1, z]));
      if (x !== RX || i > 0) tm.add(mesh(box(1.2, 0.8, 1.96), M(C.temple), [x, SLOT_Y, z]));
    }
    for (const z of [9.5, 13.5]) tm.add(mesh(box(4.0, 0.6, 0.9), M(C.temple), [1.65, 7.5, z]));
    this.ghostM = new THREE.MeshStandardMaterial({ color: C.rope, emissive: C.rope, emissiveIntensity: 0.8, transparent: true, opacity: 0.5, depthWrite: false });
    this.ghost = add(mesh(box(1.22, 0.82, 1.98), this.ghostM, [RX, SLOT_Y, 5.5], false));

    // the stone (hero)
    this.stone = grp("stone");
    this.stone.add(mesh(box(1.2, 2 * SH, 1.96), M(C.stone, 0.7)));
    this.stone.add(mesh(box(0.22, 0.24, 0.22), M("#4a4a52", 0.5), [0, SH + 0.12, 0]));
    this.stone.add(mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16).rotateY(Math.PI / 2), M("#4a4a52", 0.5), [0, SH + 0.36, 0]));
    // logs (rollers)
    for (let i = 0; i < 3; i++) this.logs.push(add(mesh(xcyl(LOGR, 1.8, 18), M(i % 2 ? "#b8783e" : "#a86a34", 0.8))));
    // rope pool
    for (let i = 0; i < 16; i++) { const r = add(mesh(cyl(0.065, 0.065, 1, 10), ropeM)); r.visible = false; this.ropes.push(r); }
    // the rope pile (step 9)
    for (let i = 0; i < 7; i++) { const t = add(mesh(new THREE.TorusGeometry(0.48 - 0.03 * i, 0.075, 8, 28).rotateX(Math.PI / 2), ropeM, [RX + 1.4, 0.075 + 0.13 * i, -3.3])); this.pile.push(t); }
    // shear legs, crossbar, stays
    for (let i = 0; i < 2; i++) this.legs.push(add(mesh(cyl(0.2, 0.2, 1, 14), wood)));
    const top = grp("top"); top.add(mesh(box(2 * TOPW + 0.6, 0.32, 0.4), wood, [0, 0.36, 0]));
    for (let i = 0; i < 2; i++) this.stays.push(add(mesh(cyl(0.035, 0.035, 1, 8), M(C.stay, 0.9))));
    // pulley blocks: sheaves 1, 3, 5 on the top block, 2, 4 on the stone's block (discs face the camera)
    const sheave = () => { const g = new THREE.Group(); g.add(mesh(xcyl(0.28, 0.1, 28), M(C.wheel, 0.6))); g.add(mesh(xcyl(0.09, 0.14, 12), dark)); return g; };
    this.topB = grp("topB"); this.botB = grp("botB");
    this.topB.add(mesh(box(1.05, 0.14, 0.34), wood, [0, 0.4, 0])); for (const s of [-1, 1]) this.topB.add(mesh(box(0.06, 0.5, 0.12), dark, [s * 0.5, 0.15, 0]));
    this.botB.add(mesh(box(0.75, 0.14, 0.34), wood, [0, -0.4, 0])); for (const s of [-1, 1]) this.botB.add(mesh(box(0.06, 0.5, 0.12), dark, [s * 0.36, -0.15, 0]));
    const SX = [0, -0.15, -0.32, 0.15, 0.32];
    for (let k = 0; k < 5; k++) { const s = sheave(); s.position.set(SX[k], 0, 0); (k % 2 ? this.botB : this.topB).add(s); this.sheaves.push(s); }
    this.hanger = add(mesh(cyl(0.05, 0.05, 1, 8), dark)); this.botLink = add(mesh(cyl(0.05, 0.05, 1, 8), dark));
    // windlass: sills, uprights (grow with the axle), axle log, drum + coil, then the wheel (handles first, rims + slats later)
    const posts = grp("posts");
    for (const x of [WX - WW - 0.4, RX + 0.85]) { posts.add(mesh(box(0.4, 0.3, 4.2), wood, [x, 0.15, AZ])); const u = add(mesh(box(0.35, 1, 0.45), wood)); u.userData.x = x; this.uprights.push(u); }
    this.axle = add(mesh(xcyl(0.16, RX + 0.85 - (WX - WW - 0.4) + 0.3), dark));
    this.drum = grp("drum"); this.drum.add(mesh(xcyl(0.3, 0.9), dark)); for (const s of [-1, 1]) this.drum.add(mesh(xcyl(0.52, 0.06), dark, [s * 0.48, 0, 0]));
    this.coil = mesh(xcyl(1, 0.84, 28), ropeM); this.drum.add(this.coil);
    this.wheel = grp("wheel"); this.rims = new THREE.Group(); this.wheel.add(this.rims);
    this.wheel.add(mesh(xcyl(0.45, 0.3), wm, [WW, 0, 0]));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = mesh(box(0.16, WR - 0.1, 0.18), wm, [WW, ((WR - 0.1) / 2) * Math.cos(a), ((WR - 0.1) / 2) * Math.sin(a)]); sp.rotation.x = -a; (i % 2 ? this.rims : this.wheel).add(sp); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2, kn = mesh(new THREE.SphereGeometry(0.2, 12, 10), M(C.frame), [WW, WR * Math.cos(a), WR * Math.sin(a)]); kn.userData.knob = true; this.wheel.add(kn); }
    for (const s of [-1, 1]) this.rims.add(mesh(new THREE.TorusGeometry(WR, 0.11, 10, 72).rotateY(Math.PI / 2), wm, [s * WW, 0, 0]));
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, sl = mesh(box(2 * WW, 0.07, 0.3), M(i % 2 ? "#c97c32" : C.wheel, 0.7), [0, -(WR - 0.04) * Math.cos(a), (WR - 0.04) * Math.sin(a)]); sl.rotation.x = a; this.rims.add(sl); }
    // the "backwards" arrow
    this.arrow = grp("arrow");
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const a = (-55 + (110 * i) / 24) * (Math.PI / 180); pts.push(new THREE.Vector3(0, (WR + 0.7) * Math.cos(a), (WR + 0.7) * Math.sin(a))); }
    const am = M(C.red, 0.5, 0.35);
    this.arrow.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.16, 10), am, [0, 0, 0], false));
    const ea = (55 * Math.PI) / 180, head = mesh(new THREE.ConeGeometry(0.42, 0.9, 16), am, [0, (WR + 0.7) * Math.cos(ea), (WR + 0.7) * Math.sin(ea)], false);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -Math.sin(ea), Math.cos(ea))); this.arrow.add(head);
    // the cathedral (z 400): nave, transparent near roof slope, trusses, the old wheel in the attic, a tower
    const ca = grp("cath", [0, 0, 400]);
    ca.add(mesh(box(12, 13, 30), M(C.cath), [0, 6.5, 0])); ca.add(mesh(box(12.4, 0.3, 30.4), M("#d8c8a8"), [0, 13.15, 0]));
    for (let i = 0; i < 5; i++) { const w = mesh(box(0.1, 5, 1.6), M(C.win, 0.4), [-6.02, 6.5, -11 + 5.5 * i], false); ca.add(w); ca.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), M(C.win, 0.4), [-6.02, 9, -11 + 5.5 * i], false)); }
    const roofShape = new THREE.Shape(); roofShape.moveTo(-6.4, 0); roofShape.lineTo(0, 7); roofShape.lineTo(6.4, 0); roofShape.lineTo(-6.4, 0);
    const slope = (s: number, m: THREE.Material) => { const L = Math.hypot(6.4, 7), p = mesh(box(L, 0.25, 30.6), m, [s * 3.2, 13.3 + 3.5, 0]); p.rotation.z = s * -Math.atan2(7, 6.4); return p; };
    ca.add(slope(1, M(C.slate, 0.7)));
    // near slope cut away cleanly: only a light cut rim along the eaves
    ca.add(mesh(box(0.5, 0.3, 30.6), M("#d8c8a8"), [-6.2, 13.45, 0]));
    for (const z of [-15.1, 15.1]) { const g = mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 0.2, bevelEnabled: false }), M(C.cath), [0, 13.3, z - 0.1]); ca.add(g); }
    const edgeM = M(C.slate, 0.6); for (const z of [-15.2, 15.2]) { const e = mesh(cyl(0.12, 0.12, Math.hypot(6.4, 7), 8), edgeM, [-3.2, 16.8, z]); e.rotation.z = -Math.atan2(6.4, 7); ca.add(e); }
    const ridge = mesh(cyl(0.16, 0.16, 30.6, 8).rotateX(Math.PI / 2), edgeM, [0, 20.3, 0]); ca.add(ridge);
    for (const z of [-11, -6, 6, 11]) { for (const s of [-1, 1]) { const t = mesh(box(0.22, Math.hypot(6, 6.6), 0.22), M(C.frame), [s * 3, 16.6, z]); t.rotation.z = s * Math.atan2(6, 6.6); ca.add(t); } ca.add(mesh(box(12, 0.22, 0.22), M(C.frame), [0, 13.45, z])); }
    const oldW = new THREE.Group(); oldW.position.set(0, 13.3 + 2.9, 0); oldW.scale.setScalar(1.13); ca.add(oldW); this.P.oldWheel = oldW;
    for (const s of [-1, 1]) oldW.add(mesh(new THREE.TorusGeometry(2.3, 0.1, 10, 60).rotateY(Math.PI / 2), wm, [s * 0.6, 0, 0]));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const s of [-1, 1]) { const sp = mesh(box(0.12, 2.2, 0.14), wm, [s * 0.6, 1.1 * Math.cos(a), 1.1 * Math.sin(a)]); sp.rotation.x = -a; oldW.add(sp); } }
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, sl = mesh(box(1.2, 0.06, 0.28), wm, [0, -2.26 * Math.cos(a), 2.26 * Math.sin(a)]); sl.rotation.x = a; oldW.add(sl); }
    oldW.add(mesh(xcyl(0.12, 2.6), dark)); for (const s of [-1, 1]) oldW.add(mesh(box(0.25, 2.55, 0.3), wood, [s * 1.25, -1.28, 0]));
    const tw = new THREE.Group(); tw.position.set(0, 0, -19.5); ca.add(tw);
    tw.add(mesh(box(9, 28, 9), M(C.cath), [0, 14, 0])); const sp = mesh(new THREE.ConeGeometry(6.6, 12, 4), M(C.slate, 0.7), [0, 34, 0]); sp.rotation.y = Math.PI / 4; tw.add(sp);
    tw.add(mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 28).rotateZ(Math.PI / 2), M(C.win, 0.4), [-4.52, 18, 0], false));
    tw.add(mesh(box(0.1, 4.2, 2.6), M("#6a4424"), [-4.52, 2.1, 0], false));
  }

  rope(a: V3, b: V3) { const r = this.ropes[this.nRope++]; if (!r) return; r.visible = true; rodTo(r, a, b); }

  pose(f: number): Cam {
    this.reset(); this.nRope = 0; this.ropes.forEach((r) => (r.visible = false));
    const P = this.P, show = (k: string, v: boolean) => { P[k].visible = v; };
    const end = f >= T.cath;
    const sAt = stoneAt(f), za = zap(f), sz = sAt[2], sy = sAt[1], hook: V3 = [RX, sy + SH + 0.42, sz];
    show("cath", end);
    // the stone + its glowing slot
    show("stone", !end); P.stone.position.set(...sAt);
    this.ghost.visible = !end && f < T.four + 58; this.ghostM.opacity = 0.45 + 0.22 * Math.sin(f * 0.22);
    if (f >= T.open + 10 && f < T.push) this.labels.push({ t: "3 TONS", col: "#7d8794", p: [RX, sy + SH, sz], a: E(f, T.open + 10, T.open + 18) * out(f, T.push - 8, 8), off: [170, -200] });

    // logs: slide in under the stone, roll with it, stay
    const lk = E(f, T.logs + 2, T.logs + 18), zs = stoneZ(f);
    this.logs.forEach((l, i) => { l.visible = !end && lk > 0; l.position.set(lerp(RX - 3.4, RX, lk), LOGR, zs + (i - 1) * 0.7); l.rotation.x = (zs - Z0) / LOGR; });
    if (!end && f >= T.logs + 18 && f < T.flat) this.labels.push({ t: "LOGS", col: "#a86a34", p: [RX - 0.9, LOGR, zs - 0.7], a: E(f, T.logs + 18, T.logs + 26) * out(f, T.flat - 8, 8), off: [-160, -150] });

    // the crowd: 24 men push (pop out when the rope comes)
    if (f < T.wall + 24) {
      const moving = stoneZ(f + 1) - stoneZ(f) > 0.004;
      for (let i = 0; i < 24; i++) {
        const r = Math.floor(i / 4), c = i % 4, k = pop(f, T.push - 12 + i * 0.6, 8) * out(f, T.wall + i * 0.5, 10); if (k <= 0) continue;
        const slipped = r === 0 && f >= T.barely + 10 && f < T.logs + 4;
        const fig = slipped ? this.act(`c${i}`, MAN(i), [RX - 1.05 + 0.7 * c, 0, zs - 1.6], 0, "kneel", f, { face: "frown" })
          : this.act(`c${i}`, MAN(i), [RX - 1.05 + 0.7 * c, 0, zs - 1.4 - 0.85 * r], 0, moving ? "walk" : "stand", f * 0.32 + i, { armR: -1.45, armL: -1.4, pitch: 0.2 + (moving ? 0 : 0.04 * Math.sin(f * 0.2 + i)) });
        fig.scale.setScalar(k);
      }
      if (f >= T.push + 6 && f < T.logs) this.labels.push({ t: "50 MEN", col: "#3a7ae0", p: [RX, 2.0, zs - 3.6], a: E(f, T.push + 6, T.push + 14) * out(f, T.logs - 8, 8), off: [-150, -210] });
    }

    // ---- the crew of four: wall -> ground -> windlass -> wheel ----
    const th = theta(f);
    for (let i = 0; i < 5; i++) {
      const key = `w${i}`, o = MAN(i + 1);
      if (i === 4 && !(f >= T.wall && f < T.legs + 10)) continue;    // the fifth man only pulls from the wall
      if (f >= T.wall && f < T.legs + 10) {
        const k = pop(f, T.wall + 10 + i * 4, 8) * out(f, T.legs, 8); if (k <= 0) continue;
        const strain = f >= T.heavy1 ? 0.05 * Math.sin(f * 0.35 + i) : 0;
        this.act(key, o, wallPos(i), Math.atan2(-WALL_D[0], -WALL_D[1]), "stand", f, { armR: -1.25, armL: -1.2, pitch: -0.26 + strain }).scale.setScalar(k);
      } else if (f >= T.legs + 10 && f < T.windlass + 12) {
        const k = pop(f, T.legs + 20 + i * 3, 8); if (k <= 0) continue;
        const tired = E(f, T.longer + 20, T.longer + 34), strain = f >= T.heavy2 && f < T.lighter ? 0.05 * Math.sin(f * 0.35 + i) : 0;
        this.act(key, o, groundPos(i), 0, "stand", f, tired > 0.5 ? { pitch: 0.06, face: "frown" } : { armR: -2.5, armL: -2.6, pitch: -0.22 + strain }).scale.setScalar(k);
      } else if (f >= T.windlass + 12 && f < T.wheel + 2) {
        const k = E(f, T.windlass + 12, T.windlass + 32), walking = k > 0 && k < 1;
        const tiredA = f >= T.weak + 4 && f < T.strong + 4;
        if (tiredA) this.act(key, o, crankPos(i), 0, "stand", f, { pitch: 0.12, face: "frown" });
        else this.act(key, o, L3(groundPos(i), crankPos(i), k), walking ? Math.atan2(crankPos(i)[0] - groundPos(i)[0], crankPos(i)[2] - groundPos(i)[2]) : 0, walking ? "walk" : "stir", walking ? f * 0.4 : th * 1.0 + i * 0.4).scale.setScalar(1);
      } else if (f >= T.wheel + 2 && f < T.wheel + 40) {
        const k = E(f, T.wheel + 2, T.wheel + 16), walking = k > 0 && k < 1;
        this.act(key, o, L3(crankPos(i), asidePos(i), k), walking ? Math.PI : 0, walking ? "walk" : "stand", f * 0.4).scale.setScalar(out(f, T.wheel + 32, 6));
      } else if (f >= T.wheel + 40) {
        const k = pop(f, T.wheel + 40 + i * 5, 8); if (k <= 0) continue;
        const dth = theta(f + 1) - theta(f), walking = dth > 0.002, back = f >= T.stop + 6 && f < T.nobody + 2;
        const pose = back ? "shock" : walking ? "walk" : f >= T.four + 60 ? "cheer" : "stand";
        if (!end) this.act(key, o, wheelPos(i), Math.PI, pose, walking ? th * 3.4 + i * 1.6 : f * 0.2 + i, { pitch: walking ? 0.12 : 0 }).scale.setScalar(k);
      }
    }
    if (f >= T.burn && f < T.legs) for (let i = 0; i < 2; i++) { const p = wallPos(i); this.labels.push({ t: "@hand", col: C.red, p: [p[0] - 0.35, p[1] + 1.15, p[2] - 0.35], a: pop(f, T.burn + 2 + i * 6, 10) * out(f, T.legs - 6, 6), off: [i ? 120 : -120, -170] }); }

    // ---- shear legs (one unit: two legs, crossbar, stays) ----
    const legK = !end ? E(f, T.legs + 2, T.legs + 20) : 0, tops: V3[] = [[RX - TOPW, TOPY, za], [RX + TOPW, TOPY, za]];
    this.legs.forEach((l, i) => { const b = LEGB[i]; l.visible = legK > 0; if (legK > 0) rodTo(l, b, L3(b, tops[i], legK)); });
    const tp = !end ? pop(f, T.legs + 16) : 0; show("top", tp > 0); P.top.scale.setScalar(Math.max(1e-3, tp)); P.top.position.set(RX, TOPY, za);
    this.stays.forEach((s, i) => { s.visible = tp > 0.9; if (s.visible) rodTo(s, [RX + (i ? 1 : -1) * TOPW, TOPY + 0.2, za], [RX + (i ? 1 : -1) * 3.2, 0, -10]); });

    // ---- pulley blocks ----
    const n = end ? 0 : nSheaves(f), ST = SHEAVE();
    const topC: V3 = [RX, TOPY - 0.75, sz], botC: V3 = [RX, sy + SH + 0.95, sz];
    show("topB", n >= 1); P.topB.position.set(...topC); show("botB", n >= 2); P.botB.position.set(...botC);
    this.sheaves.forEach((s, k) => { const p = k < n ? pop(f, ST[k], 12) : 0; s.visible = p > 0; s.scale.setScalar(Math.max(1e-3, p)); s.rotation.x = -th * 2 * (k % 2 ? -1 : 1); });
    this.hanger.visible = n >= 1; if (n >= 1) rodTo(this.hanger, [RX, TOPY + 0.2, za], [RX, topC[1] + 0.4, sz]);
    this.botLink.visible = n >= 2; if (n >= 2) rodTo(this.botLink, [RX, botC[1] - 0.45, sz], [RX, sy + SH + 0.5, sz]);
    if (n >= 1 && f < T.second) this.labels.push({ t: "PULLEY", col: C.wheel, p: [RX, topC[1], sz], a: E(f, ST[0] + 8, ST[0] + 16) * out(f, T.second - 8, 8), off: [-170, 160] });
    if (f >= T.block + 2 && f < T.longer) this.labels.push({ t: "PULLEY BLOCK", col: C.wheel, p: [RX, topC[1], sz], a: E(f, T.block + 2, T.block + 10) * out(f, T.longer - 8, 8), off: [-120, -170] });

    // ---- the rope, step by step ----
    const handA: V3 = [RX, lerp(1.75, 1.0, E(f, T.longer + 20, T.longer + 34)), -1.6], handB: V3 = [RX, lerp(1.55, 0.3, E(f, T.longer + 20, T.longer + 34)), -4.7];
    const toDrum = f >= T.windlass + 8, drumTop: V3 = [RX, axleY(f) + 0.34, AZ];
    if (!end && f >= T.wall + 6 && f < T.legs + 4) {                                        // from the wall
      const k = E(f, T.wall + 6, T.wall + 18), a: V3 = [2.0, 7.05, 6.85];
      this.rope(hook, L3(hook, a, k)); if (k >= 1) this.rope(a, [2.0 + WALL_D[0] * 2.6, 7.05, 6.85 + WALL_D[1] * 2.6]);
    } else if (!end && f >= T.legs + 14) {
      const lead: V3 = toDrum ? drumTop : handA;
      if (n === 0) {                                                                        // over the crossbar
        const a: V3 = [RX, TOPY + 0.6, sz], b: V3 = [RX, TOPY + 0.6, za - 0.3];
        this.rope(hook, a); this.rope(a, b); this.rope(b, lead);
      } else {
        const rear: V3 = [RX, topC[1], sz - 0.3];
        if (n === 1) this.rope([RX, topC[1] - 0.28, sz], hook);
        else for (let k = 0; k < n; k++) { const x = RX + (k - (n - 1) / 2) * 0.13; this.rope([x, topC[1] - 0.2, sz], [x, botC[1] + 0.2, sz]); }
        this.rope(rear, lead);
      }
      if (!toDrum) this.rope(handA, handB);
    }
    // the fraction badge on the pulling men
    if (!end && f >= T.half && f < T.longer + 10 && n >= 2) this.labels.push({ t: `1/${n}`, col: "#2fae4a", p: [RX + 0.3, botC[1], sz], a: E(f, T.half, T.half + 8) * out(f, T.longer + 2, 8), off: [-210, -70] });
    // the rope pile grows (five times longer), then goes onto the log
    const pileN = 7 * E(f, T.longer + 4, T.longer + 40) * out(f, T.windlass + 14, 10);
    this.pile.forEach((t, i) => { t.visible = !end && i < pileN; });

    // ---- windlass -> treadwheel ----
    const wk = !end ? pop(f, T.windlass + 2) : 0, ay = axleY(f);
    show("posts", wk > 0); P.posts.scale.set(1, 1, 1);
    this.uprights.forEach((u) => { u.visible = wk > 0; u.position.set(u.userData.x, (ay + 0.3) / 2, AZ); u.scale.set(Math.max(1e-3, wk), ay + 0.3, Math.max(1e-3, wk)); });
    this.axle.visible = wk > 0; this.axle.position.set((RX + 0.85 + WX - WW - 0.4) / 2, ay, AZ); this.axle.scale.setScalar(Math.max(1e-3, wk));
    show("drum", wk > 0); P.drum.position.set(RX, ay, AZ); P.drum.scale.setScalar(Math.max(1e-3, wk)); this.coil.visible = toDrum;
    this.coil.scale.set(0.84, 0.32 + 0.12 * cl(th / 16), 0.32 + 0.12 * cl(th / 16));
    const ws = lerp(0.36, 1, grow(f));
    show("wheel", wk > 0); P.wheel.position.set(WX, ay, AZ); P.wheel.scale.setScalar(Math.max(1e-3, wk * ws)); P.wheel.rotation.x = -th;
    const rk = pop(f, T.wheel + 6, 16); this.rims.visible = rk > 0; this.rims.scale.setScalar(Math.max(1e-3, rk));
    P.wheel.children.forEach((c) => { if (c.userData.knob) c.visible = grow(f) < 0.5; });
    show("arrow", !end && f >= T.back - 6 && f < T.nobody); P.arrow.position.set(WX - WW - 0.6, ay, AZ); P.arrow.scale.setScalar(Math.max(1e-3, pop(f, T.back - 6, 10)));
    if (!end && f >= T.crane && f < T.cath) this.labels.push({ t: "TREADWHEEL CRANE", col: C.wheel, p: [WX - WW, ay + WR * 0.8, AZ - WR * 0.5], a: E(f, T.crane, T.crane + 8), off: [60, -300] });
    if (f >= T.cath + 20) this.labels.push({ t: "TREADWHEEL", col: C.wheel, p: [-0.7, 13.3 + 2.9 + 1.5, 399], a: E(f, T.cath + 20, T.cath + 28), off: [-60, -280] });

    // ---- the failed attempts: a red X each ----
    if (!end) {
      const X = (t: number, p: V3, off: [number, number], len = 40) => { if (f >= t && f < t + len) this.labels.push({ t: "@x", col: C.red, p, a: pop(f, t, 8) * out(f, t + len - 8, 8), off }); };
      const [x0, x1, x2, x3, x4, x5, x6] = CR_FAILS();
      X(x0, [RX, 2 * SH + 0.2, stoneZ(x0)], [160, -180]);                 // 50 men: barely
      X(x1, [RX, 2 * SH + 0.6, ZB + 0.9], [160, -170]);                   // logs: the step
      X(x2, [RX, sy + SH + 0.3, sz], [-170, -160]);                       // rope from the wall
      X(x3, [RX, TOPY - 0.2, za], [-170, 170]);                       // beams: still heavy
      X(x4, [RX, TOPY - 0.75, sz], [170, 190]);                          // one pulley: just as heavy
      X(x5, crankPos(1), [-150, -220]);                                   // weak arms
      X(x6, [WX - WW - 0.6, ay + WR + 0.7, AZ], [-150, -160]);           // runs backwards
    }

    // camera + a sun that follows the subject
    const o = camAt(f), fo = o.c;
    this.sun.position.set(fo[0] - 30, fo[1] + 60, fo[2] - 22); this.sun.target.position.set(...fo); this.sun.target.updateMatrixWorld();
    this.finish();
    return camOf(o);
  }
}
