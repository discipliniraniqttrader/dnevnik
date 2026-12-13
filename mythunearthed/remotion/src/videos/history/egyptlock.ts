// History Reloaded MACHINE #3, "The Egyptian pin lock" (ancient Egypt, ~2000 BC). Format: strange-fact open (the lock opening in
// motion in frame 1) -> question -> 3 absurd fails -> THE MACHINE in cutaway (full speed, then slow with coloured part labels, then
// fast) -> twist (a modern pin-tumbler cylinder works the same way) -> hard end.
// Sets (cut plane x = 0, camera on -x, +z = screen right): the front of the house facing the camera (wall face x = 1.45, door z -0.95..0.95,
// the lock box on the wall just right of the door), a small house in section for the rock fail (z -14), a modern door (z 9).
// Mechanics: a wooden bolt slides along z in staples on the door into the lock box on the frame. Four wooden pins hang in slots
// above it and drop by gravity into four holes in the bolt's top: the bolt is stuck. The key, a wooden bar with four pegs at the
// same spacing, goes into the hollow bolt under the holes; lifting it pushes every pin up exactly flush with the bolt top, and the
// bolt (with the key) slides free. A wrong key lifts only some pins. Front halves of the box and the bolt are cut away.
import * as THREE from "three";
import words from "../../../data/hr_egypt_lock_words.json";
import { masonry, noiseTex, woodTex, soilTex, ropeTex, block } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, std, side, shotAt, clock, lightUp, rodTo, Shot, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const ELW = words.words as Word[];
export const EL_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(ELW);
export const T = {
  open2: SW(0, "it's") - 10, q: S(1) - 3, rope: S(2) - 3, cut: SW(3, "cut") - 2, rock: S(4) - 3, outside: S(5) - 3, guard: S(6) - 3, asleep: SW(7, "falls") - 2,
  built: S(8) - 3, bolt: S(9) - 3, boltW: SW(9, "bolt") - 2, slide: SW(9, "slides") - 2, frame: S(10) - 3, pins: SW(10, "pins") - 2, drop: SW(10, "drop") - 2,
  stuck: S(11) - 3, key: S(12) - 3, keyW: SW(12, "key") - 2, pegs: SW(12, "pegs") - 2, push: S(13) - 3, lift: SW(13, "lift") - 2, up: SW(13, "every") - 2,
  free: S(14) - 3, wrong: S(15) - 3, stay: S(16) - 3, today: S(17) - 3, now: S(18) - 3, end: EL_FRAMES,
};
export const elStamps = () => [
  { a: 8, b: T.open2 - 2, text: "4000 YEARS OLD", col: "#ffd84a" },
  { a: T.open2 + 8, b: T.q - 2, text: "100% WOOD", col: "#ffd84a" },
  { a: T.cut + 6, b: T.rock - 2, text: "SNIP!", col: "#ffffff" },
  { a: T.outside + 16, b: T.guard - 2, text: "?!", col: "#ffd84a" },
  { a: T.asleep + 8, b: T.built - 2, text: "ZZZ...", col: "#9ad8ff" },
  { a: T.stuck + 4, b: T.key - 2, text: "LOCKED", col: "#ff5a2a" },
  { a: T.stay + 6, b: T.today - 2, text: "NOPE", col: "#ff3a2a" },
  { a: T.now + 2, b: T.end, text: "SAME IDEA", col: "#ffd84a" },
].filter((s) => s.b > s.a);

// ---------------- cast ----------------
const OWN: PersonOpts = { tunic: "#f4efe0", legs: undefined, skin: skinTone(3), hair: "#120c08", belt: "#d8b040", sash: "#2a7ab8", hat: "headband", hatCol: "#2a7ab8" };
const THIEF: PersonOpts = { tunic: "#4a4038", skin: skinTone(3), hair: "#120c08", hat: "hood", hatCol: "#3a322a", beard: "#120c08", belt: "#2a2018" };
const GUARD: PersonOpts = { tunic: "#f4efe0", skin: skinTone(4), hair: "#120c08", hat: "headband", hatCol: "#d8b040", shield: "#c89a3a", belt: "#d8b040" };
const MOD: PersonOpts = { tunic: "#3a7ad8", legs: "#2a3448", skin: skinTone(1), hair: "#5a3a20" };
const FACE = -Math.PI / 2;

// ---------------- the lock (all in world coordinates; the bolt is a group moved along z by b) ----------------
const WX = 1.45;                                          // wall / door face
const BX0 = 1.31, BX1 = 1.43, BY0 = 1.12, BY1 = 1.30, CH0 = 1.14, CH1 = 1.24;   // bolt box, hollow channel
const PZ = [1.06, 1.16, 1.26, 1.36], PIN_LO = 1.24, PIN_HI = 1.30, PIN_L = 0.3, PW = 0.034;
const HZ0 = 0.95, HZ1 = 1.5, HY0 = 1.06, HY1 = 1.68, OPEN_B = -0.75;
const KEY_L = 1.5, KEY_IN = 1.43;                          // key bar length, tip z when fully in
const RIGHT = [0, 1, 2, 3], WRONG = [0, 2];                 // which pegs a key has
const MZ = 9;                                              // the modern door (z centre)

/** lock state: b = bolt offset (0 locked, OPEN_B open); pin bottoms; key tip z + lift; door swing */
type LS = { b: number; pins: number[]; key: number | null; kl: number; pegs: number[]; door: number };
const pinsFor = (b: number, key: number | null, kl: number, pegs: number[], held = -1): number[] => PZ.map((z, i) => {
  if (key !== null && pegs.includes(i) && key >= KEY_IN - 0.005) return PIN_LO + (PIN_HI - PIN_LO) * kl;
  const underBolt = z >= 0 + b - 0.02 && z <= 1.44 + b + 0.02, aligned = Math.abs(b) < 0.012;
  if (held >= 0) return lerp(PIN_HI, PIN_LO, held);
  return underBolt && !aligned ? PIN_HI : PIN_LO;
});
/** one full-speed open/close cycle, t 0..1: key in, lift, slide open, slide closed, key out */
const cycle = (t: number, door = false): LS => {
  const k = E(t, 0, 0.18), l = E(t, 0.18, 0.3), o = E(t, 0.32, 0.5) - E(t, 0.68, 0.84), kd = 1 - E(t, 0.86, 0.94), keyZ = lerp(KEY_IN - 0.9, KEY_IN, k * kd) + OPEN_B * o;
  const lift = t < 0.86 ? l : 1 - E(t, 0.84, 0.86), b = OPEN_B * o;
  const pins = PZ.map((z, i) => (t >= 0.18 && t < 0.86 ? (o > 0.02 ? PIN_HI : PIN_LO + (PIN_HI - PIN_LO) * lift) : pinsFor(b, null, 0, RIGHT)[i]));
  return { b, pins, key: t < 0.95 ? keyZ : null, kl: t >= 0.18 && t < 0.86 ? lift : 0, pegs: RIGHT, door: door ? hump(t, 0.5, 0.68) : 0 };
};
const lockAt = (f: number): LS | null => {
  const locked: LS = { b: 0, pins: PZ.map(() => PIN_LO), key: null, kl: 0, pegs: RIGHT, door: 0 };
  if (f < T.open2) { const k = E(f, 2, 14), l = E(f, 14, 21), o = E(f, 22, 33), keyZ = lerp(KEY_IN - 0.35, KEY_IN, k) + OPEN_B * o;
    return { b: OPEN_B * o, pins: PZ.map(() => (o > 0.02 ? PIN_HI : PIN_LO + (PIN_HI - PIN_LO) * l)), key: keyZ, kl: l, pegs: RIGHT, door: 0.85 * E(f, 33, 48) }; }
  if (f < T.q) { const t = cl((f - T.open2 + 4) / 44); const c = cycle(t * 0.6); return { ...c, door: E(f, T.q - 14, T.q) * 0.9 + 0 }; }
  if (f < T.built) return null;
  if (f < T.bolt) return cycle(((f - T.built) % 30) / 30);
  if (f < T.drop) { const b = OPEN_B * (1 - E(f, T.slide - 4, T.frame - 6)); return { b, pins: f >= T.frame - 6 ? PZ.map(() => PIN_HI) : pinsFor(b, null, 0, RIGHT), key: null, kl: 0, pegs: RIGHT, door: 0 }; }
  if (f < T.stuck) { const d = E(f, T.drop, T.drop + 7); return { ...locked, pins: PZ.map((_, i) => lerp(PIN_HI, PIN_LO, d) + 0.012 * hump(f, T.drop + 7 + i, T.drop + 13 + i)) }; }
  if (f < T.key) return { ...locked, b: -0.012 * Math.abs(Math.sin((f - T.stuck) * 0.9)) };
  if (f < T.push) return { ...locked, key: lerp(-1.2, KEY_IN - 0.95, E(f, T.key, T.key + 24)), kl: 0 };
  if (f < T.free) { const k = E(f, T.push + 2, T.lift - 4), l = E(f, T.up - 6, T.free - 6), key = lerp(KEY_IN - 0.95, KEY_IN, k);
    return { b: 0, pins: pinsFor(0, key, l, RIGHT), key, kl: l, pegs: RIGHT, door: 0 }; }
  if (f < T.wrong) { const o = E(f, T.free + 6, T.free + 20); return { b: OPEN_B * o, pins: PZ.map(() => (o > 0.02 ? PIN_HI : PIN_LO + 0.06)), key: KEY_IN + OPEN_B * o, kl: 1, pegs: RIGHT, door: E(f, T.free + 22, T.wrong - 2) * 0.85 }; }
  if (f < T.today) { const k = E(f, T.wrong + 2, T.wrong + 16), l = E(f, T.wrong + 18, T.stay - 2), key = lerp(KEY_IN - 0.95, KEY_IN, k), j = f >= T.stay ? -0.012 * Math.abs(Math.sin((f - T.stay) * 0.9)) : 0;
    return { b: j, pins: pinsFor(0, key, l, WRONG), key: key + j, kl: l, pegs: WRONG, door: 0 }; }
  return locked;
};

const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const wt = woodTex(), mb = masonry(71, [236, 226, 204], 30), rt = ropeTex().clone(); rt.repeat.set(1, 4); rt.needsUpdate = true;
  return {
    // contrast for a phone screen: pale limestone wall + light door, dark bolt, ivory pins, gold key
    bolt: S2({ map: wt, color: "#4a2812" }), boltCut: S2({ map: wt, color: "#7a4822" }), pins: S2({ color: "#fffaf0", emissive: new THREE.Color("#3a3428"), roughness: 0.6 }), key: S2({ color: "#ffbe1e", emissive: new THREE.Color("#4a3000"), roughness: 0.5 }),
    box: S2({ map: wt, color: "#b08050" }), boxBack: S2({ color: "#2e1a0c" }), boxCut: S2({ map: wt, color: "#c89a68" }), door: S2({ map: wt, color: "#f4ecd8" }), staple: S2({ map: wt, color: "#8a5a30" }),
    mud: S2({ map: mb.map, bumpMap: mb.bump, bumpScale: 1.5 }), mudCut: S2({ map: noiseTex(73, [214, 200, 176], 0.3) }), sand: S2({ map: noiseTex(75, [228, 200, 146], 0.25) }),
    soil: S2({ map: soilTex() }), dark: S2({ color: "#2a1e16" }), rope: S2({ map: rt, color: "#e0c890" }), rock: S2({ map: noiseTex(77, [150, 140, 126], 0.45) }),
    palm: S2({ color: "#4a8a3a" }), trunk: S2({ color: "#8a6a44" }), pyr: S2({ map: noiseTex(79, [222, 196, 140], 0.2) }), stool: S2({ color: "#7a4a24" }),
    brass: std("#d8a838", 0.3, 0.8), brassD: std("#a87a20", 0.35, 0.8), driver: std("#3a6ad8", 0.35, 0.5), spring: std("#c8c8d0", 0.3, 0.8), steel: std("#b8bcc4", 0.25, 0.85), keyS: std("#e4e8f0", 0.3, 0.35),
    white: S2({ color: "#f4f2ee", roughness: 0.5 }), plaster: S2({ color: "#e8e0d4" }), modWall: S2({ color: "#3e4654" }), plant: S2({ color: "#3a8a3a" }), pot: S2({ color: "#c86a3a" }), floor: S2({ map: wt, color: "#b89878" }),
  };
};
type Mats = ReturnType<typeof makeMats>;
const box = (m: THREE.Material, a: V3, b: V3) => block(m, a, b, 0.6);

/** the lock box (front cut away: the pin slots show), the bolt with holes (front half cut away: the channel shows), pins, keys */
const makeLock = (M: Mats) => {
  const g = new THREE.Group();
  // box: back plate, top, bottom, right end, left end with the bolt opening, the slotted pin guide above the bolt
  g.add(box(M.boxBack, [WX - 0.02, HY0, HZ0], [WX, HY1, HZ1])); g.add(box(M.box, [1.24, HY1 - 0.06, HZ0], [WX, HY1, HZ1])); g.add(box(M.box, [1.24, HY0, HZ0], [WX, BY0 - 0.005, HZ1]));
  g.add(box(M.box, [1.24, HY0, HZ1 - 0.04], [WX, HY1, HZ1])); g.add(box(M.box, [1.24, BY1 + 0.005, HZ0], [WX, HY1, HZ0 + 0.04]));
  const gy0 = BY1 + 0.012, gy1 = HY1 - 0.06; let z = HZ0 + 0.04;
  for (const pz of [...PZ, HZ1 - 0.04 + PW / 2]) { const z1 = pz - PW / 2 - 0.004; if (z1 > z) { g.add(box(M.box, [1.33, gy0, z], [WX - 0.02, gy1, z1])); g.add(box(M.boxCut, [1.329, gy0, z], [1.331, gy1, z1])); } z = pz + PW / 2 + 0.004; }
  g.add(box(M.box, [1.33, gy0, z], [WX - 0.02, gy1, HZ1 - 0.04]));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8).rotateZ(Math.PI / 2), M.staple, [1.25, HY0 + 0.05 + (i % 2) * 0.5, HZ0 + 0.06 + Math.floor(i / 2) * 0.42]));   // pegs fixing the box
  // bolt (group, z offset b): back half solid, bottom strip, top with holes; a cut face where the front half was removed
  const bolt = new THREE.Group(); g.add(bolt); const BL = 1.44;
  bolt.add(box(M.bolt, [1.37, BY0, 0], [BX1, CH1, BL])); bolt.add(box(M.bolt, [BX0, BY0, 0], [1.37, CH0, BL])); bolt.add(box(M.bolt, [BX0, CH0, BL - 0.03], [1.37, CH1, BL]));
  let bz = 0; for (const pz of [...PZ, BL + PW / 2 + 0.002]) { const z1 = Math.min(BL, pz - PW / 2 - 0.002); if (z1 > bz) { bolt.add(box(M.bolt, [BX0, CH1, bz], [BX1, BY1, z1])); bolt.add(box(M.boltCut, [BX0 - 0.002, CH1, bz], [BX0, BY1, z1])); } bz = pz + PW / 2 + 0.002; }
  bolt.add(box(M.boltCut, [BX0 - 0.002, BY0, 0], [BX0, CH0, BL])); bolt.add(box(M.dark, [1.371, CH0, 0], [1.372, CH1, BL - 0.03]));
  bolt.add(box(M.bolt, [BX0, BY0 - 0.02, -0.06], [BX1, BY1 + 0.02, 0.0]));                                                      // knob end (open centre = keyhole)
  bolt.add(box(M.dark, [BX0 - 0.003, CH0 + 0.01, -0.062], [BX1 - 0.03, CH1 - 0.01, -0.059]));
  const pins = PZ.map(() => { const p = new THREE.Group(); g.add(p); p.add(box(M.pins, [1.345, 0, -PW / 2], [1.395, PIN_L, PW / 2])); p.add(box(M.pins, [1.34, PIN_L - 0.03, -PW / 2 - 0.006], [1.4, PIN_L, PW / 2 + 0.006])); return p; });
  // keys: bar + pegs + handle (right key: 4 pegs; wrong key: pegs in the wrong places)
  const mkKey = (pegs: number[]) => { const k = new THREE.Group(); g.add(k); k.add(box(M.key, [1.318, CH0, -KEY_L], [1.365, CH0 + 0.03, 0]));
    pegs.forEach((i) => k.add(box(M.key, [1.327, CH0 + 0.03, PZ[i] - KEY_IN - 0.013], [1.357, CH1 - 0.002, PZ[i] - KEY_IN + 0.013])));
    k.add(box(M.key, [1.3, CH0 - 0.03, -KEY_L - 0.22], [1.385, CH0 + 0.07, -KEY_L])); k.add(mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 16).rotateY(Math.PI / 2), M.key, [1.34, CH0 + 0.02, -KEY_L - 0.27])); return k; };
  const key = mkKey(RIGHT), bad = mkKey([1, 3].map((i) => i).filter(() => true));
  // the wrong key: pegs at 0 and 2 only would still be "right" for those - offset them so they miss the holes
  bad.clear(); bad.add(box(M.key, [1.318, CH0, -KEY_L], [1.365, CH0 + 0.03, 0]));
  [PZ[0] + 0.0, PZ[2] + 0.0].forEach((z) => bad.add(box(M.key, [1.327, CH0 + 0.03, z - KEY_IN - 0.013], [1.357, CH1 - 0.002, z - KEY_IN + 0.013])));
  bad.add(box(M.key, [1.327, CH0 + 0.03, PZ[3] - 0.05 - KEY_IN - 0.013], [1.357, CH0 + 0.06, PZ[3] - 0.05 - KEY_IN + 0.013]));
  bad.add(box(M.key, [1.3, CH0 - 0.03, -KEY_L - 0.22], [1.385, CH0 + 0.07, -KEY_L]));
  return { g, bolt, pins, key, bad };
};
type Lock = ReturnType<typeof makeLock>;
const poseLock = (L: Lock, s: LS) => {
  L.bolt.position.z = s.b; L.pins.forEach((p, i) => p.position.set(0, s.pins[i], PZ[i]));
  const wrong = s.pegs.length !== 4; L.key.visible = s.key !== null && !wrong; L.bad.visible = s.key !== null && wrong;
  const k = wrong ? L.bad : L.key; if (s.key !== null) k.position.set(0, 0.06 * s.kl, s.key);
};

/** a modern pin-tumbler cylinder in cutaway (side view in the y-z plane): housing, plug, 5 key pins + 5 drivers + springs, the key */
const CUTS = [0.035, 0.06, 0.02, 0.05, 0.03];             // bitting depths (key top below the max) -> key pin lengths
const makeCylinder = (M: Mats) => {
  const g = new THREE.Group(), R = 0.06, L = 0.36;
  g.add(box(M.brassD, [0.02, -R - 0.03, 0], [0.06, R + 0.17, L])); g.add(box(M.brass, [-0.02, R, 0], [0.02, R + 0.17, 0.006])); g.add(box(M.brass, [-0.02, R, L - 0.006], [0.02, R + 0.17, L]));
  g.add(box(M.brass, [-0.02, R + 0.165, 0], [0.02, R + 0.17, L]));
  const plug = new THREE.Group(); g.add(plug);
  const pc = mesh(new THREE.CylinderGeometry(R, R, L, 28, 1, false, Math.PI, Math.PI).rotateX(Math.PI / 2), M.brass, [0, 0, L / 2]); plug.add(pc);
  plug.add(box(M.dark, [-0.001, -0.035, 0.0], [0.03, 0.035, L - 0.02]));                                                   // keyway
  const xs = [0.04, 0.1, 0.16, 0.22, 0.28];
  const keyPins = xs.map((z, i) => { const p = mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), M.brass); p.position.z = z; g.add(p); void i; return p; });
  const drivers = xs.map((z) => { const p = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 10), M.driver); p.position.z = z; g.add(p); return p; });
  const springs = xs.map((z) => { const s = new THREE.Group(); s.position.z = z; g.add(s); for (let k = 0; k < 6; k++) s.add(mesh(new THREE.TorusGeometry(0.011, 0.002, 4, 10).rotateX(Math.PI / 2), M.spring, [0, k / 5, 0])); return s; });
  // the key: blade with a cut profile; tip at local z 0 + insertion
  const key = new THREE.Group(); g.add(key);
  const prof = new THREE.Shape(); prof.moveTo(-0.25, -0.03); prof.lineTo(L - 0.02, -0.03); prof.lineTo(L - 0.02, 0.0);
  xs.slice().reverse().forEach((z, j) => { const i = xs.length - 1 - j, h = 0.03 - CUTS[i]; prof.lineTo(z + 0.02, h - 0.012); prof.lineTo(z, h); prof.lineTo(z - 0.02, h - 0.012); });
  prof.lineTo(-0.02, 0.03); prof.lineTo(-0.25, 0.03); prof.closePath();
  const kg = new THREE.ExtrudeGeometry(prof, { depth: 0.012, bevelEnabled: false }); kg.rotateY(-Math.PI / 2); const km = mesh(kg, M.keyS); km.position.x = 0.006; key.add(km);
  key.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.014, 24).rotateZ(Math.PI / 2), M.keyS, [0, 0, -0.3]));
  return { g, plug, keyPins, drivers, springs, key, xs, R };
};
type Cyl = ReturnType<typeof makeCylinder>;
/** key inserted by ins (0 out .. 1 in); turn (0..1) rotates the plug */
const poseCylinder = (C: Cyl, ins: number, turn: number) => {
  const kz = lerp(-0.42, 0, ins); C.key.position.z = kz; const top = 0.03;
  C.xs.forEach((z, i) => {
    // height of the key's top edge under pin i: linear between its cut points (sawtooth), the flat top beyond the tip
    const lz = z - kz; let h = -0.03;
    if (lz >= -0.25 && lz <= 0.34) { h = top - 0.005; C.xs.forEach((zc, j) => { const d = Math.abs(lz - zc); if (d < 0.03) h = Math.min(h, top - CUTS[j] + 0.4 * d); }); }
    const kpL = CUTS[i] + 0.03, bottom = Math.max(-0.03, h), shear = C.R, kp = C.keyPins[i];
    kp.scale.y = kpL; kp.position.y = bottom + kpL / 2; const dTop = Math.max(bottom + kpL, shear - 0.0) ; const drv = C.drivers[i];
    drv.position.y = bottom + kpL + 0.025; const sp = C.springs[i], s0 = drv.position.y + 0.025, s1 = C.R + 0.165; sp.position.y = s0; sp.scale.y = Math.max(0.01, s1 - s0); void dTop;
  });
  C.plug.rotation.z = -0.9 * turn; C.key.rotation.z = -0.9 * turn;
};

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const B = (m: THREE.Material, a: V3, b: V3, s = 2.2) => add(block(m, a, b, s));
  B(M.soil, [0, -5, -60], [90, -0.2, 60], 3); B(M.sand, [0, -0.2, -60], [90, 0, 60], 3);
  // the house front: wall with a doorway, lintel, parapet; the dark interior; the door (hinged at z -0.95)
  B(M.mud, [WX, 0, -6], [WX + 0.55, 3.2, -0.95], 2); B(M.mud, [WX, 0, 0.95], [WX + 0.55, 3.2, 5], 2); B(M.mud, [WX, 2.3, -0.95], [WX + 0.55, 3.2, 0.95], 2);
  B(M.trunk, [WX - 0.04, 2.3, -1.1], [WX + 0.1, 2.46, 1.1], 1); B(M.mud, [WX, 3.2, -6], [WX + 0.55, 3.6, 5], 2);
  // the room behind the door (hollow, so the door can swing in): floor, back wall, ceiling
  B(M.floor, [WX, -0.02, -6], [WX + 5, 0.01, 5], 2); B(M.mud, [WX + 4.6, 0, -6], [WX + 5, 3.2, 5], 2);
  B(M.mud, [WX + 0.55, 0, -6], [WX + 5, 3.2, -5.6], 2); B(M.mud, [WX + 0.55, 0, 4.6], [WX + 5, 3.2, 5], 2);   // open-air courtyard: the sun lights it
  const door = add(new THREE.Group()); door.position.set(WX + 0.05, 0, -0.95);
  door.add(block(M.door, [0, 0, 0], [0.08, 2.28, 1.88], 1)); for (const y of [0.4, 1.9]) door.add(block(M.staple, [-0.02, y, 0.05], [0.0, y + 0.12, 1.83], 1));
  for (const z of [1.2, 1.62]) { door.add(block(M.staple, [-0.155, BY1 + 0.005, z], [-0.02, BY1 + 0.03, z + 0.08], 1)); door.add(block(M.staple, [-0.155, BY0 - 0.03, z], [-0.02, BY0 - 0.005, z + 0.08], 1)); door.add(block(M.staple, [-0.16, BY0 - 0.03, z], [-0.14, BY1 + 0.03, z + 0.08], 1)); }
  const ring = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14).rotateY(Math.PI / 2), M.staple, [-0.02, 1.0, 1.5]); door.add(ring);
  const lock = makeLock(M); add(lock.g);
  // the rope fail: a peg in the wall, the rope to the door ring
  const peg = add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8).rotateZ(Math.PI / 2), M.staple, [WX - 0.06, 1.0, 1.35]));
  // the guard's stool, palms, a pyramid
  const stool = add(new THREE.Group()); stool.position.set(0.9, 0, -1.8); stool.add(block(M.stool, [-0.22, 0.4, -0.22], [0.22, 0.46, 0.22], 1)); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) stool.add(block(M.stool, [x - 0.025, 0, z - 0.025], [x + 0.025, 0.4, z + 0.025], 1));
  for (const [x, z] of [[6, -9], [9, 7], [5, 12], [12, -16], [7, -24]]) { add(mesh(new THREE.CylinderGeometry(0.15, 0.22, 6, 8), M.trunk, [x, 3, z])); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.ConeGeometry(0.4, 2.6, 4), M.palm, [x, 6, z]); l.rotation.set(1.2, (i / 7) * Math.PI * 2, 0); l.translateY(1.2); add(l); } }
  add(mesh(new THREE.ConeGeometry(42, 46, 4).rotateY(Math.PI / 4), M.pyr, [140, 23, -60]));
  // the rock fail: a small house in section (wall along x at z -14 with a doorway x 1.2..2.3), roof slab, the rock inside
  const RZ = -14; B(M.mud, [0, 0, RZ - 0.4], [1.2, 2.8, RZ], 2); B(M.mud, [2.3, 0, RZ - 0.4], [8, 2.8, RZ], 2); B(M.mud, [1.2, 2.2, RZ - 0.4], [2.3, 2.8, RZ], 2);
  B(M.mudCut, [-0.01, 0, RZ - 0.4], [0.01, 2.8, RZ], 1); B(M.mud, [0, 2.8, RZ - 0.4], [8, 3.1, RZ + 5.6], 2); B(M.mudCut, [-0.01, 2.8, RZ - 0.4], [0.01, 3.1, RZ + 5.6], 1);
  B(M.mud, [0, 0, RZ + 5.2], [8, 2.8, RZ + 5.6], 2); B(M.mud, [7.6, 0, RZ], [8, 2.8, RZ + 5.2], 2); B(M.floor, [0, 0.0, RZ], [7.6, 0.04, RZ + 5.2], 2);
  const rdoor = add(block(M.door, [1.25, 0, RZ - 0.12], [2.25, 2.15, RZ - 0.05], 1));
  const rock = add(mesh(new THREE.DodecahedronGeometry(0.5, 1), M.rock));
  // the modern door (twist): white door in a plaster wall, a cylinder lock, a plant
  // the modern front door, cut in section at x = 0 through the lock cylinder (door leaf along x, thickness along z MZ..MZ+0.36)
  const CY = 1.0, D0 = MZ + 0.01, D1 = MZ + 0.35;
  B(M.floor, [0, 0, D0], [0.95, CY - 0.1, D1], 1); B(M.floor, [0, CY + 0.25, D0], [0.95, 2.1, D1], 1); B(M.floor, [0.07, CY - 0.1, D0], [0.95, CY + 0.25, D1], 1);
  B(M.white, [0, 0, MZ - 0.01], [0.95, 2.1, D0], 1); B(M.white, [0, 0, D1], [0.95, 2.1, MZ + 0.37], 1);
  B(M.modWall, [0.95, 0, MZ - 0.3], [1.15, 2.3, MZ + 0.66], 1); B(M.modWall, [1.15, 0, MZ - 4], [1.5, 3, MZ + 4], 2); B(M.white, [-0.3, 2.1, MZ - 0.3], [1.15, 2.3, MZ + 0.66], 1);
  for (const z of [MZ - 0.03, MZ + 0.39]) { add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24).rotateX(Math.PI / 2), M.steel, [0.0, CY, z])); add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 24).rotateX(Math.PI / 2), M.steel, [0.0, CY - 0.24, z]));
    add(mesh(new THREE.BoxGeometry(0.4, 0.035, 0.035), M.steel, [0.18, CY - 0.24, z + (z < MZ ? -0.05 : 0.05)])); }
  const cyl = makeCylinder(M); cyl.g.position.set(0, CY, MZ); add(cyl.g);
  return { door, lock, peg, stool, rock, rdoor, cyl };
};

// ---------------- shots ----------------
const LK = (a: number, b: number, d0: number, d1: number, z = 0.98, y = 1.36, yaw0 = -5, yaw1 = 0): Shot["cam"] => side(a, b, { x: 1.36, z, y, d: d0, h: 0.0, yaw: yaw0 }, { x: 1.36, z, y, d: d1, h: 0.0, yaw: yaw1 });
const shots: Shot[] = [
  { at: T.q, cam: side(T.q, T.rope, { x: 1.2, z: -0.6, y: 1.7, d: 11, h: 0.8, yaw: -24 }, { x: 1.2, z: -0.6, y: 1.7, d: 9.5, h: 0.8, yaw: -16 }) },
  { at: T.rope, cam: side(T.rope, T.rock, { x: 1.2, z: 0.6, y: 1.3, d: 5.2, h: 0.2, yaw: -18 }, { x: 1.2, z: 0.6, y: 1.3, d: 4.6, h: 0.2, yaw: -10 }) },
  { at: T.rock, cam: side(T.rock, T.guard, { x: 1.8, z: -13.6, y: 1.4, d: 9.5, h: 0.6, yaw: -10 }, { x: 1.8, z: -13.8, y: 1.4, d: 8.8, h: 0.6, yaw: -4 }) },
  { at: T.guard, cam: side(T.guard, T.built, { x: 1.2, z: -0.5, y: 1.3, d: 6.6, h: 0.4, yaw: -20 }, { x: 1.2, z: -0.5, y: 1.3, d: 5.8, h: 0.4, yaw: -12 }) },
  { at: T.built, cam: LK(T.built, T.bolt, 3.6, 3.0, 0.92, 1.42) },
  { at: T.bolt, cam: side(T.bolt, T.frame, { x: 1.36, z: 0.55, y: 1.42, d: 4.2, h: 0.1, yaw: -6 }, { x: 1.36, z: 0.7, y: 1.4, d: 3.7, h: 0.1, yaw: -2 }) },
  { at: T.frame, cam: LK(T.frame, T.stuck, 1.9, 1.6, 1.15, 1.42) },
  { at: T.stuck, cam: LK(T.stuck, T.key, 2.6, 2.4, 0.95, 1.38) },
  { at: T.key, cam: side(T.key, T.push, { x: 1.36, z: 0.3, y: 1.38, d: 3.4, h: 0.1, yaw: -6 }, { x: 1.36, z: 0.45, y: 1.36, d: 3.0, h: 0.1, yaw: -2 }) },
  { at: T.push, cam: LK(T.push, T.free, 2.1, 1.8, 1.08, 1.38) },
  { at: T.free, cam: side(T.free, T.wrong, { x: 1.3, z: 0.3, y: 1.3, d: 6.0, h: 0.2, yaw: -16 }, { x: 1.3, z: 0.1, y: 1.3, d: 6.8, h: 0.2, yaw: -10 }) },
  { at: T.wrong, cam: LK(T.wrong, T.today, 2.4, 2.1, 1.05, 1.38) },
  { at: T.today, cam: side(T.today, T.end, { x: 0.0, z: MZ + 0.1, y: 1.22, d: 2.4, h: 0.05, yaw: -12 }, { x: 0.0, z: MZ + 0.14, y: 1.16, d: 1.6, h: 0.02, yaw: -4 }) },
];
shots.sort((a, b) => a.at - b.at);
// frame 1: the whole action in one section shot with the owner in frame: key in, pins pop, bolt slides, door swings (by ~1.5 s)
const OPEN = (f: number): Cam => f < T.open2 ? side(0, T.open2, { x: 1.36, z: 0.3, y: 1.5, d: 6.6, h: 0.3, yaw: -30 }, { x: 1.36, z: 0.3, y: 1.5, d: 6.2, h: 0.3, yaw: -24 })(f)
  : side(T.open2, T.q, { x: 1.2, z: 0.2, y: 1.3, d: 6.2, h: 0.3, yaw: -18 }, { x: 1.2, z: 0.0, y: 1.3, d: 6.8, h: 0.3, yaw: -12 })(f);
export const EL_CUTS = () => [...new Set([0, T.open2, ...shots.map((s) => s.at)])].sort((a, b) => a - b);

// ---------------- the stage ----------------
export class EgyptLockStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>;
  constructor() {
    super({ skyTop: "#3a8ae0", skyHor: "#f6e6c8", sun: [-14, 26, -18], shadow: 16, sunI: 3.0 });
    this.H = build(this.M, this.root); this.groundPlane("#3a2c20", 80, -5);
  }
  pose(f: number): Cam {
    this.reset();
    const H = this.H, M = this.M, act = this.act.bind(this);
    const si = shotAt(shots, f), cam = f < T.q ? OPEN(f) : shots[si].cam(f), c0 = f < T.q ? OPEN(f < T.open2 ? 0 : T.open2) : shots[si].cam(shots[si].at);
    this.sun.target.position.set(c0.look[0], 0, c0.look[2]); this.sun.position.set(c0.look[0] - 14, 26, c0.look[2] - 18);
    // ---- the lock ----
    const s = lockAt(f); H.lock.g.visible = s !== null;
    if (s) poseLock(H.lock, s);
    H.door.rotation.y = (s?.door ?? (f >= T.guard && f < T.built ? 0.9 * E(f, T.asleep + 30, T.built - 8) : 0)) * 1.4;
    // the bolt rides on the door when it swings: hide the lock box's bolt during the swing (it is withdrawn onto the door)
    if (s) { const ry = H.door.rotation.y, hx = WX + 0.05, hz = -0.95, c = Math.cos(ry), sn = Math.sin(ry);
      const ride = (o: THREE.Object3D, z0: number, y0: number) => { const px = -hx, pz = z0 - hz; o.rotation.y = ry; o.position.set(c * px + sn * pz + hx, y0, -sn * px + c * pz + hz); };
      if (s.door > 0.001) { ride(H.lock.bolt, s.b, 0); if (s.key !== null) ride(s.pegs.length !== 4 ? H.lock.bad : H.lock.key, s.key, 0.06 * s.kl); }
      else { H.lock.bolt.rotation.y = 0; H.lock.key.rotation.y = 0; H.lock.bad.rotation.y = 0; } }
    // labels
    const kz = s?.key ?? 0, L = [
      { t: "BOLT", col: "#ff8a2a", at: T.boltW, m: [M.bolt, M.boltCut], p: [1.33, 1.2, 0.45 + (s?.b ?? 0)] as V3, off: [-120, 230] as [number, number], to: T.stuck },
      { t: "PINS", col: "#3ad0ff", at: T.pins, m: [M.pins], p: [1.34, 1.5, PZ[1]] as V3, off: [-230, -200] as [number, number], to: T.stuck },
      { t: "KEY", col: "#ffd23a", at: T.keyW, m: [M.key], p: [1.34, 1.18, kz - 0.5] as V3, off: [-60, 260] as [number, number], to: T.free }];
    L.forEach((l) => { const on = f >= l.at && f < l.to, cur = on && f < l.at + 40;
      lightUp(l.m, l.col, on ? (cur ? 0.55 + 0.25 * Math.sin((f - l.at) * 0.35) : 0.22) : 0);
      if (on) this.labels.push({ t: l.t, col: l.col, p: l.p, a: E(f, l.at, l.at + 8), off: l.off }); });
    if (f >= T.pegs && f < T.free) { lightUp(M.key, "#ffd23a", 0.4 + 0.3 * Math.sin(f * 0.4)); lightUp(M.pins, "#3ad0ff", 0.4 + 0.3 * Math.sin(f * 0.4)); }
    if (f >= T.drop && f < T.drop + 20) for (let i = 0; i < 4; i++) this.impact(f, "pin" + i, T.drop + 7, [1.33, PIN_LO, PZ[i]], "#ffe8b0", 0.08);

    // ---- people ----
    const keyHand = s && s.key !== null;
    if (f < T.open2) { const kz = s?.key ?? KEY_IN; act("own", OWN, [0.95, 0, cl(kz - KEY_L - 0.72, -1.0, -0.79)], 0, "stand", f * 0.3, { face: f > 36 ? "grin" : "calm", armR: -1.15, armL: -0.1 }); }
    if (f < T.q && f >= T.open2) act("own", OWN, [0.75, 0, -0.1], 0.2, "point", f * 0.3, { face: "grin", armR: -1.4 });
    if (f >= T.q && f < T.rope) act("own", OWN, [0.85, 0, -0.3], FACE + 0.6, "stand", f * 0.3, { face: "frown", armR: -2.6, armL: -0.2 });
    // fail 1: rope from the ring to a peg; the thief cuts it
    const ropeOn = f >= T.rope && f < T.rock;
    if (ropeOn) {
      const cut = f >= T.cut + 4, ra = this.prop("ropeA", () => mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), M.rope)), rb = this.prop("ropeB", () => mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), M.rope));
      const ringP: V3 = [WX - 0.02, 1.0, 0.55], pegP: V3 = [WX - 0.12, 1.0, 1.35], mid: V3 = [WX - 0.1, 0.97, 0.95];
      if (!cut) { rodTo(ra, ringP, mid); rodTo(rb, mid, pegP); } else { rodTo(ra, ringP, [WX - 0.06, 0.72, 0.6]); rodTo(rb, pegP, [WX - 0.12, 0.7, 1.32]); }
      const w = cl((f - T.rope) / (T.cut - T.rope - 4));
      act("thief", THIEF, [lerp(-0.6, 0.75, w), 0, lerp(3.2, 1.2, w)], w < 1 ? -Math.PI / 2 - 0.4 : FACE + Math.PI + 0.2, w < 1 ? "walk" : cut ? "cheer" : "point", f * 0.4, { face: cut ? "grin" : "calm", armR: !cut && w >= 1 ? -1.3 : undefined, held: "saw" });
      if (cut) { H.door.rotation.y = 0.9 * E(f, T.cut + 14, T.cut + 30); }
    }
    H.peg.visible = ropeOn;
    // fail 2: the rock (section house): inside he rolls it to the door; outside, he can't
    H.rock.visible = f >= T.rock && f < T.guard;
    if (f >= T.rock && f < T.guard) {
      const out = f >= T.outside, k = E(f, T.rock + 8, T.outside - 8), RZ = -14;
      H.rock.position.set(1.8, 0.5, out ? RZ + 2.0 : lerp(RZ + 2.6, RZ + 0.55, k)); H.rock.rotation.x = out ? 0 : -k * 4;
      if (!out) act("rk", OWN, [1.8, 0, lerp(RZ + 3.4, RZ + 1.4, k)], Math.PI, "dig", f * 0.3, { face: k < 1 ? "frown" : "grin", pitch: 0.2 });
      else act("rk", OWN, [1.8, 0, RZ - 1.2], 0, f < T.outside + 14 ? "walk" : "shock", f * 0.4, { face: "o", held: f < T.outside + 14 ? "basket" : undefined });
      H.rdoor.visible = true;
    }
    // fail 3: the guard on his stool falls asleep; a thief tiptoes in
    if (f >= T.guard && f < T.built) {
      const sleep = E(f, T.asleep, T.asleep + 14);
      act("guard", GUARD, [0.9, 0, -1.8], FACE + 0.9, "sit", f * 0.3, { face: sleep > 0.5 ? "calm" : "calm", held: "spear", pitch: 0.35 * sleep });
      const g0 = H.stool; g0.visible = true;
      if (sleep > 0.5) { const fig = this.figs.get("guard")!.fig; (fig.userData.parts.eyes as THREE.Group[]).forEach((e) => (e.scale.y = 0.1)); }
      const w = cl((f - T.asleep - 10) / 40), z = lerp(3.2, 0.2, w);
      if (f > T.asleep + 10) act("thief", THIEF, [lerp(0.3, 1.0, w), 0, z], w < 1 ? -Math.PI : -Math.PI / 2 + Math.PI, w < 1 ? "walk" : "stand", f * 0.25, { face: "grin", held: "pot" });
    }
    H.stool.visible = f >= T.guard && f < T.built;
    // the free / door shot: the owner opens up
    if (f >= T.free && f < T.wrong) act("own", OWN, [0.75, 0, -0.6], 0.3, "point", f * 0.3, { face: "grin", armR: -1.3 });
    // the twist: modern person at a modern door, then the cylinder in cutaway (key goes in, pins line up, it turns)
    const C = H.cyl; C.g.visible = f >= T.today;
    if (f >= T.today) {
      const ins = f < T.now ? E(f, T.today + 6, T.now - 6) : 1, turn = f >= T.now ? E(f, T.now + 6, T.now + 18) : 0;
      poseCylinder(C, ins, turn);
      lightUp([M.brass, M.driver], "#ffd23a", f >= T.now && f < T.now + 10 ? 0.4 * hump(f, T.now, T.now + 10) : 0);
      { const g = C.g.position; this.labels.push({ t: "PINS", col: "#3ad0ff", p: [g.x, g.y + 0.13, g.z + 0.16], a: E(f, T.today + 30, T.today + 38), off: [-230, -260] });
        this.labels.push({ t: "KEY", col: "#ffd23a", p: [g.x, g.y - 0.02, g.z - 0.12], a: E(f, T.today + 10, T.today + 18), off: [-60, 250] }); }
    }
    void keyHand; void mesh; void std;
    this.finish();
    return cam;
  }
}
