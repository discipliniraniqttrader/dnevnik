// History Reloaded "Lava is coming for your village. You only have buckets" (20.12.2026): the hr_bear_honey new look (daylight,
// canvas textures + normal maps, instanced density, bursts, long low shots with a slow push, DoF) plus a lava material with a dark
// crust over glowing cracks, a bloom-like glow and heat shimmer in the post pass. Bucket -> steam (fail) -> stone wall -> melts
// through (fail) -> ditch -> fills and overflows (fail) -> the whole village, a bucket chain from the sea onto the front edge ->
// the edge cools black and hard, the lava piles up and goes around -> night glow, they keep pouring -> morning, one step from the door.
import * as THREE from "three";
import words from "../../../data/hr_lava_village_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, Figure, PersonOpts } from "./hrkit";
import { noiseTex } from "./hrworld";
import { texPair, soilFn, grassFn, barkFn, gradCol, vn } from "./bearbuild";

export const LVW = words.words as Word[];
export const LV_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(LVW, LV_FRAMES);
export const T = {
  buckets: s(1), throw: s(2), steam: s(3), wall: s(4), melts: s(5), ditch: s(6), fills: s(7), chain: s(8), cool: s(9), black: s(10), hard: s(11),
  around: s(12), closer: s(13), heat: s(14), keep: s(15), morning: s(16), end: LV_FRAMES,
};
const WALL_Z = 3.0, DITCH_Z = 5.4, DOOR_Z = 9.7;
const FAIL1 = () => T.steam + 4, FAIL2 = () => T.melts + 24, FAIL3 = () => T.fills + 26;
export const LV_FAILS = () => [FAIL1(), FAIL2(), FAIL3()];
export const LV_KEYS = ["volcano", "erupted", "lava", "village", "buckets", "water", "steam", "stone", "wall", "melts", "through", "ditch", "aside", "works", "fills",
  "everyone", "bucket", "seawater", "edge", "cool", "black", "hard", "crust", "around", "glow", "closer", "heat", "unbearable", "pouring", "morning", "frozen", "door"];
export const lvTags = () => [
  { a: 0, b: T.buckets, text: "LAVA", col: "#ff7a2a", size: 150, stamp: true },
  { a: T.closer, b: T.closer + 40, text: "NIGHT", col: "#ffd21e", size: 140, stamp: true },
  { a: T.morning, b: T.morning + 50, text: "MORNING", col: "#ffd21e", size: 120, stamp: true },
];

/** where the lava front is (z of its tip, along the flow +z toward the house door) */
const frontZ = (f: number) => {
  let z = lerp(-1.6, 0.6, E(f, 0, T.throw));
  z = lerp(z, 2.45, E(f, T.throw + 10, T.melts + 2));                                  // creeps to the wall
  z = lerp(z, 4.6, E(f, T.melts + 34, T.ditch));                                  // through it
  z = lerp(z, 5.0, E(f, T.ditch, T.fills));                                       // held while the ditch takes it
  z = lerp(z, 7.0, E(f, FAIL3() - 4, T.chain + 20));                              // overflows
  z = lerp(z, 7.8, E(f, T.chain + 20, T.cool));                                   // slowed by the chain
  z = lerp(z, 8.2, E(f, T.closer, T.morning - 10));                                // creeps closer in the night
  return z;
};
const coolK = (f: number) => E(f, T.cool, T.hard + 20);                           // the front edge goes black and hard
const aroundK = (f: number) => E(f, T.around + 6, T.closer + 30);                 // side lobes going around
const ditchK = (f: number) => E(f, T.ditch + 30, FAIL3());                        // lava in the ditch
const nightK = (f: number) => E(f, T.closer - 6, T.closer + 14) * (1 - E(f, T.morning - 2, T.morning + 10));

// ---------------- camera: 9 long low shots, slow push only ----------------
type Shot = { t: number; a: O; b?: O };
const PL = (pos: V3, look: V3, fov = 44): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const sh = (t: number, pos: V3, look: V3, k = 0.08, fov = 44): Shot => { const p2: V3 = [lerp(pos[0], look[0], k), lerp(pos[1], look[1], k), lerp(pos[2], look[2], k)]; return { t, a: PL(pos, look, fov), b: PL(p2, look, fov) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.0, 0.5, 2.6], [-2.2, 0.9, -6.0], 0.06, 46),            // 1. the front oozing at the lens, huts and people behind, the volcano smoking
  sh(T.throw, [3.4, 0.6, 3.6], [-0.2, 0.55, 0.2], 0.08, 46),        // 2. a bucket of water: steam
  sh(T.wall, [4.0, 1.4, 5.4], [-0.3, 0.2, 2.6], 0.08, 46),         // 3. the stone wall, melted through
  sh(T.ditch, [8.6, 1.7, 7.6], [1.2, 0.2, 4.8], 0.07, 46),        // 4. the ditch turns it, fills, overflows
  sh(T.chain, [-1.5, 3.0, 9.0], [6.0, 0.6, 6.8], 0.07, 48),        // 5. the whole village in a bucket chain from the sea
  sh(T.cool, [2.9, 0.5, 9.0], [-0.4, 0.35, 7.4], 0.08, 44),       // 6. the edge cools: black, hard
  sh(T.around, [2.2, 2.3, 10.6], [-0.1, 0.2, 6.2], 0.06, 52),        // 7. the lava hits its own crust and goes around
  sh(T.closer, [-4.2, 1.5, 7.6], [0.2, 0.8, 9.0], 0.07, 46),       // 8. night: the glow, the heat, they keep pouring
  sh(T.morning, [2.2, 0.9, 6.6], [-0.2, 0.9, 9.2], 0.08, 50),       // 9. morning: frozen one step from the door
]);
export const LV_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : LV_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return q.b ? mixO(q.a, q.b, u) : q.a; };

// ---------------- lava texture: a dark crust broken by glowing cracks ----------------
const lavaTex = () => {
  const N = 512, w1 = vn(11), w2 = vn(12), w3 = vn(13);
  const cell = (x: number, y: number) => { // cheap voronoi edge distance for the crack network
    const G = 9, gx = Math.floor(x * G), gy = Math.floor(y * G); let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, wx = ((cx % G) + G) % G, wy = ((cy % G) + G) % G;
      const px = (cx + hash(wx * 7.3 + wy * 13.1)) / G, py = (cy + hash(wx * 3.7 + wy * 5.9 + 1)) / G, d = Math.hypot(x - px, y - py); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    return d2 - d1; };
  const base = texPair("lavacrust", N, (x, y) => { const e = cell(x + 0.02 * w1(x * 20, y * 20), y + 0.02 * w2(x * 20, y * 20)), n = w3(x * 60, y * 60), crack = 1 - cl(e * 75);
    const h = cl(e * 12) * 0.8 + 0.2 * n, k = 0.25 + 0.3 * n; return [lerp(40 * k + 20, 255, crack), lerp(30 * k + 14, 110, crack), lerp(26 * k + 10, 20, crack), h]; }, [1, 24], 6);
  const glow = texPair("lavaglow", N, (x, y) => { const e = cell(x + 0.02 * w1(x * 20, y * 20), y + 0.02 * w2(x * 20, y * 20)), crack = Math.pow(1 - cl(e * 45), 2), hot = 0.06 * w3(x * 8, y * 8);
    return [255 * cl(crack + hot), 120 * cl(crack + hot) + 30 * crack, 30 * crack, 0]; }, [1, 24], 0);
  return { map: base.map, normal: base.normal, glow: glow.map };
};

const VILL = MAN(3, { tunic: "#7a4a2a", legs: "#3a2a1e" });
const FOLK: PersonOpts[] = [MAN(0), MAN(1, { robe: true }), MAN(2), MAN(4, { robe: true }), MAN(5), MAN(6), MAN(7, { robe: true }), MAN(8)];
const HUTS: [number, number, number, number][] = [[0, 11.2, 1.0, Math.PI], [-6.0, 6.5, 0.95, 2.4], [6.2, 9.5, 1.0, -2.6], [-3.6, -7.6, 0.9, 0.4], [4.6, -7.0, 0.95, -1.6], [-4.8, 13.5, 0.9, 2.8], [5.0, 15.0, 0.9, -2.9], [-8.5, 1.5, 0.95, 1.7]];
const SEA_X = 16;

export class LavaStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; fig?: Figure; focus = 6; camPos: V3 = [0, 1, 6];
  lavaM!: THREE.MeshStandardMaterial; frontM!: THREE.MeshStandardMaterial; river!: THREE.Mesh; front!: THREE.Mesh; lobes: THREE.Mesh[] = []; ditchLava!: THREE.Mesh;
  wall: THREE.Mesh[] = []; wallM: THREE.MeshStandardMaterial[] = []; ditchG!: THREE.Group; spill!: THREE.Mesh; mound!: THREE.Mesh; clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  lavaL = new THREE.PointLight("#ff6a20", 0, 14, 1.3); lavaL2 = new THREE.PointLight("#ff5a10", 0, 16, 1.3); faceL = new THREE.PointLight("#ff8a3a", 0, 7, 1.2); moon = new THREE.DirectionalLight("#a8bcff", 0); crater!: THREE.Mesh;
  rt?: THREE.WebGLRenderTarget; post?: THREE.ShaderMaterial; pScene = new THREE.Scene(); pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); frameF = 0;

  constructor() {
    super({ skyTop: "#5a82c0", skyHor: "#f0a868", sun: [14, 20, 12], shadow: 24, sunI: 2.4 });
    this.sun.color.set("#ffe2c0"); this.hemi.color.set("#d8d4f0"); this.hemi.groundColor.set("#8a6a48"); this.hemi.intensity = 1.1; this.base.hemi = 1.1;
    this.scene.add(this.lavaL, this.lavaL2, this.faceL, this.moon, this.moon.target);
    const R = this.root;
    // ---- ground: grass, an ash-and-soil village ground ----
    const gr = texPair("grass", 512, grassFn, [40, 40], 4);
    const g = mesh(new THREE.CircleGeometry(200, 64), new THREE.MeshStandardMaterial({ map: gr.map, normalMap: gr.normal, roughness: 1 }), [0, 0, 0]); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true; R.add(g);
    const so = texPair("soil", 512, soilFn, [6, 10], 6);
    const am = document.createElement("canvas"); am.width = am.height = 256; { const c = am.getContext("2d")!, rg = c.createRadialGradient(128, 128, 30, 128, 128, 128); rg.addColorStop(0, "#fff"); rg.addColorStop(0.7, "#ccc"); rg.addColorStop(1, "#000"); c.fillStyle = rg; c.fillRect(0, 0, 256, 256); }
    const soil = mesh(new THREE.PlaneGeometry(22, 60), new THREE.MeshStandardMaterial({ map: so.map, normalMap: so.normal, alphaMap: new THREE.CanvasTexture(am), transparent: true, roughness: 1, depthWrite: false }), [0, 0.01, -8], false);
    soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; R.add(soil);
    // ---- instanced grass, ash flakes and pebbles ----
    { const bg = new THREE.PlaneGeometry(0.05, 0.32, 1, 3); const p = bg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.16; p.setX(i, p.getX(i) * (1 - y / 0.34)); p.setY(i, y); p.setZ(i, 0.3 * y * y); }
      gradCol(bg, "#2a3a14", "#c8d070", 0, 0.32); bg.computeVertexNormals();
      const N = 9000, im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
      for (let i = 0; n < N && i < N * 3; i++) { const x = (hash(i * 1.37) - 0.5) * 40, z = -24 + 46 * hash(i * 2.91); if (Math.abs(x) < 5.0 + 1.5 * hash(i * 4.4)) continue; if (x > SEA_X - 3) continue;
        q.setFromEuler(new THREE.Euler((hash(i * 4.1) - 0.5) * 0.5, hash(i * 7.7) * 6.28, (hash(i * 8.3) - 0.5) * 0.5)); const sc = 0.6 + 1.0 * hash(i * 9.1);
        m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sc, sc * (0.8 + 0.8 * hash(i * 2.2)), sc)); im.setMatrixAt(n, m4); col.setHSL(0.17 + 0.08 * hash(i * 3.3), 0.4, 0.42 + 0.25 * hash(i * 6.6)); im.setColorAt(n, col); n++; }
      im.count = n; im.receiveShadow = true; R.add(im);
      const fl = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), 1200), pb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: "#6a6460", roughness: 0.9, flatShading: true }), 500);
      for (let i = 0; i < 1200; i++) { m4.compose(new THREE.Vector3((hash(i * 3.1) - 0.5) * 18, 0.014, -16 + 34 * hash(i * 5.3)), q.setFromEuler(new THREE.Euler(0, hash(i) * 6, 0)), new THREE.Vector3(1, 1, 1).multiplyScalar(0.5 + hash(i * 7))); fl.setMatrixAt(i, m4); col.setHSL(0.06, 0.1, 0.15 + 0.2 * hash(i * 9)); fl.setColorAt(i, col); }
      for (let i = 0; i < 500; i++) { const s2 = 0.5 + 1.8 * hash(i * 4.4); m4.compose(new THREE.Vector3((hash(i * 6.1) - 0.5) * 20, 0.02, -16 + 34 * hash(i * 2.3)), q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i * 2) * 3, 0)), new THREE.Vector3(s2, 0.6 * s2, s2)); pb.setMatrixAt(i, m4); }
      pb.castShadow = true; R.add(fl, pb); }
    // ---- the sea to the east (bucket chain) ----
    const sea = mesh(new THREE.PlaneGeometry(200, 300), new THREE.MeshStandardMaterial({ color: "#3a8ab8", roughness: 0.2, metalness: 0.1, emissive: "#14384c", emissiveIntensity: 0.5 }), [SEA_X + 100, 0.02, 0], false); sea.rotation.x = -Math.PI / 2; R.add(sea);
    const sand = mesh(new THREE.PlaneGeometry(6, 300), M("#d8c08a", 1), [SEA_X - 2, 0.012, 0], false); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; R.add(sand);
    // ---- the volcano far behind, its glowing crater ----
    const rockT = texPair("bark", 256, barkFn, [6, 3], 4);
    const VX = -36, VZ = -120, VH = 46, VR = 40, VTOP = 6;   // a dark cone, truncated at a glowing crater
    const vg = new THREE.CylinderGeometry(VTOP, VR, VH, 56, 10, true); { const p = vg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 1 + 0.07 * Math.sin(i * 1.7) + 0.05 * Math.sin(i * 0.37); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } vg.computeVertexNormals(); }
    R.add(mesh(vg, new THREE.MeshStandardMaterial({ map: rockT.map, color: "#3a302c", roughness: 1, flatShading: true }), [VX, VH / 2, VZ], false));
    this.crater = mesh(new THREE.CircleGeometry(VTOP, 24), new THREE.MeshStandardMaterial({ color: "#ff6a20", emissive: "#ff5a10", emissiveIntensity: 1.8 }), [VX, VH - 0.3, VZ], false); this.crater.rotation.x = -Math.PI / 2; R.add(this.crater);
    { const sm = new THREE.MeshStandardMaterial({ color: "#ff7a20", emissive: "#ff5a10", emissiveIntensity: 1.6, roughness: 0.6 });
      for (let j = 0; j < 6; j++) { const a0 = Math.PI / 2 + (j - 2.5) * 0.22, pts: THREE.Vector3[] = [];
        for (let q = 0; q <= 16; q++) { const t = q / 16 * (0.55 + 0.4 * hash(j * 3.3)), r = lerp(VTOP, VR, t) + 0.3, a = a0 + 0.08 * Math.sin(q * 0.9 + j); pts.push(new THREE.Vector3(VX + r * Math.cos(a), VH * (1 - t), VZ + r * Math.sin(a))); }
        R.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.7 + 0.4 * hash(j), 6), sm, [0, 0, 0], false)); } }
    // ---- trees and shrubs around ----
    const barkT = texPair("bark", 256, barkFn, [3, 6], 5), barkM = new THREE.MeshStandardMaterial({ map: barkT.map, normalMap: barkT.normal, roughness: 1 });
    const leafs = ["#3a6a2a", "#4a7a30", "#2e5a24"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true }));
    for (let i = 0; i < 46; i++) { const x = (hash(i * 9.7) - 0.5) * 50, z = -30 + 50 * hash(i * 5.9); if (Math.abs(x) < 9 || x > SEA_X - 4) continue; const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(0.8 + 0.6 * hash(i)); R.add(t);
      t.add(mesh(cyl(0.2, 0.32, 5, 10).translate(0, 2.5, 0), barkM)); for (let j = 0; j < 6; j++) { const l = mesh(new THREE.IcosahedronGeometry(1.1 + 0.5 * hash(i + j), 1), leafs[(i + j) % 3], [(hash(i * 3 + j) - 0.5) * 2, 4.5 + 1.6 * hash(i + j * 3), (hash(i * 5 + j) - 0.5) * 2]); l.scale.y = 0.75; t.add(l); } }
    // ---- the village: round huts, textured ----
    const hutWall = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(13, [168, 128, 90], 0.45), roughness: 0.95 });
    const thatch = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(17, [150, 118, 66], 0.6), roughness: 1 }), doorM = M("#1a0e06", 1), winM = M("#ffb050", 0.6, 1.2);
    HUTS.forEach(([x, z, sc, ry]) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(sc); h.rotation.y = ry; R.add(h);
      h.add(mesh(cyl(1.3, 1.35, 1.6, 24), hutWall, [0, 0.8, 0])); h.add(mesh(new THREE.ConeGeometry(1.85, 1.7, 24), thatch, [0, 2.4, 0])); h.add(mesh(cyl(1.38, 1.38, 0.08, 24), M("#5a4426", 1), [0, 1.58, 0]));
      h.add(mesh(box(0.66, 1.1, 0.12), doorM, [0, 0.55, 1.3])); h.add(mesh(box(0.48, 0.4, 0.05), winM, [0.75, 1.0, 1.1], false)); });
    // ---- the lava: a long lumpy river clipped at the front, a front lobe, two side lobes, the lava in the ditch ----
    const lt = lavaTex();
    this.lavaM = new THREE.MeshStandardMaterial({ map: lt.map, normalMap: lt.normal, emissiveMap: lt.glow, emissive: "#ffffff", emissiveIntensity: 3.2, roughness: 0.75, clippingPlanes: [this.clip] });
    this.frontM = this.lavaM.clone(); this.frontM.clippingPlanes = []; this.frontM.map = lt.map.clone(); this.frontM.emissiveMap = lt.glow.clone(); this.frontM.normalMap = lt.normal.clone();
    for (const t of [this.frontM.map!, this.frontM.emissiveMap!, this.frontM.normalMap!]) { t.repeat.set(2.2, 1.4); t.needsUpdate = true; }
    { const W = 4.4, Lz = 110, rg = new THREE.PlaneGeometry(W, Lz, 36, 600); rg.rotateX(-Math.PI / 2); const p = rg.getAttribute("position") as THREE.BufferAttribute, b1 = vn(21), b2 = vn(22);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.abs(x) / (W / 2), wob = 0.5 * (b1(z * 0.3, 1) - 0.5);
        p.setX(i, x * (1 + 0.25 * wob)); p.setY(i, Math.max(0.02, 0.42 * (1 - Math.pow(e, 3)) + 0.12 * (b2(x * 1.5, z * 1.5) - 0.5) * (1 - e))); }
      rg.computeVertexNormals(); this.river = mesh(rg, this.lavaM, [0, 0, -Lz / 2 + 9.5]); this.river.receiveShadow = true; this.river.castShadow = false; R.add(this.river); }
    const lump = (sx: number, sy: number, sz: number, m: THREE.Material) => { const geo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.getAttribute("position") as THREE.BufferAttribute, b = vn(31);
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.18 * (b(p.getX(i) * 3 + 5, p.getZ(i) * 3 + 5) - 0.5); p.setXYZ(i, p.getX(i) * sx * k, p.getY(i) * sy * k, p.getZ(i) * sz * k); } geo.computeVertexNormals(); return mesh(geo, m); };
    this.front = lump(2.45, 0.5, 1.4, this.frontM); this.front.castShadow = false; R.add(this.front);
    this.lobes = [-1, 1].map(() => { const l = lump(1.1, 0.42, 1.0, this.frontM.clone()); (l.material as THREE.MeshStandardMaterial).clippingPlanes = []; l.castShadow = false; R.add(l); return l; });
    // ---- the stone wall (rocks that glow and sink when the lava reaches them) ----
    const stT = texPair("soil", 512, soilFn, [1, 1], 6);
    for (let row = 0; row < 3; row++) for (let j = 0; j < 9; j++) { const i = row * 9 + j, x = -2.75 + 0.62 * j + (row % 2 ? 0.31 : 0); if (x > 2.8) continue;
      const m = new THREE.MeshStandardMaterial({ normalMap: stT.normal, color: new THREE.Color("#c8c6c0").multiplyScalar(0.85 + 0.2 * hash(i * 2.7)), roughness: 0.95, flatShading: true, emissive: "#c01c06", emissiveIntensity: 0 });
      const bg = new THREE.BoxGeometry(0.58 - 0.08 * hash(i), 0.22 + 0.04 * hash(i * 3), 0.42, 2, 1, 2); { const p = bg.getAttribute("position") as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (1 + 0.06 * (hash(i + k) - 0.5)), p.getY(k), p.getZ(k) * (1 + 0.08 * (hash(i * 2 + k) - 0.5))); bg.computeVertexNormals(); }
      const rk = mesh(bg, m, [x, 0.12 + 0.235 * row, WALL_Z + 0.04 * (hash(i * 5) - 0.5)]); rk.rotation.y = 0.06 * (hash(i * 7) - 0.5); rk.userData = { row, x, y0: 0.12 + 0.235 * row, base: m.color.clone() }; R.add(rk); this.wall.push(rk); this.wallM.push(m); }
    // ---- the ditch: a dark trench turning the flow to the east, and the lava that fills it ----
    { const g = new THREE.Group(); g.position.set(3.2, 0, DITCH_Z); g.rotation.y = 0.16; R.add(g); this.ditchG = g;
      const fl = new THREE.PlaneGeometry(9.5, 1.0); fl.rotateX(-Math.PI / 2); g.add(mesh(fl, new THREE.MeshStandardMaterial({ color: "#1e130b", roughness: 1 }), [0, 0.006, 0], false));
      const dirtM = new THREE.MeshStandardMaterial({ map: so.map, normalMap: so.normal, color: "#7a5434", roughness: 1, flatShading: true });
      for (const sz of [-1, 1]) { const berm = lump(4.75, 0.16, 0.26, dirtM); berm.position.set(0, 0, sz * 0.74); g.add(berm); }
      const dlg = new THREE.PlaneGeometry(9.5, 0.96, 40, 4); dlg.translate(4.75, 0, 0); dlg.rotateX(-Math.PI / 2);
      const dm = this.lavaM.clone(); dm.map = dm.map!.clone(); dm.emissiveMap = dm.emissiveMap!.clone(); dm.normalMap = dm.normalMap!.clone(); for (const t of [dm.map, dm.emissiveMap, dm.normalMap]) { t.repeat.set(9, 1); t.needsUpdate = true; }
      this.ditchLava = mesh(dlg, dm, [-4.75, 0.04, 0], false); (this.ditchLava.material as THREE.MeshStandardMaterial).clippingPlanes = []; g.add(this.ditchLava);
      this.spill = lump(1.8, 0.12, 1.0, this.frontM.clone()); this.spill.castShadow = false; this.spill.position.set(-1.6, 0, 1.0); g.add(this.spill);
      const mg = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); this.mound = mesh(mg, new THREE.MeshStandardMaterial({ map: so.map, normalMap: so.normal, color: "#8a6040", roughness: 1, flatShading: true }), [2.4, 0, 1.7]); g.add(this.mound); }
    for (let i = 0; i < 14; i++) { const d = mesh(new THREE.DodecahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ map: so.map, color: "#9a7a58", roughness: 1 }), [-1.2 + 0.68 * i, 0.06, DITCH_Z - 1.2 - 0.11 * i]); d.scale.y = 0.5; d.userData.ditch = true; R.add(d); this.P["dirt" + i] = d; }
  }
  wp(ob: THREE.Object3D, l: V3 = [0, 0, 0]): V3 { const v = ob.localToWorld(new THREE.Vector3(...l)); return [v.x, v.y, v.z]; }
  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string } = {}) {
    const fig = this.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0; fig.updateMatrixWorld(true); return fig; }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    // ---- light: smoky orange day -> lava-lit night -> morning ----
    const nk = nightK(f), mk = E(f, T.morning - 2, T.morning + 10);
    const col = (a: string, b: string, c: string) => new THREE.Color(a).lerp(new THREE.Color(b), nk).lerp(new THREE.Color(c), mk);
    this.skyMat.uniforms.top.value.copy(col("#5a82c0", "#140c20", "#6a9ad8")); this.skyMat.uniforms.hor.value.copy(col("#f0a868", "#6a2a18", "#ffd8b0"));
    this.sun.intensity = lerp(lerp(2.4, 0, nk), 2.4, mk); this.hemi.intensity = lerp(1.1, 1.5, nk); this.hemi.color.set(nk > 0.5 ? "#8a7ab8" : "#d8d4f0"); this.hemi.groundColor.set(nk > 0.5 ? "#6a3018" : "#8a6a48");
    this.moon.intensity = 2.2 * nk;
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(col("#c8a080", "#2a1418", "#e0d0c0"));
    // ---- the lava ----
    const fz = frontZ(f), ck = coolK(f), ak = aroundK(f), hot = 1 - 0.9 * ck;
    this.clip.constant = fz - 0.7;
    for (const t of [this.lavaM.map!, this.lavaM.emissiveMap!, this.lavaM.normalMap!]) t.offset.y = -f * 0.0012;
    this.lavaM.emissiveIntensity = 3.0 + 0.4 * Math.sin(f * 0.13) + 1.2 * nk;
    this.front.position.set(0.05 * Math.sin(f * 0.02), 0, fz - 1.0); this.front.scale.set(1, 1 + 0.6 * ck, 1 + 0.15 * ck);
    this.frontM.emissiveIntensity = (3.0 + 0.4 * Math.sin(f * 0.17)) * hot + 1.2 * nk * hot; this.frontM.color.setScalar(lerp(1, 0.14, ck)); this.frontM.roughness = lerp(0.75, 1, ck);
    // side lobes: after the front hardens, the lava piles behind it and slides round both sides
    this.lobes.forEach((l, i) => { const sx = i ? 1 : -1, z = lerp(fz - 2.2, fz + 0.8, ak); l.visible = ak > 0.01; l.position.set(sx * lerp(1.3, 2.1, ak), 0, z); l.scale.set(lerp(0.6, 1, ak), lerp(0.6, 1.6, ak), lerp(0.6, 1.4, ak));
      const m = l.material as THREE.MeshStandardMaterial; m.emissiveIntensity = (3.0 + 1.2 * nk) * (1 - 0.97 * E(f, T.morning - 30, T.morning + 10)); m.color.setScalar(lerp(1, 0.18, mk)); });
    this.lavaM.color.setScalar(lerp(1, 0.2, mk));
    if (f >= T.morning) { this.lavaM.emissiveIntensity *= 0.07; this.frontM.emissiveIntensity = 0.03; }
    // ---- wall: rocks pop in, then glow and sink ----
    const melt = E(f, T.melts + 2, T.melts + 32);
    this.wall.forEach((r, i) => { const { row, x, y0 } = r.userData as { row: number; x: number; y0: number }; const t = T.wall + 4 + row * 12 + Math.abs(x) * 2; const k = cl((f - t) / 6);
      r.visible = f >= t && f < T.ditch; r.scale.setScalar(Math.max(0.01, k * k * (3 - 2 * k)));
      // grey until hit; then red-hot from the bottom up, sagging and sinking into the flow
      const hit = cl(melt * 1.5 - row * 0.2 - Math.abs(x) * 0.06), sink = hit * hit;
      r.position.y = y0 - (0.16 + 0.08 * row) * sink; r.rotation.z = 0.3 * sink * Math.sign(x || 1) * (row + 1) / 3;
      this.wallM[i].emissiveIntensity = hit * [3.2, 2.4, 1.6][row]; this.wallM[i].color.copy((r.userData as { base: THREE.Color }).base).lerp(new THREE.Color("#3a1008"), hit * [0.9, 0.6, 0.2][row]); });
    // ---- ditch ----
    const dv = f >= T.ditch; this.ditchG.visible = dv; Object.keys(this.P).filter((k) => k.startsWith("dirt")).forEach((k, i) => (this.P[k].visible = dv && f >= T.ditch + 4 + i * 2));
    const dug = E(f, T.ditch, T.ditch + 40); this.mound.scale.set(Math.max(0.01, 0.6 + 1.8 * dug), Math.max(0.01, 0.45 * dug), Math.max(0.01, 0.55 * dug));
    const dk = ditchK(f), ov = E(f, T.fills, FAIL3() + 6), sp = E(f, FAIL3() - 6, T.chain);
    this.ditchLava.visible = dk > 0.01; this.ditchLava.scale.set(Math.max(0.01, dk), 1, 1 + 0.5 * ov); this.ditchLava.position.y = 0.04 + 0.16 * ov;
    this.spill.visible = sp > 0.01 && f < T.chain; this.spill.scale.set(Math.max(0.01, sp), Math.max(0.01, sp), Math.max(0.01, sp)); this.spill.position.z = 0.7 + 0.8 * sp;
    (this.ditchLava.material as THREE.MeshStandardMaterial).emissiveIntensity = (3.0 + nk) * (f >= T.morning ? 0.2 : 1);
    // ---- glow lights at the front ----
    this.lavaL.position.set(0, 1.0, fz - 0.6); this.lavaL.intensity = (9 + 2 * Math.sin(f * 0.21)) * (0.35 + 0.65 * hot) * (1 + 0.8 * nk) * (f >= T.morning ? 0.15 : 1);
    this.lavaL2.position.set(0, 1.4, fz - 6); this.lavaL2.intensity = 8 * (1 + nk) * (f >= T.morning ? 0.15 : 1);
    this.faceL.position.set(-0.6, 1.3, fz + 0.5); this.faceL.intensity = f >= T.chain && f < T.morning ? 4 + 10 * nk + Math.sin(f * 0.3) : 0;
    this.crater.visible = true;
    // ---- particles: smoke from the volcano, sparks and steam along the flow ----
    this.puffs.column(f, { at: [-36, 47, -120], t0: -300, k: 12, life: 300, rise: 60, spread: 16, size: [12, 44], col: "#3e3438", op: 0.85, seed: 3, drift: [6, 0, 1] });
    this.puffs.column(f, { at: [-8, 46, -120], t0: -300, k: 8, life: 260, rise: 48, spread: 12, size: [9, 32], col: "#6a5a58", op: 0.6, seed: 4, drift: [4, 0, 2] });
    this.glowP.put([-36, 47.5, -120], 12, "#ff7a30", 0.35);
    this.glowP.column(f, { at: [0, 0.4, fz - 1.4], t0: -100, k: 30, life: 24, rise: 0.8, spread: 2.6, size: [0.04, 0.02], col: "#ffb040", op: f >= T.morning ? 0 : 0.9, seed: 5 });
    for (let j = 0; j < 4; j++) this.puffs.column(f, { at: [(j - 1.5) * 1.2, 0.5, fz - 4 - 5 * j], t0: -50, k: 8, life: 60, rise: 2.4, spread: 1.4, size: [0.4, 1.4], col: "#8a7a78", op: 0.35, seed: 40 + j });
    const steam = (t: number, at: V3, n = 60, life = 40, big = 1) => { if (f < t || f > t + life + 6) return; this.puffs.column(f, { at, t0: t, t1: t + 6, k: n, life, rise: 2.4 * big, spread: 2.2 * big, size: [0.4 * big, 1.6 * big], col: "#f0f0f0", op: 0.9, seed: t }); };
    const splash = (t: number, at: V3) => { if (f < t || f > t + 16) return; this.puffs.column(f, { at, t0: t, t1: t + 3, k: 24, life: 14, rise: 0.6, spread: 1.2, size: [0.05, 0.03], col: "#bfe4ff", op: 0.9, seed: t + 1 }); };
    // 2. one bucket: a big steam burst, the lava keeps coming
    splash(FAIL1() - 6, [-0.5, 0.6, fz - 0.4]); steam(FAIL1(), [0.2, 0.4, fz - 0.6], 90, 50, 1.4);
    // 3. the wall: smoke and sparks as it melts
    if (f >= T.melts + 4 && f < FAIL2() + 30) { this.puffs.column(f, { at: [0, 0.6, WALL_Z], t0: T.melts + 4, k: 30, life: 30, rise: 1.6, spread: 3.6, size: [0.3, 1.0], col: "#4a4040", op: 0.7, seed: 77 });
      this.glowP.column(f, { at: [0, 0.6, WALL_Z], t0: T.melts + 4, k: 40, life: 16, rise: 1.2, spread: 3.2, size: [0.05, 0.03], col: "#ffc060", op: 1, seed: 78 }); }
    // 4. dirt flying from the ditch; the overflow
    if (f >= T.ditch && f < T.ditch + 34) this.puffs.column(f, { at: [1.5, 0.2, DITCH_Z], t0: T.ditch, k: 30, life: 14, rise: 0.8, spread: 1.6, size: [0.05, 0.1], col: "#6a4a30", op: 0.9, seed: 81, drift: [0, 0, -1] });
    if (f >= FAIL3() - 4 && f < FAIL3() + 30) this.glowP.column(f, { at: [0, 0.3, DITCH_Z + 0.4], t0: FAIL3() - 4, k: 40, life: 18, rise: 0.9, spread: 2.4, size: [0.06, 0.03], col: "#ffb040", op: 1, seed: 82 });
    // 5-8. the chain pours on the front, over and over: water, a hiss of steam
    const pour0 = T.chain + 20, pourEnd = T.morning - 6;
    if (f >= pour0 && f < pourEnd) for (let t = pour0; t <= f; t += 14) { const x = ((t / 14) % 3 - 1) * 1.2; splash(t, [x + 0.6, 0.6, fz - 0.3]); steam(t + 3, [x * 0.5 - 0.3, 0.4, fz - 0.6], 26, 28, f >= T.closer ? 0.7 : 0.4); }
    // morning wisps
    if (f >= T.morning) this.puffs.column(f, { at: [0, 0.4, fz - 1.2], t0: T.morning, k: 6, life: 70, rise: 1.6, spread: 2.4, size: [0.3, 1.0], col: "#d8d8d8", op: 0.4, seed: 91 });
    this.people(f, fz);
    this.finish();
    void PI; return cam;
  }

  /** the villager (VILL) and the village folk (FOLK) */
  people(f: number, fz: number) {
    const PI = Math.PI, bk = (pose = "stand") => pose;
    // 1. watching it come, buckets in hand
    if (f < T.throw) {
      this.person("v", VILL, [-2.4, 0, 0.6], 2.2, f < T.buckets ? "shock" : "stand", f * 0.2, { held: f >= T.buckets ? "bucket" : undefined, face: "o" });
      [[-2.4, -3.4], [-2.7, -5.4], [-3.4, -4.4], [2.6, -1.2]].forEach(([x, z], i) => this.person("f" + i, FOLK[i], [x, 0, z], (x < 0 ? 1 : -1) * PI / 2 + 0.6, i % 2 ? "shock" : "point", f * 0.2 + i, { face: "o" }));
    } else if (f < T.wall) { // 2. throws a bucket
      const k = E(f, FAIL1() - 16, FAIL1() - 6); this.person("v", VILL, [-1.0, 0, fz + 1.7], PI - 0.5, "stand", f * 0.2, { held: "bucket", armR: lerp(-0.4, -2.2, k), face: f > FAIL1() ? "o" : "frown" });
    } else if (f < T.ditch) { // 3. builds the wall, then backs off
      const back = E(f, T.melts, T.melts + 16); const fold = Math.sin(f * 0.5);
      this.person("v", VILL, [lerp(0.6, -0.8, back), 0, WALL_Z + lerp(0.9, 3.2, back)], PI, back > 0 ? "shock" : "carry", f * 0.3, { face: back > 0 ? "o" : "frown" });
      this.person("f0", FOLK[0], [lerp(-1.4, -2.4, back), 0, WALL_Z + lerp(0.8, 2.6, back)], PI - 0.3, back > 0 ? "shock" : "dig", f * 0.35 + fold, { face: "frown" });
    } else if (f < T.chain) { // 4. digs the ditch
      const done = f > T.ditch + 34; this.person("v", VILL, [2.6, 0, DITCH_Z - 1.3], PI - 0.4, done ? (f > FAIL3() - 4 ? "shock" : "stand") : "dig", f * 0.4, { held: "shovel", face: f > FAIL3() - 4 ? "o" : "frown" });
      this.person("f0", FOLK[0], [5.4, 0, DITCH_Z - 1.6], PI - 0.2, done ? "stand" : "dig", f * 0.4 + 1, { held: "shovel" });
    } else { // 5+. the whole village in a bucket chain from the sea to the front
      const n = 9, night = f >= T.closer && f < T.morning, morning = f >= T.morning;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = lerp(1.6, SEA_X - 1.4, u), z = lerp(fz + 0.9, 7.0, u) + 0.35 * (i % 2 ? 1 : -1), ph = f * 0.35 + i * 0.7, sw = Math.sin(ph);
        const o = i === 0 ? VILL : FOLK[(i - 1) % FOLK.length], key = i === 0 ? "v" : "f" + ((i - 1) % FOLK.length) + (i > FOLK.length ? "b" : "");
        if (morning) { if (i === 0) { this.person(key, o, [0, 0, 9.2], PI, "stand", f * 0.3, { face: "grin" }); continue; } this.person(key, o, [lerp(-1.9, -5.0, u) - 0.3 * (i % 3), 0, 10.0 + 0.9 * (i % 2)], PI + 0.4 * (i % 2 ? 1 : -1), i % 3 === 0 ? "cheer" : i % 3 === 1 ? "sit" : "stand", f * 0.3 + i, { face: "grin" }); continue; }
        if (i === 0) { const pour = ((f - (T.chain + 20)) % 14 + 14) % 14 < 7; this.person(key, o, [-0.9, 0, fz + 1.3], PI + 0.3, "stand", ph, { held: "bucket", armR: pour ? -2.1 : -0.6, armL: pour ? -1.8 : -0.3, face: night ? "frown" : "calm" }); continue; }
        this.person(key, o, [x, 0, z], -PI / 2 + 0.9 * sw, "stand", ph, { held: "bucket", armR: -0.9 - 0.3 * sw, armL: -0.7 + 0.3 * sw, face: night ? "frown" : "calm" });
      }
    }
    void bk;
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), Math.max(0.15, c[1] + oo.d * Math.sin(el)), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] + 14, c[1] + 20, c[2] + 12); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    const bk = new THREE.Vector3(c[0] - pos[0], 0, c[2] - pos[2]).normalize();
    this.moon.position.set(c[0] + 10 * bk.x, c[1] + 9, c[2] + 10 * bk.z); this.moon.target.position.set(...c); this.moon.target.updateMatrixWorld();
    this.focus = oo.d; this.camPos = pos; return { pos, look: c, fov: oo.fov ?? 44 }; }

  /** DoF + a bloom-like glow from the hot parts + heat shimmer, then tone mapping */
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
    r.localClippingEnabled = true;
    const sz = r.getDrawingBufferSize(new THREE.Vector2());
    if (!this.rt || this.rt.width !== sz.x || this.rt.height !== sz.y) {
      this.rt?.dispose(); const dt = new THREE.DepthTexture(sz.x, sz.y); dt.type = THREE.UnsignedIntType;
      this.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: dt, samples: 4 });
      if (!this.post) { this.post = new THREE.ShaderMaterial({
        uniforms: { tC: { value: null }, tD: { value: null }, near: { value: 0.3 }, far: { value: 3000 }, focus: { value: 6 }, px: { value: new THREE.Vector2() }, maxR: { value: 10 }, shim: { value: 0 }, time: { value: 0 } },
        vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform float near; uniform float far; uniform float focus; uniform vec2 px; uniform float maxR; uniform float shim; uniform float time; varying vec2 vU;
          float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
          float coc(vec2 u){ float z = lin(texture2D(tD, u).r); float c = (z - focus) / z; return clamp(c > 0.0 ? c * 1.6 : -c * 0.9, 0.0, 1.0) * maxR; }
          void main(){
            vec2 uv = vU + shim * vec2(sin(vU.y * 90.0 + time * 0.35) * 0.0022, cos(vU.x * 70.0 + time * 0.3) * 0.0016) * smoothstep(0.75, 0.2, vU.y);
            float c0 = coc(uv); vec3 acc = texture2D(tC, uv).rgb; float w = 1.0; vec3 bl = vec3(0.0);
            for (int i = 0; i < 32; i++) { float fi = float(i) + 0.5; float a = fi * 2.39996; float q = sqrt(fi / 32.0); vec2 o = vec2(cos(a), sin(a)) * q;
              vec2 u = uv + o * maxR * px; float ci = coc(u); float wi = smoothstep(q * maxR - 1.0, q * maxR + 1.0, min(ci, c0 + 2.0)); acc += texture2D(tC, u).rgb * wi; w += wi;
              vec3 g = texture2D(tC, uv + o * maxR * 5.0 * px).rgb; bl += max(g - vec3(1.1), vec3(0.0)); }
            gl_FragColor = vec4(acc / w + bl * (0.9 / 32.0), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
        const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.pScene.add(q); }
    }
    r.setRenderTarget(this.rt); r.render(this.scene, cam); r.setRenderTarget(null);
    const u = this.post!.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = this.focus;
    u.px.value.set(1 / sz.x, 1 / sz.y); u.maxR.value = 0.009 * sz.y; u.time.value = this.frameF; u.shim.value = 0.3 + 0.7 * nightK(this.frameF) * (this.frameF < T.morning ? 1 : 0) + (this.frameF >= T.heat && this.frameF < T.morning ? 0.6 : 0);
    r.render(this.pScene, this.pCam);
  }
}
