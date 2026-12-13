// History Reloaded v3, "Hypocaust" (Rome, 1st century AD). Formula: question hook -> absurd fails -> real fix -> twist.
// One cut-away bath house (cut plane x = 0, camera on -x, z along the room): the hot room (z -6..6) with its pool, the
// courtyard with a cauldron outside the left wall (z -16..-7), the furnace outside the right wall (z 7..10).
// YOU (white tunic, red sash = the recognisable hero) try fire, a roof hole, coal pots, carried water and faster slaves;
// then the floor lifts onto brick pillars, the furnace's hot air runs under it and up hollow wall tiles. Twist: too hot.
import * as THREE from "three";
import words from "../../../data/hr_hypocaust_words.json";
import { masonry, noiseTex, woodTex, soilTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, glow, side, shotAt, path, clock, flick, Shot, Cam, V3, Word, PersonOpts, skinTone, Figure } from "./hrkit";

export const HCW = words.words as Word[];
export const HC_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(HCW);
// sentence 0 = the cold open ("This floor could burn your feet. And there's no fire in the room."), 1 = the question.
// The roof-hole and faster-slaves fails were cut from the voice: their beats collapse to zero length (roof = heatout = coals, faster = drop = wild).
export const T = {
  open2: SW(0, "and") - 2, q: S(1) - 3, qb: SW(1, "bath") - 2, q2: SW(1, "two") - 2,
  fire: S(2) - 4, smoke: S(3) - 4, roof: S(4) - 4, heatout: S(4) - 4, coals: S(4) - 4, feet: S(5) - 4, outside: S(6) - 4, cold: S(7) - 4,
  faster: S(8) - 4, drop: S(8) - 4, wild: S(8) - 4, lifted: S(9) - 4, pilae: S(10) - 4, furnace: S(11) - 4, rushed: SW(11, "rushed") - 2,
  between: SW(11, "pillars") - 2, hollow: SW(11, "hollow") - 2, smokeout: S(12) - 4, stayed: S(13) - 4, heater: S(14) - 4, problem: S(15) - 4,
  toowell: S(16) - 4, sandals: S(17) - 4, burn: S(18) - 4, end: HC_FRAMES,
};

/** screen-space reaction stamps (HRShell Stamps keeps them in the safe zone) */
export const HC_STAMPS = [
  { a: 0, b: T.open2 - 2, text: "HOT!", col: "#ff5a2a" },
  { a: T.q2, b: T.fire - 4, text: "BRRR", col: "#9ad8ff" },
  { a: T.smoke + 20, b: T.roof - 2, text: "X", col: "#ff3a2a" },
  { a: T.heatout + 20, b: T.coals - 2, text: "BRRR", col: "#9ad8ff" },
  { a: T.feet + 14, b: T.outside - 2, text: "BRRR", col: "#9ad8ff" },
  { a: T.cold + 14, b: T.faster - 2, text: "ICE COLD", col: "#9ad8ff" },
  { a: T.drop + 10, b: T.wild - 2, text: "X", col: "#ff3a2a" },
  { a: T.wild + 6, b: T.lifted - 2, text: "!", col: "#ffd84a" },
  { a: T.burn + 6, b: T.end, text: "OUCH!", col: "#ff5a2a" },
];

// ---------------- cast ----------------
const YOU: PersonOpts = { tunic: "#c22a22", legs: "#c22a22", robe: true, hair: "#4a3020", hat: "laurel", hatCol: "#5a8a2a", sash: "#e8c050", belt: "#e8c050", beard: "#4a3020" };
const BATHER = (i: number): PersonOpts => ({ tunic: ["#f0ece0", "#e8dcc8", "#f4f0e8", "#e0d4c0"][i % 4], legs: skinTone(i + 1), skin: skinTone(i + 1), hair: ["#2a1e16", "#6a4a2a", "#1a1410", "#8a6a4a"][i % 4], beard: i % 2 ? "#3a2a1e" : undefined, belt: "#c8b890" });
const SLAVE = (i: number): PersonOpts => ({ tunic: ["#9a8460", "#8a7450", "#a89470"][i % 3], legs: "#6a5a40", skin: skinTone(i + 2), hair: "#1a1410", hat: "headband", hatCol: "#c8a060", belt: "#4a3a2a" });
const FACE = -Math.PI / 2, R = Math.PI;

// ---------------- layout ----------------
const RZ0 = -6, RZ1 = 6, RX = 6, WT = 0.6, RH = 5;        // room interior, wall thickness, ceiling height
const LIFT = 1.0, SLAB = 0.3;                             // the floor rises LIFT onto pillars; slab thickness
const POOL = { x1: 4.4, z0: 1.6, z1: RZ1 };               // pool basin (on the slab)
const FIREZ = -2.2, COURT = -12, FURN = 8.4;

const makeMats = () => {
  const st = masonry(71, [214, 196, 168], 40), br = masonry(73, [176, 90, 60], 22), ce = masonry(75, [196, 186, 170], 60);
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const wt = woodTex();
  return {
    wall: S2({ map: st.map, bumpMap: st.bump, bumpScale: 2 }), brick: S2({ map: br.map, bumpMap: br.bump, bumpScale: 2 }), floor: S2({ map: ce.map, color: "#f0e6d8", roughness: 0.5 }),
    soil: S2({ map: soilTex(), roughness: 1 }), grass: S2({ map: noiseTex(5, [120, 140, 70], 0.45), roughness: 1 }), pave: S2({ map: noiseTex(9, [190, 176, 150], 0.3) }),
    wood: S2({ map: wt, color: "#b0804e" }), dark: S2({ map: wt, color: "#5a3a22" }), red: S2({ map: noiseTex(17, [176, 84, 64], 0.35), roughness: 0.85 }), ochre: S2({ color: "#d8a84a" }), marble: S2({ color: "#f2ece0", roughness: 0.45 }),
    water: new THREE.MeshStandardMaterial({ color: "#5ab0d0", roughness: 0.1, transparent: true, opacity: 0.72, depthWrite: false }),
    roof: S2({ map: noiseTex(8, [170, 80, 52], 0.5) }), iron: S2({ color: "#3a3634", roughness: 0.5, metalness: 0.6 }), ice: new THREE.MeshStandardMaterial({ color: "#e0f4ff", roughness: 0.1, transparent: true, opacity: 0.85 }),
    sole: S2({ color: "#8a5a30" }), dirt: S2({ map: noiseTex(23, [150, 120, 86], 0.4), roughness: 1 }),
  };
};
type Mats = ReturnType<typeof makeMats>;

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  // ground section, courtyard paving, grass beyond
  B(M.soil, [0, -8, -40], [60, 0, 40], 3); B(M.pave, [0, 0, -17], [12, 0.06, RZ0 - WT], 2); B(M.grass, [0, 0, -40], [60, 0.04, -17], 3); B(M.grass, [0, 0, RZ1 + WT], [60, 0.04, 40], 3); B(M.grass, [12, 0, -17], [60, 0.04, RZ0 - WT], 3);
  // walls: back wall with painted panels; right wall with the stoke hole (opened for the furnace); left wall with a door and the flue
  B(M.wall, [RX, 0, RZ0 - WT], [RX + WT, RH, RZ1 + WT]);
  for (let z = RZ0 + 0.4; z < RZ1 - 1; z += 2.4) { B(M.red, [RX - 0.02, 1.6 + LIFT, z], [RX, 3.8 + LIFT, z + 1.9], 1); B(M.ochre, [RX - 0.03, 1.5 + LIFT, z - 0.08], [RX - 0.01, 1.6 + LIFT, z + 1.98], 1); }
  B(M.wall, [0, 1.0, RZ1], [RX, RH, RZ1 + WT]); B(M.wall, [3.0, 0, RZ1], [RX, 1.0, RZ1 + WT]);
  const stokeLid = add(block(M.wall, [0, 0, RZ1], [3.0, 1.0, RZ1 + WT]));
  // left wall: outer skin, inner skin, the filler (removed to show the hollow flue), the door at the cut
  const DX = 1.5, DH = 2.5;
  B(M.wall, [DX, 0, RZ0 - WT], [RX, RH, RZ0 - WT + 0.15]); B(M.wall, [0, DH, RZ0 - WT], [DX, RH, RZ0 - WT + 0.15]);
  const inner = add(new THREE.Group()); inner.add(block(M.wall, [DX, 0, RZ0 - 0.15], [RX, RH, RZ0])); inner.add(block(M.wall, [0, DH, RZ0 - 0.15], [DX, RH, RZ0]));
  const filler = add(new THREE.Group()); filler.add(block(M.wall, [DX, 0, RZ0 - WT + 0.15], [RX, RH, RZ0 - 0.15])); filler.add(block(M.wall, [0, DH, RZ0 - WT + 0.15], [DX, RH, RZ0 - 0.15]));
  for (let x = DX + 0.9; x < RX; x += 0.9) B(M.brick, [x, 0, RZ0 - WT + 0.15], [x + 0.08, RH, RZ0 - 0.15], 1);   // tile ribs inside the flue
  B(M.brick, [DX, RH - 0.05, RZ0 - WT], [RX, RH + 0.5, RZ0]);                                              // vent cap
  // roof: two pieces + the one cut out for the smoke hole
  B(M.roof, [0, RH, RZ0 - WT - 0.3], [RX + WT + 0.3, RH + 0.4, FIREZ - 0.7]); B(M.roof, [0, RH, FIREZ + 0.7], [RX + WT + 0.3, RH + 0.4, RZ1 + WT + 0.3]);
  const roofPiece = add(block(M.roof, [0, RH, FIREZ - 0.7], [RX + WT + 0.3, RH + 0.4, FIREZ + 0.7]));
  // the floor slab and everything on it (moves up LIFT): slab, pool basin + water, a bench
  const room = add(new THREE.Group());
  room.add(block(M.floor, [0, 0, RZ0], [RX, SLAB, RZ1], 1.5));
  room.add(block(M.marble, [0, SLAB, POOL.z0], [POOL.x1 + 0.3, 1.2, POOL.z0 + 0.3], 1)); room.add(block(M.marble, [POOL.x1, SLAB, POOL.z0], [POOL.x1 + 0.3, 1.2, POOL.z1], 1));
  const water = mesh(new THREE.BoxGeometry(POOL.x1, 0.62, POOL.z1 - POOL.z0 - 0.3), M.water, [POOL.x1 / 2, SLAB + 0.31, (POOL.z0 + 0.3 + POOL.z1) / 2], false); room.add(water);
  room.add(block(M.marble, [4.6, SLAB, -5.4], [RX, 0.75, -3.4], 1));
  const ice: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) { const c = mesh(new THREE.BoxGeometry(0.4, 0.14, 0.4), M.ice, [0.6 + (i % 3) * 1.3, 0.95, 2.6 + Math.floor(i / 3) * 1.6], false); c.rotation.y = i; room.add(c); ice.push(c); }
  const frost = mesh(new THREE.BoxGeometry(RX, 0.01, RZ1 - RZ0), new THREE.MeshStandardMaterial({ color: "#cfeaff", transparent: true, opacity: 0.0, roughness: 0.2, depthWrite: false }), [RX / 2, SLAB + 0.006, 0], false); room.add(frost);
  const hot = mesh(new THREE.BoxGeometry(RX, 0.01, POOL.z0 - RZ0), new THREE.MeshBasicMaterial({ color: "#ff5a1a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), [RX / 2, SLAB + 0.008, (RZ0 + POOL.z0) / 2], false); room.add(hot);
  // the pillars (pilae): an instanced grid under the slab
  const pts: V3[] = []; for (let x = 0.3; x < RX; x += 0.6) for (let z = RZ0 + 0.3; z < RZ1; z += 0.6) pts.push([x, 0, z]);
  const pil = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, LIFT, 0.3), M.brick, pts.length)); pil.castShadow = true; pil.receiveShadow = true; pil.frustumCulled = false;
  // the bonfire (fail 1)
  const fire = add(new THREE.Group()); fire.position.set(2.0, 0, FIREZ);
  for (let i = 0; i < 4; i++) { const l = mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8), M.dark, [0, 0.12, 0]); l.rotation.set(Math.PI / 2, i * 0.8, 0); fire.add(l); }
  const flames = [0, 1, 2].map((i) => { const c = mesh(new THREE.ConeGeometry(0.28 - i * 0.06, 0.9 - i * 0.2, 10), glow(["#ff6a10", "#ffa020", "#ffe070"][i], 0.9), [0, 0.5, 0], false); fire.add(c); return c; });
  const fl = new THREE.PointLight("#ff8a30", 0, 12, 2); fl.position.y = 0.8; fire.add(fl);
  // the courtyard: a cauldron on a fire
  const caul = add(new THREE.Group()); caul.position.set(2.2, 0.06, COURT);
  caul.add(mesh(new THREE.SphereGeometry(0.6, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.iron, [0, 0.9, 0]));
  for (const a of [0, 2.1, 4.2]) caul.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), M.iron, [0.5 * Math.cos(a), 0.45, 0.5 * Math.sin(a)]));
  caul.add(mesh(new THREE.ConeGeometry(0.3, 0.5, 10), glow("#ff8a20", 0.9), [0, 0.3, 0], false)); const cl2 = new THREE.PointLight("#ff8a30", 5, 8, 2); cl2.position.y = 0.4; caul.add(cl2);
  // the furnace outside the right wall
  const furn = add(new THREE.Group());
  furn.add(block(M.brick, [3.2, 0, RZ1 + WT], [3.7, 1.8, FURN + 1.6])); furn.add(block(M.brick, [0.5, 1.3, RZ1 + WT], [3.7, 1.8, FURN + 1.6]));
  furn.add(block(M.brick, [0.5, 0, FURN + 1.6], [1.1, 1.8, FURN + 2.0])); furn.add(block(M.brick, [2.5, 0, FURN + 1.6], [3.7, 1.8, FURN + 2.0])); furn.add(block(M.brick, [1.1, 1.0, FURN + 1.6], [2.5, 1.8, FURN + 2.0]));
  const ff = [0, 1, 2].map((i) => { const c = mesh(new THREE.ConeGeometry(0.5 - i * 0.12, 1.0 - i * 0.25, 10), glow(["#ff5a10", "#ffa020", "#ffe070"][i], 0.9), [1.8, 0.5, FURN + 0.6], false); furn.add(c); return c; });
  const furL = new THREE.PointLight("#ff8a30", 0, 14, 2); furL.position.set(1.8, 0.9, FURN); furn.add(furL);
  for (let i = 0; i < 5; i++) { const l = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), M.dark, [3.3 + (i % 2) * 0.22, 0.12 + Math.floor(i / 2) * 0.2, FURN + 2.9]); l.rotation.z = Math.PI / 2; furn.add(l); }
  B(M.dirt, [0, 0, RZ1 + WT], [9, 0.05, FURN + 5.5], 2);
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.3, 8), M.dark, [5.0 + (i % 3) * 0.24, 0.16 + Math.floor(i / 3) * 0.21, FURN - 0.4]); l.rotation.z = Math.PI / 2; l.rotation.y = Math.PI / 2; add(l); }
  for (let i = 0; i < 3; i++) { const a = add(new THREE.Group()); a.position.set(5.2 + i * 0.5, 0.05, FURN + 2.6 + (i % 2) * 0.4); a.add(mesh(new THREE.SphereGeometry(0.22, 12, 10), M.red, [0, 0.42, 0])); a.children[0].scale.set(1, 1.5, 1); a.add(mesh(new THREE.ConeGeometry(0.14, 0.25, 10), M.red, [0, 0.08, 0])); a.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 10), M.red, [0, 0.82, 0])); }
  // torches on the back wall (warm interior)
  const lamps = [-3.45, -1.05, 1.35, 3.75].map((z) => {
    const l = new THREE.PointLight("#ffb060", 0, 9, 2); l.position.set(RX - 1.3, 3.6, z); add(l);
    add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.35, 8), M.iron, [RX - 0.15, 2.95 + LIFT * 0, z]));
    add(mesh(new THREE.ConeGeometry(0.09, 0.22, 8), glow("#ffb050"), [RX - 0.15, 3.25, z], false)); return l;
  });
  return { inner, stokeLid, filler, roofPiece, room, water, ice, frost, hot, pil, pts, fire, flames, fl, furn, ff, furL, lamps };
};

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: 0, cam: side(T.q, T.qb, { z: 2.0, y: 1.6, d: 8, h: 0.4, yaw: -12 }, { z: 2.2, y: 1.6, d: 7, h: 0.3, yaw: -8 }) },
  { at: T.qb, cam: side(T.qb, T.q2, { x: 0.9, z: 1.25, y: 1.95, d: 3.6, h: 0.15, yaw: -12 }, { x: 0.9, z: 1.25, y: 1.95, d: 3.2, h: 0.15, yaw: -6 }) },
  { at: T.q2, cam: side(T.q2, T.fire, { x: 1.4, z: 3.2, y: 1.3, d: 3.6, h: 0.3, yaw: -14 }, { x: 1.4, z: 3.2, y: 1.3, d: 3.2, h: 0.3, yaw: -6 }) },
  { at: T.fire, cam: side(T.fire, T.smoke, { x: 1.4, z: -2.7, y: 1.1, d: 5.6, h: 0.3, yaw: -6 }, { x: 1.4, z: -2.7, y: 1.1, d: 5.0, h: 0.3, yaw: 0 }) },
  { at: T.smoke, cam: side(T.smoke, T.roof, { z: -1.6, y: 1.8, d: 8, h: 0.4, yaw: -12 }, { z: -1.8, y: 2.0, d: 7.5, h: 0.4, yaw: -6 }) },
  { at: T.roof, cam: side(T.roof, T.heatout, { z: -1.6, y: 3.6, d: 8.5, h: 0.6, yaw: -10 }, { z: -1.6, y: 3.6, d: 8, h: 0.6, yaw: -4 }) },
  { at: T.heatout, cam: side(T.heatout, T.coals, { z: -1.4, y: 2.4, d: 8.5, h: 0.5, yaw: -12 }, { z: -1.4, y: 2.6, d: 8, h: 0.5, yaw: -6 }) },
  { at: T.coals, cam: side(T.coals, T.feet, { z: -1.0, y: 1.4, d: 8, h: 0.4, yaw: -12 }, { z: -0.6, y: 1.4, d: 7.5, h: 0.4, yaw: -6 }) },
  { at: T.feet, cam: side(T.feet, T.outside, { x: 1.8, z: -0.8, y: 0.45, d: 3.0, h: 0.3, yaw: -8 }, { x: 1.8, z: -0.8, y: 0.45, d: 2.7, h: 0.3, yaw: 0 }) },
  { at: T.outside, cam: (f) => { const w = path(f, [[2.2, COURT + 0.9], [1.2, COURT + 2.5], [1.2, RZ0 - 1], [1.2, 1.2]], T.outside + 16, T.cold + 4); return side(0, 1, { x: 1.2, z: w.z + 0.1, y: 1.2, d: 5.2, h: 0.35, yaw: -14 }, { x: 1.2, z: w.z + 0.1, y: 1.2, d: 5.2, h: 0.35, yaw: -14 })(0); } },
  { at: T.cold, cam: side(T.cold, T.faster, { z: 2.0, y: 1.6, d: 7, h: 0.4, yaw: -12 }, { z: 2.4, y: 1.6, d: 6.5, h: 0.4, yaw: -6 }) },
  { at: T.faster, cam: side(T.faster, T.wild, { z: -6, y: 1.6, d: 11, h: 0.4, yaw: -10 }, { z: -2.5, y: 1.4, d: 10, h: 0.4, yaw: -4 }) },
  { at: T.wild, cam: side(T.wild, T.lifted, { z: -3.2, y: 1.7, d: 5.5, h: 0.4, yaw: -14 }, { z: -3.2, y: 1.8, d: 4.8, h: 0.4, yaw: -8 }) },
  { at: T.lifted, cam: side(T.lifted, T.pilae, { z: 0.6, y: 1.2, d: 11, h: 0.2, yaw: -10 }, { z: 0.6, y: 1.5, d: 10.5, h: 0.2, yaw: -4 }) },
  { at: T.pilae, cam: side(T.pilae, T.furnace, { z: 2.5, y: 0.9, d: 7.5, h: 0.3, yaw: -16 }, { z: 1.5, y: 1.0, d: 7, h: 0.3, yaw: -6 }) },
  { at: T.furnace, cam: side(T.furnace, T.rushed, { x: 1.8, z: FURN + 2.1, y: 1.2, d: 6.6, h: 0.7, yaw: -16 }, { x: 1.8, z: FURN + 2.0, y: 1.2, d: 6.0, h: 0.7, yaw: -8 }) },
  { at: T.rushed, cam: side(T.rushed, T.hollow, { z: 3.5, y: 0.6, d: 7, h: 0.2, yaw: -6 }, { z: -3.5, y: 0.6, d: 7, h: 0.2, yaw: 4 }) },
  { at: T.hollow, cam: side(T.hollow, T.smokeout, { x: 2.4, z: RZ0, y: 2.6, d: 7.5, h: 0.5, yaw: 28 }, { x: 2.4, z: RZ0, y: 3.0, d: 7.5, h: 0.5, yaw: 34 }) },
  { at: T.smokeout, cam: side(T.smokeout, T.stayed, { x: 2.4, z: RZ0, y: 4.0, d: 8.5, h: 0.6, yaw: 34 }, { x: 2.4, z: RZ0, y: 4.4, d: 9, h: 0.6, yaw: 38 }) },
  { at: T.stayed, cam: side(T.stayed, T.heater, { z: 1.5, y: 2.2, d: 9, h: 0.4, yaw: -10 }, { z: 1.5, y: 2.2, d: 8, h: 0.4, yaw: -4 }) },
  { at: T.heater, cam: side(T.heater, T.problem, { z: -0.5, y: 2.2, d: 10.5, h: 0.6, yaw: -12 }, { z: -0.5, y: 2.2, d: 9.5, h: 0.6, yaw: -6 }) },
  { at: T.problem, cam: side(T.problem, T.sandals, { z: -2.4, y: 1.9, d: 7.5, h: 0.4, yaw: -10 }, { z: -2.4, y: 1.8, d: 6.5, h: 0.4, yaw: -4 }) },
  { at: T.sandals, cam: side(T.sandals, T.burn, { x: 1.6, z: -3.0, y: 1.45, d: 3.2, h: 0.3, yaw: -6 }, { x: 1.6, z: -2.4, y: 1.45, d: 3.0, h: 0.3, yaw: 2 }) },
  { at: T.burn, cam: side(T.burn, T.end, { z: -1.0, y: 2.0, d: 6.5, h: 0.4, yaw: -10 }, { z: -1.0, y: 2.0, d: 7.5, h: 0.5, yaw: -4 }) },
];

export const HC_CUTS = () => [...new Set([0, T.open2, T.q, ...shots.map((s) => s.at).filter((a) => a > T.q)])];
/** the cold open: replays of the payoff (glowing floor, a barefoot bather hopping) with their own cameras */
const OPEN = (f: number): { g: number; cam: Cam } => f < T.open2
  ? { g: T.burn + 6 + f, cam: side(0, T.open2, { x: 1.0, z: -1.5, y: 2.0, d: 5.6, h: 0.7, yaw: -16 }, { x: 1.0, z: -1.5, y: 1.9, d: 4.8, h: 0.7, yaw: -8 })(f) }
  : { g: T.toowell + 24 + (f - T.open2), cam: side(T.open2, T.q, { z: -1.0, y: 2.0, d: 9.5, h: 0.9, yaw: -14 }, { z: -1.0, y: 2.0, d: 8.5, h: 0.8, yaw: -8 })(f) };
type Pose = "walk" | "stand" | "cheer" | "shock" | "point" | "sit" | "carry" | "kneel" | "stir" | "dig";
type FaceK = "calm" | "o" | "smile" | "frown" | "grin";

// ---------------- the stage ----------------
export class HypocaustStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#4a8ad8", skyHor: "#f2e2c0", sun: [-30, 46, -14], shadow: 40 });
    this.H = build(this.M, this.root); this.groundPlane("#3a2c20", 60, -8);
  }
  /** wooden sandals on a figure's feet */
  sandals(q: Figure, on: boolean) {
    let s = q.userData.sand as THREE.Object3D[] | undefined;
    if (!s) {
      const P = q.userData.parts as { footL: THREE.Group; footR: THREE.Group };   // wooden soles under each foot (they follow the knee/ankle)
      s = [P.footL, P.footR].map((l) => { const b = mesh(new THREE.BoxGeometry(0.13, 0.07, 0.28), this.M.sole, [0, -0.085, 0.045]); l.add(b); return b; }); q.userData.sand = s;
    }
    s.forEach((b) => (b.visible = on));
  }
  pose(f: number): Cam {
    if (f < T.q) { const o = OPEN(f); this.body(o.g); return o.cam; }
    return this.body(f);
  }
  body(f: number): Cam {
    this.reset();
    const fq = f - T.q;                                         // frames since the question
    const H = this.H, M = this.M, act = this.act.bind(this);
    const Y0 = LIFT * E(f, T.lifted + 6, T.lifted + 40);      // floor lift
    H.room.position.y = Y0;
    if (f >= T.lifted + 6 && f < T.lifted + 40) this.puffs.column(f, { at: [0.3, 0.3, 0], t0: T.lifted + 6, k: 16, life: 18, rise: 0.4, spread: 6, size: [0.4, 0.9], col: "#d8ccb0", op: 0.5 });
    const fy = SLAB + Y0;                                       // floor top (people stand here)
    // pillars pop up in rows (wave from the furnace end)
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    H.pts.forEach((p, i) => { const k = E(f, T.pilae + 4 + (RZ1 - p[2]) * 3, T.pilae + 14 + (RZ1 - p[2]) * 3); sc.set(1, Math.max(0.001, k), 1); v.set(p[0], (LIFT * k) / 2, p[2]); m4.compose(v, q, sc); H.pil.setMatrixAt(i, m4); });
    H.pil.instanceMatrix.needsUpdate = true; H.pil.visible = f >= T.pilae;
    // warmth of the room 0..1 (after the furnace), and the cold (frost) before
    const warm = E(f, T.rushed, T.stayed + 10), cold = f < T.wild ? (f >= T.heatout && f < T.coals ? 1 : f >= T.feet && f < T.outside ? 1 : 0.5) : 0;
    (H.frost.material as THREE.MeshStandardMaterial).opacity = 0.55 * cold;
    (H.hot.material as THREE.MeshBasicMaterial).opacity = 0.35 * E(f, T.toowell, T.toowell + 20) * (0.85 + 0.15 * Math.sin(f * 0.3));
    H.lamps.forEach((l, i) => (l.intensity = (2 + 6 * warm) * flick(f, i, 0.5)));
    (H.water.material as THREE.MeshStandardMaterial).color.set(cold > 0.7 ? "#a8d8ec" : "#5ab0d0");
    H.ice.forEach((c, i) => { c.visible = f < T.fire || (f >= T.cold + 8 && f < T.wild); if (f >= T.cold && f < T.cold + 14) { c.visible = true; c.position.y = lerp(2.2, 0.95, E(f, T.cold + i, T.cold + 10 + i)); } });
    if (f >= T.stayed) this.puffs.column(f, { at: [2.2, fy + 0.8, 3.8], t0: T.stayed, k: 18, life: 40, rise: 2.2, spread: 3.2, size: [0.6, 1.6], col: "#ffffff", op: 0.35 });
    // ---- fail 1: the bonfire, smoke; fail 2: the roof hole ----
    const fireOn = f >= T.fire + 10 && f < T.coals;
    H.fire.visible = f >= T.fire && f < T.coals;
    H.flames.forEach((c, i) => { const k = E(f, T.fire + 10, T.fire + 24); c.scale.set(k * flick(f, i, 2), k * flick(f, i + 3, 2.5), k * flick(f, i, 2)); });
    H.fl.intensity = fireOn ? 9 * flick(f, 2) : 0;
    if (fireOn) {
      const hole = f >= T.roof + 30;
      this.puffs.column(f, { at: [2.0, 1.0, FIREZ], t0: T.smoke - 10, k: hole ? 24 : 40, life: hole ? 36 : 60, rise: hole ? 6.5 : 3.6, spread: hole ? 1.2 : 7, size: [0.8, hole ? 1.6 : 2.6], col: "#6a6a6a", op: hole ? 0.6 : 0.75 });
      this.glowP.column(f, { at: [2.0, 0.6, FIREZ], t0: T.fire + 10, k: 10, life: 14, rise: 1.2, spread: 0.4, size: [0.3, 0.1], col: "#ffa040", op: 0.9 });
      if (f >= T.heatout) this.glowP.column(f, { at: [2.0, 3.0, FIREZ], t0: T.heatout, k: 16, life: 26, rise: 4.0, spread: 1.0, size: [0.6, 0.3], col: "#ff5a20", op: 0.55 });
    }
    H.roofPiece.visible = !(f >= T.roof + 18 && f < T.coals);
    if (T.roof < T.heatout && f >= T.roof + 18 && f < T.roof + 36) { const rp = this.prop("rpFall", () => block(M.roof, [-1.0, -0.2, -0.7], [1.0, 0.2, 0.7])); const k = cl((f - T.roof - 18) / 14); rp.position.set(2.0, RH + 0.2 - 4.8 * k * k, FIREZ); rp.rotation.x = 0.8 * k; }
    // ---- fail 3: coal pots ----
    const pots = f >= T.coals + 14 && f < T.outside + 20;
    for (let i = 0; i < 3; i++) { if (!pots) break; const p = this.prop("pot" + i, () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.34, 14), std("#6a3a22", 0.8), [0, 0.17, 0])); g.add(mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 14), glow("#ff7a20"), [0, 0.34, 0], false)); return g; }); p.position.set(1.4 + i * 1.3, SLAB, -3.6 + i * 1.6); this.glowP.column(f, { at: [1.4 + i * 1.3, 0.6, -3.6 + i * 1.6], t0: T.coals + 14, k: 3, life: 16, rise: 0.6, spread: 0.2, size: [0.25, 0.08], col: "#ff9040", op: 0.8, seed: i }); }
    // ---- the furnace and the hot air ----
    H.furn.visible = f >= T.furnace;
    H.stokeLid.visible = f < T.furnace;
    H.ff.forEach((c, i) => { const k = E(f, T.furnace + 8, T.furnace + 22); c.scale.set(k * flick(f, i, 2), k * flick(f, i + 2, 2.5), k * flick(f, i, 2)); });
    H.furL.intensity = f >= T.furnace + 8 ? 14 * flick(f, 5) : 0;
    H.filler.visible = f < T.hollow + 6; H.inner.visible = f < T.hollow + 6 || f >= T.stayed;
    if (f >= T.furnace + 16) {
      // hot air: from the furnace mouth, along under the floor, up the hollow left wall, out of the vent
      const pl: V3[] = [[1.8, 0.5, FURN], [1.8, 0.5, RZ1 + 0.3], [2.6, 0.5, 0], [3.4, 0.5, RZ0 + 0.2], [3.6, 0.6, RZ0 - WT / 2], [3.6, RH - 0.2, RZ0 - WT / 2], [3.6, RH + 1.8, RZ0 - WT / 2]];
      const Ls: number[] = [0]; for (let i = 1; i < pl.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1], pl[i][2] - pl[i - 1][2]));
      const L = Ls[Ls.length - 1], front = (f - T.furnace - 16) * 0.16, N = 70;
      for (let i = 0; i < N; i++) {
        const s = ((i / N) * L + (f - T.furnace) * 0.16) % L; if (s > front) continue;
        let k = 1; while (k < pl.length - 1 && Ls[k] < s) k++; const u = (s - Ls[k - 1]) / (Ls[k] - Ls[k - 1]);
        const p: V3 = [lerp(pl[k - 1][0], pl[k][0], u) + 1.6 * Math.sin(i * 7.3), lerp(pl[k - 1][1], pl[k][1], u) + 0.18 * Math.sin(i * 3.1 + f * 0.2), lerp(pl[k - 1][2], pl[k][2], u)];
        if (k >= 5) p[0] = lerp(pl[k - 1][0], pl[k][0], u) + 1.2 * Math.sin(i * 7.3);
        const out = s > Ls[5]; p[0] = Math.max(0.3, Math.min(RX - 0.2, p[0]));
        if (out) this.puffs.put(p, 0.9 + 0.5 * (s - Ls[5]), "#7a7a7a", 0.5); else this.glowP.put(p, 0.75, s < Ls[1] ? "#ffb040" : "#ff7a30", 0.85);
      }
    }
    // ---- people ----
    // bathers in the pool (cold -> warm), one jumps in at the start
    for (let i = 0; i < 3; i++) {
      const z = [2.6, 3.9, 5.0][i], x = [0.9, 2.4, 1.6][i];
      let p: V3 = [x, fy, z], pose: Pose = "stand", face: FaceK = cold > 0.4 ? "o" : warm > 0.5 ? "smile" : "calm", pitch = 0;
      if (i === 0 && fq >= 0 && fq < 30) { const k = cl(fq / 14); p = [x, fq < 14 ? lerp(1.2, SLAB, k) + 1.0 * Math.sin(Math.PI * k) : SLAB - 0.5 * hump(fq, 14, 30), lerp(1.1, z, k)]; pose = fq < 14 ? "cheer" : "shock"; pitch = fq < 14 ? 0.3 : 0; face = fq < 14 ? "grin" : "o"; }
      const shiver = cold > 0.4 ? 0.03 * Math.sin(f * 2.4 + i) : 0;
      if (f >= T.fire && f < T.wild && i < 2) continue;   // two of them get out to try the fixes (shown elsewhere)
      act("b" + i, BATHER(i), [p[0] + shiver, p[1], p[2]], FACE + 0.3 * (i - 1), warm > 0.5 && f >= T.heater ? "stand" : pose, f * 0.4 + i, { face, pitch, armR: cold > 0.4 ? -1.2 : undefined, armL: cold > 0.4 ? -1.2 : undefined });
    }
    if (fq >= 0 && fq < 30) this.puffs.column(f, { at: [0.9, 1.0, 2.6], t0: T.q + 12, t1: T.q + 22, k: 14, life: 16, rise: 1.4, spread: 1.4, size: [0.3, 0.6], col: "#e8f6ff", op: 0.9 });
    // breath puffs while cold
    if (cold > 0.4 && f < T.wild) this.puffs.column(f, { at: [0.6, fy + 1.7, 3.9], t0: 0, k: 4, life: 20, rise: 0.4, spread: 0.3, size: [0.12, 0.35], col: "#ffffff", op: 0.6 });
    // two bathers around the fire / the coal pots / the cold floor
    if (f >= T.fire && f < T.wild) {
      for (let i = 0; i < 2; i++) {
        const z = FIREZ + (i ? 1.6 : -1.5), coughing = f >= T.smoke && f < T.coals, shiver = (f >= T.heatout && f < T.coals) || (f >= T.feet && f < T.outside);
        const hop = f >= T.feet && f < T.outside ? Math.max(0, Math.sin(f * 0.6 + i * 2)) * 0.25 : 0;
        act("b" + i, BATHER(i), [1.6 + i * 0.4 + (shiver ? 0.03 * Math.sin(f * 2.4 + i) : 0), SLAB + hop, z], i ? R : 0, coughing ? "shock" : shiver ? "stand" : "point", f * 0.4 + i,
          { face: coughing || shiver ? "o" : "smile", pitch: coughing ? 0.35 : 0, armR: shiver ? -1.2 : coughing ? undefined : -1.0, armL: shiver ? -1.2 : undefined });
      }
    }
    // YOU: lights the fire, waves at the roof, brings the pots, orders the water, shouts "faster", has the idea
    {
      let p: V3 = [1.0, fy, -0.4], ry = FACE + 0.3, pose: Pose = "stand", face: FaceK = "calm", held: "none" | "torch" | "pot" | "scroll" | "pick" = "none", armR: number | undefined;
      if (f < T.fire) { p = [0.9, fy, 1.25]; pose = "shock"; face = "o"; ry = FACE + 0.4; }
      else if (f < T.smoke) { p = [1.2, SLAB, FIREZ - 0.8]; ry = 0.3; pose = "point"; held = "torch"; armR = -1.0; face = "grin"; }
      else if (f < T.roof) { p = [1.2, SLAB, FIREZ - 0.8]; ry = FACE; pose = "shock"; face = "o"; }
      else if (f < T.coals) { p = [0.8, RH + 0.4, FIREZ + 1.0]; ry = R; pose = f < T.roof + 18 ? "dig" : "stand"; held = f < T.roof + 18 ? "pick" : "none"; face = f >= T.heatout ? "o" : "grin"; }
      else if (f < T.outside) { const w = path(f, [[1.0, RZ0 - 1.5], [1.0, -2.4]], T.coals - 6, T.coals + 12); p = [w.x, SLAB, w.z]; pose = w.moving ? "carry" : "stand"; held = w.moving ? "pot" : "none"; face = f >= T.feet ? "frown" : "smile"; ry = w.moving ? 0 : FACE; }
      else if (f < T.faster) { p = [1.0, 0.06, COURT + 1.6]; pose = "point"; armR = -1.5; face = "smile"; ry = 0.4; if (f >= T.cold) { p = [1.0, SLAB, 0.6]; face = "frown"; pose = "stand"; } }
      else if (f < T.wild) { p = [0.9, SLAB, -3.0]; pose = "point"; armR = -1.6; face = f >= T.drop ? "o" : "grin"; ry = FACE + 0.6; }
      else if (f < T.furnace) { p = [1.0, fy, f < T.lifted ? -3.6 : -0.4]; pose = f < T.lifted ? "cheer" : "point"; armR = f < T.lifted ? undefined : -1.4; face = "grin"; held = f < T.lifted ? "scroll" : "none"; }
      else if (f < T.rushed) { p = [0.9, 0.04, FURN + 2.6]; ry = R + 0.3; pose = "point"; armR = -1.3; face = "grin"; }
      else if (f < T.hollow) { p = [1.0, fy, 1.2]; ry = FACE; pose = "point"; armR = -0.3; face = "grin"; }
      else if (f < T.stayed) { p = [1.1, fy, RZ0 + 1.0]; ry = R + 0.4; pose = "point"; armR = -2.2; face = "grin"; }
      else { p = [0.9, fy, -2.0]; pose = f >= T.burn ? "shock" : "stand"; face = f >= T.burn ? "o" : "smile"; held = "none"; }
      const q = act("you", YOU, p, ry, pose, f * 0.4, { face, held, armR }); this.sandals(q, f >= T.sandals);
    }
    // slaves: coal pots, water buckets from the cauldron, running + the trip; stoking the furnace
    if (f >= T.coals && f < T.feet) for (let i = 0; i < 2; i++) { const w = path(f, [[1.6 + i * 0.6, RZ0 - 2 - i], [1.6 + i * 0.6, -1.8 + i * 1.8]], T.coals + i * 3, T.coals + 12 + i * 3); act("sl" + i, SLAVE(i), [w.x, w.moving ? (w.z < RZ0 ? 0.06 : SLAB) : SLAB, w.z], w.moving ? 0 : FACE, w.moving ? "carry" : "stand", f * 0.5 + i, { held: w.moving ? "pot" : "none" }); }
    if (f >= T.outside && f < T.faster) {
      const w = path(f, [[2.2, COURT + 0.9], [1.2, COURT + 2.5], [1.2, RZ0 - 1], [1.2, 1.2]], T.outside + 16, T.cold + 4);
      const onFloor = w.z > RZ0 - WT; act("sl0", SLAVE(0), [w.x, onFloor ? SLAB : 0.06, w.z], f < T.outside + 16 ? FACE : w.dir, f < T.outside + 16 ? "stir" : w.moving ? "walk" : "point", f * 0.5, { held: "bucket", armR: f >= T.cold ? -1.9 : undefined, face: f >= T.cold + 6 ? "o" : "calm" });
      if (f < T.cold) this.puffs.column(f, { at: [w.x + 0.25, (onFloor ? SLAB : 0.06) + 1.0, w.z], t0: T.outside, k: 6, life: 18, rise: 0.8 * (1 - cl((f - T.outside - 16) / (T.cold - T.outside - 16))), spread: 0.2, size: [0.15, 0.4], col: "#ffffff", op: 0.6 * (1 - cl((f - T.outside - 16) / (T.cold - T.outside - 16))) });
      this.puffs.column(f, { at: [2.2, 1.6, COURT], t0: 0, k: 8, life: 24, rise: 1.4, spread: 0.6, size: [0.3, 0.8], col: "#ffffff", op: 0.5 });
    }
    if (f >= T.faster && f < T.wild) for (let i = 0; i < 2; i++) {
      const w = path(f, [[1.4 + i * 0.7, RZ0 - 3], [1.4 + i * 0.7, 1.4]], T.faster + 4 + i * 5, T.faster + 30 + i * 5), trip = i === 0 && f >= T.drop;
      const tk = cl((f - T.drop) / 8);
      act("sl" + i, SLAVE(i), [w.x, w.z < RZ0 ? 0.06 : SLAB, trip ? Math.min(w.z, -1.6) + tk * 0.6 : w.z], 0, trip ? "shock" : "walk", f * 1.4 + i, { held: trip ? "none" : "bucket", pitch: trip ? 1.4 * tk : 0.15, face: trip ? "o" : "frown" });
      if (w.moving) this.puffs.column(f, { at: [w.x, 0.4, w.z - 0.4], t0: T.faster, k: 4, life: 10, rise: 0.3, spread: 0.3, size: [0.2, 0.5], col: "#d8d0c0", op: 0.5, seed: i });
    }
    if (f >= T.drop) { const b = this.prop("bucketFly", () => mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 14), std("#7a5230", 0.8))); const k = cl((f - T.drop) / 14); b.visible = f < T.wild; b.position.set(1.4, SLAB + 1.0 + 1.6 * Math.sin(Math.PI * k) - 0.85 * k, -1.2 + 1.8 * k); b.rotation.x = 6 * k;
      const sp = this.prop("splash", () => mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshStandardMaterial({ color: "#5ab0d0", transparent: true, opacity: 0.7, roughness: 0.1, depthWrite: false }), [0, 0, 0], false)); sp.visible = f >= T.drop + 12 && f < T.wild; sp.rotation.x = -Math.PI / 2; sp.position.set(1.6, SLAB + 0.01, 0.8); sp.scale.setScalar(0.9 * E(f, T.drop + 12, T.drop + 18)); }
    if (f >= T.furnace && f < T.hollow) act("st", SLAVE(2), [1.8, 0.04, FURN + 2.5 + 0.25 * Math.sin(f * 0.15)], R, "carry", f * 0.5, { held: "log", face: "grin" });
    // bathers in the hot room at the end: one in wooden sandals, one barefoot hopping
    if (f >= T.heater) {
      const sitting = f < T.problem;
      const qa = act("b0", BATHER(0), [1.6, fy, sitting ? -4.4 : -3.0], sitting ? FACE : 0, sitting ? "stand" : "walk", f * 0.35, { face: "smile" }); this.sandals(qa, true);
      const hop = f >= T.burn ? Math.max(0, Math.sin(f * 0.7)) * 0.4 : 0;
      const qb = act("b1", BATHER(1), [1.2, fy + hop, f >= T.burn ? -1.2 : -1.6], FACE + 0.3, f >= T.burn ? "shock" : "stand", f * 0.5, { face: f >= T.burn ? "o" : f >= T.toowell ? "frown" : "smile" }); this.sandals(qb, false);
      if (f >= T.burn) this.puffs.column(f, { at: [1.2, fy + 0.1, -1.2], t0: T.burn, k: 10, life: 16, rise: 1.2, spread: 0.4, size: [0.15, 0.45], col: "#9a9a9a", op: 0.7 });
      if (f >= T.toowell) this.glowP.column(f, { at: [2.4, fy + 0.05, -2.2], t0: T.toowell, k: 14, life: 20, rise: 0.8, spread: 3.5, size: [0.3, 0.12], col: "#ff6a20", op: 0.45 });
    }
    this.finish();
    return shots[shotAt(shots, f)].cam(f);
  }
}

