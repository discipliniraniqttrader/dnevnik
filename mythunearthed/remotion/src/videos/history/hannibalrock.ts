// History Reloaded v3, "Hannibal's rock" (the Alps, 218 BC). Formula: question hook -> absurd fails -> real fix -> twist.
// One world along z (cut plane x = 0, camera on -x): the sea set (z ~ -80) and the Alpine path:
// flat foot (z < 6), a ledge climbing to the summit plateau (z 46..66, y 10) where the giant rock sits, then down into Italy.
// Hannibal (purple tunic, gold cape, white crest, riding the lead elephant) is the recognisable hero.
// REBUILT 13.12.2026 after the container loss: the header, T, stamps, shots, open, mountain/winter/Italy beats come from transcript
// fragments (recovery/hannibalrock_fragments.txt); makeMats/build, ele(), the sea fail and the summit (rock) beats were rewritten.
import * as THREE from "three";
import words from "../../../data/hr_hannibal_rock_words.json";
import { noiseTex, soilTex, woodTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, glow, side, shotAt, clock, flick, elephant, poseElephant, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const HNW = words.words as Word[];
export const HN_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(HNW);
// sentence 0 = the cold open ("This rock is blocking Hannibal's army. So they set it on fire."), 1 = the question.
// Cut from the voice (beats collapse to zero length): "218 BC" (now a caption), the coast/army fail, the boulders + keep climbing,
// "Go back? Not after all this.", and the whole ending after "walk into Italy" (hard end: the Italy reveal lands on the last words).
const ITALY = SW(19, "into") - 2;
export const T = {
  open2: SW(0, "so") - 2, q: S(1) - 3, q2: SW(1, "elephants") - 2, qa: SW(1, "alps") - 2,
  bc: S(2) - 4, invade: S(2) - 4, sail: S(3) - 4, navy: S(4) - 4, coast: S(5) - 4, army: S(5) - 4, mtn: S(5) - 4, walk: S(6) - 4, snow: S(7) - 4,
  slide: S(8) - 4, boulders: S(9) - 4, climb: S(9) - 4, top: S(9) - 4, rock: S(10) - 4, smash: S(11) - 4, bounce: S(12) - 4, push: S(13) - 4,
  weighs: S(14) - 4, back: S(15) - 4, not: S(15) - 4, trees: S(15) - 4, pile: SW(15, "pile") - 2, fire: SW(15, "fire") - 2, wine: S(16) - 4,
  pour: SW(16, "pour") - 2, cracks: S(17) - 4, hack: S(18) - 4, walkin: S(19) - 4, died: ITALY, matter: ITALY, italy: ITALY + 6, end: HN_FRAMES,
};

// ---------------- cast ----------------
const HAN: PersonOpts = { tunic: "#5a2a8a", legs: "#5a2a8a", cape: "#e0a820", hat: "roman", hatCol: "#f4f0e8", beard: "#1a120c", skin: skinTone(2), sash: "#e0a820", belt: "#e0a820", shield: undefined };
const SOL = (i: number): PersonOpts => ({ tunic: ["#b08a5a", "#8a7a4a", "#a0603a"][i % 3], legs: "#5a4a3a", skin: skinTone(1 + (i % 3)), hair: "#1a1410", beard: i % 2 ? "#2a1e16" : undefined, hat: i % 3 === 1 ? "headband" : "none", hatCol: "#e0a820", belt: "#4a3a2a", shield: i % 2 ? "#b8862a" : undefined });
const ROMAN = (i: number): PersonOpts => ({ tunic: "#b8241c", legs: "#5a3a2a", hat: "roman", hatCol: "#c8241c", shield: "#b8241c", skin: skinTone(i % 3), beard: i % 3 === 2 ? "#2a1e16" : undefined, belt: "#3a2a1a" });
const FACE = -Math.PI / 2, R = Math.PI;

// ---------------- the Alpine profile ----------------
const P0 = 6, SUM0 = 46, SUM1 = 66, SY = 10, RZ = 55, EL = 0.75;
/** screen-space reaction stamps */
export const hnStamps = () => [
  { a: T.open2 + 4, b: T.q - 2, text: "FIRE!", col: "#ff5a2a" },
  { a: T.q2, b: T.bc - 2, text: "x37", col: "#ffd84a" },
  { a: T.navy + 36, b: T.coast - 2, text: "X", col: "#ff3a2a" },
  { a: T.army + 14, b: T.mtn - 2, text: "X", col: "#ff3a2a" },
  { a: T.slide + 10, b: T.boulders - 2, text: "WHOOPS", col: "#9ad8ff" },
  { a: T.boulders + 20, b: T.climb - 2, text: "DUCK!", col: "#ffd84a" },
  { a: T.bounce + 2, b: T.push - 2, text: "CLANG!", col: "#ffffff" },
  { a: T.weighs + 6, b: T.back - 2, text: "X", col: "#ff3a2a" },
  { a: T.not + 4, b: T.trees - 2, text: "NO WAY", col: "#ff5a2a" },
  { a: T.pour + 10, b: T.cracks - 2, text: "TSSSS", col: "#ffffff" },
  { a: T.cracks + 4, b: T.hack, text: "CRACK!", col: "#ffd84a" },
].filter((s) => s.b > s.a);
/** height of the path at z */
export const Hz = (z: number) => (z < P0 ? 0 : z < SUM0 ? ((z - P0) / (SUM0 - P0)) * SY : z < SUM1 ? SY : Math.max(0, SY - (z - SUM1) * 0.36));
const wallH = (z: number) => (z < P0 - 2 ? 0 : z < SUM0 - 4 ? 7 + 1.5 * Math.sin(z * 0.7) + Math.sin(z * 1.9) * 0.6 : z < SUM1 ? 2.2 + 0.6 * Math.sin(z) : 0.6);
const SEA = -82, CST = -140, LEDGE = 3.4, BOT = -8.6, Z0 = -40, Z1 = 130;

// ---------------- materials + world ----------------
const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const st = soilTex().clone(); st.repeat.set(1 / 3, 1 / 3); st.needsUpdate = true;
  return {
    face: S2({ map: st, color: "#b8b0a8" }), rock: S2({ map: (() => { const t = noiseTex(31, [150, 144, 136], 0.45).clone(); t.repeat.set(0.25, 0.25); t.needsUpdate = true; return t; })() }), rock2: S2({ map: noiseTex(33, [120, 112, 104], 0.5) }),
    big: new THREE.MeshStandardMaterial({ map: noiseTex(27, [128, 120, 112], 0.55), roughness: 0.9, emissive: new THREE.Color("#ff5a18"), emissiveMap: noiseTex(29, [255, 150, 90], 0.9), emissiveIntensity: 0 }),
    snow: S2({ color: "#eef2f6", roughness: 0.7 }), path: S2({ color: "#a89880" }),
    grass: S2({ map: noiseTex(5, [110, 150, 70], 0.4), roughness: 1 }), italy: S2({ map: noiseTex(6, [120, 170, 70], 0.35), roughness: 1 }),
    water: new THREE.MeshStandardMaterial({ color: "#2a7ab0", roughness: 0.15, transparent: true, opacity: 0.8 }), sea: S2({ color: "#1a4a70", transparent: true, opacity: 0.55, depthWrite: false }),
    sand: S2({ map: noiseTex(9, [214, 196, 150], 0.25) }), wood: S2({ map: woodTex(), color: "#a87448" }), dark: S2({ map: woodTex(), color: "#5a3a22" }),
    red: S2({ color: "#a82418" }), sail: S2({ color: "#f0e6d0", side: THREE.DoubleSide }), bronze: S2({ color: "#b8862a", metalness: 0.6, roughness: 0.4 }),
    pine: S2({ color: "#2f5a34" }), ember: glow("#ff6a1a", 0.9),
  };
};
type Mats = ReturnType<typeof makeMats>;

/** a profile (z, y) pairs extruded along x from x0 to x1: section face at x0 shows the cut */
const slab = (m: THREE.Material | THREE.Material[], pts: [number, number][], x0: number, x1: number) => {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([z, y]) => sh.lineTo(z, y));
  const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 1 });
  const o = new THREE.Mesh(g, m); o.rotation.y = -Math.PI / 2; o.position.x = x1; o.castShadow = true; o.receiveShadow = true; return o;
};
const prof = (f: (z: number) => number, a: number, b: number, step = 0.5): [number, number][] => { const p: [number, number][] = [[a, BOT]]; for (let z = a; z <= b + 1e-6; z += step) p.push([z, f(z)]); p.push([b, BOT]); return p; };

const galley = (M: Mats) => {
  const g = new THREE.Group();
  const hull = mesh(new THREE.CylinderGeometry(0.9, 0.5, 9, 12, 1, false, Math.PI / 2, Math.PI), M.dark, [0, 0.6, 0]); hull.rotation.x = Math.PI / 2; hull.rotation.z = Math.PI; hull.scale.set(1.3, 1, 1); g.add(hull);
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.12, 8.6), M.wood, [0, 0.62, 0])); g.add(mesh(new THREE.BoxGeometry(2.3, 0.18, 8.8), M.red, [0, 0.5, 0]));
  const ram = mesh(new THREE.ConeGeometry(0.22, 1.2, 8), M.bronze, [0, 0.0, 5.0]); ram.rotation.x = Math.PI / 2; g.add(ram);
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 5, 8), M.dark, [0, 3.1, 0.6])); g.add(mesh(new THREE.BoxGeometry(0.05, 2.6, 3.2), M.sail, [0, 3.5, 0.6]));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.5, 3.2), M.red, [0, 4.6, 0.6]));
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const o = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), M.wood, [s * 1.6, 0.35, -3 + i * 0.95]); o.rotation.z = s * 1.1; g.add(o); }
  const st = mesh(new THREE.TorusGeometry(0.6, 0.08, 6, 12, Math.PI), M.dark, [0, 1.0, -4.4]); st.rotation.y = Math.PI / 2; g.add(st);
  return g;
};
const pineTree = (M: Mats, s = 1) => { const t = new THREE.Group(); t.add(mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.2 * s, 7), M.dark, [0, 0.6 * s, 0]));
  for (let i = 0; i < 3; i++) t.add(mesh(new THREE.ConeGeometry((1.0 - i * 0.25) * s, 1.3 * s, 9), M.pine, [0, (1.3 + i * 0.75) * s, 0])); t.add(mesh(new THREE.ConeGeometry(0.35 * s, 0.4 * s, 9), M.snow, [0, 3.0 * s, 0])); return t; };

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  // the mountain: path ledge (x 0..LEDGE) and the cliff wall behind it, both cut at x = 0 (section face shows strata)
  add(slab([M.face, M.path], prof(Hz, Z0, Z1), 0, LEDGE));
  add(slab([M.rock, M.rock], prof((z) => Hz(z) + wallH(z), Z0, Z1, 0.4), LEDGE, 40));
  // snow on the high path and wall tops, grass at the foot, Italian meadows beyond
  const band = (top: (z: number) => number, bot: (z: number) => number, a: number, b: number, st = 0.5): [number, number][] => { const p: [number, number][] = [];
    for (let z = a; z <= b + 1e-6; z += st) p.push([z, top(z)]); for (let z = b; z >= a - 1e-6; z -= st) p.push([z, bot(z)]); return p; };
  add(slab([M.snow, M.snow], band((z) => Hz(z) + 0.12, (z) => Hz(z) - 0.3, 18, SUM1 + 8), 0.02, LEDGE));
  add(slab([M.snow, M.snow], band((z) => Hz(z) + wallH(z) + 0.1, (z) => Hz(z) + wallH(z) - 0.6, 14, SUM1 + 2, 0.4), LEDGE, 40));
  add(block(M.grass, [0, -0.02, Z0], [LEDGE, 0.04, P0], 3)); add(block(M.italy, [0, -0.02, 94], [40, 0.04, Z1], 3));
  // distant peaks
  for (let i = 0; i < 9; i++) { const h = 22 + 14 * Math.sin(i * 2.3) ** 2, z = -20 + i * 18; const pk = add(mesh(new THREE.ConeGeometry(16 + 5 * Math.cos(i), h, 7), M.rock, [70 + 15 * Math.sin(i * 1.7), h / 2 - 2, z])); pk.add(mesh(new THREE.ConeGeometry((16 + 5 * Math.cos(i)) * 0.35, h * 0.33, 7), M.snow, [0, h * 0.34 + 0.4, 0])); }
  // pines on the wall top at the foot and in Italy
  for (let i = 0; i < 10; i++) { const z = 7 + i * 3.6, t = add(pineTree(M, 0.9 + 0.3 * Math.sin(i))); t.position.set(6 + 2 * Math.sin(i * 3.1), Hz(z) + wallH(z), z); }
  for (let i = 0; i < 8; i++) { const z = 96 + i * 3.4, t = add(pineTree(M, 1.1)); t.position.set(5 + 3 * Math.sin(i * 2.1), 0, z); }
  // summit: landslide scar + rubble on the plateau behind the rock
  for (let i = 0; i < 14; i++) { const r = add(mesh(new THREE.DodecahedronGeometry(0.25 + 0.35 * ((i * 37) % 10) / 10, 0), M.rock2, [LEDGE - 0.4 + (i % 4) * 0.5, SY + 0.2, RZ - 1.8 + (i * 0.71) % 4])); r.rotation.set(i, i * 2, 0); }
  // the giant rock: two halves (split by the hacking), cracks on its face
  const rock = new THREE.Group(); rock.position.set(1.6, SY, RZ); add(rock);
  const rg = new THREE.DodecahedronGeometry(2.0, 2), rp = rg.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < rp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(rp, i), n = 1 + 0.09 * Math.sin(v.x * 2.1 + v.y * 1.3) + 0.07 * Math.sin(v.z * 2.7 - v.y * 1.9); rp.setXYZ(i, v.x * n, v.y * n, v.z * n); }
  rg.computeVertexNormals();
  const whole = mesh(rg, M.big, [0, 1.85, 0]); whole.scale.set(0.95, 1.0, 1.1); rock.add(whole);
  const halves = [-1, 1].map((s) => { const h = new THREE.Group(); rock.add(h);
    const m = mesh(rg, M.big, [0, 1.85, s * 0.55]); m.scale.set(0.95, 1.0, 0.55); h.add(m); return h; });
  const cracks = [0, 1, 2, 3].map((i) => { const c = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.75), new THREE.MeshBasicMaterial({ color: "#1a0a04" }), [-1.95 + 0.12 * Math.abs(i - 1.5), 1.1 + i * 0.5, 0.15 * Math.sin(i * 2)], false); c.rotation.x = Math.PI / 2 + (i % 2 ? 0.7 : -0.7); rock.add(c); return c; });
  const rockMat = M.big;
  // the fire: logs around the rock + flames
  const pile = add(new THREE.Group()); pile.position.set(1.6, SY, RZ);
  const logs = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, l = mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 7), M.dark, [1.9 * Math.cos(a) * 0.7, 0.18 + (i % 3) * 0.22, 1.9 * Math.sin(a)]); l.rotation.set(Math.PI / 2, 0, a + 0.4); pile.add(l); return l; });
  const flames = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, c = mesh(new THREE.ConeGeometry(0.45, 1.8, 9), glow(["#ff5a10", "#ffa020", "#ffd060"][i % 3], 0.85), [1.9 * Math.cos(a) * 0.7, 0.9, 1.9 * Math.sin(a)], false); pile.add(c); return c; });
  const fl = new THREE.PointLight("#ff8a30", 0, 26, 1.6); fl.position.set(-0.8, 2.2, 0); pile.add(fl);
  // the sea set: water box with a see-through section, seabed, the raft
  add(block(M.sand, [0, -6, SEA - 30], [40, -5.8, SEA + 30], 3));
  const water = add(block(M.water, [0, -5.8, SEA - 30], [40, 0, SEA + 30], 6)); water.castShadow = false;
  const raft = add(new THREE.Group()); raft.position.set(1.8, 0, SEA);
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 8), M.wood, [-1.6 + i * 0.4, 0.05, 0]); l.rotation.x = Math.PI / 2; raft.add(l); }
  raft.add(mesh(new THREE.BoxGeometry(3.6, 0.08, 0.3), M.dark, [0, 0.27, 2.4])); raft.add(mesh(new THREE.BoxGeometry(3.6, 0.08, 0.3), M.dark, [0, 0.27, -2.4]));
  const gal = [0, 1].map(() => { const g = galley(M); add(g); return g; });
  const pines = [0, 1, 2].map((i) => { const t = add(pineTree(M, 1.0)); t.position.set(2.7 + (i % 2) * 0.6, SY, RZ - 7.0 + i * 1.3); return t; });
  return { pines, rock, whole, halves, cracks, rockMat, pile, logs, flames, fl, raft, gal, water };
};

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: 0, cam: side(T.q, T.q2, { z: -3, y: 2.4, d: 14, h: 0.8, yaw: -22 }, { z: -1, y: 2.6, d: 12, h: 0.8, yaw: -14 }) },
  { at: T.q2, cam: side(T.q2, T.qa, { z: -2, y: 1.6, d: 10, h: -0.2, yaw: -34 }, { z: -1, y: 1.6, d: 9, h: -0.2, yaw: -28 }) },
  { at: T.qa, cam: side(T.qa, T.bc, { z: 4, y: 3.0, d: 15, h: 0.4, yaw: -24 }, { z: 6, y: 4.0, d: 15, h: 0.4, yaw: -20 }) },
  { at: T.bc, cam: side(T.bc, T.sail, { x: 1.6, z: 3.4 + T.bc * 0.035, y: 3.0, d: 8.5, h: 0.4, yaw: -32 }, { x: 1.6, z: 3.6 + T.sail * 0.035, y: 3.0, d: 7.5, h: 0.3, yaw: -24 }) },
  { at: T.sail, cam: side(T.sail, T.navy, { z: SEA, y: 1.8, d: 9, h: 0.6, yaw: -16 }, { z: SEA, y: 1.8, d: 8, h: 0.6, yaw: -8 }) },
  { at: T.navy, cam: side(T.navy, T.coast, { z: SEA + 3, y: 2.2, d: 13, h: 0.8, yaw: -12 }, { z: SEA + 2, y: 2.0, d: 12, h: 0.7, yaw: -6 }) },
  { at: T.coast, cam: side(T.coast, T.army, { z: CST - 3.5, y: 1.9, d: 9, h: 0.5, yaw: -14 }, { z: CST - 2, y: 1.9, d: 8.5, h: 0.5, yaw: -8 }) },
  { at: T.army, cam: side(T.army, T.mtn, { z: CST + 2, y: 1.8, d: 10, h: 0.5, yaw: -10 }, { z: CST + 2, y: 1.8, d: 9, h: 0.5, yaw: -4 }) },
  { at: T.mtn, cam: side(T.mtn, T.walk, { z: 4, y: 3.0, d: 15, h: 0.4, yaw: -24 }, { z: 10, y: 7.0, d: 18, h: 0.4, yaw: -16 }) },
  { at: T.walk, cam: side(T.walk, T.slide, { z: 16, y: Hz(16) + 2.2, d: 9.5, h: 0.6, yaw: -16 }, { z: 18, y: Hz(18) + 2.2, d: 8.5, h: 0.6, yaw: -10 }) },
  { at: T.snow, cam: side(T.snow, T.slide, { x: 1.4, z: 18.0, y: Hz(18.0) + 3.0, d: 10.5, h: 0.6, yaw: -22 }, { x: 1.4, z: 18.6, y: Hz(18.6) + 3.0, d: 10, h: 0.6, yaw: -14 }) },
  { at: T.slide, cam: side(T.slide, T.boulders, { z: 17.6, y: Hz(17.6) + 0.3, d: 15.5, h: 0.6, yaw: -30 }, { z: 17.6, y: Hz(17.6) + 0.1, d: 15.5, h: 0.6, yaw: -26 }) },
  { at: T.boulders, cam: side(T.boulders, T.climb, { z: 22, y: Hz(22) + 2.6, d: 12, h: 0.6, yaw: -14 }, { z: 22.5, y: Hz(22.5) + 2.6, d: 11, h: 0.6, yaw: -8 }) },
  { at: T.climb, cam: side(T.climb, T.top, { z: 30, y: Hz(30) + 2.4, d: 14, h: 1.0, yaw: -30 }, { z: 36, y: Hz(36) + 2.4, d: 13, h: 1.0, yaw: -24 }) },
  { at: T.top, cam: side(T.top, T.rock, { z: 48, y: SY + 1.6, d: 9.5, h: 0.6, yaw: -18 }, { z: 50, y: SY + 1.8, d: 9.5, h: 0.6, yaw: -10 }) },
  { at: T.rock, cam: side(T.rock, T.smash, { z: 52, y: SY + 2.2, d: 9, h: -0.6, yaw: -10 }, { z: 53, y: SY + 2.6, d: 11, h: -0.8, yaw: -4 }) },
  { at: T.smash, cam: side(T.smash, T.push, { x: 1.4, z: RZ - 3.2, y: SY + 1.6, d: 4.6, h: 0.3, yaw: -18 }, { x: 1.4, z: RZ - 3.2, y: SY + 1.6, d: 4.2, h: 0.3, yaw: -10 }) },
  { at: T.push, cam: side(T.push, T.weighs, { z: RZ - 3, y: SY + 1.8, d: 9.5, h: 0.4, yaw: -16 }, { z: RZ - 3, y: SY + 1.8, d: 8.5, h: 0.4, yaw: -8 }) },
  { at: T.weighs, cam: side(T.weighs, T.back, { x: 0.9, z: RZ - 3.3, y: SY + 1.3, d: 5.2, h: 0.2, yaw: -20 }, { x: 0.9, z: RZ - 3.3, y: SY + 1.3, d: 4.6, h: 0.2, yaw: -12 }) },
  { at: T.back, cam: side(T.back, T.not, { z: 40, y: SY - 0.5, d: 12, h: 2.4, yaw: 22 }, { z: 40, y: SY - 0.5, d: 13, h: 2.6, yaw: 26 }) },
  { at: T.not, cam: side(T.not, T.trees, { x: 1.6, z: RZ - 5.5, y: SY + 2.6, d: 4.2, h: 0.2, yaw: -14 }, { x: 1.6, z: RZ - 5.5, y: SY + 2.6, d: 3.8, h: 0.2, yaw: -8 }) },
  { at: T.trees, cam: side(T.trees, T.pile, { x: 1.4, z: RZ - 5.6, y: SY + 1.9, d: 8, h: 0.5, yaw: -22 }, { x: 1.4, z: RZ - 5.2, y: SY + 1.9, d: 7, h: 0.5, yaw: -14 }) },
  { at: T.pile, cam: side(T.pile, T.fire, { z: RZ - 2, y: SY + 2.4, d: 12, h: 0.8, yaw: -16 }, { z: RZ - 1, y: SY + 2.4, d: 11, h: 0.8, yaw: -8 }) },
  { at: T.fire, cam: side(T.fire, T.fire + 55, { z: RZ, y: SY + 2.6, d: 12, h: 0.4, yaw: -10 }, { z: RZ, y: SY + 3.0, d: 13.5, h: 0.4, yaw: -4 }) },
  { at: T.fire + 55, cam: side(T.fire + 55, T.wine, { x: 1.2, z: RZ - 2.4, y: SY + 1.6, d: 6, h: 0.3, yaw: -24 }, { x: 1.2, z: RZ - 2.4, y: SY + 1.6, d: 5.4, h: 0.3, yaw: -16 }) },
  { at: T.wine, cam: side(T.wine, T.cracks, { z: RZ - 1.5, y: SY + 2.2, d: 10, h: 0.4, yaw: -14 }, { z: RZ - 1.5, y: SY + 2.2, d: 9, h: 0.4, yaw: -8 }) },
  { at: T.cracks, cam: side(T.cracks, T.hack, { z: RZ, y: SY + 2.4, d: 8, h: 0.2, yaw: -6 }, { z: RZ, y: SY + 2.4, d: 7, h: 0.2, yaw: -2 }) },
  { at: T.hack, cam: side(T.hack, T.walkin, { x: 1.2, z: RZ - 4.5, y: SY + 2.2, d: 12, h: 0.6, yaw: -38 }, { x: 1.2, z: RZ - 4.5, y: SY + 2.2, d: 11, h: 0.6, yaw: -32 }) },
  { at: T.walkin, cam: side(T.walkin, T.died, { z: RZ + 1, y: SY + 1.6, d: 11, h: 0.6, yaw: -16 }, { z: RZ + 7, y: SY + 1.0, d: 11, h: 0.6, yaw: -10 }) },
  { at: T.died, cam: side(T.died, T.matter, { z: 30, y: Hz(30) + 1.6, d: 10, h: 0.8, yaw: -12 }, { z: 30, y: Hz(30) + 1.6, d: 9, h: 0.8, yaw: -6 }) },
  { at: T.matter, cam: side(T.matter, T.end, { z: 88, y: Hz(88) + 1.6, d: 11, h: 0.6, yaw: -14 }, { z: 89, y: Hz(89) + 1.8, d: 12.5, h: 0.8, yaw: -20 }) },
];
shots.sort((a, b) => a.at - b.at);
export const HN_CUTS = () => [...new Set([0, T.open2, T.q, ...shots.map((s) => s.at).filter((a) => a > T.q)])];
/** the cold open: the rock on fire (payoff) with the army behind, then the glowing rock up close */
const OPEN = (f: number): { g: number; cam: Cam } => f < T.open2
  ? { g: Math.max(T.fire + 46, T.pour - 18) + f * 0.25, cam: side(0, T.open2, { z: RZ - 2.5, y: SY + 2.2, d: 10, h: 0.5, yaw: -20 }, { z: RZ - 2.0, y: SY + 2.2, d: 9, h: 0.5, yaw: -14 })(f) }
  : { g: Math.max(T.fire + 46, T.pour - 18) + 0.25 * T.open2 + (f - T.open2) * 0.25, cam: side(T.open2, T.q, { z: RZ - 1, y: SY + 2.8, d: 14, h: 0.4, yaw: -4 }, { z: RZ - 1, y: SY + 2.8, d: 12.5, h: 0.4, yaw: 2 })(f) };

type Pose = "walk" | "stand" | "cheer" | "shock" | "point" | "sit" | "carry" | "kneel" | "stir" | "dig" | "climb";
type FaceK = "calm" | "o" | "smile" | "frown" | "grin";

// ---------------- the stage ----------------
export class HannibalStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>; sunOff: V3 = [-30, 46, -18];
  constructor() {
    super({ skyTop: "#3a7ad0", skyHor: "#e8eef4", sun: [-30, 46, -18], shadow: 34 });
    this.H = build(this.M, this.root); this.groundPlane("#4a4038", 40, BOT);
  }
  /** an elephant on the path (or on a given floor height), with optional Hannibal riding it */
  ele(key: string, x: number, z: number, y: number | null, walk: number, o: { ry?: number; curl?: number; flap?: number; pitch?: number; rider?: boolean; face?: FaceK; armR?: number; riderPose?: Pose } = {}) {
    const g = this.prop("el" + key, () => { const e = elephant({ blanket: key === "0" ? "#5a2a8a" : ["#a8302a", "#2a5a8a", "#4a7a3a"][Number(key) % 3] || "#a8302a" }); e.scale.setScalar(EL); return e; });
    const yy = y ?? Hz(z); g.position.set(x, yy, z); g.rotation.set(o.pitch ?? 0, o.ry ?? 0, 0);
    poseElephant(g, walk, { curl: o.curl, flap: o.flap });
    if (o.rider) {
      // Hannibal sits on the saddle pad (local y 3.31, z 0.2): follow the elephant's transform
      g.updateMatrixWorld(true); const seat = new THREE.Vector3(0, 3.31, 0.15).applyMatrix4(g.matrixWorld);
      const pose = o.riderPose ?? "sit", off = pose === "sit" ? 0.47 : pose === "cheer" || pose === "point" ? 0.47 : 0.47;
      const q = this.act("han", HAN, [seat.x, seat.y - off, seat.z], o.ry ?? 0, "sit", walk, { face: o.face ?? "grin", armR: pose === "point" ? (o.armR ?? -1.5) : pose === "cheer" ? -2.7 : o.armR, armL: pose === "cheer" ? -2.7 : undefined, pitch: o.pitch });
      void q;
    }
    return g;
  }
  pose(f: number): Cam {
    if (f < T.q) { const o = OPEN(f); this.body(o.g, OPEN(f < T.open2 ? 0 : T.open2).cam); return o.cam; }
    return this.body(f);
  }
  body(f: number, ocam?: Cam): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const sh = shotAt(shots, f), cam = shots[sh].cam(f), c0 = ocam ?? shots[sh].cam(shots[sh].at);
    // the sun's shadow box follows the shot (fixed within a shot: no shimmer)
    this.sun.target.position.set(...c0.look); this.sun.position.set(c0.look[0] + this.sunOff[0], c0.look[1] + this.sunOff[1], c0.look[2] + this.sunOff[2]);
    const winter = f >= T.died && f < T.matter;
    const lapN = f >= T.hack + 6 && f < T.walkin - 4 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * 2 * cl((f - T.hack - 6) / (T.walkin - T.hack - 10))) : 0;
    this.hemi.intensity = this.base.hemi * (winter ? 0.8 : 1) * (1 - 0.6 * lapN); this.sun.intensity = this.base.sun * (winter ? 0.35 : 1) * (1 - 0.85 * lapN);
    if (lapN > 0) { this.skyMat.uniforms.top.value.lerp(new THREE.Color("#0a1430"), lapN); this.skyMat.uniforms.hor.value.lerp(new THREE.Color("#2a2a4a"), lapN); }

    // ---- hook + 218 BC: a line of elephants at the foot of the Alps, Hannibal on the first ----
    if (f < T.sail) {
      for (let i = 0; i < 7; i++) {
        const z = 2.2 - i * 4.4 + f * 0.035, x = 1.7 + 0.15 * Math.sin(i * 2);
        this.ele("" + i, x, z, 0, f * 0.18 + i, { rider: i === 0, curl: i === 0 && f >= T.bc ? hump(f, T.bc, T.bc + 30) : 0.2 * Math.sin(f * 0.05 + i), flap: 0.5 + 0.5 * Math.sin(f * 0.2 + i), armR: f >= T.invade ? -1.5 : undefined, riderPose: f >= T.invade ? "point" : "sit" });
        if (i < 6) act("s" + i, SOL(i), [0.7, 0, z - 2.2], 0, "walk", f * 0.3 + i, { held: i % 2 ? "spear" : "none", face: "calm" });
      }
      if (f >= T.bc && f < T.bc + 30) this.glowP.column(f, { at: [1.7, 3.0, 3.6 + f * 0.035], t0: T.bc, t1: T.bc + 24, k: 8, life: 12, rise: 1.2, spread: 0.6, size: [0.2, 0.5], col: "#ffffff", op: 0.6 });
    }
    H.gal.forEach((g) => (g.visible = false)); H.raft.visible = false;
    // ---- fail 1: the raft at sea, rammed by the Roman navy ----
    if (f >= T.sail && f < T.coast) {
      const ram = T.navy + 30, hit = E(f, ram, ram + 16), bob = 0.08 * Math.sin(f * 0.12);
      H.raft.visible = true; H.raft.position.set(1.8, bob - 0.9 * hit * hit, SEA); H.raft.rotation.set(0.35 * hit, 0, -0.5 * hit);
      for (let i = 0; i < 2; i++) { const z = SEA - 1.4 + i * 2.8, slide = hit * (1.6 + i * 0.8);
        this.ele("" + i, 1.6 - slide * 0.6, z, bob + 0.3 - 1.8 * hit * hit, f < ram ? 0 : 0, { rider: i === 1, ry: 0, curl: f >= ram ? 1 : 0.3 * Math.sin(f * 0.07 + i), flap: f >= ram ? 1 : 0.5, pitch: 0.3 * hit, face: f >= ram ? "o" : "smile", riderPose: "sit" }); }
      for (let i = 0; i < 3; i++) act("s" + i, SOL(i), [0.4 + i * 0.3 - hit * 1.2, bob + 0.3 - 2.2 * hit * hit, SEA + 2.4 - i * 0.8], FACE + 0.4, f >= ram ? "shock" : i === 0 ? "point" : "stand", f * 0.3 + i, { face: f >= ram ? "o" : "grin", pitch: -0.8 * hit, held: i === 2 ? "spear" : "none" });
      // the navy: two galleys sweep in from both ends; the first one rams
      if (f >= T.navy) { const k = E(f, T.navy, ram);
        H.gal[0].visible = true; H.gal[0].position.set(2.8, -0.2, lerp(SEA + 28, SEA + 6.2, k)); H.gal[0].rotation.set(0, R, -0.05 * Math.sin(f * 0.1));
        H.gal[1].visible = true; H.gal[1].position.set(6.5, -0.2, lerp(SEA - 30, SEA - 9, k)); H.gal[1].rotation.set(0, 0, 0.05 * Math.sin(f * 0.1));
        for (let i = 0; i < 6; i++) act("rn" + i, ROMAN(i), [2.4 + (i % 2) * 0.8, 0.68 - 0.2, lerp(SEA + 28, SEA + 6.2, k) - 2 + Math.floor(i / 2) * 1.2], R, f >= ram ? "cheer" : "stand", f * 0.3 + i, { face: "grin", held: f >= ram ? "none" : "spear" });
        for (const g of H.gal) for (let j = 0; j < 2; j++) this.puffs.column(f, { at: [g.position.x, 0.1, g.position.z + (g.rotation.y ? -4.6 : 4.6)], t0: T.navy, k: 8, life: 14, rise: 0.4, spread: 1.2, size: [0.3, 0.7], col: "#ffffff", op: 0.6, seed: j });
        if (f >= ram) this.puffs.column(f, { at: [1.8, 0.2, SEA + 2.6], t0: ram, t1: ram + 12, k: 40, life: 22, rise: 3.2, spread: 3.6, size: [0.4, 1.1], col: "#ffffff", op: 0.85 });
        this.impact(f, "ram", ram, [2.2, 0.6, SEA + 3.2], "#ffd080", 1.4);
      }
    }
    // ---- the mountains: the train starts up the path ----
    if (f >= T.mtn && f < T.top) {
      const lead = f < T.walk ? 6 + (f - T.mtn) * 0.05 : f < T.climb ? 16 + (f - T.walk) * 0.03 : 28 + (f - T.climb) * 0.09;
      const slipping = f >= T.slide && f < T.boulders;
      for (let i = 0; i < 4; i++) {
        let z = lead - i * 5.2; const slip = slipping && i === 1 ? 2.2 * E(f, T.slide + 10, T.slide + 30) : 0; z -= slip;
        this.ele("" + i, 1.7, z, null, slipping ? 0 : f * 0.16 + i, { rider: i === 0, ry: 0, pitch: -Math.atan(SY / (SUM0 - P0)) * (z > P0 ? 1 : 0) + (slip ? 0.15 : 0), curl: slip ? 1 : 0.1, flap: slip ? 1 : 0.5, face: f >= T.boulders && f < T.climb ? "o" : "grin" });
        if (i < 3) { const sz = z - 2.6, fall = slipping && i === 0 ? E(f, T.slide + 12, T.slide + 44) : 0;
          act("s" + i, SOL(i), [0.8 - 1.6 * fall, Hz(sz) - 3.2 * fall * fall, sz], 0, fall > 0 ? "shock" : f >= T.boulders && f < T.climb ? "shock" : "walk", f * 0.3 + i, { face: fall > 0 || (f >= T.boulders && f < T.climb) ? "o" : "calm", pitch: fall * 2.2, held: i === 2 ? "spear" : "none" }); }
      }
      // snow + wind
      if (f >= T.walk) this.puffs.column(f, { at: [0.5, Hz(lead) + 5, lead - 4], t0: T.walk, k: 50, life: 30, rise: -5, spread: 12, size: [0.08, 0.08], col: "#ffffff", op: 0.9, drift: [0, 0, -3] });
      if (f >= T.slide + 40 && f < T.boulders) this.puffs.column(f, { at: [-0.8, Hz(lead - 2.6) - 3.2, lead - 2.6], t0: T.slide + 40, k: 14, life: 16, rise: 1.2, spread: 1.2, size: [0.3, 0.8], col: "#ffffff", op: 0.9 });
    }
    // ---- the top: the landslide gap, the rock, the fails, the fire, the wine, the cracks, the hacking ----
    const atRock = f >= T.top && f < T.walkin;
    const glowK = E(f, T.fire + 40, T.wine + 30) * (1 - E(f, T.pour + 4, T.pour + 40));
    H.rockMat.emissiveIntensity = 0.75 * glowK * flick(f, 1, 0.5);
    const crackK = E(f, T.cracks, T.cracks + 10);
    H.cracks.forEach((c, i) => { c.visible = f >= T.cracks && f < T.hack + 8; c.scale.z = Math.max(0.001, cl(crackK * 3 - i * 0.3)); });
    // the rock splits along the cracks while they hack, the halves end up shoved aside for the walk-in
    const split = E(f, T.hack + 8, T.walkin - 6);
    H.halves[0].position.set(0, 0, -1.1 * split); H.halves[0].rotation.x = -0.25 * split;
    H.halves[1].position.set(1.2 * split, 0, 2.2 * split); H.halves[1].rotation.x = 0.3 * split;
    H.rock.visible = true; const broken = f >= T.hack + 8; H.whole.visible = !broken; H.halves.forEach((h) => (h.visible = broken));
    // logs + fire
    H.pines.forEach((t, i) => { const fall = E(f, T.trees + 14 + i * 9, T.trees + 26 + i * 9); t.visible = f < T.pile + 6 * i + 10; t.rotation.set(0, 0, 1.5 * fall * fall); t.position.y = SY + 0.2 * fall; });
    const nLogs = f < T.pile ? 0 : Math.min(H.logs.length, Math.floor((f - T.pile) / 2.5));
    H.pile.visible = f >= T.pile && f < T.walkin;
    H.logs.forEach((l, i) => { l.visible = i < nLogs && f < T.pour + 30; });
    const burn = E(f, T.fire, T.fire + 16) * (1 - E(f, T.pour, T.pour + 24));
    H.flames.forEach((c, i) => { c.visible = burn > 0.01; c.scale.set(burn * flick(f, i), burn * (0.8 + 0.5 * flick(f, i + 3, 1.5)), burn * flick(f, i)); });
    H.fl.intensity = 60 * burn * flick(f, 2);
    if (atRock) {
      if (burn > 0.01) { this.glowP.column(f, { at: [1.6, SY + 1.0, RZ], t0: T.fire, k: 40, life: 22, rise: 3.2, spread: 3.6, size: [0.5, 0.15], col: "#ffa040", op: 0.9 * burn });
        this.puffs.column(f, { at: [1.6, SY + 3.6, RZ], t0: T.fire, k: 36, life: 50, rise: 9, spread: 3, size: [1.0, 3.2], col: "#5a5a5a", op: 0.55 * burn, drift: [2, 0, 3] }); }
      // steam when the wine hits the hot rock
      if (f >= T.pour && f < T.cracks + 20) this.puffs.column(f, { at: [1.4, SY + 2.0, RZ], t0: T.pour, t1: T.pour + 60, k: 50, life: 40, rise: 6, spread: 3.4, size: [0.8, 2.6], col: "#ffffff", op: 0.85 });
      if (f >= T.cracks && f < T.cracks + 14) this.impact(f, "crack", T.cracks + 2, [0.2, SY + 2.0, RZ], "#ffffff", 1.6);
      // Hannibal's elephant: arrives, faces the rock
      const elZ = f < T.rock ? lerp(RZ - 12, RZ - 6.5, E(f, T.top, T.rock)) : f >= T.back && f < T.fire ? RZ - 10.5 : RZ - 6.5;
      this.ele("0", 1.7, elZ, SY, f < T.rock ? f * 0.16 : 0, { rider: true, curl: f >= T.rock && f < T.smash ? 1 : f >= T.weighs && f < T.back ? -0.5 : 0.2, flap: 0.5 + 0.5 * Math.sin(f * 0.2),
        face: f >= T.not && f < T.trees ? "frown" : f >= T.rock && f < T.trees ? "o" : "grin", riderPose: f >= T.not && f < T.trees ? "point" : "sit", armR: f >= T.not && f < T.trees ? -1.5 : undefined });
      for (let i = 1; i < 3; i++) this.ele("" + i, 1.9, RZ - 6.5 - i * 5.0, null, 0, { curl: 0.2 * Math.sin(f * 0.05 + i), flap: 0.5 + 0.5 * Math.sin(f * 0.15 + i), pitch: RZ - 6.5 - i * 5 < SUM0 ? -Math.atan(SY / (SUM0 - P0)) : 0 });
      const sw = (i: number, p: V3, pose: Pose, o: { held?: string; face?: FaceK; armR?: number; armL?: number; pitch?: number }, ry = 0) => act("w" + i, SOL(i), p, ry, pose, f * 0.5 + i, o);
      if (f < T.smash) {                                    // arrival: men gather in front of the rock
        for (let i = 0; i < 4; i++) sw(i, [0.5 + (i % 2) * 1.2, SY, RZ - 4 - Math.floor(i / 2) * 0.9], f < T.rock ? "walk" : "shock", { face: f < T.rock ? "calm" : "o", held: i % 2 ? "spear" : "none" });
      } else if (f < T.push) {                              // smash it: swords bounce off
        for (let i = 0; i < 4; i++) { const ph = (f + i * 4) % 12 < 6, bounced = f >= T.bounce;
          sw(i, [0.5 + (i % 2) * 1.1, SY, RZ - 2.9 - Math.floor(i / 2) * 0.5], bounced && (f - T.bounce) < 18 ? "shock" : ph ? "dig" : "point", { held: "spear", face: bounced ? "o" : "grin", armR: ph ? undefined : -2.4 });
          if ((f + i * 4) % 12 === 0 && f >= T.smash + 4) this.impact(f, "sm" + i + Math.floor(f / 12), f, [0.3 + (i % 2), SY + 1.4, RZ - 2.2], "#fff2a0", 0.7); }
      } else if (f < T.back) {                              // push it: nothing moves
        const tired = f >= T.weighs;
        for (let i = 0; i < 5; i++) sw(i, [0.4 + (i % 3) * 0.8, SY, RZ - 2.5 - (tired ? 0.8 : 0)], tired ? "sit" : "carry", { face: tired ? "frown" : "frown", pitch: tired ? 0 : 0.45, armR: tired ? undefined : -1.6, armL: tired ? undefined : -1.6 }, tired ? R : 0);
      } else if (f < T.pile) {                              // cut down trees: axes at the pines beside the rock
        for (let i = 0; i < 3; i++) { const ph = (f + i * 4) % 10 < 5; sw(i, [1.7 + (i % 2) * 0.5, SY, RZ - 7.2 + i * 1.3], ph ? "dig" : "point", { held: "axe", face: "grin", armR: ph ? undefined : -2.5 }, Math.PI / 2 + 0.2);
          if ((f + i * 4) % 10 === 0) this.impact(f, "ax" + i + Math.floor(f / 10), f, [2.5, SY + 0.8, RZ - 7.2 + i * 1.3], "#e8c890", 0.5); }
        sw(3, [0.4, SY, RZ - 5.0], "point", { face: "grin", armR: -1.6 }, Math.PI / 2);
      } else if (f < T.wine) {                              // pile them, fire
        for (let i = 0; i < 4; i++) { const k = ((f - T.pile) * 0.04 + i * 0.25) % 1, z = lerp(RZ - 7.5, RZ - 3.4, k);
          if (f < T.fire) sw(i, [0.6 + (i % 2) * 1.0, Hz(z), z], "carry", { held: "log", face: "grin" });
          else sw(i, [0.3 + (i % 2) * 2.4, SY, RZ - 4.6 - (i % 2) * 0.6], i % 2 ? "cheer" : "point", { face: "grin", held: i % 2 ? "torch" : "none" }, 0); }
      } else if (f < T.hack) {                              // the wine: buckets poured on the glowing rock; then cracks
        for (let i = 0; i < 4; i++) { const pour = f >= T.pour - 6 + i * 4;
          sw(i, [0.3 + (i % 2) * 1.0, SY, RZ - 3.0 - Math.floor(i / 2) * 0.8], f >= T.cracks ? "cheer" : "stand", { held: f >= T.cracks ? "none" : "bucket", face: f >= T.cracks ? "grin" : "calm", armR: f < T.cracks && pour ? -2.4 : undefined }); }
        if (f >= T.pour) for (let i = 0; i < 2; i++) this.puffs.column(f, { at: [0.3 + i, SY + 2.6, RZ - 2.4], t0: T.pour, t1: T.cracks, k: 16, life: 10, rise: -1.4, spread: 0.3, size: [0.15, 0.3], col: "#8a1a3a", op: 0.9, seed: 4 + i });
      } else {                                              // hack a path through it, for days (sun and moon go round)
        for (let i = 0; i < 4; i++) { const ph = (f + i * 5) % 14 < 7; sw(i, [0.5 + (i % 2) * 1.1, SY, RZ - 2.8 - Math.floor(i / 2) * 0.5], ph ? "dig" : "point", { held: "pick", face: "frown", armR: ph ? undefined : -2.6 }); if ((f + i * 5) % 14 === 0) this.impact(f, "pk" + i + Math.floor(f / 14), f, [0.3, SY + 1.4, RZ - 2.4 + i * 0.3], "#ffffff", 0.6); }
        for (let i = 0; i < 8; i++) { const t0 = T.hack + 6 + i * 6; if (f < t0) continue; const k = cl((f - t0) / 12), c = this.prop("chip" + i, () => mesh(new THREE.DodecahedronGeometry(0.25, 0), M.rock2)); c.position.set(0.8 + (i % 3) * 0.6 - 1.4 * k, SY + 1.6 + 1.0 * Math.sin(Math.PI * k) - 1.4 * k, RZ - 1.8 + (i % 2) * 0.8); }
      }
    }
    // ---- into Italy ----
    if (f >= T.walkin && f < T.died) {
      for (let i = 0; i < 3; i++) { const z = RZ - 2 + (f - T.walkin) * 0.12 - i * 5.5; const tilt = z > SUM1 ? Math.atan(0.36) : 0; this.ele("" + i, 1.6, z, null, f * 0.18 + i, { rider: i === 0, pitch: tilt, curl: i === 0 ? 0.8 : 0.2, flap: 0.6, face: "grin", riderPose: "cheer" }); }
      for (let i = 0; i < 3; i++) { const z = RZ - 4.5 + (f - T.walkin) * 0.12 - i * 5.5; act("s" + i, SOL(i), [0.6, Hz(z), z], 0, "walk", f * 0.3 + i, { face: "grin", held: i ? "spear" : "none" }); }
    }
    // ---- most of them died that winter (cut from the voice; kept for completeness) ----
    if (winter) {
      this.puffs.column(f, { at: [0.5, Hz(30) + 5, 30], t0: T.died - 30, k: 60, life: 30, rise: -5, spread: 14, size: [0.08, 0.08], col: "#ffffff", op: 0.9, drift: [0, 0, -2] });
      const g = this.ele("0", 1.7, 30, null, 0, { curl: -0.8, flap: 0.1, ry: 0.4 }); g.position.y -= 0.05;
      act("s0", SOL(0), [0.7, Hz(28), 28], 0.3, "stand", 0, { face: "frown" }); act("s1", SOL(1), [0.6, Hz(32.5), 32.5], R - 0.3, "stand", 0, { face: "frown" });
    }
    // ---- twist: Hannibal already in Italy; Romans flee ----
    if (f >= T.matter) {
      this.ele("0", 1.7, 86 + (f - T.matter) * 0.04, null, f * 0.16, { rider: true, pitch: Math.atan(0.36), curl: f >= T.italy ? 1 : 0.4, flap: 1, face: "grin", riderPose: f >= T.italy ? "cheer" : "sit" });
      for (let i = 0; i < 2; i++) act("s" + i, SOL(i), [0.6, Hz(82 - i * 2), 82 - i * 2], 0, "walk", f * 0.3 + i, { face: "grin", held: "spear" });
      const run = E(f, T.italy, T.italy + 40);
      for (let i = 0; i < 5; i++) { const z = 94 + (i % 3) * 0.8 + run * 8; act("rf" + i, ROMAN(i), [0.9 + (i % 2) * 1.0, Hz(z), z], run > 0 ? 0 : R, run > 0 ? "walk" : "shock", f * 0.6 + i, { face: "o", held: run > 0 ? "none" : "spear", armR: run > 0 ? -2.8 : undefined, armL: run > 0 ? -2.8 : undefined }); }
    }
    void std; void lerp;
    this.finish();
    return cam;
  }
}
