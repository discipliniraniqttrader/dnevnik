// History Reloaded "Treadwheel crane", reel style (14.12.2026, after "readability > fidelity"): one bright daylight world
// (sky, clouds, a sandy plaza on grass, trees, a river), flat saturated colour-coded parts (rope yellow, stone pale grey,
// wheel warm wood), one subject centred at a time, the machine built up part by part and kept, a slow continuous camera.
// Layout (cut plane x = 0, camera on -x, +z = screen right): the stone waits on the plaza at z 3.3; the temple under
// construction stands at z 4.6..15 (its first front architrave block, z 5.5, is the missing slot at y 7.2..8.0); the crane's
// wheel turns on an axle at z -1, the A-frame leans over the stone and later tips forward to set it in the slot.
// The cathedral for the ending stands on its own plaza at z 400.
import * as THREE from "three";
import words from "../../../data/hr_treadwheel_crane_words.json";
import { HRStage, E, cl, lerp, mesh, rodTo, clock, hash, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const CRW = words.words as Word[];
export const CR_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(CRW);
export const T = {
  q: S(4), stone: S(2), temple: S(3), more: S(4), snap: SW(5, "snaps"), ramp: S(6), city: SW(7, "city"), build: S(8), wheel: SW(8, "wheel"),
  inside: S(9), hamster: S(10), walk: S(11), rope: SW(11, "rope"), four: S(12), brake: S(13), stop: SW(14, "stop"), back: SW(14, "backwards"),
  nobody: S(15), years: S(16), cath: S(17), end: CR_FRAMES,
};
export const CR_CUTS = () => [T.temple, T.more, T.ramp, T.build, T.walk, T.brake, T.years, T.cath];
export const REEL_KEYS = ["fifty", "rope", "five-ton", "temple", "more", "snaps", "ramp", "city", "wheel", "inside", "hamsters", "rises", "four", "brake", "backwards", "nobody", "thousand", "cathedral"];

// ---------------- palette ----------------
const C = {
  grass: "#8fcf62", plaza: "#f0dfb2", river: "#4fb0ea", trunk: "#8a5a32", leaf: ["#4fb54f", "#67c45a", "#3fa84a"],
  marble: "#fbf6ea", temple: "#f3e7cc", podium: "#e2d1ae", stone: "#a9b1bd", rope: "#ffc41a", wheel: "#d88a3a", frame: "#a8642c", axle: "#6e4422",
  stay: "#7a5a3a", ramp: "#b07a44", wall: "#f8eedb", roof: "#d8603a", cath: "#efe2c8", slate: "#5f7290", glass: "#bfe0ff", win: "#38598e", red: "#e8362a",
};
const M = (c: string, r = 0.8, e = 0) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r }); if (e) { m.emissive.set(c); m.emissiveIntensity = e; } return m; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0: number, r1: number, h: number, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
const xcyl = (r: number, len: number, n = 28) => cyl(r, r, len, n).rotateZ(Math.PI / 2);   // a cylinder along x

// ---------------- layout ----------------
const RX = -0.9;                          // rope plane (drum, pulley, stone, the slot)
const AZ = -1, AY = 2.9, WR = 2.6, WX = -2.5, WW = 0.7;   // axle z / height, wheel radius, wheel centre x, half width
const DR = 0.47;                          // drum radius with the coil
const TOPY = 11.5, LEGB: [V3, V3] = [[RX - 3.5, 0, 2], [RX + 3.5, 0, 2]], TOPW = 1.2;
const ZAP0 = 2.95, ZAP1 = 5.15, PR = 0.35;   // pulley z before / after the A-frame tips, pulley radius
const SH = 0.4, SLOT_Y = 7.6;             // stone half height; slot centre height

// ---------------- the story in numbers ----------------
const walkStart = T.hamster + 6;
/** stone centre height */
const stoneY = (f: number) => {
  if (f < T.stop) return lerp(SH, 8.7, E(f, walkStart, T.four + 90));
  if (f < T.nobody) return lerp(8.7, 6.2, E(f, T.stop + 2, T.back + 14));
  if (f < T.years + 36) return lerp(6.2, 8.7, E(f, T.nobody + 2, T.years - 2));
  return lerp(8.7, SLOT_Y, E(f, T.years + 38, T.years + 62));
};
const zap = (f: number) => lerp(ZAP0, ZAP1, E(f, T.years + 2, T.years + 34));
const theta = (f: number) => (stoneY(f) - SH) / DR + 0.5 * E(f, walkStart - 6, walkStart + 10);
/** backOut pop 0..1 for a part that appears at t */
const pop = (f: number, t: number, len = 12) => { const x = cl((f - t) / len); if (x <= 0) return 0; const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const APPEAR = { posts: T.build + 2, legs: T.build + 14, top: T.build + 28, wheel: T.wheel - 6, drum: T.wheel + 12, rope: T.wheel + 20 };

// ---------------- cast ----------------
const TUN = ["#e0483a", "#3a7ae0", "#2fa85a", "#f08a24", "#8a5ad0", "#18a8b8"];
const MAN = (i: number): PersonOpts => ({ tunic: TUN[i % TUN.length], legs: "#5a4030", skin: skinTone(1 + (i % 4)), hair: ["#1a1410", "#3a2414", "#5a3a20"][i % 3], hat: "none", belt: "#3a2a1a" });

type O = { c: V3; d: number; el: number; az: number; fov?: number };
/** a slow orbit/dolly around c: camera at distance d, elevation el, azimuth az (0 = on -x, + toward +z), eased a -> b */
const orb = (a: number, b: number, o0: O, o1: O) => (f: number): Cam => {
  const x = cl((f - a) / (b - a)), k = lerp(x, E(f, a, b), 0.5), L = (p: number, q: number) => lerp(p, q, k);
  const c: V3 = [L(o0.c[0], o1.c[0]), L(o0.c[1], o1.c[1]), L(o0.c[2], o1.c[2])], d = L(o0.d, o1.d), el = (L(o0.el, o1.el) * Math.PI) / 180, az = (L(o0.az, o1.az) * Math.PI) / 180;
  return { pos: [c[0] - d * Math.cos(el) * Math.cos(az), c[1] + d * Math.sin(el), c[2] + d * Math.cos(el) * Math.sin(az)], look: c, fov: L(o0.fov ?? 36, o1.fov ?? 36) };
};
const SHOTS: { at: number; cam: (f: number) => Cam; focus: V3 }[] = [
  { at: 0, focus: [RX, 0, -4], cam: (f) => (f < T.stone ? orb(0, T.stone, { c: [RX, 0.8, -5], d: 28, el: 21, az: 72 }, { c: [RX, 0.8, -3.5], d: 26, el: 20, az: 68 })(f)
    : orb(T.stone, T.stone + 40, { c: [RX, 0.8, -3.5], d: 26, el: 20, az: 68 }, { c: [RX, 0.8, 2.2], d: 12, el: 16, az: 40 })(f)) },
  { at: T.temple, focus: [1, 4, 8], cam: orb(T.temple, T.more, { c: [1.2, 5.6, 7], d: 31, el: 8, az: -8 }, { c: [1.2, 6.4, 7.5], d: 27, el: 11, az: 4 }) },
  { at: T.more, focus: [RX, 0, -8], cam: orb(T.more, T.ramp, { c: [RX, 0.9, -5], d: 27, el: 18, az: 50 }, { c: [RX, 0.7, 0.2], d: 19, el: 17, az: 46 }) },
  { at: T.ramp, focus: [10, 0, -60], cam: (f) => { const k = E(f, T.ramp, T.build); return { pos: [lerp(-10, -16, k), lerp(24, 58, k), lerp(40, 66, k)], look: [lerp(4, 8, k), lerp(2, 0, k), lerp(-70, -110, k)], fov: lerp(44, 48, k) }; } },
  { at: T.build, focus: [RX, 4, 1], cam: orb(T.build, T.walk, { c: [-1.4, 5.6, 0.4], d: 33, el: 10, az: -22 }, { c: [-1.4, 5.4, 0.6], d: 31, el: 8, az: -6 }) },
  { at: T.walk, focus: [RX, 4, 2], cam: orb(T.walk, T.brake, { c: [-1.2, 5.2, 0.6], d: 32, el: 8, az: -6 }, { c: [-1.0, 6.0, 1.2], d: 33, el: 11, az: 12 }) },
  { at: T.brake, focus: [RX, 4, 1], cam: orb(T.brake, T.years, { c: [-1.6, 5.2, 1.0], d: 28, el: 7, az: -10 }, { c: [-1.6, 5.0, 1.0], d: 27, el: 7, az: 4 }) },
  { at: T.years, focus: [1, 4, 5], cam: orb(T.years, T.cath, { c: [-1.0, 5.8, 1.4], d: 33, el: 10, az: 8 }, { c: [0.2, 6.2, 3.6], d: 44, el: 16, az: 24 }) },
  { at: T.cath, focus: [0, 10, 400], cam: orb(T.cath, T.end, { c: [0, 14, 392], d: 80, el: 10, az: -36 }, { c: [0, 16.2, 400], d: 21, el: 14, az: -16 }) },
];

export class CraneReelStage extends HRStage {
  P: Record<string, THREE.Object3D> = {};
  ropeA: THREE.Mesh; ropeB: THREE.Mesh; legs: THREE.Mesh[] = []; stays: THREE.Mesh[] = []; tug: THREE.Mesh; tugCut: THREE.Mesh;
  wheel: THREE.Group; coil: THREE.Mesh; stone: THREE.Group; ramp: THREE.Mesh; arrow: THREE.Group; ghost: THREE.Mesh;
  ghostM: THREE.MeshStandardMaterial;
  constructor() {
    super({ skyTop: "#3f8fe2", skyHor: "#c4e3ff", sun: [-30, 60, -20], shadow: 70, sunI: 2.4 });
    this.hemi.color.set("#f2f7ff"); this.hemi.groundColor.set("#b8a888"); this.hemi.intensity = 1.25;
    this.groundPlane(C.grass, 200);
    const R = this.root, add = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = R) => { parent.add(o); return o; };
    const grp = (k: string, p: V3 = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; R.add(g); return g; };

    // world: plazas, river, trees, clouds
    const disc = (r: number, c: string, p: V3) => { const d = mesh(new THREE.CircleGeometry(r, 64), M(c, 1), p); d.rotation.x = -Math.PI / 2; d.castShadow = false; return add(d); };
    disc(42, C.plaza, [2, 0.01, 0]); disc(36, C.plaza, [0, 0.01, 400]);
    const riv = add(mesh(new THREE.PlaneGeometry(22, 1400), M(C.river, 0.25), [100, 0.02, 100], false)); riv.rotation.x = -Math.PI / 2;
    const tree = (x: number, z: number, s: number, i: number) => {
      const g = add(new THREE.Group()); g.position.set(x, 0, z); g.scale.setScalar(s);
      g.add(mesh(cyl(0.3, 0.38, 3.2, 10), M(C.trunk), [0, 1.6, 0])); g.add(mesh(new THREE.SphereGeometry(2.3, 20, 14), M(C.leaf[i % 3], 0.9), [0, 4.6, 0]));
    };
    for (let i = 0; i < 46; i++) {
      const a = hash(i * 3.1) * Math.PI * 2, r = 50 + hash(i * 7.7) * 28, x = 2 + r * Math.cos(a), z = r * Math.sin(a);
      if (x > 8 && x < 52 && z < -10 && z > -150) continue;          // the city
      if (Math.abs(x - 1.8) < 22 && z < 5) continue;                   // the ramp and its side slopes
      if (x < -30 && z > -10 && z < 70) continue;                     // camera side
      tree(x, z, 0.9 + 0.4 * hash(i * 1.3), i);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2, r = 34 + 6 * hash(i);
      if (Math.cos(a) < -0.2) continue;                               // keep the camera side open
      tree(r * Math.cos(a), 400 + r * Math.sin(a), 1 + 0.3 * hash(i * 2.2), i);
    }
    const cloudM = M("#ffffff", 1, 0.45);
    for (let i = 0; i < 14; i++) {
      const a = -1.4 + (i / 13) * 2.8 + 0.1 * hash(i), r = 260 + 120 * hash(i * 5.3), g = add(new THREE.Group());
      g.position.set(r * Math.cos(a), 45 + 40 * hash(i * 2.9), 150 + r * Math.sin(a)); g.scale.setScalar(6 + 4 * hash(i * 4.1));
      for (let j = 0; j < 5; j++) { const s = mesh(new THREE.SphereGeometry(1, 16, 12), cloudM, [(j - 2) * 1.3, j % 2 ? 0.5 : 0, 0.4 * hash(i + j)], false); s.scale.setScalar(j === 2 ? 1.6 : 1.1); g.add(s); }
    }

    // the temple under construction
    const tm = grp("temple");
    tm.add(mesh(box(7.4, 0.5, 10.4), M(C.podium), [1.8, 0.25, 9.8])); tm.add(mesh(box(6.8, 0.5, 9.8), M(C.podium), [1.8, 0.75, 9.8]));
    tm.add(mesh(box(2.2, 5, 7.4), M(C.temple), [2.3, 3.5, 10.3]));
    for (const x of [RX, 4.2]) for (let i = 0; i < 5; i++) {
      const z = 5.5 + 2 * i;
      tm.add(mesh(cyl(0.42, 0.46, 5.8, 24), M(C.marble, 0.6), [x, 4.1, z])); tm.add(mesh(box(1.0, 0.2, 1.0), M(C.marble, 0.6), [x, 7.1, z])); tm.add(mesh(box(1.0, 0.2, 1.0), M(C.marble, 0.6), [x, 1.1, z]));
      if (x !== RX || i > 0) tm.add(mesh(box(1.2, 0.8, 1.96), M(C.temple), [x, SLOT_Y, z]));
    }
    for (const z of [9.5, 13.5]) tm.add(mesh(box(4.0, 0.6, 0.9), M(C.temple), [1.65, 7.5, z]));
    this.ghostM = new THREE.MeshStandardMaterial({ color: C.rope, emissive: C.rope, emissiveIntensity: 0.8, transparent: true, opacity: 0.5, depthWrite: false });
    this.ghost = add(mesh(box(1.22, 0.82, 1.98), this.ghostM, [RX, SLOT_Y, 5.5], false));

    // the stone (hero)
    this.stone = grp("stone");
    this.stone.add(mesh(box(1.2, 2 * SH, 1.96), M(C.stone, 0.7)));
    this.stone.add(mesh(box(0.22, 0.24, 0.22), M("#4a4a52", 0.5), [0, SH + 0.12, 0]));
    this.stone.add(mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16).rotateY(Math.PI / 2), M("#4a4a52", 0.5), [0, SH + 0.36, 0]));

    // tug-of-war rope for the fails (yellow), and its snapped tail
    const ropeM = M(C.rope, 0.6, 0.12);
    this.tug = add(mesh(cyl(0.07, 0.07, 1, 10), ropeM)); this.tugCut = add(mesh(cyl(0.07, 0.07, 1, 10), ropeM));

    // the ramp (a wedge from the temple top running out along -z) and the city
    // earth ramp: 8 m high at the temple, sloping to the ground over the length (scale.z), with 1:1.6 side slopes
    const H = 8, rtw = 3.7, bw = rtw + 1.6 * H, wv = [
      [-bw, 0, 0], [-rtw, H, 0], [rtw, H, 0], [bw, 0, 0],             // temple end
      [-rtw, 0, -1], [rtw, 0, -1],                                     // far tip
    ], tri = [[0, 1, 4], [1, 2, 5], [1, 5, 4], [2, 3, 5], [0, 4, 5], [0, 5, 3], [0, 3, 2], [0, 2, 1]];
    const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(tri.flatMap((t) => t.flatMap((i) => wv[i])), 3)); wg.computeVertexNormals();
    const rampM = M(C.ramp, 1); rampM.flatShading = true; rampM.side = THREE.DoubleSide;
    this.ramp = add(mesh(wg, rampM, [1.8, 0, 4.6]));
    const city = grp("city");
    for (let gx = 0; gx < 6; gx++) for (let gz = 0; gz < 12; gz++) {
      const i = gx * 12 + gz, w = 4 + 1.4 * hash(i), h = 2.6 + 1.6 * hash(i * 2.3), d = 5 + 3 * hash(i * 3.7), x = 14 + gx * 6.6 + (hash(i * 5.1) - 0.5), z = -18 - gz * 10 + (hash(i * 6.3) - 0.5) * 2;
      city.add(mesh(box(w, h, d), M(C.wall), [x, h / 2, z]));
      const rf = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.8, 4), M(C.roof), [x, h + 0.9, z]); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); city.add(rf);
    }

    // the crane: posts + axle + sill, wheel (near side cut open), drum + coil, A-frame legs, top beam + pulley, stays, rope
    const wood = M(C.frame), dark = M(C.axle);
    const posts = grp("posts");
    for (const x of [WX - WW - 0.5, RX + 0.85]) { posts.add(mesh(box(0.35, AY + 0.3, 0.45), wood, [x, (AY + 0.3) / 2, AZ])); posts.add(mesh(box(0.4, 0.3, 4.2), wood, [x, 0.15, AZ])); }
    posts.add(mesh(xcyl(0.16, RX + 0.85 - (WX - WW - 0.5) + 0.3), dark, [(RX + 0.85 + WX - WW - 0.5) / 2, AY, AZ]));
    this.wheel = new THREE.Group(); this.wheel.position.set(WX, AY, AZ);
    const wheelP = grp("wheel", [WX, AY, AZ]); wheelP.add(this.wheel);
    const wm = M(C.wheel, 0.7);
    for (const s of [-1, 1]) { const rim = mesh(new THREE.TorusGeometry(WR, 0.11, 10, 72).rotateY(Math.PI / 2), wm, [s * WW, 0, 0]); this.wheel.add(rim); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = mesh(box(0.14, WR - 0.1, 0.16), wm, [WW, ((WR - 0.1) / 2) * Math.cos(a), ((WR - 0.1) / 2) * Math.sin(a)]); sp.rotation.x = -a; this.wheel.add(sp); }
    this.wheel.add(mesh(xcyl(0.45, 0.3), wm, [WW, 0, 0]));
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, sl = mesh(box(2 * WW, 0.07, 0.3), M(i % 2 ? "#c97c32" : C.wheel, 0.7), [0, -(WR - 0.04) * Math.cos(a), (WR - 0.04) * Math.sin(a)]); sl.rotation.x = a; this.wheel.add(sl); }
    this.wheel.position.set(0, 0, 0);
    const drum = grp("drum", [RX, AY, AZ]);
    drum.add(mesh(xcyl(0.36, 0.9), dark)); for (const s of [-1, 1]) drum.add(mesh(xcyl(0.62, 0.06), dark, [s * 0.48, 0, 0]));
    this.coil = mesh(xcyl(1, 0.84, 28), ropeM); drum.add(this.coil);
    for (let i = 0; i < 2; i++) { const l = add(mesh(cyl(0.2, 0.2, 1, 14), wood)); this.legs.push(l); }
    const top = grp("top"); top.add(mesh(box(2 * TOPW + 0.6, 0.32, 0.4), wood, [0, 0.36, 0]));
    top.add(mesh(xcyl(PR, 0.18), M(C.wheel, 0.7))); for (const s of [-1, 1]) top.add(mesh(box(0.06, 0.5, 0.22), dark, [s * 0.14, 0.12, 0]));
    for (let i = 0; i < 2; i++) this.stays.push(add(mesh(cyl(0.035, 0.035, 1, 8), M(C.stay, 0.9))));
    this.ropeA = add(mesh(cyl(0.065, 0.065, 1, 10), ropeM)); this.ropeB = add(mesh(cyl(0.065, 0.065, 1, 10), ropeM));

    // the "backwards" arrow (red), drawn on the near side of the wheel
    this.arrow = grp("arrow", [WX - WW - 0.6, AY, AZ]);
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const a = (-55 + (110 * i) / 24) * (Math.PI / 180); pts.push(new THREE.Vector3(0, (WR + 0.7) * Math.cos(a), (WR + 0.7) * Math.sin(a))); }
    const am = M(C.red, 0.5, 0.35);
    this.arrow.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.16, 10), am, [0, 0, 0], false));
    const ea = (55 * Math.PI) / 180, head = mesh(new THREE.ConeGeometry(0.42, 0.9, 16), am, [0, (WR + 0.7) * Math.cos(ea), (WR + 0.7) * Math.sin(ea)], false);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -Math.sin(ea), Math.cos(ea))); this.arrow.add(head);

    // the cathedral (z 400): nave, transparent near roof slope, trusses, the old wheel in the attic, a tower
    const ca = grp("cath", [0, 0, 400]);
    ca.add(mesh(box(12, 13, 30), M(C.cath), [0, 6.5, 0])); ca.add(mesh(box(12.4, 0.3, 30.4), M("#d8c8a8"), [0, 13.15, 0]));
    for (let i = 0; i < 5; i++) { const w = mesh(box(0.1, 5, 1.6), M(C.win, 0.4), [-6.02, 6.5, -11 + 5.5 * i], false); ca.add(w); ca.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), M(C.win, 0.4), [-6.02, 9, -11 + 5.5 * i], false)); }
    const roofShape = new THREE.Shape(); roofShape.moveTo(-6.4, 0); roofShape.lineTo(0, 7); roofShape.lineTo(6.4, 0); roofShape.lineTo(-6.4, 0);
    const slope = (s: number, m: THREE.Material) => { const L = Math.hypot(6.4, 7), p = mesh(box(L, 0.25, 30.6), m, [s * 3.2, 13.3 + 3.5, 0]); p.rotation.z = s * -Math.atan2(7, 6.4); return p; };
    ca.add(slope(1, M(C.slate, 0.7)));
    // near slope cut away cleanly: only a light cut rim along the eaves
    ca.add(mesh(box(0.5, 0.3, 30.6), M("#d8c8a8"), [-6.2, 13.45, 0]));
    for (const z of [-15.1, 15.1]) { const g = mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 0.2, bevelEnabled: false }), M(C.cath), [0, 13.3, z - 0.1]); ca.add(g); }
    const edgeM = M(C.slate, 0.6); for (const z of [-15.2, 15.2]) { const e = mesh(cyl(0.12, 0.12, Math.hypot(6.4, 7), 8), edgeM, [-3.2, 16.8, z]); e.rotation.z = -Math.atan2(6.4, 7); ca.add(e); }
    const ridge = mesh(cyl(0.16, 0.16, 30.6, 8).rotateX(Math.PI / 2), edgeM, [0, 20.3, 0]); ca.add(ridge);
    for (const z of [-11, -6, 6, 11]) { for (const s of [-1, 1]) { const t = mesh(box(0.22, Math.hypot(6, 6.6), 0.22), M(C.frame), [s * 3, 16.6, z]); t.rotation.z = s * Math.atan2(6, 6.6); ca.add(t); } ca.add(mesh(box(12, 0.22, 0.22), M(C.frame), [0, 13.45, z])); }
    const oldW = new THREE.Group(); oldW.position.set(0, 13.3 + 2.9, 0); oldW.scale.setScalar(1.13); ca.add(oldW); this.P.oldWheel = oldW;
    for (const s of [-1, 1]) oldW.add(mesh(new THREE.TorusGeometry(2.3, 0.1, 10, 60).rotateY(Math.PI / 2), wm, [s * 0.6, 0, 0]));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const s of [-1, 1]) { const sp = mesh(box(0.12, 2.2, 0.14), wm, [s * 0.6, 1.1 * Math.cos(a), 1.1 * Math.sin(a)]); sp.rotation.x = -a; oldW.add(sp); } }
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, sl = mesh(box(1.2, 0.06, 0.28), wm, [0, -2.26 * Math.cos(a), 2.26 * Math.sin(a)]); sl.rotation.x = a; oldW.add(sl); }
    oldW.add(mesh(xcyl(0.12, 2.6), dark)); for (const s of [-1, 1]) oldW.add(mesh(box(0.25, 2.55, 0.3), wood, [s * 1.25, -1.28, 0]));
    const tw = new THREE.Group(); tw.position.set(0, 0, -19.5); ca.add(tw);
    tw.add(mesh(box(9, 28, 9), M(C.cath), [0, 14, 0])); const sp = mesh(new THREE.ConeGeometry(6.6, 12, 4), M(C.slate, 0.7), [0, 34, 0]); sp.rotation.y = Math.PI / 4; tw.add(sp);
    tw.add(mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 28).rotateZ(Math.PI / 2), M(C.win, 0.4), [-4.52, 18, 0], false));
    tw.add(mesh(box(0.1, 4.2, 2.6), M("#6a4424"), [-4.52, 2.1, 0], false));
  }

  pose(f: number): Cam {
    this.reset();
    const P = this.P, show = (k: string, v: boolean) => { P[k].visible = v; };
    const fails = f < T.ramp, rampShot = f >= T.ramp && f < T.build, crane = f >= T.build && f < T.cath;
    show("city", rampShot); this.ramp.visible = rampShot; show("cath", true);
    this.ramp.scale.z = Math.max(0.01, 262 * E(f, T.ramp + 4, T.city + 2));
    // the ghost slot pulses while the temple is introduced
    this.ghost.visible = f >= T.temple + 8 && f < T.more; this.ghostM.opacity = 0.75 + 0.2 * Math.sin(f * 0.25);

    // stone + its rope position
    const za = zap(f), sz = za + PR, sy = crane || fails ? stoneY(crane ? f : 0) : SH;
    show("stone", !rampShot && f < T.cath); P.stone.position.set(RX, sy, sz);
    if (f < T.cath && f >= T.stone - 4 && f < T.temple) this.labels.push({ t: "5 TONS", col: "#7d8794", p: [RX, sy + SH, sz], a: E(f, T.stone + 6, T.stone + 14), off: [150, -230] });

    // ---- the fails: a long line of men on one yellow rope ----
    this.tug.visible = this.tugCut.visible = false;
    if (fails) {
      const n = f >= T.more + 2 ? 30 : 20, snapped = f >= T.snap, k = E(f, T.snap, T.snap + 8);
      const strain = Math.sin(f * 0.18) * 0.04;
      for (let i = 0; i < n; i++) {
        const z0 = 0.2 - 1.25 * i, x = RX + (i % 2 ? 0.42 : -0.42), p = i < 20 ? 1 : pop(f, T.more + 2 + (i - 20) * 2, 8);
        if (p <= 0) continue;
        const fig = this.act(`t${i}`, MAN(i), [x, 0, z0 - 0.9 * k], 0, snapped ? "sit" : "stand", f * 0.3 + i, { armR: snapped ? undefined : -1.3, armL: snapped ? undefined : -1.25, pitch: snapped ? 0 : -0.26 + strain * (i % 3 ? 1 : -1) });
        fig.scale.setScalar(p);
      }
      const end = 0.2 - 1.25 * (n - 1) - 0.6, hand = 1.05;
      if (!snapped) { this.tug.visible = true; rodTo(this.tug, [RX, 0.55, sz - 0.98], [RX, hand, end]); }
      else {
        this.tug.visible = this.tugCut.visible = true;
        rodTo(this.tug, [RX, 0.55, sz - 0.98], [RX, lerp(0.55, 0.07, k), sz - 0.98 - lerp(2.6, 1.6, k)]);
        rodTo(this.tugCut, [RX, lerp(hand, 0.55, k), -1.6 - 0.9 * k], [RX, lerp(hand, 0.5, k), end - 0.9 * k]);
      }
    }

    // ---- the crane ----
    const cr = (k: string, t: number) => { const p = crane ? pop(f, t) : 0; show(k, p > 0); P[k].scale.setScalar(Math.max(1e-3, p)); return p; };
    cr("posts", APPEAR.posts); cr("drum", APPEAR.drum); const wp = cr("wheel", APPEAR.wheel);
    const th = theta(f); this.wheel.rotation.x = -th;
    (P.drum.children[0] as THREE.Mesh).rotation.x = -th;
    this.coil.scale.set(0.84, 0.36 + 0.11 * cl(th / 18), 0.36 + 0.11 * cl(th / 18)); this.coil.visible = f >= APPEAR.rope;
    const legK = crane ? E(f, APPEAR.legs, APPEAR.legs + 14) : 0;
    const tops: V3[] = [[RX - TOPW, TOPY, za], [RX + TOPW, TOPY, za]];
    this.legs.forEach((l, i) => { const b = LEGB[i], t = tops[i]; l.visible = legK > 0; if (legK > 0) rodTo(l, b, [lerp(b[0], t[0], legK), lerp(b[1], t[1], legK), lerp(b[2], t[2], legK)]); });
    const tp = cr("top", APPEAR.top); P.top.position.set(RX, TOPY, za);
    this.stays.forEach((s, i) => { s.visible = tp > 0.9; if (s.visible) rodTo(s, [RX + (i ? 1 : -1) * TOPW, TOPY + 0.2, za], [RX + (i ? 1 : -1) * 3.2, 0, -10]); });
    const rk = crane ? E(f, APPEAR.rope, APPEAR.rope + 12) : 0;
    this.ropeA.visible = this.ropeB.visible = rk > 0;
    if (rk > 0) {
      const a0: V3 = [RX, AY + DR - 0.05, AZ], a1: V3 = [RX, TOPY + 0.05, za - PR + 0.02];
      rodTo(this.ropeA, a0, [lerp(a0[0], a1[0], rk), lerp(a0[1], a1[1], rk), lerp(a0[2], a1[2], rk)]);
      const b0: V3 = [RX, TOPY, sz], b1: V3 = [RX, sy + SH + 0.5, sz];
      rodTo(this.ropeB, b0, [RX, lerp(b0[1], b1[1], rk), sz]);
    }
    if (crane && f >= APPEAR.wheel + 8 && f < T.walk) this.labels.push({ t: "TREADWHEEL", col: C.wheel, p: [WX - WW, AY + WR * 0.75, AZ - WR * 0.6], a: E(f, APPEAR.wheel + 8, APPEAR.wheel + 16) * (1 - E(f, T.walk - 6, T.walk)), off: [40, -260] });
    if (crane && f >= T.rope - 2 && f < T.four) this.labels.push({ t: "ROPE", col: "#e8aa00", p: [RX, (AY + TOPY) / 2 + 0.6, (AZ + za) / 2 - 0.3], a: E(f, T.rope - 2, T.rope + 6) * (1 - E(f, T.four - 6, T.four)), off: [-200, -120] });

    // the four walkers inside the wheel
    if (crane) {
      const dth = theta(f + 1) - theta(f), walking = dth > 0.002, back = f >= T.stop + 2 && f < T.nobody;
      for (let i = 0; i < 4; i++) {
        const p = pop(f, T.inside + 4 + i * 6, 8); if (p <= 0 || wp < 1) continue;
        const dz = i < 2 ? -0.25 : -1.0, x = WX + (i % 2 ? 0.36 : -0.36), y = AY - Math.sqrt((WR - 0.08) ** 2 - dz * dz) + 0.035;
        const pose = back ? "shock" : walking ? "walk" : f >= T.years + 62 ? "cheer" : "stand";
        const fig = this.act(`w${i}`, MAN(i + 1), [x, y, AZ + dz], Math.PI, pose, walking ? th * 3.4 + i * 1.6 : f * 0.2 + i, { pitch: walking ? 0.12 : 0 });
        fig.scale.setScalar(p);
      }
    }
    show("arrow", crane && f >= T.back - 6 && f < T.nobody); P.arrow.scale.setScalar(Math.max(1e-3, pop(f, T.back - 6, 10)));

    // the cathedral label
    if (f >= T.cath + 20) this.labels.push({ t: "TREADWHEEL", col: C.wheel, p: [-0.7, 13.3 + 2.9 + 1.5, 399], a: E(f, T.cath + 20, T.cath + 28), off: [-60, -280] });

    // camera + a sun that follows the subject so shadows stay crisp
    const sh = SHOTS[SHOTS.reduce((k, s, i) => (f >= s.at ? i : k), 0)], fo = sh.focus;
    this.sun.position.set(fo[0] - 30, fo[1] + 60, fo[2] - 22); this.sun.target.position.set(...fo); this.sun.target.updateMatrixWorld();
    this.finish();
    return sh.cam(f);
  }
}
