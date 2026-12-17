// History Reloaded "How to make a sword from rocks" (16.12.2026): copies the METHOD of the 11M sugarcane-press reel. One continuous
// chain at one dusk workshop, a visible change every 3-4 s, every new part stays (campfire -> clay chimney -> goatskin bag -> foot
// bellows -> slag -> bloom -> stone anvil -> folded bar -> sword -> water trough). Close, always-moving camera with a cut every
// ~1-1.3 s. Satisfying glow: coals orange -> white, flames up the chimney, glowing slag, sparks on every hammer hit, steam on the
// quench. Fails by action only (no red X): the weak fire does nothing, the hot-but-not-enough furnace, tired arms + sagging bag,
// the sword bends on a post. One label (BLOOMERY). End: a wide reveal of the whole workshop + "ONE FAILURE AT A TIME".
import * as THREE from "three";
import words from "../../../data/hr_iron_sword_words.json";
import { C, M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, rodTo, hash, V3, Cam, Word, MAN, pop, win } from "./buildkit";
import { HRStage, Figure } from "./hrkit";
import { noiseTex, woodTex } from "./hrworld";

export const ISW = words.words as Word[];
export const IS_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(ISW, IS_FRAMES);
export const T = {
  raid: 0, q: sw(0, "all"), rocks: sw(0, "all"), fire: s(1), weak: sw(1, "weak"), clay: sw(1, "clay"), roar: sw(1, "roar"), bloom: sw(1, "roar") + 6,
  still: s(2), bag: sw(2, "goatskin"), white: sw(2, "white"),
  arms: s(3), plank: sw(3, "plank"), feet: sw(3, "feet"),
  slag: s(4), spongy: sw(4, "spongy"), drag: sw(4, "drag"), hammer: sw(4, "hammer"),
  sparks: s(5), squeeze: sw(5, "squeezes"), days2: s(6),
  fold: s(7), flat: sw(7, "flat"), again: sw(7, "again"), long: sw(7, "long"),
  bends: s(8), plunge: sw(8, "plunge"), hiss: s(9), glass: sw(9, "glass"),
  day3: s(10), come: s(11), hold: s(12), congrats: s(10), end: IS_FRAMES,
};
const HIT_BEND = () => T.bends + 16;
export const IS_FAILS = () => [T.weak + 10, T.still + 14, T.arms + 16, HIT_BEND()];
export const IS_KEYS = ["raiders", "burn", "village", "three", "days,", "rocks.", "two", "days", "left.", "day", "three.", "hill.", "holding", "rocks", "campfire", "furnace", "weak", "clay", "chimney", "roar", "bloomery.", "bloomery", "hot", "air", "goatskin", "white.", "white",
  "arms", "plank", "feet.", "feet", "slag", "spongy", "hammer", "stone.", "sparks", "squeezes", "fold", "flat,", "flat", "again,", "sharp.", "bends", "water.", "hisses,", "glass.", "sword"];
export const isTags = () => [
  { a: 0, b: T.rocks, text: "3 DAYS", col: "#ff5a3a", size: 150, stamp: true },
  { a: T.days2, b: T.fold, text: "2 DAYS LEFT", col: "#ffd21e", size: 110, stamp: true },
  { a: T.day3, b: T.come + 10, text: "DAY 3", col: "#ff5a3a", size: 130, stamp: true },
  { a: T.hold + 30, b: T.end, text: "ONE FAILURE AT A TIME", col: "#ffd21e", size: 60, stamp: false },
];
// the raiders: a row of torch-carrying silhouettes on a ridge to the east (+x), far away only
const RIDGE_X = 44, RIDGE_TOP = 7;
const ridgeY = (x: number) => -10 + (RIDGE_TOP + 10) * Math.sqrt(Math.max(0, 1 - ((x - RIDGE_X) / 18) ** 2));
const raiderX = (f: number, i: number) => (f < T.come ? RIDGE_X + 0.6 * hash(i) : RIDGE_X + 0.6 * hash(i) - 7 * E(f, T.come, T.end + 40) - 0.6 * hash(i * 3) * E(f, T.come, T.end));

// ---------------- layout (metres) ----------------
const TAP: V3 = [-0.57, 0.17, 0];                     // the tap hole (front, -x)
const TUY: V3 = [0, 0.22, -0.57];                     // the air hole (back left, -z)
const ANV: V3 = [-1.95, 0.62, 1.15];                  // the top of the stone anvil
const POST: V3 = [-3.0, 0, -0.35];
const TRO: V3 = [-2.15, 0, -1.75];                    // the water trough (centre at ground)
const BAG1: V3 = [-0.15, 0, -1.55], BAG2: V3 = [0.55, 0, -1.55];
const CH_H = 1.7;
const V0: V3 = [-4.4, 0, 7.3];                        // the villager at the edge of the village (opening + end)
const ROCKP: V3 = [-1.05, 0, -0.75];                  // the pile of red rocks by the campfire
const HUTS: [number, number, number][] = [[-3.87, 4.64, 0.85], [-2.71, 9.23, 0.9], [0.6, 4.11, 0.9], [2.26, 8.72, 1.0], [-8.6, 4.5, 1.0], [-10, 10, 1.05], [-6.5, 12.5, 0.9]];
const VILL = MAN(3, { tunic: "#7a4a2a", legs: "#3a2a1e" });
const DUSK = { top: "#1a2045", hor: "#e07a3c" };

// heat of the furnace 0..1 (0.3 = dull red campfire rocks, 1 = white)
const heat = (f: number) => {
  let h = 0.3;
  h = lerp(h, 0.55, E(f, T.roar - 6, T.roar + 14));
  h = lerp(h, 0.85, E(f, T.bag + 10, T.bag + 40)); h = lerp(h, 1, E(f, T.white - 4, T.white + 10));
  h = lerp(h, 0.55, E(f, T.arms + 6, T.arms + 30)); h = lerp(h, 1, E(f, T.feet - 4, T.feet + 16));
  return h;
};
const hotCol = (h: number) => { const a = new THREE.Color("#5a1a08"), b = new THREE.Color("#e2400c"), c = new THREE.Color("#ff8a1e"), d = new THREE.Color("#fff3d2");
  return h < 0.3 ? a.lerp(b, h / 0.3) : h < 0.65 ? b.lerp(c, (h - 0.3) / 0.35) : c.lerp(d, (h - 0.65) / 0.35); };
// hand bag pumping speed (1 = full), sags when the arms give out
const L3h = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const handPump = (f: number) => (f < T.bag || f >= T.plank + 6 ? 0 : 1 - 0.8 * E(f, T.arms + 4, T.arms + 34));
const feetOn = (f: number) => f >= T.plank + 10;

// hammer hits (frames)
const hits = () => {
  const L: number[] = [];
  for (let t = T.hammer + 10; t < T.fold - 2; t += 12) L.push(t);
  for (let t = T.flat + 2; t < T.again; t += 8) L.push(t);
  for (let t = T.again + 14; t < T.long + 4; t += 9) L.push(t);
  for (let t = T.long + 6; t < T.bends - 4; t += 10) L.push(t);
  return L;
};
const nHits = (f: number, a: number, b: number) => hits().filter((t) => t >= a && t < b && t <= f).length;

// the bloom path: half out of the tap hole -> dragged to the anvil
const BLOOM_OUT: V3 = [-0.78, 0.16, 0.05];
const bloomAt = (f: number): V3 => { const k = E(f, T.drag + 2, T.drag + 24); const p: V3 = [lerp(BLOOM_OUT[0], ANV[0], k), lerp(BLOOM_OUT[1], ANV[1] + 0.09, k) + 0.5 * Math.sin(Math.PI * k), lerp(BLOOM_OUT[2], ANV[2], k)];
  if (f < T.spongy + 4) p[0] = lerp(TAP[0] + 0.1, BLOOM_OUT[0], E(f, T.spongy - 8, T.spongy + 4)); return p; };

// the sword when it lies on the anvil (when held, it sits in the villager's right hand)
const swordAt = (f: number) => {
  if (f < T.bends) return { p: [ANV[0] - 0.1, ANV[1] + 0.012, ANV[2]] as V3, r: [0, 0, -Math.PI / 2] as V3, held: false };
  if (f < T.congrats) return { p: [0, 0, 0] as V3, r: [0, 0, 0] as V3, held: true };
  if (f < T.hold) return { p: [ANV[0] + 0.25, ANV[1] + 0.012, ANV[2] - 0.05] as V3, r: [0, 0.3, -Math.PI / 2] as V3, held: false };
  return { p: [0, 0, 0] as V3, r: [0, 0, 0] as V3, held: true };
};
// the held sword: right arm angle, blade angle in the hand (beta), blade roll (flat to the side = PI/2)
const swordGrip = (f: number) => {
  if (f < T.plunge) { const k = E(f, T.bends + 2, HIT_BEND()), rec = E(f, HIT_BEND() + 10, HIT_BEND() + 24);
    return { a: lerp(-2.6, -1.0, k) - 0.35 * rec, beta: 1.2, roll: Math.PI / 2 }; }
  if (f < T.congrats) { const dn = E(f, T.plunge + 8, T.plunge + 18), up = E(f, T.glass - 16, T.glass - 2);
    return { a: lerp(lerp(-1.6, -0.9, dn), -1.6, up), beta: lerp(2.67, 0.9, up), roll: Math.PI / 2 }; }
  return { a: -2.6 + 0.04 * Math.sin(f * 0.1), beta: 1.23, roll: 0 };
};
const swordHeat = (f: number) => {
  if (f < T.bends) return lerp(0.95, 0.7, E(f, T.long, T.bends));
  if (f < T.plunge - 4) return 0;
  return f < T.plunge + 16 ? 0.85 : lerp(0.85, 0, E(f, T.plunge + 16, T.hiss + 16));
};
const bendAmt = (f: number) => (f >= HIT_BEND() && f < T.plunge - 2 ? E(f, HIT_BEND(), HIT_BEND() + 6) : 0);
// three red rocks are thrown into the campfire: release frames
const THROWS = () => [0, 1, 2].map((i) => T.fire + 10 + i * 30);
const throwA = (f: number) => {
  for (const t0 of THROWS()) if (f >= t0 - 14 && f < t0 + 12) return f < t0 - 4 ? lerp(-0.3, 1.0, E(f, t0 - 14, t0 - 6)) : f < t0 ? lerp(1.0, -2.2, E(f, t0 - 4, t0)) : lerp(-2.2, -0.3, E(f, t0, t0 + 12));
  return -0.3;
};

// ---------------- camera: steady shots; it moves only to reveal a change or follow an action; cut only on a new event ----------------
type Shot = { t: number; a: O; b?: O; trk?: (st: SwordStage, f: number) => V3 };
const PL = (pos: V3, look: V3, fov = 40): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const o = (c: V3, d: number, el: number, az: number, fov = 40): O => ({ c, d, el, az, fov });
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  // 1. the village at dusk, one villager from behind, the raiders' torches on the far hill
  { t: 0, a: PL([V0[0] - 3.6, 1.35, V0[2] + 0.25], [20, 3.4, 3.6], 50), b: PL([V0[0] - 3.2, 1.35, V0[2] + 0.22], [20, 3.4, 3.6], 48) },
  // 2. he kneels at a pile of red rocks; 3. close on the hand holding one
  { t: T.rocks, a: o([ROCKP[0] - 0.35, 0.55, ROCKP[2]], 3.3, 16, 140), b: o([ROCKP[0] - 0.35, 0.52, ROCKP[2]], 3.0, 15, 140) },
  { t: T.rocks + 26, a: o([0, 0, 0], 1.2, 8, 150, 36), b: o([0, 0, 0], 1.0, 8, 150, 36), trk: (st) => st.handW },
  // 4. side view: three rocks thrown into the campfire
  { t: T.fire, a: o([-0.75, 0.85, -0.3], 5.4, 8, -90), b: o([-0.75, 0.85, -0.3], 5.1, 8, -90) },
  // 5. the weak fire (he waits behind it)
  { t: T.weak, a: o([-0.6, 0.75, -0.25], 3.7, 10, 172), b: o([-0.6, 0.75, -0.25], 3.4, 10, 172) },
  // 6. the clay chimney grows course by course while he pats it on
  { t: T.clay, a: o([-0.45, 0.9, 0.25], 5.2, 8, -40), b: o([-0.45, 0.95, 0.25], 4.9, 8, -40) },
  // 7. the flames roar up: tilt up with them
  { t: T.roar, a: o([0, 0.9, 0], 4.8, 6, -25), b: o([0, 1.75, 0], 5.0, 10, -25) },
  // 8. still not hot enough
  { t: T.still, a: o([-0.6, 1.0, 0.4], 5.2, 8, -12), b: o([-0.6, 1.0, 0.4], 4.9, 8, -12) },
  // 9. he pumps the goatskin bag with his arms; 10. the coals turn white; 11. his arms give out
  { t: T.bag, a: o([-0.1, 0.7, -1.6], 3.6, 14, -10), b: o([-0.1, 0.7, -1.6], 3.3, 14, -10) },
  { t: T.white - 4, a: o(TAP, 1.25, 12, -8), b: o(TAP, 1.05, 12, -8) },
  { t: T.arms + 4, a: o([-0.15, 0.6, -1.9], 3.1, 14, 150), b: o([-0.15, 0.55, -1.9], 2.85, 14, 150) },
  // 12. two bags on a plank, pumped with his feet
  { t: T.plank, a: o([0.2, 1.0, -1.55], 4.5, 8, -84), b: o([0.2, 1.0, -1.55], 4.2, 8, -84) },
  // 13. slag pours out
  { t: T.slag, a: o([-1.0, 0.15, 0.25], 2.0, 22, -20), b: o([-1.0, 0.15, 0.25], 1.8, 22, -20) },
  // 14. he pulls the spongy lump out with tongs; 15. follow the drag to the stone
  { t: T.spongy - 6, a: o([-0.95, 0.45, -0.15], 2.9, 16, 70), b: o([-0.95, 0.45, -0.15], 2.6, 16, 70) },
  { t: T.drag, a: o([0, 0.3, 0], 3.7, 14, -60), b: o([0, 0.25, 0], 3.7, 14, -45), trk: (st) => st.bloomW },
  // 16. he hammers it on the stone; 17. sparks, the rock squeezes out; 18. two days left (wide)
  { t: T.hammer, a: o([ANV[0] + 0.35, 0.85, ANV[2]], 2.7, 10, 25), b: o([ANV[0] + 0.35, 0.85, ANV[2]], 2.5, 10, 25) },
  { t: T.sparks, a: o([ANV[0], ANV[1] + 0.05, ANV[2]], 1.3, 16, -5), b: o([ANV[0], ANV[1] + 0.05, ANV[2]], 1.12, 16, -5) },
  { t: T.days2, a: o([-1.0, 0.8, 0.45], 5.2, 12, 35), b: o([-1.0, 0.8, 0.45], 4.9, 12, 35) },
  // 19. fold, flatten; 20. fold again until it is long and sharp
  { t: T.fold, a: o([ANV[0], ANV[1] + 0.03, ANV[2]], 1.15, 34, -5), b: o([ANV[0], ANV[1] + 0.03, ANV[2]], 1.02, 34, -5) },
  { t: T.again, a: o([ANV[0] + 0.1, ANV[1] + 0.1, ANV[2]], 2.3, 14, -60), b: o([ANV[0] + 0.1, ANV[1] + 0.1, ANV[2]], 2.1, 14, -60) },
  // 21. it bends on the post
  { t: T.bends, a: o([POST[0] + 0.5, 1.0, POST[2]], 3.8, 5, -90), b: o([POST[0] + 0.5, 1.0, POST[2]], 3.5, 5, -90) },
  // 22. plunge into the water, it hisses; 23. hard as glass (close on the blade)
  { t: T.plunge, a: o([TRO[0] + 0.1, 0.8, TRO[2] + 0.25], 3.0, 10, -125), b: o([TRO[0] + 0.1, 0.8, TRO[2] + 0.25], 2.7, 10, -125) },
  { t: T.glass - 4, a: o([0, -0.15, 0], 2.7, 6, -25, 38), b: o([0, -0.15, 0], 2.4, 6, -32, 38), trk: (st) => st.bladeW },
  // 24. day three: the whole workshop; 25. the raiders come over the hill
  { t: T.day3, a: o([-1.2, 0.7, 0.4], 6.5, 16, -40), b: o([-1.2, 0.8, 0.4], 6.1, 15, -40) },
  { t: T.come, a: { c: [RIDGE_X - 2, RIDGE_TOP + 1, 0], d: 40, el: 4, az: -3, fov: 36 }, b: { c: [RIDGE_X - 4, RIDGE_TOP + 0.5, 0], d: 34, el: 4, az: -1, fov: 30 } },
  // 26. the villager holds up the sword, facing the torches (the opening frame again): pull back
  { t: T.hold, a: PL([V0[0] - 1.6, 1.7, V0[2] + 0.45], [20, 3.8, 3.6], 46), b: PL([V0[0] - 3.6, 1.4, V0[2] + 0.25], [20, 3.4, 3.6], 50) },
]);
export const IS_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (st: SwordStage, f: number): O => {
  const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const sh = S[i], t1 = i + 1 < S.length ? S[i + 1].t : IS_FRAMES, u = cl((f - sh.t) / Math.max(1, t1 - sh.t)), k = u * u * (3 - 2 * u);
  const m = sh.b ? mixO(sh.a, sh.b, k) : sh.a; if (!sh.trk) return m;
  const c = sh.trk(st, f); return { ...m, c: [c[0] + m.c[0], c[1] + m.c[1], c[2] + m.c[2]] };
};

// ---------------- the stage ----------------
export class SwordStage extends HRStage {
  P: Record<string, THREE.Object3D> = {};
  hot = M("#e2400c", 0.6, 1); slagM = M("#ff7a1a", 0.5, 2); bladeM = new THREE.MeshStandardMaterial({ color: "#9aa2ac", roughness: 0.35, metalness: 0.3 });
  barM = M("#ff7a1a", 0.5, 2); bloomM = new THREE.MeshStandardMaterial({ color: "#3a3430", roughness: 0.95, emissive: "#ff4a10", emissiveIntensity: 0.45 });
  fireL = new THREE.PointLight("#ff8a3a", 4, 10, 1.4); topL = new THREE.PointLight("#ff9a4a", 0, 7, 1.6); slagL = new THREE.PointLight("#ff7a1a", 0, 3, 1.6); swL = new THREE.PointLight("#ff7a1a", 0, 3, 1.6); keyL = new THREE.PointLight("#ffe2c0", 0, 6, 1.2); bagL = new THREE.PointLight("#ffb070", 0, 5, 1.3); bladeSegs: THREE.Group[] = [];
  drops: THREE.Mesh[] = []; raiders: THREE.Group[] = []; courses: THREE.Object3D[] = []; ore: THREE.Mesh[] = []; slag: THREE.Mesh[] = []; arms: THREE.Group[] = []; nArm = 0;
  bags: THREE.Group[] = []; boards: THREE.Mesh[] = [];
  bar!: THREE.Group; hinge!: THREE.Group; halfA!: THREE.Mesh; halfB!: THREE.Mesh; sword!: THREE.Group; tip!: THREE.Group; bloom!: THREE.Mesh;
  hammer!: THREE.Group; tongs: THREE.Mesh[] = []; chip!: THREE.Mesh; steamWater!: THREE.Mesh;
  rockM = new THREE.MeshStandardMaterial({ color: "#8a3420", roughness: 0.9 }); logM!: THREE.MeshStandardMaterial; stoneM!: THREE.MeshStandardMaterial;
  handW: V3 = [0, 0, 0]; bloomW: V3 = [0, 0, 0]; bladeW: V3 = [0, 0, 0]; tilt = 0; feetPh = 0; bagV = 1; hamLift = 0; hamTgt: V3 = [0, 0, 0];
  tools: Record<string, THREE.Object3D> = {}; fig?: Figure;

  constructor() {
    super({ skyTop: DUSK.top, skyHor: DUSK.hor, sun: [-30, 10, -24], shadow: 16, sunI: 1.3 });
    this.sun.color.set("#ffb27a"); this.hemi.color.set("#8a8fc8"); this.hemi.groundColor.set("#3a2a20"); this.hemi.intensity = 0.55; this.base.hemi = 0.55;
    [this.fireL, this.topL, this.slagL, this.swL, this.keyL, this.bagL].forEach((l) => this.scene.add(l)); this.fireL.position.set(-0.2, 0.5, 0);
    const R = this.root;
    // dirt ground, textured
    const gt = noiseTex(5, [104, 78, 56], 0.5); gt.repeat.set(60, 60);
    const g = mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshStandardMaterial({ color: "#ffffff", map: gt, roughness: 1 }), [0, 0, 0]); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true; R.add(g);
    // a darker work patch + scattered stones and grass tufts
    const wp = mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: "#5a4030", roughness: 1, map: noiseTex(9, [120, 96, 76], 0.6) }), [-1.2, 0.005, -0.2]); wp.rotation.x = -Math.PI / 2; wp.castShadow = false; R.add(wp);
    const stoneM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(3, [128, 124, 118], 0.55), roughness: 0.95 });
    for (let i = 0; i < 40; i++) { const a = hash(i * 2.3) * 6.28, r = 3 + 9 * hash(i * 4.1); const st = mesh(new THREE.DodecahedronGeometry(0.08 + 0.14 * hash(i), 0), stoneM, [-1 + r * Math.cos(a), 0.03, r * Math.sin(a)]); st.scale.y = 0.6; st.rotation.y = i; R.add(st); }
    const grassM = M("#4a5a2a", 1);
    for (let i = 0; i < 70; i++) { const a = hash(i * 7.1) * 6.28, r = 4.5 + 14 * hash(i * 3.3); const gg = mesh(new THREE.ConeGeometry(0.06, 0.28, 5), grassM, [-1 + r * Math.cos(a), 0.12, r * Math.sin(a)], false); gg.rotation.z = (hash(i) - 0.5) * 0.5; R.add(gg); }
    // dusk silhouettes: trees and low hills
    const treeM = M("#1c2418", 1), trunkM = M("#2a1c14", 1);
    for (let i = 0; i < 46; i++) { const a = hash(i * 9.7) * 6.28, r = 20 + 30 * hash(i * 5.9), x = r * Math.cos(a), z = r * Math.sin(a), s2 = 0.8 + 0.8 * hash(i * 2.2);
      if (x > 0 && Math.abs(z) < 0.5 * x) continue; const tg = new THREE.Group(); tg.position.set(x, 0, z); tg.scale.setScalar(s2); tg.add(mesh(cyl(0.18, 0.25, 2.4, 8), trunkM, [0, 1.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.6, 4.2, 9), treeM, [0, 4.2, 0])); tg.add(mesh(new THREE.ConeGeometry(1.25, 3.2, 9), treeM, [0, 5.8, 0])); R.add(tg); }
    const hillM = M("#2a2630", 1); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, h = mesh(new THREE.SphereGeometry(30, 24, 12), hillM, [110 * Math.cos(a), -18, 110 * Math.sin(a)], false); h.scale.set(1.6, 0.9, 1); R.add(h); }

    // ---- the ridge to the east and the raiders on it ----
    const ridge = mesh(new THREE.SphereGeometry(1, 40, 20), M("#1e1a22", 1), [RIDGE_X, -10, 0], false); ridge.scale.set(18, RIDGE_TOP + 10, 60); R.add(ridge);
    const rM = M("#0a080c", 1), flM = M("#ffb040", 0.5, 3);
    for (let i = 0; i < 30; i++) { const g = new THREE.Group(); g.add(mesh(cyl(0.22, 0.3, 1.3, 8), rM, [0, 0.95, 0], false)); g.add(mesh(new THREE.SphereGeometry(0.19, 10, 8), rM, [0, 1.75, 0], false));
      g.add(mesh(cyl(0.1, 0.1, 0.9, 6), rM, [-0.12, 0.45, 0.1], false)); g.add(mesh(cyl(0.1, 0.1, 0.9, 6), rM, [0.12, 0.45, -0.1], false));
      const st2 = mesh(cyl(0.035, 0.035, 1.3, 6), rM, [0.05, 1.6, 0.32], false); st2.rotation.x = 0.2; g.add(st2); g.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), flM, [0.05, 2.3, 0.45], false));
      g.scale.setScalar(1.25); R.add(g); this.raiders.push(g); }
    // ---- the campfire: a stone ring, logs, red rocks (ore) ----
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.28; const st = mesh(new THREE.DodecahedronGeometry(0.11, 0), stoneM, [0.62 * Math.cos(a), 0.07, 0.62 * Math.sin(a)]); st.rotation.set(i, i * 2, 0); R.add(st); }
    const logM = new THREE.MeshStandardMaterial({ color: "#5a3a22", map: woodTex(), roughness: 0.9 }), charM = M("#1a1210", 1); this.logM = logM; this.stoneM = stoneM;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + 0.3; const l = mesh(cyl(0.05, 0.06, 0.8, 8), i % 2 ? logM : charM, [0.12 * Math.cos(a), 0.12, 0.12 * Math.sin(a)]); l.rotation.set(Math.PI / 2 - 0.35, 0, 0); l.rotation.order = "YXZ"; l.rotation.y = a; R.add(l); }
    for (let i = 0; i < 16; i++) { const a = hash(i * 3.7) * 6.28, r = 0.36 * Math.sqrt(hash(i * 5.1)); const o = mesh(new THREE.DodecahedronGeometry(0.07 + 0.05 * hash(i * 2.9), 0), this.hot, [r * Math.cos(a), 0.08 + 0.06 * hash(i), r * Math.sin(a)]); o.rotation.set(i, i * 1.3, 0); R.add(o); this.ore.push(o); }
    for (let i = 0; i < 3; i++) { const d = mesh(new THREE.DodecahedronGeometry(0.075, 0), this.rockM); R.add(d); this.drops.push(d); }
    // the pile of red rocks next to the campfire
    for (let i = 0; i < 14; i++) { const a = hash(i * 6.1) * 6.28, r = 0.22 * Math.sqrt(hash(i * 2.7)), k = 1 - r / 0.3; const rk = mesh(new THREE.DodecahedronGeometry(0.06 + 0.04 * hash(i * 1.9), 0), this.rockM, [ROCKP[0] + r * Math.cos(a), 0.05 + 0.1 * k * hash(i * 4.4), ROCKP[2] + r * Math.sin(a)]); rk.rotation.set(i, i * 0.7, 0); R.add(rk); }
    // the village: round huts with thatched roofs and lit doors, north of the workshop
    const hutWall = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(13, [150, 112, 78], 0.45), roughness: 0.95 });
    const thatch = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(17, [128, 100, 56], 0.6), roughness: 1 }), doorM = M("#140c06", 1), winM = M("#ffb050", 0.6, 1.6);
    HUTS.forEach(([x, z, sc], i) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(sc); h.rotation.y = -0.9 + 0.5 * hash(i * 3.3); R.add(h);
      h.add(mesh(cyl(1.2, 1.25, 1.5, 22), hutWall, [0, 0.75, 0])); h.add(mesh(new THREE.ConeGeometry(1.7, 1.6, 22), thatch, [0, 2.25, 0])); h.add(mesh(cyl(1.27, 1.27, 0.08, 22), M("#5a4426", 1), [0, 1.48, 0]));
      h.add(mesh(box(0.6, 1.05, 0.12), doorM, [0, 0.52, 1.2])); h.add(mesh(box(0.46, 0.9, 0.04), winM, [0, 0.48, 1.27], false)); });
    // ---- the clay chimney: 6 courses, a tap hole at the front, an air hole at the back ----
    const clayM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(11, [178, 112, 66], 0.45), roughness: 0.95, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) { const y0 = (i * CH_H) / 6, r0 = lerp(0.6, 0.36, i / 6), r1 = lerp(0.6, 0.36, (i + 1) / 6), gr = this.grp(`c${i}`, [0, y0, 0]);
      gr.add(mesh(new THREE.CylinderGeometry(r1, r0, CH_H / 6, 28, 1, true), clayM, [0, CH_H / 12, 0])); gr.add(mesh(new THREE.CylinderGeometry(r1 - 0.09, r0 - 0.09, CH_H / 6, 28, 1, true), clayM, [0, CH_H / 12, 0]));
      const lip = mesh(new THREE.TorusGeometry(r1 - 0.045, 0.05, 8, 28), clayM, [0, CH_H / 6, 0]); lip.rotation.x = Math.PI / 2; gr.add(lip); this.courses.push(gr); }
    const holeM = M("#ff7a1a", 0.6, 2.5); const th = mesh(new THREE.CircleGeometry(0.11, 20), holeM, [TAP[0] - 0.035, TAP[1], TAP[2]], false); th.rotation.y = -Math.PI / 2; this.grp("taphole").add(th);
    // ---- the goatskin bag(s), the air pipe, the boards for the feet ----
    const hideM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(21, [214, 168, 112], 0.4), roughness: 0.75, emissive: "#3a2210", emissiveIntensity: 0.25 });
    [BAG1, BAG2].forEach((b, i) => { const gb = this.grp(`bag${i}`, b); const body = mesh(new THREE.SphereGeometry(0.3, 24, 16), hideM, [0, 0.22, 0]); body.scale.set(1.2, 0.7, 0.9); gb.add(body); body.name = "body";
      const nk = mesh(cyl(0.05, 0.09, 0.3, 12), hideM, [0, 0.2, 0.32]); nk.rotation.x = Math.PI / 2; gb.add(nk);
      this.bags.push(gb); });
    // the see-saw plank over both bags, on a log in the middle
    const sp = this.grp("seesaw", [(BAG1[0] + BAG2[0]) / 2, 0.36, BAG1[2]]); const pl = mesh(box(1.25, 0.05, 0.3), new THREE.MeshStandardMaterial({ color: "#c08a56", map: woodTex(), roughness: 0.8 }), [0, 0, 0]); sp.add(pl); this.boards.push(pl);
    const fl = mesh(cyl(0.1, 0.1, 0.4, 12), logM, [(BAG1[0] + BAG2[0]) / 2, 0.29, BAG1[2]]); fl.rotation.x = Math.PI / 2; this.grp("fulcrum").add(fl);
    const pipeM = M("#8a5a3a", 0.8); this.grp("pipe").add(rodTo(mesh(cyl(0.035, 0.035, 1, 10), pipeM), [BAG1[0], 0.2, BAG1[2] + 0.45], TUY));
    this.grp("pipe2").add(rodTo(mesh(cyl(0.035, 0.035, 1, 10), pipeM), [BAG2[0], 0.2, BAG2[2] + 0.45], [TUY[0] + 0.1, TUY[1], TUY[2]]));
    // ---- slag: glowing blobs along a run out of the tap hole ----
    for (let i = 0; i < 14; i++) { const u = i / 13; const b = mesh(new THREE.SphereGeometry(0.07 + 0.03 * hash(i), 12, 8), this.slagM, [lerp(TAP[0] - 0.08, -1.35, u), Math.max(0.025, TAP[1] - 0.9 * u) , lerp(0, 0.45, u * u) + 0.04 * Math.sin(i)], false); b.scale.y = 0.45; R.add(b); this.slag.push(b); }
    const pool = mesh(new THREE.CircleGeometry(0.3, 24), this.slagM, [-1.4, 0.012, 0.47], false); pool.rotation.x = -Math.PI / 2; this.grp("pool").add(pool);
    // ---- the stone anvil ----
    const an = this.grp("anvil"); const bo = mesh(new THREE.DodecahedronGeometry(0.5, 1), stoneM, [ANV[0], 0.28, ANV[2]]); bo.scale.set(1.0, 0.62, 0.8); an.add(bo);
    an.add(mesh(box(0.72, 0.1, 0.5), stoneM, [ANV[0], ANV[1] - 0.05, ANV[2]]));
    // ---- the bloom ----
    const bg = new THREE.IcosahedronGeometry(0.13, 3); const pa = bg.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i); v.multiplyScalar(0.8 + 0.4 * hash(Math.round(v.x * 400) * 1.3 + Math.round(v.y * 400) * 7.1 + Math.round(v.z * 400) * 3.7)); pa.setXYZ(i, v.x, v.y, v.z); } bg.computeVertexNormals(); bg.deleteAttribute("normal"); bg.computeVertexNormals();
    this.bloom = mesh(bg, [this.bloomM, this.barM][0], [0, 0, 0]); R.add(this.bloom);
    const spk = new THREE.Group(); this.bloom.add(spk); for (let i = 0; i < 18; i++) { const d = mesh(new THREE.SphereGeometry(0.018, 6, 4), this.barM, [0, 0, 0], false); const a = hash(i) * 6.28, b2 = hash(i * 3) * 3.14; d.position.set(0.12 * Math.sin(b2) * Math.cos(a), 0.12 * Math.cos(b2), 0.12 * Math.sin(b2) * Math.sin(a)); spk.add(d); }
    // ---- the bar that is folded ----
    this.bar = new THREE.Group(); R.add(this.bar);
    this.halfA = mesh(box(0.25, 0.035, 0.08), this.barM, [-0.125, 0, 0]); this.bar.add(this.halfA);
    this.hinge = new THREE.Group(); this.hinge.position.set(0, 0.0175, 0); this.bar.add(this.hinge);
    this.halfB = mesh(box(0.25, 0.035, 0.08), this.barM, [0.125, -0.0175, 0]); this.hinge.add(this.halfB);
    // ---- the sword (blade along +y from the guard; the tip half can bend) ----
    this.sword = new THREE.Group(); R.add(this.sword);
    const gripM = M("#4a2a18", 0.8), guardM = new THREE.MeshStandardMaterial({ color: "#5a5048", roughness: 0.5, metalness: 0.6 });
    this.sword.add(mesh(cyl(0.018, 0.02, 0.17, 10), gripM, [0, -0.1, 0])); this.sword.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), guardM, [0, -0.2, 0])); this.sword.add(mesh(box(0.2, 0.025, 0.035), guardM, [0, -0.005, 0]));
    this.sword.add(mesh(box(0.055, 0.18, 0.012), this.bladeM, [0, 0.09, 0]));
    let par: THREE.Object3D = this.sword; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(0, i === 0 ? 0.18 : 0.11, 0); par.add(g); g.add(mesh(box(0.054 - 0.0006 * i, 0.112, 0.012), this.bladeM, [0, 0.055, 0])); this.bladeSegs.push(g); par = g; }
    this.tip = new THREE.Group(); this.tip.position.set(0, 0.11, 0); par.add(this.tip);
    const tipS = new THREE.Shape(); tipS.moveTo(-0.0265, 0); tipS.lineTo(0.0265, 0); tipS.lineTo(0, 0.1); tipS.closePath();
    const tg2 = new THREE.ExtrudeGeometry(tipS, { depth: 0.011, bevelEnabled: false }); tg2.translate(0, 0, -0.0055); this.tip.add(mesh(tg2, this.bladeM, [0, 0, 0]));
    // ---- tools: hammer, tongs; the post; the water trough ----
    this.hammer = new THREE.Group(); R.add(this.hammer); this.hammer.add(mesh(cyl(0.017, 0.02, 0.42, 8), logM, [0.21, 0, 0]).rotateZ(Math.PI / 2)); this.hammer.add(mesh(new THREE.DodecahedronGeometry(0.075, 0), stoneM, [0, 0, 0]));
    const ironM = M("#2a2624", 0.6); for (let i = 0; i < 2; i++) { const t = mesh(cyl(0.012, 0.012, 1, 6), ironM); R.add(t); this.tongs.push(t); }
    const post = this.grp("post"); post.add(mesh(cyl(0.09, 0.1, 1.3, 12), logM, [POST[0], 0.65, POST[2]]));
    this.chip = mesh(box(0.05, 0.08, 0.04), logM, [0, 0, 0]); R.add(this.chip);
    const tr = this.grp("trough", TRO); const plankM = new THREE.MeshStandardMaterial({ color: "#7a5032", map: woodTex(), roughness: 0.85 });
    tr.add(mesh(box(1.3, 0.06, 0.5), plankM, [0, 0.05, 0])); tr.add(mesh(box(1.3, 0.42, 0.05), plankM, [0, 0.25, 0.25])); tr.add(mesh(box(1.3, 0.42, 0.05), plankM, [0, 0.25, -0.25])); tr.add(mesh(box(0.05, 0.42, 0.5), plankM, [0.65, 0.25, 0])); tr.add(mesh(box(0.05, 0.42, 0.5), plankM, [-0.65, 0.25, 0]));
    const wat = mesh(new THREE.PlaneGeometry(1.25, 0.45), new THREE.MeshStandardMaterial({ color: "#1e3a4a", roughness: 0.08, metalness: 0.3 }), [0, 0.4, 0], false); wat.rotation.x = -Math.PI / 2; tr.add(wat); this.steamWater = wat;
  }
  grp(k: string, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; this.root.add(g); return g; }
  part(k: string, f: number, t: number, len = 10) { const sc = pop(f, t, len); this.P[k].visible = sc > 0.001; this.P[k].scale.setScalar(Math.max(1e-3, sc)); return sc; }
  // ---------------- the villager: one person through the whole story ----------------
  wp(o: THREE.Object3D, l: V3 = [0, 0, 0]): V3 { const v = o.localToWorld(new THREE.Vector3(...l)); return [v.x, v.y, v.z]; }
  vill(p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string } = {}, pitch = 0): Figure {
    const fig = this.act("v", VILL, p, ry, pose, ph, { ...a, pitch }); fig.rotation.z = 0; this.fig = fig;
    if (!fig.userData.tools) this.makeTools(fig);
    fig.updateMatrixWorld(true); return fig;
  }
  makeTools(fig: Figure) {
    const P = fig.userData.parts as { hand: THREE.Group; elbL: THREE.Group }, hl = P.elbL.children.find((c) => c.type === "Group") as THREE.Group, ironM = M("#2a2624", 0.6);
    const ham = new THREE.Group(); const hh = mesh(cyl(0.017, 0.02, 0.44, 8), this.logM, [0, 0, 0.18]); hh.rotation.x = Math.PI / 2; ham.add(hh); ham.add(mesh(new THREE.DodecahedronGeometry(0.075, 0), this.stoneM, [0, 0, 0.42]));
    const tong = new THREE.Group(); for (const s of [-1, 1]) { const r = mesh(cyl(0.011, 0.011, 0.6, 6), ironM, [s * 0.016, 0, 0.27]); r.rotation.x = Math.PI / 2; tong.add(r); }
    const rock = new THREE.Group(); rock.add(mesh(new THREE.DodecahedronGeometry(0.07, 0), this.rockM, [0, -0.05, 0.05]));
    const rocksL = new THREE.Group(); rocksL.add(mesh(new THREE.DodecahedronGeometry(0.065, 0), this.rockM, [0, -0.05, 0.05])); rocksL.add(mesh(new THREE.DodecahedronGeometry(0.06, 0), this.rockM, [0.03, -0.02, 0.11]));
    P.hand.add(ham, tong, rock); hl.add(rocksL); this.tools = { ham, tong, rock, rocksL }; fig.userData.tools = true;
  }
  /** pick the arm angle (grid search) that brings the probe point to height y */
  solve(set: (a: number) => void, probe: () => V3, y: number, lo: number, hi: number, n = 24) {
    let best = lo, be = 1e9; for (let i = 0; i <= n; i++) { const a = lerp(lo, hi, i / n); set(a); const e = Math.abs(probe()[1] - y); if (e < be) { be = e; best = a; } } return best;
  }
  /** slide the figure on the ground so the probe point lands on the target (x, z) */
  fit(fig: Figure, probe: () => V3, tgt: V3) { const q = probe(); fig.position.x += tgt[0] - q[0]; fig.position.z += tgt[2] - q[2]; fig.updateMatrixWorld(true); return [fig.position.x, fig.position.y, fig.position.z] as V3; }

  villager(f: number) {
    if (!this.fig) this.vill(V0, 0, "stand", 0);
    const tl = this.tools; Object.values(tl).forEach((t) => (t.visible = false));
    const show = (k: string, b: number) => { const t = this.tools[k]; t.visible = true; t.rotation.x = b; return t; };
    const TH = THROWS(), P1: V3 = [-1.35, 0, -0.32], PI = Math.PI;
    let rel: V3 = [-1.0, 1.6, -0.32];
    if (f < T.rocks) this.vill(V0, PI / 2, "stand", f * 0.2);
    else if (f < T.fire) { // kneel at the pile, pick up a rock, hold it up
      const reach = 1 - E(f, T.rocks + 12, T.rocks + 30);
      this.vill([ROCKP[0] - 0.62, 0, ROCKP[2] - 0.05], PI / 2, "kneel", f * 0.2, { armR: lerp(-1.3, -0.25, reach), armL: -0.35 }, 0.32 * reach);
      if (f >= T.rocks + 10) show("rock", 0);
    } else if (f < T.weak) { // three throws into the campfire
      this.vill(P1, PI / 2, "stand", 0, { armR: -2.2, armL: -0.9 }); rel = this.wp(this.tools.rock, [0, -0.05, 0.05]);
      this.vill(P1, PI / 2, "stand", f * 0.2, { armR: throwA(f), armL: -0.9 });
      if (f < TH[0] || TH.some((t0) => f >= t0 - 22 && f < t0)) show("rock", 0);
      const left = TH.slice(1).filter((t0) => f < t0 - 22).length; if (left > 0) { show("rocksL", 0).children.forEach((c, i) => (c.visible = i < left)); }
    } else if (f < T.clay) this.vill(P1, PI / 2, "stand", f * 0.2, { face: "frown" });
    else if (f < T.roar) { // pat the clay on, course by course
      const tall = f >= T.clay + 6 + 3 * ((T.roar - T.clay - 4) / 6), pat = 0.2 * Math.sin(f * 0.7), b = tall ? -1.8 : -1.25;
      this.vill([-1.0, 0, 0.62], 2.13, tall ? "stand" : "kneel", f * 0.2, { armR: b + pat, armL: b - pat });
    } else if (f < T.bag) this.vill([-1.55, 0, 0.95], 2.12, "stand", f * 0.2, { face: f < T.still ? "smile" : "frown" });
    else if (f < T.plank) { // pump the bag with both arms; the arms give out
      const v = this.bagV, tired = E(f, T.arms + 6, T.arms + 30), a = lerp(lerp(-0.35, -0.95, v), -0.08, tired);
      this.vill([BAG1[0], 0, BAG1[2] - 0.66], 0, "kneel", f * 0.2, { armR: a, armL: a, face: tired > 0.3 ? "frown" : "calm" }, lerp(0.12 + 0.3 * (1 - v), 0.18, tired));
    } else if (f < T.plank + 10) this.vill([BAG1[0] - 0.85, 0, BAG1[2]], PI / 2, "stand", f * 0.2);
    else if (f < T.spongy - 8) { // on the see-saw, stepping with the feet
      const fig = this.vill([(BAG1[0] + BAG2[0]) / 2 + 0.12 * Math.cos(this.feetPh), this.P.seesaw.position.y + 0.03, BAG1[2]], PI, "walk", this.feetPh, { face: "smile" }); fig.rotation.z = -this.tilt * 0.8;
    } else if (f < T.hammer) { // tongs: pull the lump out, drag it to the stone
      const drag = f >= T.drag, ry = drag ? lerp(0.64, 1.9, E(f, T.drag, T.drag + 24)) : 0.64, pose = drag ? "walk" : "kneel", p0: V3 = [-1.2, 0, -0.5];
      const tip = () => this.wp(this.tools.tong, [0, 0, 0.57]); const b = 1.0; show("tong", b);
      const bp = this.bloom.position, tgt: V3 = [bp.x, bp.y + 0.02, bp.z];
      const a = this.solve((x) => this.vill(p0, ry, pose, f * 0.35, { armR: x, armL: -0.4 }), tip, tgt[1], -1.7, 0.2);
      const fig = this.vill(p0, ry, pose, f * 0.35, { armR: a, armL: -0.4 }); this.fit(fig, tip, tgt);
    } else if (f < T.bends) { // hammer the lump / bar / blade on the stone
      const head = () => this.wp(this.tools.ham, [0, 0, 0.42]), b = 1.9, p0: V3 = [ANV[0] + 0.85, 0, ANV[2] + 0.05], tg = this.hamTgt; show("ham", b);
      const as = this.solve((x) => this.vill(p0, -PI / 2, "kneel", f * 0.2, { armR: x, armL: -0.7 }), head, tg[1] + 0.06, -2.0, -0.2);
      const fig = this.vill(p0, -PI / 2, "kneel", f * 0.2, { armR: as, armL: -0.7 }); const pos = this.fit(fig, head, tg);
      this.vill(pos, -PI / 2, "kneel", f * 0.2, { armR: as - 1.5 * cl(this.hamLift / 0.45), armL: -0.7, face: f >= T.days2 && f < T.fold ? "frown" : "calm" });
    } else if (f < T.plunge) this.vill([POST[0] + 0.95, 0, POST[2]], -PI / 2, "stand", f * 0.2, { armR: swordGrip(f).a, armL: -0.3, face: f >= HIT_BEND() ? "o" : "calm" });
    else if (f < T.congrats) this.vill([TRO[0] + 0.15, 0, TRO[2] + 0.62], PI, "stand", f * 0.2, { armR: swordGrip(f).a, armL: -0.2, face: f >= T.glass ? "smile" : "calm" });
    else if (f < T.hold) this.vill([ANV[0] + 0.7, 0, ANV[2] + 0.55], PI / 2, "stand", f * 0.2);
    else this.vill(V0, PI / 2, "stand", f * 0.2, { armR: swordGrip(f).a, armL: -0.15 });
    const fig = this.fig!; this.handW = this.wp((fig.userData.parts as { hand: THREE.Group }).hand); if (this.tools.rock.visible) this.handW = this.wp(this.tools.rock, [0, -0.05, 0.05]);
    // the thrown rocks fly into the fire and start to glow there
    const up = f >= T.clay + 6 + 5 * ((T.roar - T.clay - 4) / 6);
    this.drops.forEach((d, i) => { const t0 = TH[i], u = cl((f - t0) / 12); d.visible = f >= t0 && !up; if (!d.visible) return;
      const L: V3 = [0.12 * Math.cos(i * 2), 0.14, 0.12 * Math.sin(i * 2)], from = f < T.weak ? rel : L;
      d.position.set(lerp(from[0], L[0], u), lerp(from[1], L[1], u) + 0.45 * Math.sin(PI * u), lerp(from[2], L[2], u)); d.rotation.set(f * 0.3, f * 0.2, 0);
      d.material = u >= 1 ? this.hot : this.rockM; this.sparks(f, t0 + 12, [L[0], 0.18, L[2]], 26, "#ffb040"); });
    this.bloomW = [this.bloom.position.x, this.bloom.position.y, this.bloom.position.z];
  }
  sparks(f: number, t: number, at: V3, n = 40, col = "#ffcf6a") {
    if (f < t || f > t + 16) return;
    this.glowP.column(f, { at, t0: t, t1: t + 2, k: n, life: 14, rise: 0.35, spread: 1.1, size: [0.035, 0.012], col, op: 1, seed: t * 3 + at[0] });
    this.glowP.column(f, { at, t0: t, t1: t + 1, k: 8, life: 5, rise: 0, spread: 0.1, size: [0.35, 0.1], col: "#ffd890", op: 0.8, seed: t + 5 });
  }

  pose(f: number): Cam {
    this.reset(); this.sun.intensity = 1.3; this.hemi.intensity = 0.55;
    this.skyMat.uniforms.top.value.set(DUSK.top); this.skyMat.uniforms.hor.value.set(DUSK.hor);
    const h = heat(f), hc = hotCol(h);
    this.hot.color.copy(hc); this.hot.emissive.copy(hc); this.hot.emissiveIntensity = 0.5 + 2.4 * h;
    // ---- the raiders: a row on the crest (first 14); more come over at the end ----
    this.raiders.forEach((g, i) => { const z = (i < 14 ? -13 + i * 2 : -15 + (i - 14) * 2 + 1) + 0.6 * (hash(i * 5) - 0.5);
      const extra = i >= 14, t0 = T.come + 4 * (i - 14); let x = raiderX(f, i);
      if (extra) x = f < t0 ? RIDGE_X + 6 : lerp(RIDGE_X + 6, RIDGE_X - 3 - 2 * hash(i), E(f, t0, t0 + 140));
      g.visible = !extra || f >= t0; g.position.set(x, ridgeY(x) - 0.1, z); g.rotation.y = Math.PI; g.position.y += 0.08 * Math.abs(Math.sin(f * 0.25 + i));
      if (g.visible) { const fp: V3 = [x - 0.05 * 1.25, g.position.y + 2.3 * 1.25, z - 0.45 * 1.25]; this.glowP.put(fp, 1.2, "#ff9a3a", 0.75); this.glowP.put([fp[0], fp[1] + 0.25, fp[2]], 0.6, "#ffe0a0", 0.9);
        this.glowP.column(f, { at: fp, t0: 0, k: 4, life: 14, rise: 0.9, spread: 0.3, size: [0.35, 0.1], col: "#ff7a2a", op: 0.8, seed: i * 11 }); } });
    // ---- fire / chimney ----
    const built = this.courses.map((_, i) => this.part(`c${i}`, f, T.clay + 6 + i * ((T.roar - T.clay - 4) / 6), 9));
    const up = built[5] > 0.5, flick = 1 + 0.15 * Math.sin(f * 0.9) + 0.1 * Math.sin(f * 2.3);
    const weakDip = f >= T.weak && f < T.clay + 10 ? 1 - 0.65 * E(f, T.weak + 2, T.weak + 14) : 1;
    const stillDip = f >= T.still + 4 && f < T.bag + 6 ? 1 - 0.5 * E(f, T.still + 6, T.still + 18) : 1;
    this.fireL.intensity = (1.5 + 5 * h) * flick * weakDip * stillDip; this.fireL.color.copy(hc);
    if (!up) { // the open campfire
      const k = Math.round(30 * weakDip);
      this.glowP.column(f, { at: [0, 0.12, 0], t0: 0, k, life: 18, rise: 0.55 * weakDip + 0.1, spread: 0.5, size: [0.12, 0.03], col: "#ff8a2a", op: 0.9, seed: 1 });
      this.glowP.column(f, { at: [0, 0.12, 0], t0: 0, k: Math.round(14 * weakDip), life: 12, rise: 0.35, spread: 0.35, size: [0.09, 0.03], col: "#ffd27a", op: 0.9, seed: 2 });
      if (f >= T.weak + 4 && f < T.clay + 30) this.puffs.column(f, { at: [0, 0.3, 0], t0: T.weak + 4, k: 14, life: 36, rise: 1.2, spread: 0.5, size: [0.15, 0.5], col: "#5a5550", op: 0.55, seed: 3 });
    } else { // flames roar out of the top
      const r = (0.6 + 1.6 * h) * stillDip;
      this.glowP.column(f, { at: [0, CH_H, 0], t0: 0, k: Math.round(30 + 50 * h), life: 16, rise: r, spread: 0.45, size: [0.2, 0.04], col: h > 0.9 ? "#ffd79a" : "#ff8a2a", op: 0.95, seed: 4 });
      this.glowP.column(f, { at: [0, CH_H, 0], t0: 0, k: 24, life: 10, rise: r * 0.6, spread: 0.3, size: [0.14, 0.05], col: "#fff0c0", op: 0.8 * h, seed: 5 });
      this.glowP.column(f, { at: [0, CH_H + 0.2, 0], t0: 0, k: 12, life: 40, rise: 2.2, spread: 0.7, size: [0.02, 0.01], col: "#ffc060", op: 1, seed: 6 });
      if (stillDip < 0.9) this.puffs.column(f, { at: [0, CH_H + 0.3, 0], t0: T.still + 6, k: 14, life: 40, rise: 1.6, spread: 0.6, size: [0.2, 0.6], col: "#4a4644", op: 0.5, seed: 7 });
      this.topL.position.set(0, CH_H + 0.4, 0); this.topL.intensity = (2 + 6 * h) * flick * stillDip; this.topL.color.copy(hc);
    }
    this.P.taphole.visible = built[0] > 0.5; ((this.P.taphole.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).emissive.copy(hc);
    if (built[0] > 0.5) this.glowP.put([TAP[0] - 0.08, TAP[1], TAP[2]], 0.12 + 0.12 * h, h > 0.9 ? "#ffe0a0" : "#ff7a2a", 0.35 * h);
    // ---- BLOOMERY: the one label ----
    if (f >= T.bloom && f < T.still + 4) this.labels.push({ t: "BLOOMERY", col: "#d86a2a", p: [0, 1.15, -0.3], a: win(f, T.bloom + 2, T.still + 4, 6), off: [150, -170] });

    // ---- the hand bag: arms pump, tire, the bag sags ----
    this.part("bag0", f, T.bag - 6, 10); this.part("pipe", f, T.bag - 2, 10); this.part("bag1", f, T.plank + 2, 10); this.part("pipe2", f, T.plank + 6, 10);
    const hp = handPump(f), hand = f >= T.bag && f < T.plank;
    const ph0 = f >= T.bag ? (f - T.bag) * 0.42 - Math.max(0, f - T.arms) * 0.26 : 0;
    const bagSq = (i: number, v: number) => { const b = this.bags[i].getObjectByName("body")!; const sy = 0.25 + 0.7 * v; b.scale.set(1.1 + 0.15 * (1 - v), sy, 0.85 + 0.1 * (1 - v)); b.position.y = 0.3 * sy; };
    const bagTop = (v: number) => 0.6 * (0.25 + 0.7 * v);
    const bagOn = f >= T.bag - 6 && f < T.slag + 10; this.bagL.intensity = bagOn ? 2.2 : 0; this.bagL.position.set(BAG1[0] - 0.7, 0.9, BAG1[2] - 0.8);
    const puff = (str: number, t: number) => { if (str < 0.05) return; this.puffs.column(f, { at: [TUY[0], TUY[1] + 0.02, TUY[2] - 0.1], t0: t, t1: t + 3, k: 10, life: 12, rise: 0.15, spread: 0.25, size: [0.06, 0.2], col: "#fff2e0", op: 0.75 * str, seed: t }); this.glowP.put([TAP[0] - 0.05, TAP[1], TAP[2]], 0.35 * str, "#ffffff", 0.8 * str); this.glowP.put([0, CH_H + 0.15, 0], 0.7 * str, "#fff0c0", 0.7 * str); };
    if (f < T.plank) { const sag = E(f, T.arms + 22, T.arms + 44); const v = f >= T.bag ? (0.55 + 0.45 * Math.cos(ph0)) * (1 - 0.7 * sag) + 0.12 * sag : 1; bagSq(0, v); this.bagV = v;
      if (hand) { const cyc = Math.floor(ph0 / (2 * Math.PI)), tc = T.bag + Math.round((cyc * 2 * Math.PI + Math.PI / 2) / 0.42); if (f >= tc && f < tc + 14) puff(hp, tc); }
    }
    // ---- foot bellows: the worker steps on two boards ----
    
    this.P.seesaw.visible = false; this.P.fulcrum.visible = false;
    if (f >= T.plank) { this.part("seesaw", f, T.plank + 2, 10); this.part("fulcrum", f, T.plank, 8); const ph = feetOn(f) ? (f - T.plank - 10) * 0.3 : 0, v0 = 0.6 + 0.4 * Math.cos(ph), v1 = 0.6 - 0.4 * Math.cos(ph); bagSq(0, v0); bagSq(1, v1);
      const tilt = feetOn(f) ? Math.atan2(bagTop(v1) - bagTop(v0), BAG2[0] - BAG1[0]) : 0; this.P.seesaw.rotation.z = tilt; this.P.seesaw.position.y = (bagTop(v0) + bagTop(v1)) / 2 + 0.03;
      if (feetOn(f)) { const k2 = Math.floor((f - T.plank - 10) * 0.3 / Math.PI); const tk = T.plank + 10 + Math.round((k2 * Math.PI) / 0.3); if (f >= tk && f < tk + 12) puff(1, tk); }
      this.tilt = tilt; this.feetPh = ph; }
    // ---- slag ----
    const sl = f >= T.slag - 4 ? E(f, T.slag - 4, T.slag + 40) : 0;
    this.slag.forEach((b, i) => { const u = i / 13; b.visible = sl > u; this.slagM.emissiveIntensity = 0.6; });
    const cool = E(f, T.fold, T.congrats); this.slagM.emissive.set(hotCol(0.55 - 0.3 * cool)); this.slagM.color.set("#2a1208");
    this.P.pool.visible = sl > 0.8; this.P.pool.scale.setScalar(Math.max(1e-3, E(f, T.slag + 30, T.slag + 70) * (1 + 0.6 * cool)));
    this.slagL.position.set(-1.1, 0.25, 0.35); this.slagL.intensity = sl > 0 ? 1.2 * (1 - 0.6 * cool) : 0;
    if (sl > 0 && f < T.spongy + 30) this.glowP.column(f, { at: [TAP[0] - 0.1, TAP[1], 0], t0: T.slag, k: 10, life: 12, rise: -0.15, spread: 0.12, size: [0.05, 0.02], col: "#ffb040", op: 1, seed: 8 });
    // ---- the bloom: out of the tap hole, dragged to the anvil, squashed by the hits ----
    const bl = f >= T.spongy - 8 && f < T.fold + 8; this.bloom.visible = bl;
    if (bl) { const p = bloomAt(f), n = nHits(f, T.hammer, T.fold), sq = cl(n / 8);
      this.bloom.position.set(p[0], p[1] + 0.13 * (1 - 0.55 * sq) - 0.09, p[2]); this.bloom.scale.set(1 + 0.45 * sq, 1 - 0.55 * sq, 1 + 0.3 * sq);
      this.barM.color.set(hotCol(0.62)); this.barM.emissive.set(hotCol(0.62)); this.barM.emissiveIntensity = 1.0;
      const lastHit = hits().filter((t) => t <= f).pop() ?? -99; const squish = f - lastHit < 4 ? 0.12 : 0; this.bloom.scale.y *= 1 - squish;
      (this.bloom.children[0] as THREE.Group).visible = true;
      if (f >= T.fold) this.bloom.scale.multiplyScalar(Math.max(1e-3, 1 - E(f, T.fold, T.fold + 8)));
    }
    this.tongs.forEach((t) => (t.visible = false));
    // ---- the bar: fold, flatten, fold again, long ----
    const barOn = f >= T.fold && f < T.long + 4; this.bar.visible = barOn;
    if (barOn) { const late = f >= T.again, fa = late ? E(f, T.again + 2, T.again + 14) : E(f, T.fold + 6, T.fold + 18);
      const m = late ? cl(nHits(f, T.again + 10, T.long + 4) / 2) : cl(nHits(f, T.flat, T.again) / 3);
      this.bar.position.set(ANV[0] + 0.05, ANV[1] + 0.02, ANV[2]); this.bar.scale.setScalar(1);
      if (m > 0) { const len = lerp(0.25, 0.5, m); this.halfB.visible = false; this.hinge.rotation.z = 0; this.halfA.position.x = 0; this.halfA.scale.set(len / 0.25, lerp(2, 1, m), 1); }
      else { this.halfB.visible = true; this.halfA.position.x = -0.125; this.halfA.scale.set(1, 1, 1); this.hinge.rotation.z = Math.PI * fa; }
      const glowH = 0.66 - 0.06 * Math.sin(f * 0.05); this.barM.color.set(hotCol(glowH)); this.barM.emissive.set(hotCol(glowH)); this.barM.emissiveIntensity = 1.1;
      if (f >= T.long - 2) this.bar.scale.setScalar(Math.max(1e-3, 1 - E(f, T.long - 2, T.long + 4)));
    }
    // ---- hammer: lifts and strikes on each hit; sparks ----
    const HT = hits(), hOn = f >= T.hammer + 2 && f < T.bends - 2; this.hammer.visible = hOn;
    if (hOn) { const nxt = HT.find((t) => t >= f) ?? HT[HT.length - 1], prv = [...HT].reverse().find((t) => t < f) ?? nxt - 12, per = Math.max(6, nxt - prv), u = cl((f - prv) / per);
      const lift = f > nxt ? 0.2 : Math.sin(Math.PI * Math.min(1, u * 1.1)) * 0.45 * (u < 0.15 ? u / 0.15 : 1);
      const tgt: V3 = f < T.fold ? [this.bloom.position.x, ANV[1] + 0.12, ANV[2]] : f < T.long ? [ANV[0] + 0.02, ANV[1] + 0.09, ANV[2]] : [ANV[0] + 0.15 + 0.25 * Math.sin(f * 0.3), ANV[1] + 0.08, ANV[2]];
      this.hamLift = lift; this.hamTgt = tgt; }
    this.hammer.visible = false; this.villager(f);
    HT.forEach((t) => { const at: V3 = t < T.fold ? [this.bloom.position.x || ANV[0], ANV[1] + 0.1, ANV[2]] : [ANV[0] + 0.05, ANV[1] + 0.06, ANV[2]]; this.sparks(f, t, at, t < T.fold ? 46 : 34); });
    // the rock squeezes out: glowing drops on the hits after "sparks"
    HT.filter((t) => t >= T.squeeze - 4 && t < T.fold).forEach((t) => { if (f >= t && f < t + 20) this.glowP.column(f, { at: [ANV[0], ANV[1] + 0.06, ANV[2]], t0: t, t1: t + 2, k: 16, life: 18, rise: -0.4, spread: 0.6, size: [0.06, 0.03], col: "#ff8a2a", op: 1, seed: t + 9 }); });
    // ---- the sword ----
    const sOn = f >= T.long - 2; this.sword.visible = sOn;
    if (sOn) { const sa = swordAt(f), sh2 = swordHeat(f), fig = this.fig;
      if (sa.held && fig) { const hand = (fig.userData.parts as { hand: THREE.Group }).hand; if (this.sword.parent !== hand) hand.add(this.sword);
        const g = swordGrip(f); this.sword.rotation.set(Math.PI / 2 + g.beta, g.roll, 0);
        const off = new THREE.Vector3(0, -0.1, 0).applyEuler(this.sword.rotation); this.sword.position.set(-off.x, -off.y - 0.02, -off.z + 0.02);
      } else { if (this.sword.parent !== this.root) this.root.add(this.sword); this.sword.position.set(...sa.p); this.sword.rotation.set(sa.r[0], sa.r[1], sa.r[2]); }
      this.sword.scale.setScalar(Math.max(1e-3, f < T.bends ? pop(f, T.long - 2, 8) : 1));
      const bd = bendAmt(f); this.bladeSegs.forEach((g, i) => (g.rotation.z = -bd * (0.04 + 0.075 * i))); this.tip.rotation.z = -bd * 0.4;
      this.sword.updateMatrixWorld(true); this.bladeW = this.wp(this.sword, [0, 0.45, 0]);
      this.bladeM.emissive.copy(hotCol(0.3 + 0.6 * sh2)); this.bladeM.emissiveIntensity = 2.2 * sh2;
      if (f >= T.hold) { this.bladeM.emissive.set("#ff9a4a"); this.bladeM.emissiveIntensity = 0.12; const u = ((f - T.hold) % 50) / 50; this.glowP.put(this.wp(this.sword, [0, 0.1 + 0.7 * u, 0.01]), 0.1, "#ffffff", Math.sin(Math.PI * u)); }
      this.bladeM.roughness = f >= T.hiss + 10 ? 0.2 : 0.45; this.bladeM.color.set(f >= T.hiss + 10 && f < T.hold ? (f >= T.glass - 8 ? "#c4ccd6" : "#6a737e") : f >= T.hold ? "#dfe6ee" : "#b8bec6");
      if (f >= T.bends && f < T.plunge - 4) { this.bladeM.emissive.set("#ff5a20"); this.bladeM.emissiveIntensity = 0.3; }
      if (f >= T.glass - 4 && f < T.congrats) { const u = cl((f - T.glass) / 22), L = 0.05 + 0.75 * u; for (const z of [0.008, -0.008]) {
        this.glowP.put(this.wp(this.sword, [0, L, z]), 0.1, "#ffffff", f >= T.glass ? Math.sin(Math.PI * u) : 0); this.glowP.put(this.wp(this.sword, [0, L, z]), 0.05, "#ffffff", f >= T.glass ? 1 : 0); } }
      this.swL.position.set(...this.wp(this.sword, [0, 0.25, 0])); this.swL.intensity = 2.5 * sh2;
      if (f >= T.congrats + 20 && f < T.hold) { const gl = Math.max(0, Math.sin((f - T.congrats - 20) * 0.08)); this.glowP.put([ANV[0] + 0.25 + 0.55 * cl((f - T.congrats - 20) / 40), ANV[1] + 0.03, ANV[2] - 0.05], 0.25, "#ffffff", 0.8 * gl); }
    }
    // the bend: a thud of chips off the post, the blade bends
    if (f >= HIT_BEND() && f < HIT_BEND() + 14) this.puffs.column(f, { at: [POST[0], 1.0, POST[2]], t0: HIT_BEND(), t1: HIT_BEND() + 2, k: 10, life: 12, rise: 0.2, spread: 0.3, size: [0.05, 0.12], col: "#c8a878", op: 0.9, seed: 31 });
    // the quench: steam bursts, bubbles; then the hard blade chips the post
    if (f >= T.plunge + 16 && f < T.glass) { const k = 1 - E(f, T.hiss + 20, T.glass);
      this.puffs.column(f, { at: [TRO[0], 0.45, TRO[2]], t0: T.plunge + 16, k: Math.round(60 * k) + 4, life: 34, rise: 1.6, spread: 0.7, size: [0.25, 0.9], col: "#f2f2f2", op: 0.85, seed: 41 });
      this.puffs.column(f, { at: [TRO[0], 0.41, TRO[2]], t0: T.plunge + 16, k: Math.round(20 * k), life: 8, rise: 0.06, spread: 0.3, size: [0.05, 0.03], col: "#ffffff", op: 1, seed: 42 }); }
    this.chip.visible = false;
    this.keyL.intensity = (f >= T.bends && f < T.plunge) || (f >= T.glass - 6 && f < T.day3) ? 4 : 0;
    this.keyL.position.set(...(f < T.plunge ? [POST[0] + 0.4, 1.7, POST[2] - 1.1] : [TRO[0] + 0.2, 1.6, TRO[2] - 1.0]) as V3);
    // persistent parts that just exist (anvil from the drag on, post at the bend, trough at the plunge)
    this.part("anvil", f, T.drag - 6, 10); this.part("post", f, T.bends - 4, 10); this.part("trough", f, T.plunge - 6, 10);

    this.finish();
    const o = camAt(this, f), cam = this.cam(o); return cam;
  }
  cam(o: O): Cam { const el = (o.el * Math.PI) / 180, az = (o.az * Math.PI) / 180;
    const c = o.c, pos: V3 = [c[0] - o.d * Math.cos(el) * Math.cos(az), Math.max(0.12, c[1] + o.d * Math.sin(el)), c[2] + o.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 30, c[1] + 10, c[2] - 24); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    return { pos, look: c, fov: o.fov ?? 40 }; }
}
void C; void cl;
