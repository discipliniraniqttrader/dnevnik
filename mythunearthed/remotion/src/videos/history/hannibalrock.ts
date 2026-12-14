// History Reloaded v3, "Hannibal's rock" (the Alps, 218 BC). Formula: question hook -> absurd fails -> real fix -> twist.
// REBUILT 14.12.2026 (v4 look, reel style): real Alps instead of the earth cross-section. One world along z (camera on -x):
// a narrow snowy path (x 0..LEDGE) cut along a mountainside: a gentle snow slope on the camera side, a cliff edge on the far side
// (+x) dropping to a valley ~60 m below, the far valley wall and three hazy layered ranges beyond. The path: flat foot (z < 6),
// climbing to the summit plateau (z 46..66, y 10) where the giant rock sits, then down into Italy (green meadows, z > 94).
// The rock: a noise-displaced boulder with vertex colour (lichen, strata, snow cap); three crack planes split it into convex
// chunks (the crack lines are drawn on the same planes, so they open exactly where it breaks); the chunks are levered over the edge.
import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import words from "../../../data/hr_hannibal_rock_words.json";
import { noiseTex, woodTex, soilTex } from "./hrworld";
import { HRStage, E, hump, cl, lerp, mesh, side, shotAt, clock, flick, hash, phaseFn, elephant, poseElephant, Shot, Cam, V3, Word, PersonOpts, Figure, skinTone } from "./hrkit";

export const HNW = words.words as Word[];
export const HN_FRAMES = Math.ceil(words.duration * 30);
const { S, SW } = clock(HNW);
// sentence 0 = the cold open ("This rock is blocking Hannibal's army. So they set it on fire."), 1 = the question.
const ITALY = SW(19, "into") - 2;
export const T = {
  open2: SW(0, "so") - 2, q: S(1) - 3, q2: SW(1, "elephants") - 2, qa: SW(1, "alps") - 2,
  bc: S(2) - 4, invade: S(2) - 4, sail: S(3) - 4, navy: S(4) - 4, coast: S(5) - 4, army: S(5) - 4, mtn: S(5) - 4, walk: S(6) - 4, snow: S(7) - 4,
  slide: S(8) - 4, boulders: S(9) - 4, climb: S(9) - 4, top: S(9) - 4, rock: S(10) - 4, smash: S(11) - 4, bounce: S(12) - 4, push: S(13) - 4,
  weighs: S(14) - 4, back: S(15) - 4, not: S(15) - 4, trees: S(15) - 4, pile: SW(15, "pile") - 2, fire: SW(15, "fire") - 2, wine: S(16) - 4,
  pour: SW(16, "pour") - 2, cracks: S(17) - 4, hack: S(18) - 4, walkin: S(19) - 4, died: ITALY, matter: ITALY, italy: ITALY + 6, end: HN_FRAMES,
};

// ---------------- cast (winter kit: bronze helmets, wool cloaks, beards) ----------------
const HAN: PersonOpts = { tunic: "#5a2a8a", legs: "#5a2a8a", cape: "#e0a820", hat: "roman", hatCol: "#f4f0e8", beard: "#1a120c", skin: skinTone(2), sash: "#e0a820", belt: "#e0a820" };
const SOL = (i: number): PersonOpts => ({ tunic: ["#b08a5a", "#8a6a4a", "#a0603a", "#7a7a5a"][i % 4], legs: "#4a3a2e", skin: skinTone(1 + (i % 3)), hair: "#1a1410",
  beard: i % 5 === 2 ? undefined : ["#2a1e16", "#5a3a20", "#1a1410", "#8a6a4a"][i % 4], hat: (["roman", "hood", "roman", "headband", "hood"] as const)[i % 5], hatCol: ["#b8862a", "#6a5a4a", "#c89a4a", "#a03a2a", "#4a5a6a"][i % 5], belt: "#3a2a1a",
  cape: ["#6a2418", "#4a3a2a", "#5a4a3a", "#3a4a5a"][(i + 1) % 4], shield: i % 3 === 1 ? "#b8862a" : undefined });
const ROMAN = (i: number): PersonOpts => ({ tunic: "#b8241c", legs: "#5a3a2a", hat: "roman", hatCol: "#c8241c", shield: "#b8241c", skin: skinTone(i % 3), beard: i % 3 === 2 ? "#2a1e16" : undefined, belt: "#3a2a1a" });
const FACE = -Math.PI / 2, R = Math.PI;

// ---------------- the Alpine profile ----------------
const P0 = 6, SUM0 = 46, SUM1 = 66, SY = 10, RZ = 55, EL = 0.75, LEDGE = 3.4, VY = -58;
export const hnStamps = () => [
  { a: T.open2 + 4, b: T.q - 2, text: "FIRE!", col: "#ff5a2a" },
  { a: T.q2, b: T.bc - 2, text: "x37", col: "#ffd84a" },
  { a: T.navy + 36, b: T.coast - 2, text: "X", col: "#ff3a2a" },
  { a: T.slide + 10, b: T.boulders - 2, text: "WHOOPS", col: "#9ad8ff" },
  { a: T.bounce + 2, b: T.push - 2, text: "CLANG!", col: "#ffffff" },
  { a: T.weighs + 6, b: T.back - 2, text: "X", col: "#ff3a2a" },
  { a: T.not + 4, b: T.trees - 2, text: "NO WAY", col: "#ff5a2a" },
  { a: T.cracks + 4, b: T.hack, text: "CRACK!", col: "#ffd84a" },
].filter((s) => s.b > s.a);
/** height of the path at z */
export const Hz = (z: number) => (z < P0 ? 0 : z < SUM0 ? ((z - P0) / (SUM0 - P0)) * SY : z < SUM1 ? SY : Math.max(0, SY - (z - SUM1) * 0.36));
const SEA = -82, Z0 = -40, Z1 = 140, RAM = T.navy + 30;

// ---------------- noise ----------------
const sm = (t: number) => t * t * (3 - 2 * t);
const vn3 = (x: number, y: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k);
  const h = (a: number, b: number, c: number) => hash(a * 157.31 + b * 311.7 + c * 74.7);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(l(l(h(i, j, k), h(i + 1, j, k), u), l(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), l(l(h(i, j, k + 1), h(i + 1, j, k + 1), u), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
};
const fbm3 = (x: number, y: number, z: number, o = 4) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn3(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2.03; } return s / n; };
const fbm2 = (x: number, z: number, o = 4) => fbm3(x, 0.37, z, o);
const ridged = (x: number, z: number) => { let s = 0, a = 0.55, f = 1; for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(2 * vn3(x * f, 1.7, z * f) - 1)) ** 2; a *= 0.48; f *= 2.1; } return s; };
const C = (h: string) => new THREE.Color(h);
const mixC = (a: THREE.Color, b: THREE.Color, t: number) => a.clone().lerp(b, cl(t));

// ---------------- terrain ----------------
const dropK = (z: number) => cl((z + 6) / 10) * cl((104 - z) / 22);
/** terrain height: camera-side slope (x < 0), the path (0..LEDGE), the lip, the cliff, the valley, the far valley wall */
const terrainY = (x: number, z: number) => {
  const b = Hz(z), dk = dropK(z), n = fbm2(x * 0.22, z * 0.22);
  if (x < 0) return b - -x * lerp(0.06, 0.3, dk) + 1.1 * (n - 0.5) * cl(-x / 3) + 0.03 * Math.sin(z * 3.1);
  if (x <= LEDGE) return b + 0.05 * (n - 0.5) + 0.04 * Math.sin((x / LEDGE) * Math.PI);
  const e = x - LEDGE, lip = 0.32 * Math.exp(-(((e - 0.35) / 0.3) ** 2)) * (0.5 + n);
  const fall = (b - VY) * (1 - Math.exp(-Math.max(0, e - 0.45) / 3.2)), cliffN = 4.5 * (fbm2(x * 0.18 + 9, z * 0.35) - 0.5) * cl((e - 1) / 3) * cl((40 - e) / 10);
  const far = e > 60 ? (e - 60) * 0.42 * (0.6 + 0.8 * fbm2(z * 0.03, 4.1)) : 0;
  return lerp(b + 0.4 * (n - 0.5) * cl(e / 2), b + lip - fall + cliffN + far + 2.2 * (fbm2(x * 0.05, z * 0.05) - 0.5) * cl(e / 20), dk);
};
const buildTerrain = () => {
  const xs: number[] = []; const pushR = (a: number, b: number, s: number) => { for (let x = a; x < b - 1e-6; x += s) xs.push(x); };
  pushR(-46, -8, 2); pushR(-8, 0, 0.5); pushR(0, LEDGE, 0.34); pushR(LEDGE, LEDGE + 4, 0.2); pushR(LEDGE + 4, LEDGE + 22, 0.6); pushR(LEDGE + 22, 80, 2.4); pushR(80, 150, 5); xs.push(150);
  const zs: number[] = []; for (let z = Z0; z <= Z1 + 1e-6; z += 0.5) zs.push(z);
  const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = (j * nx + i) * 3; pos[o] = xs[i]; pos[o + 1] = terrainY(xs[i], zs[j]); pos[o + 2] = zs[j]; }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.getAttribute("normal") as THREE.BufferAttribute;
  const snow = C("#d4dce6"), snowB = C("#aebdcf"), rock = C("#6c6660"), rockD = C("#46423e"), track = C("#8e8172"), grass = C("#8a8466"), italy = C("#7ea84a"), forest = C("#3e5a3c"), meadow = C("#9a9070"), alpS = C("#c4ccd6");
  const uv = new Float32Array(nx * nz * 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = xs[i], z = zs[j], y = pos[k * 3 + 1], ny = nrm.getY(k), n = fbm2(x * 0.6, z * 0.6), n2 = fbm2(x * 2.2 + 3, z * 2.2), hz = Hz(z), dk = dropK(z);
    const high = cl((hz - 1.5) / 3) * (z < 100 ? 1 : 0), lowland = 1 - high;
    let c: THREE.Color;
    // rock everywhere steep; strata bands on the cliffs
    const strata = 0.08 * Math.sin(y * 1.7 + n * 5) + 0.12 * (n2 - 0.5);
    c = mixC(rockD, rock, 0.5 + strata * 3 + (n - 0.5));
    const flat = sm(cl((ny - 0.62) / 0.2));
    if (x >= -0.2 && x <= LEDGE + 0.15) {                                   // the path: trodden snow over gravel, bare at the foot
      const tr = cl(0.5 + 1.6 * (n2 - 0.5) + 0.35 * Math.cos((x - LEDGE / 2) * 2.2));
      c = high > 0.02 ? mixC(track, mixC(snowB, snow, n), 0.25 + 0.55 * tr * high) : mixC(track, grass, cl(Math.abs(x - LEDGE / 2) / 2 - 0.3 + n2 * 0.5));
    } else if (y < VY + 8 && dk > 0.5) {                                    // the valley floor: forest + meadows, cold shade
      c = mixC(forest, meadow, sm(cl((fbm2(x * 0.12, z * 0.12) - 0.4) * 4)));
      c = mixC(c, snow, flat * cl((y - VY - 3) / 4) * 0.5);
    } else if (flat > 0) {
      const snowy = high > 0.02 || y > 6 || (x > LEDGE + 30 && y > VY + 22);
      const base = snowy ? mixC(snowB, snow, n + 0.2) : lowland > 0.5 && z > 90 ? mixC(italy, C("#6f8a4c"), n2) : mixC(mixC(grass, meadow, n2), alpS, 0.35 + 0.5 * n);
      c = mixC(c, base, flat);
    }
    if (x < -0.2 && high > 0.02) c = mixC(c, snow, 0.55 + 0.45 * flat);      // camera-side slope: snowfield with rock showing through
    const o = k * 3; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
    uv[k * 2] = (x + z) / 3; uv[k * 2 + 1] = (y + z * 0.5) / 3;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const dt = noiseTex(41, [238, 238, 238], 0.35).clone(); dt.repeat.set(1, 1); dt.needsUpdate = true;
  void dt; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })); m.receiveShadow = true; m.castShadow = true; return m;
};
/** the cliff below the path's far edge: a near-vertical rock face (light grey, strata, snow on the ledges) down to the valley */
const cliffX = (y: number, z: number, top: number) => { const s = (((y + 2 * fbm2(z * 0.08, y * 0.05)) / 3.2) % 1 + 1) % 1;
  return LEDGE + 0.55 + (top - y) * 0.15 + 1.4 * fbm2(y * 0.12 + z * 0.04, z * 0.11) + 0.45 * (s < 0.16 ? 1 - s / 0.16 : 0) + 0.25 * (fbm2(y * 0.6, z * 0.6) - 0.5); };
const buildCliff = () => {
  const zs: number[] = []; for (let z = -8; z <= 106; z += 0.5) zs.push(z); const NY = 130, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const lite = C("#a8a39b"), mid = C("#8a857e"), dark = C("#5c5852"), snow = C("#e4eaf2");
  zs.forEach((z) => { const top = Hz(z) + 0.25, dk = dropK(z), bot = top - (top - VY + 2) * dk;
    for (let j = 0; j <= NY; j++) { const y = lerp(top, bot, j / NY), x = dk < 0.02 ? LEDGE + 0.6 : cliffX(y, z, top), n = fbm2(y * 0.4 + 3, z * 0.4), s = (((y + 2 * fbm2(z * 0.08, y * 0.05)) / 3.2) % 1 + 1) % 1;
      pos.push(x, y, z); let c = mixC(mid, lite, n + 0.15 * Math.sin(y * 3.1));
      if (s > 0.84) c = mixC(c, dark, 0.7); if (s < 0.05 && fbm2(z * 0.5, y * 0.3 + 7) > 0.45) c = mixC(c, snow, 0.85);
      c = mixC(c, C("#b8c6d6"), cl((top - y - 25) / 60) * 0.5); col.push(c.r, c.g, c.b); } });
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, b = a + 1, c = a + NY + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); planarUV(g, 0.35);
  const t = noiseTex(39, [220, 216, 210], 0.5).clone(); t.needsUpdate = true;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: 4, roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; return m;
};
/** a thin river winding along the valley floor */
const buildRiver = () => { const pos: number[] = [], idx: number[] = []; let n = 0;
  for (let z = -4; z <= 100; z += 1) { const x = LEDGE + 32 + 8 * Math.sin(z * 0.045) + 3 * Math.sin(z * 0.13), w = 1.6 + 0.6 * Math.sin(z * 0.2);
    const y = Math.min(terrainY(x - w, z), terrainY(x, z), terrainY(x + w, z)) + 0.35; pos.push(x - w, y, z, x + w, y, z); if (n) idx.push(n * 2 - 2, n * 2, n * 2 - 1, n * 2 - 1, n * 2, n * 2 + 1); n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#7ab8e8", emissive: C("#2a6aa0"), emissiveIntensity: 0.5, roughness: 0.15, side: THREE.DoubleSide })); };
/** a distant range: a ridged heightfield band at depth x0, vertex-coloured rock/snow, washed toward the haze colour */
const ridgeRange = (x0: number, amp: number, haze: number, seed: number, y0: number) => {
  const nx = 26, nz = 150, W = 140, z0 = -500, z1 = 620, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const hz = C("#b9c9dc"), rock = C("#4a5260"), snow = C("#f4f8fc");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 - W / 2 + (i / nx) * W, z = z0 + (j / nz) * (z1 - z0), bell = Math.sin((i / nx) * Math.PI) ** 0.8;
    const r = ridged((x + seed * 31) * 0.012, (z + seed * 17) * 0.009), y = y0 + amp * r * bell;
    pos.push(x, y, z); const sn = sm(cl((y - y0 - amp * 0.42 + 8 * (fbm2(x * 0.05, z * 0.05) - 0.5)) / (amp * 0.12)));
    const c = mixC(mixC(rock, snow, sn), hz, haze); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false }));
};

// ---------------- the rock ----------------
const RR = 2.05, RS = new THREE.Vector3(1.0, 0.92, 1.12), RC = new THREE.Vector3(1.6, SY + RR * 0.92 - 0.2, RZ);
const FACETS = Array.from({ length: 16 }, (_, i) => { const a = hash(i * 3.1 + 1) * Math.PI * 2, y = hash(i * 5.7 + 2) * 1.6 - 0.75, r = Math.sqrt(1 - y * y); return { n: new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), h: 0.8 + 0.14 * hash(i * 7.3 + 3) }; });
const rDir = (d: THREE.Vector3) => { let t = 1.15; for (const fc of FACETS) { const c = d.dot(fc.n); if (c > 0.05) t = Math.min(t, fc.h / c); }
  return RR * t * (1 + 0.12 * (fbm3(d.x * 1.6 + 5, d.y * 1.6, d.z * 1.6) - 0.5) + 0.05 * (fbm3(d.x * 5.2, d.y * 5.2 + 3, d.z * 5.2) - 0.5) + 0.018 * (fbm3(d.x * 14, d.y * 14, d.z * 14) - 0.5)); };
const surf = (d: THREE.Vector3) => d.clone().multiplyScalar(rDir(d)).multiply(RS);
const rockCol = (p: THREE.Vector3, d: THREE.Vector3) => {
  const n = fbm3(p.x * 1.1, p.y * 1.1, p.z * 1.1), n2 = fbm3(p.x * 3.3 + 2, p.y * 3.3, p.z * 3.3);
  let c = mixC(C("#4e4a46"), C("#8a847c"), n * 0.9 + 0.12 * Math.sin(p.y * 4.5 + n * 6) + 0.25 * (n2 - 0.5));
  if (fbm3(p.x * 2.1 + 7, p.y * 2.1, p.z * 2.1) > 0.6) c = mixC(c, C("#8a8450"), 0.45);                 // lichen
  c = mixC(c, C("#2e2a28"), 0.5 * cl((-d.y - 0.55) / 0.3));                                                  // damp underside
  return mixC(c, C("#f2f6fa"), sm(cl((d.y - 0.8 + 0.3 * (n2 - 0.5)) / 0.12)));                              // a little snow on top
};
/** emissive heat only near the fire (bottom of the rock), mottled */
const heatGradient = (m: THREE.MeshStandardMaterial) => { m.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vHp;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\n vHp = position;");
  sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 vHp;\nvoid main() {").replace("#include <emissivemap_fragment>",
    "#include <emissivemap_fragment>\n totalEmissiveRadiance *= smoothstep(0.2, -1.7, vHp.y) * (0.55 + 0.45 * sin(vHp.x * 7.0 + sin(vHp.z * 9.0) * 2.0) * sin(vHp.z * 6.0 + vHp.y * 5.0));"); }; };
const rockTex = () => { const t = noiseTex(37, [200, 196, 190], 0.7).clone(); t.repeat.set(1, 1); t.needsUpdate = true; return t; };
/** planar UVs from position (box-ish projection: the dominant normal axis picks the plane) */
const planarUV = (g: THREE.BufferGeometry, k = 0.9) => { if (!g.getAttribute("normal")) g.computeVertexNormals(); const p = g.getAttribute("position") as THREE.BufferAttribute, n = g.getAttribute("normal") as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [x, z] : [x, y]; uv[i * 2] = u * k; uv[i * 2 + 1] = v * k; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); };
const PLANES = [{ n: new THREE.Vector3(0.18, 0.12, 1).normalize(), c: 0.12 }, { n: new THREE.Vector3(0.12, 1, -0.2).normalize(), c: 0.1 }, { n: new THREE.Vector3(0.3, -0.5, 0.8).normalize(), c: -0.55 }];
const makeRock = () => {
  const g = new THREE.Group(); g.position.copy(RC);
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 30); geo.deleteAttribute("normal"); geo.deleteAttribute("uv"); geo = mergeVertices(geo);
  const p = geo.getAttribute("position") as THREE.BufferAttribute, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), surfPts: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const s = surf(v); p.setXYZ(i, s.x, s.y, s.z); const c = rockCol(s, v); col.set([c.r, c.g, c.b], i * 3); surfPts.push(s); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); planarUV(geo);
  const rt = rockTex(); const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, map: rt, bumpMap: rt, bumpScale: 2.5, emissive: C("#ff4a10"), emissiveIntensity: 0 }); heatGradient(mat);
  const whole = mesh(geo, mat); g.add(whole);
  // crack curves on each plane, grown from the point facing the camera (-x) both ways
  const crackMat = new THREE.MeshBasicMaterial({ color: "#1a0c06" });
  const cracks: THREE.Mesh[] = [], planePts: THREE.Vector3[][] = [];
  PLANES.forEach((pl, k) => {
    const u = new THREE.Vector3().crossVectors(pl.n, new THREE.Vector3(1, 0, 0)); if (u.lengthSq() < 1e-3) u.set(0, 1, 0); u.normalize(); const w = new THREE.Vector3().crossVectors(pl.n, u).normalize();
    const cc = pl.c / RR, rr = Math.sqrt(1 - cc * cc), at = (a: number, wig: number) => { const d = pl.n.clone().multiplyScalar(cc).addScaledVector(u, rr * Math.cos(a)).addScaledVector(w, rr * Math.sin(a));
      d.addScaledVector(pl.n, wig * (0.16 * (fbm3(a * 4 + k * 9, 1, 2) - 0.5) + 0.07 * (fbm3(a * 22, k, 5) - 0.5) + 0.025 * (hash(Math.floor(a * 40) + k * 99) - 0.5))).normalize(); return d; };
    let a0 = 0, best = -9; for (let a = 0; a < Math.PI * 2; a += 0.02) { const s = -at(a, 0).x; if (s > best) { best = s; a0 = a; } }
    const pts: THREE.Vector3[] = []; for (let a = 0; a < Math.PI * 2; a += 0.05) pts.push(surf(at(a, 0))); planePts.push(pts);
    for (const sg of [-1, 1]) { const cp: THREE.Vector3[] = []; for (let s = 0; s <= 1.0001; s += 1 / 110) { const d = at(a0 + sg * s * 2.7, 1); cp.push(surf(d).multiplyScalar(1.012)); }
      const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp, false, "centripetal"), 200, 0.032, 5, false), crackMat, [0, 0, 0], false); t.userData.full = (t.geometry.index as THREE.BufferAttribute).count; g.add(t); cracks.push(t); }
  });
  // chunks: convex hulls of the surface points in each sign cell + the plane rims + the centre
  const sgn = (q: THREE.Vector3, k: number) => { const d = q.clone().divide(RS); return d.dot(PLANES[k].n) - PLANES[k].c >= 0 ? 1 : 0; };
  const chunks: { m: THREE.Mesh; dir: THREE.Vector3 }[] = [];
  const cmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: rt, bumpMap: rt, bumpScale: 3, emissive: C("#ff5a18"), emissiveIntensity: 0 }); heatGradient(cmat);
  for (let cell = 0; cell < 8; cell++) {
    const pts = surfPts.filter((q) => sgn(q, 0) === (cell & 1) && sgn(q, 1) === ((cell >> 1) & 1) && sgn(q, 2) === ((cell >> 2) & 1));
    if (pts.length < 40) continue;
    planePts.forEach((pp, k) => pp.forEach((q) => { let ok = true; for (let j = 0; j < 3; j++) if (j !== k && sgn(q, j) !== ((cell >> j) & 1)) ok = false; if (ok) pts.push(q.clone().multiplyScalar(0.995)); }));
    const ctr = new THREE.Vector3(); PLANES.forEach((pl) => ctr.addScaledVector(pl.n, pl.c * 0.6)); pts.push(ctr);
    const hg = new ConvexGeometry(pts), hp = hg.getAttribute("position") as THREE.BufferAttribute, hc = new Float32Array(hp.count * 3);
    for (let i = 0; i < hp.count; i++) { v.fromBufferAttribute(hp, i); const d = v.clone().divide(RS).normalize(), inner = v.clone().divide(RS).length() < 0.93 * rDir(d);
      const c = inner ? mixC(C("#a89a88"), C("#cfc2b0"), fbm3(v.x * 3, v.y * 3, v.z * 3)) : rockCol(v, d); hc.set([c.r, c.g, c.b], i * 3); }
    hg.setAttribute("color", new THREE.BufferAttribute(hc, 3)); planarUV(hg);
    const dir = pts.reduce((a, q) => a.add(q), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    const m = mesh(hg, cmat); g.add(m); m.visible = false; chunks.push({ m, dir });
  }
  chunks.sort((a, b) => a.dir.z - b.dir.z || a.dir.y - b.dir.y);
  return { g, whole, mat, cracks, crackMat, chunks, cmat };
};
/** the rock surface along z in front of the rock (for placing people against it): the z where the -z face is at height y, lateral x */
const faceZ = (x: number, y: number) => { const dx = (x - RC.x) / (RR * RS.x * 1.05), dy = (y - RC.y) / (RR * RS.y * 1.05); return RC.z - RR * RS.z * 1.02 * Math.sqrt(Math.max(0.05, 1 - dx * dx - dy * dy)); };

// ---------------- materials + world ----------------
const makeMats = () => {
  const S2 = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const bark = woodTex().clone(); bark.repeat.set(1, 3); bark.needsUpdate = true;
  return {
    rock2: S2({ map: noiseTex(33, [118, 112, 106], 0.5) }), snow: S2({ color: "#eef2f6", roughness: 0.7 }),
    sea: new THREE.MeshStandardMaterial({ color: "#1e5a8a", roughness: 0.18, metalness: 0.15 }), seabed: S2({ map: soilTex() }),
    wood: S2({ map: woodTex(), color: "#a87448" }), dark: S2({ map: woodTex(), color: "#5a3a22" }), log: S2({ map: bark, color: "#7a5a3e", emissive: C("#a82a04"), emissiveIntensity: 0 }), logEnd: S2({ color: "#2a1a10", emissive: C("#ff4a08"), emissiveIntensity: 0 }),
    red: S2({ color: "#a82418" }), sail: S2({ color: "#f0e6d0", side: THREE.DoubleSide }), bronze: S2({ color: "#b8862a", metalness: 0.6, roughness: 0.4 }),
    pine: S2({ color: "#2a4a30" }), pineS: S2({ color: "#e8eef4", roughness: 0.8 }), shoulder: S2({ color: "#f4f8fc", roughness: 0.75 }),
  };
};
type Mats = ReturnType<typeof makeMats>;

const galley = (M: Mats) => {
  const g = new THREE.Group();
  const hull = mesh(new THREE.CylinderGeometry(0.9, 0.5, 9, 12, 1, false, Math.PI / 2, Math.PI), M.dark, [0, 0.6, 0]); hull.rotation.x = Math.PI / 2; hull.rotation.z = Math.PI; hull.scale.set(1.3, 1, 1); g.add(hull);
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.12, 8.6), M.wood, [0, 0.62, 0])); g.add(mesh(new THREE.BoxGeometry(2.3, 0.18, 8.8), M.red, [0, 0.5, 0]));
  const ram = mesh(new THREE.ConeGeometry(0.22, 1.2, 8), M.bronze, [0, 0.0, 5.0]); ram.rotation.x = Math.PI / 2; g.add(ram);
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 5, 8), M.dark, [0, 3.1, 0.6])); g.add(mesh(new THREE.BoxGeometry(0.05, 2.6, 3.2), M.sail, [0, 3.5, 0.6]));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.5, 3.2), M.red, [0, 4.6, 0.6]));
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const o = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), M.wood, [s * 1.6, 0.35, -3 + i * 0.95]); o.rotation.z = s * 1.1; g.add(o); }
  return g;
};
const pineTree = (M: Mats, s = 1, snowy = true) => { const t = new THREE.Group(); t.add(mesh(new THREE.CylinderGeometry(0.1 * s, 0.16 * s, 1.4 * s, 7), M.dark, [0, 0.7 * s, 0]));
  for (let i = 0; i < 5; i++) { const r = (1.05 - i * 0.18) * s, y = (1.0 + i * 0.62) * s; t.add(mesh(new THREE.ConeGeometry(r, 1.1 * s, 10), M.pine, [0, y, 0]));
    if (snowy) { const c = mesh(new THREE.ConeGeometry(r * 0.78, 0.5 * s, 10), M.pineS, [0, y + 0.3 * s, 0]); t.add(c); } }
  return t; };
const boulder = (M: Mats, r: number, seed: number) => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(r, 3); g.deleteAttribute("normal"); g = mergeVertices(g); const p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.28 * (fbm3(v.x / r * 1.4 + seed, v.y / r * 1.4, v.z / r * 1.4) - 0.5); p.setXYZ(i, v.x * k, v.y * k * 0.75, v.z * k); }
  g.computeVertexNormals(); return mesh(g, M.rock2); };

const build = (M: Mats, root: THREE.Group) => {
  const add = <T extends THREE.Object3D>(o: T) => { root.add(o); return o; };
  const terrain = add(buildTerrain()); add(buildCliff()); add(buildRiver());
  const ranges = [ridgeRange(230, 75, 0.25, 1, VY + 10), ridgeRange(400, 130, 0.5, 2, VY), ridgeRange(640, 190, 0.72, 3, VY - 20)]; ranges.forEach((r) => add(r));
  // rocks along the path lip and the camera-side slope; pines below the snow line and in Italy; forest dots in the valley
  for (let i = 0; i < 70; i++) { const z = Z0 + 4 + i * 2.5 + 1.3 * Math.sin(i * 7.1), far = i % 3 !== 0, x = far ? LEDGE + 0.25 + 0.6 * hash(i) : -0.8 - 4 * hash(i + 9), r = 0.18 + 0.4 * hash(i + 3);
    if (Math.abs(z - RZ) < (far ? 4 : 14)) continue; const b = add(boulder(M, r, i)); b.position.set(x, terrainY(x, z) + r * 0.25, z); b.rotation.y = i; }
  for (let i = 0; i < 8; i++) { const z = -30 + i * 4.3, x = LEDGE + 2 + 6 * hash(i + 40); const t = add(pineTree(M, 0.9 + 0.3 * hash(i), Hz(z) > 2)); t.position.set(x, terrainY(x, z) - 0.1, z); }
  for (let i = 0; i < 18; i++) { const z = 92 + i * 2.6, x = -1.5 - 6 * hash(i + 60) + (i % 2 ? 12 : 0); const t = add(pineTree(M, 1.1, false)); t.position.set(x, terrainY(x, z) - 0.1, z); }
  for (let i = 0; i < 90; i++) { const x = LEDGE + 24 + 50 * hash(i + 200), z = Z0 + (Z1 - Z0) * hash(i + 300); if (dropK(z) < 0.7) continue; const t = add(pineTree(M, 2.4, false)); t.position.set(x, terrainY(x, z) - 0.2, z); }
  // the landslide on the summit: rubble heaped on the path behind the rock
  for (let i = 0; i < 18; i++) { const r = 0.25 + 0.5 * hash(i + 70), b = add(boulder(M, r, i + 70)); b.position.set(0.3 + 3.0 * hash(i + 80), SY + r * 0.3, RZ + 2.2 + 3.5 * hash(i + 90)); }
  const rock = makeRock(); add(rock.g);
  // the fire: logs leaning against the rock (front + sides); flames are particles
  const pile = add(new THREE.Group());
  const logs = Array.from({ length: 20 }, (_, i) => { const a = -Math.PI * 0.95 + (i / 19) * Math.PI * 1.25, ca = Math.cos(a), sa = Math.sin(a);
    const foot = new THREE.Vector3(RC.x + 2.9 * Math.cos(a + Math.PI), SY + 0.1, RC.z + 3.1 * Math.sin(a + Math.PI)), top = new THREE.Vector3(RC.x + 1.6 * Math.cos(a + Math.PI), SY + 1.5 + 0.4 * hash(i), RC.z + 1.9 * Math.sin(a + Math.PI));
    void ca; void sa; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1, 9), [M.log, M.logEnd, M.logEnd]); l.castShadow = true; const d = top.clone().sub(foot);
    l.position.copy(foot).addScaledVector(d, 0.5); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); l.scale.y = d.length(); pile.add(l); return { l, foot, top }; });
  const fl = new THREE.PointLight("#ff8a30", 0, 30, 1.5); fl.position.set(RC.x - 3.0, SY + 1.6, RC.z - 1.5); add(fl);
  // the sea set: a wide sea plane, the raft, two galleys
  const sea = add(new THREE.Group()); const sp = mesh(new THREE.PlaneGeometry(900, 200).rotateX(-Math.PI / 2), M.sea, [250, 0, SEA], false); sp.receiveShadow = true; sea.add(sp);
  const raft = add(new THREE.Group()); raft.position.set(1.8, 0, SEA);
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 8), M.wood, [-1.6 + i * 0.4, 0.05, 0]); l.rotation.x = Math.PI / 2; raft.add(l); }
  raft.add(mesh(new THREE.BoxGeometry(3.6, 0.08, 0.3), M.dark, [0, 0.27, 2.4])); raft.add(mesh(new THREE.BoxGeometry(3.6, 0.08, 0.3), M.dark, [0, 0.27, -2.4]));
  const gal = [0, 1].map(() => { const g = galley(M); add(g); return g; });
  const pines = [0, 1, 2].map((i) => { const t = add(pineTree(M, 1.0)); t.position.set(2.75 + (i % 2) * 0.4, SY, RZ - 7.2 + i * 1.3); return t; });
  return { terrain, rock, pile, logs, fl, sea, raft, gal, pines };
};

// ---------------- shots ----------------
const SH = (a: number, b: number, z0: number, z1: number, y0: number, y1: number, d0: number, d1: number, yaw0: number, yaw1: number, h = 0.8, x = 1.6) =>
  side(a, b, { x, z: z0, y: y0, d: d0, h, yaw: yaw0 }, { x, z: z1, y: y1, d: d1, h, yaw: yaw1 });
const shots: Shot[] = [
  { at: 0, cam: SH(T.q, T.q2, -4, -2, 3.2, 3.4, 16, 14, -24, -16, 1.6) },
  { at: T.q2, cam: SH(T.q2, T.qa, -2, -1, 2.0, 2.0, 10, 9, -34, -28, 0.2) },
  { at: T.qa, cam: SH(T.qa, T.bc, 4, 8, 4.5, 7.0, 22, 24, -26, -20, 2.0) },
  { at: T.bc, cam: SH(T.bc, T.sail, 3.4 + T.bc * 0.035, 3.6 + T.sail * 0.035, 3.0, 3.0, 9, 8, -32, -24, 0.5) },
  { at: T.sail, cam: SH(T.sail, RAM - 8, 3.4 + T.sail * 0.035, 3.6 + RAM * 0.035, 3.2, 3.6, 12, 13, -40, -34, 0.8) },
  { at: RAM - 8, cam: SH(RAM - 8, RAM + 8, SEA + 3, SEA + 2.6, 2.2, 2.1, 15, 14, -12, -10, 1.4, 1.8) },
  { at: RAM + 8, cam: SH(RAM + 8, T.mtn, 3.6 + RAM * 0.035, 3.8 + T.mtn * 0.035, 3.0, 3.0, 9, 8, -28, -22, 0.5) },
  { at: T.mtn, cam: (f) => { const k = E(f, T.mtn, T.walk), z = 4 + 6 * k; return { pos: [-3.5, Hz(z) + 5.5, z - 13], look: [4.5, Hz(z + 14) - 1, z + 14] }; } },
  { at: T.walk, cam: SH(T.walk, T.snow, 15, 18, Hz(15) + 1.4, Hz(18) + 1.4, 11, 10, -22, -14, 2.6, 2.4) },
  { at: T.snow, cam: SH(T.snow, T.slide, 18.0, 18.8, Hz(18) + 2.6, Hz(18.8) + 2.6, 11, 10, -22, -14, 1.0, 1.4) },
  { at: T.slide, cam: (f) => { const k = E(f, T.slide, T.boulders), z = 17 + k; return { pos: [-4.5, Hz(z) + 4.5, z - 9], look: [LEDGE + 2.5, Hz(z) - 5, z + 1.5] }; } },
  { at: T.top, cam: SH(T.top, T.rock, 47, 49, SY + 1.8, SY + 2.0, 12, 11, -22, -14, 1.0) },
  { at: T.rock, cam: SH(T.rock, T.smash, 52, 53, SY + 2.4, SY + 2.8, 10, 12, -12, -6, -0.4) },
  { at: T.smash, cam: SH(T.smash, T.push, RZ - 3.6, RZ - 3.6, SY + 1.6, SY + 1.6, 5.4, 4.8, -20, -12, 0.3, 1.2) },
  { at: T.push, cam: SH(T.push, T.weighs, RZ - 3.2, RZ - 3.2, SY + 1.8, SY + 1.8, 9.5, 8.5, -18, -10, 0.4) },
  { at: T.weighs, cam: SH(T.weighs, T.back, RZ - 3.6, RZ - 3.6, SY + 1.3, SY + 1.3, 5.6, 5.0, -22, -14, 0.2, 1.0) },
  { at: T.not, cam: SH(T.not, T.trees, RZ - 5.8, RZ - 5.8, SY + 2.6, SY + 2.6, 4.4, 4.0, -14, -8, 0.2, 1.6) },
  { at: T.trees, cam: SH(T.trees, T.pile, RZ - 5.8, RZ - 5.4, SY + 1.9, SY + 1.9, 8.5, 7.5, -24, -16, 0.5, 1.6) },
  { at: T.pile, cam: SH(T.pile, T.fire, RZ - 2.5, RZ - 1.5, SY + 2.2, SY + 2.2, 12, 11, -18, -10, 0.8) },
  { at: T.fire, cam: SH(T.fire, T.wine, RZ - 1.0, RZ - 0.6, SY + 2.6, SY + 3.0, 11, 12.5, -14, -6, 0.4) },
  { at: T.wine, cam: SH(T.wine, T.pour, RZ - 2.6, RZ - 2.4, SY + 1.9, SY + 1.9, 8, 7.4, -26, -20, 0.5, 1.2) },
  { at: T.pour, cam: SH(T.pour, T.cracks, RZ - 2.4, RZ - 2.0, SY + 1.9, SY + 2.0, 6.8, 6.0, -22, -14, 0.3, 1.0) },
  { at: T.cracks, cam: SH(T.cracks, T.cracks + 16, RZ - 0.6, RZ - 0.4, SY + 2.1, SY + 2.1, 7.2, 6.8, -8, -5, 0.2, 1.4) },
  { at: T.cracks + 16, cam: (f) => { const k = E(f, T.cracks + 16, T.hack); return { pos: [LEDGE + 17 + k, SY + 3.5 - k, RZ - 11 - k], look: [LEDGE - 1, SY - 1.5 - 2 * k, RZ + 0.5] }; } },
  { at: T.hack, cam: SH(T.hack, T.walkin, RZ - 3.5, RZ - 3.0, SY + 2.0, SY + 2.0, 12, 11, -34, -28, 0.8, 2.0) },
  { at: T.walkin, cam: SH(T.walkin, T.died, RZ - 1, RZ + 3, SY + 2.0, SY + 1.8, 16, 16, -20, -14, 1.0) },
  { at: T.matter, cam: SH(T.matter, T.end, 88, 90, Hz(88) + 1.8, Hz(90) + 2.4, 12, 15, -16, -22, 1.0) },
];
shots.sort((a, b) => a.at - b.at);
export const HN_CUTS = () => [...new Set([0, T.open2, T.q, ...shots.map((s) => s.at).filter((a) => a > T.q)])];
/** cold open: the whole trick in one wide shot (fire against the rock, men throwing vinegar, steam, glowing cracks, elephant behind), then closer */
const OPEN = (f: number): Cam => f < T.open2 ? SH(0, T.open2, RZ - 3.0, RZ - 2.8, SY + 2.9, SY + 2.9, 17.5, 16, -40, -35, 1.2, 1.8)(f)
  : SH(T.open2, T.q, RZ - 1.4, RZ - 1.2, SY + 2.0, SY + 2.1, 7.0, 6.2, -14, -8, 0.3, 1.2)(f);

// the reel clock at the rock: normal, slow motion for the vinegar + the crack, then a time-lapse for "for days"
const RC_T = phaseFn([[0, 1], [T.wine - 10, 1], [T.pour - 6, 0.4], [T.cracks + 22, 0.4], [T.cracks + 30, 1], [T.hack + 2, 1], [T.hack + 10, 1.8]]);
export const HN_SLOW = { a: T.pour - 6, b: T.cracks + 24 };

type Pose = "walk" | "stand" | "cheer" | "shock" | "point" | "sit" | "carry" | "kneel" | "stir" | "dig" | "climb";
type FaceK = "calm" | "o" | "smile" | "frown" | "grin";
const _v = new THREE.Vector3();

// ---------------- the stage ----------------
export class HannibalStage extends HRStage {
  M = makeMats(); H: ReturnType<typeof build>; sunOff: V3 = [-34, 40, -26]; rim: THREE.DirectionalLight;
  constructor() {
    super({ skyTop: "#2f66b4", skyHor: "#d0dcea", sun: [-34, 40, -26], shadow: 34, sunI: 2.3 });
    this.H = build(this.M, this.root);
    this.hemi.color.set("#cfdcf4"); this.hemi.groundColor.set("#5a5a66"); this.base.hemi = 0.85;
    this.rim = new THREE.DirectionalLight("#9fd0ff", 1.7); this.rim.position.set(30, 18, 14); this.scene.add(this.rim); this.scene.add(this.rim.target);
  }
  /** snow on the shoulders + breath fog for a figure */
  winter(fig: Figure, key: string, f: number) {
    const P = fig.userData.parts as { torso: THREE.Group; head: THREE.Group };
    if (!fig.userData.snowed) { fig.userData.snowed = true; for (const s of [-1, 1]) { const m = mesh(new THREE.SphereGeometry(0.1, 10, 6), this.M.shoulder, [s * 0.17, 0.5, -0.01]); m.scale.set(1.2, 0.35, 1.0); P.torso.add(m); } }
    fig.updateMatrixWorld(true); P.head.getWorldPosition(_v); const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(fig.quaternion);
    const k = hash(key.length * 7.7 + key.charCodeAt(key.length - 1));
    this.puffs.column(f, { at: [_v.x + fw.x * 0.22, _v.y - 0.04, _v.z + fw.z * 0.22], t0: -200 + k * 40, k: 3, life: 26, rise: 0.22, spread: 0.3, size: [0.05, 0.3], col: "#ffffff", op: 0.42, drift: [fw.x * 0.3, 0, fw.z * 0.3], seed: k * 50 });
  }
  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: Parameters<HRStage["act"]>[6] = {}, f = 0, cold = true) {
    const fig = this.act(key, o, p, ry, pose, ph, a); if (cold) this.winter(fig, key, f); return fig;
  }
  /** an elephant on the path, with weight: sway, foot puffs, Hannibal riding the first */
  ele(f: number, key: string, x: number, z: number, y: number | null, walk: number, o: { ry?: number; curl?: number; flap?: number; pitch?: number; rider?: boolean; face?: FaceK; armR?: number; riderPose?: Pose; moving?: boolean } = {}) {
    const g = this.prop("el" + key, () => { const e = elephant({ blanket: key === "0" ? "#5a2a8a" : ["#a8302a", "#2a5a8a", "#4a7a3a"][Number(key) % 3] || "#a8302a" }); e.scale.setScalar(EL); return e; });
    const yy = y ?? Hz(z); g.position.set(x, yy, z); g.rotation.set(o.pitch ?? 0, o.ry ?? 0, 0.03 * Math.sin(walk * 1.0));
    poseElephant(g, walk, { curl: o.curl, flap: o.flap });
    if (o.moving && yy > 1.5) for (const [dx, dz] of [[-0.45, 1.0], [0.45, -0.9]]) this.puffs.column(f, { at: [x + dx, yy + 0.08, z + dz], t0: 0, k: 5, life: 14, rise: 0.25, spread: 0.7, size: [0.12, 0.4], col: "#f4f8fc", op: 0.55, seed: Number(key) * 3 + dx });
    if (o.rider) {
      g.updateMatrixWorld(true); const seat = new THREE.Vector3(0, 3.31, 0.15).applyMatrix4(g.matrixWorld); const pose = o.riderPose ?? "sit";
      this.person("han", HAN, [seat.x, seat.y - 0.47, seat.z], o.ry ?? 0, "sit", walk, { face: o.face ?? "grin", armR: pose === "point" ? (o.armR ?? -1.5) : pose === "cheer" ? -2.7 : o.armR, armL: pose === "cheer" ? -2.7 : undefined, pitch: o.pitch }, f, yy > 1.5);
    }
    return g;
  }
  snowfall(f: number, c: Cam, k = 1) {
    const L = c.look, P = c.pos, at: V3 = [lerp(P[0], L[0], 0.55), lerp(P[1], L[1], 0.5) + 6, lerp(P[2], L[2], 0.55)];
    this.puffs.column(f, { at, t0: -400, k: Math.round(220 * k), life: 70, rise: -12, spread: 22, size: [0.05, 0.05], col: "#ffffff", op: 0.95, drift: [1.5, 0, 3.5], seed: 11 });
  }
  pose(f: number): Cam {
    if (f < T.q) { const c = OPEN(f); return this.body(f, c, OPEN(f < T.open2 ? 0 : T.open2)); }
    const sh = shotAt(shots, f); return this.body(f, shots[sh].cam(f), shots[sh].cam(shots[sh].at));
  }
  body(f: number, cam: Cam, c0: Cam): Cam {
    this.reset();
    const H = this.H, M = this.M, open = f < T.q;
    this.sun.target.position.set(...c0.look); this.sun.position.set(c0.look[0] + this.sunOff[0], c0.look[1] + this.sunOff[1], c0.look[2] + this.sunOff[2]);
    this.rim.target.position.set(...c0.look); this.rim.position.set(c0.look[0] + 30, c0.look[1] + 18, c0.look[2] + 14);
    const lapN = f >= T.hack + 6 && f < T.walkin - 4 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * 2 * cl((f - T.hack - 6) / (T.walkin - T.hack - 10))) : 0;
    const ln = 0.55 * lapN; this.hemi.intensity = this.base.hemi * (1 - 0.4 * ln); this.sun.intensity = this.base.sun * (1 - 0.7 * ln); this.rim.intensity = 1.7 * (1 + 0.6 * ln);
    if (lapN > 0) { this.skyMat.uniforms.top.value.lerp(C("#1a2a5a"), ln); this.skyMat.uniforms.hor.value.lerp(C("#8a7aa0"), ln); }
    const atSea = f >= RAM - 8 && f < RAM + 8;
    H.sea.visible = atSea; H.terrain.visible = true;
    if (!atSea && f >= T.sail) this.snowfall(f, cam, f >= T.top || open ? 0.8 : 1);

    // ---- hook + 218 BC: a line of elephants at the foot of the Alps, Hannibal on the first ----
    if (f >= T.q && f < T.mtn && !atSea) {
      for (let i = 0; i < 7; i++) {
        const z = 2.2 - i * 4.4 + f * 0.035, x = 1.7 + 0.15 * Math.sin(i * 2);
        this.ele(f, "" + i, x, z, null, f * 0.18 + i, { rider: i === 0, moving: true, pitch: z > P0 ? -Math.atan(SY / (SUM0 - P0)) : 0, curl: i === 0 && f >= T.bc ? hump(f, T.bc, T.bc + 30) : 0.2 * Math.sin(f * 0.05 + i), flap: 0.5 + 0.5 * Math.sin(f * 0.2 + i), armR: f >= T.invade ? -1.5 : undefined, riderPose: f >= T.invade ? "point" : "sit" });
        if (i < 6) this.person("s" + i, SOL(i), [0.55, terrainY(0.55, z - 2.2), z - 2.2], 0, "walk", f * 0.3 + i, { held: i % 2 ? "spear" : "none", face: "calm" }, f);
      }
    }
    H.gal.forEach((g) => (g.visible = false)); H.raft.visible = false;
    // ---- fail 1: the raft at sea, rammed by the Roman navy ----
    if (atSea) {
      const ram = RAM, hit = E(f, ram, ram + 16), bob = 0.08 * Math.sin(f * 0.12);
      H.raft.visible = true; H.raft.position.set(1.8, bob - 0.9 * hit * hit, SEA); H.raft.rotation.set(0.35 * hit, 0, -0.5 * hit);
      for (let i = 0; i < 2; i++) { const z = SEA - 1.4 + i * 2.8, slide = hit * (1.6 + i * 0.8);
        this.ele(f, "" + i, 1.6 - slide * 0.6, z, bob + 0.3 - 1.8 * hit * hit, 0, { rider: i === 1, curl: f >= ram ? 1 : 0.3 * Math.sin(f * 0.07 + i), flap: f >= ram ? 1 : 0.5, pitch: 0.3 * hit, face: f >= ram ? "o" : "smile" }); }
      for (let i = 0; i < 3; i++) this.person("s" + i, SOL(i), [0.4 + i * 0.3 - hit * 1.2, bob + 0.3 - 2.2 * hit * hit, SEA + 2.4 - i * 0.8], FACE + 0.4, f >= ram ? "shock" : i === 0 ? "point" : "stand", f * 0.3 + i, { face: f >= ram ? "o" : "grin", pitch: -0.8 * hit, held: i === 2 ? "spear" : "none" }, f, false);
      if (f >= T.navy) { const k = E(f, T.navy, ram);
        H.gal[0].visible = true; H.gal[0].position.set(2.8, -0.2, lerp(SEA + 28, SEA + 6.2, k)); H.gal[0].rotation.set(0, R, -0.05 * Math.sin(f * 0.1));
        H.gal[1].visible = true; H.gal[1].position.set(6.5, -0.2, lerp(SEA - 30, SEA - 9, k)); H.gal[1].rotation.set(0, 0, 0.05 * Math.sin(f * 0.1));
        for (let i = 0; i < 6; i++) this.act("rn" + i, ROMAN(i), [2.4 + (i % 2) * 0.8, 0.48, lerp(SEA + 28, SEA + 6.2, k) - 2 + Math.floor(i / 2) * 1.2], R, f >= ram ? "cheer" : "stand", f * 0.3 + i, { face: "grin", held: f >= ram ? "none" : "spear" });
        for (const g of H.gal) for (let j = 0; j < 2; j++) this.puffs.column(f, { at: [g.position.x, 0.1, g.position.z + (g.rotation.y ? -4.6 : 4.6)], t0: T.navy, k: 8, life: 14, rise: 0.4, spread: 1.2, size: [0.3, 0.7], col: "#ffffff", op: 0.6, seed: j });
        if (f >= ram) this.puffs.column(f, { at: [1.8, 0.2, SEA + 2.6], t0: ram, t1: ram + 12, k: 40, life: 22, rise: 3.2, spread: 3.6, size: [0.4, 1.1], col: "#ffffff", op: 0.85 });
        this.impact(f, "ram", ram, [2.2, 0.6, SEA + 3.2], "#ffd080", 1.4);
      }
    }
    // ---- the mountains: the train climbs the cliff path; a man slips over the edge ----
    if (f >= T.mtn && f < T.top) {
      const lead = f < T.walk ? 8 + (f - T.mtn) * 0.05 : f < T.climb ? 16 + (f - T.walk) * 0.03 : 28 + (f - T.climb) * 0.09;
      const slipping = f >= T.slide && f < T.boulders, slope = -Math.atan(SY / (SUM0 - P0));
      for (let i = 0; i < 4; i++) {
        let z = lead - i * 5.2; const slip = slipping && i === 1 ? 2.2 * E(f, T.slide + 10, T.slide + 30) : 0; z -= slip;
        this.ele(f, "" + i, 1.75, z, null, slipping ? 0 : f * 0.16 + i, { rider: i === 0, moving: !slipping, pitch: slope * (z > P0 ? 1 : 0) + (slip ? 0.15 : 0), curl: slip ? 1 : 0.1, flap: slip ? 1 : 0.5, face: "grin" });
        if (i < 3) { const sz = z - 2.6, fall = slipping && i === 0 ? E(f, T.slide + 12, T.slide + 50) : 0, fx = 0.7 + 4.5 * fall;
          this.person("s" + i, SOL(i), [fx, fall > 0 ? Hz(sz) + 0.6 * Math.sin(Math.PI * cl(fall * 3)) - 22 * Math.max(0, fall - 0.3) ** 2 : terrainY(fx, sz), sz], fall > 0 ? Math.PI / 2 : 0, fall > 0 ? "shock" : "walk", f * 0.3 + i,
            { face: fall > 0 ? "o" : "calm", pitch: fall * 2.4, held: i === 2 ? "spear" : "none" }, f); }
      }
      if (f >= T.slide + 12 && f < T.boulders) this.puffs.column(f, { at: [LEDGE + 0.4, Hz(lead - 2.6) + 0.1, lead - 2.6], t0: T.slide + 12, t1: T.slide + 30, k: 18, life: 22, rise: -2.5, spread: 1.4, size: [0.2, 0.6], col: "#ffffff", op: 0.8 });
    }
    // ---- the top ----
    const atRock = open || (f >= T.top && f < T.walkin);
    const rt = open ? T.pour + 4 + f * 0.25 : RC_T.at(f) - RC_T.at(T.wine) + T.wine;   // the reel clock (slow motion while the vinegar hits)
    const burnRaw = E(f, T.fire, T.fire + 16) * (1 - E(f, T.pour + 30, T.cracks + 10));
    const burn = open ? 0.85 : burnRaw, glowK = open ? 0.7 : E(f, T.fire + 6, T.wine + 30) * (1 - E(f, T.cracks + 10, T.hack));
    const crackK = open ? 0.12 + 0.88 * E(f, 8, T.q - 20) : E(f, T.pour + 12, T.cracks + 8);
    const pourOn = open || (f >= T.pour - 8 && f < T.cracks + 4);
    const RK = H.rock; RK.g.visible = atRock || f >= T.walkin;
    RK.mat.emissiveIntensity = 0.9 * glowK * flick(rt, 1, 0.5); RK.cmat.emissiveIntensity = RK.mat.emissiveIntensity;
    const hot = open ? 1 : 1 - E(f, T.cracks + 10, T.hack);
    RK.crackMat.color.copy(mixC(C("#1a0c06"), C("#ffb040"), hot * (crackK > 0 ? 1 : 0)));
    RK.cracks.forEach((c, i) => { const k = cl(crackK * 1.25 - (i % 2) * 0.12 - Math.floor(i / 2) * 0.1); c.visible = k > 0.01 && f < T.hack + 12; (c.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor((c.userData.full as number) * k / 6) * 6); });
    // split at the crack: chunks jolt open a few cm, then are levered over the edge one by one
    const broken = !open && f >= T.cracks + 6; RK.whole.visible = !broken;
    // the payoff: at "cracks" the rock bursts open (a big split), the far-side pieces tip straight down the cliff; the rest are levered off
    const nC = RK.chunks.length;
    RK.chunks.forEach(({ m, dir }, i) => { m.visible = broken; if (!broken) return; const early = dir.x > 0.25 && i >= nC - 3, jolt = 0.45 * E(f, T.cracks + 6, T.cracks + 12) + 0.04 * Math.sin((f - T.cracks) * 2.5) * (1 - E(f, T.cracks + 6, T.cracks + 16));
      const t0 = early ? T.cracks + 12 + (nC - i) * 3 : T.hack + 10 + i * 4.6, k1 = E(f, t0, t0 + 9), k2 = cl((f - t0 - 9) / 22);
      const o = dir.clone().normalize().multiplyScalar(jolt + 0.25 * k1), at = (q: number): V3 => [o.x + 1.4 * k1 + 9 * q, o.y - 48 * q * q + 0.5 * Math.sin(Math.PI * Math.min(1, q * 4)) * (q > 0 ? 1 : 0), o.z + 1.5 * q];
      const P = at(k2); m.position.set(...P); m.rotation.set(2.5 * k2 + 3 * k2 * k2, 0.6 * k2, -0.4 * k1 - 5 * k2); m.visible = broken && k2 < 0.99;
      for (const h of [0.42, 0.75]) { const tH = Math.round(t0 + 9 + 22 * h), q = at(h), w: V3 = [RC.x + q[0] + 0.6, RC.y + q[1], RC.z + q[2]];
        this.impact(f, "ch" + i + h, tH, w, "#ffffff", 2.4); this.puffs.column(f, { at: w, t0: tH, t1: tH + 4, k: 24, life: 24, rise: 2.2, spread: 3.2, size: [0.4, 1.4], col: "#e8ecf0", op: 0.85, seed: i * 7 + h }); } });
    // logs + fire
    const nLogs = f < T.pile ? 0 : Math.min(H.logs.length, Math.floor((f - T.pile) / 2.2));
    H.logs.forEach(({ l }, i) => { l.visible = open ? true : i < nLogs && f < T.cracks; });
    M.log.color.copy(mixC(C("#7a5a3e"), C("#3a2a1e"), open ? 0.6 : E(f, T.fire, T.pour))); M.log.emissiveIntensity = 0.05 * burn; M.logEnd.emissiveIntensity = 0.9 * burn * flick(rt, 4);
    H.fl.intensity = 28 * burn * flick(rt, 2); H.fl.color.set("#ff9a50");
    if (atRock && burn > 0.01) {
      H.logs.forEach(({ foot, top }, i) => { if (i % 2) return; const at: V3 = [lerp(foot.x, top.x, 0.35), SY + 0.4, lerp(foot.z, top.z, 0.35)];
        // flame tongues: a yellow core low, orange body, red tips licking up the rock
        this.glowP.column(rt, { at: [at[0], SY + 0.15, at[2]], t0: -300, k: 14, life: 9, rise: 0.9, spread: 0.35, size: [0.32, 0.1], col: "#ffe070", op: 0.55 * burn, seed: i + 50 });
        this.glowP.column(rt, { at, t0: -300, k: 22, life: 14, rise: 2.0 + 0.6 * hash(i), spread: 0.45, size: [0.3, 0.06], col: "#ff8a1a", op: 0.5 * burn, seed: i });
        this.glowP.column(rt, { at: [at[0], SY + 1.0, at[2]], t0: -300, k: 10, life: 12, rise: 1.8, spread: 0.4, size: [0.18, 0.04], col: "#ff3a0a", op: 0.45 * burn, seed: i + 20 }); });
      this.glowP.column(rt, { at: [RC.x - 2.2, SY + 1.5, RC.z - 1.5], t0: -300, k: 60, life: 55, rise: 9, spread: 4, size: [0.045, 0.02], col: "#ffb050", op: burn, drift: [1, 0, 2.5], seed: 77 });   // embers
      this.puffs.column(rt, { at: [RC.x - 0.6, SY + 3.6, RC.z - 0.6], t0: -300, k: 40, life: 60, rise: 12, spread: 3.5, size: [0.8, 3.0], col: "#4a4644", op: 0.32 * burn, drift: [3, 0, 4] });
    }
    // vinegar streams + steam on the hot rock
    if (atRock && pourOn) {
      const steamK = open ? 1 : E(f, T.pour, T.pour + 16) * (1 - E(f, T.cracks + 20, T.hack + 10));
      this.puffs.column(rt, { at: [RC.x - 0.6, RC.y + 1.2, RC.z - 0.8], t0: -300, k: 40, life: 36, rise: 6, spread: 2.4, size: [0.4, 1.6], col: "#ffffff", op: 0.45 * steamK, drift: [1.5, 0, 2] });
    }
    if (atRock && crackK > 0.05 && hot > 0.2 && f < T.hack) RK.cracks.forEach((c, i) => { if (i % 2 || !c.visible) return; this.glowP.column(rt, { at: [RC.x - 1.9, RC.y + 0.3 - i * 0.2, RC.z - 0.3 + i * 0.2], t0: -300, k: 8, life: 14, rise: 0.8, spread: 1.4, size: [0.08, 0.03], col: "#ffd080", op: 0.8 * hot, seed: i + 90 }); });
    if (!open && f >= T.cracks && f < T.cracks + 30) { this.impact(f, "crack", T.cracks + 6, [RC.x - 2.0, RC.y + 0.4, RC.z - 0.4], "#fff0c0", 2.6);
      this.puffs.column(f, { at: [RC.x, RC.y, RC.z], t0: T.cracks + 6, t1: T.cracks + 12, k: 40, life: 26, rise: 2.5, spread: 5, size: [0.5, 1.8], col: "#cfc8c0", op: 0.8 });
      this.glowP.column(f, { at: [RC.x - 1.2, RC.y, RC.z - 0.6], t0: T.cracks + 6, t1: T.cracks + 9, k: 40, life: 14, rise: 2.5, spread: 3.5, size: [0.12, 0.05], col: "#ffc060", op: 1 }); }
    // dust trail where pieces go over the edge
    if (!open && f >= T.cracks + 18 && f < T.walkin) this.puffs.column(f, { at: [LEDGE + 1.5, SY - 3, RC.z], t0: T.cracks + 18, k: 14, life: 30, rise: 3, spread: 3, size: [0.6, 1.6], col: "#d8d4d0", op: 0.5 });
    // labels (the reel section): FIRE -> VINEGAR -> CRACK
    if (!open) {
      if (f >= T.fire + 12 && f < T.wine - 2) this.labels.push({ t: "FIRE", col: "#ff6a1a", p: [RC.x - 2.3, SY + 1.0, RC.z - 1.8], a: E(f, T.fire + 12, T.fire + 20), off: [-120, -320] });
      if (f >= T.pour && f < T.cracks) this.labels.push({ t: "VINEGAR", col: "#d0408a", p: [RC.x - 2.0, RC.y + 0.5, RC.z - 1.8], a: E(f, T.pour, T.pour + 8), off: [-160, -300] });
      if (f >= T.cracks + 4 && f < T.hack) this.labels.push({ t: "CRACK", col: "#ffd23a", p: [RC.x - RR * 0.98, RC.y + 0.2, RC.z - 0.15], a: E(f, T.cracks + 4, T.cracks + 12), off: [-150, -340] });
    }
    if (atRock) {
      // Hannibal's elephant waits behind the men
      const elZ = open ? RZ - 5.7 : f < T.rock ? lerp(RZ - 14, RZ - 7.5, E(f, T.top, T.rock)) : f >= T.back && f < T.fire ? RZ - 11 : RZ - 8.5;
      this.ele(f, "0", open ? 3.15 : 2.0, elZ, SY, f < T.rock && !open ? f * 0.16 : 0, { rider: true, moving: f < T.rock && !open, curl: f >= T.rock && f < T.smash ? 1 : f >= T.weighs && f < T.back ? -0.5 : 0.2 + 0.2 * Math.sin(f * 0.05), flap: 0.5 + 0.5 * Math.sin(f * 0.2),
        face: f >= T.not && f < T.trees ? "frown" : f >= T.rock && f < T.trees && !open ? "o" : "grin", riderPose: f >= T.not && f < T.trees ? "point" : "sit", armR: f >= T.not && f < T.trees ? -1.5 : undefined });
      if (!open) for (let i = 1; i < 3; i++) { const z = RZ - 8.5 - i * 5.0; this.ele(f, "" + i, 2.0, z, null, 0, { curl: 0.2 * Math.sin(f * 0.05 + i), flap: 0.5 + 0.5 * Math.sin(f * 0.15 + i), pitch: z < SUM0 ? -Math.atan(SY / (SUM0 - P0)) : 0 }); }
      const sw = (i: number, p: V3, pose: Pose, o: { held?: string; face?: FaceK; armR?: number; armL?: number; pitch?: number }, ry = 0) => this.person("w" + i, SOL(i), p, ry, pose, f * 0.5 + i, o, f);
      const g = open ? T.pour + 6 : f;
      if (g < T.smash) {
        for (let i = 0; i < 4; i++) sw(i, [0.5 + (i % 2) * 1.2, SY, RZ - 4.5 - Math.floor(i / 2) * 0.9], g < T.rock ? "walk" : "shock", { face: g < T.rock ? "calm" : "o", held: i % 2 ? "spear" : "none" });
      } else if (g < T.push) {                              // smash it: swords bounce off
        for (let i = 0; i < 4; i++) { const ph = (g + i * 4) % 12 < 6, bounced = g >= T.bounce, x = 0.4 + (i % 2) * 1.2, z = faceZ(x, SY + 1.3) - 0.85 - Math.floor(i / 2) * 0.7;
          sw(i, [x, SY, z], bounced && g - T.bounce < 18 ? "shock" : ph ? "dig" : "point", { held: "spear", face: bounced ? "o" : "grin", armR: ph ? undefined : -2.2 });
          if ((g + i * 4) % 12 === 0 && g >= T.smash + 4) this.impact(f, "sm" + i + Math.floor(g / 12), f, [x, SY + 1.4, faceZ(x, SY + 1.4) - 0.05], "#fff2a0", 0.7); }
      } else if (g < T.back) {                              // push it: hands on the rock, nothing moves
        const tired = g >= T.weighs;
        for (let i = 0; i < 5; i++) { const x = 0.2 + i * 0.6, z = faceZ(x, SY + 1.25) - (tired ? 1.6 : 0.62);
          const tp = (["sit", "kneel", "stand", "sit", "stand"] as const)[i], dz = [0, 0.5, -0.2, 0.9, 0.3][i];
          sw(i, [x + (tired ? 0.15 * Math.sin(i * 2.3) : 0), SY, z + (tired ? dz : 0)], tired ? tp : "carry", { face: tired ? (["frown", "o", "frown", "calm", "o"] as const)[i] : "frown", pitch: tired ? [0, 0.2, 0.55, 0.1, 0][i] : 0.38,
            armR: tired ? [undefined, -0.4, -0.6, undefined, -2.6][i] : -1.45, armL: tired ? [undefined, undefined, -0.6, -0.3, undefined][i] : -1.45 }, tired ? R + [0.3, -0.4, 0.1, -0.2, 0.5][i] : 0); }
      } else if (g < T.pile) {                              // cut down trees beside the rock
        for (let i = 0; i < 3; i++) { const ph = (g + i * 4) % 10 < 5; sw(i, [1.85, SY, RZ - 7.2 + i * 1.3], ph ? "dig" : "point", { held: "axe", face: "grin", armR: ph ? undefined : -2.5 }, Math.PI / 2);
          if ((g + i * 4) % 10 === 0) this.impact(f, "ax" + i + Math.floor(g / 10), f, [2.6, SY + 0.8, RZ - 7.2 + i * 1.3], "#e8c890", 0.5); }
        sw(3, [0.3, SY, RZ - 5.2], "point", { face: "grin", armR: -1.6 }, Math.PI / 2);
      } else if (g < T.wine) {                              // pile the logs, light it
        for (let i = 0; i < 4; i++) { const k = ((g - T.pile) * 0.04 + i * 0.25) % 1, z = lerp(RZ - 8.0, RZ - 4.6, k);
          if (g < T.fire) sw(i, [0.4 + (i % 2) * 1.0, SY, z], "carry", { held: "log", face: "grin" });
          else sw(i, [0.2 + (i % 2) * 2.2, SY, RZ - 5.4 - (i % 2) * 0.6], i % 2 ? "cheer" : "point", { face: "grin", held: i % 2 ? "torch" : "none" }); }
      } else if (g < T.hack) {                              // the vinegar: thrown from jars at the glowing rock
        for (let i = 0; i < 4; i++) { const x = -0.1 + i * 0.75, z = RZ - 4.3 - (i % 2) * 0.7, throwK = pourOn ? 0.5 + 0.5 * Math.sin(rt * 0.35 + i * 1.7) : 0;
          const fig = sw(i, [x, SY, z], g >= T.cracks + 6 && !open ? "cheer" : "stand", { held: g >= T.cracks + 6 && !open ? "none" : "bucket", face: g >= T.cracks + 6 && !open ? "grin" : "o", armR: pourOn ? -1.4 - 1.0 * throwK : undefined, pitch: -0.12 * throwK }, 0.12 * (i - 1.5));
          if (pourOn) { const P = fig.userData.parts as { hand: THREE.Group }; P.hand.getWorldPosition(_v); const a: V3 = [_v.x, _v.y + 0.05, _v.z], b: V3 = [lerp(RC.x - 1.6, RC.x - 0.4, i / 3), RC.y + 0.2 + 0.3 * Math.sin(i), faceZ(lerp(RC.x - 1.6, RC.x - 0.4, i / 3), RC.y) - 0.05];
            for (let j = 0; j < 70; j++) { const u = ((j / 70 + rt * 0.03 + i * 0.13) % 1), p: V3 = [lerp(a[0], b[0], u) + 0.04 * Math.sin(j * 1.7), lerp(a[1], b[1], u) + 0.6 * Math.sin(Math.PI * u), lerp(a[2], b[2], u)];
              this.puffs.put(p, 0.06 + 0.04 * u, j % 3 ? "#b03050" : "#d86080", 0.85 * cl(throwK * 2)); }
            this.puffs.column(rt, { at: b, t0: -300, k: 10, life: 18, rise: 1.6, spread: 0.7, size: [0.15, 0.6], col: "#ffffff", op: 0.55 * cl(throwK * 2), seed: i * 13 }); } }
      } else {                                              // hack and lever the chunks over the edge, for days
        for (let i = 0; i < 4; i++) { const ph = (rt + i * 5) % 14 < 7, x = 0.0 + i * 0.85, z = faceZ(x, SY + 1.0) - 1.1 - (i % 2) * 0.3;
          sw(i, [x, SY, z], ph ? "dig" : "point", { held: "pick", face: "frown", armR: ph ? undefined : -2.6 });
          if (Math.floor((rt + i * 5) % 14) === 0) this.impact(f, "pk" + i + Math.floor(rt / 14), f, [x + 0.2, SY + 0.9, z + 0.8], "#ffffff", 0.6); }
      }
    }
    // ---- into Italy: through the gap ----
    if (f >= T.walkin && f < T.died) {
      for (let i = 0; i < 3; i++) { const z = RZ - 2 + (f - T.walkin) * 0.12 - i * 5.5; const tilt = z > SUM1 ? Math.atan(0.36) : 0; this.ele(f, "" + i, 1.7, z, null, f * 0.18 + i, { rider: i === 0, moving: true, pitch: tilt, curl: i === 0 ? 0.8 : 0.2, flap: 0.6, face: "grin", riderPose: "cheer" }); }
      for (let i = 0; i < 3; i++) { const z = RZ - 4.5 + (f - T.walkin) * 0.12 - i * 5.5; this.person("s" + i, SOL(i), [0.5, Hz(z), z], 0, "walk", f * 0.3 + i, { face: "grin", held: i ? "spear" : "none" }, f); }
    }
    // ---- twist: Hannibal already in Italy; Romans flee ----
    if (f >= T.matter) {
      this.ele(f, "0", 1.7, 86 + (f - T.matter) * 0.04, null, f * 0.16, { rider: true, moving: true, pitch: Math.atan(0.36), curl: f >= T.italy ? 1 : 0.4, flap: 1, face: "grin", riderPose: f >= T.italy ? "cheer" : "sit" });
      for (let i = 0; i < 2; i++) this.person("s" + i, SOL(i), [0.5, Hz(82 - i * 2), 82 - i * 2], 0, "walk", f * 0.3 + i, { face: "grin", held: "spear" }, f);
      const run = E(f, T.italy, T.italy + 40);
      for (let i = 0; i < 5; i++) { const z = 94 + (i % 3) * 0.8 + run * 8; this.act("rf" + i, ROMAN(i), [0.9 + (i % 2) * 1.0, Hz(z), z], run > 0 ? 0 : R, run > 0 ? "walk" : "shock", f * 0.6 + i, { face: "o", held: run > 0 ? "none" : "spear", armR: run > 0 ? -2.8 : undefined, armL: run > 0 ? -2.8 : undefined }); }
    }
    // the felled pines (trees beat)
    H.pines.forEach((t, i) => { const fall = E(f, T.trees + 14 + i * 9, T.trees + 26 + i * 9); t.visible = !open && f < T.pile + 6 * i + 10; t.rotation.set(0, 0, -1.5 * fall * fall); t.position.y = SY + 0.2 * fall; });
    this.finish();
    return cam;
  }
}
