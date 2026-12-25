// History Reloaded "Snow buries the forest. You only have branches" (snowshoes), toon look of hr_fire_fungus.
// Three days of food -> wading waist-deep, sinking (fail) -> the crust breaks (fail) -> two branches bent into loops, laced with rawhide,
// strapped under the boots -> the weight spreads, you stay on top -> the moose sinks to its chest, tires; you don't -> meat for a month.
import * as THREE from "three";
import words from "../../../data/hr_snowshoes_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const SSW = words.words as Word[];
export const SS_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(SSW, SS_FRAMES);
export const T = { moose: s(1), wade: s(2), sink: s(3), crust: s(4), breaks: s(5), bend: s(6), lace: s(7), strap: s(8), spread: s(9), top: s(10), chest: s(11), tires: s(12), dont: s(13), evening: s(14), eats: s(15), end: SS_FRAMES };
const OPEN = 40;
export const SS_FAILS = () => [T.sink + 4, T.breaks + 4];
export const SS_KEYS = ["snow", "forest", "food", "three", "days", "moose", "waist", "wade", "sink", "crust", "breaks", "branches", "loops", "rawhide", "net", "boots", "weight",
  "spreads", "top", "chest", "tires", "don't", "evening", "meat", "month", "eats", "bent"];
export const ssTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: OPEN + 40, text: "3 DAYS OF FOOD", col: "#ffd21e", size: 82, stamp: true },
  { a: T.strap + 10, b: T.top, text: "SNOWSHOES", col: "#ffd21e", size: 88, stamp: true },
  { a: T.evening + 20, b: T.end, text: "A MONTH OF MEAT", col: "#ffd21e", size: 80, stamp: true },
];

// ---------------- layout: camp at +z, the moose trail along x at z=-5 ----------------
const CAMP: V3 = [0, 0, 4], WORK: V3 = [-3.5, 0, -1.5];
const MZ = -5;

type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.6, 1.5, 8.4], [0.0, 1.0, 4.0], 46, [1.5, 1.45, 7.8], [0.0, 1.0, 4.0], 46),          // 1. the family, an empty rack, deep snow
  sh(T.moose, [-0.5, 1.4, -0.8], [3.0, 1.0, MZ], 44),                                          // 2. the moose out there; snow to the waist
  sh(T.wade, [1.5, 1.6, -3.2], [0.0, 0.8, -0.2], 46),                                         // 3. wading
  sh(T.sink, [1.4, 1.9, -3.8], [0.0, 0.9, -0.6], 46),                                          // 4. sinking
  sh(T.crust, [1.8, 1.3, -4.2], [0.0, 0.6, -1.4], 46),                                         // 5. on the crust
  sh(T.breaks, [2.4, 1.5, -4.6], [0.0, 0.9, -1.4], 48),                                        // 6. it breaks
  sh(T.bend, [WORK[0] + 1.6, 2.0, WORK[2] + 2.6], [WORK[0], 0.5, WORK[2] - 0.3], 46),              // 7. bend two branches into loops
  sh(T.lace, [WORK[0] + 0.3, 2.0, WORK[2] + 1.0], [WORK[0], 0.0, WORK[2]], 42),        // 8. lace with rawhide (close, from above)
  sh(T.strap, [WORK[0] + 1.6, 1.4, WORK[2] + 3.4], [WORK[0], 0.8, WORK[2] - 0.2], 48),             // 9. strapped under the boots
  sh(T.spread, [WORK[0] + 2.6, 1.3, WORK[2] + 2.0], [WORK[0], 0.7, WORK[2] - 0.2], 48),       // 10. the weight spreads (low, at the snow)
  sh(T.top, [1.6, 1.2, -2.8], [0.1, 0.5, 0.2], 46),                                           // 11. he stays on top
  sh(T.chest, [-1.2, 1.6, -1.6], [3.4, 0.8, MZ], 46),                                          // 12. the moose sinks to its chest
  sh(T.tires, [6.6, 1.8, -1.4], [3.4, 0.9, MZ], 44),                                          // 13. it tires
  sh(T.dont, [-0.8, 2.1, 0.6], [2.2, 0.9, MZ + 0.8], 46),                                     // 14. you don't
  sh(T.evening, [-2.2, 2.1, 6.4], [-0.2, 0.8, 0.6], 46),                                       // 15. dragging home the meat
  sh(T.eats, [1.8, 2.2, 8.2], [0.0, 0.9, 4.0], 46, [2.2, 2.6, 9.0], [0.0, 0.9, 4.0], 48),     // 16. the family eats
]);
export const SS_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : SS_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

const HERO: PersonOpts = MAN(3, { tunic: "#8a5a34", legs: "#5a4030", hat: "hood", hatCol: "#6a4a2e", beard: "#1a1410", belt: "#3a2a1a" });
const WIFE: PersonOpts = MAN(2, { tunic: "#9a6a44", legs: "#6a4a30", hat: "hood", hatCol: "#7a5434", robe: true });
const KID: PersonOpts = MAN(5, { tunic: "#6a7a4a", legs: "#4a3a2a", hat: "hood", hatCol: "#5a4a30" });

const n1 = vn(131), n2 = vn(132);
const snowFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.88 + 0.14 * h; return [234 * k, 240 * k, 252 * k, h]; };

/** a snowshoe: bent-wood teardrop frame + rawhide lacing, in the XZ plane, toe at +z */
const shoeShape = (u: number): [number, number] => { const a = u * Math.PI * 2; const z = 0.5 * Math.cos(a), w = 0.2 * Math.sin(a) * (z > -0.1 ? 1 : 0.6 + 0.4 * (z + 0.5) / 0.4); return [w, z]; };
const shoeW = (z: number) => { let best = 0; for (let k = 0; k < 200; k++) { const [x, zz] = shoeShape(k / 200); if (Math.abs(zz - z) < 0.02) best = Math.max(best, Math.abs(x)); } return best; };

export class SnowshoeStage extends HRStage {
  focus = 4; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  fireL = new THREE.PointLight("#ff9a30", 0, 8, 1.3);
  moose!: THREE.Group; mLegs: THREE.Group[] = []; shoes: THREE.Group[] = []; laces: THREE.Mesh[][] = []; frames: THREE.Mesh[] = []; flames: THREE.Mesh[] = []; meat!: THREE.Group; rack!: THREE.Group; rackMeat: THREE.Object3D[] = [];
  crust!: THREE.Mesh; drift!: THREE.Mesh; mdrift!: THREE.Mesh; prints: THREE.Mesh[] = [];

  constructor() {
    super({ skyTop: "#5a8ad0", skyHor: "#ffd8b8", sun: [-20, 8, -10], shadow: 18, sunI: 2.3 });
    this.sun.color.set("#ffe0c0"); this.hemi.color.set("#d0dcff"); this.hemi.intensity = 1.2; this.base.hemi = 1.2; this.scene.add(this.fireL);
    const Rt = this.root;
    const sn = texPair("sssnow", 512, snowFn, [30, 30], 2.5); { const c = sn.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; void hatch; void c; /* no ink hatch on the ground: read as moire */ } sn.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(300, 300, 80, 80); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(134);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 0.6 * (b(x * 0.1, z * 0.1) - 0.5) * cl((r - 10) / 10) + Math.max(0, (r - 40) * 0.15)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // spruce forest
    const pineM = M("#2a5a3a", 0.9), pineS = M("#f4f8ff", 1);
    const pine = (x: number, z: number, h: number) => { Rt.add(mesh(cyl(0.12, 0.16, h * 0.3, 8), M("#5a3a22"), [x, h * 0.15, z]));
      for (let k = 0; k < 4; k++) { const r = (1.3 - 0.27 * k) * h / 6, y = h * (0.25 + 0.18 * k); Rt.add(mesh(new THREE.ConeGeometry(r, h * 0.3, 9), pineM, [x, y + h * 0.15, z])); Rt.add(mesh(new THREE.ConeGeometry(r * 0.75, h * 0.12, 9), pineS, [x, y + h * 0.27, z])); } };
    for (let i = 0; i < 90; i++) { const a = hash(i * 3.3) * Math.PI * 2, r = 6 + 26 * hash(i * 7.1) ** 1.2, x = r * Math.cos(a), z = r * Math.sin(a); if (Math.abs(z - MZ) < 2.2 && Math.abs(x) < 14) continue; if (Math.hypot(x - CAMP[0], z - CAMP[2]) < 4 || Math.hypot(x - WORK[0], z - WORK[2]) < 5) continue; pine(x, z, 5 + 4 * hash(i)); }
    for (let i = 0; i < 6; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 131), transparent: true, depthWrite: false, fog: false, color: "#ffe0d0" }), [-150 + 60 * i, 40 + 20 * hash(i), -160], false); c.userData.toon = true; Rt.add(c); }
    // camp: lean-to of poles + hide, fire ring, meat rack
    { const g = new THREE.Group(); g.position.set(CAMP[0] - 1.6, 0, CAMP[2] - 0.6); Rt.add(g); const pm = M("#6a4a2e", 1);
      for (let k = 0; k < 6; k++) { const p = mesh(cyl(0.04, 0.05, 2.2, 6), pm, [-0.9 + 0.36 * k, 0.75, -0.3]); p.rotation.x = -0.7; g.add(p); }
      const hide = mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshStandardMaterial({ color: "#a8784a", roughness: 1, side: THREE.DoubleSide }), [0, 0.8, -0.35], false); hide.rotation.x = -0.7 - Math.PI / 2 + Math.PI / 2; hide.rotation.x = 0.87; g.add(hide); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const st = mesh(new THREE.DodecahedronGeometry(0.1, 0), M("#7a7a80", 1), [CAMP[0] + 0.4 * Math.cos(a), 0.06, CAMP[2] + 0.4 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); }
    for (let k = 0; k < 7; k++) { const fl = mesh(new THREE.ConeGeometry(0.08, 0.45, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.6 }), [CAMP[0] + 0.12 * Math.cos(k * 2.4) * (k ? 1 : 0), 0.25, CAMP[2] + 0.12 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); }
    { const g = new THREE.Group(); g.position.set(CAMP[0] + 1.8, 0, CAMP[2] - 0.6); Rt.add(g); this.rack = g; const wm = M("#6a4a2e", 1);
      for (const x of [-0.8, 0.8]) g.add(mesh(cyl(0.04, 0.05, 1.7, 6), wm, [x, 0.85, 0])); const bar = mesh(cyl(0.03, 0.03, 1.8, 6), wm, [0, 1.6, 0]); bar.rotation.z = Math.PI / 2; g.add(bar);
      for (let k = 0; k < 6; k++) { const m2 = mesh(new THREE.BoxGeometry(0.2, 0.45, 0.08), M("#9a3a2a", 0.7), [-0.62 + 0.25 * k, 1.32, 0]); g.add(m2); this.rackMeat.push(m2); } }
    // the moose: body, hump, legs (hip pivots), long head, dewlap, palmate antlers
    { const g = new THREE.Group(); Rt.add(g); this.moose = g; const bm = M("#4a3020", 0.9), dm = M("#2a1a10", 0.9), am = M("#d8c8a0", 0.8);
      const body = mesh(new THREE.SphereGeometry(0.5, 16, 10), bm, [0, 1.55, 0]); body.scale.set(1.5, 0.75, 0.62); g.add(body); const hump = mesh(new THREE.SphereGeometry(0.35, 12, 8), bm, [0.35, 1.85, 0]); hump.scale.set(1.2, 0.6, 0.8); g.add(hump);
      for (const [x, z] of [[0.5, 0.2], [0.5, -0.2], [-0.5, 0.2], [-0.5, -0.2]] as [number, number][]) { const leg = new THREE.Group(); leg.position.set(x, 1.35, z); g.add(leg); leg.add(mesh(cyl(0.07, 0.05, 1.3, 8), bm, [0, -0.65, 0])); leg.add(mesh(cyl(0.06, 0.06, 0.12, 8), dm, [0, -1.28, 0])); this.mLegs.push(leg); }
      const neck = mesh(cyl(0.18, 0.24, 0.55, 10), bm, [0.85, 1.8, 0]); neck.rotation.z = -0.9; g.add(neck);
      const head = mesh(new THREE.BoxGeometry(0.6, 0.26, 0.24), bm, [1.25, 1.88, 0]); head.rotation.z = -0.35; g.add(head); const nose = mesh(new THREE.SphereGeometry(0.15, 10, 8), dm, [1.5, 1.78, 0]); nose.scale.set(1.2, 0.9, 0.9); g.add(nose);
      g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), M("#101010"), [1.2, 1.98, 0.12])); g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), M("#101010"), [1.2, 1.98, -0.12]));
      const bell = mesh(new THREE.ConeGeometry(0.05, 0.25, 6), dm, [1.15, 1.6, 0]); bell.rotation.z = Math.PI; g.add(bell);
      for (const sd of [1, -1]) { const palm = mesh(new THREE.SphereGeometry(0.3, 12, 8), am, [1.05, 2.15, sd * 0.38]); palm.scale.set(0.8, 0.18, 1.0); palm.rotation.x = sd * 0.5; g.add(palm);
        for (let k = 0; k < 4; k++) { const t = mesh(new THREE.ConeGeometry(0.035, 0.18, 5), am, [0.85 + 0.12 * k, 2.25, sd * (0.55 + 0.04 * k)]); t.rotation.x = sd * 0.6; g.add(t); } } }
    // two snowshoes (on the work spot, then on his feet): frame tube + lacing
    for (let k = 0; k < 2; k++) { const g = new THREE.Group(); Rt.add(g); this.shoes.push(g); const wm = M("#8a5a30", 0.9), lm = M("#e8d8b0", 1);
      const pts = []; for (let i = 0; i <= 64; i++) { const [x, z] = shoeShape(i / 64); pts.push(new THREE.Vector3(x, 0, z)); }
      const fr = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.016, 6, true), wm, [0, 0, 0]); g.add(fr); this.frames.push(fr);
      const L: THREE.Mesh[] = []; for (let i = 1; i < 9; i++) { const z = -0.45 + 0.9 * (i / 9), w = shoeW(z); if (w < 0.03) continue; const c = mesh(cyl(0.006, 0.006, 2 * w, 4), lm, [0, 0, z], false); c.rotation.z = Math.PI / 2; g.add(c); L.push(c); }
      for (const x of [-0.1, -0.05, 0, 0.05, 0.1]) { let z0 = 1, z1 = -1; for (let i = 0; i <= 100; i++) { const z = -0.5 + i / 100; if (shoeW(z) > Math.abs(x) + 0.01) { z0 = Math.min(z0, z); z1 = Math.max(z1, z); } } if (z1 <= z0) continue;
        const c = mesh(cyl(0.006, 0.006, z1 - z0, 4), lm, [x, 0.002, (z0 + z1) / 2], false); c.rotation.x = Math.PI / 2; g.add(c); L.push(c); }
      this.laces.push(L); }
    // the breaking crust slab + footprint dents
    this.crust = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 8), M("#f0f4fc", 1), [0, 0.0, -1.6]); Rt.add(this.crust);
    for (let k = 0; k < 12; k++) { const p = mesh(new THREE.CircleGeometry(0.16, 12), M("#b8c8e0", 1), [0, 0.012, 0], false); p.rotation.x = -Math.PI / 2; p.scale.set(0.9, 1.8, 1); p.userData.noInk = true; Rt.add(p); this.prints.push(p); }
    // the snow drift around his legs (waist-deep wading)
    this.drift = mesh(new THREE.SphereGeometry(0.5, 20, 12), M("#f2f6ff", 1), [0, 0, 0]); Rt.add(this.drift); this.mdrift = mesh(new THREE.SphereGeometry(0.5, 24, 12), M("#f2f6ff", 1), [0, 0, 0]); Rt.add(this.mdrift);
    // the meat on a sled
    { const g = new THREE.Group(); Rt.add(g); this.meat = g; g.add(mesh(new THREE.BoxGeometry(0.7, 0.06, 1.4), M("#8a6a44", 1), [0, 0.05, 0])); for (let k = 0; k < 4; k++) g.add(mesh(new THREE.BoxGeometry(0.3, 0.22, 0.3), M("#9a3a2a", 0.7), [-0.17 + 0.34 * (k % 2), 0.2, -0.3 + 0.45 * Math.floor(k / 2)])); }
    this.toon.apply(this.scene);
  }

  /** moose: walk along x, sinking by `sink` (0..1 -> chest deep) */
  mooseAt(f: number, x: number, sink: number, walk: number, headDown = 0) { const g = this.moose; g.position.set(x, -0.7 * sink, MZ); g.rotation.y = 0;
    this.mLegs.forEach((l, k) => (l.rotation.z = walk * 0.4 * Math.sin(f * 0.25 + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI / 2 : 0)))); g.children[0].rotation.z = 0; g.rotation.z = -headDown * 0.15; }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    const eve = E(f, T.evening - 10, T.evening + 40);
    this.skyMat.uniforms.top.value.copy(new THREE.Color("#5a8ad0").lerp(new THREE.Color("#2a3a7a"), eve)); this.skyMat.uniforms.hor.value.copy(new THREE.Color("#ffd8b8").lerp(new THREE.Color("#ff8a50"), eve));
    this.sun.intensity = lerp(2.3, 1.0, eve); this.sun.color.set(eve > 0.3 ? "#ffa060" : "#ffe0c0"); if (this.scene.fog) (this.scene.fog as THREE.Fog).color.set(new THREE.Color("#eaf0f8").lerp(new THREE.Color("#c89a8a"), eve));
    // snow flurries at the open
    if (f < OPEN + 20) { const c = camAt(f).c; this.puffs.column(f, { at: [c[0], c[1] + 3, c[2]], t0: 0, k: 70, life: 60, rise: -4, spread: 9, size: [0.05, 0.05], col: "#ffffff", op: 0.9, seed: 7, drift: [0.6, 0, 0.3] }); }
    // ---- the moose ----
    { let x = 3.0, sink = 0.45, walk = 1, hd = 0; if (f < T.moose) { this.moose.visible = false; this.mdrift.visible = false; } else { this.moose.visible = true;
        if (f < T.chest) { x = 2.6 + 0.0015 * (f - T.moose); sink = 0.45; walk = 0.6; } else if (f < T.tires) { x = 2.6 + 0.0015 * (T.chest - T.moose) + 0.004 * (f - T.chest); sink = 0.7 + 0.1 * Math.sin(f * 0.2); walk = 1; }
        else if (f < T.evening) { x = 2.6 + 0.0015 * (T.chest - T.moose) + 0.004 * (T.tires - T.chest); sink = 0.78; walk = 0.1; hd = 1; } else { this.moose.visible = false; this.mdrift.visible = false; }
        this.mooseAt(f, x, sink, walk, hd); this.mdrift.visible = true; this.mdrift.position.set(x + 0.1, 0, MZ); this.mdrift.scale.set(4.4, 0.5 + 1.2 * sink, 1.5); if (f >= T.chest && f < T.evening) { this.puffs.column(f, { at: [x, 0.3, MZ], t0: T.chest, k: 16, life: 24, rise: 0.6, spread: 1.2, size: [0.1, 0.35], col: "#ffffff", op: 0.7, seed: 21 }); }
        if (f >= T.tires && f < T.evening) for (let t0 = T.tires; t0 < f; t0 += 28) if (f - t0 < 20) this.puffs.column(f, { at: [x + 1.55, 1.75 - 0.78 - 0.15, MZ], t0, t1: t0 + 6, k: 8, life: 20, rise: 0.2, spread: 0.2, size: [0.05, 0.3], col: "#ffffff", op: 0.7, seed: t0 }); } }
    // ---- the crust slab breaks ----
    this.crust.visible = f >= T.crust && f < T.bend; if (this.crust.visible) { const br = E(f, T.breaks + 4, T.breaks + 14); this.crust.position.y = -0.04 - 0.25 * br; this.crust.rotation.z = 0.5 * br; }
    if (f >= T.breaks + 4 && f < T.breaks + 18) this.impact(f, "crk", T.breaks + 4, [0, 0.05, -1.6], "#ffffff", 1.0);
    // ---- the shoes: frames bent at the work spot, laced, then on his feet ----
    const bendU = E(f, T.bend + 20, T.bend + 70); this.shoes.forEach((g, k) => { const onFeet = f >= T.strap + 20 && f < T.evening + 200; g.visible = f >= T.bend + 10;
      if (!onFeet) { g.position.set(WORK[0] - 0.25 + 0.5 * k, 0.03, WORK[2] - 0.1); g.rotation.set(0, 0.1 * (k - 0.5), 0); g.scale.set(lerp(0.2, 1, bendU), 1, 1); }
      this.frames[k].visible = true; this.laces[k].forEach((c, i) => { c.visible = f >= T.lace + 6 + i * 6 + k * 3; }); });
    // ---- footprints: deep holes while wading, shallow shoe prints on top ----
    this.prints.forEach((p) => (p.visible = false));
    if (f >= T.top && f < T.evening) this.prints.forEach((p, k) => { p.visible = true; p.position.set(0.15 * (k % 2 ? 1 : -1), 0.012, 0.8 - 0.55 * k); p.scale.set(1.6, 3.0, 1); });
    // ---- camp fire + meat on the rack at the end ----
    { const fl = f < T.moose || f >= T.evening ? 1 : 0; this.flames.forEach((m, k) => { m.visible = fl > 0; const h = 0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7); m.scale.set(1, h, 1); m.position.y = 0.05 + 0.22 * h; });
      this.fireL.position.set(CAMP[0], 0.8, CAMP[2]); this.fireL.intensity = fl * (4 + Math.sin(f * 0.7)) * (1 + eve); if (fl) this.puffs.column(f, { at: [CAMP[0], 0.8, CAMP[2]], t0: 0, k: 10, life: 60, rise: 1.6, spread: 0.5, size: [0.15, 0.6], col: "#a8a8b0", op: 0.4, seed: 43 }); }
    this.rackMeat.forEach((m) => (m.visible = f >= T.eats)); this.meat.visible = f >= T.evening && f < T.eats;
    // breath in the cold
    this.drift.visible = false; this.people(f);
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  shoeFeet(fig: THREE.Object3D) { const P = fig.userData.parts as Record<string, THREE.Object3D>; [P.footL, P.footR].forEach((ft, k) => { const g = this.shoes[k], w = new THREE.Vector3(); ft.getWorldPosition(w); g.position.set(w.x, Math.max(0.02, w.y - 0.04), w.z); g.rotation.set(0, fig.rotation.y, 0); g.scale.set(1, 1, 1); }); }

  people(f: number) {
    const PI = Math.PI, fam = (face: string, sit: boolean) => { this.act("w", WIFE, [CAMP[0] - 0.9, 0, CAMP[2] + 0.4], 0.4, sit ? "sit" : "stand", f * 0.3, { face }); this.act("k", KID, [CAMP[0] - 0.4, 0, CAMP[2] + 0.8], 0.2, sit ? "sit" : "stand", f * 0.3 + 2, { face }); };
    if (f < T.moose) { fam("frown", false); this.act("h", HERO, [CAMP[0] + 0.7, 0, CAMP[2] + 0.3], -0.3, "stand", f * 0.3, { face: "frown" }); return; }
    if (f < T.crust) { const deep = f < T.sink ? 0.55 : 0.55 + 0.25 * E(f, T.sink, T.sink + 20), z = f < T.wade ? 0.2 : 0.2 - 0.012 * (f - T.wade);
      this.drift.visible = true; this.drift.position.set(0, 0, Math.max(-0.8, z)); this.drift.scale.set(1.0, 0.7 + 0.6 * deep, 0.9);
      this.act("h", HERO, [0, -0.15 * deep, Math.max(-0.8, z)], PI, f < T.wade ? "stand" : "walk", f * 0.15, { face: f >= T.sink ? "o" : "frown", held: "spear" });
      if (f >= T.wade) this.puffs.column(f, { at: [0, 0.1, Math.max(-0.8, z) - 0.2], t0: T.wade, k: 10, life: 20, rise: 0.4, spread: 0.6, size: [0.08, 0.25], col: "#ffffff", op: 0.7, seed: 31 }); return; }
    if (f < T.bend) { const fall = E(f, T.breaks + 4, T.breaks + 14); if (fall > 0) { this.drift.visible = true; this.drift.position.set(0, 0, -1.6 + 0.4 * E(f, T.crust, T.breaks)); this.drift.scale.set(1.1, 0.3 + 0.9 * fall, 1.0); } this.act("h", HERO, [0, 0.05 - 0.4 * fall, -1.6 + 0.4 * E(f, T.crust, T.breaks)], PI, fall > 0 ? "shock" : "walk", f * 0.2, { face: fall > 0 ? "o" : "grin", held: "spear" }); return; }
    if (f < T.strap + 20) { this.act("h", HERO, [WORK[0], 0, WORK[2] - 0.75], 0, "kneel", f * 0.4, { face: "grin", armR: -1.0 + 0.2 * Math.sin(f * 0.6), armL: -1.0 + 0.2 * Math.cos(f * 0.6), pitch: 0.35 }); return; }
    if (f < T.top) { const fig = this.act("h", HERO, [WORK[0], 0, WORK[2] - 0.2], f < T.spread ? 0 : PI * 0.5, "stand", f * 0.3, { face: "grin" }); this.shoeFeet(fig);
      if (f >= T.spread) this.labels.push({ t: "WEIGHT SPREAD", col: "#2a7aff", p: [WORK[0] + 0.35, 0.35, WORK[2] - 0.2], a: E(f, T.spread + 6, T.spread + 14) }); return; }
    if (f < T.chest) { const z = 0.8 - 0.02 * (f - T.top); const fig = this.act("h", HERO, [0.1, 0, z], PI, "walk", f * 0.3, { face: "grin", held: "spear" }); this.shoeFeet(fig); return; }
    if (f < T.dont) { this.act("h", HERO, [-3.0, 0, 1.0], PI * 0.8, "walk", f * 0.3, { face: "grin", held: "spear" }); this.shoes.forEach((g) => (g.visible = false)); return; }
    if (f < T.evening) { const u = E(f, T.dont, T.evening), fig = this.act("h", HERO, [lerp(1.2, 2.8, u), 0, lerp(MZ + 2.8, MZ + 1.4, u)], PI * 0.75, "run", f * 0.4, { face: "grin", held: "spear" }); this.shoeFeet(fig); return; }
    if (f < T.eats) { const u = E(f, T.evening, T.eats), p: V3 = [lerp(-1.0, 0.6, u), 0, lerp(-0.6, 2.0, u)]; const fig = this.act("h", HERO, p, 0.2, "carry", f * 0.3, { face: "grin" }); this.shoeFeet(fig);
      this.meat.position.set(p[0] - 0.15, 0, p[2] - 1.2); this.meat.rotation.y = 0.2; return; }
    fam("grin", true); this.shoes.forEach((g) => (g.visible = false)); this.act("h", HERO, [CAMP[0] + 0.8, 0, CAMP[2] + 0.4], -0.5, "sit", f * 0.3, { face: "grin" });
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
void hash;
