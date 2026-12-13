// History Reloaded MACHINE #4, "The Archimedes screw" (ancient Greece). Format: strange-fact open (water climbing the spiral and
// pouring out at the top, in frame 1) -> question -> 3 absurd fails -> THE MACHINE in cutaway (full speed, then slow with coloured
// part labels, then fast) -> twist (giant screws pump water in the Netherlands today) -> hard end.
// One river bank along z (cut plane x = 0, camera on -x, +z = screen right): the river (z < 3, surface y -1.5), the bank (z 3..4.5)
// and the field (y 1.0). The screw lies in the y-z plane at x = 1.2, tilted 32 deg, its foot in the river; the Dutch pumping
// station for the twist is at z 40..70.
// Mechanics: a single-start helical blade (pitch 0.8 m) on a shaft, inside a wooden tube (the near half is cut away). Turning the
// handle rotates screw and tube together; each turn the submerged foot scoops a pocket of water that sits in the bottom of one
// flight; as the screw turns the flights move up the axis by one pitch per turn, so the pockets climb and spill out at the top.
import * as THREE from "three";
import words from "../../../data/hr_archimedes_screw_words.json";
import { noiseTex, soilTex, woodTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, side, shotAt, clock, phaseFn, lightUp, rodTo, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const ASW = words.words as Word[];
export const AS_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(ASW);
export const T = {
  pump: SW(0, "pump") - 8, q: S(1) - 3, buckets: S(2) - 3, trips: S(3) - 3, pole: S(4) - 3, noon: S(5) - 3, channel: S(6) - 3, uphill: S(7) - 3,
  built: S(8) - 3, screwW: SW(8, "screw") - 2, tube: SW(8, "tube") - 2, tilt: S(9) - 3, handle: SW(9, "handle") - 2, scoop: S(10) - 3, carries: SW(10, "carries") - 2,
  pours: S(11) - 3, arch: S(12) - 3, dutch: S(13) - 3, end: AS_FRAMES,
};
export const asStamps = () => [
  { a: T.pump + 2, b: T.pump + 26, text: "NO PUMP", col: "#ff5a2a" },
  { a: T.pump + 26, b: T.q - 2, text: "NO ELECTRICITY", col: "#ff5a2a" },
  { a: T.buckets + 12, b: T.trips - 2, text: "TRIP #1", col: "#ffffff" },
  { a: T.trips + 4, b: T.pole - 2, text: "TRIP #2,847", col: "#ffd84a" },
  { a: T.noon + 12, b: T.channel - 2, text: "OUCH!", col: "#ff5a2a" },
  { a: T.uphill + 8, b: T.built - 2, text: "X", col: "#ff3a2a" },
  { a: T.arch + 22, b: T.dutch - 2, text: "2000+ YEARS", col: "#ffd84a" },
  { a: T.dutch + 30, b: T.end, text: "STILL PUMPING", col: "#9ad8ff" },
].filter((s) => s.b > s.a);

// ---------------- cast ----------------
const FARM = (i: number): PersonOpts => ({ tunic: ["#d8c8a0", "#b89868", "#c8a878", "#a88a5a"][i % 4], legs: "#7a5a3a", skin: skinTone(1 + (i % 3)), hair: ["#2a1e16", "#4a3020", "#1a1410"][i % 3], beard: i % 2 ? "#3a2a1a" : undefined, hat: i % 3 === 2 ? "headband" : "none", hatCol: "#f0e8d8", belt: "#5a4030" });
const ARCH: PersonOpts = { tunic: "#f4f0e8", robe: true, sash: "#3a6ab0", skin: skinTone(1), hair: "#d8d4cc", beard: "#e0dcd4", hat: "laurel", hatCol: "#4a8a3a" };
const DUTCH: PersonOpts = { tunic: "#ff8a1a", legs: "#2a3a5a", skin: skinTone(0), hair: "#d8b060", belt: "#e8e8e8" };
const FACE = -Math.PI / 2;

// ---------------- layout ----------------
const SX = 1.2, ANG = (32 * Math.PI) / 180, SL = 6.4, P = 0.8, RT = 0.45, RB = 0.42;   // screw plane x, tilt, length, pitch, tube r, blade r
const A: V3 = [SX, -1.9, -1.2], DIR: V3 = [0, Math.sin(ANG), Math.cos(ANG)];
const at = (s: number, n = 0): V3 => [SX, A[1] + DIR[1] * s + Math.cos(ANG) * n, A[2] + DIR[2] * s - Math.sin(ANG) * n];   // n: + = up, perpendicular to the axis
const TOP = at(SL), WY = -1.5, FY = 1.0, B0 = 3.0, B1 = 4.5;
const bankY = (z: number) => (z < B0 ? -3 : z < B1 ? lerp(WY - 0.1, FY, (z - B0) / (B1 - B0)) : FY);
const DZ = 52;                                                                        // the Dutch station (z)

// the screw's turn: fast in the open and when it appears, slow for the labels and the climbing pockets, fast for "turn after turn"
const PHK = phaseFn([[0, 0.13], [T.q, 0.13], [T.built, 0.13], [T.screwW - 4, 0.13], [T.screwW + 6, 0.022], [T.pours - 6, 0.022], [T.pours + 4, 0.16], [T.arch, 0.16], [T.arch + 10, 0.06]]);
const theta = (f: number) => PHK.at(f);

const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const wt = woodTex(); const st = woodTex().clone(); st.repeat.set(1, 4); st.needsUpdate = true;
  return {
    blade: S2({ map: wt, color: "#d89a58", side: THREE.DoubleSide }), shaft: S2({ map: wt, color: "#8a5a30" }), tube: S2({ map: st, color: "#a8743a", side: THREE.DoubleSide }), band: std("#4a4a52", 0.4, 0.6),
    handle: S2({ map: wt, color: "#7a4a24" }), frame: S2({ map: wt, color: "#6a4428" }),
    water: new THREE.MeshStandardMaterial({ color: "#3a9ad8", roughness: 0.1, transparent: true, opacity: 0.82 }), pocket: new THREE.MeshStandardMaterial({ color: "#2a8ae0", roughness: 0.15, transparent: true, opacity: 0.92, emissive: new THREE.Color("#0a3a6a"), emissiveIntensity: 0.6 }),
    soil: S2({ map: soilTex() }), grass: S2({ map: noiseTex(81, [110, 156, 70], 0.3) }), mud: S2({ map: noiseTex(83, [120, 96, 66], 0.35) }), crop: S2({ color: "#c8b040" }), cropG: S2({ color: "#5a9a3a" }),
    stone: S2({ map: noiseTex(85, [150, 144, 136], 0.4) }), steel: std("#9aa4ae", 0.35, 0.75), steelD: std("#5a646e", 0.4, 0.7), concrete: S2({ map: noiseTex(87, [178, 176, 170], 0.2) }),
    brick: S2({ color: "#8a3a2a" }), sail: S2({ color: "#f0ece0", side: THREE.DoubleSide }), tulipR: S2({ color: "#e02a2a" }), tulipY: S2({ color: "#f0c820" }), tulipP: S2({ color: "#e05aa0" }),
    sun: new THREE.MeshBasicMaterial({ color: "#fff2a0", fog: false }),
  };
};
type Mats = ReturnType<typeof makeMats>;
const cyl = (r0: number, r1: number, h: number, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);

/** a helicoid blade along local +y: from shaft radius r0 to r1, pitch p, length L, `starts` interleaved blades */
const helicoid = (r0: number, r1: number, p: number, L: number, starts = 1, seg = 28) => {
  const turns = L / p, nv = Math.ceil(turns * seg), nu = 3, pos: number[] = [], idx: number[] = [];
  for (let st = 0; st < starts; st++) { const base = pos.length / 3, ph = (st / starts) * Math.PI * 2;
    for (let j = 0; j <= nv; j++) { const v = (j / nv) * turns * Math.PI * 2, y = (v / (Math.PI * 2)) * p;
      for (let i = 0; i <= nu; i++) { const r = lerp(r0, r1, i / nu); pos.push(r * Math.sin(v + ph), y, r * Math.cos(v + ph)); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** the screw: G (positioned at the foot A, local +y along the axis) holds the turning part R (shaft, blade, tube, crank) */
const makeScrew = (M: Mats) => {
  const G = new THREE.Group(); G.position.set(...A); G.rotation.x = Math.PI / 2 - ANG;
  const R = new THREE.Group(); G.add(R);
  R.add(mesh(cyl(0.09, 0.09, SL + 0.5, 12), M.shaft, [0, SL / 2, 0]));
  const blade = mesh(helicoid(0.08, RB, P, SL), M.blade); R.add(blade);
  // tube: the far half only (cutaway), staves + iron bands; it turns with the screw in the real machine, but we keep the cut
  // facing the camera, so the tube is drawn fixed and only its bands turn
  const tube = mesh(new THREE.CylinderGeometry(RT, RT, SL, 32, 1, true, 0, Math.PI), M.tube, [0, SL / 2, 0]); G.add(tube);
  for (const s of [0.6, 1.9, 3.2, 4.5, 5.8]) { const b = mesh(new THREE.TorusGeometry(RT + 0.02, 0.025, 6, 20, Math.PI), M.band, [0, s, 0]); b.rotation.set(Math.PI / 2, 0, -Math.PI / 2); G.add(b); }
  for (const s of [0, SL]) { const b = mesh(new THREE.TorusGeometry(RT, 0.035, 6, 24), M.band, [0, s, 0]); b.rotation.x = Math.PI / 2; G.add(b); }
  // crank at the top: an arm and a grip, turning with the shaft
  const crank = new THREE.Group(); crank.position.y = SL + 0.3; R.add(crank);
  crank.add(mesh(new THREE.BoxGeometry(0.08, 0.1, 0.7), M.handle, [0, 0, 0.3])); crank.add(mesh(cyl(0.05, 0.05, 0.45, 10), M.handle, [0, -0.0, 0.62]).rotateX(0));
  const grip = mesh(cyl(0.045, 0.045, 0.5, 10).rotateX(Math.PI / 2), M.handle, [0, 0, 0.62]); grip.rotation.set(0, 0, 0); crank.add(grip);
  // water pockets (re-positioned each frame) in G-local coordinates
  const pockets = Array.from({ length: 10 }, () => { const m = mesh(new THREE.SphereGeometry(1, 16, 10), M.pocket, [0, 0, 0], false); G.add(m); return m; });
  return { G, R, blade, tube, crank, pockets };
};
type Screw = ReturnType<typeof makeScrew>;
/** turn angle th: the screw turns, the pockets sit one per flight at the tube bottom, at s = s0 + P * th / 2pi (mod P) */
const poseScrew = (W: Screw, th: number, fill = 1) => {
  W.R.rotation.y = -th;
  const off = ((P * th) / (Math.PI * 2)) % P;
  W.pockets.forEach((m, k) => { const s = 0.35 + off + k * P, vis = s > 0.45 && s < SL - 0.15;
    m.visible = vis && fill > 0.02; const sz = 0.92 * fill * cl((s - 0.45) / 0.3);                 // grows as it is scooped up
    m.position.set(0, s, RT * 0.55); m.scale.set(0.3 * sz, 0.3 * P * sz, 0.17 * sz); m.rotation.x = -0.15; });
  return off;
};

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  // the bank profile, extruded along x; strip A (x 0..1.6) can be swapped for the dug channel
  const prof = (pts: [number, number][]) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([z, y]) => sh.lineTo(z, y)); sh.closePath(); return sh; };
  const ext = (sh: THREE.Shape, x0: number, x1: number, m: THREE.Material) => { const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, UVGenerator: undefined }); g.rotateY(-Math.PI / 2); const o = mesh(g, m); o.position.x = x1; return o; };
  const bankPts: [number, number][] = [[-30, -6], [B0 - 0.4, -6], [B0 - 0.4, -3], [B0, WY - 0.1], [B1, FY], [90, FY], [90, -6]];
  const stripA = add(new THREE.Group()), stripCh = add(new THREE.Group());
  stripA.add(ext(prof([[B0 - 0.4, -6], [B0 - 0.4, -3], [B0, WY - 0.1], [B1, FY - 0.25], [90, FY - 0.25], [90, -6]]), 0, 1.6, M.soil));
  add(ext(prof(bankPts.slice(1)), 1.6, 80, M.soil)); add(ext(prof([[-30, -6], [B0 - 0.4, -6], [B0 - 0.4, -3], [-30, -3]]), 0, 80, M.soil));
  B(M.grass, [1.6, FY - 0.25, B1], [80, FY, 90], 3); stripA.add(block(M.grass, [0, FY - 0.5, B1], [1.6, FY - 0.25, 90], 3));
  B(M.mud, [0, -3, -30], [80, -2.9, B0 - 0.4], 3);
  // the dug channel (fail 3): its floor rises from the river bed to the field: water can only fill the bottom
  stripCh.add(ext(prof([[B0 - 0.4, -6], [B0 - 0.4, -3], [B0, -2.2], [16, 0.2], [17, FY - 0.25], [90, FY - 0.25], [90, -6]]), 0, 1.6, M.soil));
  stripCh.add(block(M.grass, [0, FY - 0.5, 17], [1.6, FY - 0.25, 90], 3)); const chW = block(M.water, [0.02, -2.25, B0], [1.58, WY - 0.02, 5.6], 1); stripCh.add(chW); stripCh.visible = false;
  // river water
  const river = add(block(M.water, [0, -2.9, -30], [80, WY, B0], 4));
  // the field: crop rows, a trough + ditch at the screw's top, a little farmhouse, hills
  const trough = add(new THREE.Group()); trough.add(block(M.frame, [0.7, FY - 0.05, TOP[2] + 0.1], [1.7, FY + 0.25, TOP[2] + 1.6], 1)); trough.add(block(M.water, [0.78, FY + 0.05, TOP[2] + 0.18], [1.62, FY + 0.2, TOP[2] + 1.52], 1));
  B(M.water, [0.9, FY - 0.15, TOP[2] + 1.6], [1.5, FY + 0.01, 24], 2);
  for (let r = 0; r < 10; r++) for (let i = 0; i < 6; i++) add(mesh(new THREE.ConeGeometry(0.22, 0.6, 6), i % 2 ? M.crop : M.cropG, [2.6 + i * 0.9, FY + 0.3, 8 + r * 1.2]));
  B(M.stone, [8, FY, 20], [13, FY + 3, 25], 2); add(mesh(new THREE.ConeGeometry(4.2, 1.8, 4).rotateY(Math.PI / 4), M.brick, [10.5, FY + 3.9, 22.5]));
  for (let i = 0; i < 6; i++) add(mesh(new THREE.SphereGeometry(14 + 4 * Math.sin(i), 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.grass, [70 + 8 * Math.sin(i * 2), -2, -40 + i * 30]));
  // screw + its supports (an A-frame near the top, a stone rest at the foot)
  const screw = makeScrew(M); add(screw.G);
  for (const s of [-1, 1]) add(rodTo(mesh(cyl(0.08, 0.08, 1, 8), M.frame), [SX + s * 0.7, FY, TOP[2] - 0.6], [SX, TOP[1] + 0.05, TOP[2] - 0.35]));
  B(M.stone, [SX - 0.4, -2.9, A[2] - 0.4], [SX + 0.4, -2.3, A[2] + 0.4], 1);
  // the shaduf (fail 2): post, pole (pivot at the top), bucket on a rope, counterweight stone
  const shaduf = add(new THREE.Group()); shaduf.add(mesh(cyl(0.1, 0.12, 2.8, 8), M.frame, [SX, FY + 1.4, B1 + 0.4]));
  const pole = new THREE.Group(); pole.position.set(SX, FY + 2.8, B1 + 0.4); shaduf.add(pole); pole.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 6), M.frame, [0, 0, -1.6]));
  pole.add(mesh(new THREE.DodecahedronGeometry(0.35, 0), M.stone, [0, -0.25, 1.3]));
  const sRope = mesh(cyl(0.015, 0.015, 1, 6), M.handle); shaduf.add(sRope); const sBucket = new THREE.Group(); shaduf.add(sBucket); sBucket.add(mesh(cyl(0.18, 0.14, 0.3, 12), M.frame)); sBucket.add(mesh(cyl(0.16, 0.16, 0.02, 12), M.water, [0, 0.12, 0]));
  // the Dutch pumping station (twist): a concrete basin with two giant three-start screws, a windmill, tulip fields
  const dutch = add(new THREE.Group()); const DA: V3 = [0, -2.5, DZ - 8];
  dutch.add(block(M.concrete, [0, -3, DZ - 10], [14, -2.6, DZ + 12], 3)); dutch.add(block(M.concrete, [0, 2.0, DZ + 6], [14, 2.6, DZ + 14], 3)); dutch.add(block(M.water, [0, -2.6, DZ - 30], [14, -1.6, DZ - 2], 3));
  dutch.add(block(M.water, [0, 2.0, DZ + 8], [14, 2.5, DZ + 30], 3)); dutch.add(block(M.concrete, [0, -3, DZ + 14], [14, 2.0, DZ + 30], 3));
  const giants = [3.2, 9.2].map((x) => { const G = new THREE.Group(); G.position.set(x, DA[1], DA[2]); G.rotation.x = Math.PI / 2 - (30 * Math.PI) / 180; dutch.add(G);
    const Rr = new THREE.Group(); G.add(Rr); Rr.add(mesh(cyl(0.45, 0.45, 18, 16), M.steelD, [0, 9, 0])); Rr.add(mesh(helicoid(0.45, 2.2, 3.2, 17.5, 3, 20), M.steel)); return Rr; });
  dutch.add(block(M.concrete, [1.6, 2.0, DZ + 4], [12.4, 4.6, DZ + 6], 2));
  const mill = add(new THREE.Group()); mill.position.set(22, FY, DZ + 2); mill.add(mesh(cyl(2.2, 3.2, 12, 8), M.brick, [0, 6, 0])); mill.add(mesh(new THREE.ConeGeometry(2.6, 3, 8), M.steelD, [0, 13.5, 0]));
  const sails = new THREE.Group(); sails.position.set(-3.0, 11.5, 0); mill.add(sails); for (let i = 0; i < 4; i++) { const s = mesh(new THREE.BoxGeometry(0.1, 7, 1.4), M.sail, [0, 3.6, 0.5]); const h = new THREE.Group(); h.rotation.x = (i * Math.PI) / 2; h.add(s); sails.add(h); }
  for (let r = 0; r < 8; r++) for (let i = 0; i < 10; i++) add(mesh(new THREE.ConeGeometry(0.18, 0.5, 6), [M.tulipR, M.tulipY, M.tulipP][r % 3], [16 + i * 0.8, FY + 0.25, DZ + 16 + r * 1.1]));
  const sunB = add(mesh(new THREE.SphereGeometry(2.2, 20, 14), M.sun, [60, 30, 0], false));
  return { stripA, stripCh, chW, river, screw, shaduf, pole, sRope, sBucket, dutch, giants, sails, sunB };
};

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: T.q, cam: side(T.q, T.buckets, { x: 1.2, z: 3.2, y: 0.0, d: 17, h: 1.4, yaw: -22 }, { x: 1.2, z: 3.2, y: 0.0, d: 15, h: 1.4, yaw: -14 }) },
  { at: T.buckets, cam: side(T.buckets, T.pole, { x: 1.0, z: 4.6, y: 0.2, d: 12, h: 0.8, yaw: -18 }, { x: 1.0, z: 4.6, y: 0.2, d: 11, h: 0.8, yaw: -12 }) },
  { at: T.pole, cam: side(T.pole, T.channel, { x: 1.2, z: 2.6, y: 0.8, d: 13, h: 0.6, yaw: -18 }, { x: 1.2, z: 2.6, y: 0.8, d: 12, h: 0.6, yaw: -12 }) },
  { at: T.channel, cam: side(T.channel, T.built, { x: 0.8, z: 8, y: -0.4, d: 20, h: 1.5, yaw: -20 }, { x: 0.8, z: 8, y: -0.4, d: 18, h: 1.5, yaw: -14 }) },
  { at: T.built, cam: side(T.built, T.screwW, { x: SX, z: 1.8, y: -0.2, d: 15, h: 0.8, yaw: -22 }, { x: SX, z: 1.8, y: -0.2, d: 13.5, h: 0.8, yaw: -16 }) },
  { at: T.screwW, cam: side(T.screwW, T.tilt, { x: SX, z: 1.4, y: -0.4, d: 10.5, h: 0.6, yaw: -12 }, { x: SX, z: 1.6, y: -0.3, d: 9.5, h: 0.6, yaw: -6 }) },
  { at: T.tilt, cam: side(T.tilt, T.scoop, { x: SX, z: 2.2, y: 0.0, d: 14, h: 0.8, yaw: -18 }, { x: SX, z: 2.4, y: 0.2, d: 12, h: 0.8, yaw: -10 }) },
  { at: T.scoop, cam: side(T.scoop, T.carries, { x: SX, z: -0.1, y: -1.7, d: 6.0, h: 0.4, yaw: -10 }, { x: SX, z: 0.3, y: -1.4, d: 5.6, h: 0.4, yaw: -4 }) },
  { at: T.carries, cam: side(T.carries, T.pours, { x: SX, z: 1.5, y: -0.4, d: 10, h: 0.5, yaw: -8 }, { x: SX, z: 1.9, y: -0.1, d: 9.5, h: 0.5, yaw: -2 }) },
  { at: T.pours, cam: side(T.pours, T.arch, { x: SX, z: TOP[2] + 0.4, y: TOP[1] - 0.2, d: 6.5, h: 0.6, yaw: -18 }, { x: SX, z: TOP[2] + 0.4, y: TOP[1] - 0.2, d: 5.8, h: 0.6, yaw: -10 }) },
  { at: T.arch, cam: side(T.arch, T.dutch, { x: 1.0, z: TOP[2] + 1.0, y: 1.9, d: 6.2, h: 0.2, yaw: -16 }, { x: 1.0, z: TOP[2] + 1.0, y: 1.9, d: 5.4, h: 0.2, yaw: -8 }) },
  { at: T.dutch, cam: side(T.dutch, T.end, { x: 6, z: DZ, y: 1.0, d: 46, h: 6, yaw: -26 }, { x: 6, z: DZ, y: 1.0, d: 40, h: 5, yaw: -18 }) },
];
shots.sort((a, b) => a.at - b.at);
const OPEN = (f: number): Cam => f < T.pump + 26
  ? side(0, T.pump + 26, { x: SX, z: 1.6, y: -0.2, d: 13.5, h: 0.8, yaw: -20 }, { x: SX, z: 1.6, y: -0.2, d: 12, h: 0.8, yaw: -12 })(f)
  : side(T.pump + 26, T.q, { x: SX, z: TOP[2] + 0.3, y: TOP[1] - 0.3, d: 6.2, h: 0.5, yaw: -16 }, { x: SX, z: TOP[2] + 0.3, y: TOP[1] - 0.3, d: 5.6, h: 0.5, yaw: -8 })(f);
export const AS_CUTS = () => [...new Set([0, T.pump + 26, ...shots.map((s) => s.at)])].sort((a, b) => a - b);

// ---------------- the stage ----------------
export class ScrewStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#3a8ae0", skyHor: "#eef0e8", sun: [-14, 28, -20], shadow: 30, sunI: 3.0 });
    this.H = build(this.M, this.root); this.groundPlane("#3a2c20", 80, -6);
  }
  pose(f: number): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const si = shotAt(shots, f), cam = f < T.q ? OPEN(f) : shots[si].cam(f), c0 = f < T.q ? OPEN(f < T.pump + 26 ? 0 : T.pump + 26) : shots[si].cam(shots[si].at);
    this.sun.target.position.set(c0.look[0], 0, c0.look[2]); this.sun.position.set(c0.look[0] - 14, 28, c0.look[2] - 20);
    if (f >= T.dutch) { this.sun.shadow.camera.left = this.sun.shadow.camera.bottom = -45; this.sun.shadow.camera.right = this.sun.shadow.camera.top = 45; } else { this.sun.shadow.camera.left = this.sun.shadow.camera.bottom = -15; this.sun.shadow.camera.right = this.sun.shadow.camera.top = 15; }
    this.sun.shadow.camera.updateProjectionMatrix();
    // ---- the screw ----
    const on = f < T.q || f >= T.built, th = theta(f), W = H.screw;
    W.G.visible = on; poseScrew(W, th, 1);
    // water pouring out of the top into the trough, ripples where the foot scoops
    if (on) {
      const sp = PHK.speed(f), k = cl(sp / 0.13);
      this.puffs.column(f, { at: [SX, TOP[1] - 0.25, TOP[2] + 0.2], t0: 0, k: Math.round(8 + 22 * k), life: 10, rise: -0.6, spread: 0.35, size: [0.14, 0.24], col: "#4aa8e8", op: 0.85, drift: [0, 0, 0.4] });
      this.puffs.column(f, { at: [SX, WY + 0.02, A[2] + 0.6], t0: 0, k: 8, life: 16, rise: 0.1, spread: 1.0, size: [0.1, 0.3], col: "#d8f0ff", op: 0.6 });
    }
    // labels: SCREW, TUBE, HANDLE (slow section)
    const L = [{ t: "SCREW", col: "#ffd23a", at: T.screwW, m: [M.blade, M.shaft], p: at(2.6, -0.1), off: [-150, -330] as [number, number] },
      { t: "TUBE", col: "#3ad0ff", at: T.tube, m: [M.tube], p: [SX + 0.2, at(4.0, RT)[1], at(4.0, RT)[2]] as V3, off: [-120, -260] as [number, number] },
      { t: "HANDLE", col: "#ff8a2a", at: T.handle, m: [M.handle], p: [SX, TOP[1] + 0.3, TOP[2] + 0.4] as V3, off: [-160, -240] as [number, number] }];
    L.forEach((l, i) => { const live = f >= l.at && f < T.scoop, cur = live && f < (L[i + 1]?.at ?? T.scoop);
      lightUp(l.m, l.col, live ? (cur ? 0.55 + 0.25 * Math.sin((f - l.at) * 0.35) : 0.2) : 0);
      if (live) this.labels.push({ t: l.t, col: l.col, p: l.p, a: cur ? E(f, l.at, l.at + 8) : 1, off: l.off }); });
    // "WATER" label riding the lowest visible pocket while it climbs (scoop .. pours)
    if (f >= T.scoop + 10 && f < T.pours) { const off = ((P * th) / (Math.PI * 2)) % P; let s = 0.35 + off; while (s < 1.0) s += P; const sw = s + P * Math.floor((f - T.scoop) / 400);
      this.labels.push({ t: "WATER", col: "#4aa8e8", p: at(Math.min(SL - 0.4, sw), -RT * 0.5), a: E(f, T.scoop + 10, T.scoop + 18), off: [-90, 230] }); }
    // the farmer at the handle (arms follow the crank)
    if (on && f < T.dutch) {
      const c = th % (Math.PI * 2);
      act("crank", FARM(0), [SX - 0.75, FY, TOP[2] + 0.7], Math.PI + 0.6, "stand", f * 0.3, { face: f >= T.pours && f < T.arch ? "grin" : "calm", armR: -1.4 + 0.45 * Math.sin(c), armL: -1.4 + 0.45 * Math.sin(c + 0.4), pitch: 0.12 });
    }
    // ---- fail 1: buckets, back and forth (time-lapse sky) ----
    if (f >= T.buckets && f < T.pole) {
      const per = f < T.trips ? 70 : 16, ph = ((f - T.buckets) % per) / per, z = ph < 0.5 ? lerp(10, B0 + 0.3, E(ph, 0, 0.5)) : lerp(B0 + 0.3, 10, E(ph, 0.5, 1));
      act("b", FARM(1), [1.0, bankY(z), z], ph < 0.5 ? Math.PI : 0, "carry", f * (f < T.trips ? 0.4 : 1.4), { held: "bucket", face: f >= T.trips ? "o" : "frown" });
      if (f >= T.trips) { const k = hump((f - T.trips) % 20, 0, 20); this.skyMat.uniforms.top.value.set("#3a8ae0").lerp(new THREE.Color("#0a1430"), 0.7 * k); this.hemi.intensity = this.base.hemi * (1 - 0.5 * k); }
      this.puffs.column(f, { at: [1.0, bankY(z) + 1.9, z], t0: T.buckets, k: 4, life: 12, rise: -0.5, spread: 0.3, size: [0.05, 0.04], col: "#7ac0ff", op: f >= T.trips ? 0.9 : 0 });
    }
    // ---- fail 2: the shaduf: dip, lift, swing; by noon his back gives up ----
    H.shaduf.visible = f >= T.pole && f < T.channel;
    if (H.shaduf.visible) {
      const noon = f >= T.noon, c = noon ? 0.15 : 0.5 - 0.5 * Math.cos((f - T.pole) * 0.11), a = lerp(-0.25, 0.55, c);
      H.pole.rotation.x = a; const tip: V3 = [SX, FY + 2.8 + Math.sin(a) * 4.6, B1 + 0.4 - Math.cos(a) * 4.6], bot: V3 = [SX, tip[1] - 1.6, tip[2]];
      rodTo(H.sRope, tip, bot); H.sBucket.position.set(bot[0], bot[1] - 0.12, bot[2]);
      act("s", FARM(2), [SX - 0.1, FY, B1 + 1.0], Math.PI, noon ? "kneel" : "stand", f * 0.3, { face: noon ? "o" : "frown", armR: noon ? -0.4 : -2.4 + 0.9 * c, armL: noon ? -0.4 : -2.4 + 0.9 * c, pitch: noon ? 0.55 : 0.1 });
      H.sunB.visible = true; H.sunB.position.set(30, noon ? 40 : lerp(14, 34, E(f, T.pole, T.noon)), B1 + 20);
      if (noon) this.glowP.column(f, { at: [SX - 0.1, 1.9, B1 + 0.6], t0: T.noon, k: 5, life: 18, rise: 0.2, spread: 0.5, size: [0.12, 0.08], col: "#ff5a2a", op: 1 });
    } else H.sunB.visible = false;
    // ---- fail 3: the dug channel: the floor climbs, the water stays at river level ----
    const ch = f >= T.channel && f < T.built; H.stripA.visible = !ch; H.stripCh.visible = ch;
    if (ch) { const w = Math.sin((f - T.channel) * 0.25) * 0.15; H.chW.scale.z = 1 + w * 0.3;
      for (let i = 0; i < 2; i++) act("c" + i, FARM(i + 1), [2.1 + i * 0.8, FY, 9 + i * 1.4], FACE + 0.8, f >= T.uphill ? "shock" : "dig", f * 0.35 + i, { held: f >= T.uphill ? undefined : "pick", face: f >= T.uphill ? "o" : "frown" }); }
    // ---- Archimedes, pleased ----
    if (f >= T.arch && f < T.dutch) act("arch", ARCH, [SX - 0.3, FY, TOP[2] + 1.9], Math.PI + 0.9, "point", f * 0.3, { face: "smile", armR: -1.3, held: "scroll" });
    // ---- the Netherlands ----
    H.dutch.visible = f >= T.dutch; H.giants.forEach((g) => (g.rotation.y = -0.05 * (f - T.dutch)));
    H.sails.rotation.x = 0.03 * f;
    if (f >= T.dutch) { for (const x of [3.2, 9.2]) this.puffs.column(f, { at: [x, 2.5, DZ + 6.5], t0: T.dutch, k: 30, life: 14, rise: -0.6, spread: 2.4, size: [0.4, 0.8], col: "#5ab0e8", op: 0.8, drift: [0, 0, 1.4], seed: x });
      act("nl", DUTCH, [1.2, 2.6, DZ + 9], FACE + 0.4, "point", f * 0.3, { face: "smile", armR: -1.4 }); }
    void mesh; void std;
    this.finish();
    return cam;
  }
}
