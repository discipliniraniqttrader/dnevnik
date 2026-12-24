// History Reloaded "The sun hits 40° today. You only have clay" (pot-in-pot cooler), toon look of hr_fire_fungus.
// Food rots in the heat -> buried in the shade, still warm (fail) -> wet cloth, dry in minutes (fail) -> two unglazed pots, small inside big,
// wet sand in the gap, a wet cloth on top -> cutaway: water seeps out through the clay and dries, carrying heat out -> water twice a day ->
// 40° outside, cool inside, vegetables fresh for weeks -> a fridge made of mud, sand and water.
import * as THREE from "three";
import words from "../../../data/hr_clay_cooler_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const CCW = words.words as Word[];
export const CC_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(CCW, CC_FRAMES);
export const T = {
  clay: s(1), bury: s(2), warm: s(3), wrap: s(4), dry: s(5), pots: s(6), set: s(7), cover: s(8), seeps: s(9), heat: s(10), water: s(11), outside: s(12), inside: s(13), fridge: s(14), end: CC_FRAMES,
};
const OPEN = 40;
export const CC_FAILS = () => [T.warm + 6, T.dry + 6];
export const CC_KEYS = ["sun", "forty", "degrees", "rot", "clay", "bury", "shade", "warm", "wet", "cloth", "dry", "minutes", "pots", "small", "big", "glaze", "inside", "sand",
  "seeps", "hot", "wind", "heat", "away", "water", "twice", "outside", "cool", "fresh", "weeks", "fridge", "mud"];
export const ccTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: OPEN + 30, text: "40° TODAY", col: "#ff5a1a", size: 84, stamp: true },
  { a: T.pots + 30, b: T.set, text: "UNGLAZED CLAY", col: "#ffd21e", size: 78, stamp: true },
  { a: T.inside + 30, b: T.end, text: "FRESH FOR WEEKS", col: "#ffd21e", size: 78, stamp: true },
];

// ---------------- layout ----------------
const POT: V3 = [0, 0, 0], HOLE: V3 = [-2.2, 0, -1.1], VEG0: V3 = [1.3, 0, 0.6], WALLZ = -2.0;

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [2.4, 1.3, 3.9], [1.6, 0.8, 0.2], 46, [2.3, 1.25, 3.6], [1.6, 0.8, 0.2], 46),       // 1. the sun beats down, the food wilts
  sh(T.clay, [0.4, 1.6, 4.2], [0.2, 0.7, 0.4], 46),                                       // 2. all you have is clay
  sh(T.bury, [-0.6, 1.4, 1.6], [-2.2, 0.3, -1.0], 46),                                    // 3. bury it in the shade
  sh(T.warm, [-1.6, 0.8, 0.2], [-2.2, 0.0, -1.1], 42),                                    // 4. still warm
  sh(T.wrap, [0.0, 1.3, 2.9], [1.3, 0.3, 0.6], 44),                                       // 5. a wet cloth
  sh(T.dry, [2.2, 0.75, 2.2], [1.3, 0.3, 0.6], 42),                                       // 6. dry in minutes
  sh(T.pots, [0.9, 1.3, 3.0], [0.0, 0.5, 0.0], 46),                                       // 7. two unglazed pots
  sh(T.set, [0.5, 2.3, 1.6], [0.0, 0.45, 0.0], 44),                                       // 8. small into big, wet sand in the gap (from above)
  sh(T.set + 70, [0.2, 0.85, 4.0], [0.0, 0.5, 0.0], 40),                                 // 8b. cutaway: the sand layer
  sh(T.cover, [0.9, 1.1, 2.4], [0.0, 0.55, 0.0], 44),                                     // 9. the wet cloth on top
  sh(T.seeps, [0.2, 0.85, 4.4], [0.0, 0.55, 0.0], 40),                                    // 10. cutaway: water seeps out and dries
  sh(T.heat, [0.2, 0.9, 4.5], [0.0, 0.6, 0.0], 42),                                    // 11. heat carried away
  sh(T.water, [1.9, 1.6, 3.6], [0.4, 0.8, -0.2], 46),                                      // 12. water twice a day
  sh(T.outside, [0.5, 1.0, 3.4], [0.3, 0.65, 0.0], 44),                                    // 13. 40° outside
  sh(T.inside, [0.3, 0.85, 4.2], [0.2, 0.6, 0.0], 40),                                  // 14. cool inside, fresh vegetables
  sh(T.fridge, [1.6, 1.6, 4.2], [0.3, 0.7, 0.0], 46, [1.9, 1.8, 4.8], [0.3, 0.75, 0.0], 46), // 15. a fridge made of mud
]);
export const CC_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : CC_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };
const cutaway = (f: number) => (f >= T.set + 70 && f < T.cover) || (f >= T.seeps && f < T.water) || (f >= T.inside && f < T.fridge);

// ---------------- people ----------------
const HERO: PersonOpts = MAN(1, { tunic: "#f0ead8", legs: "#d8ccb0", hat: "turban", hatCol: "#e8dcc0", beard: "#1a1410", belt: "#8a5a30" });

// ---------------- pots: closed wall profiles (r, y), so the same loop makes the lathe and the flat cut face ----------------
const BIG: [number, number][] = [[0.0, 0.0], [0.3, 0.0], [0.46, 0.25], [0.48, 0.45], [0.42, 0.7], [0.4, 0.82], [0.36, 0.82], [0.38, 0.7], [0.44, 0.45], [0.42, 0.26], [0.28, 0.04], [0.0, 0.04]];
const SMALL: [number, number][] = [[0.0, 0.12], [0.2, 0.12], [0.3, 0.3], [0.31, 0.5], [0.27, 0.74], [0.235, 0.74], [0.27, 0.5], [0.265, 0.31], [0.175, 0.16], [0.0, 0.16]];
const SAND: [number, number][] = [[0.0, 0.04], [0.28, 0.04], [0.42, 0.26], [0.44, 0.45], [0.38, 0.7], [0.285, 0.7], [0.31, 0.5], [0.3, 0.3], [0.2, 0.12], [0.0, 0.12]];
const lathe = (pr: [number, number][], half: boolean) => new THREE.LatheGeometry([...pr, pr[0]].map(([r, y]) => new THREE.Vector2(r, y)), 40, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2);
const face = (pr: [number, number][]) => { const g = new THREE.Group(); for (const sd of [1, -1]) { const sp = new THREE.Shape(pr.map(([r, y]) => new THREE.Vector2(sd * r, y)));
  const m = mesh(new THREE.ShapeGeometry(sp), new THREE.MeshBasicMaterial({ color: "#000000", side: THREE.DoubleSide }), [0, 0, 0], false); m.userData.toon = true; m.userData.noInk = true; g.add(m);
  const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pr.map(([r, y]) => new THREE.Vector3(sd * r, y, 0.002))), new THREE.LineBasicMaterial({ color: "#1a1008" })); g.add(ln); } return g; };

const n1 = vn(101), n2 = vn(102);
const sandFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.86 + 0.2 * h; return [222 * k, 190 * k, 140 * k, h]; };

export class CoolerStage extends HRStage {
  focus = 3; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  full!: THREE.Group; cut!: THREE.Group; big!: THREE.Object3D; small!: THREE.Object3D; sandF!: THREE.Mesh; sandC!: THREE.Group; smallC!: THREE.Group; clothTop!: THREE.Mesh;
  vegIn: THREE.Mesh[] = []; vegOut!: THREE.Group; vegOutM: THREE.MeshStandardMaterial[] = []; hole!: THREE.Group; wrap!: THREE.Mesh; lump!: THREE.Mesh; potsL: THREE.Group[] = [];
  arrows: THREE.Group[] = []; sandMats: THREE.Material[] = []; jug!: THREE.Group; handW = new THREE.Vector3(); sandFace!: THREE.MeshBasicMaterial;

  constructor() {
    super({ skyTop: "#3a8ae0", skyHor: "#fff0d0", sun: [-6, 20, 4], shadow: 14, sunI: 2.9 });
    this.sun.color.set("#fff2d8"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    const Rt = this.root;
    const sd = texPair("ccsand", 512, sandFn, [40, 40], 2.5); { const c = sd.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 103, 0.6, "rgba(120,70,20,0.4)"); } sd.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(300, 300, 60, 60); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(104);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 1.2 * (b(x * 0.05, z * 0.05) - 0.5) * cl((r - 12) / 10)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: sd.map, normalMap: sd.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // mud-brick house wall behind (casts the shade), a doorway, palms, far dunes
    { const wm = M("#c89a68", 1); const w = mesh(new THREE.BoxGeometry(7, 2.6, 0.4), wm, [-0.5, 1.3, WALLZ]); Rt.add(w);
      for (let k = 0; k < 18; k++) { const b2 = mesh(new THREE.BoxGeometry(0.42, 0.18, 0.02), M("#b08458", 1), [-3.7 + 0.45 * (k % 15) + (Math.floor(k / 15) % 2) * 0.2, 0.3 + 0.3 * (k % 7), WALLZ + 0.21], false); b2.userData.noInk = true; Rt.add(b2); }
      const door = mesh(new THREE.PlaneGeometry(0.9, 1.7), M("#4a2a18", 1), [1.6, 0.85, WALLZ + 0.205], false); Rt.add(door); Rt.add(mesh(new THREE.BoxGeometry(7.2, 0.15, 0.55), M("#a87a4a", 1), [-0.5, 2.65, WALLZ])); }
    const palm = (x: number, z: number, h: number, i: number) => { const t = mesh(cyl(0.1, 0.16, h, 8), M("#8a6a44", 1), [x, h / 2, z]); t.rotation.z = 0.08 * (hash(i) - 0.5); Rt.add(t);
      for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + i, fr = mesh(new THREE.ConeGeometry(0.18, 1.8, 4), M("#4a8a3a", 0.9), [x + 0.7 * Math.cos(a), h - 0.1, z + 0.7 * Math.sin(a)]); fr.scale.z = 0.25; fr.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); fr.rotation.order = "YXZ"; fr.rotation.y = -a; Rt.add(fr); } };
    palm(-4.2, -3.2, 4.2, 1); palm(3.4, -3.6, 4.8, 2); for (let i = 0; i < 14; i++) palm(-30 + 60 * hash(i * 3.1), -12 - 25 * hash(i * 5.3), 4 + 2 * hash(i), i + 5);
    for (let i = 0; i < 8; i++) { const d = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#e0b880", 1), [-120 + 35 * i, 0, -90 - 20 * hash(i)], false); d.scale.set(30, 6 + 6 * hash(i * 2), 14); d.userData.noInk = true; Rt.add(d); }
    for (let i = 0; i < 4; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 101), transparent: true, depthWrite: false, fog: false, color: "#ffffff", opacity: 0.6 }), [-150 + 90 * i, 60 + 20 * hash(i), -170], false); c.userData.toon = true; Rt.add(c); }
    // ---- the pots: full (whole) and cut (back half + flat cut faces) ----
    const clayM = new THREE.MeshStandardMaterial({ color: "#c86a3a", roughness: 1, side: THREE.DoubleSide }), sandM = new THREE.MeshStandardMaterial({ color: "#8a6a44", roughness: 1, side: THREE.DoubleSide });
    this.full = new THREE.Group(); this.full.position.set(...POT); Rt.add(this.full);
    this.big = mesh(lathe(BIG, false), clayM, [0, 0, 0]); this.full.add(this.big); this.small = mesh(lathe(SMALL, false), clayM.clone(), [0, 0, 0]); this.full.add(this.small);
    this.sandF = mesh(lathe(SAND, false), sandM, [0, 0, 0]); this.full.add(this.sandF);
    this.cut = new THREE.Group(); this.cut.position.set(...POT); Rt.add(this.cut);
    this.cut.add(mesh(lathe(BIG, true), clayM, [0, 0, 0])); const fb = face(BIG); (fb.children[0] as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: "#e08a5a", side: THREE.DoubleSide }); (fb.children[2] as THREE.Mesh).material = (fb.children[0] as THREE.Mesh).material; this.cut.add(fb);
    this.smallC = new THREE.Group(); this.cut.add(this.smallC); this.smallC.add(mesh(lathe(SMALL, true), clayM, [0, 0, 0])); const fs = face(SMALL); (fs.children[0] as THREE.Mesh).material = (fb.children[0] as THREE.Mesh).material; (fs.children[2] as THREE.Mesh).material = (fb.children[0] as THREE.Mesh).material; this.smallC.add(fs);
    this.sandC = new THREE.Group(); this.cut.add(this.sandC); this.sandC.add(mesh(lathe(SAND, true), sandM, [0, 0, 0])); const fsd = face(SAND); const sdm = new THREE.MeshBasicMaterial({ color: "#a8824e", side: THREE.DoubleSide }); this.sandFace = sdm; (fsd.children[0] as THREE.Mesh).material = sdm; (fsd.children[2] as THREE.Mesh).material = sdm; this.sandC.add(fsd);
    // vegetables inside the small pot (tomatoes + peppers), kept well inside its inner wall
    for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.09 * Math.sqrt(k / 9) + 0.02, v = mesh(new THREE.SphereGeometry(k % 3 === 2 ? 0.045 : 0.055, 12, 8), M(k % 3 === 2 ? "#3a9a3a" : "#e03a2a", 0.5), [r * Math.cos(a), 0.22 + 0.075 * Math.floor(k / 3), r * Math.sin(a) * 0.4 - 0.1]); this.cut.add(v); this.vegIn.push(v); }
    this.clothTop = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.02, 30), M("#d8d0c0", 1), [0, 0.84, 0]); this.full.add(this.clothTop);
    // two separate pots at the making beat (then moved together)
    for (const pr of [BIG, SMALL]) { const g = new THREE.Group(); g.add(mesh(lathe(pr, false), clayM, [0, 0, 0])); Rt.add(g); this.potsL.push(g); }
    this.lump = mesh(new THREE.DodecahedronGeometry(0.28, 1), M("#b06038", 1), [0.1, 0.18, 0.5]); this.lump.scale.y = 0.6; Rt.add(this.lump);
    // the basket of vegetables (wilts), the burial hole in the shade, the wet cloth
    { const g = new THREE.Group(); g.position.set(...VEG0); Rt.add(g); this.vegOut = g; g.add(mesh(cyl(0.26, 0.2, 0.2, 16), M("#c8a060", 1), [0, 0.1, 0]));
      for (let k = 0; k < 9; k++) { const m = new THREE.MeshStandardMaterial({ color: k % 3 === 2 ? "#3a9a3a" : "#e03a2a", roughness: 0.5 }); this.vegOutM.push(m); g.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), m, [0.13 * Math.cos(k * 2.4) * Math.sqrt(k / 9), 0.24 + 0.03 * (k % 2), 0.13 * Math.sin(k * 2.4) * Math.sqrt(k / 9)])); } }
    { const g = new THREE.Group(); g.position.set(...HOLE); Rt.add(g); this.hole = g; const pit = mesh(new THREE.CircleGeometry(0.4, 20), M("#5a3a20", 1), [0, 0.01, 0], false); pit.rotation.x = -Math.PI / 2; g.add(pit);
      const mound = mesh(new THREE.SphereGeometry(0.35, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#c8a070", 1), [0.6, 0, 0.1]); mound.scale.y = 0.5; g.add(mound); }
    this.wrap = mesh(new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#8a94a0", roughness: 1 }), [VEG0[0], 0.12, VEG0[2]]); this.wrap.scale.y = 0.75; Rt.add(this.wrap);
    // flow arrows (depth-tested, inverted-hull outline): blue = water out through the wall, orange = heat out
    const arrow = (col: string, len: number) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: col, transparent: true }), k = new THREE.MeshBasicMaterial({ color: "#0a0606", side: THREE.BackSide, transparent: true });
      const a1 = mesh(cyl(0.022, 0.022, len * 0.7, 8), m, [0, len * 0.35, 0], false), a2 = mesh(new THREE.ConeGeometry(0.06, len * 0.3, 12), m, [0, len * 0.85, 0], false);
      const b1 = mesh(cyl(0.036, 0.036, len * 0.7, 8), k, [0, len * 0.35, 0], false), b2 = mesh(new THREE.ConeGeometry(0.08, len * 0.36, 12), k, [0, len * 0.84, 0], false);
      [b1, b2, a1, a2].forEach((x) => { x.userData.toon = true; x.userData.noInk = true; g.add(x); }); g.userData.m = [m, k]; Rt.add(g); this.arrows.push(g); return g; };
    for (let k = 0; k < 2; k++) arrow("#3a9aff", 0.26); for (let k = 0; k < 3; k++) arrow("#ff6a1a", 0.26);
    // the water jug
    { const g = new THREE.Group(); Rt.add(g); this.jug = g; g.add(mesh(lathe([[0, 0], [0.1, 0], [0.13, 0.1], [0.09, 0.2], [0.05, 0.26], [0.04, 0.26], [0.08, 0.2], [0.11, 0.1], [0.08, 0.02], [0, 0.02]], false), clayM, [0, 0, 0])); }
    this.toon.apply(this.scene);
  }

  arrowAt(i: number, f: number, p: V3, dir: V3, k: number) { const g = this.arrows[i]; g.visible = k > 0.01; if (!g.visible) return;
    const d = new THREE.Vector3(...dir).normalize(), u = ((f + 11 * i) % 36) / 36; g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    g.position.set(p[0] + d.x * 0.12 * u, p[1] + d.y * 0.12 * u, p[2] + d.z * 0.12 * u); const o = k * Math.min(1, 4 * Math.sin(u * Math.PI)); (g.userData.m as THREE.MeshBasicMaterial[]).forEach((m) => (m.opacity = o)); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f)); const xr = cutaway(f);
    // heat shimmer over the ground at the open and on 'outside'
    const hot = Math.max(1 - E(f, OPEN + 30, OPEN + 60), f >= T.outside && f < T.inside ? 1 : 0); if (hot > 0.02) { const c = camAt(f).c; this.puffs.column(f, { at: [c[0], 0.3, c[2]], t0: 0, k: Math.round(24 * hot), life: 40, rise: 1.4, spread: 3, size: [0.2, 0.5], col: "#fff0d0", op: 0.25 * hot, seed: 9 }); }
    // ---- the food: wilts in the sun; buried; wrapped; then (fresh) inside the cooler ----
    const rot = E(f, 10, OPEN + 30); this.vegOutM.forEach((m, k) => m.color.set(new THREE.Color(k % 3 === 2 ? "#3a9a3a" : "#e03a2a").lerp(new THREE.Color("#6a4a2a"), 0.55 * rot)));
    this.vegOut.visible = f < T.bury + 30 || (f >= T.wrap && f < T.pots) || f >= T.inside; this.vegOut.position.set(...(f >= T.inside ? [0.95, 0, 0.35] as V3 : VEG0));
    if (f >= T.inside) this.vegOutM.forEach((m) => m.color.set("#5a3a20"));
    this.hole.visible = f >= T.bury && f < T.wrap;
    if (f >= T.bury + 30 && f < T.wrap) { this.puffs.column(f, { at: [HOLE[0], 0.1, HOLE[2]], t0: T.bury + 30, k: 12, life: 30, rise: 0.6, spread: 0.4, size: [0.08, 0.3], col: "#ffb070", op: f >= T.warm ? 0.6 : 0.2, seed: 21 }); }
    if (f >= T.warm + 6 && f < T.wrap) this.labels.push({ t: "STILL 38°", col: "#ff5a1a", p: [HOLE[0], 0.35, HOLE[2]], a: E(f, T.warm + 6, T.warm + 14) });
    { const on = f >= T.wrap + 20 && f < T.pots, dryK = E(f, T.dry, T.dry + 40); this.wrap.visible = on; (this.wrap.material as THREE.MeshStandardMaterial).color.set(new THREE.Color("#7a8494").lerp(new THREE.Color("#ece4d4"), dryK));
      if (on && f >= T.dry - 10 && f < T.dry + 40) this.puffs.column(f, { at: [VEG0[0], 0.35, VEG0[2]], t0: T.dry - 10, k: 16, life: 26, rise: 0.8, spread: 0.4, size: [0.05, 0.25], col: "#ffffff", op: 0.6, seed: 23 }); }
    // ---- the pots: a lump of clay -> two pots side by side -> small set inside big -> sand -> cloth ----
    this.lump.visible = f >= T.clay && f < T.pots + 20; this.lump.scale.setScalar(1 - E(f, T.pots, T.pots + 20));
    const made = E(f, T.pots + 10, T.pots + 60), setU = E(f, T.set + 4, T.set + 30);
    this.potsL.forEach((g, k) => { g.visible = f >= T.pots + 10 && f < T.set + 30; g.scale.setScalar(Math.max(1e-3, made)); if (k === 0) g.position.set(-0.55, 0, 0); else g.position.set(lerp(0.55, 0, setU), 0.6 * Math.sin(PI * setU), 0); g.rotation.y = f * 0.02 * (1 - made); });
    const together = f >= T.set + 30; this.full.visible = together && !xr; this.cut.visible = together && xr;
    const sandU = E(f, T.set + 34, T.set + 70); this.sandF.visible = sandU > 0.01; this.sandF.scale.set(1, Math.max(1e-3, sandU), 1); this.sandC.visible = this.sandF.visible; this.sandC.scale.set(1, Math.max(1e-3, sandU), 1);
    if (f >= T.set + 34 && f < T.set + 70) this.puffs.column(f, { at: [0.0, 1.0, 0.0], t0: T.set + 34, k: 18, life: 14, rise: -0.4, spread: 0.6, size: [0.03, 0.03], col: "#8a6a44", op: 1, seed: 31 });
    const wetK = f >= T.seeps ? 1 - 0.45 * E(f, T.seeps + 40, T.heat) : 1; ((this.sandC.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set(new THREE.Color("#c8a46a").lerp(new THREE.Color("#7a5a38"), wetK)); this.sandFace.color.set(new THREE.Color("#d8b47a").lerp(new THREE.Color("#7a5634"), wetK));
    this.clothTop.visible = f >= T.cover + 10; this.clothTop.position.y = 0.84 + 0.5 * (1 - E(f, T.cover + 10, T.cover + 24)); (this.clothTop.material as THREE.MeshStandardMaterial).color.set(f >= T.cover ? "#8a94a0" : "#d8d0c0");
    this.vegIn.forEach((v, k) => { v.visible = together && xr; (v.material as THREE.MeshStandardMaterial).color.set(k % 3 === 2 ? "#3aaa3a" : "#ff3a2a"); });
    // ---- cutaway: water out through the clay (blue), dries on the outer surface (white puffs), heat leaves with it (orange) ----
    this.arrows.forEach((g) => (g.visible = false));
    if (xr && f >= T.seeps) { const wk = f < T.inside ? E(f, T.seeps + 10, T.seeps + 22) : 0, hk = f >= T.heat && f < T.inside ? E(f, T.heat + 6, T.heat + 18) : 0;
      this.arrowAt(0, f, [-0.52, 0.32, 0.03], [-1, 0.1, 0], wk); this.arrowAt(1, f, [0.52, 0.32, 0.03], [1, 0.1, 0], wk);
      this.arrowAt(2, f, [-0.5, 0.62, 0.03], [-1, 0.5, 0], hk); this.arrowAt(3, f, [0.5, 0.62, 0.03], [1, 0.5, 0], hk); this.arrowAt(4, f, [0.0, 0.92, 0.03], [0, 1, 0], hk);
      if (wk > 0) for (const sx of [-1, 1]) this.puffs.column(f, { at: [sx * 0.62, 0.55, 0.0], t0: T.seeps + 12, k: 10, life: 30, rise: 0.6, spread: 0.18, size: [0.04, 0.16], col: "#ffffff", op: 0.7, seed: 41 + sx, drift: [sx * 0.2, 0, 0] }); }
    if (!xr && f >= T.cover + 24 && f < T.inside) this.puffs.column(f, { at: [0.0, 0.5, 0.0], t0: T.cover + 24, k: 10, life: 40, rise: 0.8, spread: 1.1, size: [0.05, 0.2], col: "#ffffff", op: 0.45, seed: 45 });
    // ---- labels: 40° outside, cool inside ----
    if (f >= T.outside + 4 && f < T.fridge) this.labels.push({ t: "40°", col: "#ff3a1a", p: [0.6, 1.05, 0.3], a: E(f, T.outside + 4, T.outside + 12) });
    if (f >= T.inside + 4 && f < T.fridge) this.labels.push({ t: "20°", col: "#2a7aff", p: [0.0, 0.55, 0.06], a: E(f, T.inside + 4, T.inside + 12) });
    this.people(f);
    // ---- the jug: pours water over the cloth and into the sand ----
    { const on = f >= T.water && f < T.outside; this.jug.visible = on; if (on) { this.jug.position.copy(this.handW); this.jug.position.y -= 0.05; this.jug.rotation.z = 1.9 * E(f, T.water + 6, T.water + 16); if (f >= T.water + 14) this.glowP.column(f, { at: [this.handW.x - 0.15, this.handW.y - 0.05, this.handW.z], t0: T.water + 14, k: 18, life: 10, rise: -0.35, spread: 0.05, size: [0.03, 0.03], col: "#5ab0ff", op: 1, seed: 51 }); } }
    this.toon.apply(this.root);
    this.finish();
    return cam;
  }

  people(f: number) {
    const PI = Math.PI;
    if (f < T.clay) { this.act("h", HERO, [2.0, 0, -0.3], -PI * 0.25, "stand", f * 0.3, { face: "frown", armR: -2.4 }); return; }
    if (f < T.bury) { this.act("h", HERO, [-0.4, 0, 0.6], 0.3, "kneel", f * 0.3, { face: "frown", pitch: 0.3 }); return; }
    if (f < T.wrap) { this.act("h", HERO, [HOLE[0] + 0.9, 0, HOLE[2] + 0.5], -PI * 0.35, f < T.warm ? "dig" : "shock", f * 0.4, { face: f >= T.warm ? "o" : "frown", held: f < T.warm ? "shovel" : undefined }); return; }
    if (f < T.pots) { this.act("h", HERO, [VEG0[0] - 0.75, 0, VEG0[2] - 0.1], PI / 2, f >= T.dry ? "shock" : "kneel", f * 0.3, { face: f >= T.dry ? "o" : "frown" }); return; }
    if (f < T.set) { this.act("h", HERO, [0, 0, -0.95], 0, "kneel", f * 0.4, { face: "grin", armR: -1.0 + 0.2 * Math.sin(f * 0.5), armL: -1.0 + 0.2 * Math.cos(f * 0.5), pitch: 0.3 }); return; }
    if (f < T.water) { this.act("h", HERO, [-1.5, 0, -0.9], PI * 0.3, "stand", f * 0.3, { face: "grin" }); return; }
    if (f < T.outside) { const fig = this.act("h", HERO, [0.85, 0, -0.45], -PI * 0.35, "stand", f * 0.3, { face: "grin", armR: -1.9 }); (fig.userData.parts as { hand: THREE.Object3D }).hand.getWorldPosition(this.handW); return; }
    if (f < T.fridge) { this.act("h", HERO, [1.6, 0, -1.1], -PI * 0.15, "stand", f * 0.3, { face: "grin" }); return; }
    this.act("h", HERO, [-0.9, 0, 0.1], PI * 0.25, "cheer", f * 0.3, { face: "grin" });
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 4, 14, c[2] + 6); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
void hash;
