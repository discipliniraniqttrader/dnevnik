// History Reloaded "Minus 30 tonight. You only have branches" (lean-to + reflector fire), toon look of hr_fire_fungus.
// Remake of the iterative "fix -> new problem -> fix" reference: snow steals heat -> bough bed; wind -> lean-to roof against a fallen tree;
// open front -> fire; heat flies off -> green-log reflector wall; cold through the roof -> snow on top; -30 outside, +10 in bed.
import * as THREE from "three";
import words from "../../../data/hr_lean_to_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const LTW = words.words as Word[];
export const LT_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(LTW, LT_FRAMES);
export const T = { bed: s(1), bedok: s(1) + 25, wind: s(2), poles: s(3), cover: s(4), open: s(5), fire: s(6), flies: s(7), wall: s(8), back: s(9), roof: s(10), shovel: s(11), traps: s(12), plus: s(13), sleep: s(14), end: LT_FRAMES };
export const LT_FAILS = () => [T.wind + 20, T.open + 20, T.flies + 20, T.roof + 10];
export const LT_KEYS = ["minus", "thirty", "snow", "tonight", "wake", "spruce", "branches", "bed", "heat", "wind", "poles", "fallen", "tree", "blocked", "open", "freezing",
  "fire", "warm", "half", "forest", "green", "logs", "wall", "back", "shelter", "cold", "roof", "shovel", "traps", "air", "plus", "ten", "sleep", "night"];
export const ltTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: T.bed, text: "MINUS 30°", col: "#6ab8ff", size: 92, stamp: true },
  { a: T.back + 6, b: T.roof, text: "REFLECTOR WALL", col: "#ffd21e", size: 80, stamp: true },
  { a: T.sleep + 2, b: T.end, text: "MINUS 30 → PLUS 10", col: "#ffb030", size: 86, stamp: true },
];

// layout: the shelter opens to +z; fallen trunk (the ridge) along x at z=RZ, height RH; poles slope back to the ground at z=BZ
const RZ = 0.35, RH = 1.7, BZ = -1.6, FIRE: V3 = [0, 0, 1.35], WALLZ = 2.25;
const BED: V3 = [0, 0, -0.35];

type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [-2.9, 1.15, 1.6], [-0.75, 0.45, -0.35], 44, [-0.7, 1.9, 3.9], [0.0, 0.6, -0.35], 50),         // A1. face close-up, frost and breath -> pull wide
  sh(T.bed, [3.3, 1.35, 3.0], [-0.25, 0.45, -0.4], 50, [3.0, 1.25, 2.7], [-0.25, 0.4, -0.4], 50),                 // B. one low energetic beat: bed, then wind
  sh(T.poles, [4.6, 3.1, 5.8], [-0.3, 0.6, 0.0], 50, [4.3, 3.0, 5.4], [-0.3, 0.6, 0.1], 50),             // M. master build
  sh(T.roof, [3.5, 1.5, 2.8], [-0.3, 0.6, -0.5], 50, [3.3, 1.45, 2.65], [-0.1, 0.6, -0.5], 52),           // U. under the roof: cold hits him
  sh(T.shovel, [6.0, 2.3, -5.4], [1.3, 1.0, -1.9], 50, [5.7, 2.2, -5.1], [1.3, 1.0, -1.9], 50),          // S. shovelling snow on
  sh(T.traps, [4.6, 3.1, 5.8], [-0.3, 0.6, 0.0], 50),                                                     // M. warm air stays in
  sh(T.plus, [4.9, 3.2, 6.2], [-0.3, 0.6, 0.1], 50),                                                      // P. payoff, both tags
  sh(T.sleep + 16, [-2.0, 2.4, 2.4], [-0.6, 0.45, -0.35], 46, [-1.9, 2.3, 2.25], [-0.6, 0.45, -0.35], 44), // C. warm smiling face
]);
export const LT_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : LT_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

const HERO: PersonOpts = MAN(3, { tunic: "#7a3a2a", legs: "#3a3a4a", hat: "hood", hatCol: "#5a3a22", beard: "#2a1a10", belt: "#2a1a10" });

const n1 = vn(151), n2 = vn(152);
const snowFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.9 + 0.1 * h; return [228 * k, 236 * k, 252 * k, h]; };

export class LeanToStage extends HRStage {
  focus = 4; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  fireL = new THREE.PointLight("#ff8a30", 0, 9, 1.2); fillL = new THREE.PointLight("#9ab4ff", 0, 8, 1.2);
  bed: THREE.Mesh[] = []; poles: THREE.Group[] = []; flames: THREE.Mesh[] = []; fireLogs!: THREE.Group; wallLogs: THREE.Mesh[] = []; stakes: THREE.Mesh[] = []; snowRoof!: THREE.Mesh; arrows: THREE.Group[] = []; frost: THREE.Mesh[] = []; spark: THREE.Mesh[] = []; trunkG!: THREE.Group; snowL: THREE.Mesh[] = []; ring: THREE.Mesh[] = [];

  constructor() {
    super({ skyTop: "#04071a", skyHor: "#222c5a", sun: [-12, 14, -8], shadow: 14, sunI: 2.3 });
    this.sun.color.set("#a8c0ff"); this.hemi.color.set("#7a90d0"); this.hemi.intensity = 1.15; this.base.hemi = 1.15; this.scene.add(this.fireL); this.scene.add(this.fillL);
    const Rt = this.root;
    const sn = texPair("ltsnow", 512, snowFn, [30, 30], 2.5);
    { const g = new THREE.PlaneGeometry(300, 300, 60, 60); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(154);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 0.5 * (b(x * 0.1, z * 0.1) - 0.5) * cl((r - 8) / 10) + Math.max(0, (r - 40) * 0.15)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // spruce forest around
    const pineM = M("#1e4a32", 0.9), pineS = M("#eef4ff", 1);
    const pine = (x: number, z: number, h: number) => { Rt.add(mesh(cyl(0.12, 0.16, h * 0.3, 8), M("#4a3020"), [x, h * 0.15, z]));
      for (let k = 0; k < 4; k++) { const r = (1.3 - 0.27 * k) * h / 6, y = h * (0.25 + 0.18 * k); Rt.add(mesh(new THREE.ConeGeometry(r, h * 0.3, 9), pineM, [x, y + h * 0.15, z])); Rt.add(mesh(new THREE.ConeGeometry(r * 0.75, h * 0.12, 9), pineS, [x, y + h * 0.27, z])); } };
    for (let i = 0; i < 80; i++) { const a = hash(i * 3.7) * Math.PI * 2, r = 10 + 22 * hash(i * 5.3) ** 1.2; pine(r * Math.cos(a), r * Math.sin(a), 5 + 4 * hash(i)); }
    // stars
    for (let i = 0; i < 60; i++) { const a = hash(i * 1.1) * Math.PI * 2, e = 0.25 + 0.6 * hash(i * 2.3); const st = mesh(new THREE.SphereGeometry(0.6, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), [400 * Math.cos(a) * Math.cos(e), 400 * Math.sin(e), 400 * Math.sin(a) * Math.cos(e)], false); st.userData.toon = true; Rt.add(st); }
    for (let i = 0; i < 4; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 151), transparent: true, depthWrite: false, fog: false, color: "#5a6aa0", opacity: 0.6 }), [-120 + 80 * i, 50, -170], false); c.userData.toon = true; Rt.add(c); }
    // the fallen tree: a trunk resting on its root plate (left) and a rock (right) = the ridge
    { const TG = new THREE.Group(); Rt.add(TG); this.trunkG = TG; const tm = M("#5a4030", 1); const tr = mesh(cyl(0.22, 0.28, 5.2, 12), tm, [0.4, RH, RZ]); tr.rotation.z = Math.PI / 2; TG.add(tr);
      for (const x of [-2.0, 2.4]) { TG.add(mesh(cyl(0.07, 0.09, RH, 7), M("#5a4030", 1), [x, RH / 2 - 0.1, RZ])); for (const sd of [-1, 1]) { const fk = mesh(cyl(0.04, 0.05, 0.4, 6), M("#5a4030", 1), [x + sd * 0.08, RH - 0.05, RZ]); fk.rotation.z = -sd * 0.5; TG.add(fk); } }
      for (let k = 0; k < 5; k++) { const br = mesh(cyl(0.03, 0.05, 0.9, 5), tm, [2.9 - 0.15 * k, RH + 0.35, RZ + 0.1 * (k % 2 ? 1 : -1)]); br.rotation.set(0.5 * (k % 2 ? 1 : -1), 0, -0.4); TG.add(br); }
      // mid-ground spruces, drifts and sparkle for depth
      for (const [x, z, h] of [[-8.5, -2, 3.6], [-7, -8, 4], [-9, 2.5, 3.4], [-6.5, 7, 3.6], [-1, -11, 4.2], [-10, -5.5, 4]] as [number, number, number][]) pine(x, z, h);
      const dm = new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1 });
      for (let i = 0; i < 16; i++) { const a = hash(i * 9.1) * Math.PI * 2, r = 3.6 + 4.5 * hash(i * 3.3); const d = mesh(new THREE.SphereGeometry(1, 16, 10), dm, [r * Math.cos(a), -0.05, r * Math.sin(a)]); d.scale.set(1.2 + hash(i) * 1.2, 0.28 + 0.12 * hash(i * 7), 0.6 + 0.4 * hash(i * 5)); d.rotation.y = a; d.receiveShadow = true; d.userData.noInk = true; Rt.add(d); }
      for (let i = 0; i < 260; i++) { const a = hash(i * 4.7) * Math.PI * 2, r = 1.2 + 8 * hash(i * 6.1); const sp = mesh(new THREE.SphereGeometry(0.014, 4, 3), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [r * Math.cos(a), 0.03, r * Math.sin(a)], false); sp.userData.toon = true; sp.userData.noInk = true; Rt.add(sp); this.spark.push(sp); } }
    // the bough bed (several green slabs)
    for (let k = 0; k < 7; k++) { const b = mesh(new THREE.BoxGeometry(0.55, 0.08, 0.9), M(k % 2 ? "#2a6a3a" : "#3a7a46", 0.9), [-1.2 + 0.4 * k, 0.04 + 0.03 * (k % 3), BED[2]]); b.rotation.y = 0.2 * (hash(k) - 0.5); Rt.add(b); this.bed.push(b); }
    // the roof poles: from the ground at the back up to the trunk, each with a bough panel
    const L = Math.hypot(RH, RZ - BZ), ang = Math.atan2(RH, RZ - BZ);
    for (let k = 0; k < 9; k++) { const g = new THREE.Group(); const x = -1.6 + 0.4 * k; g.position.set(x, 0, BZ); g.rotation.x = Math.PI / 2 - ang; Rt.add(g);
      g.add(mesh(cyl(0.035, 0.045, L + 0.3, 6), M("#6a4a2e", 1), [0, (L + 0.3) / 2, 0]));
      const pan = mesh(new THREE.BoxGeometry(0.46, L, 0.07), M(k % 2 ? "#2a5a36" : "#346a40", 0.9), [0, L / 2, 0.06]); pan.userData.panel = true; g.add(pan); this.poles.push(g); }
    // snow layer over the roof
    { const sm = new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1, color: "#ffffff" }); const grp = new THREE.Group(); grp.position.set(0.0, RH / 2 + 0.1, (RZ + BZ) / 2 - 0.06); grp.rotation.x = Math.PI / 2 - ang; Rt.add(grp);
      for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(3.9 - 0.25 * k, L + 0.1 - 0.2 * k, 0.12), sm, [0, 0.05 * k, -0.1 - 0.12 * k]); b.castShadow = true; grp.add(b); this.snowL.push(b); }
      for (const y of [-L / 2 - 0.05, L / 2 - 0.1]) { const rl = mesh(new THREE.CapsuleGeometry(0.2, 3.4, 6, 14), sm, [0, y, -0.32]); rl.rotation.z = Math.PI / 2; rl.scale.set(1, 1, 0.75); grp.add(rl); this.snowL.push(rl); }
      this.snowRoof = grp as unknown as THREE.Mesh; }
    // the fire: ring of stones, logs, flames
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const st = mesh(new THREE.DodecahedronGeometry(0.11, 0), M("#6a6a74", 1), [FIRE[0] + 0.5 * Math.cos(a), 0.07, FIRE[2] + 0.4 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); this.ring.push(st); }
    { const g = new THREE.Group(); g.position.set(...FIRE); Rt.add(g); this.fireLogs = g; for (let k = 0; k < 4; k++) { const l = mesh(cyl(0.06, 0.07, 0.8, 8), M("#4a3020", 1), [0, 0.1, 0]); l.rotation.set(0, (k * Math.PI) / 4, Math.PI / 2 - 0.25); g.add(l); } }
    for (let k = 0; k < 9; k++) { const fl = mesh(new THREE.ConeGeometry(0.09, 0.5, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.6 }), [FIRE[0] + 0.16 * Math.cos(k * 2.4) * (k ? 1 : 0), 0.3, FIRE[2] + 0.1 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); }
    // the reflector wall: green logs stacked between stakes
    for (const x of [-1.05, 1.05]) for (const dz of [-0.12, 0.12]) { const st = mesh(cyl(0.04, 0.05, 1.2, 6), M("#6a4a2e", 1), [x, 0.6, WALLZ + dz]); Rt.add(st); this.stakes.push(st); }
    for (let k = 0; k < 5; k++) { const l = mesh(cyl(0.11, 0.12, 2.2, 10), M(k % 2 ? "#6a5a3a" : "#5a6a3a", 1), [0, 0.12 + 0.22 * k, WALLZ]); l.rotation.z = Math.PI / 2; Rt.add(l); this.wallLogs.push(l); }
    // heat arrows (orange), reused per beat
    for (let k = 0; k < 6; k++) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#ff8a1a", transparent: true, depthTest: true }); g.add(mesh(cyl(0.035, 0.035, 0.6, 8), m, [0, 0.3, 0], false)); const hd = mesh(new THREE.ConeGeometry(0.09, 0.2, 10), m, [0, 0.7, 0], false); g.add(hd); g.userData.toon = true; g.children.forEach((c) => (c.userData.toon = true)); Rt.add(g); this.arrows.push(g); }
    for (let i = 0; i < 46; i++) { const d = mesh(new THREE.SphereGeometry(0.012 + 0.012 * hash(i * 1.7), 6, 4), M("#ffffff", 0.6), [-0.62 + 0.3 * (hash(i * 2.9) - 0.5), 0.42 + 0.2 * hash(i * 3.7), BED[2] + 0.05 + 0.3 * (hash(i * 5.3) - 0.5)], false); d.userData.noInk = true; Rt.add(d); this.frost.push(d); }
    this.toon.apply(this.scene);
  }

  arrow(k: number, from: V3, to: V3, a: number, col = "#ff8a1a") { const g = this.arrows[k], d = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), Ln = d.length(); g.visible = a > 0.02; if (!g.visible) return;
    g.position.set(...from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.scale.set(1, Ln / 0.8, 1); g.children.forEach((c) => { const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial; m.opacity = a; m.color.set(col); }); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    // bed, roof, fire, wall, snow: built up beat by beat
    this.bed.forEach((b, k) => { const u = E(f, T.bed + k * 4, T.bed + k * 4 + 8); b.visible = u > 0.01; b.scale.setScalar(Math.max(1e-3, u)); b.rotation.z = f >= T.wind && f < T.poles ? 0.07 * Math.sin(f * 1.9 + k * 1.3) : 0; });
    this.poles.forEach((g, k) => { const t0 = T.poles + 6 + k * 6, u = E(f, t0, t0 + 8); g.visible = f >= t0; g.children[0].scale.y = Math.max(1e-3, u); g.children[1].visible = f >= T.cover + 4 + k * 5; });
    this.snowL.forEach((m, k) => { const t0 = T.shovel + 6 + (k < 3 ? k * 14 : 30 + (k - 3) * 8), u = E(f, t0, t0 + 10); m.visible = u > 0.01; if (k < 3) m.scale.z = Math.max(1e-3, u); else m.scale.set(Math.max(1e-3, u), Math.max(1e-3, u), 0.75 * Math.max(1e-3, u)); });
    const fireOn = f >= T.fire + 10 ? E(f, T.fire + 10, T.fire + 30) : 0; this.fireLogs.visible = f >= T.fire; this.ring.forEach((r) => (r.visible = f >= T.fire));
    this.flames.forEach((m, k) => { m.visible = fireOn > 0.01; const h = fireOn * (0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7)) * (k ? 0.8 : 1.3); m.scale.set(1, Math.max(1e-3, h), 1); m.position.y = 0.06 + 0.24 * h; });
    const wallU = (k: number) => E(f, T.wall + 10 + k * 14, T.wall + 18 + k * 14);
    this.stakes.forEach((s0) => (s0.visible = f >= T.wall + 4)); this.wallLogs.forEach((l, k) => { const u = wallU(k); l.visible = u > 0.01; l.position.y = 0.12 + 0.22 * k + 0.8 * (1 - u); });
    const wallOn = f >= T.back;
    this.fillL.position.set(0.4, 0.9, 1.4); this.fillL.intensity = f >= T.cover ? 6 : 2;
    this.fireL.position.set(FIRE[0], 0.9, FIRE[2] - 0.2); this.fireL.intensity = fireOn * (5 + Math.sin(f * 0.7)) * (wallOn ? 1.6 : 1);
    if (fireOn > 0.05) { this.puffs.column(f, { at: [FIRE[0], 0.9, FIRE[2]], t0: T.fire + 10, k: 12, life: 60, rise: 1.6, spread: 0.5, size: [0.15, 0.7], col: "#8a8a98", op: 0.4, seed: 53 });
      this.glowP.column(f, { at: [FIRE[0], 0.4, FIRE[2]], t0: T.fire + 10, k: 10, life: 22, rise: 1.2, spread: 0.3, size: [0.04, 0.015], col: "#ffb040", op: 1, seed: 51 }); }
    // wind before the roof: streaks blowing across the bed
    if (f >= T.wind && f < T.cover + 20) this.puffs.column(f, { at: [-3.5, 0.5, BED[2]], t0: T.wind, k: 30, life: 30, rise: 0, spread: 1.0, size: [0.04, 0.04], col: "#ffffff", op: 0.9, seed: 61, drift: [7, 0, 0.2] });
    if (f < T.bed + 10) this.puffs.column(f, { at: [0.8, 3, -0.3], t0: 0, k: 260, life: 40, rise: -3.0, spread: 4.5, size: [0.05, 0.05], col: "#ffffff", op: 0.95, seed: 81, drift: [3.5, 0, 0.6] });
    if (f >= T.shovel && f < T.traps) this.puffs.column(f, { at: [1.4, 1.3, -2.3], t0: T.shovel, k: 260, life: 26, rise: 4.6, spread: 0.3, size: [0.2, 0.2], col: "#e4ecff", op: 1, seed: 91, drift: [-3.0, -2.8, 1.2] }); if (f >= T.shovel + 8 && f < T.traps) this.puffs.column(f, { at: [0.4, 1.1, -0.9], t0: T.shovel + 8, k: 60, life: 18, rise: 0.8, spread: 1.4, size: [0.14, 0.14], col: "#ffffff", op: 0.9, seed: 93 });
    // frost breath while cold
    const cold = f < T.back || (f >= T.roof && f < T.traps);
    if (cold) for (let t = 0; t < f; t += f < T.bed ? 18 : 40) if (f - t < 22) this.puffs.column(f, { at: [-0.75, 0.42, BED[2] + 0.2], t0: t, t1: t + 6, k: 6, life: 22, rise: 0.25, spread: 0.15, size: [0.04, 0.2], col: "#ffffff", op: 0.6, seed: t });
    // cold creeping through the roof (blue specks drifting down through the boughs)
    if (f >= T.roof && f < T.shovel + 20) this.puffs.column(f, { at: [0, RH + 0.6, (RZ + BZ) / 2], t0: T.roof, k: 20, life: 40, rise: -1.2, spread: 1.6, size: [0.05, 0.05], col: "#9ad0ff", op: 0.9, seed: 71 });
    // heat arrows: fly off (before the wall) / bounce back (after)
    this.arrows.forEach((g) => (g.visible = false));
    if (f >= T.flies + 6 && f < T.wall) { const a = E(f, T.flies + 6, T.flies + 16); const p = (f * 0.02) % 1;
      this.arrow(0, [0, 0.6, FIRE[2] + 0.2], [0, 1.4 + 0.4 * p, FIRE[2] + 1.6 + 0.6 * p], a); this.arrow(1, [0.3, 0.6, FIRE[2] + 0.2], [1.4, 1.2 + 0.3 * p, FIRE[2] + 1.4 + 0.5 * p], a); this.arrow(2, [-0.3, 0.6, FIRE[2] + 0.2], [-1.4, 1.2 + 0.3 * p, FIRE[2] + 1.4 + 0.5 * p], a);
      this.arrow(3, [0, 0.5, FIRE[2] - 0.2], [0, 0.45, BED[2] + 0.5], a * 0.8); }
    if (f >= T.back + 6 && f < T.roof) { const a = E(f, T.back + 6, T.back + 16);
      this.arrow(0, [0, 0.6, FIRE[2] + 0.2], [0, 0.6, WALLZ - 0.2], a); this.arrow(1, [0.4, 0.6, WALLZ - 0.2], [0.5, 0.5, BED[2] + 0.6], a); this.arrow(2, [-0.4, 0.6, WALLZ - 0.2], [-0.5, 0.5, BED[2] + 0.6], a); this.arrow(3, [0, 0.5, FIRE[2] - 0.2], [0, 0.45, BED[2] + 0.5], a); }
    if (f >= T.wind + 4 && f < T.poles) { const a = E(f, T.wind + 4, T.wind + 12), p = (f * 0.05) % 1; for (let k = 0; k < 3; k++) this.arrow(k, [-2.6 + 1.2 * p, 0.35 + 0.25 * k, BED[2] - 0.5 + 0.3 * k], [-0.6 + 1.2 * p, 0.35 + 0.25 * k, BED[2] - 0.5 + 0.3 * k], a, "#5ab0ff");
      this.labels.push({ t: "WIND", col: "#2a7aff", p: [-1.6, 1.1, BED[2] - 0.4], a }); }
    if (f >= T.roof + 4 && f < T.shovel + 10) { const a = E(f, T.roof + 4, T.roof + 14), p = (f * 0.03) % 1; for (let k = 0; k < 3; k++) this.arrow(k, [-1.0 + k, 1.1 - 0.1 * p, -0.15], [-1.0 + k, 0.62 - 0.1 * p, -0.3], a, "#3a9aff");
      this.labels.push({ t: "COLD", col: "#2a7aff", p: [0.6, RH - 0.2, -0.6], a }); }
    if (f >= T.traps + 6 && f < T.plus) { const a = E(f, T.traps + 6, T.traps + 16); this.arrow(0, [-0.6, 0.4, BED[2]], [-0.6, 0.95, BED[2] - 0.35], a); this.arrow(1, [0.6, 0.4, BED[2]], [0.6, 0.95, BED[2] - 0.35], a);
      this.labels.push({ t: "WARM AIR STAYS IN", col: "#ff7a1a", p: [0, 1.3, BED[2] - 0.2], a }); }
    // temperature labels
    if (f < T.bed) this.labels.push({ t: "-30°", col: "#2a8aff", p: [-0.2, 0.75, BED[2] + 0.3], a: E(f, 4, 12) });
    if (f >= T.bedok && f < T.wind) this.labels.push({ t: "NO HEAT LOST TO SNOW", col: "#2a8a4a", p: [0.4, 0.35, BED[2] + 0.4], a: E(f, T.bedok, T.bedok + 8) });
    if (f >= T.plus) { if (f < T.sleep + 16) this.labels.push({ t: "-30° OUTSIDE", col: "#2a8aff", p: [1.7, 0.35, 2.7], a: E(f, T.plus, T.plus + 8) }); if (f >= T.plus + 10 && f < T.sleep + 16) this.labels.push({ t: "+10° IN BED", col: "#ff7a1a", p: [-0.3, 0.8, BED[2]], a: E(f, T.plus + 10, T.plus + 18) }); }
    this.frost.forEach((d, i) => { d.visible = f < T.bed && i < 46 * E(f, 0, 40); }); this.trunkG.visible = f >= T.poles;
    this.spark.forEach((sp, i) => (sp.visible = hash(i * 7.3 + Math.floor(f / 5) * 1.17) > 0.55));
    this.people(f);
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  lie(f: number, face: string, shiver: number) { const curl = f >= T.wind && f < T.poles; const fig = this.act("h", HERO, [0.85, 0.3 + (f >= T.bed + 20 ? 0.08 : 0), BED[2]], 0, curl ? "sit" : "stand", f * 0.3, { face, armL: curl ? -1.6 : -0.4, armR: curl ? -1.6 : -0.4 });
    if (curl) fig.rotation.x = 0.07 * Math.sin(f * 2.3);
    fig.rotation.z = PI2 + (f < T.bed || (f >= T.wind && f < T.poles) ? 0.09 : 0.03) * shiver * Math.sin(f * 1.7); fig.updateMatrixWorld(true); return fig; }

  people(f: number) {
    const PI = Math.PI;
    if (f < T.poles) { this.lie(f, f < T.bed ? "o" : f < T.wind ? "smile" : "o", f < T.bed || f >= T.wind ? 1 : 0); return; }
    if (f < T.cover) { const k = Math.max(0, Math.min(8, Math.floor((f - T.poles - 6) / 6))); this.act("h", HERO, [-1.6 + 0.4 * k, 0, 1.0], PI, "carry", f * 0.4, { face: "grin", armL: -2.4, armR: -2.4 }); return; }
    if (f < T.open) { const k = Math.max(0, Math.min(8, Math.floor((f - T.cover - 4) / 5))); this.act("h", HERO, [-1.6 + 0.4 * k, 0, 1.0], PI, "climb", f * 0.4, { face: "grin" }); return; }
    if (f < T.fire) { this.lie(f, "o", 1); return; }
    if (f < T.flies) { this.act("h", HERO, [-0.8, 0, FIRE[2]], PI / 2, "kneel", f * 0.4, { face: "grin" }); return; }
    if (f < T.wall) { this.lie(f, "frown", 0.5); return; }
    if (f < T.back) { this.act("h", HERO, [-1.7, 0, WALLZ + 0.35], PI / 2, "carry", f * 0.4, { face: "grin", held: "log" }); return; }
    if (f < T.shovel) { this.lie(f, f < T.roof ? "grin" : "o", f < T.roof ? 0 : 1); return; }
    if (f < T.traps) { const fig = this.act("h", HERO, [2.0, 0, -2.9], PI * 0.75, "dig", f * 0.45, { face: "grin", held: "shovel" });
      fig.traverse((o) => { const m = o as THREE.Mesh; const g = m.geometry as THREE.BoxGeometry | undefined; if (g && g.type === "BoxGeometry" && Math.abs(g.parameters.width - 0.2) < 1e-6 && Math.abs(g.parameters.height - 0.26) < 1e-6) { m.material = M("#d8a860", 1); m.scale.setScalar(1.7); } if (g && g.type === "CylinderGeometry" && Math.abs((g as unknown as THREE.CylinderGeometry).parameters.height - 0.9) < 1e-6) { m.material = M("#c08a4a", 1); m.scale.set(1.6, 1, 1.6); } }); return; }
    this.lie(f, "grin", 0);
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 10, 18, c[2] - 8); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
const PI2 = Math.PI / 2;
