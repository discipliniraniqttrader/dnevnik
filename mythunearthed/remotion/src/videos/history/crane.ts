// History Reloaded MACHINE #1, "The treadwheel crane" (Rome, 1st century AD). Format: strange-fact open (the payoff in motion in
// frame 1) -> question -> 3 absurd fails -> THE MACHINE in cutaway (full speed, then slow with coloured part labels, then fast)
// -> twist -> hard end. One building site along z (cut plane x = 0, camera on -x, +z = screen right):
// the fail yard (z -40..-22: a stone on rollers, the lever, the ramp that runs out past the city), the crane (wheel centred z 0,
// jib leaning over the temple, z 3..5.4) and the temple going up (z 7..16); the medieval cathedral for the twist (z 46..74).
// Mechanics: wheel radius 2.6 m, rope drum radius r on the same axle -> the stone rises r * theta (theta = wheel angle);
// men walk on the inside of the wheel at its bottom, so their feet move at 2.5 * dtheta; the pulley turns at rope speed / 0.32.
import * as THREE from "three";
import words from "../../../data/hr_treadwheel_crane_words.json";
import { masonry, noiseTex, soilTex, woodTex, ropeTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, side, shotAt, clock, phaseFn, lightUp, rodTo, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const CRW = words.words as Word[];
export const CR_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(CRW);
// 0 open ("These men are walking inside a giant wheel. And they're lifting a five-ton stone."), 1 question, 2-7 the fails,
// 8 "So the Romans built this.", 9 the rope sentence (labels), 10-14 how it works, 15-16 the twist.
export const T = {
  open2: SW(0, "and") - 2, q: S(1) - 3, ropes: S(2) - 3, fifty: S(3) - 3, ramp: S(4) - 3, city: S(5) - 3, lever: S(6) - 3, snaps: S(7) - 2,
  built: S(8) - 3, rope: SW(9, "rope") - 2, pulley: SW(9, "pulley") - 2, axle: SW(9, "axle") - 2, wheel: SW(9, "wheel") - 2,
  climb: S(10) - 3, hamster: S(11) - 3, step: S(12) - 3, push: S(13) - 3, many: SW(13, "many") - 2, few: S(14) - 3, years: S(15) - 3, cath: S(16) - 3, roof: SW(16, "still") - 2,
  end: CR_FRAMES,
};
export const crStamps = () => [
  { a: T.open2 + 6, b: T.q - 2, text: "5 TONS", col: "#ffd84a" },
  { a: T.fifty + 4, b: T.ramp - 2, text: "50 MEN", col: "#ffffff" },
  { a: T.fifty + 30, b: T.ramp - 2, text: "+1 CM", col: "#ff5a2a", top: 700 },
  { a: T.city + 20, b: T.lever - 2, text: "X", col: "#ff3a2a" },
  { a: T.snaps + 2, b: T.built - 2, text: "CRACK!", col: "#ffd84a" },
  { a: T.hamster + 2, b: T.step - 2, text: "HAMSTER POWER", col: "#ffd84a" },
  { a: T.few + 8, b: T.years - 2, text: "4 MEN > 50 MEN", col: "#6ae05a" },
  { a: T.years + 10, b: T.cath - 2, text: "1000+ YEARS", col: "#ffd84a" },
].filter((s) => s.b > s.a);
export const crSlow = () => [T.rope - 4, T.climb];

// ---------------- cast ----------------
const WORK = (i: number): PersonOpts => ({ tunic: ["#c89a5a", "#a8743a", "#d8b888", "#8a6a3a", "#b8805a"][i % 5], legs: "#6a4a2a", skin: skinTone(1 + (i % 4)), hair: ["#1a1410", "#3a2414", "#5a3a20"][i % 3], beard: i % 3 === 1 ? "#2a1e16" : undefined, hat: i % 4 === 2 ? "headband" : "none", hatCol: "#e8e0d0", belt: "#4a3424" });
const BOSS: PersonOpts = { tunic: "#f0ece0", legs: "#f0ece0", sash: "#b8241c", belt: "#b8241c", hair: "#2a1e16", skin: skinTone(1), hat: "laurel", hatCol: "#4a8a3a" };
const MONK = (i: number): PersonOpts => ({ tunic: ["#6a5a4a", "#5a4a3a", "#7a6a50"][i % 3], legs: "#4a3a2a", skin: skinTone(i % 3), hat: "hood", hatCol: ["#6a5a4a", "#5a4a3a", "#7a6a50"][i % 3], belt: "#c8a870", beard: i % 2 ? "#3a2a1a" : undefined, hair: "#3a2a1a" });
const FACE = -Math.PI / 2;

// ---------------- layout ----------------
const WR = 2.6, WY = 2.9, WX = 2.1, DX = 0.9;          // wheel radius / axle height / wheel centre x / rope plane x
const PY = 9.4, PZ = 5.0, PR = 0.32;                    // top pulley
const SZ = PZ + PR, LIFT = 4.6;                         // stone hangs at z = SZ; rises LIFT metres to the column tops
const FY = -30;                                          // fail stone (z)
const CZ = 60, CX = 14, CH = 15, CR = 7;                 // cathedral: centre z, depth, wall height, roof height

// the machine's motion: full speed when it appears, slow for the labels, fast again for "many times", stops at the top
const PH = phaseFn([[T.built, 0.05], [T.rope - 6, 0.05], [T.rope + 4, 0.007], [T.climb, 0.007], [T.climb + 10, 0.022], [T.push, 0.022], [T.many, 0.075], [T.few + 4, 0.075], [T.few + 14, 0.0]]);
const TH0 = PH.at(T.built), TH1 = PH.at(T.few + 14), RD = LIFT / Math.max(1, TH1 - TH0);   // rope drum radius (about 0.3 m)
const theta = (f: number) => (f < T.built ? 0.035 * f : f >= T.years ? 0.03 * (f - T.years) : PH.at(f) - TH0);
const lift = (f: number) => (f < T.built ? 2.0 + RD * 0.035 * f : f >= T.years ? 1.0 + 0.3 * 0.03 * (f - T.years) : cl(RD * (PH.at(f) - TH0), 0, LIFT));

const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const wt = woodTex(), rt = ropeTex().clone(); rt.repeat.set(1, 6); rt.needsUpdate = true;
  const coilT = ropeTex().clone(); coilT.repeat.set(10, 3); coilT.needsUpdate = true;
  const tra = masonry(41, [226, 214, 190], 24), cat = masonry(43, [196, 186, 168], 40);
  return {
    wheel: S2({ map: wt, color: "#b07a44" }), frame: S2({ map: wt, color: "#8a5a30" }), axle: S2({ map: wt, color: "#7a4a24" }), pulley: S2({ map: wt, color: "#a06a3a" }),
    rope: S2({ map: rt, color: "#e0c890", roughness: 0.95 }), coil: S2({ map: coilT, color: "#e0c890", roughness: 0.95 }), iron: std("#5a5a60", 0.4, 0.6),
    stone: S2({ map: tra.map, bumpMap: tra.bump, bumpScale: 1.5 }), marble: S2({ map: noiseTex(45, [240, 236, 228], 0.12), roughness: 0.5 }),
    dust: S2({ map: noiseTex(47, [206, 184, 150], 0.25) }), soil: S2({ map: soilTex() }), roof: S2({ map: noiseTex(49, [176, 80, 50], 0.3) }), plaster: S2({ map: noiseTex(51, [236, 220, 196], 0.15) }),
    cath: S2({ map: cat.map, bumpMap: cat.bump, bumpScale: 1.5 }), slate: S2({ map: noiseTex(53, [80, 86, 96], 0.3) }), truss: S2({ map: wt, color: "#6a4424" }),
    green: S2({ color: "#5a7a3a" }), dark: S2({ color: "#2a2018" }), sky: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
  };
};
type Mats = ReturnType<typeof makeMats>;
const cyl = (r0: number, r1: number, h: number, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const unitRod = (r: number, m: THREE.Material, n = 8) => mesh(cyl(r, r, 1, n), m);

/** the treadwheel + drum + coil on one axle (group centred on the axle, rotation.x = theta); near spokes cut away */
const makeWheel = (M: Mats, R: number, cut: boolean) => {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = mesh(new THREE.TorusGeometry(R, 0.1, 8, 56), M.wheel, [s * 0.7, 0, 0]); rim.rotation.y = Math.PI / 2; g.add(rim);
    const rim2 = mesh(new THREE.TorusGeometry(R - 0.22, 0.06, 6, 56), M.wheel, [s * 0.7, 0, 0]); rim2.rotation.y = Math.PI / 2; g.add(rim2);
    if (s > 0 || !cut) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = mesh(new THREE.BoxGeometry(0.12, R - 0.1, 0.14), M.wheel, [s * 0.7, ((R - 0.1) / 2) * Math.cos(a), ((R - 0.1) / 2) * Math.sin(a)]); sp.rotation.x = -a; g.add(sp); }
    g.add(mesh(cyl(0.38, 0.38, 0.22, 14).rotateZ(Math.PI / 2), M.axle, [s * 0.7, 0, 0]));
  }
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, t = mesh(new THREE.BoxGeometry(1.5, 0.07, 0.28), M.wheel, [0, (R - 0.06) * Math.cos(a), (R - 0.06) * Math.sin(a)]); t.rotation.x = -a; g.add(t); }
  g.add(mesh(cyl(0.17, 0.17, 3.3, 14).rotateZ(Math.PI / 2), M.axle, [-0.55, 0, 0]));
  const drum = mesh(cyl(RD * 0.82, RD * 0.82, 0.7, 18).rotateZ(Math.PI / 2), M.axle, [DX - WX, 0, 0]); g.add(drum);
  for (const s of [-1, 1]) g.add(mesh(cyl(RD * 1.5, RD * 1.5, 0.06, 18).rotateZ(Math.PI / 2), M.axle, [DX - WX + s * 0.37, 0, 0]));
  const coil = mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).rotateZ(Math.PI / 2), M.coil, [DX - WX, 0, 0]); g.add(coil);
  for (let i = 0; i < 4; i++) { const k = mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), M.iron, [0.75 + 0.02, 0, 0]); k.rotation.x = (i * Math.PI) / 2; k.position.set(0.82, 0.4 * Math.cos((i * Math.PI) / 2), 0.4 * Math.sin((i * Math.PI) / 2)); g.add(k); }
  return { g, coil };
};
/** the whole crane: frame, wheel, jib, pulley, rope, stone (stone and ropes updated per frame) */
const makeCrane = (M: Mats, cut: boolean) => {
  const g = new THREE.Group(), W = makeWheel(M, WR, cut); W.g.position.set(WX, WY, 0); g.add(W.g);
  // axle supports: an A-frame on each side of the wheel
  for (const x of [1.25, 2.95]) { for (const s of [-1, 1]) g.add(rodTo(unitRod(0.11, M.frame), [x, 0, s * 1.7], [x, WY + 0.1, 0])); g.add(rodTo(unitRod(0.08, M.frame), [x, 1.0, -1.1], [x, 1.0, 1.1])); g.add(mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), M.frame, [x, WY, 0])); }
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.25, 0.35), M.frame, [2.1, 0.12, -1.7])); g.add(mesh(new THREE.BoxGeometry(2.2, 0.25, 0.35), M.frame, [2.1, 0.12, 1.7]));
  // jib: two legs leaning over the temple, cross braces, back-stay ropes to stakes behind the wheel
  const top: V3 = [DX, PY + 0.45, PZ];
  for (const x of [0.15, 1.65]) g.add(rodTo(unitRod(0.14, M.frame), [x, 0, 3.1], top));
  for (const y of [2.5, 5.5]) { const k = (y - 0) / (PY + 0.45), z = lerp(3.1, PZ, k); g.add(rodTo(unitRod(0.07, M.frame), [lerp(0.15, DX, k), y, z], [lerp(1.65, DX, k), y, z])); }
  for (const x of [0.15, 1.65]) { g.add(rodTo(unitRod(0.03, M.rope), top, [x, 0, -6.5])); g.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), M.frame, [x, 0.2, -6.5])); }
  // the pulley at the top, in a little cheek-block
  const pulley = new THREE.Group(); pulley.position.set(DX, PY, PZ); g.add(pulley);
  pulley.add(mesh(cyl(PR, PR, 0.16, 24).rotateZ(Math.PI / 2), M.pulley)); pulley.add(mesh(new THREE.TorusGeometry(PR, 0.035, 6, 24).rotateY(Math.PI / 2), M.pulley));
  for (let i = 0; i < 4; i++) { const sp = mesh(new THREE.BoxGeometry(0.18, PR * 1.7, 0.05), M.iron); sp.rotation.x = (i * Math.PI) / 4; pulley.add(sp); }
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.85, 0.85), M.frame, [DX + 0.13, PY + 0.1, PZ]));                       // far cheek only (cutaway)
  g.add(mesh(cyl(0.05, 0.05, 0.4, 8).rotateZ(Math.PI / 2), M.iron, [DX, PY, PZ]));
  const overTop = mesh(new THREE.TorusGeometry(PR + 0.03, 0.04, 6, 16, Math.PI).rotateY(Math.PI / 2), M.rope, [DX, PY, PZ]); g.add(overTop);
  // rope runs: drum -> pulley, pulley -> hook; the hook block, four slings, the stone
  const ropeA = unitRod(0.06, M.rope), ropeB = unitRod(0.06, M.rope); g.add(ropeA, ropeB);
  const hook = new THREE.Group(); g.add(hook); hook.add(mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), M.iron)); hook.add(mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12, Math.PI * 1.3).rotateY(Math.PI / 2), M.iron, [0, -0.25, 0]));
  const slings = [0, 1, 2, 3].map(() => { const r = unitRod(0.03, M.rope); g.add(r); return r; });
  const stone = new THREE.Group(); g.add(stone); stone.add(block(M.stone, [-0.6, 0, -0.8], [0.6, 0.95, 0.8], 1.2));
  stone.add(mesh(new THREE.BoxGeometry(1.22, 0.08, 1.62), M.marble, [0, 0.95, 0]));
  return { g, wheel: W.g, coil: W.coil, pulley, ropeA, ropeB, hook, slings, stone, overTop };
};
type Crane = ReturnType<typeof makeCrane>;
/** set the crane's moving parts for wheel angle th and stone height y (relative to the crane's ground) */
const poseCrane = (C: Crane, th: number, y: number, wraps: number) => {
  C.wheel.rotation.x = th; C.pulley.rotation.x = (th * RD) / PR;
  const L = 0.08 + 0.6 * cl(wraps); C.coil.scale.set(L, RD, RD); C.coil.position.x = DX - WX + 0.33 - L / 2;
  const drumP: V3 = [DX, WY + RD * 0.35, RD * 0.94], pIn: V3 = [DX, PY + 0.05, PZ - PR - 0.02], pOut: V3 = [DX, PY, SZ], hk: V3 = [DX, y + 2.0, SZ];
  rodTo(C.ropeA, drumP, pIn); rodTo(C.ropeB, pOut, [hk[0], hk[1] + 0.15, hk[2]]); C.hook.position.set(...hk);
  C.stone.position.set(DX, y, SZ);
  [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]].forEach(([dx, dz], i) => rodTo(C.slings[i], [hk[0], hk[1] - 0.3, hk[2]], [DX + dx, y + 0.95, SZ + dz]));
};

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  // ground: soil section with a dusty top, paving in front of the temple
  B(M.soil, [0, -6, -260], [120, -0.3, 120], 3); B(M.dust, [0, -0.3, -260], [120, 0, 120], 3);
  B(M.stone, [0, 0, 6.4], [9, 0.25, 17], 1.5);
  // the temple going up: podium, columns (front ones finished at LIFT, the back ones still short), one architrave block in place
  B(M.marble, [0.6, 0.25, 6.8], [8.4, 1.0, 16.6], 2);
  const colH = (i: number, j: number) => (j === 0 ? LIFT - 1.0 : j === 1 ? LIFT - 1.0 : 2.2 + (i % 2) * 0.9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const x = 1.5 + i * 2.8, z = 7.8 + j * 2.6, h = colH(i, j);
    add(mesh(cyl(0.42, 0.48, h, 20), M.marble, [x, 1.0 + h / 2, z])); add(mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), M.marble, [x, 1.0 + 0.09, z])); if (j < 2) add(mesh(new THREE.BoxGeometry(1.0, 0.2, 1.0), M.marble, [x, 1.0 + h + 0.1, z])); }
  B(M.marble, [1.0, LIFT + 0.2, 7.3], [4.4, LIFT + 1.1, 10.9], 1.5);
  // scaffold + ladder by the temple
  for (const z of [6.5, 11.4]) add(mesh(cyl(0.07, 0.07, LIFT + 1.6, 6), M.frame, [0.3, (LIFT + 1.6) / 2, z]));
  add(mesh(new THREE.BoxGeometry(0.5, 0.08, 5.2), M.frame, [0.4, LIFT + 0.18, 8.9]));
  // the crane
  const crane = makeCrane(M, true); add(crane.g);
  // the fail yard: a second big stone on rollers, the lever's fulcrum log, the ramp (shown only in its fail), Rome behind
  const fstone = add(new THREE.Group()); fstone.position.set(1.2, 0, FY); fstone.add(block(M.stone, [-0.6, 0.24, -0.8], [0.6, 1.19, 0.8], 1.2));
  for (const dz of [-0.5, 0.5]) fstone.add(mesh(cyl(0.12, 0.12, 1.4, 10).rotateZ(Math.PI / 2), M.frame, [0, 0.12, dz]));
  const fulc = add(mesh(cyl(0.25, 0.25, 1.4, 12).rotateZ(Math.PI / 2), M.frame, [1.2, 0.25, FY - 1.7]));
  const ramp = add(new THREE.Group()); { const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(-240, 0); sh.lineTo(-3, LIFT + 1); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }); rg.rotateY(-Math.PI / 2); const r = mesh(rg, M.dust); r.position.set(3.3, 0, -14); ramp.add(r); ramp.add(block(M.stone, [0.1, 0, -17.5], [3.3, LIFT + 1, -14], 1.5)); }
  const city = add(new THREE.Group());
  for (let i = 0; i < 70; i++) { const x = 14 + (i % 7) * 9 + 3 * Math.sin(i), z = -24 - Math.floor(i / 7) * 13, w = 4 + 3 * Math.abs(Math.sin(i * 2.1)), h = 3 + 5 * Math.abs(Math.sin(i * 1.3)), d = 4 + 2 * Math.abs(Math.cos(i));
    city.add(block(M.plaster, [x, 0, z], [x + w, h, z + d], 3)); const rf = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.6, 4), M.roof, [x + w / 2, h + 0.8, z + d / 2]); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); city.add(rf); }
  for (let i = 0; i < 5; i++) { const z = 30 + i * 16; add(mesh(new THREE.ConeGeometry(0.9, 6, 8), M.green, [24 + (i % 2) * 6, 3, z])); add(mesh(cyl(0.12, 0.15, 1.2, 6), M.frame, [24 + (i % 2) * 6, 0.6, z])); }
  for (let i = 0; i < 4; i++) add(mesh(new THREE.SphereGeometry(30 + i * 8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.green, [180 + i * 30, -6, -120 + i * 90]));
  // the cathedral (twist): stone walls cut at x = 0, a steep roof with timber trusses, the treadwheel in the attic
  const cath = add(new THREE.Group()); cath.position.set(0, 0, CZ);
  cath.add(block(M.cath, [0, 0, -14], [CX, CH, -12.6], 3)); cath.add(block(M.cath, [0, 0, 12.6], [CX, CH, 14], 3)); cath.add(block(M.cath, [CX - 1.4, 0, -14], [CX, CH, 14], 3));
  cath.add(block(M.stone, [0, 0, -12.6], [CX - 1.4, 0.2, 12.6], 2));
  for (let k = -2; k <= 2; k++) cath.add(block(M.cath, [CX - 1.6, 0, k * 4.6 - 0.6], [CX - 1.4, CH, k * 4.6 + 0.6], 2));
  { const sh = new THREE.Shape(); sh.moveTo(-14.8, 0); sh.lineTo(0, CR + 1); sh.lineTo(14.8, 0); sh.lineTo(13.6, 0); sh.lineTo(0, CR - 0.3); sh.lineTo(-13.6, 0); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: CX, bevelEnabled: false }); rg.rotateY(-Math.PI / 2); const r = mesh(rg, M.slate); r.position.set(CX, CH, 0); cath.add(r); }
  cath.add(block(M.truss, [0, CH, -12.8], [CX, CH + 0.35, 12.8], 2));                                                 // attic floor
  for (let x = 1.5; x < CX; x += 3.2) { cath.add(rodTo(unitRod(0.16, M.truss), [x, CH + 0.3, -12.5], [x, CH + CR - 0.6, 0])); cath.add(rodTo(unitRod(0.16, M.truss), [x, CH + 0.3, 12.5], [x, CH + CR - 0.6, 0])); cath.add(rodTo(unitRod(0.13, M.truss), [x, CH + 0.3, 0], [x, CH + CR - 0.6, 0])); }
  const towerZ = -20; cath.add(block(M.cath, [0, 0, towerZ - 4], [8, 30, towerZ + 4], 3)); cath.add(mesh(new THREE.ConeGeometry(5.2, 12, 4).rotateY(Math.PI / 4), M.slate, [4, 36, towerZ]));
  for (let i = 0; i < 3; i++) cath.add(block(M.dark, [-0.02, 8 + i * 7, towerZ - 1], [0.02, 12 + i * 7, towerZ + 1], 1));
  const crane2 = makeCrane(M, true); crane2.g.position.set(0, 0, 29.5); root.add(crane2.g);
  const aw = makeWheel(M, 1.9, true); aw.g.position.set(1.9, CH + 2.4, -4); cath.add(aw.g); aw.coil.scale.set(0.4, RD, RD); aw.coil.position.x = DX - WX + 0.13;
  for (const x of [0.75, 3.05]) cath.add(rodTo(unitRod(0.1, M.truss), [x, CH + 0.35, -4], [x, CH + 2.5, -4]));
  cath.add(block(M.dark, [0.3, CH - 0.01, -4.1], [1.1, CH + 0.37, -3.3], 1));
  const aRope = unitRod(0.04, M.rope); cath.add(aRope);
  return { crane, crane2, fstone, fulc, ramp, city, cath, aw, aRope };
};

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: T.q, cam: side(T.q, T.ropes, { x: 1.2, z: FY - 1.6, y: 1.3, d: 7.5, h: 0.5, yaw: -24 }, { x: 1.2, z: FY - 1.6, y: 1.3, d: 6.8, h: 0.5, yaw: -16 }) },
  { at: T.ropes, cam: side(T.ropes, T.fifty, { z: FY - 6, y: 1.3, d: 13, h: 1.0, yaw: -22 }, { z: FY - 6, y: 1.3, d: 12, h: 1.0, yaw: -16 }) },
  { at: T.fifty, cam: side(T.fifty, T.ramp, { x: 1.2, z: FY - 1.4, y: 0.9, d: 6.5, h: 0.4, yaw: -26 }, { x: 1.2, z: FY - 1.4, y: 0.9, d: 5.6, h: 0.4, yaw: -20 }) },
  { at: T.ramp, cam: side(T.ramp, T.city + 6, { x: 1.7, z: -72, y: 2.4, d: 17, h: 2.4, yaw: -62 }, { x: 1.7, z: -76, y: 2.4, d: 17, h: 2.6, yaw: -58 }) },
  { at: T.city, cam: side(T.city, T.lever, { x: 20, z: -70, y: 4, d: 60, h: 30, yaw: -40 }, { x: 30, z: -110, y: 4, d: 170, h: 90, yaw: -46 }) },
  { at: T.lever, cam: side(T.lever, T.built, { x: 1.2, z: FY - 3.8, y: 1.2, d: 10.5, h: 0.6, yaw: -22 }, { x: 1.2, z: FY - 3.8, y: 1.2, d: 9.5, h: 0.6, yaw: -16 }) },
  { at: T.built, cam: side(T.built, T.rope, { z: 1.6, y: 4.8, d: 30, h: 1.5, yaw: -30 }, { z: 1.6, y: 4.9, d: 27, h: 1.2, yaw: -22 }) },
  { at: T.rope, cam: side(T.rope, T.pulley, { z: 2.4, y: 5.3, d: 23, h: 0.8, yaw: -14 }, { z: 2.6, y: 5.6, d: 22, h: 0.8, yaw: -10 }) },
  { at: T.pulley, cam: side(T.pulley, T.axle, { z: PZ - 0.6, y: PY + 0.4, d: 11, h: -0.6, yaw: -16 }, { z: PZ - 0.6, y: PY + 0.5, d: 9.5, h: -0.8, yaw: -10 }) },
  { at: T.axle, cam: side(T.axle, T.wheel, { x: 1.0, z: 0.2, y: WY + 0.4, d: 7.5, h: 0.8, yaw: -58 }, { x: 1.0, z: 0.2, y: WY + 0.4, d: 6.8, h: 0.8, yaw: -50 }) },
  { at: T.wheel, cam: side(T.wheel, T.climb, { z: 0.4, y: WY + 0.4, d: 15, h: 0.4, yaw: -14 }, { z: 0.4, y: WY + 0.4, d: 14, h: 0.4, yaw: -8 }) },
  { at: T.climb, cam: side(T.climb, T.step, { x: 2.0, z: 0.4, y: 1.5, d: 7.8, h: 0.3, yaw: -12 }, { x: 2.0, z: 0.4, y: 1.5, d: 6.8, h: 0.3, yaw: -4 }) },
  { at: T.step, cam: side(T.step, T.push, { x: 1.6, z: 0.2, y: WY - 0.4, d: 9.5, h: 0.8, yaw: -48 }, { x: 1.6, z: 0.2, y: WY - 0.4, d: 8.5, h: 0.8, yaw: -40 }) },
  { at: T.push, cam: side(T.push, T.few, { z: 2.4, y: 5.0, d: 27, h: 1.0, yaw: -22 }, { z: 2.4, y: 5.2, d: 25, h: 1.0, yaw: -16 }) },
  { at: T.few, cam: side(T.few, T.years, { x: 1.0, z: 5.6, y: LIFT + 0.4, d: 11, h: -0.6, yaw: -18 }, { x: 1.0, z: 5.6, y: LIFT + 0.6, d: 10, h: -0.6, yaw: -12 }) },
  { at: T.years, cam: side(T.years, T.cath, { z: CZ - 26, y: 12, d: 64, h: 2, yaw: -28 }, { z: CZ - 24, y: 12, d: 58, h: 2, yaw: -22 }) },
  { at: T.cath, cam: side(T.cath, T.roof, { z: CZ - 2, y: CH, d: 50, h: 1, yaw: -14 }, { z: CZ - 3, y: CH + 2, d: 34, h: 1, yaw: -10 }) },
  { at: T.roof, cam: side(T.roof, T.end, { x: 2.0, z: CZ - 3.6, y: CH + 1.7, d: 8.0, h: 1.0, yaw: 30 }, { x: 2.0, z: CZ - 3.6, y: CH + 1.7, d: 7.0, h: 1.0, yaw: 22 }) },
];
shots.sort((a, b) => a.at - b.at);
/** the open: the men in the wheel (payoff in motion), then the stone going up */
const OPEN = (f: number): Cam => f < T.open2
  ? side(0, T.open2, { x: 1.4, z: 1.7, y: 3.6, d: 23, h: 0.3, yaw: -14 }, { x: 1.4, z: 1.7, y: 3.8, d: 21.5, h: 0.3, yaw: -9 })(f)
  : side(T.open2, T.q, { x: 1.0, z: 3.4, y: 3.6, d: 15, h: -1.0, yaw: -16 }, { x: 1.0, z: 3.4, y: 4.2, d: 13.5, h: -1.0, yaw: -10 })(f);
export const CR_CUTS = () => [...new Set([0, T.open2, ...shots.map((s) => s.at)])].sort((a, b) => a - b);

// ---------------- the stage ----------------
export class CraneStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#3a86d8", skyHor: "#f2e6d0", sun: [-16, 30, -22], shadow: 50, sunI: 3.0 });
    this.H = build(this.M, this.root); this.groundPlane("#3a2c20", 80, -6);
  }
  pose(f: number): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const cam = f < T.q ? OPEN(f) : shots[shotAt(shots, f)].cam(f), c0 = f < T.q ? OPEN(f < T.open2 ? 0 : T.open2) : shots[shotAt(shots, f)].cam(shots[shotAt(shots, f)].at);
    this.sun.target.position.set(c0.look[0], 0, c0.look[2]); this.sun.position.set(c0.look[0] - 16, 30, c0.look[2] - 22);
    if (f >= T.city && f < T.lever) { this.sun.shadow.camera.left = this.sun.shadow.camera.bottom = -150; this.sun.shadow.camera.right = this.sun.shadow.camera.top = 150; }
    else { this.sun.shadow.camera.left = this.sun.shadow.camera.bottom = -25; this.sun.shadow.camera.right = this.sun.shadow.camera.top = 25; }
    this.sun.shadow.camera.updateProjectionMatrix();

    // ---- the crane: wheel angle, stone height, rope coil ----
    const th = theta(f), y = lift(f), C = H.crane, machineOn = f < T.q || f >= T.built;
    C.g.visible = machineOn;
    poseCrane(C, machineOn ? th : 0, machineOn ? y : 0, machineOn ? (f < T.built ? 0.55 + 0.01 * th : f >= T.years ? 0.5 : (y / LIFT)) : 0.05);
    C.stone.visible = C.hook.visible = true;
    // part labels (slow section): each lights up when named; the earlier ones stay lit, dimmer
    const L = [{ t: "ROPE", col: "#ffd23a", at: T.rope, m: [M.rope, M.coil], p: [DX, lerp(WY, PY, 0.55), lerp(RD, PZ - PR, 0.55)] as V3, off: [-250, -60] as [number, number] },
      { t: "PULLEY", col: "#3ad0ff", at: T.pulley, m: [M.pulley], p: [DX, PY, PZ] as V3, off: [-120, 260] as [number, number] },
      { t: "AXLE", col: "#ff8a2a", at: T.axle, m: [M.axle], p: [DX, WY, 0] as V3, off: [-200, -260] as [number, number] },
      { t: "WHEEL", col: "#6ae05a", at: T.wheel, m: [M.wheel], p: [1.4, WY + WR * 0.7, -WR * 0.7] as V3, off: [60, -260] as [number, number] }];
    L.forEach((l, i) => { const on = f >= l.at && f < T.climb, nx = L[i + 1]?.at ?? T.climb, cur = on && f < nx;
      lightUp(l.m, l.col, on ? (cur ? 0.55 + 0.25 * Math.sin((f - l.at) * 0.35) : 0.18) : 0);
      if (on) this.labels.push({ t: l.t, col: l.col, p: l.p, a: cur ? E(f, l.at, l.at + 8) : 1, off: l.off }); });
    if (f >= T.climb && f < T.hamster) lightUp(M.wheel, "#6ae05a", 0.25 * hump(f, T.climb, T.hamster));

    // ---- the walkers inside the wheel (feet on the treads at the bottom, a little up the front slope) ----
    const wph = th * 2.5 * 5.2;
    const inWheel = f < T.q || (f >= T.built && f < T.years);
    if (inWheel && (f < T.q || f >= T.built)) C.g.visible = true;
    if (inWheel) for (let i = 0; i < (f >= T.climb && f < T.step ? 2 : 3); i++) {
      const a = [0.26, 0.26, -0.02][i], x = [1.82, 2.38, 2.1][i], zz = 2.5 * Math.sin(a), yy = WY - 2.5 * Math.cos(a);
      const fast = PH.speed(f) > 0.03 && f >= T.built;
      act("w" + i, WORK(i), [x, yy, zz], 0, "walk", wph + i * 1.7, { face: f >= T.hamster && f < T.step ? "grin" : fast ? "o" : "calm", pitch: fast ? 0.12 : 0.04 });
    }
    // climbing in (sentence 10): the third man climbs over the rim into the wheel
    if (f >= T.climb && f < T.step) { const k = E(f, T.climb + 4, T.hamster - 6);
      act("w2", WORK(2), [2.1, lerp(0, WY - 2.5, k), lerp(-3.2, -0.05, k)], 0, k < 0.99 ? "climb" : "walk", k < 0.99 ? f * 0.3 : wph + 3.4, { face: "grin" }); }
    // a foreman and a rope-guide by the crane; a worker waiting on the temple top for the stone
    if (f >= T.built && f < T.years || f < T.q) {
      act("boss", BOSS, [0.9, 0, -3.6], FACE + 0.9, f >= T.few ? "cheer" : "point", f * 0.3, { face: f >= T.few ? "grin" : "calm", armR: f >= T.few ? undefined : -1.4 });
      act("guide", WORK(3), [0.7, 0, 7.0], Math.PI, "stand", f * 0.2, { face: "calm", armR: -1.0 });
      act("top", WORK(4), [1.6, LIFT + 1.1, 9.0], Math.PI, f >= T.few ? "cheer" : "point", f * 0.3, { face: "grin", armR: f >= T.few ? undefined : -1.2 });
    }
    // the fifty from the fail, watching the few lift it
    if (f >= T.few && f < T.years) for (let i = 0; i < 8; i++) act("fifty" + i, WORK(i + 5), [0.8 + (i % 4) * 0.8, 0, -4.8 - Math.floor(i / 4) * 0.9], FACE + 1.2, "shock", f * 0.3 + i, { face: "o" });

    // ---- fail 1: fifty men on ropes; the stone barely moves ----
    H.fstone.visible = f >= T.q && f < T.built; H.fulc.visible = f >= T.lever && f < T.built; H.ramp.visible = f >= T.ramp && f < T.lever;
    { const s = f < T.city ? lerp(0.25, 0.32, E(f, T.ramp, T.city)) : lerp(0.32, 1, E(f, T.city, T.city + 40)); H.ramp.scale.z = s; H.ramp.position.z = -14 * (1 - s); }
    if (f >= T.ropes && f < T.ramp) {
      const tug = Math.sin(f * 0.5), k = E(f, T.fifty + 10, T.fifty + 30) * 0.01;
      H.fstone.position.set(1.2, 0, FY - k); H.fstone.rotation.x = 0.006 * tug;
      for (let i = 0; i < 24; i++) {
        const row = i % 2, z = FY - 2.0 - Math.floor(i / 2) * 0.95 - row * 0.4, x = 0.75 + row * 0.95;
        act("p" + i, WORK(i), [x - 0.18, 0, z], Math.PI, "stand", 0.6, { face: i % 4 ? "frown" : "o", pitch: -0.3 - 0.04 * tug, armR: -1.15 - 0.1 * tug, armL: -1.15 - 0.1 * tug });
      }
      for (let r = 0; r < 2; r++) { const rp = this.prop("pr" + r, () => unitRod(0.035, M.rope)); rodTo(rp, [0.75 + r * 0.95, 0.9, FY - 0.8], [0.75 + r * 0.95, 1.0, FY - 14]); }
      if (f >= T.fifty) for (let i = 0; i < 4; i++) this.puffs.column(f, { at: [0.6 + (i % 2) * 0.95, 1.9, FY - 3 - i * 2], t0: T.fifty, k: 3, life: 12, rise: -0.5, spread: 0.3, size: [0.05, 0.04], col: "#7ac0ff", op: 0.9, seed: i });
    } else H.fstone.position.set(1.2, 0, FY);
    // ---- fail 2: the ramp, longer than the city ----
    if (f >= T.ramp && f < T.lever) {
      const s = H.ramp.scale.z, zEnd = -14 - 240 * s;                                   // the ramp's far (low) end in world z
      for (let i = 0; i < 6; i++) { const z = zEnd + 3 + i * 2.4 - 0.03 * (f - T.ramp) * (i % 2 ? 1 : -1), yy = Math.max(0, (LIFT + 1) * cl((z - zEnd) / (240 * s - 3))); act("r" + i, WORK(i), [1.2 + (i % 2) * 1.0, yy, z], 0, "carry", f * 0.35 + i, { held: "basket", face: f >= T.city ? "o" : "frown", pitch: -0.02 }); }
    }
    // ---- fail 3: the lever (a pole over a log) - and it snaps ----
    if (f >= T.lever && f < T.built) {
      const snap = f >= T.snaps, k = E(f, T.snaps, T.snaps + 10);
      const pivot: V3 = [1.2, 0.5, FY - 1.7], tip: V3 = [1.2, 0.22, FY - 0.6], end: V3 = [1.2, 1.7 - (snap ? 0 : 0.15 * hump(f, T.lever + 6, T.snaps)), FY - 6.5];
      const pa = this.prop("poleA", () => unitRod(0.08, M.frame)), pb = this.prop("poleB", () => unitRod(0.08, M.frame));
      rodTo(pa, tip, pivot); rodTo(pb, pivot, snap ? [1.2, lerp(end[1], 0.1, k), lerp(end[2], FY - 5.8, k)] : end);
      for (let i = 0; i < 4; i++) { const z = FY - 5.0 - Math.floor(i / 2) * 0.8;
        act("l" + i, WORK(i + 2), [0.75 + (i % 2) * 0.95, 0, z], 0, snap ? "sit" : "stand", snap ? 0 : f * 0.15 + i, { face: snap ? "o" : "frown", pitch: snap ? -0.4 * k : 0.25, armR: snap ? -2.4 : -1.5 + 0.1 * Math.sin(f * 0.6), armL: snap ? -2.4 : -1.5 + 0.1 * Math.sin(f * 0.6 + 1) }); }
      this.impact(f, "snap", T.snaps, pivot, "#ffd88a", 0.8);
    }
    // ---- question / city shots: the foreman thinking at the stone ----
    if (f >= T.q && f < T.ropes) { act("bossq", BOSS, [1.1, 0, FY - 1.9], FACE + 0.9, "stand", f * 0.3, { face: "frown" }); }

    // ---- twist: the medieval site and the attic wheel ----
    H.crane2.g.visible = f >= T.years;
    if (f >= T.years) {
      const th2 = 0.03 * (f - T.years); poseCrane(H.crane2, th2, Math.min(LIFT, 0.4 + RD * th2), 0.3 + 0.05 * th2);
      for (let i = 0; i < 2; i++) act("mw" + i, MONK(i + 1), [[1.82, 2.38][i], WY - 2.5 * Math.cos(0.26), 29.5 + 2.5 * Math.sin(0.26)], 0, "walk", th2 * 13 + i * 1.7, { face: "calm", pitch: 0.04 });
      const aw = H.aw; aw.g.rotation.x = 0.03 * (f - T.years);
      for (let i = 0; i < 2; i++) act("m" + i, MONK(i), [1.5 + i * 0.6, CH + 2.4 - 1.78, CZ - 4 + 0.35 - i * 0.2], 0, "walk", 0.03 * (f - T.years) * 1.8 * 5.2 + i * 1.7, { face: "calm", pitch: 0.06 });
      const by = CH - 5 + RD * aw.g.rotation.x;
      H.aRope.visible = true; rodTo(H.aRope, [0.7, CH + 2.4 - RD, CZ - 3.7], [0.7, by, CZ - 3.7]);
      const bucket = this.prop("abucket", () => block(M.stone, [-0.45, -0.8, -0.45], [0.45, 0, 0.45], 1)); bucket.position.set(0.7, by, CZ - 3.7);
      for (let i = 0; i < 3; i++) act("mm" + i, MONK(i + 1), [1.4 + i * 1.6, 0.2, CZ - 8 + i * 5], FACE + 0.3, i === 1 ? "point" : "stand", f * 0.3 + i, { face: "calm", armR: i === 1 ? -2.2 : undefined });
      for (let i = 0; i < 3; i++) act("ms" + i, MONK(i), [0.9 + i * 0.7, 0, CZ - 22 + i * 1.6 + 1.2], FACE + 0.6, i % 2 ? "carry" : "stand", f * 0.3 + i, { held: i % 2 ? "basket" : "none", face: "calm" });
    }
    H.aRope.visible = f >= T.years;
    this.finish();
    return cam;
  }
}
