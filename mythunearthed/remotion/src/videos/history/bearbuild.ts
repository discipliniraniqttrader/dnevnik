// History Reloaded "A bear eats your food every night. You only have rope" (20.12.2026): the hr_wolf_palisade build chain with the
// 20.12 VISUAL UPGRADE (MAKE_IT_BETTER.md): daylight until "Night falls", procedural canvas textures with normal maps, dense instanced
// grass / leaves / debris, a particle burst on every action and fail, 9 long low shots with a slow push only (the action is in frame 1
// of each shot), and a depth-of-field pass. Bag on a branch -> the bear climbs (fail) -> rope between two trees -> it stands and swipes
// (fail) -> pulled higher over a pulley branch -> the rope sags (fail) -> counterweight rock -> stays up -> night: climb, stand, swipe,
// shake, nothing -> morning, the winter food still hanging there.
import * as THREE from "three";
import words from "../../../data/hr_bear_honey_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, Figure, rodTo } from "./hrkit";

export const BHW = words.words as Word[];
export const BH_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(BHW, BH_FRAMES);
export const T = {
  rope: s(1), hang: s(2), climb: s(3), between: s(4), reach: s(5), stands: s(6), swipe: sw(6, "swipes"), higher: s(7), toohigh: s(8), sags: s(9),
  counter: s(10), stays: s(11), night: s(12), climb2: s(13), stand2: s(14), swipe2: s(15), shake: s(16), nothing: s(17), morning: s(18), end: BH_FRAMES,
};
const DROP1 = () => T.climb + 40, DROP2 = () => T.swipe + 10, DROP3 = () => T.sags + 40;   // the bag comes down (the three fails)
export const BH_FAILS = () => [DROP1(), DROP2(), DROP3()];
export const BH_KEYS = ["bear", "winter", "food", "tonight", "rope", "hang", "bag", "branch", "climbs", "tree", "trees", "trunks", "reach", "stands", "swipes", "down",
  "higher", "pulley", "high", "sags", "weight", "counterweight", "rock", "stays", "night", "shakes", "nothing", "morning", "hanging"];
export const bhTags = () => [
  { a: 0, b: T.rope, text: "TONIGHT", col: "#ff5a3a", size: 128, stamp: true },
  { a: T.night, b: T.climb2 + 12, text: "NIGHT", col: "#ffd21e", size: 140, stamp: true },
  { a: T.morning, b: T.morning + 50, text: "MORNING", col: "#ffd21e", size: 120, stamp: true },
];

// ---------------- layout (metres): two trees 4.4 m apart on the x axis, the camp toward the camera (+z) ----------------
const TA: V3 = [-2.2, 0, 0], TB: V3 = [2.2, 0, 0], TR = 0.33;
const BT: V3 = [-2.2, 3.45, 1.15];                              // tip of the low branch on tree A (toward the camera)
const AA: V3 = [-1.9, 3.7, 0], AB: V3 = [1.9, 3.7, 0];           // the rope between the trees
const PB: V3 = [1.25, 5.75, 0];                                  // the pulley branch tip on tree B
const SACK: V3 = [0.75, 0, 2.75];                                // last night's torn sacks (opening)
const ROCK_X: V3 = [2.0, 0, 0.55];
const VILL = MAN(3, { tunic: "#7a4a2a", legs: "#3a2a1e" });
const DAY = { top: "#3a86dc", hor: "#cfe6ff" }, NIGHT = { top: "#14204a", hor: "#5a70a8" }, DAWN = { top: "#5a96e0", hor: "#ffd8a8" };
const BAG_X = 0.3;

// ---------------- procedural canvas textures (+ normal maps from the height) ----------------
const memo = new Map<string, { map: THREE.Texture; normal: THREE.Texture }>();
export const vn = (seed: number) => { const G = 32, h = (i: number, j: number) => hash(seed * 7.1 + (((i % G) + G) % G) * 13.7 + (((j % G) + G) % G) * 71.3);
  return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(i, j), h(i + 1, j), ux), lerp(h(i, j + 1), h(i + 1, j + 1), ux), uy); }; };
export const texPair = (key: string, N: number, fn: (x: number, y: number) => [number, number, number, number], rep: [number, number], bump = 3): { map: THREE.Texture; normal: THREE.Texture } => {
  const m = memo.get(key); if (m) { const a = { map: m.map.clone(), normal: m.normal.clone() }; a.map.repeat.set(...rep); a.normal.repeat.set(...rep); a.map.needsUpdate = a.normal.needsUpdate = true; return a; }
  const cv = document.createElement("canvas"), nc = document.createElement("canvas"); cv.width = cv.height = nc.width = nc.height = N;
  const g = cv.getContext("2d")!, gn = nc.getContext("2d")!, im = g.createImageData(N, N), nm = gn.createImageData(N, N), H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [r, gg, b, h] = fn(x / N, y / N), k = (y * N + x) * 4; im.data[k] = r; im.data[k + 1] = gg; im.data[k + 2] = b; im.data[k + 3] = 255; H[y * N + x] = h; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const hx = H[y * N + ((x + 1) % N)] - H[y * N + ((x - 1 + N) % N)], hy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x];
    const nx = -hx * bump, ny = -hy * bump, l = Math.hypot(nx, ny, 1), k = (y * N + x) * 4; nm.data[k] = 128 + 127 * nx / l; nm.data[k + 1] = 128 + 127 * ny / l; nm.data[k + 2] = 128 + 127 / l; nm.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); gn.putImageData(nm, 0, 0);
  const map = new THREE.CanvasTexture(cv), normal = new THREE.CanvasTexture(nc); map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  memo.set(key, { map, normal }); return texPair(key, N, fn, rep, bump);
};
const n1 = vn(1), n2 = vn(2), n3 = vn(3), n4 = vn(4);
export const barkFn = (x: number, y: number): [number, number, number, number] => {
  const ridge = Math.abs(Math.sin((x * 14 + 0.9 * n1(x * 8, y * 3) ) * Math.PI)), crack = Math.pow(ridge, 0.35), det = n2(x * 64, y * 16);
  const h = crack * 0.8 + 0.2 * det, k = 0.45 + 0.55 * h; return [92 * k + 18 * det, 70 * k + 10 * det, 52 * k, h]; };
export const soilFn = (x: number, y: number): [number, number, number, number] => {
  const a = n1(x * 10, y * 10), b = n2(x * 40, y * 40), c = n3(x * 120, y * 120), peb = n4(x * 60, y * 60) > 0.82 ? 1 : 0;
  let h = 0.5 * a + 0.3 * b + 0.2 * c + 0.4 * peb; const fp = Math.abs(((x * 3) % 1) - 0.5) < 0.04 && Math.abs(((y * 3 + 0.3 * Math.floor(x * 3)) % 1) - 0.5) < 0.07 ? 1 : 0; h -= 0.35 * fp;
  const k = 0.55 + 0.45 * h; return [peb ? 150 : 128 * k + 20 * c, peb ? 140 : 92 * k + 10 * c, peb ? 128 : 62 * k, h]; };
export const grassFn = (x: number, y: number): [number, number, number, number] => {
  const a = n1(x * 8, y * 8), bl = Math.pow(n2(x * 220, y * 60), 3), d = n3(x * 30, y * 30), dry = n4(x * 6, y * 6);
  const h = 0.4 * a + 0.6 * bl, k = 0.5 + 0.6 * h; return [lerp(70, 120, dry) * k, lerp(118, 112, dry) * k + 20 * d, lerp(44, 52, dry) * k, h]; };
const sackFn = (x: number, y: number): [number, number, number, number] => {
  const w = 0.5 + 0.25 * Math.sin(x * 2 * Math.PI * 48) + 0.25 * Math.sin(y * 2 * Math.PI * 48), d = n1(x * 20, y * 20), h = w * 0.7 + 0.3 * d, k = 0.75 + 0.3 * h; return [196 * k, 160 * k, 110 * k, h]; };
const furFn = (x: number, y: number): [number, number, number, number] => {
  const st = Math.pow(n2(x * 90, y * 18), 2), d = n1(x * 12, y * 12), h = 0.6 * st + 0.4 * d, k = 0.75 + 0.45 * h; return [255 * k, 255 * k, 255 * k, h]; };
export const logFn = (x: number, y: number): [number, number, number, number] => {
  const g = Math.abs(Math.sin((y * 6 + 0.3 * n1(x * 4, y * 4)) * Math.PI)), d = n2(x * 80, y * 8), h = 0.7 * g + 0.3 * d, k = 0.6 + 0.4 * h; return [150 * k, 108 * k, 70 * k, h]; };

/** a mesh coloured by height (fur-ish gradient: dark belly -> lighter back), flat-shaded low poly */
export const gradCol = (geo: THREE.BufferGeometry, lo: string, hi: string, y0: number, y1: number, seed = 0) => {
  const p = geo.getAttribute("position") as THREE.BufferAttribute, c = new Float32Array(p.count * 3), a = new THREE.Color(lo), b = new THREE.Color(hi), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = cl((p.getY(i) - y0) / (y1 - y0)) * 0.85 + 0.15 * hash(i * 0.37 + seed); t.copy(a).lerp(b, k); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); return geo;
};

// ---------------- camera: 9 long shots, low and close, a slow push only ----------------
type Shot = { t: number; a: O; b?: O };
const PL = (pos: V3, look: V3, fov = 42): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const push = (pos: V3, look: V3, k: number, fov = 42): Shot["a"][] => { const p2: V3 = [lerp(pos[0], look[0], k), lerp(pos[1], look[1], k), lerp(pos[2], look[2], k)]; return [PL(pos, look, fov), PL(p2, look, fov)]; };
let SHOTS: Shot[] | null = null;
const sh = (t: number, pos: V3, look: V3, k = 0.1, fov = 42): Shot => { const [a, b] = push(pos, look, k, fov); return { t, a, b }; };
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  // 1. the bear tearing last night's sacks, right at the lens; the villager behind with his rope
  sh(0, [2.2, 0.75, 5.9], [-0.5, 0.85, 1.7], 0.07, 44),
  // 2. the bag hung from a branch; the bear climbs the tree and knocks it down
  sh(T.hang, [1.3, 0.8, 6.6], [-1.7, 2.0, 0.6], 0.08, 44),
  // 3. the bag between two trees; it can't reach, then stands and swipes it down
  sh(T.between, [1.9, 0.7, 6.4], [-0.1, 2.0, 0.2], 0.08, 46),
  // 4. pulled higher over the pulley branch; too high; the rope sags and down it comes
  sh(T.higher, [3.4, 0.55, 5.0], [0.4, 2.7, 0.0], 0.07, 48),
  // 5. the counterweight rock; now it stays up
  sh(T.counter, [3.9, 0.6, 3.6], [1.0, 2.0, 0.3], 0.08, 48),
  // 6. night: the bear climbs; 7. it stands and swipes
  sh(T.climb2, [0.6, 0.7, 5.6], [-1.7, 2.1, 0.3], 0.06, 46),
  sh(T.stand2, [1.6, 0.5, 5.2], [0.1, 2.2, 0.0], 0.06, 48),
  // 8. it shakes the tree: leaves rain down; nothing; it gives up
  sh(T.shake, [-0.6, 0.6, 5.6], [1.9, 2.6, 0.0], 0.06, 48),
  // 9. morning: the whole winter still hanging there
  sh(T.morning, [1.6, 0.45, 5.8], [0.3, 2.6, 0.0], 0.12, 46),
]);
export const BH_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => {
  const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : BH_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t));
  return q.b ? mixO(q.a, q.b, u) : q.a;                          // a slow, even push
};

// ---------------- the bear: chunky brown low poly, faces +z; hips pivot for standing ----------------
type BearP = { hip: THREE.Group; torso: THREE.Group; head: THREE.Group; fl: THREE.Group[]; hl: THREE.Group[] };
const bearModel = (): THREE.Group => {
  const g = new THREE.Group(), fur = texPair("fur", 256, furFn, [3, 3], 2);
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, map: fur.map, normalMap: fur.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, flatShading: true });
  const lump = (sx: number, sy: number, sz: number, p: V3, lo = "#3a2212", hi = "#9a5e30", det = 1) => { const geo = new THREE.IcosahedronGeometry(1, det); geo.scale(sx, sy, sz); gradCol(geo, lo, hi, -sy, sy, sx * 10); return mesh(geo, furM, p); };
  const hip = new THREE.Group(); hip.position.set(0, 0.82, -0.45); g.add(hip);
  const torso = new THREE.Group(); hip.add(torso);
  torso.add(lump(0.52, 0.5, 0.5, [0, 0.0, 0.05]));                              // rump
  torso.add(lump(0.56, 0.52, 0.62, [0, 0.05, 0.55]));                           // belly / barrel
  torso.add(lump(0.5, 0.46, 0.42, [0, 0.28, 0.92], "#3a2212", "#8a5a30"));       // shoulder hump
  const head = new THREE.Group(); head.position.set(0, 0.3, 1.35); torso.add(head);
  head.add(lump(0.3, 0.27, 0.3, [0, 0, 0], "#3a2212", "#7e4c28"));
  head.add(lump(0.15, 0.13, 0.2, [0, -0.07, 0.29], "#6a4628", "#b08458"));      // tan muzzle
  head.add(mesh(new THREE.SphereGeometry(0.055, 10, 8), M("#111", 0.35), [0, -0.03, 0.48]));
  for (const sx of [-1, 1]) { head.add(lump(0.085, 0.085, 0.05, [0.19 * sx, 0.23, -0.06], "#2a160a", "#5a3418", 0));
    head.add(mesh(new THREE.SphereGeometry(0.032, 10, 8), M("#0a0806", 0.2), [0.12 * sx, 0.08, 0.24]));
    head.add(mesh(new THREE.SphereGeometry(0.01, 6, 4), M("#ffffff", 0.2, 0.5), [0.125 * sx, 0.095, 0.27], false)); }
  const claws = (l: THREE.Group, y: number) => { for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry(0.018, 0.08, 5), M("#e8dcc0", 0.5), [-0.075 + 0.05 * i, y, 0.12]); c.rotation.x = 1.3; l.add(c); } };
  const fl = [-1, 1].map((sx) => { const l = new THREE.Group(); l.position.set(0.27 * sx, 0.05, 0.95); torso.add(l);
    l.add(lump(0.17, 0.4, 0.18, [0, -0.32, 0], "#24140a", "#5e3a1e")); l.add(lump(0.15, 0.08, 0.18, [0, -0.74, 0.04], "#1e1008", "#3e2412", 0)); claws(l, -0.76); return l; });
  const hl = [-1, 1].map((sx) => { const l = new THREE.Group(); l.position.set(0.28 * sx, 0.82, -0.4); g.add(l);
    l.add(lump(0.21, 0.36, 0.26, [0, -0.28, 0], "#24140a", "#6a4020")); l.add(lump(0.15, 0.08, 0.22, [0, -0.77, 0.06], "#1e1008", "#3e2412", 0)); claws(l, -0.8); return l; });
  g.userData.bp = { hip, torso, head, fl, hl } as BearP; g.userData.furM = furM;
  g.traverse((c) => { if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).castShadow = true; });
  return g;
};
/** walk, tear (head down, ripping), sniff (on fours, nose up), stand (upright; k = swipe 0..1), climb, shake */
const poseBear = (g: THREE.Group, mode: string, ph: number, k = 0) => {
  const P = g.userData.bp as BearP, s = Math.sin(ph), c = Math.cos(ph);
  let pitch = 0, hx = 0, hy = 0, f0 = 0, f1 = 0, h0 = 0, h1 = 0, hipY = 0.82;
  switch (mode) {
    case "walk": f0 = 0.45 * s; f1 = -0.45 * s; h0 = -0.4 * s; h1 = 0.4 * s; hx = 0.1 + 0.05 * c; hipY = 0.82 + 0.03 * Math.abs(c); break;
    case "tear": pitch = 0.12; hx = 0.55 + 0.15 * s; hy = 0.35 * Math.sin(ph * 0.5); f0 = -0.5 - 0.6 * Math.max(0, s); f1 = 0.15; h0 = h1 = 0.1; hipY = 0.78; break;
    case "sniff": hx = -0.55 + 0.08 * s; f0 = f1 = 0; hipY = 0.82; break;
    case "stand": pitch = -1.22; hx = 0.75 - 0.25 * k; f0 = -0.6 - 1.4 * k + 0.15 * s; f1 = -0.5 - 0.6 * k - 0.1 * s; h0 = h1 = 0.08; hipY = 0.86; break;
    case "climb": pitch = -1.45; hx = 1.0; f0 = -1.6 + 0.5 * s; f1 = -1.6 - 0.5 * s; h0 = 0.9 + 0.4 * c; h1 = 0.9 - 0.4 * c; hipY = 0.82; break;
    case "shake": pitch = -1.3; hx = 0.9; f0 = -1.25 + 0.15 * s; f1 = -1.25 - 0.15 * s; h0 = h1 = 0.1; hipY = 0.86; break;
  }
  P.hip.position.y = hipY; P.hip.rotation.x = pitch; P.head.rotation.set(hx, hy, 0);
  P.fl[0].rotation.x = f0; P.fl[1].rotation.x = f1; P.hl[0].rotation.x = h0; P.hl[1].rotation.x = h1;
};

// ---------------- the stage ----------------
type BagS = { p: V3; vis: boolean; rot?: number; ground?: boolean };
export class BearStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; tools: Record<string, THREE.Object3D> = {}; fig?: Figure;
  bear = bearModel(); bag = new THREE.Group(); rock = new THREE.Group(); ropes: THREE.Mesh[] = []; nRope = 0; trees: THREE.Group[] = [];
  bearL = new THREE.PointLight("#ffe2c4", 0, 6, 1.2); bearRim = new THREE.PointLight("#fff4e0", 0, 6, 1.2); moon = new THREE.DirectionalLight("#a8bcff", 0); fill = new THREE.DirectionalLight("#8aa0e0", 0); focus = 6;
  rt?: THREE.WebGLRenderTarget; post?: THREE.ShaderMaterial; pScene = new THREE.Scene(); pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    super({ skyTop: DAY.top, skyHor: DAY.hor, sun: [12, 22, 10], shadow: 18, sunI: 2.6 });
    this.sun.color.set("#fff0d6"); this.hemi.color.set("#cfe2ff"); this.hemi.groundColor.set("#9a7448"); this.hemi.intensity = 1.15; this.base.hemi = 1.15;
    this.scene.add(this.moon, this.moon.target, this.fill, this.fill.target, this.bearL, this.bearRim);
    const R = this.root;
    // ---- ground: grass everywhere, a trodden soil clearing in the middle ----
    const gr = texPair("grass", 512, grassFn, [40, 40], 4);
    const g = mesh(new THREE.CircleGeometry(160, 64), new THREE.MeshStandardMaterial({ map: gr.map, normalMap: gr.normal, roughness: 1 }), [0, 0, 0]); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true; R.add(g);
    const so = texPair("soil", 512, soilFn, [4, 4], 6);
    const am = document.createElement("canvas"); am.width = am.height = 256; { const c = am.getContext("2d")!, rg = c.createRadialGradient(128, 128, 40, 128, 128, 128); rg.addColorStop(0, "#fff"); rg.addColorStop(0.7, "#ddd"); rg.addColorStop(1, "#000"); c.fillStyle = rg; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${0.25 * hash(i)})`; const a = hash(i * 3) * 6.28, r = 70 + 58 * hash(i * 5); c.beginPath(); c.arc(128 + r * Math.cos(a), 128 + r * Math.sin(a), 4 + 8 * hash(i * 7), 0, 6.28); c.fill(); } }
    const soil = mesh(new THREE.CircleGeometry(6.5, 64), new THREE.MeshStandardMaterial({ map: so.map, normalMap: so.normal, alphaMap: new THREE.CanvasTexture(am), transparent: true, roughness: 1, depthWrite: false }), [0, 0.01, 1.0], false);
    soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; R.add(soil);
    // ---- dense instanced grass (blades with a dark root and a light tip) ----
    { const bg = new THREE.PlaneGeometry(0.05, 0.34, 1, 3); const p = bg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.17; p.setX(i, p.getX(i) * (1 - y / 0.36)); p.setY(i, y); p.setZ(i, 0.04 * y * y * 8); }
      gradCol(bg, "#2a3a14", "#c8d878", 0, 0.34); bg.computeVertexNormals();
      const N = 9000, im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(); let n = 0;
      for (let i = 0; n < N && i < N * 3; i++) { const a = hash(i * 1.37) * 6.28, r = 1.5 + 18 * Math.pow(hash(i * 2.91), 1.4), x = r * Math.cos(a), z = 1.0 + r * Math.sin(a);
        const dc = Math.hypot(x, z - 1.0); if (dc < 4.2 && hash(i * 5.3) > (dc - 2.2) / 2.0) continue;                        // the clearing stays bare in the middle
        e.set((hash(i * 4.1) - 0.5) * 0.5, hash(i * 7.7) * 6.28, (hash(i * 8.3) - 0.5) * 0.5); q.setFromEuler(e); const sc = 0.6 + 1.0 * hash(i * 9.1);
        m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sc, sc * (0.8 + 0.8 * hash(i * 2.2)), sc)); im.setMatrixAt(n, m4); col.setHSL(0.2 + 0.08 * hash(i * 3.3), 0.45, 0.45 + 0.25 * hash(i * 6.6)); im.setColorAt(n, col); n++; }
      im.count = n; im.receiveShadow = true; R.add(im); }
    // ---- fallen leaves, twigs and pebbles in the clearing ----
    { const lg = new THREE.CircleGeometry(0.06, 5); lg.rotateX(-Math.PI / 2); lg.scale(1, 1, 1.6);
      const N = 1400, im = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
      for (let i = 0; i < N; i++) { const a = hash(i * 2.7) * 6.28, r = 9 * Math.sqrt(hash(i * 3.9)), x = r * Math.cos(a), z = 1.0 + r * Math.sin(a), near = Math.hypot(x - TA[0], z - TA[2]) < 2.5 || Math.hypot(x - TB[0], z - TB[2]) < 2.5;
        q.setFromEuler(new THREE.Euler((hash(i) - 0.5) * 0.4, hash(i * 5.1) * 6.28, (hash(i * 6.1) - 0.5) * 0.4)); const sc = (near ? 1.2 : 0.8) * (0.6 + 0.8 * hash(i * 7.3));
        m4.compose(new THREE.Vector3(x, 0.015 + 0.005 * hash(i), z), q, new THREE.Vector3(sc, sc, sc)); im.setMatrixAt(i, m4);
        col.setHSL([0.07, 0.1, 0.05, 0.22][i % 4] + 0.03 * hash(i * 9), 0.6, 0.3 + 0.2 * hash(i * 4)); im.setColorAt(i, col); }
      im.receiveShadow = true; R.add(im);
      const tw = new THREE.InstancedMesh(cyl(0.012, 0.016, 0.5, 5).rotateZ(Math.PI / 2), M("#5a3e26", 1), 220), pb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: "#9a948a", roughness: 0.9, flatShading: true }), 320);
      for (let i = 0; i < 220; i++) { const a = hash(i * 8.1) * 6.28, r = 8 * Math.sqrt(hash(i * 1.9)); m4.compose(new THREE.Vector3(r * Math.cos(a), 0.015, 1.0 + r * Math.sin(a)), q.setFromEuler(new THREE.Euler(0, hash(i * 3) * 6.28, 0)), new THREE.Vector3(0.5 + hash(i), 1, 1)); tw.setMatrixAt(i, m4); }
      for (let i = 0; i < 320; i++) { const a = hash(i * 6.1) * 6.28, r = 8 * Math.sqrt(hash(i * 2.3)), s2 = 0.5 + 1.5 * hash(i * 4.4); m4.compose(new THREE.Vector3(r * Math.cos(a), 0.02, 1.0 + r * Math.sin(a)), q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i * 2) * 3, 0)), new THREE.Vector3(s2, 0.6 * s2, s2)); pb.setMatrixAt(i, m4); }
      tw.castShadow = pb.castShadow = true; R.add(tw, pb); }
    // ---- the two big trees + the woods behind (textured bark, layered crowns) ----
    const bark = texPair("bark", 256, barkFn, [3, 6], 5);
    const barkM = new THREE.MeshStandardMaterial({ map: bark.map, normalMap: bark.normal, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 1 });
    const leafCols = ["#3a6a2a", "#4a7a30", "#2e5a24", "#5a8a36"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true }));
    const tree = (p: V3, sc: number, i: number, big: boolean) => { const t = new THREE.Group(); t.position.set(...p); t.scale.setScalar(sc); R.add(t);
      const H = big ? 7.5 : 9, tk = mesh(cyl(TR * 0.7, TR * 1.15, H, 14).translate(0, H / 2, 0), barkM); t.add(tk);
      for (let j = 0; j < 4; j++) { const rt = mesh(cyl(0.05, 0.16, 0.9, 6), barkM, [0.3 * Math.cos(j * 1.6 + i), 0.15, 0.3 * Math.sin(j * 1.6 + i)]); rt.rotation.set(Math.sin(j * 1.6 + i) * 1.1, 0, -Math.cos(j * 1.6 + i) * 1.1); t.add(rt); }
      for (let j = 0; j < (big ? 16 : 9); j++) { const a = hash(i * 3 + j * 1.7) * 6.28, r = (big ? 0.6 : 0.4) + 1.8 * hash(i + j * 2.9), y = H - 1.4 + 2.6 * hash(i * 2 + j * 4.3);
        const l = mesh(new THREE.IcosahedronGeometry(1.0 + 0.7 * hash(i + j * 5.5), 1), leafCols[(i + j) % 4], [r * Math.cos(a), y, r * Math.sin(a)]); l.scale.y = 0.75; t.add(l); }
      return t; };
    this.trees = [tree(TA, 1, 1, true), tree(TB, 1, 2, true)];
    for (let i = 0; i < 70; i++) { const a = hash(i * 9.7) * 6.28, r = 11 + 26 * hash(i * 5.9), x = r * Math.cos(a), z = r * Math.sin(a) - 2; if (z > 7 && Math.abs(x) < 8) continue; tree([x, 0, z], 0.8 + 0.6 * hash(i * 2.2), i + 5, false); }
    // the branch the bag hangs from (tree A) and the pulley branch (tree B)
    const br = (a: V3, b: V3, r0: number, r1: number) => { const m = mesh(cyl(r1, r0, 1, 8), barkM); rodTo(m, a, b); m.scale.x = m.scale.z = 1; R.add(m); return m; };
    br([TA[0], 3.3, 0.2], BT, 0.12, 0.05); br([TA[0], 3.35, 0.15], [TA[0] + 0.3, 3.7, 1.0], 0.08, 0.03);
    br([TB[0] - 0.2, 5.4, 0], PB, 0.13, 0.06); br([TB[0], 3.9, 0.2], [TB[0] - 0.6, 4.6, 1.0], 0.1, 0.04);
    // shrubs (instanced) around the clearing edge
    { const N = 260, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), N), m4 = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion();
      let n = 0; for (let i = 0; i < N; i++) { const a = hash(i * 4.3) * 6.28, r = 6.5 + 10 * hash(i * 7.9), x = r * Math.cos(a), z = 1 + r * Math.sin(a); if (z > 6 && Math.abs(x) < 3) continue; const s2 = 0.5 + 1.0 * hash(i * 2.6);
        m4.compose(new THREE.Vector3(x, 0.25 * s2, z), q, new THREE.Vector3(s2, 0.7 * s2, s2)); im.setMatrixAt(n, m4); col.setHSL(0.24 + 0.06 * hash(i), 0.5, 0.25 + 0.12 * hash(i * 3)); im.setColorAt(n, col); n++; }
      im.count = n; im.castShadow = true; R.add(im); }
    // ---- the villager's log cabin behind ----
    const lt = texPair("log", 256, logFn, [1, 3], 4), logM = new THREE.MeshStandardMaterial({ map: lt.map, normalMap: lt.normal, roughness: 0.95 });
    { const cab = new THREE.Group(); cab.position.set(-4.6, 0, -5.2); cab.rotation.y = 0.5; R.add(cab);
      for (let k = 0; k < 9; k++) for (const [w, x, z, ry] of [[4.2, 0, -1.5, 0], [4.2, 0, 1.5, 0], [3.2, -2.0, 0, Math.PI / 2], [3.2, 2.0, 0, Math.PI / 2]] as number[][]) { const l = mesh(cyl(0.13, 0.13, w + 0.3, 10), logM, [x, 0.13 + k * 0.25, z]); l.rotation.set(0, ry, Math.PI / 2); cab.add(l); }
      const roof = new THREE.MeshStandardMaterial({ map: lt.map, color: "#8a6a4a", roughness: 1 });
      for (const sz of [-1, 1]) { const rf = mesh(box(4.8, 0.12, 2.1), roof, [0, 2.75, sz * 0.85]); rf.rotation.x = sz * 0.55; cab.add(rf); }
      cab.add(mesh(box(0.9, 1.6, 0.1), M("#2a1a0e", 1), [0.6, 0.8, 1.66])); cab.add(mesh(box(0.6, 0.5, 0.06), M("#ffc870", 0.5, 0.6), [-1.0, 1.3, 1.66], false)); }
    // ---- last night's torn sacks with spilled grain and apples ----
    const sk = texPair("sack", 256, sackFn, [2, 2], 3), sackM = new THREE.MeshStandardMaterial({ map: sk.map, normalMap: sk.normal, roughness: 1 });
    { const torn = this.grp("torn", SACK);
      for (let i = 0; i < 3; i++) { const s0 = mesh(new THREE.IcosahedronGeometry(0.32, 2), sackM, [0.45 * i - 0.4, 0.2, -0.3 * i]); s0.scale.set(1, 0.55, 0.8); s0.rotation.y = i; torn.add(s0); }
      const sp = mesh(new THREE.CircleGeometry(0.9, 20), M("#d8b870", 0.9), [0.2, 0.012, 0.3], false); sp.rotation.x = -Math.PI / 2; sp.scale.set(1, 0.6, 1); torn.add(sp);
      const ap = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), M("#b8282a", 0.5), 26), m4 = new THREE.Matrix4();
      for (let i = 0; i < 26; i++) { m4.makeTranslation(-0.6 + 1.6 * hash(i * 3.1), 0.06, -0.3 + 1.1 * hash(i * 5.7)); ap.setMatrixAt(i, m4); } ap.castShadow = true; torn.add(ap); }
    // ---- the food bag (a burlap sack, origin at its tie) and the counterweight rock ----
    { const pr = [[0.02, 0], [0.07, -0.06], [0.12, -0.12], [0.27, -0.3], [0.32, -0.52], [0.29, -0.7], [0.17, -0.82], [0.001, -0.86]].map(([x, y]) => new THREE.Vector2(x, y));
      const bm = mesh(new THREE.LatheGeometry(pr, 18), sackM); this.bag.add(bm); this.bag.add(mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 14).rotateX(Math.PI / 2), M("#c8a060", 0.8), [0, -0.07, 0])); R.add(this.bag); }
    { const rg = new THREE.DodecahedronGeometry(0.34, 1); const p = rg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 0.85 + 0.25 * hash(i * 0.71); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k); } rg.computeVertexNormals();
      const st = texPair("soil", 512, soilFn, [1, 1], 6); this.rock.add(mesh(rg, new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: "#b8b4ac", roughness: 0.9, flatShading: true }), [0, -0.3, 0])); R.add(this.rock); }
    for (let i = 0; i < 12; i++) { const r = mesh(cyl(0.017, 0.017, 1, 6), M("#d0b078", 0.8)); r.visible = false; R.add(r); this.ropes.push(r); }
    R.add(this.bear);
  }
  grp(k: string, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; this.root.add(g); return g; }
  wp(ob: THREE.Object3D, l: V3 = [0, 0, 0]): V3 { const v = ob.localToWorld(new THREE.Vector3(...l)); return [v.x, v.y, v.z]; }
  rope(a: V3, b: V3) { const m = this.ropes[this.nRope++]; if (!m) return; m.visible = true; rodTo(m, a, b); }

  vill(p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string } = {}, pitch = 0): Figure {
    const fig = this.act("v", VILL, p, ry, pose, ph, { ...a, pitch }); fig.rotation.z = 0; this.fig = fig;
    if (!fig.userData.tools) { const P = fig.userData.parts as { hand: THREE.Group }; const coil = new THREE.Group(); coil.add(mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 18), M("#d0b078", 0.8), [0, -0.05, 0.1])); P.hand.add(coil); this.tools = { coil }; fig.userData.tools = true; }
    fig.updateMatrixWorld(true); return fig;
  }
  hand(): V3 { return this.wp((this.fig!.userData.parts as { hand: THREE.Group }).hand); }

  /** where the bag is */
  bagAt(f: number): BagS {
    const sway = 0.03 * Math.sin(f * 0.09);
    const fall = (t: number, from: V3, land: V3): BagS | null => { if (f < t) return null; const k = cl((f - t) / 10); return { p: [lerp(from[0], land[0], k), lerp(from[1], 0.3, k * k), lerp(from[2], land[2], k)], vis: true, rot: 1.4 * k, ground: k >= 1 }; };
    if (f < T.hang) return { p: [0, -5, 0], vis: false };
    if (f < T.between) { const top: V3 = [BT[0], lerp(1.0, BT[1] - 0.55, E(f, T.hang + 4, T.hang + 34)), BT[2]]; return fall(DROP1(), top, [BT[0] + 0.5, 0, BT[2] + 0.4]) ?? { p: top, vis: true, rot: sway }; }
    if (f < T.higher) { const top: V3 = [0, lerp(0.9, 2.95, E(f, T.between + 6, T.between + 40)), 0]; return fall(DROP2(), top, [0.6, 0, 0.5]) ?? { p: top, vis: true, rot: sway }; }
    if (f < T.counter) { const up = E(f, T.higher + 8, T.higher + 46), sag = E(f, T.sags + 4, T.sags + 34); const top: V3 = [BAG_X, lerp(2.95, 4.3, up) - 1.45 * sag, 0]; return fall(DROP3(), top, [0.8, 0, 0.6]) ?? { p: top, vis: true, rot: sway }; }
    const up = E(f, T.counter + 22, T.counter + 50); return { p: [BAG_X, lerp(0.9, 4.3, up), 0], vis: true, rot: sway + (f >= T.shake && f < T.nothing ? 0.18 * Math.sin(f * 0.7) : 0) };
  }

  pose(f: number): Cam {
    this.reset(); this.nRope = 0; this.ropes.forEach((r) => (r.visible = false));
    if (!this.fig) this.vill([0, 0, 0], 0, "stand", 0);
    Object.values(this.tools).forEach((t) => (t.visible = false));
    // ---- light: daylight -> night -> dawn ----
    const nk = E(f, T.night - 4, T.night + 16) * (1 - E(f, T.morning - 2, T.morning + 8)), mk = E(f, T.morning - 2, T.morning + 8);
    const col = (a: string, b: string, c: string) => new THREE.Color(a).lerp(new THREE.Color(b), nk).lerp(new THREE.Color(c), mk);
    this.skyMat.uniforms.top.value.copy(col(DAY.top, NIGHT.top, DAWN.top)); this.skyMat.uniforms.hor.value.copy(col(DAY.hor, NIGHT.hor, DAWN.hor));
    this.sun.intensity = lerp(lerp(2.6, 0, nk), 2.4, mk); this.sun.color.set(mk > 0.5 ? "#ffd8a8" : "#fff0d6");
    this.hemi.intensity = lerp(1.15, 2.1, nk); this.hemi.color.set(nk > 0.5 ? "#8aa0e0" : "#cfe2ff"); this.hemi.groundColor.set(nk > 0.5 ? "#4a4a64" : "#9a7448");
    this.moon.intensity = 3.4 * nk; this.fill.intensity = 1.8 * nk;
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(col("#b8cce0", "#1c2848", "#e0c8b0"));
    // ---- the torn sacks only in the opening ----
    this.P.torn.visible = f < T.hang;
    // ---- the bag, the ropes, the rock ----
    const B = this.bagAt(f); this.bag.visible = B.vis; this.bag.position.set(...B.p); this.bag.rotation.set(0, 0.3, B.rot ?? 0);
    if (B.ground) { this.bag.position.y = 0.32; this.bag.rotation.set(0, 0.4, Math.PI / 2); }
    const top = B.p, hung = B.vis && !B.ground;
    this.rock.visible = f >= T.counter - 2;
    let rockY = 0.3; if (f >= T.counter) rockY = lerp(0.3, 1.55, E(f, T.counter + 22, T.counter + 50)); this.rock.position.set(ROCK_X[0], rockY, ROCK_X[2]);
    this.people(f, B);
    if (f >= T.hang && f < T.between) { if (hung) { this.rope(BT, top); if (f < T.hang + 36) this.rope(BT, this.hand()); } }
    else if (f >= T.between && f < T.higher) { if (hung) { this.rope(AA, top); this.rope(AB, top); } }
    else if (f >= T.higher) {
      if (f < T.counter) { if (hung) { this.rope(top, PB); this.rope(PB, this.hand()); } }
      else { this.rope(top, PB); this.rope(PB, [ROCK_X[0], rockY, ROCK_X[2]]); if (f < T.counter + 22) this.rope([ROCK_X[0], rockY, ROCK_X[2]], this.hand()); } }
    // ---- the bear ----
    this.cam(camAt(f)); this.bearAct(f, B);
    // ---- bursts: every action and every fail ----
    const burst = (t: number, at: V3, kind: "leaf" | "bark" | "dust" | "grain", n = 40, life = 24) => { if (f < t || f >= t + life) return;
      const c = { leaf: ["#5a8a3a", "#c8a040"], bark: ["#6a4a2a", "#a07848"], dust: ["#c8b090", "#e0d0b0"], grain: ["#e8d08a", "#f0e0a0"] }[kind];
      this.puffs.column(f, { at, t0: t, t1: t + 4, k: n, life, rise: kind === "leaf" ? -1.2 : kind === "dust" ? 0.5 : 1.0, spread: kind === "dust" ? 1.8 : 1.4, size: kind === "dust" ? [0.2, 0.55] : [0.05, 0.035], col: c[0], op: 0.95, seed: t });
      this.puffs.column(f, { at, t0: t + 1, t1: t + 5, k: Math.round(n / 2), life, rise: kind === "leaf" ? -1.0 : 0.8, spread: 1.2, size: kind === "dust" ? [0.15, 0.45] : [0.04, 0.03], col: c[1], op: 0.9, seed: t + 7 }); };
    // opening: grain flying from the sacks as the bear rips them
    for (let t = 0; t < T.hang; t += 18) burst(t, [SACK[0] - 0.2, 0.35, SACK[2]], "grain", 30, 20);
    burst(T.hang + 34, BT, "leaf", 30, 30);                                              // the rope over the branch
    for (let t = T.climb + 12; t < DROP1(); t += 9) burst(t, [TA[0] + 0.35, 0.6 + 0.06 * (t - T.climb), 0.2], "bark", 14, 16);     // claws on the bark
    burst(DROP1(), BT, "leaf", 50, 30); burst(DROP1() + 10, [BT[0] + 0.5, 0.1, BT[2] + 0.4], "dust", 40, 26);
    burst(T.between + 40, [0, 3.6, 0], "leaf", 24, 26);
    burst(DROP2(), [0, 2.4, 0], "grain", 40, 24); burst(DROP2() + 10, [0.6, 0.1, 0.5], "dust", 40, 26);
    burst(T.higher + 30, PB, "leaf", 36, 30);
    burst(T.sags + 10, PB, "bark", 20, 20); burst(DROP3(), [BAG_X, 2.2, 0], "grain", 40, 24); burst(DROP3() + 10, [0.8, 0.1, 0.6], "dust", 40, 26);
    burst(T.counter + 2, [ROCK_X[0], 0.1, ROCK_X[2]], "dust", 30, 24); burst(T.counter + 30, PB, "leaf", 30, 30);
    burst(T.stays + 8, [BAG_X, 3.6, 0], "leaf", 16, 24);
    for (let t = T.climb2 + 4; t < T.stand2; t += 8) burst(t, [TA[0] + 0.35, 0.5 + 0.05 * (t - T.climb2), 0.2], "bark", 14, 16);
    burst(T.stand2 + 6, [0, 0.1, 0.4], "dust", 30, 24); burst(T.swipe2 + 8, [BAG_X - 0.3, 2.7, 0.2], "leaf", 12, 20);
    for (let t = T.shake; t < T.nothing + 10; t += 6) burst(t, [TB[0] + 1.0 * (hash(t) - 0.5), 6.6 + hash(t * 3), 1.0 * (hash(t * 7) - 0.5)], "leaf", 40, 40);
    burst(T.nothing + 6, [3.0, 0.1, -1.0], "dust", 30, 26);
    // ---- tree B sways while it is shaken ----
    this.trees[1].rotation.z = f >= T.shake && f < T.nothing + 6 ? 0.03 * Math.sin(f * 0.9) : 0;
    this.finish();
    return this.cam(camAt(f));
  }

  bearAt(f: number, B: BagS): { p: V3; ry: number; mode: string; ph: number; k?: number; vis?: boolean } {
    const PI = Math.PI, swipeK = (t: number) => Math.max(0, Math.sin(PI * cl((f - t) / 12)));
    if (f < T.hang) return { p: [-0.85, 0, 2.55], ry: PI / 2 - 0.15, mode: "tear", ph: f * 0.35 };
    if (f < T.between) { if (f < T.climb) return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
      const k = E(f, T.climb, T.climb + 12); if (k < 1) return { p: [lerp(2.6, TA[0] + 0.9, k), 0, lerp(2.0, 0.2, k)], ry: -PI / 2 - 0.4, mode: "walk", ph: f * 0.45 };
      const up = E(f, T.climb + 12, DROP1() - 2); return { p: [TA[0] + 0.62, 1.5 * up, 0.25], ry: -PI / 2 + 0.25, mode: "climb", ph: f * 0.5 }; }
    if (f < T.higher) { if (f < T.reach - 8) return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
      if (f < T.stands) { const k = E(f, T.reach - 8, T.reach + 6); return { p: [lerp(3.0, -1.05, k), 0, lerp(1.0, 0.25, k)], ry: PI / 2 - 0.25, mode: k < 1 ? "walk" : "sniff", ph: f * 0.45 }; }
      if (B.ground) return { p: [0.0, 0, 0.45], ry: PI / 2 + 0.3, mode: "tear", ph: f * 0.35 };
      return { p: [-0.35, 0, 0.25], ry: PI / 2 - 0.2, mode: "stand", ph: f * 0.3, k: swipeK(T.swipe - 2) }; }
    if (f < T.counter) { if (f < T.toohigh - 6) return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
      if (B.ground) return { p: [0.2, 0, 0.55], ry: PI / 2 + 0.3, mode: "tear", ph: f * 0.35 };
      const sw2 = f < T.sags ? swipeK(T.toohigh + 4) + swipeK(T.toohigh + 18) : swipeK(DROP3() - 12); return { p: [BAG_X - 0.5, 0, 0.25], ry: PI / 2 - 0.2, mode: "stand", ph: f * 0.3, k: sw2 }; }
    if (f < T.night) { if (f < T.stays - 4) return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
      return { p: [BAG_X - 0.5, 0, 0.25], ry: PI / 2 - 0.2, mode: "stand", ph: f * 0.3, k: swipeK(T.stays + 4) + swipeK(T.stays + 18) }; }
    if (f < T.climb2) return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
    if (f < T.stand2) { const up = E(f, T.climb2, T.stand2 - 4); return { p: [TA[0] + 0.62, 2.1 * up, 0.25], ry: -PI / 2 + 0.25, mode: "climb", ph: f * 0.5 }; }
    if (f < T.shake) return { p: [BAG_X - 0.5, 0, 0.25], ry: PI / 2 - 0.2, mode: "stand", ph: f * 0.3, k: f >= T.swipe2 ? swipeK(T.swipe2 + 2) + swipeK(T.swipe2 + 14) : 0 };
    if (f < T.nothing + 4) return { p: [TB[0] - 0.95, 0, 0.2], ry: PI / 2 - 0.15, mode: "shake", ph: f * 0.9 };
    if (f < T.morning) { const k = E(f, T.nothing + 4, T.morning); return { p: [lerp(1.0, 4.5, k), 0, lerp(0.4, -3.5, k)], ry: 2.4, mode: "walk", ph: f * 0.4 }; }
    return { p: [0, 0, 0], ry: 0, mode: "walk", ph: 0, vis: false };
  }
  bearAct(f: number, B: BagS) {
    const b = this.bearAt(f, B); this.bear.visible = b.vis !== false; if (!this.bear.visible) return;
    this.bear.position.set(...b.p); this.bear.rotation.y = b.ry; poseBear(this.bear, b.mode, b.ph, b.k ?? 0);
    // upright against the sky it would read as a silhouette: a fill from the camera side, a rim from behind, and a lifted albedo
    const up = ["stand", "climb", "shake"].includes(b.mode), cp = this.camPos, chest: V3 = [b.p[0], b.p[1] + (up ? 1.6 : 0.9), b.p[2]];
    const tc = new THREE.Vector3(cp[0] - chest[0], cp[1] - chest[1], cp[2] - chest[2]).normalize();
    this.bearL.position.set(chest[0] + 1.6 * tc.x, chest[1] + 0.6, chest[2] + 1.6 * tc.z); this.bearL.intensity = up ? 9 : 3;
    this.bearRim.position.set(chest[0] - 1.4 * tc.x, chest[1] + 1.0, chest[2] - 1.4 * tc.z); this.bearRim.intensity = up ? 7 : 2;
    const fm = this.bear.userData.furM as THREE.MeshStandardMaterial; fm.color.setScalar(up ? 1.45 : 1.1); fm.emissive.set("#2a1608"); fm.emissiveIntensity = up ? 0.6 : 0.2;
  }
  camPos: V3 = [0, 1, 6];

  people(f: number, B: BagS) {
    const PI = Math.PI, pull = (ph: number) => ({ armR: -2.5 + 0.5 * Math.sin(ph), armL: -2.3 - 0.5 * Math.sin(ph) });
    const coil = () => { const t = this.tools.coil; t.visible = true; t.rotation.x = 0.3; };
    if (f < T.hang) { this.vill([-1.25, 0, -0.2], 0.55, f < T.rope ? "shock" : "stand", f * 0.2, { face: f < T.rope ? "o" : "frown", armR: f < T.rope ? undefined : -0.9 }); if (f >= T.rope) coil(); }
    else if (f < T.between) { const pulling = f < T.hang + 36; this.vill([-1.15, 0, 1.9], pulling ? -2.4 : -2.2, pulling ? "stand" : f > DROP1() ? "shock" : "stand", f * 0.25, pulling ? pull(f * 0.6) : { face: f > T.climb ? "o" : "calm" }); }
    else if (f < T.higher) { const tying = f < T.between + 40; this.vill([2.0, 0, -0.7], -2.0, tying ? "stand" : f > DROP2() ? "shock" : "stand", f * 0.25, tying ? pull(f * 0.6) : { face: f > T.stands ? "o" : "smile" }); }
    else if (f < T.counter) { const slip = E(f, T.sags + 4, T.sags + 34); this.vill([2.6 - 0.3 * slip, 0, -0.5 - 0.2 * slip], -2.3, slip > 0 ? "climb" : "stand", f * 0.4, slip > 0 ? { face: "o" } : { ...pull(f * 0.6), face: "frown" }); }
    else if (f < T.night) { const tie = f < T.counter + 22; this.vill([2.55, 0, -0.2], -2.4, tie ? "kneel" : f > T.stays ? "cheer" : "stand", f * 0.3, tie ? { armR: -0.9, armL: -0.7, face: "calm" } : { face: "grin" }); }
    else if (f < T.morning) { this.fig!.visible = false; void B; }
    else { const k = E(f, T.morning + 6, T.morning + 30); this.vill([1.1, 0, 1.0], 0.2 + 0.2 * k, k > 0.3 ? "cheer" : "stand", f * 0.3, { face: "grin" }); }
    void PI;
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), Math.max(0.15, c[1] + oo.d * Math.sin(el)), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] + 12, c[1] + 22, c[2] + 10); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    const bk = new THREE.Vector3(c[0] - pos[0], 0, c[2] - pos[2]).normalize();
    this.moon.position.set(c[0] + 10 * bk.x, c[1] + 9, c[2] + 10 * bk.z); this.moon.target.position.set(...c); this.moon.target.updateMatrixWorld();
    this.fill.position.set(pos[0], pos[1] + 6, pos[2]); this.fill.target.position.set(...c); this.fill.target.updateMatrixWorld();
    this.focus = oo.d; this.camPos = pos; return { pos, look: c, fov: oo.fov ?? 42 }; }

  /** depth of field: the scene into a float target with depth, then a disc blur by circle of confusion, then tone mapping */
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
    const sz = r.getDrawingBufferSize(new THREE.Vector2());
    if (!this.rt || this.rt.width !== sz.x || this.rt.height !== sz.y) {
      this.rt?.dispose(); const dt = new THREE.DepthTexture(sz.x, sz.y); dt.type = THREE.UnsignedIntType;
      this.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: dt, samples: 4 });
      if (!this.post) { this.post = new THREE.ShaderMaterial({
        uniforms: { tC: { value: null }, tD: { value: null }, near: { value: 0.3 }, far: { value: 3000 }, focus: { value: 6 }, px: { value: new THREE.Vector2() }, maxR: { value: 10 } },
        vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform float near; uniform float far; uniform float focus; uniform vec2 px; uniform float maxR; varying vec2 vU;
          float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
          float coc(vec2 u){ float z = lin(texture2D(tD, u).r); float c = (z - focus) / z; return clamp(c > 0.0 ? c * 1.6 : -c * 0.9, 0.0, 1.0) * maxR; }
          void main(){ float c0 = coc(vU); vec3 acc = texture2D(tC, vU).rgb; float w = 1.0;
            for (int i = 0; i < 32; i++) { float fi = float(i) + 0.5; float a = fi * 2.39996; float rr = sqrt(fi / 32.0) * maxR; vec2 o = vec2(cos(a), sin(a)) * rr;
              vec2 u = vU + o * px; float ci = coc(u); float wi = smoothstep(rr - 1.0, rr + 1.0, min(ci, c0 + 2.0) ); acc += texture2D(tC, u).rgb * wi; w += wi; }
            gl_FragColor = vec4(acc / w, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
        const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.pScene.add(q); }
    }
    r.setRenderTarget(this.rt); r.render(this.scene, cam); r.setRenderTarget(null);
    const u = this.post!.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = this.focus;
    u.px.value.set(1 / sz.x, 1 / sz.y); u.maxR.value = 0.009 * sz.y;
    r.render(this.pScene, this.pCam);
  }
}
