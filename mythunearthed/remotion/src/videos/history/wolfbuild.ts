// History Reloaded "Wolves come tonight. You only have sticks" (19.12.2026): the approved hr_iron_sword / hr_dugout_flood template.
// One villager vs a deadline at one sheep pen by the village at dusk: a pile of sticks -> stuck in the ground -> a wolf jumps over (fail)
// -> taller poles -> wolves push them down (fail) -> trench, bottoms buried -> they stand -> wolves dig under (fail) -> rocks in the
// trench -> a wolf squeezes through a gap (fail) -> branches woven between the poles -> night: eyes, circle, jump, push, dig, nothing
// -> morning, every sheep alive. Steady shots; the camera moves only on a change; a cut only on a new event. Fails by action only.
import * as THREE from "three";
import words from "../../../data/hr_wolf_palisade_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN, pop } from "./buildkit";
import { HRStage, Figure } from "./hrkit";
import { noiseTex, woodTex } from "./hrworld";

export const WPW = words.words as Word[];
export const WP_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(WPW, WP_FRAMES);
export const T = {
  pile: s(1), stick: s(2), jump: s(3), taller: s(4), push: s(5), trench: s(6), bury: sw(6, "bury"), stand: s(7), under: s(8),
  rocks: s(9), cant: s(10), gap: s(11), weave: s(12), nogaps: s(13), sun: s(14), eyes: s(15), circle: s(16), jump2: s(17),
  push2: s(18), dig2: s(19), nothing: s(20), morning: s(21), every: sw(21, "every"), end: WP_FRAMES,
};
const LEAP = () => [T.jump + 14, T.jump + 32] as const;          // the wolf's leap over the short sticks (take-off, landing)
const FALLP = () => T.push + 10;                                 // the tall poles start to go down
export const WP_FAILS = () => [LEAP()[1], FALLP() + 10, T.under + 26, T.gap + 22];
export const WP_KEYS = ["wolves", "sheep", "tonight", "sticks", "stick", "ground", "jump", "over", "taller", "push", "down", "trench", "bury", "stand", "dig", "under",
  "rocks", "can't", "squeezes", "gap", "weave", "branches", "gaps", "sun", "eyes", "dark", "circle", "nothing", "morning", "alive", "wall"];
export const wpTags = () => [
  { a: 0, b: T.pile, text: "TONIGHT", col: "#ff5a3a", size: 128, stamp: true },
  { a: T.sun, b: T.eyes + 10, text: "NIGHT", col: "#ffd21e", size: 140, stamp: true },
  { a: T.morning, b: T.every + 30, text: "MORNING", col: "#ffd21e", size: 120, stamp: true },
];

// ---------------- layout (metres): the pen at the origin, the forest (wolves) west (-x), the village east (+x) ----------------
const RP = 2.7, NP = 36, A0 = Math.PI / 4;                       // the fence ring: radius, posts, angle of the first post (villager side)
const pa = (i: number) => A0 + (2 * Math.PI * i) / NP;           // angle of post i
const ring = (a: number, r = RP, y = 0): V3 => [r * Math.cos(a), y, r * Math.sin(a)];
const DIG = 0.45;                                                // how deep the bottoms are buried
const PUSH_A = Math.PI;                                          // the wolves push here (tree-line side)
const DIG_A = pa(Math.round((Math.PI + 0.7 - A0) / ((2 * Math.PI) / NP)) + 0.5); // they dig under here (between two posts)
const GAP_A = pa(Math.round((Math.PI - 0.75 - A0) / ((2 * Math.PI) / NP)) + 0.5); // one squeezes through here (between two posts)
const PILE: V3 = [3.6, 0, 1.2];
const V0: V3 = [2.4, 0, 0.55];                                    // the villager watching the tree line (opening)
const TREE_X = -9;
const HUTS: [number, number, number][] = [[8.5, 6.0, 0.95], [5.0, 10.0, 1.0], [11.0, 0.5, 1.0], [9.0, -6.0, 0.95], [1.5, 11.5, 0.9], [13.5, 7.5, 1.05]];
const VILL = MAN(3, { tunic: "#7a4a2a", legs: "#3a2a1e" });
const DUSK = { top: "#3a4478", hor: "#f2a068" }, NIGHT = { top: "#0c1430", hor: "#3a4c74" }, DAWN = { top: "#6a9ee0", hor: "#ffd2a0" };
const SHEEP: V3[] = [[0.2, 0, 0.3], [-0.9, 0, 0.6], [0.9, 0, -0.5], [-0.4, 0, -1.1], [1.2, 0, 0.9], [-1.4, 0, -0.3], [0.4, 0, 1.5], [-0.2, 0, -0.2]];

// fence state
const sticksK = (f: number) => (f < T.taller ? E(f, T.stick + 3, T.jump - 4) : 0);   // short sticks placed (0..1 of the ring)
const tallK = (f: number) => E(f, T.taller + 3, T.push - 3);                          // tall poles replacing them
const buryK = (f: number) => E(f, T.bury + 2, T.stand - 3);                           // poles set into the trench
const trenchK = (f: number) => E(f, T.trench + 4, T.bury - 2);
const rockK = (f: number) => E(f, T.rocks + 3, T.cant - 2);
const weaveK = (f: number) => E(f, T.weave + 3, T.nogaps + 14);

// ---------------- camera: steady shots; moves only on a change; a cut only on a new event ----------------
type Shot = { t: number; a: O; b?: O; trk?: (st: WolfStage, f: number) => V3 };
const PL = (pos: V3, look: V3, fov = 40): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
let SHOTS: Shot[] | null = null;
const near = (a: number, r: number, y: number): V3 => ring(a, r, y);
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  // 1. dusk: the villager (3/4) by his sheep, the wolves waiting at the tree line
  { t: 0, a: PL([6.2, 1.5, 1.3], [-4.0, 0.75, 0.1], 40), b: PL([6.0, 1.5, 1.25], [-4.0, 0.75, 0.1], 39) },
  // 2. all he has: a pile of sticks
  { t: T.pile, a: PL([5.4, 1.5, 3.0], [PILE[0], 0.35, PILE[2]], 42), b: PL([5.2, 1.4, 2.8], [PILE[0], 0.35, PILE[2]], 42) },
  // 3. sticks pushed into the ground around the sheep (high)
  { t: T.stick, a: PL([6.2, 5.2, 5.4], [0, 0.2, 0], 46), b: PL([6.0, 5.0, 5.2], [0, 0.2, 0], 46) },
  // 4. a wolf runs in and jumps over (side-on, low)
  { t: T.jump, a: PL([-2.6, 2.0, 5.6], [-2.0, 0.6, -0.2], 50), b: PL([-2.5, 2.1, 5.4], [-1.9, 0.5, -0.2], 50) },
  // 5. taller poles
  { t: T.taller, a: PL([5.6, 2.2, 5.2], [0.6, 1.0, 0.4], 48), b: PL([5.4, 2.2, 5.0], [0.6, 1.0, 0.4], 48) },
  // 6. the wolves push them down (from inside the pen, looking out at them)
  { t: T.push, a: PL([-2.3, 2.3, 8.4], [-2.3, 0.6, 0.0], 46), b: PL([-2.3, 2.3, 8.2], [-2.3, 0.6, 0.0], 46) },
  // 7. he digs a trench; 8. sets the poles in and buries the bottoms
  { t: T.trench, a: PL(ring(0.62, RP + 4.6, 2.3), ring(1.1, RP, 0.5), 46), b: PL(ring(0.64, RP + 4.4, 2.3), ring(1.1, RP, 0.5), 46) },
  { t: T.bury, a: PL([5.0, 2.6, -4.2], [0.3, 0.6, 0], 46), b: PL([4.8, 2.6, -4.0], [0.3, 0.6, 0], 46) },
  // 9. now they stand: a wolf throws itself at them, nothing moves
  { t: T.stand, a: PL([-5.4, 1.0, 2.6], [-2.6, 0.9, 0.0], 46), b: PL([-5.3, 1.0, 2.5], [-2.6, 0.9, 0.0], 46) },
  // 10. they dig under (low, close)
  { t: T.under, a: PL(ad(near(DIG_A, RP + 2.6, 0.7), DIG_A + 0.9, 1.6), near(DIG_A, RP + 0.05, 0.3), 46), b: PL(ad(near(DIG_A, RP + 2.5, 0.7), DIG_A + 0.9, 1.5), near(DIG_A, RP + 0.05, 0.3), 46) },
  // 11. rocks fill the trench (high)
  { t: T.rocks, a: PL([4.6, 5.6, -5.0], [-0.2, 0, 0.2], 46), b: PL([4.4, 5.4, -4.8], [-0.2, 0, 0.2], 46) },
  // 12. they can't dig
  { t: T.cant, a: PL(ad(near(DIG_A, RP + 2.2, 0.8), DIG_A - 0.7, 1.4), near(DIG_A, RP + 0.3, 0.25), 44) },
  // 13. one squeezes through a gap
  { t: T.gap, a: PL(ring(GAP_A + 0.4, RP + 2.8, 2.5), ring(GAP_A, RP - 0.2, 0.3), 46), b: PL(ring(GAP_A + 0.39, RP + 2.7, 2.45), ring(GAP_A, RP - 0.2, 0.3), 46) },
  // 14. he weaves branches between the poles (follow along the wall)
  { t: T.weave, a: PL(ring(0.5, RP + 3.8, 1.6), ring(0.7, RP, 0.8), 46), b: PL(ring(0.5, RP + 3.6, 1.6), ring(0.7, RP, 0.8), 46) },
  // 15. no more gaps
  { t: T.nogaps, a: PL(ring(1.25, RP + 4.6, 1.6), ring(0.66, RP, 0.95), 46), b: PL(ring(1.24, RP + 4.4, 1.6), ring(0.66, RP, 0.95), 46) },
  // 16. the sun goes down (wide, the wall against the sunset and the woods)
  { t: T.sun, a: PL([7.8, 3.6, 5.4], [-3.0, 0.8, -1.2], 48), b: PL([7.6, 3.6, 5.2], [-3.0, 0.8, -1.2], 48) },
  // 17. eyes in the dark (from inside the pen, over the wall)
  { t: T.eyes, a: PL([1.6, 2.5, 0.4], [-8.0, 0.6, -0.6], 44), b: PL([1.4, 2.5, 0.4], [-8.0, 0.6, -0.6], 42) },
  // 18. they circle (high)
  { t: T.circle, a: PL([3.6, 13.5, 8.4], [0, 0, 0], 50) },
  // 19. they jump; 20. they push; 21. they dig
  { t: T.jump2, a: PL([-4.6, 1.6, -4.6], [-3.0, 1.1, 0.2], 50) },
  { t: T.push2, a: PL([0.6, 1.6, -0.6], [-3.6, 0.8, 0.8], 48) },
  { t: T.dig2, a: PL(ad(near(DIG_A, RP + 2.2, 0.8), DIG_A - 0.7, 1.4), near(DIG_A, RP + 0.3, 0.25), 44) },
  // 22. nothing: they slink back into the woods (wide)
  { t: T.nothing, a: PL([5.2, 3.2, 4.2], [-5.0, 0.6, -0.8], 46) },
  // 23. morning: every sheep alive behind the wall; pull back
  { t: T.morning, a: PL([3.5, 3.1, 3.0], [-0.4, 0.6, -0.5], 46), b: PL([9.5, 9.0, 9.5], [0, 0.4, 0], 46) },
]);
function o0(c: V3, d: number, el: number, az: number, fov = 40): O { return { c, d, el, az, fov }; }
/** a camera point beside p: swing p around the pen centre to angle a, at height y */
function ad(p: V3, a: number, y: number): V3 { const r = Math.hypot(p[0], p[2]); return [r * Math.cos(a), y, r * Math.sin(a)]; }
export const WP_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (st: WolfStage, f: number): O => {
  const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const sh = S[i], t1 = i + 1 < S.length ? S[i + 1].t : WP_FRAMES, u = cl((f - sh.t) / Math.max(1, t1 - sh.t)), k = u * u * (3 - 2 * u);
  let b = sh.b; if (b) { let az = b.az; while (az - sh.a.az > 180) az -= 360; while (az - sh.a.az < -180) az += 360; b = { ...b, az }; }   // never swing the long way round
  const m = b ? mixO(sh.a, b, k) : sh.a; if (!sh.trk) return m;
  const c = sh.trk(st, f); return { ...m, c: [c[0] + m.c[0], c[1] + m.c[1], c[2] + m.c[2]] };
};

// ---------------- the wolf: low-poly grey, faces +z; legs on pivots, glowing eyes ----------------
type WolfP = { body: THREE.Group; head: THREE.Group; tail: THREE.Group; legs: THREE.Group[]; eyes: THREE.Mesh[]; eyeM: THREE.MeshStandardMaterial };
const flat = (c: string, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, flatShading: true });
const blob = (sx: number, sy: number, sz: number, m: THREE.Material, p: V3, det = 1) => { const b = mesh(new THREE.IcosahedronGeometry(1, det), m, p); b.scale.set(sx, sy, sz); return b; };
const wolfModel = (shade = 0): THREE.Group => {
  const g = new THREE.Group(), fur = flat(["#a0a2aa", "#8e9098", "#acacb2", "#868890"][shade % 4]), pale = flat("#c4c4c8"), dark = flat("#3a3a40");
  const eyeM = new THREE.MeshStandardMaterial({ color: "#ffe040", emissive: "#ffd020", emissiveIntensity: 1.2, roughness: 0.3 });
  const body = new THREE.Group(); body.position.set(0, 0.62, 0); g.add(body);
  body.add(blob(0.25, 0.24, 0.56, fur, [0, 0, -0.04]));                       // the long body
  body.add(blob(0.27, 0.29, 0.26, fur, [0, 0.04, 0.3]));                      // the deep chest / shoulders
  body.add(blob(0.17, 0.17, 0.3, pale, [0, -0.1, 0.18]));                     // pale belly
  body.add(blob(0.2, 0.22, 0.2, dark, [0, 0.13, 0.24]));                      // darker hackles
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.52); body.add(head);
  head.add(blob(0.15, 0.14, 0.17, fur, [0, 0, 0]));
  const sn = mesh(new THREE.ConeGeometry(0.085, 0.28, 5), pale, [0, -0.04, 0.22]); sn.rotation.x = Math.PI / 2; head.add(sn);
  head.add(mesh(new THREE.SphereGeometry(0.03, 6, 5), M("#101010", 0.4), [0, -0.035, 0.36]));
  for (const sx of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.055, 0.15, 4), fur, [0.075 * sx, 0.15, -0.02]); e.rotation.z = -0.25 * sx; head.add(e);
    head.add(blob(0.04, 0.04, 0.03, pale, [0.1 * sx, 0.0, 0.06], 0)); }
  const eyes = [-1, 1].map((sx) => { const e = mesh(new THREE.SphereGeometry(0.028, 8, 6), eyeM, [0.065 * sx, 0.04, 0.13], false); head.add(e); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.08, -0.58); body.add(tail);
  const tl = blob(0.07, 0.07, 0.26, fur, [0, 0, -0.22]); tail.add(tl); tail.add(blob(0.05, 0.05, 0.08, dark, [0, 0, -0.46], 0));
  const legs = ([[-0.13, 0.36], [0.13, 0.36], [-0.12, -0.38], [0.12, -0.38]] as [number, number][]).map(([x, z]) => {
    const l = new THREE.Group(); l.position.set(x, -0.08, z); body.add(l);
    l.add(mesh(cyl(0.055, 0.035, 0.52, 6), fur, [0, -0.26, 0])); l.add(mesh(box(0.08, 0.05, 0.12), dark, [0, -0.52, 0.03])); return l; });
  g.userData.wp = { body, head, tail, legs, eyes, eyeM } as WolfP;
  g.traverse((c) => { if ((c as THREE.Mesh).isMesh && c.castShadow !== false) (c as THREE.Mesh).castShadow = true; });
  return g;
};
/** pose a wolf: stand, trot, run, leap (k 0..1 through the arc), dig, push, crouch, sit, crawl */
const poseWolf = (g: THREE.Group, mode: string, ph: number, k = 0) => {
  const P = g.userData.wp as WolfP, s = Math.sin(ph), c = Math.cos(ph);
  let pitch = 0, by = 0.62, hx = 0, tail = 0.7, lf = [0, 0, 0, 0];
  switch (mode) {
    case "stand": hx = 0.05 * Math.sin(ph * 0.2); tail = 0.8; break;
    case "trot": lf = [0.45 * s, -0.45 * s, -0.45 * s, 0.45 * s]; by = 0.62 + 0.02 * Math.abs(c); tail = 0.9; break;
    case "run": lf = [0.8 * s, 0.6 * s, -0.8 * s, -0.6 * s]; by = 0.6 + 0.05 * Math.abs(c); pitch = 0.06 * s; tail = 1.2; hx = 0.1; break;
    case "leap": { const a = lerp(-0.4, 0.35, k); pitch = a; lf = [-1.1, -1.0, 0.9, 1.0]; tail = 1.4; hx = -0.2 * (1 - k); break; }
    case "dig": pitch = 0.32; by = 0.5; lf = [-0.9 + 0.7 * s, -0.9 - 0.7 * s, 0.25, 0.25]; hx = 0.5; tail = 0.9 + 0.3 * s; break;
    case "push": pitch = 0.12; by = 0.54; lf = [-0.35, -0.35, 0.55 + 0.05 * s, 0.6 - 0.05 * s]; hx = 0.25; tail = 1.1; break;
    case "crouch": pitch = 0.18; by = 0.5; lf = [-0.3, -0.3, 0.5, 0.5]; hx = 0.15 + 0.05 * s; tail = 1.3; break;
    case "sit": pitch = -0.6; by = 0.5; lf = [0.6, 0.6, -0.9, -0.9]; hx = -0.4; tail = 0.2; break;
    case "crawl": pitch = 0.1; by = 0.34; lf = [-1.0 + 0.4 * s, -1.0 - 0.4 * s, 0.9, 0.9]; hx = -0.05; tail = 1.3; break;
  }
  P.body.position.y = by; P.body.rotation.x = pitch; P.head.rotation.x = hx - pitch * 0.6; P.tail.rotation.x = -tail + 0.1 * Math.sin(ph * 0.5);
  P.legs.forEach((l, i) => (l.rotation.x = lf[i] - (i < 2 ? 0 : 0) - pitch * (mode === "sit" ? 0 : 1) * 0.6));
};

// ---------------- the sheep: a woolly lump with a dark face, faces +z ----------------
const sheepModel = (i: number): THREE.Group => {
  const g = new THREE.Group(), wool = flat(["#f4f0e6", "#ece6d8", "#f8f4ec"][i % 3], 1), face = flat("#2a2420", 0.8);
  const body = new THREE.Group(); body.position.y = 0.42; g.add(body); g.userData.body = body;
  body.add(blob(0.27, 0.24, 0.38, wool, [0, 0, 0]));
  for (let j = 0; j < 6; j++) body.add(blob(0.13, 0.12, 0.13, wool, [0.17 * Math.cos(j * 1.05), 0.12 + 0.05 * (j % 2), 0.25 * Math.sin(j * 1.05)], 0));
  const head = new THREE.Group(); head.position.set(0, 0.08, 0.38); body.add(head); g.userData.head = head;
  head.add(blob(0.09, 0.1, 0.14, face, [0, 0, 0.06])); head.add(blob(0.1, 0.07, 0.08, wool, [0, 0.08, -0.02], 0));
  for (const sx of [-1, 1]) { const e = blob(0.06, 0.02, 0.03, face, [0.1 * sx, 0.03, 0.02], 0); e.rotation.z = 0.4 * sx; head.add(e);
    head.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), M("#ffffff", 0.3), [0.05 * sx, 0.04, 0.15], false)); }
  g.userData.legs = ([[-0.12, 0.18], [0.12, 0.18], [-0.12, -0.18], [0.12, -0.18]] as [number, number][]).map(([x, z]) => {
    const l = new THREE.Group(); l.position.set(x, -0.15, z); body.add(l); l.add(mesh(cyl(0.03, 0.025, 0.3, 5), face, [0, -0.13, 0])); return l; });
  g.traverse((c) => { if ((c as THREE.Mesh).isMesh && c.castShadow !== false) (c as THREE.Mesh).castShadow = true; });
  return g;
};

// ---------------- the stage ----------------
type WolfState = { p: V3; ry: number; mode: string; ph: number; k?: number; sx?: number; vis?: boolean };
export class WolfStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; tools: Record<string, THREE.Object3D> = {}; fig?: Figure;
  villW: V3 = [0, 0, 0]; weaveW: V3 = [0, 0, 0];
  woodM!: THREE.MeshStandardMaterial; barkM!: THREE.MeshStandardMaterial; stoneM!: THREE.MeshStandardMaterial;
  posts: { g: THREE.Group; shaft: THREE.Mesh; tip: THREE.Mesh }[] = []; trench: THREE.Mesh[] = []; backfill: THREE.Mesh[] = []; rocks: THREE.Mesh[] = [];
  bands: THREE.Mesh[] = []; pile = new THREE.Group(); hole = new THREE.Group(); wolves: THREE.Group[] = []; sheep: THREE.Group[] = []; tufts = new THREE.Group();
  torchL = new THREE.PointLight("#ffa040", 0, 9, 1.3); moon = new THREE.DirectionalLight("#a8bcff", 0); fill = new THREE.DirectionalLight("#8aa0e0", 0);

  constructor() {
    super({ skyTop: DUSK.top, skyHor: DUSK.hor, sun: [20, 9, -14], shadow: 22, sunI: 1.7 });
    this.sun.color.set("#ffc090"); this.hemi.color.set("#c0bcd8"); this.hemi.groundColor.set("#5a5040"); this.hemi.intensity = 1.3; this.base.hemi = 1.3;
    this.scene.add(this.torchL, this.moon, this.moon.target, this.fill, this.fill.target);
    const R = this.root;
    const gt = noiseTex(5, [92, 98, 62], 0.5); gt.repeat.set(60, 60);
    const g = mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshStandardMaterial({ color: "#ffffff", map: gt, roughness: 1 }), [0, 0, 0]); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true; R.add(g);
    // the trampled earth of the pen
    const dt = noiseTex(29, [120, 100, 70], 0.45); dt.repeat.set(6, 6);
    const pen = mesh(new THREE.CircleGeometry(RP + 0.9, 48), new THREE.MeshStandardMaterial({ color: "#ffffff", map: dt, roughness: 1, transparent: true, opacity: 0.85 }), [0, 0.006, 0], false); pen.rotation.x = -Math.PI / 2; pen.receiveShadow = true; R.add(pen);
    const stoneM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(3, [132, 128, 122], 0.55), roughness: 0.95, flatShading: true }); this.stoneM = stoneM;
    const grassM = M("#4a5a2a", 1);
    for (let i = 0; i < 140; i++) { const a = hash(i * 7.1) * 6.28, r = RP + 1.2 + 14 * hash(i * 3.3); const gg = mesh(new THREE.ConeGeometry(0.06, 0.34, 5), grassM, [r * Math.cos(a), 0.15, r * Math.sin(a)], false); gg.rotation.z = (hash(i) - 0.5) * 0.5; R.add(gg); }
    // the dark woods to the west (the tree line) and around
    const treeM = M("#1e2a1c", 1), tree2 = M("#24321e", 1), trunkM = M("#2a1c14", 1);
    for (let i = 0; i < 110; i++) { const z = -26 + 52 * hash(i * 9.7), x = TREE_X - 0.5 - 22 * hash(i * 5.9) * hash(i * 1.7), s2 = 0.8 + 0.7 * hash(i * 2.2);
      if (x > TREE_X) continue; const tg = new THREE.Group(); tg.position.set(x, 0, z); tg.scale.setScalar(s2); tg.add(mesh(cyl(0.18, 0.25, 2.4, 8), trunkM, [0, 1.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.6, 4.2, 9), i % 2 ? treeM : tree2, [0, 4.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.25, 3.2, 9), treeM, [0, 5.8, 0])); R.add(tg); }
    for (let i = 0; i < 40; i++) { const a = -1.2 + 2.4 * hash(i * 4.4) + (hash(i) > 0.5 ? Math.PI : 0), r = 22 + 20 * hash(i * 6.1), x = r * Math.cos(a), z = r * Math.sin(a); if (x < TREE_X + 2) continue;
      const tg = new THREE.Group(); tg.position.set(x, 0, z); tg.scale.setScalar(0.9 + 0.6 * hash(i)); tg.add(mesh(cyl(0.18, 0.25, 2.4, 8), trunkM, [0, 1.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.6, 4.2, 9), treeM, [0, 4.2, 0])); R.add(tg); }
    // ---- the village (east) ----
    const hutWall = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(13, [150, 112, 78], 0.45), roughness: 0.95 });
    const thatch = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(17, [128, 100, 56], 0.6), roughness: 1 }), doorM = M("#140c06", 1), winM = M("#ffb050", 0.6, 1.6);
    HUTS.forEach(([x, z, sc], i) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(sc); h.rotation.y = Math.atan2(-x, -z) + 0.3 * (hash(i * 3.3) - 0.5); R.add(h);
      h.add(mesh(cyl(1.2, 1.25, 1.5, 22), hutWall, [0, 0.75, 0])); h.add(mesh(new THREE.ConeGeometry(1.7, 1.6, 22), thatch, [0, 2.25, 0])); h.add(mesh(cyl(1.27, 1.27, 0.08, 22), M("#5a4426", 1), [0, 1.48, 0]));
      h.add(mesh(box(0.6, 1.05, 0.12), doorM, [0, 0.52, 1.2])); h.add(mesh(box(0.46, 0.9, 0.04), winM, [0, 0.48, 1.27], false)); });
    // ---- wood ----
    this.woodM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: woodTex(), roughness: 0.9 }); this.woodM.color.set("#a07a52");
    this.barkM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(23, [104, 80, 58], 0.6), roughness: 1 });
    // the pile of sticks
    this.pile.position.set(...PILE); R.add(this.pile);
    for (let i = 0; i < 16; i++) { const st = mesh(cyl(0.04, 0.05, 1.1 + 0.4 * hash(i * 2.1), 6), this.barkM, [0.3 * (hash(i * 3.1) - 0.5), 0.05 + 0.07 * Math.floor(i / 5), 0.3 * (hash(i * 4.7) - 0.5)]); st.rotation.set(Math.PI / 2, 0, (i % 2 ? 1 : -1) * (0.3 + 0.9 * hash(i * 5.5))); this.pile.add(st); }
    // wool tufts and paw prints where two sheep were taken last night
    R.add(this.tufts); for (let i = 0; i < 6; i++) { const t = blob(0.08, 0.05, 0.08, flat("#efeae0", 1), [-4.2 - 0.8 * i + 0.3 * hash(i), 0.04, 0.6 + 0.4 * Math.sin(i * 1.7)], 0); this.tufts.add(t); }
    // ---- the fence posts (group at the base, local z = outward) ----
    for (let i = 0; i < NP; i++) { const a = pa(i), pg = new THREE.Group(); pg.position.set(...ring(a)); pg.rotation.order = "YXZ"; pg.rotation.y = Math.PI / 2 - a; R.add(pg);
      const shaft = mesh(cyl(0.055, 0.065, 1, 7).translate(0, 0.5, 0), this.barkM); const tip = mesh(new THREE.ConeGeometry(0.055, 0.14, 7), this.woodM); pg.add(shaft, tip); this.posts.push({ g: pg, shaft, tip }); }
    // ---- the trench (36 dark segments), the backfill ring, the rocks ----
    const trM = M("#2a1e14", 1), bfM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: dt, roughness: 1 }); bfM.color.set("#a08868");
    for (let j = 0; j < NP; j++) { const da = (2 * Math.PI) / NP, a0 = A0 - da / 2 + j * da;
      const tr = mesh(new THREE.RingGeometry(RP - 0.28, RP + 0.28, 3, 1, -(a0 + da), da), trM, [0, 0.012, 0], false); tr.rotation.x = -Math.PI / 2; tr.receiveShadow = true; R.add(tr); this.trench.push(tr);
      const bf = mesh(new THREE.RingGeometry(RP - 0.3, RP + 0.3, 3, 1, -(a0 + da), da), bfM, [0, 0.016, 0], false); bf.rotation.x = -Math.PI / 2; bf.receiveShadow = true; R.add(bf); this.backfill.push(bf);
      // the dug earth heaped outside the trench
      const heap = blob(0.32, 0.12, 0.2, bfM, ring(a0 + da / 2, RP + 0.6, 0), 0); heap.rotation.y = Math.PI / 2 - (a0 + da / 2); heap.userData.j = j; R.add(heap); this.backfill.push(heap); heap.name = "heap"; }
    for (let j = 0; j < 90; j++) { const a = A0 + (2 * Math.PI * j) / 90 + 0.03 * hash(j * 2.2), r = RP + (j % 3 - 1) * 0.17 + 0.05 * hash(j); const rk = mesh(new THREE.DodecahedronGeometry(0.1 + 0.07 * hash(j * 3.9), 0), stoneM, ring(a, r, 0.05));
      rk.rotation.set(hash(j) * 3, hash(j * 2) * 3, 0); rk.scale.y = 0.7; R.add(rk); this.rocks.push(rk); }
    // the hole they dig under
    this.hole.position.set(...ring(DIG_A, RP + 0.32, 0.02)); R.add(this.hole);
    { const h = mesh(new THREE.CircleGeometry(0.36, 16), M("#140c08", 1), [0, 0.0, 0], false); h.rotation.x = -Math.PI / 2; h.scale.set(1, 1.5, 1); h.rotation.z = -DIG_A; this.hole.add(h);
      const m2 = blob(0.32, 0.12, 0.26, bfM, [0.55 * Math.cos(DIG_A), 0.02, 0.55 * Math.sin(DIG_A)], 0); this.hole.add(m2); }
    // ---- the woven branches: 4 bands in and out between the posts ----
    const brM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(31, [96, 72, 48], 0.6), roughness: 1 });
    [0.3, 0.68, 1.06, 1.44].forEach((y, b) => { const pts: THREE.Vector3[] = []; for (let i = 0; i < NP; i++) { const p = ring(pa(i), RP + ((i + b) % 2 ? 0.075 : -0.075), y + 0.03 * Math.sin(i * 1.3 + b)); pts.push(new THREE.Vector3(...p)); }
      const tb = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), NP * 8, 0.042, 5, true), brM); R.add(tb); this.bands.push(tb);
      // a few leafy twigs sticking out
      for (let i = 0; i < 10; i++) { const a = pa(i * 3.6 + b), lf = blob(0.09, 0.05, 0.09, M("#3a5a2a", 1), ring(a, RP + 0.12, y + 0.06), 0); lf.userData.a = a; lf.userData.b = b; tb.add(lf); } });
    // ---- the wolves and the sheep ----
    for (let i = 0; i < 4; i++) { const w = wolfModel(i); R.add(w); this.wolves.push(w); }
    SHEEP.forEach((_, i) => { const sh = sheepModel(i); R.add(sh); this.sheep.push(sh); });
  }
  grp(k: string, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; this.root.add(g); return g; }
  wp(ob: THREE.Object3D, l: V3 = [0, 0, 0]): V3 { const v = ob.localToWorld(new THREE.Vector3(...l)); return [v.x, v.y, v.z]; }

  vill(p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string } = {}, pitch = 0): Figure {
    const fig = this.act("v", VILL, p, ry, pose, ph, { ...a, pitch }); fig.rotation.z = 0; this.fig = fig;
    if (!fig.userData.tools) this.makeTools(fig);
    fig.updateMatrixWorld(true); return fig;
  }
  makeTools(fig: Figure) {
    const P = fig.userData.parts as { hand: THREE.Group };
    const stick = new THREE.Group(); const sk = mesh(cyl(0.035, 0.045, 1.0, 6), this.barkM, [0, 0, 0.1]); sk.rotation.x = Math.PI / 2; stick.add(sk);
    const pole = new THREE.Group(); const pl = mesh(cyl(0.05, 0.06, 2.4, 7), this.barkM, [0, 0, 0.3]); pl.rotation.x = Math.PI / 2; pole.add(pl);
    const spade = new THREE.Group(); const sh = mesh(cyl(0.02, 0.024, 1.2, 6), M("#6a4a2a", 0.8), [0, 0, 0.35]); sh.rotation.x = Math.PI / 2; spade.add(sh); spade.add(mesh(box(0.2, 0.03, 0.28), this.woodM, [0, 0, 1.0]));
    const rock = new THREE.Group(); rock.add(mesh(new THREE.DodecahedronGeometry(0.17, 0), this.stoneM, [0, -0.05, 0.12]));
    const branch = new THREE.Group(); const br = mesh(cyl(0.025, 0.035, 1.6, 5), this.barkM, [0, 0, 0.3]); br.rotation.x = Math.PI / 2; branch.add(br); branch.add(blob(0.12, 0.06, 0.16, M("#3a5a2a", 1), [0, 0.03, 0.95], 0));
    P.hand.add(stick, pole, spade, rock, branch); this.tools = { stick, pole, spade, rock, branch }; fig.userData.tools = true;
  }
  wolf(i: number, w: WolfState) {
    const g = this.wolves[i]; g.visible = w.vis !== false; if (!g.visible) return;
    g.position.set(...w.p); g.rotation.y = w.ry; poseWolf(g, w.mode, w.ph, w.k ?? 0); g.scale.set(w.sx ?? 1, 1, 1);
  }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    if (!this.fig) this.vill(V0, 0, "stand", 0);
    Object.values(this.tools).forEach((t) => (t.visible = false));
    // ---- sky: dusk -> night -> dawn ----
    const nk = E(f, T.sun, T.eyes + 6) * (1 - E(f, T.morning - 2, T.morning + 10)), mk = E(f, T.morning - 2, T.morning + 10);
    const col = (a: string, b: string, c: string) => new THREE.Color(a).lerp(new THREE.Color(b), nk).lerp(new THREE.Color(c), mk);
    this.skyMat.uniforms.top.value.copy(col(DUSK.top, NIGHT.top, DAWN.top)); this.skyMat.uniforms.hor.value.copy(col(DUSK.hor, NIGHT.hor, DAWN.hor));
    this.sun.intensity = lerp(lerp(1.7, 0.0, nk), 2.3, mk); this.sun.color.set(mk > 0.5 ? "#ffe0b8" : "#ffc090");
    this.hemi.intensity = lerp(1.3, 1.35, nk) + 0.2 * mk; this.hemi.color.set(nk > 0.5 ? "#7a90d0" : "#c0bcd8");
    this.moon.intensity = 2.4 * nk; this.fill.intensity = 0.7 * nk;
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(col("#8a6a6a", "#1c2840", "#c8c0b8"));
    // ---- the fence ----
    const sk = sticksK(f), tk = tallK(f), bk = buryK(f), night = f >= T.sun;
    const pushTilt = (i: number) => { const d = Math.abs(((pa(i) - PUSH_A + 3 * PI) % (2 * PI)) - PI); if (d > 0.62 || f < FALLP()) return 0; return 1.5 * E(f, FALLP() + 8 * d, FALLP() + 14 + 10 * d); };
    this.posts.forEach((p, i) => {
      const u = i / NP; let h = 0, y0 = 0, tilt = 0, vis = false;
      if (f < T.taller) { vis = sk > u; h = 0.85 * Math.min(1, pop(f, T.stick + 3 + u * (T.jump - 4 - T.stick - 3), 6)); }
      else if (f < T.trench) { vis = true; const tall = tk > u; h = tall ? lerp(0.85, 2.0, Math.min(1, pop(f, T.taller + 3 + u * (T.push - 6 - T.taller), 8))) : 0.85; tilt = pushTilt(i); }
      else if (f < T.bury) vis = false;
      else { vis = bk > u; const rise = cl((f - (T.bury + 2 + u * (T.stand - 5 - T.bury))) / 8); h = 2.0 + DIG; y0 = lerp(0.6, -DIG, rise * rise); }
      p.g.visible = vis && h > 0.01; if (!p.g.visible) return;
      // the night: a jump or a push makes the wall shudder, nothing more
      const shud = night ? 0.015 * Math.sin(f * 2.1) * (E(f, T.jump2 + 10, T.jump2 + 12) * (1 - E(f, T.jump2 + 16, T.jump2 + 20)) + (f >= T.push2 + 4 && f < T.dig2 ? 0.6 : 0)) : 0;
      p.g.position.y = y0; p.g.rotation.x = -tilt + shud; p.shaft.scale.y = h; p.tip.position.y = h + 0.07;
    });
    // trench, backfill, heaps, rocks
    const tr = trenchK(f), bf = buryK(f), rk = rockK(f);
    this.trench.forEach((m, j) => (m.visible = f >= T.trench && tr > j / NP && f < T.rocks + 2));
    this.backfill.forEach((m) => { const j = m.userData.j as number | undefined; if (m.name === "heap") { m.visible = f >= T.trench && f < T.bury + 40 && tr > (j ?? 0) / NP && bf < (j ?? 0) / NP + 0.03; } else m.visible = false; });
    this.backfill.filter((m) => m.name !== "heap").forEach((m, j) => (m.visible = f >= T.bury && bf > j / NP));
    this.rocks.forEach((r, j) => { const u = j / 90, s = f >= T.rocks ? pop(f, T.rocks + 3 + u * (T.cant - 5 - T.rocks), 6) : 0; r.visible = s > 0.01; r.scale.set(s, 0.7 * s, s); });
    // the hole under the fence, dug then filled
    const hk = f >= T.under ? E(f, T.under + 4, T.under + 26) * (1 - E(f, T.rocks + 2, T.rocks + 10)) : 0; this.hole.visible = hk > 0.02; this.hole.scale.setScalar(Math.max(0.02, hk));
    // the woven bands
    const wk = weaveK(f); this.bands.forEach((b, i) => { const k = cl(wk * 1.25 - i * 0.08); b.visible = f >= T.weave && k > 0.002; const n = (b.geometry.index!.count / 6) | 0; b.geometry.setDrawRange(0, Math.floor(k * n) * 6);
      b.children.forEach((c) => { const a = ((c.userData.a - A0) % (2 * PI) + 2 * PI) % (2 * PI); c.visible = a / (2 * PI) < k; }); });
    { const a = A0 + 2 * PI * wk; this.weaveW = ring(a, RP + 0.6, 0); }
    this.pile.visible = f < T.taller; this.pile.children.forEach((c, i) => (c.visible = i / 16 >= sk));
    this.tufts.visible = f < T.stick;
    // ---- torch light inside the pen at night ----
    this.torchL.intensity = night && f < T.morning ? 3.2 + 0.4 * Math.sin(f * 0.9) : 0;

    this.sheepAct(f); this.wolvesAct(f); this.people(f);
    if (night && f < T.morning) this.wolves.forEach((w) => { if (!w.visible) return; const P = w.userData.wp as WolfP; P.eyes.forEach((e) => { const q = this.wp(e); this.glowP.put(q, 0.11, "#ffd840", 0.9); }); });
    this.wolves.forEach((w) => { const P = w.userData.wp as WolfP; P.eyeM.emissiveIntensity = night ? 4 : 1.4; });
    this.finish();
    return this.cam(camAt(this, f));
  }

  /** the sheep: grazing, scattering from a threat, huddling at night, grazing in the morning */
  sheepAct(f: number) {
    let thr: V3 | null = null, pk = 0;
    if (f >= LEAP()[1] - 4 && f < T.taller) { thr = this.wolves[0].position.toArray() as V3; pk = E(f, LEAP()[1] - 4, LEAP()[1] + 6); }
    else if (f >= FALLP() + 6 && f < T.trench) { thr = ring(PUSH_A, RP, 0); pk = E(f, FALLP() + 6, FALLP() + 20); }
    else if (f >= T.under + 22 && f < T.rocks) { thr = ring(DIG_A, RP, 0); pk = E(f, T.under + 22, T.under + 32); }
    else if (f >= T.gap + 16 && f < T.weave) { thr = ring(GAP_A, RP - 0.6, 0); pk = E(f, T.gap + 16, T.gap + 26); }
    const huddle = f >= T.eyes && f < T.morning;
    this.sheep.forEach((sh, i) => {
      const h = SHEEP[i]; let p: V3 = [h[0] + 0.15 * Math.sin(f * 0.01 + i), 0, h[2] + 0.15 * Math.cos(f * 0.013 + i * 2)], ry = hash(i * 3.3) * 6.28 + 0.2 * Math.sin(f * 0.02 + i), run = 0, graze = 1;
      if (thr && pk > 0) { const dx = p[0] - thr[0], dz = p[2] - thr[2], d = Math.hypot(dx, dz) || 1; const away: V3 = [p[0] + (dx / d) * 1.6, 0, p[2] + (dz / d) * 1.6];
        const r = Math.hypot(away[0], away[2]), lim = RP - 0.55; if (r > lim) { away[0] *= lim / r; away[2] *= lim / r; }
        p = [lerp(p[0], away[0], pk), 0, lerp(p[2], away[2], pk)]; ry = Math.atan2(dx, dz); run = pk < 1 ? 1 : 0.3; graze = 0; }
      if (huddle) { p = [p[0] * 0.55 + 0.5, 0, p[2] * 0.55 + 0.3]; ry = Math.atan2(-1 - p[0], 0 - p[2]) + 0.3 * Math.sin(i); graze = 0; }
      sh.position.set(...p); sh.rotation.y = ry;
      const legs = sh.userData.legs as THREE.Group[], sw2 = Math.sin(f * 0.9 + i) * 0.7 * run; legs.forEach((l, j) => (l.rotation.x = j % 3 === 0 ? sw2 : -sw2));
      (sh.userData.head as THREE.Group).rotation.x = graze * (0.5 + 0.15 * Math.sin(f * 0.05 + i * 1.7)) - (huddle ? 0.15 : 0);
      (sh.userData.body as THREE.Group).position.y = 0.42 + 0.04 * Math.abs(Math.sin(f * 0.9 + i)) * run;
    });
  }

  wolvesAct(f: number) {
    const PI = Math.PI, hide: WolfState = { p: [0, -9, 0], ry: 0, mode: "stand", ph: 0, vis: false };
    const W: WolfState[] = [hide, hide, hide, hide];
    const toward = (p: V3, q: V3) => Math.atan2(q[0] - p[0], q[2] - p[2]);
    if (f < T.stick) { // waiting at the tree line
      const at: V3[] = [[-6.4, 0, -0.9], [-7.2, 0, 0.5], [-6.6, 0, 1.6], [-8.4, 0, -2.6]];
      at.forEach((p, i) => (W[i] = { p, ry: toward(p, [0, 0, 0]) + 0.2 * Math.sin(f * 0.03 + i), mode: i === 1 ? "sit" : i === 3 ? "trot" : "stand", ph: f * 0.25 + i, vis: i < 3 || f > 20 }));
      if (f >= 20) W[3] = { p: [-8.6 + 0.012 * (f - 20), 0, -2.2 + 0.02 * (f - 20)], ry: 1.0, mode: "trot", ph: f * 0.3, vis: true };
    } else if (f < T.taller) { // one runs in and jumps over the short sticks
      const [t0, t1] = LEAP(), start: V3 = [-6.5, 0, 0.0], tk: V3 = [-RP - 0.9, 0, 0.0], land: V3 = [-RP + 1.3, 0, 0.1];
      if (f < t0) { const k = E(f, T.jump - 4, t0); W[0] = { p: [lerp(start[0], tk[0], k), 0, 0], ry: PI / 2, mode: "run", ph: f * 0.55 }; }
      else if (f < t1) { const k = (f - t0) / (t1 - t0); W[0] = { p: [lerp(tk[0], land[0], k), 1.35 * 4 * k * (1 - k), lerp(0, land[2], k)], ry: PI / 2, mode: "leap", ph: 0, k }; }
      else { const k = E(f, t1, t1 + 24); W[0] = { p: [land[0] + 0.5 * k, 0, land[2] + 0.2 * k], ry: PI / 2 + 0.4 * k, mode: k < 1 ? "trot" : "crouch", ph: f * 0.5 }; }
      W[1] = { p: [-7.0, 0, 1.8], ry: toward([-7.0, 0, 1.8], [0, 0, 0]), mode: "stand", ph: f * 0.2 };
    } else if (f < T.trench) { // two wolves push the tall poles down
      [0, 1].forEach((i) => { const a = PUSH_A + (i ? 0.22 : -0.18), p0 = ring(a, RP + 2.4), p1 = ring(a, RP + 0.62), k = E(f, T.push - 14, T.push + 4), fall = E(f, FALLP() + 8, FALLP() + 30);
        const p = fall > 0 ? ring(a, lerp(RP + 0.62, RP - 0.4, fall)) : [lerp(p0[0], p1[0], k), 0, lerp(p0[2], p1[2], k)] as V3;
        W[i] = { p, ry: toward(p, [0, 0, 0]), mode: k < 1 ? "trot" : "push", ph: f * (k < 1 ? 0.45 : 0.3) + i }; });
      if (f < T.push) W[0].vis = W[1].vis = f >= T.push - 14;
    } else if (f < T.under) { // a wolf throws itself at the buried poles: they don't move
      if (f >= T.stand) { const a = PI + 0.15, k = E(f, T.stand + 2, T.stand + 12), back = E(f, T.stand + 16, T.stand + 24), p = ring(a, lerp(RP + 2.2, RP + 0.62, k) + 0.5 * back);
        W[0] = { p, ry: toward(p, [0, 0, 0]), mode: back > 0 ? "crouch" : k < 1 ? "run" : "push", ph: f * 0.5 }; }
    } else if (f < T.rocks) { // dig under: the wolf burrows and its head comes up inside
      const k = E(f, T.under + 28, T.under + 42), p = ring(DIG_A, lerp(RP + 0.75, RP - 0.25, k)); p[1] = -0.32 * Math.sin(PI * Math.min(1, k * 1.4)) - 0.1 * k;
      W[0] = { p, ry: toward(p, [0, 0, 0]), mode: k > 0 ? "crawl" : "dig", ph: f * 0.9 };
      W[1] = { p: ring(DIG_A - 0.5, RP + 1.6), ry: toward(ring(DIG_A - 0.5, RP + 1.6), [0, 0, 0]), mode: "stand", ph: f * 0.2 };
    } else if (f < T.gap) { // they can't dig through the rocks
      if (f >= T.cant - 6) { const p = ring(DIG_A, RP + 0.78); W[0] = { p, ry: toward(p, [0, 0, 0]), mode: "dig", ph: f * 0.9 }; }
    } else if (f < T.weave) { // one squeezes through a gap between two poles
      const k = E(f, T.gap + 4, T.gap + 26), r = lerp(RP + 1.3, RP - 1.1, k), p = ring(GAP_A, r), inG = Math.abs(r - RP) < 0.55;
      W[0] = { p, ry: toward(p, [0, 0, 0]), mode: k < 1 ? "trot" : "crouch", ph: f * 0.5, sx: inG ? 0.7 : 1 };
    } else if (f >= T.eyes && f < T.morning) { // the night
      if (f < T.circle) { [[-7.4, 0.0, -1.4], [-7.0, 0, 0.6], [-7.6, 0, 2.2], [-6.8, 0, -3.0]].forEach((p, i) => (W[i] = { p: p as V3, ry: toward(p as V3, [0, 0, 0]), mode: i === 2 ? "sit" : "stand", ph: f * 0.2 + i })); }
      else if (f < T.jump2) { [0, 1, 2, 3].forEach((i) => { const a = PI + i * PI / 2 + (f - T.circle) * 0.035, p = ring(a, RP + 1.0); W[i] = { p, ry: -a, mode: "trot", ph: f * 0.45 + i }; }); }
      else if (f < T.push2) { // leaps at the wall, hits it, drops back
        const k = cl((f - T.jump2 - 2) / 14), a = PI + 0.1, r = lerp(RP + 2.0, RP + 0.35, Math.min(1, k * 1.3)) + 0.9 * E(f, T.jump2 + 16, T.jump2 + 26);
        const y = k < 1 ? 1.4 * Math.sin(PI * Math.min(1, k * 0.95)) * (k < 0.75 ? 1 : 1) : 0, p = ring(a, r, Math.max(0, y)); W[0] = { p, ry: toward(p, [0, 0, 0]), mode: k > 0 && k < 1 ? "leap" : "crouch", ph: f * 0.5, k: Math.min(0.6, k) };
        W[1] = { p: ring(PI + 0.7, RP + 1.6), ry: toward(ring(PI + 0.7, RP + 1.6), [0, 0, 0]), mode: "stand", ph: f * 0.2 }; }
      else if (f < T.dig2) [0, 1].forEach((i) => { const a = PI - 0.15 + (i ? 0.32 : 0), k = E(f, T.push2 - 2, T.push2 + 8), p = ring(a, lerp(RP + 1.5, RP + 0.62, k)); W[i] = { p, ry: toward(p, [0, 0, 0]), mode: k < 1 ? "trot" : "push", ph: f * 0.4 + i }; });
      else if (f < T.nothing) { const p = ring(DIG_A, RP + 0.78); W[0] = { p, ry: toward(p, [0, 0, 0]), mode: "dig", ph: f * 0.9 }; }
      else [0, 1, 2, 3].forEach((i) => { const k = E(f, T.nothing, T.morning), p0 = ring(PI + (i - 1.5) * 0.5, RP + 1.8), p: V3 = [lerp(p0[0], -11 - i, k), 0, lerp(p0[2], p0[2] * 1.2, k)]; W[i] = { p, ry: -PI / 2 + 0.1 * i, mode: "trot", ph: f * 0.4 + i }; });
    }
    W.forEach((w, i) => this.wolf(i, w));
    // dirt flying from the digging wolf; stone chips when it can't
    const digF = (t0: number, t1: number, rock: boolean) => { if (f < t0 || f >= t1) return; const at = ring(DIG_A, RP + 0.55, 0.1);
      this.puffs.column(f, { at, t0, t1, k: 40, life: 16, rise: 0.7, spread: 0.6, size: [0.06, 0.16], col: rock ? "#a8a4a0" : "#6a4a30", op: 0.9, seed: t0, drift: [1.2 * Math.cos(DIG_A), 0, 1.2 * Math.sin(DIG_A)] }); };
    digF(T.under, T.under + 34, false); digF(T.cant - 6, T.gap, true); digF(T.dig2, T.nothing, true);
    // dust where the wolf lands and where the poles hit the ground
    if (f >= LEAP()[1] && f < LEAP()[1] + 16) this.puffs.column(f, { at: [-RP + 1.3, 0.05, 0.1], t0: LEAP()[1], t1: LEAP()[1] + 3, k: 20, life: 16, rise: 0.4, spread: 1.0, size: [0.15, 0.4], col: "#b8a888", op: 0.7, seed: 3 });
    if (f >= FALLP() + 26 && f < FALLP() + 46) this.puffs.column(f, { at: ring(PUSH_A, RP - 1.0, 0.05), t0: FALLP() + 26, t1: FALLP() + 30, k: 30, life: 18, rise: 0.5, spread: 1.6, size: [0.2, 0.5], col: "#b8a888", op: 0.75, seed: 4 });
  }

  people(f: number) {
    const PI = Math.PI, tl = this.tools;
    const show = (k: string, b: number) => { const t = tl[k]; t.visible = true; t.rotation.x = b; return t; };
    const atRing = (k: number, r = RP + 0.55) => { const a = A0 + 2 * PI * (0.02 + 0.14 * k); const p = ring(a, r); return { p, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), a }; };
    if (f < T.pile) this.vill(V0, 2.5, "stand", f * 0.2, { face: "frown" });
    else if (f < T.stick) { const k = E(f, T.pile, T.pile + 14); this.vill([lerp(V0[0], PILE[0] - 0.1, k), 0, lerp(V0[2], PILE[2] + 0.75, k)], lerp(2.5, PI, k), k < 1 ? "walk" : "stand", f * 0.3, { face: "frown", armR: k < 1 ? undefined : -0.6 }); if (k >= 1) show("stick", 1.2); }
    else if (f < T.jump) { // pushes the sticks in, one after another, walking around the ring
      const r = atRing(sticksK(f)), push = Math.sin(f * 0.8); show("stick", 0.1); this.vill(r.p, r.ry, "dig", 0.6 + 0.4 * push, { armR: -0.6 + 0.3 * push, armL: -0.6 + 0.3 * push, face: "calm" }, 0.15);
    } else if (f < T.taller) this.vill(ring(PI / 4 + 0.3, RP + 0.9), atRing(0.03).ry + 0.6, f > LEAP()[1] ? "shock" : "stand", f * 0.2, { face: f > LEAP()[1] ? "o" : "calm" });
    else if (f < T.push) { const r = atRing(tallK(f)); show("pole", 0.0); this.vill(r.p, r.ry, "stand", 0, { armR: -2.4, armL: -2.2, face: "calm" }); }
    else if (f < T.trench) this.vill(ring(PI / 4 + 0.6, RP + 0.9), atRing(0.1).ry + 0.4, f > FALLP() + 8 ? "shock" : "stand", f * 0.2, { face: f > FALLP() + 8 ? "o" : "frown" });
    else if (f < T.bury) { const r = atRing(trenchK(f), RP + 0.15); show("spade", 1.9); const d = Math.sin(f * 0.45); this.vill(r.p, r.ry + PI / 2, "dig", f * 0.45, { armR: -0.9 - 0.4 * d, armL: -0.9 - 0.4 * d, face: "frown" }, 0.3 + 0.1 * d); }
    else if (f < T.stand) { const r = atRing(buryK(f)); show("pole", 0.0); this.vill(r.p, r.ry, "stand", 0, { armR: -2.0, armL: -1.9, face: "calm" }); }
    else if (f < T.under) this.vill(ring(PI / 4 + 0.4, RP + 0.9), atRing(0.08).ry + 0.4, "stand", f * 0.2, { face: "smile" });
    else if (f < T.rocks) this.vill(ring(PI / 4 + 0.4, RP + 0.9), atRing(0.08).ry + 0.4, f > T.under + 26 ? "shock" : "stand", f * 0.2, { face: f > T.under + 26 ? "o" : "frown" });
    else if (f < T.cant) { const r = atRing(rockK(f), RP + 0.6); show("rock", 0.6); this.vill(r.p, r.ry + 0.5, "carry", f * 0.3, { face: "frown" }); }
    else if (f < T.weave) this.vill(ring(PI / 4 + 0.4, RP + 0.9), atRing(0.08).ry + 0.4, f > T.gap + 18 ? "shock" : "stand", f * 0.2, { face: f > T.gap + 18 ? "o" : "smile" });
    else if (f < T.sun) { // weaves at the closing point; in "no more gaps" he ties the last branch in
      const a = A0 - 0.1, p = ring(a, RP + 0.42), ry = Math.atan2(-Math.cos(a), -Math.sin(a)), w2 = Math.sin(f * 0.5), tie = f >= T.nogaps;
      show("branch", 1.5); this.vill(p, ry, "stir", f * 0.5, { armR: (tie ? -1.4 : -1.1) + 0.3 * w2, armL: (tie ? -1.3 : -1.0) - 0.3 * w2, face: tie ? "smile" : "calm" }, 0.1); }
    else if (f < T.sun) this.vill(ring(PI / 4 + 0.25, RP + 1.0), atRing(0.04).ry + 0.6, "stand", f * 0.2, { face: "smile" });
    else if (f < T.morning) { // inside the pen with a torch among the sheep
      const p: V3 = [1.3, 0, 0.6]; this.vill(p, -PI / 2 - 0.2, "stand", f * 0.2, { held: "torch", face: "frown" });
      this.torchL.position.set(p[0] - 0.3, 1.9, p[2] + 0.1);
    } else { const k = E(f, T.morning + 4, T.every); this.vill([-0.7, 0, -0.9], 0.83, k > 0.5 ? "cheer" : "stand", f * 0.3, { face: "grin" }); }
    this.villW = this.fig ? [this.fig.position.x, 0, this.fig.position.z] : [0, 0, 0];
  }
  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), Math.max(0.15, c[1] + oo.d * Math.sin(el)), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] + 20, c[1] + 9, c[2] - 14); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    const bk = new THREE.Vector3(c[0] - pos[0], 0, c[2] - pos[2]).normalize();
    this.moon.position.set(c[0] + 10 * bk.x, c[1] + 9, c[2] + 10 * bk.z); this.moon.target.position.set(...c); this.moon.target.updateMatrixWorld();   // rim, from behind
    this.fill.position.set(pos[0], pos[1] + 6, pos[2]); this.fill.target.position.set(...c); this.fill.target.updateMatrixWorld();                     // soft fill from the camera side
    return { pos, look: c, fov: oo.fov ?? 40 }; }
  frameF = 0;
}
