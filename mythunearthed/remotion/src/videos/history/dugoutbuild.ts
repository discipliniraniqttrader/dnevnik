// History Reloaded "A flood comes tonight. You only have one tree" (17.12.2026): the approved hr_iron_sword template. One villager vs
// a deadline at one riverside village under a storm: tree -> felled -> rolled on logs -> sinks (fail) -> fire-hollowed step by step ->
// floats -> capsizes (fail) -> outrigger -> leak (fail) -> hot resin -> night, the river comes over the bank -> hands can't push the
// water (fail) -> carved paddle -> the huts go under and the family floats away. Steady shots; the camera moves only to reveal a
// change or follow an action; a cut only on a new event. Fails by action only.
import * as THREE from "three";
import words from "../../../data/hr_dugout_flood_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN, pop } from "./buildkit";
import { HRStage, Figure } from "./hrkit";
import { noiseTex, woodTex } from "./hrworld";

export const DFW = words.words as Word[];
export const DF_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(DFW, DF_FRAMES);
export const T = {
  tree: sw(0, "one"), chop: s(1), down: sw(1, "down,"), heavy: sw(1, "heavy"), roll: sw(1, "roll"),
  sinks: s(2), hollow: sw(2, "hollow"), slow: s(3), burn: sw(3, "burn"), scrape: sw(3, "scrape"),
  floats: s(4), rolls: s(5), climb: sw(5, "climb"), tie: sw(5, "tie"), steady: s(6), seeps: sw(6, "seeps"), plug: sw(6, "plug"),
  night: s(7), over: s(8), hands: s(9), carve: sw(9, "carve"), under: s(10), family: s(11), end: DF_FRAMES,
};
const FALL = () => [T.down + 2, T.down + 32] as const;        // the tree tips and hits the ground
const CAPS = () => T.climb + 10;                               // the dugout rolls over
export const DF_FAILS = () => [T.heavy + 12, T.sinks + 18, T.slow + 16, CAPS() + 4, T.seeps + 12, T.hands + 16];
export const DF_KEYS = ["river", "flood", "village", "tomorrow", "night,", "tree.", "tree", "chop", "heavy", "roll", "logs.", "sinks", "hollow", "axe", "slow,", "burn", "coals,",
  "scrape", "charcoal.", "floats!", "rolls", "over", "tie", "log", "steady,", "water", "seeps", "crack,", "plug", "resin.", "Night", "falls.", "bank.", "hands", "paddle", "branch.",
  "village", "under.", "family", "floats", "boat"];
export const dfTags = () => [
  { a: 0, b: T.tree, text: "TOMORROW NIGHT", col: "#ff5a3a", size: 104, stamp: true },
  { a: T.night, b: T.over + 20, text: "NIGHT", col: "#ffd21e", size: 140, stamp: true },
];

// ---------------- layout (metres): village west (-x), the river east (+x, flowing along -z) ----------------
const BANK_X = 4.5;                                           // the river starts here
const V0: V3 = [3.5, 0, 2.8];                                 // the villager watching the river (opening)
const TREE: V3 = [1.6, 0, -3.6];                              // the big tree (falls toward -x)
const TR_H = 6.2, LOG_L = 4.0, LOG_R = 0.42;
const LOGB: V3 = [2.4, LOG_R, -3.6];                          // the log on the bank while it is hollowed (axis along x)
const HUTS: [number, number, number][] = [[3.3, 5.4, 0.9], [2.4, 8.6, 0.95], [-0.6, 0.4, 0.9], [-0.4, 6.0, 0.95], [-3.6, 3.0, 1.0], [-4.2, -2.4, 0.95], [-6.8, 6.4, 1.0], [-7.5, 0.6, 1.05], [-3.0, 9.0, 0.9]];
const VILL = MAN(3, { tunic: "#7a4a2a", legs: "#3a2a1e" });
const FAM = [MAN(6, { tunic: "#4a6a8a", robe: true, hair: "#2a1a10" }), MAN(1, { tunic: "#8a6a2a" }), MAN(4, { tunic: "#6a3a5a" })];
const STORM = { top: "#2a3248", hor: "#c8805a" }, NIGHT = { top: "#0c1226", hor: "#34466a" };

// water: the river surface and the flood
const riverY = (f: number) => lerp(0.16, 0.24, E(f, T.night, T.over));
const floodY = (f: number) => (f < T.over ? -1 : lerp(lerp(0.06, 0.4, E(f, T.over + 30, T.hands + 20)), 2.45, E(f, T.under, T.family + 30)));
const floodEdge = (f: number) => (f < T.under ? lerp(BANK_X, -14, E(f, T.over + 6, T.over + 80)) : -60);
const waterY = (f: number) => Math.max(riverY(f), floodY(f));
// hollow depth 0..1, step by step: a few chips with the axe, then burn + scrape cycles
const depth = (f: number) => {
  let d = 0.06 * E(f, T.slow, T.burn);
  const steps = [T.burn + 20, T.burn + 52, T.scrape + 10, T.scrape + 34]; steps.forEach((t, i) => (d = Math.max(d, lerp(d, 0.25 + 0.25 * i, E(f, t, t + 8)))));
  return Math.min(1, d);
};
// the dugout: where it is (centre of the hull), its heading (ry, 0 = along +x), roll about its axis and pitch
const boatAt = (f: number) => {
  const W = waterY(f), bob = 0.025 * Math.sin(f * 0.13);
  if (f < T.roll) return { p: [TREE[0] - 0.3 - LOG_L / 2, LOG_R, -3.6] as V3, ry: 0, rx: 0, rz: 0 };
  if (f < T.sinks) { const k = E(f, T.roll + 6, T.sinks - 6); return { p: [lerp(TREE[0] - 0.3 - LOG_L / 2, 2.6, k), LOG_R + 0.24, -3.6] as V3, ry: 0, rx: 0, rz: 0 }; }
  if (f < T.hollow) { const k = E(f, T.sinks, T.sinks + 26), sk = E(f, T.sinks + 14, T.sinks + 44); return { p: [lerp(2.6, 6.8, k), lerp(LOG_R + 0.24, W - 0.1, k) - 0.32 * sk, -3.6] as V3, ry: 0, rx: 0, rz: -0.12 * sk }; }
  if (f < T.floats) return { p: LOGB, ry: 0, rx: 0, rz: 0 };
  if (f < T.tie) { const cap = E(f, CAPS(), CAPS() + 18); return { p: [6.4, W + 0.34 + bob - 0.1 * cap, -3.6] as V3, ry: 0, rx: Math.PI * cap + 0.06 * Math.sin(f * 0.5) * (f > T.climb && cap < 0.05 ? 1 : 0), rz: 0 }; }
  if (f < T.night) return { p: [6.0, W + 0.34 + bob, -3.6] as V3, ry: 0, rx: 0.02 * Math.sin(f * 0.2), rz: 0 };
  if (f < T.hands) return { p: [6.0, W + 0.34 + bob, -3.6] as V3, ry: 0.05 * Math.sin(f * 0.05), rx: 0.04 * Math.sin(f * 0.3), rz: 0 };
  if (f < T.carve) return { p: [6.0 + 0.1 * Math.sin(f * 0.07), W + 0.34 + bob, -3.6] as V3, ry: 0.5 * Math.sin((f - T.hands) * 0.06), rx: 0.05 * Math.sin(f * 0.3), rz: 0 };
  if (f < T.under) return { p: [5.6, W + 0.34 + bob, -2.8] as V3, ry: 0.3, rx: 0.03 * Math.sin(f * 0.3), rz: 0 };
  // paddled away between the drowning huts, then downstream (-z)
  const k = E(f, T.under, T.end); const p: V3 = [lerp(1.0, -1.0, k), W + 0.34 + bob, lerp(3.4, -10, k)]; return { p, ry: -Math.PI / 2 - 0.15, rx: 0.03 * Math.sin(f * 0.3), rz: 0 };
};

// ---------------- camera: steady shots; moves only to reveal a change or follow an action; a cut only on a new event ----------------
type Shot = { t: number; a: O; b?: O; trk?: (st: DugoutStage, f: number) => V3 };
const PL = (pos: V3, look: V3, fov = 40): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const o = (c: V3, d: number, el: number, az: number, fov = 40): O => ({ c, d, el, az, fov });
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  // 1. a stormy dusk: the villager between the huts, the swollen river ahead
  { t: 0, a: PL([6.6, 1.0, -1.2], [3.6, 0.8, 3.6], 52), b: PL([6.5, 1.0, -1.0], [3.6, 0.8, 3.6], 51) },
  // 2. he lays a hand on the one big tree (low, looking up)
  { t: T.tree, a: o([TREE[0] + 0.4, 2.0, TREE[2]], 5.4, -2, 90, 50), b: o([TREE[0] + 0.4, 2.4, TREE[2]], 5.2, 0, 90, 50) },
  // 3. chopping, chips fly; 4. the tree falls (wide, still)
  { t: T.chop, a: o([TREE[0] - 0.6, 1.0, TREE[2]], 3.8, 8, 60), b: o([TREE[0] - 0.6, 1.0, TREE[2]], 3.5, 8, 60) },
  { t: T.down, a: o([-1.2, 2.4, TREE[2]], 13.5, 6, -90, 46), b: o([-1.2, 2.2, TREE[2]], 13.0, 6, -90, 46) },
  // 5. too heavy to carry
  { t: T.heavy, a: o([TREE[0] - 0.2, 0.7, TREE[2]], 3.6, 10, -120), b: o([TREE[0] - 0.2, 0.7, TREE[2]], 3.3, 10, -120) },
  // 6. rolled to the river on logs (follow)
  { t: T.roll, a: o([0, 0.5, 0], 6.0, 12, -110, 42), b: o([0, 0.5, 0], 6.0, 12, -100, 42), trk: (st) => st.boatW },
  // 7. it sinks halfway
  { t: T.sinks, a: o([5.4, 0.5, -3.6], 5.0, 14, -125), b: o([5.8, 0.4, -3.6], 4.6, 14, -125) },
  // 8. the axe is too slow; 9. hot coals burn the inside; 10. he scrapes the charcoal, the hollow deepens
  { t: T.hollow, a: o([LOGB[0], 0.95, LOGB[2] + 0.4], 4.6, 12, -70), b: o([LOGB[0], 0.95, LOGB[2] + 0.4], 4.3, 12, -70) },
  { t: T.burn, a: o([LOGB[0] + 0.2, LOGB[1] + 0.3, LOGB[2]], 2.2, 30, -100), b: o([LOGB[0] + 0.2, LOGB[1] + 0.3, LOGB[2]], 2.0, 32, -100) },
  { t: T.scrape, a: o([LOGB[0], LOGB[1] + 0.4, LOGB[2]], 3.0, 40, -40), b: o([LOGB[0], LOGB[1] + 0.4, LOGB[2]], 2.7, 42, -40) },
  // 11. it floats!
  { t: T.floats, a: o([5.6, 0.7, -3.0], 5.4, 12, -150), b: o([5.6, 0.7, -3.0], 5.0, 12, -150) },
  // 12. he climbs in and it rolls over
  { t: T.climb - 14, a: o([6.2, 0.7, -3.4], 6.0, 4, 125), b: o([6.2, 0.7, -3.4], 5.6, 4, 125) },
  // 13. a second log tied to the side; 14. now it's steady
  { t: T.tie, a: o([5.6, 0.5, -4.3], 4.0, 22, -150), b: o([5.6, 0.5, -4.3], 3.7, 22, -150) },
  { t: T.steady, a: o([6.0, 0.8, -4.0], 5.2, 10, -100), b: o([6.0, 0.8, -4.0], 4.9, 10, -100) },
  // 15. water seeps through a crack (close, inside the hull); 16. hot pine resin
  { t: T.seeps - 6, a: o([-0.3, 0.5, 0], 2.9, 24, 172, 40), b: o([-0.3, 0.5, 0], 2.7, 25, 172, 40), trk: (st) => st.crackW },
  { t: T.plug, a: o([6.1, 0.5, -3.6], 2.6, 26, -120), b: o([6.1, 0.5, -3.6], 2.35, 26, -120), trk: (st) => [0, st.boatW[1], 0] },
  // 17. night falls: rain, lightning; 18. the river comes over the bank (high, wide)
  { t: T.night, a: o([3.5, 1.0, -1.5], 9.0, 10, -150, 44), b: o([3.5, 1.0, -1.5], 8.6, 10, -150, 44) },
  { t: T.over, a: PL([11.5, 3.6, -8.8], [-1.5, 0.2, 1.8], 46), b: PL([11.2, 3.7, -8.5], [-1.5, 0.2, 1.8], 46) },
  // 19. hands can't push the water; 20. he carves a paddle from a branch
  { t: T.hands, a: o([6.0, 0.6, -3.6], 4.0, 14, -120), b: o([6.0, 0.6, -3.6], 3.7, 14, -120), trk: (st) => [0, st.boatW[1], 0] },
  { t: T.carve - 8, a: o([0, 0.75, 0], 4.4, 14, -130, 40), b: o([0, 0.75, 0], 4.1, 14, -130, 40), trk: (st) => [st.handW[0], st.boatW[1], st.handW[2]] },
  // 21. the village goes under; 22. the family floats away: pull back
  { t: T.under, a: o([0, 0.8, 0], 7.5, 14, -150, 44), b: o([0, 0.8, 0], 8.0, 16, -160, 44), trk: (st) => st.boatW },
  { t: T.family, a: o([0, 1.0, 0], 6.0, 12, 160, 42), b: o([0, 1.0, 0], 16.0, 26, 150, 46), trk: (st) => [st.boatW[0], 2.4, st.boatW[2]] },
]);
export const DF_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (st: DugoutStage, f: number): O => {
  const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const sh = S[i], t1 = i + 1 < S.length ? S[i + 1].t : DF_FRAMES, u = cl((f - sh.t) / Math.max(1, t1 - sh.t)), k = u * u * (3 - 2 * u);
  const m = sh.b ? mixO(sh.a, sh.b, k) : sh.a; if (!sh.trk) return m;
  const c = sh.trk(st, f); return { ...m, c: [c[0] + m.c[0], c[1] + m.c[1], c[2] + m.c[2]] };
};

// ---------------- the hull: a log whose top is cut open and hollowed (axis along local x) ----------------
const hullGeo = (d: number, woodM: THREE.Material, charM: THREE.Material) => {
  const g = new THREE.Group(), R = LOG_R, ri = R - 0.07;
  if (d < 0.02) { const c = mesh(cyl(R, R * 0.96, LOG_L, 22), woodM); c.rotation.z = Math.PI / 2; g.add(c);
    for (const s2 of [-1, 1]) { const e = mesh(new THREE.CircleGeometry(R * (s2 < 0 ? 1 : 0.96), 22), M("#c8a070", 0.85)); e.position.x = (s2 * LOG_L) / 2 + s2 * 0.002; e.rotation.y = (s2 * Math.PI) / 2; g.add(e); }
    return g; }
  const h = R * (1 - 0.35 * cl(d * 3)), be = Math.acos(Math.min(1, h / R));               // the top is sliced at h, the hollow floor sinks with d
  const outer = new THREE.CylinderGeometry(R, R, LOG_L, 28, 1, true, Math.PI / 2 + be, 2 * Math.PI - 2 * be); const om = mesh(outer, woodM); om.rotation.z = Math.PI / 2; g.add(om);
  const fl = lerp(h, -R + 0.1, d);                                                       // the floor height of the hollow
  const bi = Math.acos(Math.max(-1, Math.min(1, fl / ri)));
  const inner = new THREE.CylinderGeometry(ri, ri, LOG_L - 0.16, 28, 1, true, Math.PI / 2 + Math.acos(Math.min(1, h / ri)), 2 * Math.PI - 2 * Math.acos(Math.min(1, h / ri)));
  const im = mesh(inner, charM); (im.material as THREE.Material).side = THREE.BackSide; im.rotation.z = Math.PI / 2; g.add(im); void bi;
  // the floor of the hollow (a flat charcoal deck) and the two end walls
  const w = 2 * Math.sqrt(Math.max(0, ri * ri - fl * fl)); const fm = mesh(box(LOG_L - 0.16, 0.02, w), charM, [0, fl, 0]); g.add(fm);
  const endS = new THREE.Shape(); const N = 28; for (let i = 0; i <= N; i++) { const a = Math.PI / 2 + be + ((2 * Math.PI - 2 * be) * i) / N; const p = [R * Math.cos(a), R * Math.sin(a)]; i ? endS.lineTo(p[0], p[1]) : endS.moveTo(p[0], p[1]); }
  endS.closePath(); const eg = new THREE.ShapeGeometry(endS);
  for (const s2 of [-1, 1]) { const e = mesh(eg, M("#c8a070", 0.85)); e.position.x = (s2 * LOG_L) / 2; e.rotation.y = (s2 * Math.PI) / 2; (e.material as THREE.Material).side = THREE.DoubleSide; g.add(e);
    const wall = mesh(box(0.08, Math.max(0.01, h - fl), w), woodM, [s2 * (LOG_L / 2 - 0.08), (h + fl) / 2, 0]); g.add(wall); }
  // the cut rim (two flat strips)
  const rw = Math.sqrt(Math.max(0, R * R - h * h)) - Math.sqrt(Math.max(0, ri * ri - h * h)); for (const s2 of [-1, 1]) g.add(mesh(box(LOG_L, 0.012, Math.max(0.01, rw)), M("#c89a68", 0.8), [0, h, s2 * (Math.sqrt(Math.max(0, R * R - h * h)) - rw / 2)]));
  return g;
};

// ---------------- the stage ----------------
export class DugoutStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; tools: Record<string, THREE.Object3D> = {}; fig?: Figure;
  handW: V3 = [0, 0, 0]; boatW: V3 = [0, 0, 0]; crackW: V3 = [0, 0, 0];
  woodM!: THREE.MeshStandardMaterial; charM = new THREE.MeshStandardMaterial({ color: "#1c1614", roughness: 1 }); stoneM!: THREE.MeshStandardMaterial;
  hot = new THREE.MeshStandardMaterial({ color: "#ff6a1a", emissive: "#ff5a10", emissiveIntensity: 2, roughness: 0.6 });
  boat = new THREE.Group(); hulls: THREE.Group[] = []; hullK = -1; outr = new THREE.Group(); coals: THREE.Mesh[] = []; crack!: THREE.Object3D; puddle!: THREE.Mesh; resin!: THREE.Mesh;
  tree = new THREE.Group(); trunkLow!: THREE.Mesh; notch!: THREE.Mesh; rollers: THREE.Mesh[] = []; river!: THREE.Mesh; flood!: THREE.Mesh; rain!: THREE.LineSegments;
  fireL = new THREE.PointLight("#ff8a3a", 0, 6, 1.4); flashL = new THREE.DirectionalLight("#cfd8ff", 0); moon = new THREE.DirectionalLight("#9ab0ff", 0);

  constructor() {
    super({ skyTop: STORM.top, skyHor: STORM.hor, sun: [-30, 10, -24], shadow: 16, sunI: 0.9 });
    this.sun.color.set("#ffc8a0"); this.hemi.color.set("#b0b4d0"); this.hemi.groundColor.set("#5a5040"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    this.scene.add(this.fireL, this.flashL, this.moon, this.moon.target); this.flashL.position.set(10, 30, 10); this.moon.position.set(20, 25, 15);
    const R = this.root;
    const gt = noiseTex(5, [86, 92, 60], 0.5); gt.repeat.set(60, 60);
    const g = mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshStandardMaterial({ color: "#ffffff", map: gt, roughness: 1 }), [0, 0, 0]); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true; R.add(g);
    // the far bank across the river and dark hills
    const fb = mesh(new THREE.CircleGeometry(200, 48), new THREE.MeshStandardMaterial({ color: "#3a4030", roughness: 1 }), [215, 0.01, 0], false); fb.rotation.x = -Math.PI / 2; R.add(fb);
    const stoneM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(3, [128, 124, 118], 0.55), roughness: 0.95 }); this.stoneM = stoneM;
    for (let i = 0; i < 40; i++) { const a = hash(i * 2.3) * 6.28, r = 3 + 12 * hash(i * 4.1), x = r * Math.cos(a); if (x > BANK_X - 0.3 && x < 15) continue; const st = mesh(new THREE.DodecahedronGeometry(0.08 + 0.12 * hash(i), 0), stoneM, [x, 0.03, r * Math.sin(a)]); st.scale.y = 0.6; R.add(st); }
    const grassM = M("#3a4a22", 1);
    for (let i = 0; i < 90; i++) { const a = hash(i * 7.1) * 6.28, r = 2 + 16 * hash(i * 3.3), x = r * Math.cos(a); if (x > BANK_X - 0.2 && x < 15) continue; const gg = mesh(new THREE.ConeGeometry(0.06, 0.32, 5), grassM, [x, 0.14, r * Math.sin(a)], false); gg.rotation.z = (hash(i) - 0.5) * 0.5; R.add(gg); }
    // reeds along the bank
    for (let i = 0; i < 40; i++) { const z = -14 + i * 0.75 + 0.4 * hash(i); const rd = mesh(cyl(0.012, 0.02, 0.9 + 0.5 * hash(i * 3), 5), M("#4a5a2a", 1), [BANK_X - 0.15 + 0.3 * hash(i * 2), 0.5, z], false); rd.rotation.z = 0.15 * (hash(i * 5) - 0.5); R.add(rd); }
    // dark woods around, a forest on the far bank
    const treeM = M("#1a2418", 1), trunkM = M("#2a1c14", 1);
    for (let i = 0; i < 60; i++) { const a = hash(i * 9.7) * 6.28, r = 14 + 30 * hash(i * 5.9), x = r * Math.cos(a), z = r * Math.sin(a), s2 = 0.8 + 0.8 * hash(i * 2.2);
      if (x > 0 && x < 16) continue; const tg = new THREE.Group(); tg.position.set(x, 0, z); tg.scale.setScalar(s2); tg.add(mesh(cyl(0.18, 0.25, 2.4, 8), trunkM, [0, 1.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.6, 4.2, 9), treeM, [0, 4.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.25, 3.2, 9), treeM, [0, 5.8, 0])); R.add(tg); }
    // ---- the river and the flood ----
    const wM = new THREE.MeshStandardMaterial({ color: "#5a7a90", roughness: 0.55, metalness: 0.0, emissive: "#22384a", emissiveIntensity: 0.6, transparent: true, opacity: 0.93 });
    this.river = mesh(new THREE.PlaneGeometry(10.5, 120), wM, [BANK_X + 5.25, 0.04, 0], false); this.river.rotation.x = -Math.PI / 2; this.river.receiveShadow = true; R.add(this.river);
    this.flood = mesh(new THREE.PlaneGeometry(200, 200), wM, [0, -1, 0], false); this.flood.rotation.x = -Math.PI / 2; R.add(this.flood);
    // ---- the village ----
    const hutWall = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(13, [150, 112, 78], 0.45), roughness: 0.95 });
    const thatch = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(17, [128, 100, 56], 0.6), roughness: 1 }), doorM = M("#140c06", 1), winM = M("#ffb050", 0.6, 1.6);
    HUTS.forEach(([x, z, sc], i) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(sc); h.rotation.y = 1.2 + 0.6 * hash(i * 3.3); R.add(h);
      h.add(mesh(cyl(1.2, 1.25, 1.5, 22), hutWall, [0, 0.75, 0])); h.add(mesh(new THREE.ConeGeometry(1.7, 1.6, 22), thatch, [0, 2.25, 0])); h.add(mesh(cyl(1.27, 1.27, 0.08, 22), M("#5a4426", 1), [0, 1.48, 0]));
      h.add(mesh(box(0.6, 1.05, 0.12), doorM, [0, 0.52, 1.2])); h.add(mesh(box(0.46, 0.9, 0.04), winM, [0, 0.48, 1.27], false)); });
    // ---- the big tree: trunk (low part = the future dugout), top + crown; a stump stays ----
    this.woodM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: woodTex(), roughness: 0.9 }); this.woodM.color.set("#8a6a4a");
    const barkM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(23, [92, 70, 52], 0.6), roughness: 1 });
    this.tree.position.set(...TREE); R.add(this.tree);
    this.trunkLow = mesh(cyl(LOG_R, LOG_R * 1.04, LOG_L, 22), barkM, [0, 0.3 + LOG_L / 2, 0]); this.tree.add(this.trunkLow);
    this.tree.add(mesh(cyl(LOG_R * 0.6, LOG_R, TR_H - LOG_L - 0.3, 18), barkM, [0, 0.3 + LOG_L + (TR_H - LOG_L - 0.3) / 2, 0]));
    const leafM = M("#2a4a22", 1), leaf2 = M("#3a5a2a", 1);
    for (let i = 0; i < 14; i++) { const a = hash(i * 3.1) * 6.28, r = 0.4 + 1.3 * hash(i * 1.7), y = TR_H - 0.8 + 2.4 * hash(i * 4.3); const l = mesh(new THREE.DodecahedronGeometry(0.8 + 0.5 * hash(i * 2.9), 1), i % 2 ? leafM : leaf2, [r * Math.cos(a), y, r * Math.sin(a)]); this.tree.add(l); }
    for (let i = 0; i < 4; i++) { const b = mesh(cyl(0.06, 0.1, 1.6, 8), barkM, [0, TR_H - 1.2 + i * 0.3, 0]); b.rotation.set(0.9, i * 1.6, 0); b.position.x += 0.5 * Math.cos(i * 1.6); b.position.z += 0.5 * Math.sin(i * 1.6); this.tree.add(b); }
    this.notch = mesh(box(0.2, 0.22, 0.5), this.charM, [-LOG_R + 0.05, 0.95, 0]); this.tree.add(this.notch);
    const stump = this.grp("stump", TREE); stump.add(mesh(cyl(LOG_R, LOG_R * 1.06, 0.3, 22), barkM, [0, 0.15, 0])); const top = mesh(new THREE.CircleGeometry(LOG_R, 22), M("#d8b080", 0.8), [0, 0.301, 0]); top.rotation.x = -Math.PI / 2; stump.add(top);
    // ---- rollers ----
    for (let i = 0; i < 3; i++) { const r = mesh(cyl(0.12, 0.12, 1.3, 12), barkM); r.rotation.x = Math.PI / 2; R.add(r); this.rollers.push(r); }
    // ---- the dugout (hull variants by depth step), coals, crack, puddle, resin; the outrigger ----
    R.add(this.boat);
    for (let k = 0; k <= 8; k++) { const h = hullGeo(k / 8, this.woodM, this.charM); h.visible = false; this.boat.add(h); this.hulls.push(h); }
    for (let i = 0; i < 18; i++) { const c = mesh(new THREE.DodecahedronGeometry(0.05 + 0.03 * hash(i), 0), this.hot); c.position.set(-1.6 + 3.2 * (i / 17), 0, 0.12 * (hash(i * 3) - 0.5)); this.boat.add(c); this.coals.push(c); }
    this.crack = new THREE.Group(); this.crack.position.set(0.6, 0, 0.03); this.boat.add(this.crack);
    { const cm = M("#050302", 1); let x = -0.3, z = 0; for (let i = 0; i < 7; i++) { const nx = x + 0.09, nz = (i % 2 ? 1 : -1) * 0.03 * (0.5 + hash(i * 3)); const seg = mesh(box(Math.hypot(nx - x, nz - z) + 0.01, 0.012, 0.022 - 0.002 * Math.abs(i - 3)), cm, [(x + nx) / 2, 0, (z + nz) / 2], false); seg.rotation.y = -Math.atan2(nz - z, nx - x); this.crack.add(seg); x = nx; z = nz; } }
    this.puddle = mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshStandardMaterial({ color: "#7a9cb4", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.6 }), [0.6, 0, 0.03], false); this.puddle.rotation.x = -Math.PI / 2; this.boat.add(this.puddle);
    this.resin = mesh(box(0.55, 0.025, 0.08), M("#ff9a2a", 0.4, 2), [0.6, 0, 0.03]); this.resin.rotation.y = 0.4; this.boat.add(this.resin);
    this.boat.add(this.outr); const ol = mesh(cyl(0.13, 0.12, 3.0, 12), barkM, [0, 0, -1.25]); ol.rotation.z = Math.PI / 2; this.outr.add(ol);
    for (const x of [-0.9, 0.9]) { const p = mesh(cyl(0.035, 0.035, 1.5, 6), this.woodM, [x, LOG_R * 0.75, -0.62]); p.rotation.x = Math.PI / 2 - 0.25; this.outr.add(p); this.outr.add(mesh(cyl(0.05, 0.05, 0.08, 8), M("#c8a870", 0.9), [x, 0.08, -1.25])); }
    // ---- rain ----
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(1600 * 6), 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: "#c8d4e8", transparent: true, opacity: 0.4 })); this.rain.frustumCulled = false; R.add(this.rain);
  }
  grp(k: string, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; this.root.add(g); return g; }
  wp(ob: THREE.Object3D, l: V3 = [0, 0, 0]): V3 { const v = ob.localToWorld(new THREE.Vector3(...l)); return [v.x, v.y, v.z]; }

  // ---------------- people ----------------
  vill(p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string } = {}, pitch = 0): Figure {
    const fig = this.act("v", VILL, p, ry, pose, ph, { ...a, pitch }); fig.rotation.z = 0; this.fig = fig;
    if (!fig.userData.tools) this.makeTools(fig);
    fig.updateMatrixWorld(true); return fig;
  }
  makeTools(fig: Figure) {
    const P = fig.userData.parts as { hand: THREE.Group }, ironM = new THREE.MeshStandardMaterial({ color: "#8a8a90", roughness: 0.35, metalness: 0.6 }), handleM = M("#6a4a2a", 0.8);
    const axe = new THREE.Group(); const ah = mesh(cyl(0.018, 0.022, 0.7, 8), handleM, [0, 0, 0.28]); ah.rotation.x = Math.PI / 2; axe.add(ah); axe.add(mesh(box(0.03, 0.16, 0.12), ironM, [0, 0.05, 0.6])); axe.add(mesh(box(0.032, 0.2, 0.03), M("#c8c8d0", 0.25), [0, 0.06, 0.67]));
    const scr = new THREE.Group(); const sh2 = mesh(cyl(0.016, 0.018, 0.5, 6), handleM, [0, 0, 0.2]); sh2.rotation.x = Math.PI / 2; scr.add(sh2); scr.add(mesh(box(0.1, 0.02, 0.08), this.stoneM, [0, 0, 0.46]));
    const pad = new THREE.Group(); const ps = mesh(cyl(0.02, 0.025, 1.2, 6), handleM, [0, 0, 0.25]); ps.rotation.x = Math.PI / 2; pad.add(ps); const bl = mesh(box(0.16, 0.025, 0.42), this.woodM, [0, 0, 0.98]); bl.name = "blade"; pad.add(bl);
    for (let i = 0; i < 3; i++) { const tw = mesh(cyl(0.008, 0.012, 0.3, 5), handleM, [0.05 * (i - 1), 0.04, 0.8 + 0.1 * i]); tw.rotation.set(Math.PI / 2, 0, 0.6 * (i - 1)); tw.name = "twig"; pad.add(tw); }
    const knife = new THREE.Group(); knife.add(mesh(box(0.02, 0.03, 0.12), this.stoneM, [0, 0, 0.08]));
    P.hand.add(axe, scr, pad, knife); this.tools = { axe, scr, pad, knife }; fig.userData.tools = true;
  }
  fam(i: number, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string } = {}) {
    const fg = this.act(`fam${i}`, FAM[i], p, ry, pose, ph, a); fg.scale.setScalar([1, 0.7, 0.55][i]); fg.rotation.z = 0; return fg;
  }
  solve(set: (a: number) => void, probe: () => V3, y: number, lo: number, hi: number, n = 24) {
    let best = lo, be = 1e9; for (let i = 0; i <= n; i++) { const a = lerp(lo, hi, i / n); set(a); const e = Math.abs(probe()[1] - y); if (e < be) { be = e; best = a; } } return best;
  }
  fit(fig: Figure, probe: () => V3, tgt: V3) { const q = probe(); fig.position.x += tgt[0] - q[0]; fig.position.z += tgt[2] - q[2]; fig.updateMatrixWorld(true); return [fig.position.x, fig.position.y, fig.position.z] as V3; }
  /** a point on the boat (local, x along the hull) in the world */
  bp(l: V3): V3 { return this.wp(this.boat, l); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    if (!this.fig) this.vill(V0, 0, "stand", 0);
    Object.values(this.tools).forEach((t) => (t.visible = false));
    // ---- sky: stormy dusk -> night; lightning ----
    const nk = E(f, T.night - 6, T.night + 20); const sky = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), nk);
    const flashes = [T.night + 8, T.over + 24, T.hands + 30, T.under + 12], fl = Math.max(0, ...flashes.map((t) => (f >= t && f < t + 5 ? [1, 0.4, 0.9, 0.3, 0.1][f - t] : 0)));
    this.skyMat.uniforms.top.value.copy(sky(STORM.top, NIGHT.top)).lerp(new THREE.Color("#8a9ad8"), 0.5 * fl); this.skyMat.uniforms.hor.value.copy(sky(STORM.hor, NIGHT.hor)).lerp(new THREE.Color("#c8d4ff"), 0.6 * fl);
    this.sun.intensity = lerp(1.7, 0.0, nk); this.hemi.intensity = lerp(1.25, 1.3, nk); this.hemi.color.set(nk > 0.5 ? "#7a90d0" : "#b0b4d0"); this.moon.intensity = 2.2 * nk; this.flashL.intensity = 0.8 + 3 * fl;
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(sky("#7a6a70", "#1e2a40"));
    // ---- water ----
    const W = waterY(f), fy = floodY(f); this.river.position.y = riverY(f); this.flood.visible = fy > 0; this.flood.position.y = fy; const fe = floodEdge(f); this.flood.position.x = fe + 100;
    if (fy > 0 && f < T.under) for (let i = 0; i < 90; i++) { const z = -16 + 32 * (i / 89), wob = 0.25 * Math.sin(z * 1.3 + f * 0.2); this.puffs.put([fe + wob + 0.15 * hash(i + Math.floor(f / 3)), fy + 0.03, z], 0.3, "#e8f0f6", 0.75); this.puffs.put([fe + wob + 0.5, fy + 0.04, z + 0.2], 0.2, "#cfe0ea", 0.5); }
    const speed = 0.16 + 0.06 * nk;
    for (let i = 0; i < 160; i++) { const x = BANK_X + 0.3 + 9.5 * hash(i * 1.3), z = 30 - (((hash(i * 2.9) * 60 + f * speed * (0.7 + 0.6 * hash(i))) % 60)); this.puffs.put([x, W + 0.02 + 0.04 * Math.sin(f * 0.3 + i), z], 0.16 + 0.12 * hash(i * 4), "#c8d4dc", 0.35); }
    // churning: whitecaps and spray along the near bank, rolling waves
    if (f < T.night) for (let j = 0; j < 10; j++) this.puffs.column(f, { at: [BANK_X + 0.3 + 0.9 * (j % 5), W, 5 - 1.6 * j], t0: 0, k: 20, life: 18, rise: 0.4, spread: 1.4, size: [0.18, 0.55], col: "#eef4f6", op: 0.85, seed: 50 + j, drift: [0, 0, -1.6] });
    // ---- rain: thin streaks around the view ----
    { const pos = (this.rain.geometry.getAttribute("position") as THREE.BufferAttribute), c = camAt(this, f).c, n = Math.round(lerp(500, 1600, nk));
      for (let i = 0; i < 1600; i++) { if (i >= n) { pos.setXYZ(i * 2, 0, -50, 0); pos.setXYZ(i * 2 + 1, 0, -50, 0); continue; }
        const x = c[0] + (hash(i * 1.1) - 0.5) * 16, z = c[2] + (hash(i * 2.3) - 0.5) * 16, y = c[1] - 2 + ((hash(i * 3.7) * 10 - f * 0.55) % 10 + 10) % 10;
        pos.setXYZ(i * 2, x, y, z); pos.setXYZ(i * 2 + 1, x + 0.06, y + 0.4, z + 0.03); }
      pos.needsUpdate = true; (this.rain.material as THREE.LineBasicMaterial).opacity = lerp(0.22, 0.5, nk); }
    // ---- the tree: notch, fall ----
    const [f0, f1] = FALL(); const fk = E(f, f0, f1), fall = fk * fk;
    this.tree.visible = f < T.roll; this.tree.rotation.z = (PI / 2 - 0.02) * fall; this.tree.position.y = LOG_R * fall;
    this.trunkLow.visible = f < f1 + 2; this.P.stump.visible = f >= f1;
    const nh = f >= T.chop ? Math.min(1, (f - T.chop) / (T.down - T.chop + 4)) : 0; this.notch.visible = nh > 0.05 && f < f1; this.notch.scale.set(0.3 + nh, 0.4 + 0.6 * nh, 0.4 + 0.6 * nh);
    if (f >= f1 && f < f1 + 40) for (let j = 0; j < 4; j++) this.puffs.column(f, { at: [TREE[0] - 1 - 1.6 * j, 0.2, TREE[2]], t0: f1, t1: f1 + 4, k: 30, life: 36, rise: 1.2, spread: 2.4, size: [0.5, 1.6], col: "#c8b498", op: 0.9, seed: 5 + j });
    // ---- the dugout ----
    const B = boatAt(f), d = depth(f), onShow = f >= f1 + 2;
    this.boat.visible = onShow; this.boat.position.set(...B.p); this.boat.rotation.order = "YXZ"; this.boat.rotation.set(B.rx, B.ry, B.rz);
    const clean = f >= T.floats; if ((this.charM.map !== null) !== clean) { this.charM.map = clean ? this.woodM.map : null; this.charM.needsUpdate = true; } this.charM.color.set(clean ? "#9a7650" : "#1c1614");
    const hk = Math.min(8, Math.round(d * 8)); this.hulls.forEach((h, i) => (h.visible = i === hk)); this.boat.updateMatrixWorld(true); this.boatW = [B.p[0], B.p[1], B.p[2]];
    const fl0 = d < 0.02 ? LOG_R : lerp(LOG_R * (1 - 0.35 * cl(d * 3)), -LOG_R + 0.1, d);
    // coals glowing along the hollow while it burns
    const burning = f >= T.burn - 4 && f < T.floats - 6; this.coals.forEach((c, i) => { c.visible = burning && ((f < T.scrape) || (Math.floor((f - T.scrape) / 26) % 2 === 0 ? i % 2 === 0 : i % 3 === 0)); c.position.y = fl0 + 0.04; });
    this.hot.emissiveIntensity = 1.6 + 0.6 * Math.sin(f * 0.4); this.fireL.intensity = burning ? 3 + Math.sin(f * 0.7) : 0; this.fireL.position.set(LOGB[0], LOGB[1] + 0.7, LOGB[2]);
    if (burning) { this.puffs.column(f, { at: [LOGB[0], LOGB[1] + 0.2, LOGB[2]], t0: T.burn - 4, k: 30, life: 40, rise: 1.8, spread: 2.6, size: [0.2, 0.7], col: "#4a4644", op: 0.5, seed: 9 });
      this.glowP.column(f, { at: [LOGB[0], LOGB[1] + 0.15, LOGB[2]], t0: T.burn - 4, k: 30, life: 14, rise: 0.4, spread: 2.8, size: [0.08, 0.03], col: "#ffb040", op: 1, seed: 10 }); }
    // crack, leak, resin
    this.crack.visible = f >= T.steady && d > 0.9; this.crack.position.y = fl0 + 0.012;
    const leak = f >= T.seeps - 4 ? E(f, T.seeps - 4, T.plug + 10) : 0, plugged = E(f, T.plug + 14, T.plug + 34);
    this.puddle.visible = leak > 0.02 && f < T.night; this.puddle.position.y = fl0 + 0.02 + 0.03 * leak; this.puddle.scale.set(0.3 + 1.1 * leak, 0.15 + 0.3 * leak, 1); this.puddle.position.x = 0.45; this.crack.position.y = fl0 + 0.03; this.crack.scale.set(0.9, 0.6, 0.3); this.crackW = this.bp([0.6, fl0, 0.03]);
    if (leak > 0 && plugged < 1) { const op = 1 - plugged;
      for (let j = 0; j < 4; j++) { const cp = this.bp([0.42 + 0.12 * j, fl0 + 0.02, 0.03 + 0.02 * Math.sin(j * 2)]); const ht = (0.1 + 0.06 * Math.sin(f * 0.9 + j)) * op;
        for (let q = 0; q < 6; q++) { const u = q / 5; this.glowP.put([cp[0] + 0.03 * u, cp[1] + ht * Math.sin(Math.PI * u * 0.9), cp[2]], 0.014, "#eaf8ff", 0.9 * op); }
        this.glowP.column(f, { at: cp, t0: T.seeps - 4, k: 10, life: 10, rise: 0.14, spread: 0.06, size: [0.014, 0.008], col: "#ffffff", op, seed: 21 + j }); } }
    this.resin.visible = f >= T.plug + 14 && f < T.night + 40; this.resin.position.y = fl0 + 0.016; (this.resin.material as THREE.MeshStandardMaterial).emissiveIntensity = 2 * (1 - E(f, T.plug + 40, T.night));
    this.outr.visible = f >= T.tie + 10; this.outr.scale.setScalar(Math.max(1e-3, pop(f, T.tie + 10, 12)));
    // ---- rollers under the log while it is rolled ----
    this.rollers.forEach((r, i) => { r.visible = f >= T.heavy && f < T.sinks + 20; const b0 = TREE[0] - 0.3 - LOG_L / 2, bx = f < T.roll ? b0 : f < T.sinks ? B.p[0] : 2.6; const x = b0 + (bx - b0) / 2 + [-1.4, 0, 1.4][i]; r.position.set(x, 0.12, TREE[2]); r.rotation.set(Math.PI / 2, 0, 0); r.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -x / 0.12); });
    // splashes
    const splash = (t: number, at: V3, n = 50) => { if (f >= t && f < t + 26) { this.puffs.column(f, { at, t0: t, t1: t + 4, k: n, life: 22, rise: 1.0, spread: 1.6, size: [0.1, 0.35], col: "#e8f0f4", op: 0.85, seed: t }); } };
    splash(T.sinks + 22, [5.4, W, -3.6], 40); splash(CAPS() + 6, [6.3, W, -3.0], 90); splash(CAPS() + 14, [6.2, W, -2.9], 60); splash(T.floats - 4, [6.4, W, -3.6], 30);

    this.people(f, B, fl0);
    this.finish();
    return this.cam(camAt(this, f));
  }

  people(f: number, B: { p: V3; ry: number }, fl0: number) {
    const PI = Math.PI, W = waterY(f), tl = this.tools;
    const show = (k: string, b: number) => { const t = tl[k]; t.visible = true; t.rotation.x = b; return t; };
    const seat = (x: number) => this.bp([x, fl0, 0]);
    if (f < T.tree) this.vill(V0, PI / 2 + 0.35, "stand", f * 0.2, { face: "frown" });
    else if (f < T.chop) { // walks up and lays a hand on the trunk
      this.vill([TREE[0] + 0.85, 0, TREE[2] + 0.3], -1.93, "stand", f * 0.2, { armR: -1.45, armL: -0.1 });
    } else if (f < FALL()[0]) { // chop: overhead swings into the notch
      const per = 12, u = ((f - T.chop) % per) / per, lift = u < 0.6 ? E(u, 0, 0.6) : 1 - E(u, 0.6, 0.8);
      const head = () => this.wp(tl.axe, [0, 0.05, 0.62]), b = 1.4, p0: V3 = [TREE[0] - 1.25, 0, TREE[2] + 0.1], tgt: V3 = [TREE[0] - LOG_R, 0.95, TREE[2]];
      show("axe", b); const as = this.solve((x) => this.vill(p0, PI / 2, "stand", 0, { armR: x, armL: x }), head, tgt[1], -2.0, -0.3);
      const fig = this.vill(p0, PI / 2, "stand", 0, { armR: as, armL: as }); const pos = this.fit(fig, head, tgt);
      this.vill(pos, PI / 2, "stand", 0, { armR: as - 1.4 * lift, armL: as - 1.4 * lift, face: "frown" });
      const hit = T.chop + Math.floor((f - T.chop) / per) * per + Math.round(per * 0.8); if (f >= hit && f < hit + 14) this.puffs.column(f, { at: tgt, t0: hit, t1: hit + 2, k: 14, life: 14, rise: 0.5, spread: 1.0, size: [0.05, 0.03], col: "#e0c090", op: 1, seed: hit });
    } else if (f < T.heavy) { const k = E(f, FALL()[0], FALL()[0] + 18); this.vill([lerp(TREE[0] - 1.25, TREE[0] + 0.9, k), 0, lerp(TREE[2] + 0.1, TREE[2] - 1.6, k)], k < 1 ? 2.6 : -2.0, k < 1 ? "walk" : "shock", f * 0.35, { face: "o" }); }
    else if (f < T.roll) { // tries to lift the end: strains, nothing moves
      const tr = 0.15 * Math.sin(f * 1.3); this.vill([TREE[0] - 0.3 + 0.7, 0, TREE[2] + 0.05], -PI / 2, "dig", 0.3 + tr, { armR: -0.9 + tr, armL: -0.9 - tr, face: "frown" }, 0.25);
    } else if (f < T.sinks) { // pushes the log along on the rollers
      const rear = this.bp([-LOG_L / 2, 0, 0]); this.vill([rear[0] - 0.75, 0, rear[2] + 0.05], PI / 2, "walk", f * 0.3, { armR: -1.35, armL: -1.35 }, 0.25);
    } else if (f < T.hollow) this.vill([BANK_X - 0.8, 0, -2.2], 2.3, "shock", f * 0.2, { face: "o" });
    else if (f < T.burn) { // the axe: tiny chips, far too slow
      const per = 16, u = ((f - T.hollow) % per) / per, lift = u < 0.6 ? E(u, 0, 0.6) : 1 - E(u, 0.6, 0.8); show("axe", 1.9);
      this.vill([LOGB[0] - 0.2, 0, LOGB[2] + 1.0], PI, "stand", 0, { armR: -1.3 - 1.2 * lift, armL: -1.3 - 1.2 * lift, face: f > T.slow ? "frown" : "calm" }, 0.15);
      const hit = T.hollow + Math.floor((f - T.hollow) / per) * per + Math.round(per * 0.8); if (f >= hit && f < hit + 10) this.puffs.column(f, { at: [LOGB[0] - 0.2, LOG_R * 2, LOGB[2]], t0: hit, t1: hit + 2, k: 5, life: 10, rise: 0.25, spread: 0.3, size: [0.04, 0.02], col: "#e0c090", op: 1, seed: hit });
    } else if (f < T.scrape) this.vill([LOGB[0] - 0.6, 0, LOGB[2] + 1.1], PI - 0.3, "kneel", f * 0.2, { armR: -0.9, armL: -0.5 });
    else if (f < T.floats) { // scrapes the charcoal out
      const sc = Math.sin(f * 0.5); show("scr", 1.4);
      this.vill([LOGB[0] + 0.3 * sc, 0, LOGB[2] + 0.95], PI, "kneel", f * 0.2, { armR: -1.0 + 0.15 * sc, armL: -0.6 }, 0.35);
    } else if (f < T.climb - 14) this.vill([BANK_X - 0.7, 0, -2.6], 2.0, "cheer", f * 0.3, { face: "grin" });
    else if (f < CAPS() + 22) { // steps into the dugout, it rolls over and tips him into the river
      const k = E(f, T.climb - 14, T.climb + 2), st = seat(-0.2), cap = E(f, CAPS(), CAPS() + 18), fall = E(f, CAPS() + 8, CAPS() + 22);
      const fg = this.vill([lerp(BANK_X - 0.3, st[0], k), lerp(0, st[1], k) - 1.1 * fall, lerp(-3.6, st[2], k) + 0.7 * fall], PI / 2, k < 1 ? "walk" : cap > 0 ? "shock" : "stand", f * 0.3, { armL: -1.2, armR: -1.2, face: cap > 0 ? "o" : "calm" });
      fg.rotation.z = Math.min(PI * cap, 1.75);
    } else if (f < T.tie) { // ... and comes up in the water
      this.vill([6.2, W - 1.2, -2.9], PI, "shock", f * 0.3, { face: "o" });
    } else if (f < T.steady) { // ties the second log on, from the shallows
      const tie = Math.sin(f * 0.6); this.vill([5.4, W - 0.55, -5.0], 0.4, "stir", f * 0.6 + tie, { face: "calm" });
    } else if (f < T.seeps - 6) this.vill(seat(-1.0), PI / 2 + B.ry, "sit", f * 0.2, { face: "smile" });
    else if (f < T.plug - 4) { const fg = this.vill(seat(-0.05), PI / 2 + B.ry, "kneel", f * 0.2, { face: "frown", armR: -0.5, armL: -0.4 }, 0.15); const P = fg.userData.parts as { head: THREE.Group }; P.head.rotation.x = 0.35; }
    else if (f < T.night) this.vill(seat(-0.6), PI / 2 + B.ry, "sit", f * 0.2, { armR: -0.9, armL: -0.4, held: "pot" }, 0.2);
    else if (f < T.hands) this.vill(seat(-1.0), PI / 2 + B.ry, "sit", f * 0.2, { face: "frown" });
    else if (f < T.carve - 8) { // paddles with his hands: nothing happens
      const sw2 = Math.sin(f * 0.45); const fg = this.vill(seat(-0.8), PI / 2 + B.ry, "sit", f * 0.2, { armR: -0.4 + 0.5 * sw2, armL: -0.4 + 0.5 * sw2, face: "frown" }, 0.3); void fg;
      const hp = this.bp([-0.6, 0, 0.6]); if (sw2 > 0.6) this.puffs.column(f, { at: [hp[0], W + 0.02, hp[2]], t0: f - 2, t1: f, k: 6, life: 8, rise: 0.25, spread: 0.4, size: [0.06, 0.12], col: "#e8f0f4", op: 0.8, seed: Math.floor(f / 14) });
    } else if (f < T.under) { // carves a paddle from a branch
      const k = E(f, T.carve, T.under - 10); const p = show("pad", 0.4); p.getObjectByName("blade")!.scale.set(Math.max(0.05, k), 1, Math.max(0.2, k));
      p.children.filter((c) => c.name === "twig").forEach((c) => (c.visible = k < 0.5)); show("knife", 1.2);
      this.vill(seat(-0.8), PI / 2 + B.ry, "sit", f * 0.2, { armR: -0.9, armL: -0.9 + 0.12 * Math.sin(f * 0.8), face: "calm" });
      if ((f - T.carve) % 10 < 6 && f >= T.carve) { const hp = this.wp(this.tools.pad, [0, 0, 0.85]); this.puffs.column(f, { at: hp, t0: T.carve + Math.floor((f - T.carve) / 10) * 10, t1: T.carve + Math.floor((f - T.carve) / 10) * 10 + 2, k: 5, life: 10, rise: 0.2, spread: 0.3, size: [0.03, 0.02], col: "#e0c090", op: 1, seed: f }); }
    } else { // paddles away with the family aboard
      const ps = Math.sin(f * 0.25); show("pad", 1.6);
      this.vill(seat(-1.3), PI / 2 + B.ry, "sit", f * 0.2, { armR: -1.3 + 0.5 * ps, armL: -1.3 + 0.5 * ps, face: "calm" }, 0.15 * ps);
      [-0.3, 0.45, 1.15].forEach((x, i) => this.fam(i, seat(x), PI / 2 + B.ry + (i ? 0.2 : 0), "sit", f * 0.2 + i, { face: i === 2 ? "o" : "calm", armL: i === 1 ? -0.8 : undefined }));
    }
    this.handW = this.wp((this.fig!.userData.parts as { hand: THREE.Group }).hand);
  }
  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), Math.max(0.12, waterY(this.frameF) + 0.15, c[1] + oo.d * Math.sin(el)), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 30, c[1] + 10, c[2] - 24); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    const bk = new THREE.Vector3(c[0] - pos[0], 0, c[2] - pos[2]).normalize(); this.moon.position.set(c[0] + 10 * bk.x, c[1] + 9, c[2] + 10 * bk.z); this.moon.target.position.set(...c); this.moon.target.updateMatrixWorld();
    return { pos, look: c, fov: oo.fov ?? 40 }; }
  frameF = 0;
}
