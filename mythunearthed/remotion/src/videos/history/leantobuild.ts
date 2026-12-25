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
export const T = { bed: s(1), wind: s(2), poles: s(3), open: s(4), fire: s(5), flies: s(6), wall: s(7), back: s(8), roof: s(9), shovel: s(10), traps: s(11), plus: s(12), sleep: s(13), end: LT_FRAMES };
export const LT_FAILS = () => [T.wind + 20, T.open + 20, T.flies + 20, T.roof + 10];
export const LT_KEYS = ["minus", "thirty", "snow", "tonight", "wake", "spruce", "branches", "bed", "heat", "wind", "poles", "fallen", "tree", "blocked", "open", "freezing",
  "fire", "warm", "half", "forest", "green", "logs", "wall", "back", "shelter", "cold", "roof", "shovel", "traps", "air", "plus", "ten", "sleep", "night"];
export const ltTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: T.bed, text: "MINUS 30°", col: "#6ab8ff", size: 92, stamp: true },
  { a: T.back + 6, b: T.roof, text: "REFLECTOR WALL", col: "#ffd21e", size: 80, stamp: true },
  { a: T.plus + 6, b: T.end, text: "+10° IN BED", col: "#ffb030", size: 86, stamp: true },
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
  sh(0, [2.2, 1.3, 3.0], [0, 0.4, -0.35], 44, [1.9, 1.1, 2.5], [0, 0.35, -0.35], 42),   // 1. lying on the snow, frost
  sh(T.bed, [0.8, 1.3, 2.6], [0, 0.2, -0.35], 46),                                     // 2. the bough bed
  sh(T.wind, [-3.2, 1.2, 2.2], [0, 0.4, -0.35], 46),                                    // 3. the wind cuts through
  sh(T.poles, [3.6, 2.6, 3.6], [0, 0.8, -0.6], 46, [4.2, 3.0, 4.4], [0, 0.8, -0.6], 48), // 4. poles against the fallen tree
  sh(T.open, [2.4, 1.4, 4.6], [0, 0.6, -0.3], 46),                                     // 5. the open front
  sh(T.fire, [1.8, 1.3, 3.8], [0, 0.4, 0.6], 46),                                      // 6. fire at the opening
  sh(T.flies, [4.0, 2.6, 4.4], [0, 0.8, 1.2], 48),                                     // 7. half the heat flies off
  sh(T.wall, [-3.2, 2.0, 5.2], [0, 0.6, 1.4], 46),                                     // 8. green-log wall
  sh(T.back, [4.2, 3.4, 1.4], [0, 0.3, 0.8], 48),                                      // 9. the heat bounces back in
  sh(T.roof, [-2.6, 2.8, -3.8], [0, 0.8, -0.5], 46),                                   // 10. cold through the roof
  sh(T.shovel, [5.0, 3.4, -4.6], [0.6, 0.8, -0.6], 50),                                  // 11. snow on the roof
  sh(T.traps, [3.8, 1.3, -0.1], [0, 0.6, -0.4], 46),                                   // 12. the snow traps warm air
  sh(T.plus, [2.6, 1.6, 1.6], [0, 0.5, -0.3], 46),                                        // 13. -30 outside, +10 inside
  sh(T.sleep, [3.4, 2.8, 5.0], [0, 0.6, 0.2], 46, [4.0, 3.4, 6.2], [0, 0.7, 0.2], 48), // 14. sleep all night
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
  bed: THREE.Mesh[] = []; poles: THREE.Group[] = []; flames: THREE.Mesh[] = []; fireLogs!: THREE.Group; wallLogs: THREE.Mesh[] = []; stakes: THREE.Mesh[] = []; snowRoof!: THREE.Mesh; arrows: THREE.Group[] = [];

  constructor() {
    super({ skyTop: "#141c3c", skyHor: "#3a4272", sun: [-12, 14, -8], shadow: 14, sunI: 1.5 });
    this.sun.color.set("#a8c0ff"); this.hemi.color.set("#7a90d0"); this.hemi.intensity = 1.9; this.base.hemi = 1.9; this.scene.add(this.fireL); this.scene.add(this.fillL);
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
    { const tm = M("#5a4030", 1); const tr = mesh(cyl(0.22, 0.28, 5.2, 12), tm, [0.4, RH, RZ]); tr.rotation.z = Math.PI / 2; Rt.add(tr);
      for (const x of [-2.0, 2.4]) { Rt.add(mesh(cyl(0.07, 0.09, RH, 7), M("#5a4030", 1), [x, RH / 2 - 0.1, RZ])); for (const sd of [-1, 1]) { const fk = mesh(cyl(0.04, 0.05, 0.4, 6), M("#5a4030", 1), [x + sd * 0.08, RH - 0.05, RZ]); fk.rotation.z = -sd * 0.5; Rt.add(fk); } }
      for (let k = 0; k < 5; k++) { const br = mesh(cyl(0.03, 0.05, 0.9, 5), tm, [2.9 - 0.15 * k, RH + 0.35, RZ + 0.1 * (k % 2 ? 1 : -1)]); br.rotation.set(0.5 * (k % 2 ? 1 : -1), 0, -0.4); Rt.add(br); } }
    // the bough bed (several green slabs)
    for (let k = 0; k < 7; k++) { const b = mesh(new THREE.BoxGeometry(0.55, 0.08, 0.9), M(k % 2 ? "#2a6a3a" : "#3a7a46", 0.9), [-1.2 + 0.4 * k, 0.04 + 0.03 * (k % 3), BED[2]]); b.rotation.y = 0.2 * (hash(k) - 0.5); Rt.add(b); this.bed.push(b); }
    // the roof poles: from the ground at the back up to the trunk, each with a bough panel
    const L = Math.hypot(RH, RZ - BZ), ang = Math.atan2(RH, RZ - BZ);
    for (let k = 0; k < 9; k++) { const g = new THREE.Group(); const x = -1.6 + 0.4 * k; g.position.set(x, 0, BZ); g.rotation.x = Math.PI / 2 - ang; Rt.add(g);
      g.add(mesh(cyl(0.035, 0.045, L + 0.3, 6), M("#6a4a2e", 1), [0, (L + 0.3) / 2, 0]));
      const pan = mesh(new THREE.BoxGeometry(0.46, L, 0.07), M(k % 2 ? "#2a5a36" : "#346a40", 0.9), [0, L / 2, 0.06]); pan.userData.panel = true; g.add(pan); this.poles.push(g); }
    // snow layer over the roof
    { const g = new THREE.BoxGeometry(3.8, L + 0.1, 0.16); this.snowRoof = mesh(g, M("#f2f6ff", 1), [0.0, RH / 2 + 0.1, (RZ + BZ) / 2 - 0.06]); this.snowRoof.rotation.x = Math.PI / 2 - ang; Rt.add(this.snowRoof); }
    // the fire: ring of stones, logs, flames
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const st = mesh(new THREE.DodecahedronGeometry(0.11, 0), M("#6a6a74", 1), [FIRE[0] + 0.5 * Math.cos(a), 0.07, FIRE[2] + 0.4 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); }
    { const g = new THREE.Group(); g.position.set(...FIRE); Rt.add(g); this.fireLogs = g; for (let k = 0; k < 4; k++) { const l = mesh(cyl(0.06, 0.07, 0.8, 8), M("#4a3020", 1), [0, 0.1, 0]); l.rotation.set(0, (k * Math.PI) / 4, Math.PI / 2 - 0.25); g.add(l); } }
    for (let k = 0; k < 9; k++) { const fl = mesh(new THREE.ConeGeometry(0.09, 0.5, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.6 }), [FIRE[0] + 0.16 * Math.cos(k * 2.4) * (k ? 1 : 0), 0.3, FIRE[2] + 0.1 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); }
    // the reflector wall: green logs stacked between stakes
    for (const x of [-1.05, 1.05]) for (const dz of [-0.12, 0.12]) { const st = mesh(cyl(0.04, 0.05, 1.2, 6), M("#6a4a2e", 1), [x, 0.6, WALLZ + dz]); Rt.add(st); this.stakes.push(st); }
    for (let k = 0; k < 5; k++) { const l = mesh(cyl(0.11, 0.12, 2.2, 10), M(k % 2 ? "#6a5a3a" : "#5a6a3a", 1), [0, 0.12 + 0.22 * k, WALLZ]); l.rotation.z = Math.PI / 2; Rt.add(l); this.wallLogs.push(l); }
    // heat arrows (orange), reused per beat
    for (let k = 0; k < 6; k++) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#ff8a1a", transparent: true, depthTest: true }); g.add(mesh(cyl(0.035, 0.035, 0.6, 8), m, [0, 0.3, 0], false)); const hd = mesh(new THREE.ConeGeometry(0.09, 0.2, 10), m, [0, 0.7, 0], false); g.add(hd); g.userData.toon = true; g.children.forEach((c) => (c.userData.toon = true)); Rt.add(g); this.arrows.push(g); }
    this.toon.apply(this.scene);
  }

  arrow(k: number, from: V3, to: V3, a: number) { const g = this.arrows[k], d = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), Ln = d.length(); g.visible = a > 0.02; if (!g.visible) return;
    g.position.set(...from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.scale.set(1, Ln / 0.8, 1); g.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = a)); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    // bed, roof, fire, wall, snow: built up beat by beat
    this.bed.forEach((b, k) => { const u = E(f, T.bed + k * 4, T.bed + k * 4 + 8); b.visible = u > 0.01; b.scale.setScalar(Math.max(1e-3, u)); });
    this.poles.forEach((g, k) => { const t0 = T.poles + 10 + k * 9, u = E(f, t0, t0 + 10); g.visible = f >= t0; g.children[0].scale.y = Math.max(1e-3, u); g.children[1].visible = f >= T.poles + 10 + 9 * 9 + k * 4; });
    { const u = E(f, T.shovel + 10, T.traps); this.snowRoof.visible = u > 0.01; this.snowRoof.scale.set(1, 1, Math.max(0.05, u)); }
    const fireOn = f >= T.fire + 10 ? E(f, T.fire + 10, T.fire + 30) : 0; this.fireLogs.visible = f >= T.fire;
    this.flames.forEach((m, k) => { m.visible = fireOn > 0.01; const h = fireOn * (0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7)) * (k ? 0.8 : 1.3); m.scale.set(1, Math.max(1e-3, h), 1); m.position.y = 0.06 + 0.24 * h; });
    const wallU = (k: number) => E(f, T.wall + 10 + k * 14, T.wall + 18 + k * 14);
    this.stakes.forEach((s0) => (s0.visible = f >= T.wall + 4)); this.wallLogs.forEach((l, k) => { const u = wallU(k); l.visible = u > 0.01; l.position.y = 0.12 + 0.22 * k + 0.8 * (1 - u); });
    const wallOn = f >= T.back;
    this.fillL.position.set(0.4, 0.9, 1.4); this.fillL.intensity = f >= T.poles + 60 ? 6 : 2;
    this.fireL.position.set(FIRE[0], 0.9, FIRE[2] - 0.2); this.fireL.intensity = fireOn * (5 + Math.sin(f * 0.7)) * (wallOn ? 1.6 : 1);
    if (fireOn > 0.05) { this.puffs.column(f, { at: [FIRE[0], 0.9, FIRE[2]], t0: T.fire + 10, k: 12, life: 60, rise: 1.6, spread: 0.5, size: [0.15, 0.7], col: "#8a8a98", op: 0.4, seed: 53 });
      this.glowP.column(f, { at: [FIRE[0], 0.4, FIRE[2]], t0: T.fire + 10, k: 10, life: 22, rise: 1.2, spread: 0.3, size: [0.04, 0.015], col: "#ffb040", op: 1, seed: 51 }); }
    // wind before the roof: streaks blowing across the bed
    if (f >= T.wind && f < T.poles + 60) this.puffs.column(f, { at: [-3.5, 0.5, BED[2]], t0: T.wind, k: 30, life: 30, rise: 0, spread: 1.0, size: [0.04, 0.04], col: "#ffffff", op: 0.9, seed: 61, drift: [7, 0, 0.2] });
    // frost breath while cold
    const cold = f < T.back || (f >= T.roof && f < T.traps);
    if (cold) for (let t = 0; t < f; t += 40) if (f - t < 22) this.puffs.column(f, { at: [-0.75, 0.42, BED[2] + 0.2], t0: t, t1: t + 6, k: 6, life: 22, rise: 0.25, spread: 0.15, size: [0.04, 0.2], col: "#ffffff", op: 0.6, seed: t });
    // cold creeping through the roof (blue specks drifting down through the boughs)
    if (f >= T.roof && f < T.shovel + 20) this.puffs.column(f, { at: [0, RH + 0.6, (RZ + BZ) / 2], t0: T.roof, k: 20, life: 40, rise: -1.2, spread: 1.6, size: [0.05, 0.05], col: "#9ad0ff", op: 0.9, seed: 71 });
    // heat arrows: fly off (before the wall) / bounce back (after)
    this.arrows.forEach((g) => (g.visible = false));
    if (f >= T.flies + 6 && f < T.wall) { const a = E(f, T.flies + 6, T.flies + 16); const p = (f * 0.02) % 1;
      this.arrow(0, [0, 0.6, FIRE[2] + 0.2], [0, 1.4 + 0.4 * p, FIRE[2] + 1.6 + 0.6 * p], a); this.arrow(1, [0.3, 0.6, FIRE[2] + 0.2], [1.4, 1.2 + 0.3 * p, FIRE[2] + 1.4 + 0.5 * p], a); this.arrow(2, [-0.3, 0.6, FIRE[2] + 0.2], [-1.4, 1.2 + 0.3 * p, FIRE[2] + 1.4 + 0.5 * p], a);
      this.arrow(3, [0, 0.5, FIRE[2] - 0.2], [0, 0.45, BED[2] + 0.5], a * 0.8); }
    if (f >= T.back + 6 && f < T.roof) { const a = E(f, T.back + 6, T.back + 16);
      this.arrow(0, [0, 0.6, FIRE[2] + 0.2], [0, 0.6, WALLZ - 0.2], a); this.arrow(1, [0.4, 0.6, WALLZ - 0.2], [0.5, 0.5, BED[2] + 0.6], a); this.arrow(2, [-0.4, 0.6, WALLZ - 0.2], [-0.5, 0.5, BED[2] + 0.6], a); this.arrow(3, [0, 0.5, FIRE[2] - 0.2], [0, 0.45, BED[2] + 0.5], a); }
    if (f >= T.traps + 6 && f < T.plus) { const a = E(f, T.traps + 6, T.traps + 16); this.arrow(0, [-0.6, 0.4, BED[2]], [-0.6, 0.95, BED[2] - 0.35], a); this.arrow(1, [0.6, 0.4, BED[2]], [0.6, 0.95, BED[2] - 0.35], a);
      this.labels.push({ t: "WARM AIR STAYS IN", col: "#ff7a1a", p: [0, 1.3, BED[2] - 0.2], a }); }
    // temperature labels
    if (f < T.bed) this.labels.push({ t: "-30°", col: "#2a8aff", p: [0.6, 0.6, BED[2] + 0.4], a: E(f, 20, 30) });
    if (f >= T.bed + 30 && f < T.wind) this.labels.push({ t: "NO HEAT LOST TO SNOW", col: "#2a8a4a", p: [0.4, 0.35, BED[2] + 0.4], a: E(f, T.bed + 30, T.bed + 40) });
    if (f >= T.plus + 4 && f < T.sleep) { this.labels.push({ t: "-30°", col: "#2a8aff", p: [1.6, 1.4, 2.8], a: E(f, T.plus + 4, T.plus + 12) }); this.labels.push({ t: "+10°", col: "#ff7a1a", p: [-0.3, 0.7, BED[2]], a: E(f, T.plus + 40, T.plus + 50) }); }
    this.people(f);
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  lie(f: number, face: string, shiver: number) { const fig = this.act("h", HERO, [0.85, 0.3 + (f >= T.bed + 20 ? 0.08 : 0), BED[2]], 0, "stand", f * 0.3, { face, armL: -0.4, armR: -0.4 });
    fig.rotation.z = PI2 + 0.03 * shiver * Math.sin(f * 1.7); fig.updateMatrixWorld(true); return fig; }

  people(f: number) {
    const PI = Math.PI;
    if (f < T.poles) { this.lie(f, f < T.bed ? "o" : f < T.wind ? "smile" : "o", f < T.bed || f >= T.wind ? 1 : 0); return; }
    if (f < T.open) { const u = E(f, T.poles, T.open), x = lerp(-1.7, 1.7, u); this.act("h", HERO, [x, 0, BZ + 0.3], PI, "carry", f * 0.4, { face: "grin", held: "log" }); return; }
    if (f < T.fire) { this.lie(f, "o", 1); return; }
    if (f < T.flies) { this.act("h", HERO, [-0.8, 0, FIRE[2]], PI / 2, "kneel", f * 0.4, { face: "grin" }); return; }
    if (f < T.wall) { this.lie(f, "frown", 0.5); return; }
    if (f < T.back) { const k = cl(Math.floor((f - T.wall - 10) / 14), 0, 4), x = f < T.wall + 10 ? -2.5 : 1.4; this.act("h", HERO, [x, 0, WALLZ + 0.5], -PI / 2, "carry", f * 0.4, { face: "grin", held: "log" }); void k; return; }
    if (f < T.shovel) { this.lie(f, f < T.roof ? "grin" : "o", f < T.roof ? 0 : 1); return; }
    if (f < T.traps) { this.act("h", HERO, [2.4, 0, -0.5], -PI / 2, "dig", f * 0.45, { face: "grin", held: "shovel" }); return; }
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
