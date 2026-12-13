// History Reloaded MACHINE #2, "The trebuchet" (Europe, 13th century). Format: strange-fact open (the payoff in motion in frame 1:
// a dead cow flying over a castle wall) -> question -> 3 absurd fails -> THE MACHINE (full speed, then slow with coloured part labels
// that follow the moving parts, then fast again) -> twist (fire and rotting animals, on purpose) -> hard end.
// One field along z (cut plane x = 0, camera on -x, +z = screen right): the trebuchet (pivot z 0), the fail stations (traction lever
// z 24, giant slingshot z 41, the hand thrower z 52) and the castle (curtain wall z 60..63, courtyard behind it, cut at x = 0).
// Mechanics (hinged counterweight trebuchet): arm 12 m on a pivot 6 m up (long end 9 m, short end 3 m); the counterweight box hangs
// from the short end and stays vertical; the sling (5 m) lies along the trough, is dragged back as the arm rises, swings under and
// behind the arm, and whips over the top; the stone leaves the open sling at u = 0.82 and flies a parabola to the wall.
import * as THREE from "three";
import words from "../../../data/hr_trebuchet_words.json";
import { masonry, noiseTex, soilTex, woodTex, ropeTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, glow, side, shotAt, clock, lightUp, rodTo, flick, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const TBW = words.words as Word[];
export const TB_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(TBW);
// 0 open, 1 question, 2-7 fails (hand / slingshot / forty men), 8 "So you build this.", 9-11 labels (arm+pivot, counterweight,
// sling), 12-14 the slow throw, 15 again and again, 16-18 the twist.
export const T = {
  open2: SW(0, "over") - 3, q: S(1) - 3, hand: S(2) - 3, bounce: S(3) - 3, sling: S(4) - 3, snap: SW(5, "snaps") - 2, lever: S(6) - 3, tired: S(7) - 3,
  built: S(8) - 3, arm: SW(9, "arm") - 2, pivot: SW(9, "pivot") - 2, cw: SW(10, "box") - 2, slingL: SW(11, "sling") - 2,
  letgo: S(12) - 3, drops: S(13) - 3, whips: SW(14, "whips") - 2, swings: SW(14, "sling") - 2, stone: SW(14, "stone") - 2, flies: SW(14, "flies") - 2,
  again: S(15) - 3, armies: S(16) - 3, fire: SW(17, "fire") - 2, animals: SW(17, "rotting") - 2, purpose: S(18) - 3, end: TB_FRAMES,
};
export const tbStamps = () => [
  { a: T.open2 + 8, b: T.q - 2, text: "MOO?!", col: "#ffffff" },
  { a: T.bounce + 10, b: T.sling - 2, text: "BONK!", col: "#ffd84a" },
  { a: T.snap + 2, b: T.lever - 2, text: "SNAP!", col: "#ff5a2a" },
  { a: T.tired + 4, b: T.built - 2, text: "3 SHOTS... DONE", col: "#9ad8ff" },
  { a: T.animals + 22, b: T.purpose - 2, text: "EWWW!", col: "#8ad84a" },
  { a: T.purpose + 2, b: T.end, text: "ON PURPOSE", col: "#ff5a2a" },
].filter((s) => s.b > s.a);

// ---------------- cast ----------------
const CREW = (i: number): PersonOpts => ({ tunic: ["#a83224", "#c8a040", "#8a2a20", "#b8862a"][i % 4], legs: "#4a3a2a", skin: skinTone(i % 4), hair: ["#2a1e16", "#5a3a20", "#1a1410"][i % 3], beard: i % 3 === 0 ? "#3a2a1a" : undefined, hat: i % 3 === 1 ? "hood" : i % 3 === 2 ? "headband" : "none", hatCol: ["#6a4a2a", "#a83224"][i % 2], belt: "#3a2a1a" });
const BOSS: PersonOpts = { tunic: "#c8a040", legs: "#3a2a1a", cape: "#a82418", beard: "#3a2412", hair: "#3a2412", skin: skinTone(1), belt: "#3a2a1a", hat: "none" };
const DEF = (i: number): PersonOpts => ({ tunic: "#2a4a9a", legs: "#2a2a3a", skin: skinTone(i % 3), hat: "roman", hatCol: "#2a4a9a", shield: i % 2 ? "#d8c040" : undefined, beard: i % 2 ? undefined : "#2a1e16", belt: "#1a1a2a" });
const FACE = -Math.PI / 2, D2R = Math.PI / 180;

// ---------------- layout ----------------
const PX = 1.6, PY = 6, LL = 9, LS = 3, SL = 5, SR = 0.3;   // pivot, long arm, short arm, sling length, stone radius
const TH0 = 215 * D2R, TH1 = 62 * D2R, UR = 0.82, TROUGH = 0.25 + SR;
const W0 = 60, W1 = 63, WH = 10;                            // castle curtain wall z range + height
const LZ = 24, GZ = 41, HZ = 56;                            // fail stations: traction lever, giant slingshot, hand thrower

/** the throw at progress u (0 cocked .. 1 arm at rest after the shot): arm angle, tip, sling angle, stone, release */
const throwAt = (u: number) => {
  const k = E(u, 0, 1) * 0.6 + 0.4 * cl(u) ** 1.6, th = lerp(TH0, TH1, cl(k * 1.02));
  const tip: V3 = [PX, PY + LL * Math.sin(th), LL * Math.cos(th)];
  const s = (TROUGH - tip[1]) / SL; let psi: number;
  const uL = 0.3;                                                                     // where the stone leaves the trough (approx.)
  if (u <= uL && s >= -1) psi = Math.asin(cl(s, -1, 1));
  else { const p0 = Math.asin(cl((TROUGH - (PY + LL * Math.sin(lerp(TH0, TH1, cl((E(uL, 0, 1) * 0.6 + 0.4 * uL ** 1.6) * 1.02))))) / SL, -1, 1));
    psi = u < UR ? lerp(p0, -300 * D2R, E(u, uL, UR) * 0.5 + 0.5 * cl((u - uL) / (UR - uL)) ** 2) : lerp(-300 * D2R, -340 * D2R, cl((u - UR) / (1 - UR))); }
  const stone: V3 = [PX, tip[1] + SL * Math.sin(psi), tip[2] + SL * Math.cos(psi)];
  return { th, tip, psi, stone, released: u >= UR };
};
const REL = throwAt(UR).stone;
/** a projectile from a to b over t 0..1 with an arc of height h above the straight line */
const arc = (a: V3, b: V3, t: number, h: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 4 * h * t * (1 - t), lerp(a[2], b[2], t)];

const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const wt = woodTex(), rt = ropeTex().clone(); rt.repeat.set(1, 6); rt.needsUpdate = true; const cs = masonry(61, [168, 164, 156], 40);
  return {
    arm: S2({ map: wt, color: "#b07a44" }), frame: S2({ map: wt, color: "#7a4e2a" }), pivot: std("#5a5a62", 0.35, 0.7), cw: S2({ map: wt, color: "#8a5a30" }),
    rope: S2({ map: rt, color: "#e0c890", roughness: 0.95 }), sling: S2({ map: rt, color: "#d8b070", roughness: 0.95 }), leather: S2({ color: "#7a4a24" }),
    rock: S2({ map: noiseTex(63, [150, 146, 140], 0.45) }), dirt: S2({ map: noiseTex(65, [110, 80, 52], 0.35) }), iron: std("#4a4a52", 0.4, 0.6),
    castle: S2({ map: cs.map, bumpMap: cs.bump, bumpScale: 1.5 }), cut: S2({ map: noiseTex(67, [130, 124, 116], 0.4) }),
    grass: S2({ map: noiseTex(69, [104, 150, 64], 0.3) }), soil: S2({ map: soilTex() }), straw: S2({ color: "#d8b860" }),
    cow: S2({ color: "#f4f0e8" }), spot: S2({ color: "#2a2420" }), pink: S2({ color: "#e8a0a0" }), horn: S2({ color: "#e8dcc0" }), clay: S2({ color: "#b05a30" }),
    tent: S2({ color: "#e8dcc0", side: THREE.DoubleSide }), flag: S2({ color: "#a82418", side: THREE.DoubleSide }), flagB: S2({ color: "#2a4a9a", side: THREE.DoubleSide }),
  };
};
type Mats = ReturnType<typeof makeMats>;
const cyl = (r0: number, r1: number, h: number, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const unitRod = (r: number, m: THREE.Material, n = 8) => mesh(cyl(r, r, 1, n), m);

/** a dead cow (faces +z): white body with black spots, pink udder and nose, horns, stiff legs, X eyes */
const makeCow = (M: Mats) => {
  const g = new THREE.Group(), b = mesh(new THREE.CapsuleGeometry(0.55, 1.1, 6, 14), M.cow, [0, 1.1, 0]); b.rotation.x = Math.PI / 2; g.add(b);
  [[0.4, 1.4, 0.3], [-0.45, 1.2, -0.3], [0.2, 1.6, -0.5], [-0.3, 1.5, 0.5], [0.52, 1.0, -0.2], [-0.5, 0.95, 0.2]].forEach(([x, y, z], i) => { const s = mesh(new THREE.SphereGeometry(0.22 + 0.05 * (i % 2), 10, 8), M.spot, [x, y, z]); s.scale.set(0.5, 1, 1.2); g.add(s); });
  const head = new THREE.Group(); head.position.set(0, 1.35, 1.25); g.add(head);
  head.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.6), M.cow)); head.add(mesh(new THREE.BoxGeometry(0.46, 0.3, 0.2), M.pink, [0, -0.12, 0.36]));
  for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.06, 0.3, 6), M.horn, [s * 0.22, 0.32, -0.1]); h.rotation.z = -s * 0.6; head.add(h); const e = mesh(new THREE.BoxGeometry(0.22, 0.08, 0.12), M.cow, [s * 0.34, 0.15, -0.1]); e.rotation.z = s * 0.4; head.add(e);
    for (const r of [-1, 1]) { const x = mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), M.spot, [s * 0.13, 0.08, 0.305]); x.rotation.z = r * 0.785; head.add(x); }
    head.add(mesh(new THREE.SphereGeometry(0.03, 6, 5), M.spot, [s * 0.1, -0.12, 0.47])); }
  for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) { g.add(mesh(cyl(0.1, 0.09, 0.8, 8), M.cow, [x, 0.4, z])); g.add(mesh(cyl(0.1, 0.11, 0.12, 8), M.spot, [x, 0.06, z])); }
  g.add(mesh(new THREE.SphereGeometry(0.18, 10, 8), M.pink, [0, 0.6, -0.4])); const t = mesh(cyl(0.03, 0.03, 0.8, 6), M.cow, [0, 1.1, -1.25]); t.rotation.x = 0.5; g.add(t); g.add(mesh(new THREE.SphereGeometry(0.08, 6, 5), M.spot, [0, 0.75, -1.45]));
  return g;
};
/** the trebuchet: base, two A-frame towers, the arm group (rotates about x at the pivot), the hinged counterweight box (cut open
 *  on the camera side: rocks and dirt inside), sling ropes + pouch, the stone, the trigger, the winch with two hand wheels */
const makeTreb = (M: Mats) => {
  const g = new THREE.Group();
  for (const x of [0.55, 2.65]) { g.add(block(M.frame, [x - 0.18, 0, -9.5], [x + 0.18, 0.36, 5.5], 1.5)); for (const s of [-1, 1]) g.add(rodTo(unitRod(0.17, M.frame), [x, 0.3, s * 3.6], [x, PY - 0.1, 0])); g.add(rodTo(unitRod(0.16, M.frame), [x, 0.3, 0], [x, PY - 0.1, 0]));
    g.add(rodTo(unitRod(0.1, M.frame), [x, 2.2, -2.3], [x, 2.2, 2.3])); g.add(mesh(new THREE.BoxGeometry(0.4, 0.5, 0.6), M.frame, [x, PY, 0])); }
  for (const z of [-9.2, -4.5, 3.6, 5.2]) g.add(block(M.frame, [0.4, 0.36, z - 0.16], [2.8, 0.6, z + 0.16], 1.5));
  g.add(block(M.frame, [1.25, 0.05, -9], [1.95, 0.25, -0.5], 1.5)); for (const s of [-1, 1]) g.add(block(M.frame, [PX + s * 0.38 - 0.05, 0.05, -9], [PX + s * 0.38 + 0.05, 0.42, -0.5], 1.5));   // trough
  const pin = mesh(cyl(0.16, 0.16, 2.6, 16).rotateZ(Math.PI / 2), M.pivot, [PX, PY, 0]); g.add(pin);
  for (const s of [-1, 1]) g.add(mesh(cyl(0.26, 0.26, 0.1, 16).rotateZ(Math.PI / 2), M.pivot, [PX + s * 1.28, PY, 0]));
  // arm: local +z = long end
  const arm = new THREE.Group(); arm.position.set(PX, PY, 0); g.add(arm);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, LL + LS), M.arm); beam.position.z = (LL - LS) / 2; beam.castShadow = true; arm.add(beam);
  { const p = beam.geometry.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z > 0 ? 1 - 0.45 * (z / ((LL + LS) / 2)) : 1; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } beam.geometry.computeVertexNormals(); }
  for (const z of [-2.4, -0.6, 1.5, 4, 6.5]) arm.add(mesh(new THREE.BoxGeometry(0.5, 0.56 - 0.02 * z, 0.12), M.iron, [0, 0, z]));
  arm.add(mesh(cyl(0.05, 0.02, 0.5, 6), M.iron, [0, 0.2, LL + 0.1]));                                      // release prong
  arm.add(mesh(cyl(0.14, 0.14, 0.7, 10).rotateZ(Math.PI / 2), M.iron, [0, 0, -LS]));                       // counterweight hinge
  // counterweight: hangs from the hinge (positioned in world each frame)
  const cw = new THREE.Group(); g.add(cw);
  for (const s of [-1, 1]) cw.add(rodTo(unitRod(0.06, M.iron), [s * 0.5, 0, 0], [s * 0.85, -0.7, 0]));
  cw.add(block(M.cw, [-1.0, -3.0, -1.0], [1.0, -2.85, 1.0], 1)); cw.add(block(M.cw, [0.85, -3.0, -1.0], [1.0, -0.7, 1.0], 1));
  for (const s of [-1, 1]) cw.add(block(M.cw, [-1.0, -3.0, s > 0 ? 0.85 : -1.0], [1.0, -0.7, s > 0 ? 1.0 : -0.85], 1));
  for (let i = 0; i < 3; i++) cw.add(block(M.iron, [-1.02, -2.9 + i * 0.85, -1.02], [-0.95, -2.8 + i * 0.85, 1.02], 1));   // straps (the near side is cut away)
  cw.add(block(M.dirt, [-0.95, -2.85, -0.85], [0.85, -1.2, 0.85], 1));
  for (let i = 0; i < 16; i++) cw.add(mesh(new THREE.DodecahedronGeometry(0.22 + 0.1 * Math.abs(Math.sin(i * 3.1))), M.rock, [-0.6 + (i % 4) * 0.4, -1.2 + 0.08 * (i % 3), -0.6 + Math.floor(i / 4) * 0.4]));
  cw.add(mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), M.iron, [0, 0, 0]));
  const cwMats = [M.cw];
  // sling + stone
  const sA = unitRod(0.035, M.sling), sB = unitRod(0.035, M.sling); g.add(sA, sB);
  const pouch = mesh(new THREE.SphereGeometry(SR + 0.06, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), M.leather); (pouch.material as THREE.Material).side = THREE.DoubleSide; g.add(pouch);
  const stone = mesh(new THREE.DodecahedronGeometry(SR, 1), M.rock); g.add(stone);
  // trigger post + winch (two hand wheels on a windlass at the back)
  g.add(rodTo(unitRod(0.1, M.frame), [PX, 0.3, -9.1], [PX, 1.5, -9.1]));
  const winch = new THREE.Group(); winch.position.set(PX, 1.2, -7.6); g.add(winch); winch.add(mesh(cyl(0.18, 0.18, 2.6, 12).rotateZ(Math.PI / 2), M.frame));
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.x = s * 1.2; winch.add(w); w.add(mesh(new THREE.TorusGeometry(0.9, 0.06, 6, 24).rotateY(Math.PI / 2), M.frame)); for (let i = 0; i < 6; i++) { const sp = mesh(new THREE.BoxGeometry(0.06, 1.9, 0.08), M.frame); sp.rotation.x = (i * Math.PI) / 6; w.add(sp); } }
  for (const s of [-1, 1]) g.add(rodTo(unitRod(0.08, M.frame), [PX + s * 1.05, 0.4, -7.6], [PX + s * 1.05, 1.3, -7.6]));
  const pull = unitRod(0.03, M.rope); g.add(pull);
  return { g, arm, cw, sA, sB, pouch, stone, winch, pull, cwMats };
};
type Treb = ReturnType<typeof makeTreb>;
/** pose the trebuchet at throw progress u; the stone is hidden after release (the flight draws its own) */
const poseTreb = (B: Treb, u: number, showStone: boolean) => {
  const t = throwAt(u); B.arm.rotation.x = -t.th;
  const sh: V3 = [PX, PY - LS * Math.sin(t.th), -LS * Math.cos(t.th)]; B.cw.position.set(...sh); B.cw.rotation.x = 0.22 * Math.sin(Math.PI * cl(u * 1.15)) * (u < 1 ? 1 : 0);
  const pp: V3 = t.stone, side = 0.2;
  rodTo(B.sA, [t.tip[0] - 0.08, t.tip[1], t.tip[2]], [pp[0] - side, pp[1], pp[2]]); rodTo(B.sB, [t.tip[0] + 0.08, t.tip[1], t.tip[2]], [pp[0] + side, pp[1], pp[2]]);
  B.pouch.position.set(...pp); B.pouch.rotation.set(-(t.psi + Math.PI / 2), 0, 0);
  B.stone.visible = showStone && !t.released; B.stone.position.set(...pp);
  B.winch.rotation.x = 0; return t;
};

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  B(M.soil, [0, -6, -120], [140, -0.3, 160], 3); B(M.grass, [0, -0.3, -120], [140, 0, 160], 3);
  const treb = makeTreb(M); add(treb.g);
  // the castle: curtain wall with crenellations and a wall-walk, two towers, a gate, the courtyard (straw, huts, a well)
  B(M.castle, [0, 0, W0], [40, WH, W1], 3); B(M.cut, [-0.01, 0, W0], [0.01, WH, W1], 3);
  for (let x = 0.2; x < 40; x += 1.6) { B(M.castle, [x, WH, W0], [x + 0.9, WH + 1.0, W0 + 0.5], 1); }
  for (const tz of [W0 - 2, W1 + 20]) { B(M.castle, [6, 0, tz - 3], [12, WH + 6, tz + 3], 3); add(mesh(new THREE.ConeGeometry(4.4, 5, 4).rotateY(Math.PI / 4), M.flagB, [9, WH + 8.5, tz])); }
  B(M.castle, [0, 0, W1 + 22], [40, WH, W1 + 25], 3); B(M.castle, [14, 0, W1], [17, WH, W1 + 22], 3);
  B(M.straw, [0, 0, W1], [14, 0.08, W1 + 22], 2);
  for (let i = 0; i < 3; i++) { const z = W1 + 4 + i * 6; B(M.castle, [6, 0, z], [11, 3, z + 4], 2); const r = mesh(new THREE.ConeGeometry(3.6, 2, 4).rotateY(Math.PI / 4), M.straw, [8.5, 4, z + 2]); r.scale.set(0.75, 1, 0.6); add(r); }
  const flag = add(mesh(new THREE.PlaneGeometry(2.4, 1.4), M.flagB, [1.5, WH + 3.5, W0 + 1.5])); flag.rotation.y = Math.PI / 2; add(mesh(cyl(0.06, 0.06, 4, 6), M.frame, [1.5, WH + 2, W0 + 0.3]));
  // the attackers' camp behind the trebuchet: tents with flags
  for (let i = 0; i < 4; i++) { const z = -22 - i * 7, x = 4 + (i % 2) * 5; add(mesh(new THREE.ConeGeometry(2.6, 3.2, 8, 1, true), M.tent, [x, 1.6, z])); add(mesh(cyl(0.05, 0.05, 4.6, 6), M.frame, [x, 2.3, z])); const fl = add(mesh(new THREE.PlaneGeometry(1, 0.6), M.flag, [x, 4.3, z + 0.5])); fl.rotation.y = Math.PI / 2; }
  for (let i = 0; i < 8; i++) { const z = -60 + i * 28; add(mesh(new THREE.SphereGeometry(10 + 4 * Math.sin(i), 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.grass, [80 + 10 * Math.sin(i * 2), -2, z])); }
  // fail props: the giant slingshot (two leaning posts), the traction lever (tower + arm)
  const ss = add(new THREE.Group()); ss.position.z = GZ; for (const x of [0.4, 2.8]) { ss.add(rodTo(unitRod(0.18, M.frame), [x, 0, 1.0], [x, 4.4, 0.6])); ss.add(rodTo(unitRod(0.12, M.frame), [x, 0, 2.6], [x, 3.0, 0.8])); }
  const tl = add(new THREE.Group()); tl.position.z = LZ; for (const s of [-1, 1]) tl.add(rodTo(unitRod(0.15, M.frame), [PX, 0, s * 2.2], [PX, 5, 0])); tl.add(mesh(cyl(0.1, 0.1, 1, 8).rotateZ(Math.PI / 2), M.pivot, [PX, 5, 0]));
  const tArm = new THREE.Group(); tArm.position.set(PX, 5, LZ); add(tArm); { const b = mesh(new THREE.BoxGeometry(0.3, 0.32, 8), M.arm, [0, 0, -2]); tArm.add(b); }
  const cow = makeCow(M); add(cow); const pot = add(new THREE.Group()); pot.add(mesh(new THREE.SphereGeometry(0.4, 12, 10), M.clay)); pot.add(mesh(new THREE.ConeGeometry(0.4, 0.9, 10), glow("#ff8a20", 0.95), [0, 0.5, 0], false));
  return { treb, ss, tl, tArm, cow, pot };
};

// ---------------- the motion of the machine ----------------
/** throw progress for the trebuchet at frame f (-1 = not shown); open + built: full speed; drops..stone: slow; again: fast cycles */
const uAt = (f: number) => {
  if (f < T.q) return cl(0.74 + f / 40, 0, 1);
  if (f < T.built) return 0;
  if (f < T.arm) return cl((f - T.built - 8) / 26, 0, 1);
  if (f < T.drops) return 0;
  if (f < T.again) { const K: [number, number][] = [[T.drops, 0], [T.whips, 0.33], [T.swings, 0.62], [T.stone, UR], [T.again, 1]];
    for (let i = 1; i < K.length; i++) if (f < K[i][0]) return lerp(K[i - 1][1], K[i][1], (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 1; }
  if (f < T.armies) { const c = (f - T.again) % 22; return c < 14 ? c / 14 : 1 - (c - 14) / 8; }
  return 1;
};
/** the stone in flight after a release at frame fr, landing on target at frame fr + n */
const flight = (f: number, fr: number, n: number, to: V3, h: number) => (f >= fr && f <= fr + n ? arc(REL, to, (f - fr) / n, h) : null);
const fRel = (a: number, b: number) => a + (b - a) * 0.82;            // frame of release in a linear u ramp a..b
const SLOW_REL = T.stone, SLOW_HIT = T.again - 8;
const stoneCam = (f: number): Cam => { const p = flight(f, SLOW_REL, SLOW_HIT - SLOW_REL, [PX, 7.5, W0 - 0.2], 10) ?? [PX, 7.5, W0 - 0.2];
  const k = cl((f - SLOW_REL) / (SLOW_HIT - SLOW_REL)), y = p[1] - 1.2;
  return side(0, 1, { x: PX + 1, z: p[2] + 1.5, y, d: 15, h: 6.5, yaw: -50 + 10 * k }, { x: PX + 1, z: p[2] + 1.5, y, d: 15, h: 6.5, yaw: -50 + 10 * k })(f); };

// ---------------- shots ----------------
const shots: Shot[] = [
  { at: T.q, cam: side(T.q, T.hand, { x: 1.4, z: W0 - 10, y: 5, d: 26, h: 1, yaw: -24 }, { x: 1.4, z: W0 - 10, y: 5.5, d: 23, h: 1, yaw: -18 }) },
  { at: T.hand, cam: side(T.hand, T.sling, { x: 1.2, z: HZ + 1.4, y: 2.4, d: 13, h: 0.4, yaw: -24 }, { x: 1.2, z: HZ + 1.4, y: 2.4, d: 12, h: 0.4, yaw: -18 }) },
  { at: T.sling, cam: side(T.sling, T.lever, { x: 1.6, z: GZ - 3.6, y: 2.2, d: 14, h: 0.5, yaw: -22 }, { x: 1.6, z: GZ - 3.6, y: 2.2, d: 13, h: 0.5, yaw: -16 }) },
  { at: T.lever, cam: side(T.lever, T.tired, { x: 1.6, z: LZ + 1.2, y: 3.6, d: 19, h: 0.6, yaw: -20 }, { x: 1.6, z: LZ + 1.2, y: 3.6, d: 18, h: 0.6, yaw: -14 }) },
  { at: T.tired, cam: side(T.tired, T.built, { x: 1.4, z: LZ + 2.6, y: 0.9, d: 8.5, h: 0.8, yaw: -16 }, { x: 1.4, z: LZ + 2.6, y: 0.9, d: 7.5, h: 0.8, yaw: -10 }) },
  { at: T.built, cam: side(T.built, T.arm, { x: PX, z: -1.2, y: 6.6, d: 36, h: 1.2, yaw: -22 }, { x: PX, z: -1.2, y: 6.8, d: 33, h: 1.2, yaw: -16 }) },
  { at: T.arm, cam: side(T.arm, T.cw, { x: PX, z: -1.4, y: 4.6, d: 22, h: 0.8, yaw: -26 }, { x: PX, z: -0.6, y: 5.6, d: 15, h: 0.6, yaw: -18 }) },
  { at: T.cw, cam: side(T.cw, T.slingL, { x: PX, z: 2.4, y: 5.8, d: 12, h: 0.6, yaw: -26 }, { x: PX, z: 2.4, y: 5.8, d: 10.5, h: 0.6, yaw: -18 }) },
  { at: T.slingL, cam: side(T.slingL, T.letgo, { x: PX, z: -3.9, y: 1.6, d: 12, h: 1.4, yaw: -26 }, { x: PX, z: -3.9, y: 1.6, d: 11, h: 1.4, yaw: -20 }) },
  { at: T.letgo, cam: side(T.letgo, T.drops, { x: 1.2, z: -8.4, y: 1.2, d: 7, h: 0.6, yaw: -24 }, { x: 1.2, z: -8.4, y: 1.2, d: 6.2, h: 0.6, yaw: -18 }) },
  { at: T.drops, cam: side(T.drops, T.stone, { x: PX, z: -1.5, y: 9.0, d: 44, h: 1.0, yaw: -18 }, { x: PX, z: -1.5, y: 9.4, d: 42, h: 1.0, yaw: -12 }) },
  { at: T.stone, cam: stoneCam },
  { at: T.again, cam: side(T.again, T.armies, { x: PX, z: 2, y: 7.2, d: 40, h: 1.4, yaw: -24 }, { x: PX, z: 2, y: 7.2, d: 37, h: 1.4, yaw: -16 }) },
  { at: T.armies, cam: side(T.armies, T.fire, { x: 1.6, z: W0 + 1.5, y: WH + 0.8, d: 13, h: 0.4, yaw: -22 }, { x: 1.6, z: W0 + 1.5, y: WH + 0.8, d: 12, h: 0.4, yaw: -14 }) },
  { at: T.fire, cam: side(T.fire, T.animals, { x: 2.0, z: W1 + 4, y: 6.5, d: 24, h: 1.2, yaw: -20 }, { x: 2.0, z: W1 + 5, y: 5.0, d: 20, h: 1.2, yaw: -16 }) },
  { at: T.animals, cam: side(T.animals, T.purpose, { x: 2.6, z: W1 + 7.2, y: 2.2, d: 12.5, h: 1.0, yaw: -20 }, { x: 2.6, z: W1 + 7.2, y: 2.0, d: 11, h: 1.0, yaw: -14 }) },
  { at: T.purpose, cam: side(T.purpose, T.end, { x: 1.2, z: -11.2, y: 1.5, d: 5.4, h: 0.7, yaw: -14 }, { x: 1.2, z: -11.2, y: 1.5, d: 4.8, h: 0.7, yaw: -8 }) },
];
shots.sort((a, b) => a.at - b.at);
const COW_LAND = 34;                                                     // the cow clears the wall inside the first second
const cowAt = (f: number): V3 => f < OPEN_REL ? throwAt(uAt(f)).stone : arc(REL, COW_TO, cl((f - OPEN_REL) / (COW_LAND - OPEN_REL)), 8);
const OPEN = (f: number): Cam => f < T.open2
  ? { pos: [-9 + 0.8 * E(f, 0, T.open2), 17, -30 + 2 * E(f, 0, T.open2)], look: [2.5, 7.5, 24], fov: 36 }
  : side(T.open2, T.q, { x: 2.6, z: W1 + 6.6, y: 1.9, d: 11, h: 0.8, yaw: -20 }, { x: 2.6, z: W1 + 6.6, y: 1.9, d: 10, h: 0.8, yaw: -14 })(f);
export const TB_CUTS = () => [...new Set([0, T.open2, ...shots.map((s) => s.at)])].sort((a, b) => a - b);
const OPEN_REL = fRel(-0.74 * 40, 0.26 * 40), COW_TO: V3 = [3.2, 1.65, W1 + 8];

// ---------------- the stage ----------------
export class TrebuchetStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#4a8ad8", skyHor: "#e8ecf0", sun: [-16, 30, -22], shadow: 60, sunI: 3.0 });
    this.H = build(this.M, this.root); this.groundPlane("#3a2c20", 80, -6);
  }
  pose(f: number): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const si = shotAt(shots, f), cam = f < T.q ? OPEN(f) : shots[si].cam(f), c0 = f < T.q ? OPEN(f < T.open2 ? 0 : T.open2) : shots[si].cam(shots[si].at);
    this.sun.target.position.set(c0.look[0], 0, c0.look[2]); this.sun.position.set(c0.look[0] - 16, 30, c0.look[2] - 22);
    // "all day long": the sun crosses, the sky goes gold
    if (f >= T.again && f < T.armies) { const k = (f - T.again) / (T.armies - T.again); this.sun.position.set(c0.look[0] - 30 + 60 * k, 30 * Math.sin(Math.PI * (0.15 + 0.7 * k)) + 4, c0.look[2] - 22);
      this.skyMat.uniforms.hor.value.set("#e8ecf0").lerp(new THREE.Color("#ffb070"), k); this.skyMat.uniforms.top.value.set("#4a8ad8").lerp(new THREE.Color("#3a4a8a"), k); }

    // ---- the trebuchet ----
    const u = uAt(f), Tr = H.treb;
    const showStone = !(f >= T.again && f < T.armies && u > UR) && !(f < T.q);
    const t = poseTreb(Tr, u, showStone);
    // the open throws a cow: it rides in the sling, then flies over the wall into the courtyard
    H.cow.visible = f < T.q || (f >= T.animals && f < T.end);
    if (f < T.q) {
      if (f < OPEN_REL) { H.cow.position.set(t.stone[0], t.stone[1] - 0.9, t.stone[2]); H.cow.rotation.set(Math.PI + t.psi, 0, 0); }
      else { const k = cl((f - OPEN_REL) / (COW_LAND - OPEN_REL)), p = arc(REL, COW_TO, k, 8); H.cow.position.set(...p); H.cow.rotation.set(-k * 7, 0, Math.PI * (k < 1 ? 1 : 1)); if (k >= 1) H.cow.rotation.set(0, 0.6, Math.PI); }
      H.cow.scale.setScalar(f < T.open2 ? 1.7 : 1);
      this.impact(f, "cowland", COW_LAND, COW_TO, "#ffd88a", 1.4);
    }
    // labels: they follow the parts (pivot fixed, counterweight and sling move in the slow throw)
    const cwP = new THREE.Vector3(); Tr.cw.getWorldPosition(cwP);
    const L = [{ t: "PIVOT", col: "#ff8a2a", at: T.pivot, m: [M.pivot], p: [PX - 1.3, PY, 0] as V3, off: [-280, -170] as [number, number] },
      { t: "COUNTERWEIGHT", col: "#3ad0ff", at: T.cw, m: Tr.cwMats, p: [cwP.x - 1, cwP.y - 1.6, cwP.z] as V3, off: [230, -260] as [number, number] },
      { t: "SLING", col: "#ffd23a", at: T.slingL, m: [M.sling, M.leather], p: [t.stone[0] - 0.4, t.stone[1], t.stone[2]] as V3, off: [-40, -430] as [number, number] }];
    L.forEach((l, i) => { const on = f >= l.at && f < T.again, nx = L[i + 1]?.at ?? T.letgo, cur = on && f < nx;
      // in the slow throw each part flares when it acts: the weight drops, the arm whips round its pivot, the sling opens
      const act2 = f >= T.drops && ((i === 1 && f < T.whips + 10) || (i === 0 && f >= T.whips && f < T.swings + 6) || (i === 2 && f >= T.swings));
      lightUp(l.m, l.col, on ? (cur || act2 ? 0.6 + 0.25 * Math.sin((f - l.at) * 0.35) : 0.2) : 0);
      if (on) this.labels.push({ t: l.t, col: l.col, p: l.p, a: cur ? E(f, l.at, l.at + 8) : 1, off: l.off }); });
    if (f >= T.arm && f < T.pivot) lightUp(M.arm, "#ff8a2a", 0.35 * E(f, T.arm, T.arm + 6)); else lightUp(M.arm, "#ff8a2a", 0);
    // flights: the full-speed shot, the slow shot (hits the wall top), the fast cycles; dust on impact
    const fly = (p: V3 | null, key: string) => { if (!p) return; const s = this.prop(key, () => mesh(new THREE.DodecahedronGeometry(SR, 1), M.rock)); s.position.set(...p); s.rotation.set(f * 0.3, f * 0.2, 0); };
    fly(flight(f, fRel(T.built + 8, T.built + 34), 40, [PX, 6, W0 - 0.2], 20), "fs0");
    fly(flight(f, SLOW_REL, SLOW_HIT - SLOW_REL, [PX, 7.5, W0 - 0.2], 10), "fs1");
    this.impact(f, "hit1", SLOW_HIT, [PX, 7.5, W0 - 0.4], "#ffd88a", 2.0);
    const dl = this.prop("distLine", () => { const g = new THREE.Group(); g.add(block(new THREE.MeshBasicMaterial({ color: "#ffffff" }), [PX - 0.1, 0.02, 6], [PX + 0.1, 0.06, W0 - 0.5], 1));
      for (let z = 6; z < W0; z += 6) g.add(block(new THREE.MeshBasicMaterial({ color: "#ffd84a" }), [PX - 0.3, 0.02, z], [PX + 0.3, 0.08, z + 0.3], 1)); return g; });
    dl.visible = f >= T.stone && f < T.again;
    if (f >= T.stone + 4 && f < T.again) { const p = flight(f, SLOW_REL, SLOW_HIT - SLOW_REL, [PX, 7.5, W0 - 0.2], 10) ?? [PX, 7.5, W0 - 0.2];
      this.labels.push({ t: `${Math.round(300 * cl((p[2] - REL[2]) / (W0 - REL[2])))} M`, col: "#ffd84a", p: [PX, p[1], p[2]], a: E(f, T.stone + 4, T.stone + 10), off: [-200, 170] });
      const k = cl((f - SLOW_REL) / (SLOW_HIT - SLOW_REL));                                     // dotted trail = the distance flown
      for (let i = 0; i < 40; i++) { const t = (i / 40) * k; if (t > k - 0.01) break; this.puffs.put(arc(REL, [PX, 7.5, W0 - 0.2], t, 10), 0.16, i % 2 ? "#ffffff" : "#ffd84a", 0.95); } }
    if (f >= T.again && f < T.armies) for (let c = 0; c < 4; c++) { const fr = T.again + c * 22 + 14 * UR; fly(flight(f, fr, 26, [PX + c * 0.5, 4 + 2 * c, W0 - 0.2], 20), "fa" + c); }
    // crew: winch men turning the hand wheels (resetting), the trigger man, the boss; in the open they cheer
    const crewOn = f < T.q || f >= T.built;
    if (crewOn) {
      const pulling = f >= T.letgo && f < T.drops + 4;
      act("trig", CREW(0), [1.0, 0, -9.9], 0, pulling ? "stand" : "stand", f * 0.3, { face: f >= T.drops ? "grin" : "calm", armR: pulling ? -1.0 + 0.6 * E(f, T.letgo + 10, T.drops) : -0.3, pitch: pulling ? -0.2 * E(f, T.letgo + 10, T.drops) : 0 });
      rodTo(Tr.pull, [1.15, 1.05, -9.6], [PX, 0.9, -9.1]); Tr.pull.visible = f >= T.letgo && f < T.drops + 2;
      for (let i = 0; i < 2; i++) act("wn" + i, CREW(i + 1), [PX + (i ? 1.95 : -1.95) * 0.9, 0, -8.6], 0, "stand", f * 0.3, { face: "calm", armR: -1.6 + 0.3 * Math.sin(f * 0.2 + i), armL: -1.6 + 0.3 * Math.sin(f * 0.2 + i + 1) });
      act("boss", BOSS, [1.1, 0, -11.2], FACE + 0.7, f >= T.purpose ? "cheer" : f >= T.drops && f < T.again ? "point" : "stand", f * 0.3, { face: f >= T.purpose ? "grin" : "calm", armR: f >= T.drops && f < T.again ? -1.4 : undefined });
      for (let i = 0; i < 3; i++) act("cr" + i, CREW(i + 3), [0.9 + (i % 2) * 2.4, 0, -12.5 - i * 0.9], FACE + 0.5, f < T.q || f >= T.flies ? "cheer" : "stand", f * 0.3 + i, { face: "grin" });
    }
    // ---- the castle defenders ----
    const defFace = f >= T.animals + 20 ? "frown" : f >= T.fire || (f >= T.open2 && f < T.q) ? "o" : "calm";
    for (let i = 0; i < 4; i++) act("d" + i, DEF(i), [1.3 + (i % 2) * 0.9, WH, W0 + 0.9 + i * 0.9], FACE - 0.2, (f >= T.open2 && f < T.q) || f >= T.fire ? "shock" : "stand", f * 0.3 + i, { face: defFace });
    const recoil = (f >= T.open2 && f < T.q) || f >= T.animals + 20;
    for (let i = 0; i < 3; i++) act("dc" + i, DEF(i + 2), [[1.7, W1 + 5.6], [4.8, W1 + 10.8], [1.5, W1 + 10.4]][i].length ? [[1.7, 0, W1 + 5.6], [4.8, 0, W1 + 10.8], [1.5, 0, W1 + 10.6]][i] as V3 : [0, 0, 0], [0.2, Math.PI - 0.3, Math.PI + 0.5][i], recoil || f >= T.fire ? "shock" : "stand", f * 0.3 + i, { face: recoil ? "frown" : defFace, pitch: recoil ? -0.25 : 0 });
    // ---- fail 1: a rock thrown by hand bounces off the wall and back onto his head ----
    if (f >= T.hand && f < T.sling) {
      const k0 = T.hand + 22, k1 = T.bounce + 2, k2 = k1 + 16, hit = f >= k2;
      act("hand", CREW(2), [1.2, 0, HZ], 0, hit ? "sit" : f < k0 ? "point" : "stand", f * 0.3, { face: hit ? "o" : f < k1 ? "grin" : "o", armR: f < k0 ? -2.6 + 1.6 * E(f, k0 - 8, k0) : undefined, pitch: hit ? -0.3 : 0 });
      const r = this.prop("hrock", () => mesh(new THREE.DodecahedronGeometry(0.14, 0), M.rock));
      const p = f < k0 ? [1.4, 2.4, HZ - 0.1] as V3 : f < k1 ? arc([1.4, 2.0, HZ + 0.3], [1.4, 3.4, W0 - 0.1], (f - k0) / (k1 - k0), 1.2) : f < k2 ? arc([1.4, 3.4, W0 - 0.1], [1.25, 1.95, HZ + 0.1], (f - k1) / (k2 - k1), 1.0) : [1.6, 0.14, HZ + 0.8] as V3;
      r.position.set(...p); this.impact(f, "wallhit", k1, [1.3, 3.4, W0 - 0.2], "#ffffff", 0.5);
      if (hit) this.glowP.column(f, { at: [1.2, 1.5, HZ + 0.2], t0: k2, k: 5, life: 20, rise: 0.15, spread: 0.6, size: [0.12, 0.08], col: "#ffe060", op: 1 });
    }
    // ---- fail 2: the giant slingshot - the rope snaps ----
    H.ss.visible = f >= T.q && f < T.built;
    if (f >= T.sling && f < T.lever) {
      const snap = f >= T.snap, k = E(f, T.snap, T.snap + 5), pull = E(f, T.sling + 4, T.snap - 4);
      const pouch: V3 = [PX, 1.4, GZ - 0.3 - 3.2 * pull];
      for (const [j, x] of [[0, 0.4], [1, 2.8]] as [number, number][]) { const r = this.prop("band" + j, () => unitRod(0.06, M.rope)); const top: V3 = [x, 4.3, GZ + 0.62];
        rodTo(r, top, snap ? [lerp(pouch[0], x, k), lerp(pouch[1], 4.6, k), lerp(pouch[2], GZ + 0.62, k)] : pouch); }
      const ps = this.prop("gstone", () => mesh(new THREE.DodecahedronGeometry(0.35, 1), M.rock)); ps.position.set(pouch[0], snap ? Math.max(0.35, pouch[1] - 0.4 * (f - T.snap) * 0.25) : pouch[1], pouch[2]);
      for (let i = 0; i < 2; i++) act("g" + i, CREW(i + 4), [PX - 0.45 + i * 0.9, 0, pouch[2] - 0.75 - (snap ? 1.2 * k : 0)], Math.PI, snap ? "sit" : "stand", f * 0.3, { face: snap ? "o" : "frown", pitch: snap ? -0.5 * k : -0.25, armR: snap ? -2.6 : -1.2, armL: snap ? -2.6 : -1.2 });
      this.impact(f, "snap", T.snap, [1.0, 4.0, GZ + 0.4], "#ffd88a", 0.7);
    }
    // ---- fail 3: the traction lever: men haul the short end down - three shots, then they collapse ----
    H.tl.visible = H.tArm.visible = f >= T.q && f < T.built;
    if (f >= T.lever && f < T.built) {
      const tired = f >= T.tired, cyc = Math.min(2.999, (f - T.lever) / ((T.tired - T.lever) / 3)), c = cyc % 1, ang = tired ? 30 * D2R : lerp(-35 * D2R, 60 * D2R, c < 0.55 ? E(c, 0, 0.55) : 1 - E(c, 0.55, 1));
      H.tArm.rotation.x = ang;                                                    // long end (-z) down at -35 deg, up at +60
      const sh: V3 = [PX, 5 - 2 * Math.sin(ang), LZ + 2 * Math.cos(ang)];
      for (let i = 0; i < 10; i++) { const row = i % 2, z = LZ + 2.2 + Math.floor(i / 2) * 0.55, x = 0.8 + row * 1.6;
        act("t" + i, CREW(i), [x, 0, z], Math.PI, tired ? (i % 3 ? "sit" : "kneel") : "stand", f * 0.3, { face: tired ? "o" : "frown", armR: tired ? undefined : -2.4 + 1.2 * cl(c * 1.8), armL: tired ? undefined : -2.4 + 1.2 * cl(c * 1.8), pitch: tired ? (i % 3 ? -1.2 : 0.4) : -0.12 });
        if (!tired) { const r = this.prop("tr" + i, () => unitRod(0.025, M.rope)); rodTo(r, sh, [x, 2.0 - 0.8 * cl(c * 1.8), z - 0.15]); } }
      if (!tired) { const fr = Math.floor(cyc), k = (cyc - fr - 0.4) / 0.6; if (k > 0) fly(arc([PX, 5 + 6 * 0.86, LZ - 3], [PX, 4, W0 - 0.2], k, 8), "ts"); }
      if (tired) this.puffs.column(f, { at: [1.6, 1.2, LZ + 3.4], t0: T.tired, k: 8, life: 14, rise: -0.5, spread: 2.4, size: [0.05, 0.04], col: "#7ac0ff", op: 0.9 });
    }
    // ---- the twist: a fire pot, then the cow, over the walls ----
    H.pot.visible = f >= T.fire - 18 && f < T.animals + 30;
    if (H.pot.visible) { const k = cl((f - (T.fire - 18)) / 36), p = arc([PX, 14, W0 - 22], [4, 0.5, W1 + 5], k, 6); H.pot.position.set(...p);
      this.glowP.column(f, { at: p, t0: T.fire - 18, k: 12, life: 10, rise: 0.8, spread: 0.6, size: [0.7, 0.2], col: "#ff7a20", op: 0.9 });
      if (k >= 1) for (let i = 0; i < 3; i++) this.glowP.column(f, { at: [4 + i, 0.3, W1 + 5 - i], t0: T.fire + 18, k: 14, life: 16, rise: 2.4, spread: 1.4, size: [1.0, 0.3], col: "#ff6a1a", op: 0.85, seed: i }); }
    if (f >= T.q) H.cow.scale.setScalar(1);
    if (f >= T.animals) { const k = cl((f - T.animals) / 20), p = arc([PX, 16, W0 - 26], [3.0, 1.65, W1 + 9], k, 7); H.cow.position.set(...p); H.cow.rotation.set(-k * 5, 0.4, Math.PI);
      if (k >= 1) { H.cow.rotation.set(0, 0.5, Math.PI); for (let i = 0; i < 3; i++) this.puffs.column(f, { at: [3.0 + i * 0.4, 1.6, W1 + 9], t0: T.animals + 20, k: 4, life: 24, rise: 1.2, spread: 0.6, size: [0.2, 0.5], col: "#8aa83a", op: 0.5, seed: i }); }
      this.impact(f, "cow2", T.animals + 20, [3.0, 0.4, W1 + 9], "#ffd88a", 1.4); }
    this.finish();
    void flick; void hump;
    return cam;
  }
}
