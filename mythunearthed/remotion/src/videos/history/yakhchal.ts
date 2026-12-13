// History Reloaded v3, "Yakhchal" (ancient Persia). Formula: question hook -> absurd fails -> real fix -> twist.
// One desert world along z (cut plane x = 0, camera on -x): the fail camp (z -44..-12: a bowl, a snow basket, a hole, a roofed
// hole), then the yakhchal: the east-west shade wall (z 9..10.4), the shaded pool north of it (z 10.4..17), the cut-away dome
// (centre z 28, walls 2 m thick) over its deep pit, and two wind towers. YOU (teal tunic, tall orange Persian hat) is the hero.
import * as THREE from "three";
import words from "../../../data/hr_yakhchal_words.json";
import { masonry, noiseTex, soilTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, side, shotAt, path, clock, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const YKW = words.words as Word[];
export const YK_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(YKW);
// sentence 0 = the cold open ("This is a freezer. In the desert. With no electricity."), 1 = the question.
// Cut from the voice: "Ancient Persia." and "Forty-five degrees in summer." (now captions over the heat shot), the snow fail,
// and everything after "In a desert." (hard end). Cut beats collapse to zero length.
export const T = {
  open2: SW(0, "in") - 2, open3: SW(0, "with") - 2, q: S(1) - 3, qd: SW(1, "desert") - 2, persia: SW(1, "without") - 2, deg: S(2) - 4, night: S(2) - 4, barely: S(3) - 4, snow: S(4) - 4, melted: S(4) - 4, hole: S(4) - 4,
  noon: S(5) - 4, roof: S(6) - 4, oven: S(7) - 4, built: S(8) - 4, wall: S(9) - 4, shadow: S(10) - 4, freeze: S(11) - 4, cut: S(12) - 4, dome: SW(12, "dome") - 2,
  thick: SW(12, "walls") - 2, mortar: SW(12, "mortar") - 2, pit: S(13) - 4, wind: S(14) - 4, stays: S(15) - 4, summer: S(16) - 4, desert: S(17) - 4,
  dessert: YK_FRAMES, today: YK_FRAMES, end: YK_FRAMES,
};
export const ykStamps = () => [
  { a: 0, b: T.open2 - 2, text: "ICE!", col: "#9ad8ff" },
  { a: T.q + 6, b: T.night - 2, text: "45°C / 113°F", col: "#ff7a2a" },
  { a: T.barely + 6, b: T.snow - 2, text: "BARELY COLD", col: "#9ad8ff" },
  { a: T.melted + 6, b: T.hole - 2, text: "X", col: "#ff3a2a" },
  { a: T.noon + 6, b: T.roof - 2, text: "X", col: "#ff3a2a" },
  { a: T.oven + 4, b: T.built - 2, text: "OVEN!", col: "#ff5a2a" },
  { a: T.freeze + 20, b: T.cut - 2, text: "ICE!", col: "#9ad8ff" },
  { a: T.mortar + 4, b: T.pit - 2, text: "2 M THICK", col: "#ffffff" },
  { a: T.summer + 2, b: T.dessert - 2, text: "STILL FROZEN", col: "#9ad8ff" },
  { a: T.dessert + 30, b: T.today - 2, text: "BRAIN FREEZE", col: "#9ad8ff" },
];

// ---------------- cast ----------------
const YOU: PersonOpts = { tunic: "#1a8a8a", legs: "#3a3a5a", hat: "persian", hatCol: "#e8902a", beard: "#1a120c", skin: skinTone(2), sash: "#c8241c", belt: "#c8241c" };
const WORK = (i: number): PersonOpts => ({ tunic: ["#d8c8a0", "#c8b088", "#e0d4b8"][i % 3], legs: "#7a6a4a", skin: skinTone(2 + (i % 2)), hair: "#1a1410", beard: i % 2 ? "#2a1e16" : undefined, hat: "turban", hatCol: ["#f0ece0", "#c8a060"][i % 2], belt: "#5a4a3a" });
const FACE = -Math.PI / 2, R = Math.PI;

// ---------------- layout ----------------
const WZ0 = 9, WZ1 = 10.4, WH = 6, WX = 16;          // the shade wall (east-west = along x)
const PZ0 = 10.6, PZ1 = 17, PX = 12;                  // the pool north of it
const DZ = 28, DR = 7, DI = 5, PIT = 6;               // dome centre, outer / inner radius, pit depth
const HOLE: V3 = [0.9, 0, -22];                      // the fail hole
const TOW = [20.5, 35.5];                            // wind towers (z)

const makeMats = () => {
  const ad = masonry(81, [214, 176, 120], 30), mud = masonry(83, [196, 150, 100], 40);
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.95, ...o });
  return {
    adobe: S2({ map: ad.map, bumpMap: ad.bump, bumpScale: 2 }), mud: S2({ map: mud.map, bumpMap: mud.bump, bumpScale: 2 }), sand: S2({ map: noiseTex(9, [226, 196, 140], 0.25) }),
    soil: S2({ map: soilTex() }), water: new THREE.MeshStandardMaterial({ color: "#3a8ab8", roughness: 0.1, transparent: true, opacity: 0.85 }),
    ice: new THREE.MeshStandardMaterial({ color: "#dff4ff", roughness: 0.15, transparent: true, opacity: 0.92 }), frost: new THREE.MeshStandardMaterial({ color: "#f4fbff", roughness: 0.3, transparent: true, opacity: 0 }),
    snow: S2({ map: noiseTex(25, [244, 246, 252], 0.12), roughness: 0.7 }), wood: S2({ color: "#8a6a4a" }), clay: S2({ color: "#b8643a", roughness: 0.8 }), dark: S2({ color: "#2a2018" }),
  };
};
type Mats = ReturnType<typeof makeMats>;

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  // ground: sand everywhere, with a hole for the fail hole and the dome pit (section at x = 0)
  const PZa = DZ - 4.6, PZb = DZ + 4.6, PXb = 4.6;
  B(M.soil, [0, -9, -60], [80, -0.6, HOLE[2] - 0.6], 3); B(M.soil, [1.6, -9, HOLE[2] - 0.6], [80, -0.6, HOLE[2] + 0.6], 3); B(M.soil, [0, -9, HOLE[2] + 0.6], [80, -0.6, PZa], 3);
  B(M.soil, [PXb, -9, PZa], [80, -0.6, PZb], 3); B(M.soil, [0, -9, PZb], [80, -0.6, 80], 3); B(M.soil, [0, -9, PZa], [PXb, -PIT, PZb], 3);
  B(M.sand, [0, -0.6, -60], [80, 0, HOLE[2] - 0.6], 3); B(M.sand, [1.6, -0.6, HOLE[2] - 0.6], [80, 0, HOLE[2] + 0.6], 3); B(M.sand, [0, -0.6, HOLE[2] + 0.6], [80, 0, PZa], 3);
  B(M.sand, [PXb, -0.6, PZa], [80, 0, PZb], 3); B(M.sand, [0, -0.6, PZb], [80, 0, 80], 3);
  B(M.soil, [0, -1.2, HOLE[2] - 0.6], [1.6, -0.6, HOLE[2] + 0.6], 1);             // the fail hole floor
  // the shade wall (rises for "first, a wall"), the pool, its water / ice
  const wall = add(new THREE.Group()); wall.add(block(M.adobe, [0, 0, WZ0], [WX, WH, WZ1], 3));
  for (let x = 0.3; x < WX; x += 1.4) wall.add(block(M.adobe, [x, WH, WZ0 + 0.1], [x + 0.8, WH + 0.4, WZ1 - 0.1], 1));
  B(M.mud, [0, -1.0, PZ0], [PX, -0.02, PZ0 + 0.3], 1); B(M.mud, [0, -1.0, PZ1 - 0.3], [PX, -0.02, PZ1], 1); B(M.mud, [PX - 0.3, -1.0, PZ0], [PX, -0.02, PZ1], 1); B(M.mud, [0, -1.0, PZ0], [PX, -0.7, PZ1], 1);
  const water = add(mesh(new THREE.BoxGeometry(PX - 0.3, 0.45, PZ1 - PZ0 - 0.6), M.water, [(PX - 0.3) / 2, -0.47, (PZ0 + PZ1) / 2], false));
  const pice = add(mesh(new THREE.BoxGeometry(PX - 0.3, 0.12, PZ1 - PZ0 - 0.6), M.ice, [(PX - 0.3) / 2, -0.2, (PZ0 + PZ1) / 2], false));
  // the dome: half shell (x >= 0), its cut face, the inner surface, a door; the pit lining; stacked ice in the pit
  const dome = add(new THREE.Group());
  dome.add(mesh(new THREE.SphereGeometry(DR, 48, 24, Math.PI / 2, Math.PI, 0, Math.PI / 2), M.mud, [0, 0, DZ]));
  const inner = mesh(new THREE.SphereGeometry(DI, 40, 20, Math.PI / 2, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#a8784a", roughness: 1, side: THREE.BackSide }), [0, 0, DZ]); dome.add(inner);
  const cutF = new THREE.Mesh(new THREE.RingGeometry(DI, DR, 48, 1, 0, Math.PI), new THREE.MeshStandardMaterial({ map: noiseTex(29, [176, 120, 80], 0.4), roughness: 1, side: THREE.DoubleSide }));
  cutF.rotation.y = -Math.PI / 2; cutF.position.set(0.01, 0, DZ); dome.add(cutF);
  dome.add(block(M.dark, [3.4, 0, DZ - DR - 0.3], [5.0, 2.4, DZ - DI + 0.4], 1));       // door tunnel
  const stack: THREE.Mesh[] = []; for (let i = 0; i < 18; i++) { const c = mesh(new THREE.BoxGeometry(1.2, 0.7, 1.2), M.ice, [0.9 + (i % 3) * 1.25, -PIT + 0.35 + Math.floor(i / 9) * 0.72, DZ - 3.4 + ((i % 9) / 3 | 0) * 2.6 + (i % 2) * 0.4], false); add(c); stack.push(c); }
  // wind towers
  for (const z of TOW) { B(M.adobe, [3.0, 0, z - 1.1], [5.2, 11, z + 1.1], 2); for (let k = 0; k < 3; k++) B(M.dark, [2.98, 9.2, z - 0.8 + k * 0.6], [3.02, 10.6, z - 0.5 + k * 0.6], 1); B(M.adobe, [2.9, 11, z - 1.2], [5.3, 11.3, z + 1.2], 1); }
  // the fail camp: bowl, the roof slab over the hole, a tent; far mountains with snow
  const bowl = add(new THREE.Group()); bowl.position.set(1.4, 0, -34); bowl.add(mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.26, 18), M.clay, [0, 0.13, 0])); const bw = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 18), M.water, [0, 0.24, 0], false); bowl.add(bw);
  const roof = add(block(M.wood, [0, 0, -0.75], [1.8, 0.12, 0.75], 1)); roof.position.set(0, 0, HOLE[2]);
  B(M.clay, [3.5, 0, -42], [6.5, 2.2, -38], 1);
  for (let i = 0; i < 6; i++) { const x = 90 + (i % 3) * 30, z = -80 + i * 40, h = 30 + 12 * Math.abs(Math.sin(i * 1.7)); add(mesh(new THREE.ConeGeometry(22, h, 7), std("#a8907a", 1), [x, h / 2 - 1, z])); add(mesh(new THREE.ConeGeometry(8, h * 0.36, 7), M.snow, [x, h - 1 - h * 0.18 + 0.3, z])); }
  return { wall, water, pice, dome, stack, bowl, bw, roof };
};

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: T.qd, cam: side(T.qd, T.persia, { x: 1.3, z: -30, y: 1.75, d: 2.4, h: 0.1, yaw: -12 }, { x: 1.3, z: -30, y: 1.75, d: 2.1, h: 0.1, yaw: -6 }) },
  { at: 0, cam: side(T.q, T.qd, { z: -30, y: 2.0, d: 6.4, h: 0.1, yaw: -16 }, { z: -30, y: 2.0, d: 5.6, h: 0.1, yaw: -8 }) },
  { at: T.persia, cam: side(T.persia, T.night, { z: -30, y: 1.9, d: 9, h: 0.8, yaw: -26 }, { z: -30, y: 1.9, d: 8, h: 0.6, yaw: -18 }) },
  { at: T.night, cam: side(T.night, T.barely, { x: 1.2, z: -33.4, y: 1.0, d: 5.6, h: 0.8, yaw: -18 }, { x: 1.2, z: -33.4, y: 0.9, d: 5.0, h: 0.8, yaw: -10 }) },
  { at: T.barely, cam: side(T.barely, T.snow, { x: 1.3, z: -33.6, y: 0.5, d: 2.8, h: 0.7, yaw: -12 }, { x: 1.3, z: -33.6, y: 0.5, d: 2.4, h: 0.7, yaw: -4 }) },
  { at: T.snow, cam: side(T.snow, T.hole, { z: -29.5, y: 1.5, d: 7, h: 0.4, yaw: -14 }, { z: -24.5, y: 1.5, d: 7, h: 0.4, yaw: -8 }) },
  { at: T.noon, cam: side(T.noon, T.roof, { x: 1.0, z: HOLE[2] + 0.4, y: 1.4, d: 6.4, h: -0.4, yaw: -26 }, { x: 1.0, z: HOLE[2] + 0.4, y: 1.4, d: 5.8, h: -0.4, yaw: -20 }) },
  { at: T.oven, cam: side(T.oven, T.built, { x: 0.9, z: HOLE[2], y: 0.6, d: 4.4, h: 0.9, yaw: -8 }, { x: 0.9, z: HOLE[2], y: 0.9, d: 5.0, h: 0.9, yaw: -2 }) },
  { at: T.hole, cam: side(T.hole, T.roof, { x: 1.0, z: HOLE[2] - 0.9, y: 0.7, d: 6.6, h: 1.4, yaw: -14 }, { x: 1.0, z: HOLE[2] - 0.9, y: 0.7, d: 5.8, h: 1.4, yaw: -8 }) },
  { at: T.roof, cam: side(T.roof, T.built, { x: 1.0, z: HOLE[2] - 0.9, y: 0.8, d: 6.6, h: 1.2, yaw: -16 }, { x: 1.0, z: HOLE[2] - 0.9, y: 0.8, d: 5.8, h: 1.2, yaw: -10 }) },
  { at: T.built, cam: side(T.built, T.wall, { z: 20, y: 4.5, d: 36, h: 2.0, yaw: -26 }, { z: 21, y: 4.5, d: 32, h: 1.8, yaw: -20 }) },
  { at: T.wall, cam: side(T.wall, T.shadow, { z: WZ0 - 3, y: 3.0, d: 14, h: 0.5, yaw: -26 }, { z: WZ0 - 2, y: 3.2, d: 13, h: 0.5, yaw: -18 }) },
  { at: T.shadow, cam: side(T.shadow, T.freeze, { z: 14.6, y: 2.6, d: 15, h: 2.4, yaw: -4 }, { z: 14.6, y: 2.6, d: 14, h: 2.4, yaw: 2 }) },
  { at: T.freeze, cam: side(T.freeze, T.cut, { z: 13.5, y: 1.0, d: 9, h: 1.6, yaw: -12 }, { z: 13.5, y: 1.0, d: 8, h: 1.6, yaw: -6 }) },
  { at: T.cut, cam: side(T.cut, T.dome, { z: 15, y: 1.3, d: 9, h: 0.6, yaw: -16 }, { z: 18, y: 1.3, d: 9, h: 0.6, yaw: -10 }) },
  { at: T.dome, cam: side(T.dome, T.pit, { z: DZ, y: 1.0, d: 19, h: 0.8, yaw: -10 }, { z: DZ, y: 0.6, d: 17, h: 0.8, yaw: -4 }) },
  { at: T.pit, cam: side(T.pit, T.wind, { z: DZ, y: -2.0, d: 15, h: 0.6, yaw: -8 }, { z: DZ, y: -2.2, d: 14, h: 0.6, yaw: -2 }) },
  { at: T.wind, cam: side(T.wind, T.stays, { z: DZ, y: 5.0, d: 26, h: 1.0, yaw: -10 }, { z: DZ, y: 5.0, d: 24, h: 1.0, yaw: -4 }) },
  { at: T.stays, cam: side(T.stays, T.dessert, { z: DZ, y: -1.0, d: 16, h: 0.4, yaw: -10 }, { z: DZ, y: 0.0, d: 18, h: 0.6, yaw: -4 }) },
  { at: T.dessert, cam: side(T.dessert, T.today, { x: 1.6, z: DZ - DR - 2.4, y: 1.6, d: 3.6, h: 0.2, yaw: -16 }, { x: 1.6, z: DZ - DR - 2.4, y: 1.6, d: 3.2, h: 0.2, yaw: -8 }) },
  { at: T.today, cam: side(T.today, T.end, { z: DZ - 6, y: 4.0, d: 28, h: 1.6, yaw: -30 }, { z: DZ - 4, y: 4.5, d: 32, h: 2.0, yaw: -36 }) },
];
shots.sort((a, b) => a.at - b.at);
export const YK_CUTS = () => [...new Set([0, T.open2, T.open3, T.q, ...shots.map((s) => s.at).filter((a) => a > T.q)])];
/** the cold open: the dome full of ice in the blazing desert (payoff), then the ice up close */
const OPEN = (f: number): { g: number; cam: Cam } => f < T.open2
  ? { g: T.stays + 20 + f, cam: side(0, T.open2, { x: 1.2, z: DZ + 0.6, y: -PIT + 2.2, d: 9.5, h: 0.9, yaw: -16 }, { x: 1.2, z: DZ + 0.8, y: -PIT + 2.1, d: 8.5, h: 0.9, yaw: -8 })(f) }
  : f >= T.open3 ? { g: T.wind + 30 + (f - T.open3), cam: side(T.open3, T.q, { z: TOW[0], y: 8.5, d: 12, h: 0.3, yaw: -14 }, { z: TOW[0], y: 9.0, d: 11, h: 0.3, yaw: -8 })(f) }
  : { g: T.stays + 50 + (f - T.open2), cam: side(T.open2, T.open3, { z: DZ - 3, y: 2.6, d: 30, h: 1.6, yaw: -32 }, { z: DZ - 2, y: 2.4, d: 27, h: 1.4, yaw: -26 })(f) };

type Pose = "walk" | "stand" | "cheer" | "shock" | "point" | "sit" | "carry" | "kneel" | "stir" | "dig";
type FaceK = "calm" | "o" | "smile" | "frown" | "grin";

// ---------------- the stage ----------------
export class YakhchalStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#3a8ae0", skyHor: "#f6e6c8", sun: [-14, 30, -36], shadow: 46, sunI: 3.2 });
    this.H = build(this.M, this.root); this.groundPlane("#d8b884", 80, -0.6);
  }
  pose(f: number): Cam {
    if (f < T.q) { const o = OPEN(f); this.body(o.g, OPEN(f < T.open2 ? 0 : f < T.open3 ? T.open2 : T.open3).cam); return o.cam; }
    return this.body(f);
  }
  body(f: number, ocam?: Cam): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const sh = shotAt(shots, f), cam = shots[sh].cam(f), c0 = ocam ?? shots[sh].cam(shots[sh].at);
    // sun: shadow box per shot; during "its shadow" the sun sweeps east -> west behind the wall (pool stays shaded)
    const sweep = f >= T.shadow && f < T.freeze ? (f - T.shadow) / (T.freeze - T.shadow) : 0.5;
    const off: V3 = [-14 + 40 * (sweep - 0.5), 30 + 6 * Math.sin(Math.PI * sweep), -36];
    this.sun.target.position.set(c0.look[0], 0, c0.look[2]); this.sun.position.set(c0.look[0] + off[0], off[1], c0.look[2] + off[2]);
    // night for the bowl and for the freezing pool (eased, no strobing); heat haze otherwise
    const night = Math.max(E(f, T.night, T.night + 12) * (1 - E(f, T.barely + 20, T.barely + 32)), f >= T.freeze && f < T.cut ? E(f, T.freeze, T.freeze + 12) * (1 - E(f, T.cut - 12, T.cut)) : 0);
    this.skyMat.uniforms.top.value.set("#3a8ae0").lerp(new THREE.Color("#0a1430"), night); this.skyMat.uniforms.hor.value.set("#f6e6c8").lerp(new THREE.Color("#2a3050"), night);
    this.hemi.intensity = this.base.hemi * (1 - 0.6 * night); this.sun.intensity = this.base.sun * (1 - 0.9 * night);
    // the wall rises brick course by brick course
    const wk = f < T.wall ? 1 : E(f, T.wall + 4, T.wall + 60); H.wall.scale.y = Math.max(0.02, wk); H.wall.visible = f >= T.built;
    // pool: water -> ice; the dome stack fills; the fail props
    const frz = f < T.freeze ? 0 : E(f, T.freeze + 10, T.freeze + 40);
    H.pice.visible = frz > 0.02; (H.pice.material as THREE.MeshStandardMaterial).opacity = 0.92 * frz;
    const cutK = f >= T.cut ? E(f, T.cut + 10, T.dome) : 0;
    H.pice.scale.z = Math.max(0.05, 1 - 0.7 * cutK);
    const fill = f < T.dome ? 0 : E(f, T.dome, T.pit + 20);
    H.stack.forEach((c, i) => (c.visible = (i + 1) / H.stack.length <= fill + 0.02 || f >= T.pit + 20));
    H.dome.visible = f >= T.built; H.bowl.visible = f < T.built; H.roof.visible = f >= T.roof && f < T.built;
    (H.bw.material as THREE.MeshStandardMaterial).color.set(f >= T.barely ? "#7ab0d0" : "#3a8ab8");
    if (f < T.built) for (let i = 0; i < 6; i++) this.puffs.column(f, { at: [2 + i * 3, 0.2, -36 + i * 4], t0: 0, k: 3, life: 30, rise: 1.4, spread: 2, size: [0.6, 1.4], col: "#fff4e0", op: night > 0.3 ? 0 : 0.18, seed: i });

    // ---- YOU ----
    let p: V3 = [1.3, 0, -30], ry = FACE + 0.3, pose: Pose = "stand", face: FaceK = "calm", held: "none" | "basket" | "ice" | "cup" | "pot" = "none", armR: number | undefined, armL: number | undefined, pitch = 0;
    if (f < T.persia) { p = [1.3, 0, -30]; pose = "shock"; face = "o"; armR = -2.6; armL = -2.6; }                               // the heat: fanning
    else if (f < T.night) { pose = "stand"; face = "frown"; armR = -2.4; }
    else if (f < T.snow) { p = [1.0, 0, -32.8]; ry = FACE - 0.4; pose = f < T.barely ? "sit" : "point"; face = f < T.barely ? "smile" : "frown"; armR = f >= T.barely ? -1.2 : undefined; }
    else if (f < T.hole) {                                                                                                          // the snow basket across the desert
      const w = path(f, [[1.4, -30.5], [1.4, -24.5]], T.snow + 4, T.melted + 16); p = [w.x, 0, w.z]; ry = 0; pose = w.moving ? "carry" : "point"; held = "basket"; face = f >= T.melted ? "o" : "grin"; armR = w.moving ? undefined : -1.0;
    }
    else if (f < T.roof) { p = [1.0, 0, HOLE[2] - 1.6]; ry = 0.2; pose = f < T.hole + 16 ? "carry" : "stand"; held = f < T.hole + 16 ? "ice" : "none"; face = f >= T.noon ? "o" : "grin"; }
    else if (f < T.built) { p = [1.0, 0, HOLE[2] - 1.6]; ry = 0.2; pose = f >= T.oven ? "shock" : "point"; face = f >= T.oven ? "o" : "grin"; armR = f < T.oven ? -1.0 : undefined; pitch = f >= T.oven ? -0.3 * hump(f, T.oven, T.oven + 16) : 0; }
    else if (f >= T.shadow && f < T.freeze) { p = [0.9, 0, PZ1 - 0.15]; ry = FACE - 0.3; pose = "point"; face = "grin"; armR = -1.2; }
    else if (f < T.dessert) { p = [1.2, 0, WZ0 - 3.2]; ry = FACE + 0.5; pose = f < T.wall ? "cheer" : "point"; face = "grin"; armR = f >= T.wall ? -2.0 : undefined; }
    else { p = [1.2, 0, DZ - DR - 2.4]; ry = FACE + 0.3; pose = f >= T.dessert + 30 ? "shock" : "stand"; held = "cup"; face = f >= T.dessert + 30 ? "o" : "grin"; armL = f >= T.dessert + 30 ? -2.8 : undefined; }
    const showYou = !(f >= T.freeze && f < T.dessert) && f < T.today;
    if (showYou) act("you", YOU, p, ry, pose, f * 0.4, { face, held, armR, armL, pitch });
    if (f < T.persia) this.puffs.column(f, { at: [1.3, 1.95, -30], t0: 0, k: 5, life: 14, rise: -0.6, spread: 0.3, size: [0.06, 0.05], col: "#7ac0ff", op: 0.9 });     // sweat
    // snow basket melting: drips and a trail
    if (f >= T.snow && f < T.hole) {
      const b = this.prop("snowball", () => mesh(new THREE.SphereGeometry(0.32, 14, 10), M.snow)); const melt = E(f, T.snow + 10, T.melted + 10);
      b.position.set(p[0] + 0.05, 1.25, p[2] + 0.45); b.scale.setScalar(Math.max(0.02, 1 - melt)); b.visible = melt < 0.98;
      this.glowP.column(f, { at: [p[0], 1.0, p[2] + 0.45], t0: T.snow + 10, k: 6, life: 10, rise: -1.0, spread: 0.1, size: [0.05, 0.05], col: "#6ab0e0", op: 0.8 });
      const pd = this.prop("puddle", () => { const m = mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshStandardMaterial({ color: "#5a9ac8", roughness: 0.1, transparent: true, opacity: 0.7, depthWrite: false }), [0, 0, 0], false); m.rotation.x = -Math.PI / 2; return m; });
      pd.position.set(p[0] + 0.1, 0.012, p[2] + 0.4); pd.scale.setScalar(0.1 + 0.5 * melt);
    }
    // ice in the hole: melts by noon; roofed hole: glowing oven, steam blast
    if (f >= T.hole && f < T.built) {
      const ice = this.prop("holeIce", () => mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), M.ice));
      const inH = f >= T.hole + 16, melt = E(f, T.noon, T.noon + 30) + (f >= T.roof ? 1 : 0);
      ice.visible = melt < 0.98; ice.scale.set(1, Math.max(0.02, 1 - melt), 1);
      if (inH) ice.position.set(0.8, -1.2 + 0.2 * (1 - melt), HOLE[2]); else ice.position.set(1.0 + 0.1, 1.2, HOLE[2] - 1.15);
      if (f >= T.noon && f < T.roof) this.puffs.column(f, { at: [0.8, -0.6, HOLE[2]], t0: T.noon, k: 8, life: 16, rise: 1.6, spread: 0.6, size: [0.2, 0.6], col: "#ffffff", op: 0.6 });
      const sunS = this.prop("sunball", () => mesh(new THREE.SphereGeometry(1.0, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff2a0", fog: false }), [0, 0, 0], false));
      sunS.visible = f >= T.noon && f < T.roof; sunS.position.set(12, 7.5 + 1.5 * E(f, T.noon, T.noon + 20), HOLE[2] + 1);
      if (f >= T.roof) {
        const lift = E(f, T.oven, T.oven + 6); H.roof.position.set(0, 0.04 + 0.6 * lift, HOLE[2]); H.roof.rotation.z = 0.5 * lift;
        const hot = this.prop("hotHole", () => mesh(new THREE.BoxGeometry(1.5, 0.55, 1.1), new THREE.MeshBasicMaterial({ color: "#ff5a1a", transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0, 0], false));
        hot.position.set(0.8, -0.32, HOLE[2]); (hot.material as THREE.MeshBasicMaterial).opacity = 0.55 * E(f, T.roof + 20, T.oven);
        if (f >= T.oven) this.puffs.column(f, { at: [0.8, 0.2, HOLE[2]], t0: T.oven, t1: T.oven + 24, k: 30, life: 18, rise: 3.0, spread: 2.0, size: [0.4, 1.4], col: "#ffffff", op: 0.9 });
      } else H.roof.position.set(0, 0.04, HOLE[2]);
    }
    // ---- the yakhchal at work: wall builders, ice cutters and carriers, wind towers ----
    if (f >= T.wall && f < T.shadow) for (let i = 0; i < 4; i++) act("w" + i, WORK(i), [0.7 + i * 1.3, 0, WZ0 - 0.7 - (i % 2) * 0.5], 0, i % 2 ? "carry" : "dig", f * 0.4 + i, { held: i % 2 ? "basket" : "pick", face: "calm" });
    if (f >= T.freeze && f < T.dome) {
      for (let i = 0; i < 3; i++) act("w" + i, WORK(i), [0.9 + i * 1.6, -0.08 + 0.12 * frz, 12.2 + i * 1.4], 0.3 * i, f >= T.cut ? (i % 2 ? "dig" : "carry") : "shock", f * 0.4 + i, { held: f >= T.cut ? (i % 2 ? "saw" : "ice") : "none", face: f >= T.cut ? "grin" : "o", armR: f < T.cut ? -2.6 : undefined });
      if (f >= T.freeze && f < T.cut) this.puffs.column(f, { at: [3, 1.6, 13.5], t0: T.freeze, k: 6, life: 20, rise: 0.4, spread: 3, size: [0.12, 0.35], col: "#ffffff", op: 0.6 });
    }
    if (f >= T.cut && f < T.pit) for (let i = 0; i < 4; i++) {                                                                  // carriers: pool -> dome door
      const ph = ((f - T.cut) * 0.012 + i * 0.25) % 1, z = lerp(14, DZ - DR + 0.8, ph), x = 4.2 + (i % 2) * 0.4, inside = z > DZ - DR;
      if (!inside) act("c" + i, WORK(i + 3), [x, 0, z], 0, "carry", f * 0.5 + i, { held: "ice", face: "grin" });
    }
    if (f >= T.dome && f < T.pit) for (let i = 0; i < 3; i++) act("p" + i, WORK(i + 1), [1.2 + (i % 2) * 1.6, -PIT, DZ - 2.6 + i * 2.2], FACE + 0.4, i % 2 ? "carry" : "dig", f * 0.4 + i, { held: i % 2 ? "ice" : "pick", face: "grin" });
    if (f >= T.pit && f < T.stays) for (let i = 0; i < 2; i++) act("p" + i, WORK(i + 1), [1.0 + i * 2.2, -PIT + 0.72 * 2 + 0.1 * (i % 2), DZ - 2 + i * 2.4], FACE + 0.4, i ? "stand" : "point", f * 0.3 + i, { face: "grin", armR: i ? undefined : -1.4 });
    if (f >= T.wind && f < T.dessert) {
      for (const z of TOW) this.glowP.column(f, { at: [4.1, 11.6, z], t0: T.wind, k: 14, life: 24, rise: 4.0, spread: 1.4, size: [0.8, 0.3], col: "#ff8a40", op: 0.6, seed: z });
      this.puffs.column(f, { at: [2.2, -PIT + 1.8, DZ], t0: T.wind, k: 16, life: 30, rise: -0.4, spread: 4, size: [0.6, 1.4], col: "#bfe6ff", op: 0.35 });
      this.glowP.column(f, { at: [2.4, 2.0, DZ], t0: T.wind, k: 14, life: 26, rise: 3.5, spread: 3.5, size: [0.7, 0.3], col: "#ff9a50", op: 0.45, drift: [1.4, 2, 0] });
    }
    if (f >= T.stays && f < T.dessert) {                                                                                         // summer outside: heat haze, a melting worker outside, frost inside
      this.puffs.column(f, { at: [4, 0.4, DZ - DR - 4], t0: T.stays, k: 10, life: 30, rise: 2.0, spread: 6, size: [0.8, 1.8], col: "#fff4e0", op: 0.2 });
      act("hot", WORK(0), [1.2, 0, DZ - DR - 2.6], FACE + 0.3, "stand", f * 0.3, { face: "o", armR: -2.6 });
      act("cool", WORK(1), [1.2, -PIT + 2 * 0.72, DZ + 1.4], FACE + 0.2, "cheer", f * 0.3, { face: "grin", held: "ice" });
    }
    // dessert: the bowl of frozen noodles (faloodeh) on the cup; brain freeze stars
    if (f >= T.dessert + 30 && f < T.today) this.glowP.column(f, { at: [1.2, 2.2, DZ - DR - 2.4], t0: T.dessert + 30, k: 6, life: 14, rise: 0.3, spread: 0.6, size: [0.12, 0.06], col: "#bfe6ff", op: 1 });
    // today: tourists at the old dome
    if (f >= T.today) for (let i = 0; i < 4; i++) act("t" + i, { tunic: ["#e85a3a", "#3a6ad8", "#f0d040", "#ffffff"][i], legs: "#2a3a5a", skin: skinTone(i), hair: "#3a2a1a" }, [1.2 + (i % 2) * 1.2, 0, DZ - DR - 3 + i * 1.4], FACE + 0.4, i % 2 ? "point" : "stand", f * 0.3 + i, { face: "smile", armR: i % 2 ? -1.6 : undefined });
    this.finish();
    return cam;
  }
}
