// History Reloaded "Your village is getting sick. You only have sand" (layered sand filter + boiling), toon look of hr_fire_fungus.
// A muddy pond -> drink it, cramps (fail) -> let it settle, still cloudy (fail) -> a clay pot with a hole, filled in layers: stones,
// pebbles, charcoal, sand (cutaway) -> muddy water poured in, trickles down, drips out clear -> boiled, as old Indian medical texts said
// -> the muddy pond becomes clean water -> the village stops getting sick.
import * as THREE from "three";
import words from "../../../data/hr_sand_filter_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const SFW = words.words as Word[];
export const SF_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(SFW, SF_FRAMES);
export const T = { pot0: s(1), drink: s(2), cramps: s(3), settle: s(4), cloudy: s(5), hole: s(6), layers: s(7), pour: s(8), trickle: s(9), boil: s(10), clean: s(11), well: s(12), end: SF_FRAMES };
const OPEN = 40;
export const SF_FAILS = () => [T.cramps + 6, T.cloudy + 6];
export const SF_KEYS = ["sick", "muddy", "pond", "sand", "stones", "pot", "drink", "stomach", "cramps", "settle", "cloudy", "hole", "layers", "pebbles", "charcoal", "pour",
  "trickles", "drips", "clear", "boil", "Indian", "thousand", "clean", "water", "village"];
export const sfTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: T.layers + 10, b: T.pour, text: "LAYERED FILTER", col: "#ffd21e", size: 80, stamp: true },
  { a: T.boil + 60, b: T.clean, text: "2,000 YEARS AGO", col: "#ffd21e", size: 80, stamp: true },
];

// ---------------- layout ----------------
const POND: V3 = [-3.0, 0, -1.2], FP: V3 = [0, 0.7, 0], BOWL: V3 = [0, 0, 0], FIRE: V3 = [1.9, 0, -0.6], VIL: V3 = [-1.2, 0, -2.6];

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [-1.4, 1.4, 3.4], [-2.6, 0.6, -1.4], 46, [-1.5, 1.3, 3.0], [-2.6, 0.6, -1.4], 44),   // 1. the sick village by the muddy pond
  sh(T.pot0, [0.8, 1.4, 3.4], [0.0, 0.6, 0.2], 46),                                         // 2. sand, stones and a pot
  sh(T.drink, [-1.0, 1.7, 3.4], [-2.4, 1.2, -0.1], 46),                                     // 3. drink it
  sh(T.cramps, [-0.9, 1.6, 3.5], [-2.4, 1.0, -0.1], 46),                                    // 4. cramps
  sh(T.settle, [-0.9, 1.6, 2.5], [-1.8, 0.5, -0.05], 44),                                     // 5. let the mud settle (a bowl)
  sh(T.hole, [0.9, 1.6, 2.2], [0.0, 0.9, 0.0], 44),                                         // 6. punch a hole
  sh(T.layers, [0.0, 1.15, 3.6], [0.0, 1.05, 0.0], 38),                                     // 7. cutaway: the layers go in
  sh(T.pour, [1.6, 2.2, 3.4], [0.2, 1.3, 0.0], 44),                                         // 8. pour the muddy water in
  sh(T.trickle, [0.0, 0.95, 3.9], [0.0, 0.85, 0.0], 40),                                    // 9. cutaway: down through the layers, clear drips out
  sh(T.trickle + 120, [0.7, 0.6, 1.6], [0.0, 0.2, 0.0], 42),                                // 9b. the clear water in the bowl
  sh(T.boil, [3.2, 1.3, 2.2], [1.9, 0.5, -0.6], 44),                                        // 10. boil it
  sh(T.clean, [-1.0, 1.6, 3.6], [-1.6, 1.1, -0.2], 46),                                     // 11. the muddy pond becomes clean water
  sh(T.well, [0.2, 1.8, 5.4], [-1.0, 0.8, -1.4], 46, [0.4, 2.0, 6.0], [-1.0, 0.8, -1.4], 46), // 12. the village stops getting sick
]);
export const SF_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : SF_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };
const cutaway = (f: number) => (f >= T.layers && f < T.pour) || (f >= T.trickle && f < T.trickle + 120);

// ---------------- people ----------------
const HERO: PersonOpts = MAN(6, { tunic: "#f0e8d0", legs: "#e8dcc0", hat: "turban", hatCol: "#e08a2a", beard: "#1a1410", belt: "#8a5a30" });
const VA: PersonOpts = MAN(2, { tunic: "#c84a3a", legs: "#7a5a3a", robe: true, hair: "#1a1410" });
const VB: PersonOpts = MAN(4, { tunic: "#4a7aa8", legs: "#e8dcc0", hat: "turban", hatCol: "#f0e8d0" });
const VK: PersonOpts = MAN(5, { tunic: "#e0b030", legs: "#7a5a3a", hair: "#1a1410" });

// ---------------- the filter pot: wall loop with a hole in the bottom; inner radius by height for the layers ----------------
const POTP: [number, number][] = [[0.05, 0.0], [0.18, 0.0], [0.36, 0.2], [0.4, 0.5], [0.36, 0.8], [0.38, 0.86], [0.34, 0.86], [0.32, 0.8], [0.36, 0.5], [0.32, 0.21], [0.16, 0.04], [0.05, 0.04]];
const INNER: [number, number][] = [[0.16, 0.04], [0.32, 0.21], [0.36, 0.5], [0.32, 0.8]];
const rIn = (y: number) => { for (let i = 0; i < INNER.length - 1; i++) { const [r0, y0] = INNER[i], [r1, y1] = INNER[i + 1]; if (y <= y1) return lerp(r0, r1, cl((y - y0) / (y1 - y0))); } return INNER[INNER.length - 1][0]; };
const layerP = (y0: number, y1: number): [number, number][] => { const P: [number, number][] = [[0.0, y0]]; for (let k = 0; k <= 6; k++) { const y = lerp(y0, y1, k / 6); P.push([rIn(y) - 0.004, y]); } P.push([0.0, y1]); return P; };
const LAYERS: { y0: number; y1: number; col: string; face: string; name: string }[] = [
  { y0: 0.04, y1: 0.2, col: "#5a5a64", face: "#62626c", name: "STONES" }, { y0: 0.2, y1: 0.33, col: "#98845a", face: "#a8946a", name: "PEBBLES" },
  { y0: 0.33, y1: 0.46, col: "#262626", face: "#383838", name: "CHARCOAL" }, { y0: 0.46, y1: 0.6, col: "#dcc488", face: "#f0c060", name: "SAND" }];
const lathe = (pr: [number, number][], half: boolean, seg = 36) => new THREE.LatheGeometry([...pr, pr[0]].map(([r, y]) => new THREE.Vector2(r, y)), seg, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2);
const face = (pr: [number, number][], col: string) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  for (const sd of [1, -1]) { const f = mesh(new THREE.ShapeGeometry(new THREE.Shape(pr.map(([r, y]) => new THREE.Vector2(sd * r, y)))), m, [0, 0, 0], false); f.userData.toon = true; f.userData.noInk = true; g.add(f);
    g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pr.map(([r, y]) => new THREE.Vector3(sd * r, y, 0.002))), new THREE.LineBasicMaterial({ color: "#1a1008" }))); } g.userData.m = m; return g; };

const n1 = vn(111), n2 = vn(112);
const dirtFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.85 + 0.2 * h; return [196 * k, 150 * k, 100 * k, h]; };

export class FilterStage extends HRStage {
  focus = 3; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  fireL = new THREE.PointLight("#ff9a30", 0, 6, 1.3);
  pondM!: THREE.MeshStandardMaterial; full!: THREE.Group; cut!: THREE.Group; layF: THREE.Mesh[] = []; layC: THREE.Group[] = []; mudF!: THREE.Mesh; mudC!: THREE.Group;
  bowlW!: THREE.Mesh; setBowl!: THREE.Group; setW!: THREE.Mesh; cookPot!: THREE.Group; flames: THREE.Mesh[] = []; cup!: THREE.Group; cupW!: THREE.Mesh; heap!: THREE.Group; jug!: THREE.Group;

  constructor() {
    super({ skyTop: "#5a9ae0", skyHor: "#ffe8c8", sun: [-8, 16, 6], shadow: 14, sunI: 2.6 });
    this.sun.color.set("#fff0d0"); this.hemi.intensity = 1.25; this.base.hemi = 1.25; this.scene.add(this.fireL);
    const Rt = this.root;
    const dt = texPair("sfdirt", 512, dirtFn, [40, 40], 2.5); { const c = dt.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; void hatch; void c; /* no ink hatch on the ground: read as moire */ } dt.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(300, 300, 120, 120); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot((x - POND[0]) / 1.6, (z - POND[2]) / 1.1); p.setY(i, d < 1.2 ? -0.18 * (1 - (d / 1.2) ** 2) : 0); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: dt.map, normalMap: dt.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    this.pondM = new THREE.MeshStandardMaterial({ color: "#7a5a32", roughness: 0.4 }); { const p = mesh(new THREE.CircleGeometry(1, 32), this.pondM, [POND[0], -0.05, POND[2]], false); p.scale.set(1.75, 1.2, 1); p.rotation.x = -Math.PI / 2; p.userData.noInk = true; Rt.add(p); }
    // village: mud huts with thatch, trees, far hills
    const hut = (x: number, z: number, i: number) => { Rt.add(mesh(cyl(0.9, 0.95, 1.4, 16), M("#c8905a", 1), [x, 0.7, z])); Rt.add(mesh(new THREE.ConeGeometry(1.2, 1.1, 16), M("#c8a050", 1), [x, 1.95, z]));
      Rt.add(mesh(new THREE.PlaneGeometry(0.6, 1.0), M("#3a2214", 1), [x, 0.5, z + 0.955], false)); void i; };
    hut(VIL[0] - 1.5, VIL[2] - 1.0, 1); hut(VIL[0] + 1.8, VIL[2] - 1.6, 2); hut(VIL[0] - 4.2, VIL[2] + 0.4, 3);
    const tree = (x: number, z: number, h: number) => { Rt.add(mesh(cyl(0.12, 0.18, h, 8), M("#6a4a2e", 1), [x, h / 2, z])); for (let k = 0; k < 4; k++) Rt.add(mesh(new THREE.SphereGeometry(0.9, 10, 8), M(k % 2 ? "#4a8a3a" : "#5a9a44", 0.9), [x + 0.6 * Math.cos(k * 1.7), h + 0.3 * (k % 2), z + 0.6 * Math.sin(k * 1.7)])); };
    tree(3.6, -2.6, 2.8); tree(-6.5, -3.2, 3.2); for (let i = 0; i < 16; i++) tree(-30 + 60 * hash(i * 3.1), -10 - 20 * hash(i * 5.3), 2.5 + 2 * hash(i));
    for (let i = 0; i < 6; i++) { const d = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#8aa070", 1), [-120 + 45 * i, 0, -90 - 20 * hash(i)], false); d.scale.set(30, 10 + 8 * hash(i * 2), 14); d.userData.noInk = true; Rt.add(d); }
    for (let i = 0; i < 5; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 111), transparent: true, depthWrite: false, fog: false, color: "#ffffff" }), [-150 + 75 * i, 50 + 20 * hash(i), -170], false); c.userData.toon = true; Rt.add(c); }
    // ---- the filter pot on a tripod over a catch bowl ----
    const clayM = new THREE.MeshStandardMaterial({ color: "#c0683a", roughness: 1, side: THREE.DoubleSide });
    this.full = new THREE.Group(); this.full.position.set(...FP); Rt.add(this.full); this.full.add(mesh(lathe(POTP, false), clayM, [0, 0, 0]));
    this.cut = new THREE.Group(); this.cut.position.set(...FP); Rt.add(this.cut); this.cut.add(mesh(lathe(POTP, true), clayM, [0, 0, 0])); this.cut.add(face(POTP, "#e0905a"));
    for (const L of LAYERS) { const m = new THREE.MeshStandardMaterial({ color: L.col, roughness: 1, side: THREE.DoubleSide }); const lf = mesh(lathe(layerP(L.y0, L.y1), false), m, [0, 0, 0]); lf.userData.noInk = true; this.full.add(lf); this.layF.push(lf);
      const g = new THREE.Group(); const lc = mesh(lathe(layerP(L.y0, L.y1), true), m, [0, 0, 0]); lc.userData.noInk = true; g.add(lc); g.add(face(layerP(L.y0, L.y1), L.face)); this.cut.add(g); this.layC.push(g); }
    { const m = new THREE.MeshStandardMaterial({ color: "#7a5a32", roughness: 0.4, side: THREE.DoubleSide }); this.mudF = mesh(lathe(layerP(0.6, 0.74), false), m, [0, 0, 0]); this.mudF.userData.noInk = true; this.full.add(this.mudF);
      this.mudC = new THREE.Group(); const mc = mesh(lathe(layerP(0.6, 0.74), true), m, [0, 0, 0]); mc.userData.noInk = true; this.mudC.add(mc); this.mudC.add(face(layerP(0.6, 0.74), "#9a7444")); this.cut.add(this.mudC); }
    { const wm = M("#6a4a2e", 1); const ring = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), wm, [FP[0], FP[1] - 0.026, FP[2]]); ring.rotation.x = Math.PI / 2; Rt.add(ring);
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5, top = new THREE.Vector3(0.21 * Math.cos(a), FP[1] - 0.03, 0.21 * Math.sin(a)), bot = new THREE.Vector3(0.62 * Math.cos(a), 0, 0.62 * Math.sin(a));
        const L = top.distanceTo(bot), leg = mesh(cyl(0.025, 0.03, L, 6), wm, [0, 0, 0]); leg.position.copy(top.clone().add(bot).multiplyScalar(0.5)); leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().sub(top).normalize()); Rt.add(leg); } }
    const bowl = (r: number, h: number): [number, number][] => [[0, 0], [r * 0.55, 0], [r, h], [r - 0.02, h], [r * 0.55 - 0.02, 0.02], [0, 0.02]];
    { const g = new THREE.Group(); g.position.set(...BOWL); Rt.add(g); g.add(mesh(lathe(bowl(0.32, 0.16), false), clayM, [0, 0, 0])); this.bowlW = mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshStandardMaterial({ color: "#5ab0f0", roughness: 0.2 }), [0, 0.03, 0], false); this.bowlW.rotation.x = -Math.PI / 2; this.bowlW.userData.noInk = true; g.add(this.bowlW); }
    // the settling bowl (fail 2)
    { const g = new THREE.Group(); g.position.set(-1.6, 0, 0.3); Rt.add(g); this.setBowl = g; g.add(mesh(lathe(bowl(0.3, 0.16), false), clayM, [0, 0, 0])); this.setW = mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshStandardMaterial({ color: "#8a6a3a", roughness: 0.3 }), [0, 0.13, 0], false); this.setW.rotation.x = -Math.PI / 2; this.setW.userData.noInk = true; g.add(this.setW); }
    // sand / stones heap (what you have)
    { const g = new THREE.Group(); g.position.set(0.9, 0, 0.9); Rt.add(g); this.heap = g; const sm = mesh(new THREE.SphereGeometry(0.35, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#e0c888", 1), [0, 0, 0]); sm.scale.y = 0.55; g.add(sm);
      for (let k = 0; k < 7; k++) { const st = mesh(new THREE.DodecahedronGeometry(0.07 + 0.03 * hash(k), 0), M("#8a8a92", 1), [-0.55 + 0.12 * k, 0.05, 0.3 + 0.08 * Math.sin(k * 2)]); st.scale.y = 0.7; g.add(st); }
      for (let k = 0; k < 5; k++) { const c = mesh(new THREE.DodecahedronGeometry(0.06, 0), M("#262626", 1), [0.4 + 0.08 * (k % 3), 0.05, -0.2 + 0.1 * Math.floor(k / 3)]); g.add(c); } }
    // cooking pot over the fire (boil)
    { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const st = mesh(new THREE.DodecahedronGeometry(0.1, 0), M("#7a7a80", 1), [FIRE[0] + 0.38 * Math.cos(a), 0.06, FIRE[2] + 0.38 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); }
      const g = new THREE.Group(); g.position.set(FIRE[0], 0.42, FIRE[2]); Rt.add(g); this.cookPot = g; g.add(mesh(lathe([[0, 0], [0.15, 0], [0.28, 0.12], [0.27, 0.3], [0.22, 0.38], [0.2, 0.38], [0.25, 0.3], [0.26, 0.12], [0.14, 0.02], [0, 0.02]], false), M("#3a3a3a", 0.6), [0, 0, 0]));
      const w = mesh(new THREE.CircleGeometry(0.24, 20), M("#6ab8f0", 0.2), [0, 0.3, 0], false); w.rotation.x = -Math.PI / 2; w.userData.noInk = true; g.add(w);
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2, st = mesh(new THREE.DodecahedronGeometry(0.12, 0), M("#6a6a70", 1), [FIRE[0] + 0.26 * Math.cos(a), 0.2, FIRE[2] + 0.26 * Math.sin(a)]); Rt.add(st); }
      for (let k = 0; k < 7; k++) { const fl = mesh(new THREE.ConeGeometry(0.06, 0.32, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.4 }), [FIRE[0] + 0.1 * Math.cos(k * 2.4) * (k ? 1 : 0), 0.16, FIRE[2] + 0.1 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); } }
    // a drinking cup (muddy, then clear) and the pouring jug
    { const g = new THREE.Group(); Rt.add(g); this.cup = g; g.add(mesh(lathe([[0, 0], [0.05, 0], [0.07, 0.1], [0.06, 0.1], [0.045, 0.01], [0, 0.01]], false), clayM, [0, 0, 0])); this.cupW = mesh(new THREE.CircleGeometry(0.06, 14), M("#7a5a32", 0.3), [0, 0.085, 0], false); this.cupW.rotation.x = -Math.PI / 2; this.cupW.userData.noInk = true; g.add(this.cupW); }
    { const g = new THREE.Group(); Rt.add(g); this.jug = g; g.add(mesh(lathe([[0, 0], [0.12, 0], [0.16, 0.12], [0.11, 0.25], [0.06, 0.32], [0.05, 0.32], [0.1, 0.25], [0.14, 0.12], [0.1, 0.02], [0, 0.02]], false), clayM, [0, 0, 0])); }
    this.toon.apply(this.scene);
  }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f)); const xr = cutaway(f);
    // pond: muddy brown -> (on 'clean') the cup and bowl show clear water side by side; flies over the pond while sick
    if (f < T.clean) for (let k = 0; k < 3; k++) this.puffs.column(f, { at: [POND[0] + 0.6 * (k - 1), 0.4, POND[2]], t0: 0, k: 5, life: 30, rise: 0.1, spread: 0.6, size: [0.025, 0.025], col: "#1a1a1a", op: 0.9, seed: 3 + k });
    // ---- settle: the bowl sits, the mud only partly sinks ----
    this.setBowl.visible = f >= T.settle && f < T.hole; (this.setW.material as THREE.MeshStandardMaterial).color.set(new THREE.Color("#7a5a32").lerp(new THREE.Color("#a89a70"), 0.5 * E(f, T.settle + 10, T.cloudy)));
    this.heap.visible = f >= T.pot0 && f < T.pour;
    // ---- the filter: pot full/cut; hole punched; layers in one by one; muddy water poured, sinks through; drips out clear ----
    const potOn = f >= T.pot0; this.full.visible = potOn && !xr; this.cut.visible = potOn && xr;
    if (f >= T.hole + 20 && f < T.hole + 34) this.impact(f, "hole", T.hole + 20, [FP[0], FP[1] + 0.06, FP[2]], "#ffe0a0", 0.5);
    const lt = (k: number) => T.layers + 20 + k * 44; this.layF.forEach((m, k) => { const u = E(f, lt(k), lt(k) + 16); m.visible = u > 0.01; m.scale.set(1, Math.max(1e-3, u), 1); this.layC[k].visible = m.visible; this.layC[k].scale.set(1, Math.max(1e-3, u), 1);
      if (f >= lt(k) && f < lt(k) + 18) this.puffs.column(f, { at: [FP[0], FP[1] + 1.1, FP[2]], t0: lt(k), k: 14, life: 12, rise: -0.6, spread: 0.3, size: [0.05, 0.05], col: LAYERS[k].col, op: 1, seed: 11 + k });
      if (xr && f >= lt(k) + 10 && f < T.pour && k !== 1) this.labels.push({ t: LAYERS[k].name, col: k === 2 ? "#1a1a1a" : k === 3 ? "#b08a20" : "#5a5a62", p: [FP[0] + 0.62, FP[1] + (LAYERS[k].y0 + LAYERS[k].y1) / 2, 0.02], a: E(f, lt(k) + 10, lt(k) + 18) }); });
    const pourU = E(f, T.pour + 10, T.pour + 40), sink = E(f, T.trickle + 10, T.trickle + 150), mud = pourU * (1 - sink); this.mudF.visible = mud > 0.02; this.mudF.scale.set(1, Math.max(1e-3, mud), 1); this.mudC.visible = this.mudF.visible; this.mudC.scale.copy(this.mudF.scale);
    // the jug pours
    { const on = f >= T.pour && f < T.pour + 60; this.jug.visible = on; if (on) { this.jug.position.set(FP[0] + 0.55, FP[1] + 1.05, FP[2] + 0.05); this.jug.rotation.z = 1.9 * E(f, T.pour + 2, T.pour + 12); if (f >= T.pour + 10) this.glowP.column(f, { at: [FP[0] + 0.25, FP[1] + 0.95, FP[2]], t0: T.pour + 10, k: 18, life: 10, rise: -0.3, spread: 0.05, size: [0.035, 0.035], col: "#8a6a3a", op: 1, seed: 21 }); } }
    // water moving down through the layers (cutaway), brown at the top, blue at the bottom; clear drops from the hole into the bowl
    if (f >= T.trickle && f < T.boil) { if (xr) for (let k = 0; k < 4; k++) this.glowP.column(f, { at: [FP[0] - 0.15 + 0.1 * k, FP[1] + 0.58, 0.03], t0: T.trickle + 4 * k, k: 6, life: 40, rise: -0.5, spread: 0.06, size: [0.03, 0.03], col: k % 2 ? "#a87a44" : "#5ab0ff", op: 1, seed: 31 + k });
      for (let t = T.trickle + 30; t <= f; t += 9) if (f - t < 14) this.glowP.put([FP[0], FP[1] - 0.02 - (FP[1] - 0.05) * ((f - t) / 14), FP[2]], 0.035, "#5ab0ff", 1); }
    { const fill = E(f, T.trickle + 30, T.boil); this.bowlW.visible = fill > 0.02; this.bowlW.position.y = 0.03 + 0.1 * fill; this.bowlW.scale.setScalar(0.6 + 0.45 * fill); }
    // ---- boil ----
    { const fl = f >= T.boil - 10 && f < T.clean ? E(f, T.boil - 10, T.boil + 6) : 0; this.flames.forEach((m, k) => { m.visible = fl > 0.01; const h = fl * (0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7)); m.scale.set(1, Math.max(1e-3, h), 1); });
      this.fireL.position.set(FIRE[0], 0.6, FIRE[2] + 0.3); this.fireL.intensity = 4 * fl; this.cookPot.visible = f >= T.boil - 10 && f < T.clean;
      if (fl > 0.5) { this.puffs.column(f, { at: [FIRE[0], 0.85, FIRE[2]], t0: T.boil + 20, k: 14, life: 40, rise: 1.2, spread: 0.3, size: [0.08, 0.4], col: "#ffffff", op: 0.6, seed: 41 }); this.glowP.column(f, { at: [FIRE[0], 0.72, FIRE[2]], t0: T.boil + 10, k: 12, life: 8, rise: 0.04, spread: 0.3, size: [0.03, 0.04], col: "#e8f6ff", op: 1, seed: 43 }); } }
    // ---- the cup: muddy at 'drink', clear at 'clean' ----
    this.cup.visible = (f >= T.drink && f < T.settle) || f >= T.clean; (this.cupW.material as THREE.MeshStandardMaterial).color.set(f >= T.clean ? "#6ac0ff" : "#7a5a32");
    this.people(f);
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  handPos(fig: THREE.Object3D): V3 { const h = (fig.userData.parts as { hand: THREE.Object3D }).hand, w = new THREE.Vector3(); h.getWorldPosition(w); return [w.x, w.y, w.z]; }

  people(f: number) {
    const PI = Math.PI, sick = f < T.well, vil = (face: string) => { const pose = sick ? "sit" : "cheer";
      this.act("a", VA, [-1.9, 0, -2.0], 0.2, pose, f * 0.3, { face: sick ? "frown" : "grin", pitch: sick ? 0.35 : 0 }); this.act("b", VB, [-0.7, 0, -2.2], -0.2, pose, f * 0.3 + 1, { face: sick ? "frown" : "grin", pitch: sick ? 0.35 : 0 });
      this.act("k", VK, [-1.25, 0, -1.5], 0.1, sick ? "sit" : "cheer", f * 0.3 + 2, { face }); };
    if (f < T.pot0) { vil("frown"); this.act("h", HERO, [-2.0, 0, 0.2], -PI * 0.25, "stand", f * 0.3, { face: "frown" }); return; }
    if (f < T.drink) { this.act("h", HERO, [0.7, 0, -0.5], -0.3, "point", f * 0.3, { face: "frown" }); return; }
    if (f < T.settle) { const fig = this.act("h", HERO, [-2.4, 0, -0.1], -0.2, "stand", f * 0.3, { face: f < T.cramps ? "frown" : "o", armR: f < T.cramps ? -2.0 : -0.5, armL: f < T.cramps ? undefined : -0.5, pitch: f >= T.cramps ? 0.5 : 0 });
      const hp = this.handPos(fig); this.cup.position.set(hp[0], hp[1] - 0.05, hp[2]); if (f >= T.cramps) this.cup.position.set(-2.2, 0.0, 0.35); return; }
    if (f < T.hole) { this.act("h", HERO, [-2.25, 0, -0.35], PI * 0.25, "kneel", f * 0.3, { face: f >= T.cloudy ? "frown" : "calm", pitch: 0.4 }); return; }
    if (f < T.trickle) { this.act("h", HERO, [-0.85, 0, -0.55], PI * 0.4, f < T.layers ? "dig" : "stand", f * 0.5, { face: "grin", armR: f >= T.hole && f < T.layers ? -1.4 + 0.5 * Math.sin(f * 0.9) : undefined }); return; }
    if (f < T.boil) { this.act("h", HERO, [-0.95, 0, -0.6], PI * 0.4, "kneel", f * 0.3, { face: "grin", pitch: 0.3 }); return; }
    if (f < T.clean) { this.act("h", HERO, [FIRE[0] - 0.75, 0, FIRE[2] + 0.4], PI * 0.4, "stir", f * 0.4, { face: "grin" }); return; }
    if (f < T.well) { const fig = this.act("h", HERO, [-1.6, 0, -0.4], 0.1, "stand", f * 0.3, { face: "grin", armR: -1.6 }); const hp = this.handPos(fig); this.cup.position.set(hp[0], hp[1] - 0.05, hp[2]); return; }
    vil("grin"); const fig = this.act("h", HERO, [-0.2, 0, -1.0], 0.3, "cheer", f * 0.3, { face: "grin" }); void fig; this.cup.position.set(0.25, 0, -0.6);
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 6, 14, c[2] + 6); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
void hash;
