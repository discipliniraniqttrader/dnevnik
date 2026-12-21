// History Reloaded "Winter is coming. You need 100 bison and only have spears" (21.12.2026), in the approved toon look of
// hr_pirate_beach (toon ramp + screen-space ink, bold hatching, hard cel shadows, crisp DoF, a map-style x-ray of the lanes).
// Chase on foot (fail) -> sneak up, they smell you and stampede (fail) -> wolf skin, close, but one bison is not enough (fail) ->
// two converging lines of stone cairns to a cliff -> the tribe hides, a calf-skin runner lures the herd -> everyone jumps up ->
// the herd stampedes down the lanes and over the cliff -> the tribe survives the winter.
import * as THREE from "three";
import words from "../../../data/hr_bison_jump_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex, canvasTex } from "./toonkit";

export const BJW = words.words as Word[];
export const BJ_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(BJW, BJ_FRAMES);
export const T = {
  spears: s(1), chase: s(2), faster: s(3), sneak: s(4), smell: s(5), wolf: s(6), close: s(7), one: s(8), stones: s(9), hide: s(10), runner: s(11),
  follows: s(12), jump: s(13), stampede: s(14), cliff: s(15), winter: s(16), end: BJ_FRAMES,
};
const OPEN = 48, CLIFF0 = () => T.cliff - 24, GRAV = 0.011;
const FAIL1 = () => T.faster + 16, FAIL2 = () => T.smell + 8, FAIL3 = () => T.one + 12;
/** the chase: bison x, hunter x (runs right behind, falls back, stops at FAIL1) */
const chaseV = (f: number) => cl((f - T.chase) / (T.sneak - T.chase));
const bisonX = (f: number) => lerp(0, 34, chaseV(f));
const huntX = (f: number) => { const g = Math.min(f, FAIL1()), v = chaseV(g); return bisonX(g) - 2.6 - 9 * Math.max(0, v - 0.25) ** 2; };
export const BJ_FAILS = () => [FAIL1(), FAIL2(), FAIL3()];
export const BJ_KEYS = ["Winter", "meat", "spears", "chase", "bison", "faster", "sneak", "herd", "smell", "stampede", "wolf", "skin", "crawl", "close", "one", "enough",
  "pile", "stones", "lines", "wider", "cliff", "hides", "runner", "calf", "bleats", "follows", "jumps", "screams", "stampedes", "over", "survives", "winter"];
export const bjTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [];

// ---------------- layout: the cliff edge is z = EDGE; the lanes open wide at z = MOUTH; the herd grazes at G ----------------
const EDGE = -50, MOUTH = 30, DROP = -18, G: V3 = [0, 0, 50], CAMP: V3 = [-60, 0, 75];
const halfW = (z: number) => lerp(4, 18, cl((z - EDGE) / (MOUTH - EDGE)));
const N = 36;

// ---------------- camera ----------------
type Shot = { t: number; a: O; b?: O };
// pulled-back framing (Petar 21.12: "further back, parts feel cut off"): every shot's camera sits PB x further from its look point, FOV +FW
const PB = 1.6, FW = 10;
const back = (pos: V3, look: V3, k = PB): V3 => [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k];
const PL = (pos0: V3, look: V3, fov0 = 44, k = PB): O => { const pos = back(pos0, look, k), fov = fov0 + FW; const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const sh = (t: number, pos: V3, look: V3, k = 0.08, fov = 44, kb = PB): Shot => { const p2: V3 = [lerp(pos[0], look[0], k), lerp(pos[1], look[1], k), lerp(pos[2], look[2], k)]; return { t, a: PL(pos, look, fov, kb), b: PL(p2, look, fov, kb) }; };
const sh2 = (t: number, pos: V3, look: V3, pos2: V3, look2: V3, fov = 44, fov2 = fov): Shot => ({ t, a: PL(pos, look, fov), b: PL(pos2, look2, fov2) });
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.9, 0.55, 24.9], [0.6, 1.2, 34], 0.02, 52, 1.0),               // 1a. scroll-stop: the herd thunders at a low lens, the lead bison huge, the hunter silhouette in front
  sh(OPEN, [1.8, 1.2, 27.5], [0.2, 1.5, 60], 0.08, 44, 1.3),              // 1b. the herd slows to graze behind the hunter
  sh(T.chase, [5, 1.6, 36], [3.5, 0.8, 20], 0.06, 50, 1.9),                   // 2. the chase on foot: the bison runs away from him
  sh(T.sneak, [11, 1.3, 29], [1.5, 1.0, 46], 0.07, 44, 1.25),                 // 3. sneaking up; they smell him and stampede
  sh(T.wolf, [9.5, 1.2, 33], [2.0, 0.6, 42], 0.08, 44, 1.25),                 // 4. the wolf skin: crawling in close
  sh(T.one, [-3.6, 1.5, 29.5], [0.4, 0.7, 37], 0.07, 46, 1.3),               // 5. one bison: not enough for the whole tribe
  sh2(T.stones, [0, 9, 52], [0, 0, 12], [0.01, 120, -6], [0, 0, -8], 50, 56),   // 6. the lanes of stones, gliding up into the map view
  sh(T.hide, [-24, 1.6, 30], [-12, 0.6, -6], 0.07, 44),                  // 7. the tribe hides behind the stones
  sh(T.runner, [7, 1.4, 24], [0, 1.0, 42], 0.07, 46, 1.25),                    // 8. the calf-skin runner, the herd follows
  sh(T.jump, [-18, 1.5, -6], [-6, 1.6, 30], 0.06, 48, 1.25),                    // 9. everyone jumps up and screams
  sh(T.stampede, [6.5, 3.0, -47], [0, 1.0, -8], 0.08, 46, 1.25),                  // 10. the stampede down the lanes, at herd level
  sh(CLIFF0(), [0, -3, -124], [0, -6, -50], 0.04, 40, 1.0),                    // 11. over the cliff
  sh(T.winter, [-52, 2.2, 86], [-60, 1.0, 74], 0.08, 46),                // 12. the tribe survives the winter
]);
export const BJ_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : BJ_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); const uu = u * u * (3 - 2 * u); return q.b ? mixO(q.a, q.b, uu) : q.a; };

// ---------------- people ----------------
const HUNT = MAN(3, { tunic: "#9a6234", legs: "#5a3a22", beard: "#2a1a10" });
const WOLF = MAN(3, { tunic: "#8a8a92", legs: "#5a5a62", hat: "hood", hatCol: "#7a7a84", beard: "#2a1a10" });
const CALF = MAN(5, { tunic: "#c88a48", legs: "#9a6234", hat: "hood", hatCol: "#c88a48" });
const TRIBE: PersonOpts[] = [0, 1, 2, 4, 5, 6, 7, 8, 1, 2, 0, 5].map((k, i) => MAN(k, { tunic: ["#b06a34", "#8a4a2a", "#c88a48", "#7a5a3a", "#a0522d", "#d2a060"][i % 6], legs: "#5a3a22", robe: i % 3 === 1, beard: i % 4 === 0 ? "#2a1a10" : undefined }));

// ---------------- textures ----------------
const n1 = vn(51), n2 = vn(52), n3 = vn(53);
const prairieFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 6, y * 6), b = n2(x * 60, y * 60), st = Math.pow(n3(x * 200, y * 30), 3), h = 0.4 * a + 0.3 * b + 0.3 * st, k = 0.75 + 0.35 * h;
  return [lerp(190, 150, a) * k, lerp(150, 130, a) * k, 70 * k, h]; };
const rockFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 30, y * 30), str = 0.5 + 0.5 * Math.sin((y * 18 + 3 * a) * Math.PI), h = 0.4 * a + 0.3 * b + 0.3 * str, k = 0.7 + 0.4 * h;
  return [176 * k, 128 * k, 90 * k, h]; };

type Bison = { g: THREE.Group; body: THREE.Group; head: THREE.Group; legs: THREE.Group[]; tail: THREE.Group };

export class BisonStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; focus = 8; camPos: V3 = [0, 1, 6]; frameF = 0;
  furHatch?: THREE.Texture; toon = new Toon(3.5); herd: Bison[] = []; cairns: THREE.InstancedMesh[] = []; cairnPos: { x: number; z: number; d: number }[] = []; grassT = { value: 0 };
  map!: THREE.Mesh; mapM!: THREE.MeshBasicMaterial; camp!: THREE.Group; snow!: THREE.Mesh; fireL = new THREE.PointLight("#ffa040", 0, 14, 1.2);
  rt?: THREE.WebGLRenderTarget; post?: THREE.ShaderMaterial; pScene = new THREE.Scene(); pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    super({ skyTop: "#3a6ac8", skyHor: "#ffb868", sun: [-20, 12, 10], shadow: 30, sunI: 2.6 });
    this.sun.color.set("#ffcf80"); this.hemi.color.set("#b8c8f0"); this.hemi.groundColor.set("#a07040"); this.hemi.intensity = 1.1; this.base.hemi = 1.1;
    this.scene.add(this.fireL);
    const R = this.root;
    // ---- the prairie, the cliff, the ground below ----
    const pr = texPair("prairie", 512, prairieFn, [30, 30], 3); { const c = pr.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 21, 1.3, "rgba(90,60,14,0.75)"); } pr.map.needsUpdate = true; }
    const rk = texPair("cliffrock", 512, rockFn, [8, 2], 5); { const c = rk.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 23, 2.0); } rk.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(400, 260, 80, 52); g.rotateX(-Math.PI / 2); g.translate(0, 0, EDGE + 130); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(54);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, z < EDGE + 0.5 ? 0 : 0.5 * (b(x * 0.05, z * 0.05) - 0.5) * cl((z - EDGE - 4) / 20) + Math.max(0, (Math.abs(x) - 80) * 0.15)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: pr.map, normalMap: pr.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; R.add(m); }
    { const g = new THREE.PlaneGeometry(400, 200); g.rotateX(-Math.PI / 2); const m = mesh(g, new THREE.MeshStandardMaterial({ map: pr.map, color: "#c8a070", roughness: 1 }), [0, DROP, EDGE - 100], false); m.receiveShadow = true; m.userData.noInk = true; R.add(m); }
    { const g = new THREE.PlaneGeometry(400, -DROP, 160, 12), p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(55);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.9 * (b(x * 0.15, y * 0.3) - 0.5)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: rk.map, normalMap: rk.normal, roughness: 1, flatShading: true }), [0, DROP / 2, EDGE - 0.4], false); m.rotation.y = Math.PI; m.userData.noInk = true; R.add(m);
      for (let i = 0; i < 40; i++) { const bd = mesh(new THREE.DodecahedronGeometry(1 + 2 * hash(i), 0), new THREE.MeshStandardMaterial({ map: rk.map, color: "#c09070", roughness: 1, flatShading: true }), [-60 + 120 * hash(i * 3.3), DROP + 0.6 * hash(i * 2), EDGE - 2 - 6 * hash(i * 5.1)]); R.add(bd); } }
    // ---- dense tall grass that sways in the wind ----
    { const bg = new THREE.PlaneGeometry(0.09, 0.95, 1, 4); const p = bg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.475; p.setX(i, p.getX(i) * (1 - y / 1.0)); p.setY(i, y); p.setZ(i, 0.15 * y * y); }
      const gm = new THREE.MeshToonMaterial({ color: "#ffffff", side: THREE.DoubleSide, gradientMap: undefined });
      const gt = this.grassT; gm.onBeforeCompile = (shd) => { shd.uniforms.uT = gt; shd.vertexShader = shd.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>",
        `vec3 transformed = vec3(position); { vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]); float w = sin(uT * 0.09 + ip.x * 0.35 + ip.z * 0.21) + 0.4 * sin(uT * 0.21 + ip.x * 1.3); transformed.x += 0.22 * w * position.y * position.y; transformed.z += 0.08 * w * position.y; }`); };
      const NG = 26000, im = new THREE.InstancedMesh(bg, gm, NG), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
      for (let i = 0; n < NG && i < NG * 3; i++) { const x = -70 + 140 * hash(i * 1.37), z = EDGE + 1 + 130 * Math.pow(hash(i * 2.91), 1.3); const sc = 0.35 + 0.4 * hash(i * 9.1);
        q.setFromEuler(new THREE.Euler(0, hash(i * 7.7) * 6.28, 0)); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sc, sc * (0.6 + 0.6 * hash(i * 2.2)), sc)); im.setMatrixAt(n, m4);
        col.setHSL(0.1 + 0.05 * hash(i * 3.3), 0.65, 0.42 + 0.2 * hash(i * 6.6)); im.setColorAt(n, col); n++; }
      im.count = n; im.userData.toon = true; im.receiveShadow = true; R.add(im); gm.gradientMap = null; }
    // ---- painted clouds ----
    for (let i = 0; i < 9; i++) { const m = new THREE.MeshBasicMaterial({ map: cloudTex(i + 11), transparent: true, depthWrite: false, fog: false, color: "#ffe0c0" }); const c = mesh(new THREE.PlaneGeometry(110, 55), m, [-220 + 55 * i, 50 + 30 * hash(i * 3), 260 + 30 * hash(i)], false); c.rotation.y = Math.PI; c.userData.toon = true; R.add(c);
      const c2 = mesh(new THREE.PlaneGeometry(110, 55), m, [-220 + 55 * i, 60 + 30 * hash(i * 7), -320 - 30 * hash(i * 2)], false); c2.userData.toon = true; R.add(c2); }
    // distant hills
    for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#9a7a58", roughness: 1, flatShading: true }), [-200 + 60 * i, 0, 240 + 20 * hash(i)], false); h.scale.set(50, 18 + 14 * hash(i * 3), 30); h.userData.noInk = true; R.add(h); }
    // ---- cairns: two lines of stacked stones from the wide mouth to the cliff ----
    const ck = texPair("cairn", 256, rockFn, [1, 1], 4); { const c = ck.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 256, 256, 25, 1.6); } ck.map.needsUpdate = true; }
    for (const side of [-1, 1]) for (let z = MOUTH; z >= EDGE + 2; z -= 3.2) this.cairnPos.push({ x: side * halfW(z), z, d: (MOUTH - z) / (MOUTH - EDGE) });
    [0.55, 0.42, 0.28].forEach((r, lv) => { const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ map: ck.map, color: ["#b0a8a0", "#a09890", "#c0b8b0"][lv], roughness: 1, flatShading: true }), this.cairnPos.length);
      im.castShadow = true; im.userData.lv = lv; R.add(im); this.cairns.push(im); });
    // ---- the herd ----
    for (let i = 0; i < N; i++) this.herd.push(this.mkBison(i));
    // ---- the map overlay (x-ray of the plan): grid, neon lanes, the cliff, arrows ----
    { const W = 1024, X = (x: number) => (x + 70) / 140 * W, Z = (z: number) => (z + 70) / 140 * W;
      const tex = canvasTex(W, W, (g) => { g.fillStyle = "rgba(8,24,70,0.62)"; g.fillRect(0, 0, W, W); g.strokeStyle = "rgba(120,220,255,0.35)"; g.lineWidth = 2;
        for (let i = 0; i <= 28; i++) { const v = (i / 28) * W; g.beginPath(); g.moveTo(v, 0); g.lineTo(v, W); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(W, v); g.stroke(); }
        g.fillStyle = "rgba(200,40,40,0.55)"; g.fillRect(0, 0, W, Z(EDGE)); g.strokeStyle = "#ff3a3a"; g.lineWidth = 8; g.shadowColor = "#ff3a3a"; g.shadowBlur = 20; g.beginPath(); for (let x = -70; x <= 70; x += 2) { const zz = EDGE + 0.8 * Math.sin(x * 0.9); x === -70 ? g.moveTo(X(x), Z(zz)) : g.lineTo(X(x), Z(zz)); } g.stroke();
        g.strokeStyle = "#ffd21e"; g.shadowColor = "#ffb000"; g.lineWidth = 7; g.setLineDash([16, 12]); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X(sd * halfW(MOUTH)), Z(MOUTH)); g.lineTo(X(sd * halfW(EDGE + 2)), Z(EDGE + 2)); g.stroke(); } g.setLineDash([]);
        g.strokeStyle = "#ffffff"; g.shadowColor = "#a0f0ff"; g.lineWidth = 9; for (const z0 of [24, 2, -22]) { g.beginPath(); g.moveTo(X(0), Z(z0 + 12)); g.lineTo(X(0), Z(z0)); g.lineTo(X(-3), Z(z0 + 4)); g.moveTo(X(0), Z(z0)); g.lineTo(X(3), Z(z0 + 4)); g.stroke(); }
        g.shadowBlur = 0; g.font = "bold 46px Arial Black, sans-serif"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#0a0606";
        for (const [t, x, z, c] of [["CLIFF", 0, EDGE - 8, "#ff6a6a"], ["STONE LANES", 0, 40, "#ffd21e"], ["HERD", 0, 60, "#ffffff"]] as [string, number, number, string][]) { g.fillStyle = c; g.strokeText(t, X(x), Z(z)); g.fillText(t, X(x), Z(z)); } });
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; this.mapM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 });
      const g = new THREE.PlaneGeometry(140, 140); g.rotateX(-Math.PI / 2); this.map = mesh(g, this.mapM, [0, 2.6, 0], false); this.map.renderOrder = 5; this.map.userData.toon = true; R.add(this.map); }
    // ---- the winter camp: snow, tents, meat racks, a fire ----
    { const c = new THREE.Group(); c.position.set(...CAMP); R.add(c); this.camp = c;
      const sn = canvasTex(512, 512, (g) => { g.fillStyle = "#eef4ff"; g.fillRect(0, 0, 512, 512); hatch(g, 512, 512, 31, 0.8, "rgba(120,150,200,0.6)"); }, [6, 6]);
      const sg = new THREE.CircleGeometry(30, 40); sg.rotateX(-Math.PI / 2); this.snow = mesh(sg, new THREE.MeshStandardMaterial({ map: sn, roughness: 1 }), [0, 0.06, 0], false); this.snow.receiveShadow = true; this.snow.userData.noInk = true; c.add(this.snow);
      const hide = canvasTex(256, 256, (g) => { g.fillStyle = "#d8b088"; g.fillRect(0, 0, 256, 256); hatch(g, 256, 256, 33, 1.2); g.strokeStyle = "#5a3018"; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 50 * i + 20); g.lineTo(256, 50 * i + 30); g.stroke(); } });
      [[-6, -4], [5, -6], [-9, 5], [8, 4]].forEach(([x, z], i) => { const t = mesh(new THREE.ConeGeometry(2.2, 5, 9, 1, true), new THREE.MeshStandardMaterial({ map: hide, roughness: 1, side: THREE.DoubleSide }), [x, 2.5, z]); t.rotation.y = i; c.add(t);
        for (let k = 0; k < 4; k++) c.add(mesh(cyl(0.05, 0.05, 1.4, 5), M("#5a3a1a", 1), [x + 0.25 * Math.cos(k * 1.6), 5.3, z + 0.25 * Math.sin(k * 1.6)])); });
      for (let r = 0; r < 2; r++) { const x0 = -2 + r * 4.2, z0 = -1.5; c.add(mesh(cyl(0.06, 0.06, 2.2, 6), M("#6a4422", 1), [x0 - 1.4, 1.1, z0])); c.add(mesh(cyl(0.06, 0.06, 2.2, 6), M("#6a4422", 1), [x0 + 1.4, 1.1, z0]));
        const bar = mesh(cyl(0.05, 0.05, 3, 6), M("#6a4422", 1), [x0, 2.1, z0]); bar.rotation.z = Math.PI / 2; c.add(bar); for (let k = 0; k < 6; k++) c.add(mesh(new THREE.BoxGeometry(0.22, 0.9, 0.05), M("#8a2a1a", 0.8), [x0 - 1.2 + 0.48 * k, 1.6, z0])); }
      c.add(mesh(new THREE.ConeGeometry(0.5, 1.0, 7), new THREE.MeshStandardMaterial({ color: "#ffb030", emissive: "#ff7a10", emissiveIntensity: 2.2 }), [0, 0.55, 2.4]));
      for (let k = 0; k < 6; k++) { const l = mesh(cyl(0.07, 0.07, 1.1, 5), M("#4a2a12", 1), [0.3 * Math.cos(k), 0.12, 2.4 + 0.3 * Math.sin(k)]); l.rotation.set(Math.PI / 2, 0, k); c.add(l); } }
    this.toon.apply(this.scene);
  }

  mkBison(i: number): Bison {
    const g = new THREE.Group(); this.root.add(g); const body = new THREE.Group(); g.add(body);
    const ht = (this.furHatch ??= canvasTex(256, 256, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 256, 256); hatch(c, 256, 256, 61, 1.6, "rgba(20,10,4,0.9)"); }, [2, 2]));
    const fur = new THREE.MeshStandardMaterial({ map: ht, color: new THREE.Color("#7a4a26").multiplyScalar(0.85 + 0.25 * hash(i * 3.1)), roughness: 1, flatShading: true });
    const mane = new THREE.MeshStandardMaterial({ map: ht, color: new THREE.Color("#3a2212").multiplyScalar(0.85 + 0.3 * hash(i * 5.3)), roughness: 1, flatShading: true });
    const ell = (r: [number, number, number], p: V3, m: THREE.Material, det = 1) => { const e = mesh(new THREE.IcosahedronGeometry(1, det), m, p); e.scale.set(...r); body.add(e); return e; };
    ell([1.0, 0.6, 0.55], [-0.25, 1.05, 0], fur); ell([0.78, 0.8, 0.62], [0.45, 1.2, 0], mane); ell([0.55, 0.45, 0.45], [0.3, 1.75, 0], mane);
    const head = new THREE.Group(); head.position.set(1.05, 1.0, 0); body.add(head);
    const hd = mesh(new THREE.IcosahedronGeometry(1, 1), mane, [0.1, -0.05, 0]); hd.scale.set(0.34, 0.36, 0.32); head.add(hd);
    const mz = mesh(new THREE.IcosahedronGeometry(1, 1), M("#1e120a", 0.8), [0.38, -0.18, 0]); mz.scale.set(0.16, 0.16, 0.2); head.add(mz);
    const bd = mesh(new THREE.ConeGeometry(0.12, 0.42, 6), mane, [0.16, -0.48, 0]); bd.rotation.z = Math.PI; head.add(bd);
    for (const sd of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.05, 0.26, 7), M("#f0e4c8", 0.5), [0.08, 0.22, sd * 0.26]); h.rotation.x = -sd * 0.9; h.rotation.z = 0.3; head.add(h);
      head.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), M("#ffffff", 0.3), [0.33, 0.08, sd * 0.17])); head.add(mesh(new THREE.SphereGeometry(0.038, 8, 6), M("#0a0606", 0.3), [0.39, 0.08, sd * 0.18])); }
    const legs: THREE.Group[] = []; [[0.6, 1], [0.6, -1], [-0.8, 1], [-0.8, -1]].forEach(([x, sd], k) => { const lg = new THREE.Group(); lg.position.set(x, 0.95, sd * 0.26); body.add(lg);
      lg.add(mesh(cyl(0.1, 0.075, 0.9, 7).translate(0, -0.45, 0), k < 2 ? mane : fur)); lg.add(mesh(cyl(0.085, 0.09, 0.1, 7), M("#14100c", 0.6), [0, -0.9, 0])); if (k < 2) { const s2 = mesh(new THREE.IcosahedronGeometry(0.2, 1), mane, [0, -0.2, 0]); s2.scale.y = 1.6; lg.add(s2); } legs.push(lg); });
    const tail = new THREE.Group(); tail.position.set(-1.2, 1.25, 0); body.add(tail); tail.add(mesh(cyl(0.03, 0.03, 0.5, 5).translate(0, -0.25, 0), fur)); tail.add(mesh(new THREE.SphereGeometry(0.08, 6, 5), mane, [0, -0.52, 0]));
    g.traverse((o) => (o.userData.inkW = 1.8));
    return { g, body, head, legs, tail };
  }

  /** pose bison i at (x, z) heading (dx, dz); gait: 0 graze, 1 walk, 2 gallop; y lift and pitch for the fall */
  bison(i: number, f: number, x: number, z: number, dx: number, dz: number, gait: number, o: { y?: number; pitch?: number; lying?: boolean; head?: number } = {}) {
    const b = this.herd[i]; b.g.visible = true; b.g.position.set(x, o.y ?? 0, z); b.g.rotation.set(0, Math.atan2(-dz, dx), 0);
    const sp = gait >= 2 ? 0.42 : gait >= 1 ? 0.16 : 0.05, ph = f * sp + i * 1.7, a = gait >= 2 ? 0.75 : gait >= 1 ? 0.35 : 0.0;
    const off = gait >= 2 ? [0, 0.35, Math.PI, Math.PI + 0.35] : [0, Math.PI, Math.PI, 0];
    b.legs.forEach((lg, k) => (lg.rotation.z = o.lying ? 0.5 : a * Math.sin(ph + off[k])));
    b.body.position.y = gait >= 2 ? 0.14 * Math.abs(Math.sin(ph)) : 0.02 * Math.sin(ph * 2); b.body.rotation.z = (gait >= 2 ? 0.07 * Math.sin(ph) : 0) + (o.pitch ?? 0);
    b.head.rotation.z = o.head ?? (gait === 0 ? -0.75 + 0.1 * Math.sin(f * 0.05 + i) : gait >= 2 ? -0.25 + 0.08 * Math.sin(ph) : -0.2); b.tail.rotation.z = 0.3 + (gait >= 2 ? 0.6 + 0.3 * Math.sin(ph * 2) : 0.1 * Math.sin(f * 0.1 + i));
    if (o.lying) { b.g.rotation.x = Math.PI / 2; b.g.position.y = 0.55; }
  }
  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = this.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    { const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] }; P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); }
    fig.updateMatrixWorld(true); return fig; }
  dust(f: number, t0: number, at: V3, big = 1, seed = 0, life = 60) { if (f < t0) return; this.puffs.column(f, { at, t0, k: Math.round(14 * big), life, rise: 2.4 * big, spread: 3.2 * big, size: [0.8 * big, 3.2 * big], col: "#e0b878", op: 0.75, seed: seed + t0, drift: [0, 0, 0] }); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    let oc = camAt(f); if (f >= T.chase && f < T.sneak) { const tx = huntX(f) + 2.3; oc = PL([tx - 0.6, 1.05, 32.5], [tx, 0.95, 20.6], 40, 1); }
    const cam = this.cam(oc);
    if (f < OPEN) { const k = 0.06 * (0.6 + 0.4 * E(f, 0, OPEN)); cam.pos = [cam.pos[0] + k * Math.sin(f * 2.3), cam.pos[1] + k * Math.sin(f * 3.1 + 1), cam.pos[2]]; }
    const win = E(f, T.winter - 4, T.winter + 10);
    this.skyMat.uniforms.top.value.copy(new THREE.Color("#3a6ac8").lerp(new THREE.Color("#6a7a98"), win)); this.skyMat.uniforms.hor.value.copy(new THREE.Color("#ffb868").lerp(new THREE.Color("#d8dce8"), win));
    const gold = 1 - E(f, OPEN - 4, OPEN); this.sun.color.set(win > 0.5 ? "#e8f0ff" : gold > 0.5 ? "#ffaa30" : "#ffcf80"); this.sun.intensity = lerp(2.6, 1.6, win) + 0.9 * gold; this.hemi.intensity = lerp(1.1, 1.4, win);
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.set(win > 0.5 ? "#d8dce8" : "#f0c890");
    this.grassT.value = f;
    this.herd.forEach((b) => (b.g.visible = false));
    const ox = (i: number) => (hash(i * 3.7) - 0.5) * 22, oz = (i: number) => (hash(i * 5.9) - 0.5) * 14;
    const graze = (i: number, cx = G[0], cz = G[2]) => this.bison(i, f, cx + ox(i), cz + oz(i), Math.cos(i * 2.1), Math.sin(i * 2.1), (i + Math.floor(f / 60)) % 5 === 0 ? 1 : 0);
    // ---- cairns: hidden until the stones beat; popped in from the mouth to the cliff ----
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); this.cairnPos.forEach((c, k) => { const t = T.stones + 10 + c.d * 110 + (c.x > 0 ? 4 : 0), sc = f >= T.winter ? 0 : E(f, t, t + 8);
        this.cairns.forEach((im, lv) => { const y = [0.4, 0.95, 1.38][lv] * 1.15; q.setFromEuler(new THREE.Euler(hash(k * 3 + lv), hash(k * 7 + lv) * 6, 0)); m4.compose(new THREE.Vector3(c.x + 0.08 * lv * (hash(k) - 0.5), y * sc, c.z), q, new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(1e-3, sc * 1.15))); im.setMatrixAt(k, m4); }); });
      this.cairns.forEach((im) => (im.instanceMatrix.needsUpdate = true)); }
    // ---- herd by beat ----
    if (f < T.chase) { // 1. the herd thunders toward the lens, then slows to graze
      const u = E(f, 0, T.spears + 10); for (let i = 0; i < N; i++) { const run = 1 - E(f, T.spears - 30, T.spears + 20);
        if (i === 0) { const lz = lerp(50, 31.4, E(f, 0, OPEN + 6)); this.bison(0, f, -0.5, lz, 0, -1, f < OPEN + 6 ? 2 : 0); if (f < OPEN + 10) this.dust(f, 0, [-0.5, 0.3, lz + 1.6], 1.3, 77, 30); continue; }
        if (f < OPEN && i % 2 === 0) this.dust(f, 0, [ox(i) * 0.6, 0.3, lerp(62, 50, u) + oz(i) * 0.6 + 1.5], 2.2, i, 36);
        this.bison(i, f, ox(i) * (f < OPEN ? 0.6 : 0.8), lerp(f < OPEN ? 62 : 78, 50, u) + oz(i) * (f < OPEN ? 0.6 : 1), 0, -1, run > 0.5 ? 2 : run > 0.05 ? 1 : 0);
        if (run > 0.3 && i % 4 === 0) this.dust(f, 0, [ox(i) * 0.8, 0.3, lerp(78, 50, u) + oz(i) + 1.5], 1.1, i, 40); } }
    else if (f < T.sneak) { // 2. one bison runs, the hunter can't keep up
      for (let i = 1; i < N; i++) graze(i, G[0] + 12, G[2] + 8);
      const x = bisonX(f); this.bison(0, f, x, 20, 1, 0, 2); for (let t = T.chase; t <= f; t += 5) this.dust(f, t, [bisonX(t) - 1.3, 0.25, 20], 0.7, 3 + t, 24); }
    else if (f < T.wolf) { // 3. sneaking up; they smell him and stampede away
      const st = E(f, FAIL2(), FAIL2() + 70); for (let i = 0; i < N; i++) { const run = f >= FAIL2() - 4; const x = G[0] + ox(i) - 60 * st, z = G[2] + oz(i) + 14 * st;
        this.bison(i, f, x, z, run ? -1 : Math.cos(i * 2.1), run ? 0.25 : Math.sin(i * 2.1), run ? (f < FAIL2() + 2 ? 0 : 2) : 0, { head: f >= FAIL2() - 6 && f < FAIL2() + 2 ? 0.25 : undefined });
        if (run && i % 3 === 0) this.dust(f, FAIL2(), [x + 1, 0.3, z], 1.4, i, 50); } }
    else if (f < T.one) { for (let i = 0; i < N; i++) graze(i); } // 4. the wolf skin: grazing, unaware
    else if (f < T.stones) { // 5. one bison down; the herd far behind
      this.bison(0, f, 0.4, 36.5, 1, 0.3, 0, { lying: true }); for (let i = 1; i < N; i++) graze(i, G[0] - 10, G[2] + 18); }
    else if (f < T.runner) { for (let i = 0; i < N; i++) graze(i); } // 6-7. grazing beyond the mouth while the lanes go up
    else if (f < T.jump) { // 8. the herd follows the calf-skin runner toward the mouth
      const u = E(f, T.follows - 20, T.jump + 4); for (let i = 0; i < N; i++) this.bison(i, f, G[0] + ox(i) * 0.7, G[2] + oz(i) - 16 * u, -0.1 * ox(i), -1, u > 0.02 && u < 0.99 ? 1 : 0, { head: f < T.follows ? 0.2 : undefined }); }
    else if (f < T.winter) { // 9-11. the stampede down the lanes and over the cliff
      for (let i = 0; i < N; i++) { const rank = Math.floor(hash(i * 5.9) * 12), t = Math.max(0, f - (T.jump + 12) - rank * 3), dist = 0.12 * t + 0.0034 * t * t;
        const z0 = G[2] - 16 + oz(i), z = z0 - dist, lat = (hash(i * 3.7) - 0.5) * 1.7; const x = lat * Math.max(3.2, Math.min(halfW(Math.max(z, EDGE)) - 2.5, 16));
        if (z > EDGE) { this.bison(i, f, x, z, 0, -1, t > 0 ? 2 : 1); if (i % 3 === 0 && t > 0) this.dust(f, T.jump + 12, [x, 0.3, z + 2], 1.6, i, 30); }
        else { const v = 0.12 + 0.0068 * t, tf = (EDGE - z) / v, y = -GRAV * tf * tf; const tc = Math.round(f - tf); this.dust(f, tc, [x, 0.3, EDGE + 1], 1.4, i + 50, 40);
          if (y > DROP + 0.5) this.bison(i, f, x * (1 + 0.04 * Math.min(tf, 40)), EDGE - Math.min(tf, Math.sqrt(-DROP / GRAV)) * v * 0.5, 0, -1, 2, { y, pitch: -Math.min(1.4, tf * 0.04) });
          else { const tl = Math.round(f - (tf - Math.sqrt(-DROP / GRAV))); this.dust(f, tl, [x * (1 + 0.04 * Math.min(Math.sqrt(-DROP / GRAV), 40)), DROP + 0.5, EDGE - 2 - Math.sqrt(-DROP / GRAV) * v * 0.5], 3.0, i, 90); } } }
      // a big dust plume rising from the foot of the cliff
      for (let k = 0; k < 5; k++) this.dust(f, CLIFF0() + 6 + 6 * k, [-6 + 3 * k, DROP + 1, EDGE - 5], 4.5, 300 + k, 110);
      // lingering dust along the lanes where the herd has passed
      for (let k = 0; k < 10; k++) { const z = MOUTH - 4 - 8 * k, tp = T.jump + 12 + Math.sqrt(Math.max(0, (G[2] - 16 - z) / 0.0034)) * 0.85; if (f >= tp && f < tp + 200) this.dust(f, Math.round(tp), [0, 0.4, z], 2.6, 100 + k, 90); } }
    // ---- the map overlay during the stones beat ----
    const mk = E(f, T.stones + 40, T.stones + 70) * (1 - E(f, T.hide - 12, T.hide)); this.map.visible = mk > 0.01; this.mapM.opacity = mk;
    // ---- winter: snow and the camp fire ----
    this.camp.visible = f >= T.winter - 2; this.fireL.position.set(CAMP[0], 1.4, CAMP[2] + 2.4); this.fireL.intensity = f >= T.winter ? 6 + 2 * Math.sin(f * 0.6) : 0;
    if (f >= T.winter) { this.glowP.column(f, { at: [CAMP[0], 1.0, CAMP[2] + 2.4], t0: T.winter, k: 16, life: 16, rise: 1.4, spread: 0.6, size: [0.5, 0.12], col: "#ffa030", op: 1, seed: 7 });
      for (let k = 0; k < 6; k++) this.puffs.column(f, { at: [CAMP[0] + 6 - 3 * k, 9, CAMP[2] + 8 - 2 * (k % 3)], t0: T.winter - 100, k: 40, life: 100, rise: -9, spread: 9, size: [0.07, 0.07], col: "#ffffff", op: 0.95, seed: 200 + k }); }
    this.people(f);
    this.toon.apply(this.root);
    this.finish();
    void PI; return cam;
  }

  people(f: number) {
    const PI = Math.PI;
    if (f < T.chase) { this.person("h", HUNT, [1.0, 0, 30.4], 0.1, f < T.spears ? "shock" : "stand", f * 0.2, { held: "spear", face: f < T.spears ? "o" : "frown", armR: f >= T.spears ? -2.5 : undefined }); return; }
    if (f < T.sneak) { const x = huntX(f); const tired = f >= FAIL1();
      this.person("h", HUNT, [x, 0, 20.6], tired ? PI / 2 + 0.5 : PI / 2, tired ? "shock" : "run", f * 0.62, { held: "spear", face: tired ? "o" : "frown", pitch: 0, armR: tired ? undefined : -2.6 });
      if (!tired) for (let t = T.chase; t <= f; t += 7) this.puffs.column(f, { at: [huntX(t), 0.15, 20.6], t0: t, t1: t + 2, k: 4, life: 18, rise: 0.6, spread: 0.5, size: [0.3, 0.8], col: "#e0b878", op: 0.6, seed: t });
      if (tired && f < FAIL1() + 20) this.impact(f, "pant", FAIL1(), [x, 0.2, 21.4], "#e0b878", 0.8); return; }
    if (f < T.wolf) { const u = E(f, T.sneak + 4, FAIL2() - 6), run = f >= FAIL2(); this.person("h", HUNT, [lerp(8, 4.2, u), 0, lerp(32, 37.5, u)], PI * 0.75, run ? "shock" : "kneel", f * 0.4, { held: "spear", face: run ? "o" : "frown", pitch: run ? 0 : 0.5 });
      if (f >= FAIL2() - 12 && f < FAIL2()) this.puffs.column(f, { at: [lerp(8, 4.2, u) - 0.6, 1.0, lerp(32, 37.5, u) + 1.2], t0: FAIL2() - 12, k: 8, life: 14, rise: 0.6, spread: 0.6, size: [0.12, 0.35], col: "#b8d870", op: 0.7, seed: 9 }); return; }
    if (f < T.one) { const u = E(f, T.wolf + 6, T.close + 10); this.person("h", WOLF, [lerp(6.0, 2.2, u), 0, lerp(36.5, 41.5, u)], PI * 0.8, "kneel", f * 0.4, { face: f >= T.close ? "grin" : "frown", pitch: 0.7, held: "spear" }); return; }
    if (f < T.stones) { this.person("h", HUNT, [1.6, 0, 35.6], -0.6, "stand", f * 0.2, { held: "spear", face: f >= FAIL3() ? "frown" : "grin" });
      for (let i = 0; i < 9; i++) this.person("t" + i, TRIBE[i], [-1.6 + 1.0 * (i % 5), 0, 39.6 + 0.9 * Math.floor(i / 5)], Math.PI - 0.3 + 0.1 * (i % 3), f >= FAIL3() ? "shock" : "stand", f * 0.2 + i, { face: f >= FAIL3() ? "o" : "calm" }); return; }
    if (f < T.hide) { for (let i = 0; i < 6; i++) { const c = this.cairnPos[(i * 7) % this.cairnPos.length]; this.person("t" + i, TRIBE[i], [c.x + 1.2 * Math.sign(c.x), 0, c.z + 0.8], Math.sign(c.x) > 0 ? -PI / 2 : PI / 2, "carry", f * 0.3 + i, { face: "frown" }); } return; }
    const hidePos = (i: number): V3 => { const z = 18 - 4.2 * i, sd = i % 2 ? 1 : -1; return [sd * (halfW(z) + 1.1), 0, z]; };
    if (f < T.runner) { for (let i = 0; i < 12; i++) { const p = hidePos(i); this.person("t" + i, TRIBE[i], p, p[0] > 0 ? -PI / 2 : PI / 2, "kneel", f * 0.2 + i, { held: i % 3 === 0 ? "spear" : undefined, face: "frown", pitch: 0.5 }); } return; }
    if (f < T.jump) { const u = E(f, T.runner + 4, T.jump), z = lerp(40.5, 31, u); this.person("r", CALF, [0.4, 0, z], PI, "kneel", f * 0.5, { face: "grin", pitch: 0.6 });
      if (f > T.runner + 20) for (let t = T.runner + 20; t <= f; t += 26) this.puffs.column(f, { at: [0.4, 1.2, z - 0.5], t0: t, t1: t + 3, k: 6, life: 16, rise: 0.8, spread: 0.3, size: [0.25, 0.5], col: "#ffffff", op: 0.6, seed: t });
      for (let i = 0; i < 12; i++) { const p = hidePos(i); this.person("t" + i, TRIBE[i], p, p[0] > 0 ? -PI / 2 : PI / 2, "kneel", f * 0.2 + i, { face: "frown", pitch: 0.5 }); } return; }
    if (f < T.winter) { for (let i = 0; i < 12; i++) { const p0 = hidePos(i), p: V3 = [p0[0], 0.35 * Math.abs(Math.sin(f * 0.3 + i)), p0[2]]; this.person("t" + i, TRIBE[i], p, p[0] > 0 ? -PI / 2 + 0.6 : PI / 2 - 0.6, "cheer", f * 0.6 + i, { held: i % 3 === 0 ? "spear" : undefined, face: "o" }); if (f < T.jump + 16) this.impact(f, "j" + i, T.jump, [p[0], 0.3, p[2]], "#e0b878", 1); }
      const u = E(f, T.jump, T.jump + 30); this.person("r", CALF, [lerp(0.4, -halfW(31) + 2, u), 0, 31], -PI / 2, u < 1 ? "walk" : "cheer", f * 0.6, { face: "o" }); return; }
    // the winter camp
    const C = CAMP; [[-2.6, 3.4], [-1.4, 4.4], [1.8, 4.2], [2.8, 3.0], [0, 5.0], [-3.2, 1.8], [3.4, 1.4]].forEach(([x, z], i) => this.person("t" + i, TRIBE[i], [C[0] + x, 0.05, C[2] + z], Math.atan2(-x, -(z - 2.4)) + PI, i % 3 === 0 ? "cheer" : i % 3 === 1 ? "sit" : "stand", f * 0.3 + i, { face: "grin", held: i === 2 ? "spear" : undefined }));
    this.person("h", HUNT, [C[0] + 0.8, 0.05, C[2] + 5.6], PI, "cheer", f * 0.3, { face: "grin", held: "spear" });
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(pos[0] - 30, Math.max(pos[1], 0) + 14, pos[2] - 6); this.sun.target.position.set(pos[0], 0, pos[2] + (c[2] > pos[2] ? 10 : -10)); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); this.camPos = pos; return { pos, look: c, fov: oo.fov ?? 44 }; }

  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
    if (r.shadowMap.type !== THREE.BasicShadowMap) { r.shadowMap.type = THREE.BasicShadowMap; r.shadowMap.needsUpdate = true; }
    const sz = r.getDrawingBufferSize(new THREE.Vector2());
    if (!this.rt || this.rt.width !== sz.x || this.rt.height !== sz.y) {
      this.rt?.dispose(); const dt = new THREE.DepthTexture(sz.x, sz.y); dt.type = THREE.UnsignedIntType;
      this.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: dt, samples: 4 });
      if (!this.post) { this.post = new THREE.ShaderMaterial({
        uniforms: { tC: { value: null }, tD: { value: null }, near: { value: 0.3 }, far: { value: 3000 }, focus: { value: 6 }, px: { value: new THREE.Vector2() }, maxR: { value: 10 } },
        vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform float near; uniform float far; uniform float focus; uniform vec2 px; uniform float maxR; varying vec2 vU;
          float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
          float coc(vec2 u){ float z = lin(texture2D(tD, u).r); float c = (z - focus) / z; return clamp(c > 0.0 ? c * 1.2 : -c * 0.9, 0.0, 1.0) * maxR; }
          void main(){
            vec2 uv = vU; float c0 = coc(uv); vec3 acc = texture2D(tC, uv).rgb; float w = 1.0; vec3 bl = vec3(0.0);
            for (int i = 0; i < 32; i++) { float fi = float(i) + 0.5; float a = fi * 2.39996; float q = sqrt(fi / 32.0); vec2 o = vec2(cos(a), sin(a)) * q;
              vec2 u = uv + o * maxR * px; float ci = coc(u); float wi = smoothstep(q * maxR - 1.0, q * maxR + 1.0, min(ci, c0 + 2.0)); acc += texture2D(tC, u).rgb * wi; w += wi;
              vec3 g = texture2D(tC, uv + o * maxR * 5.0 * px).rgb; bl += max(g - vec3(1.2), vec3(0.0)); }
            gl_FragColor = vec4(acc / w + bl * (0.8 / 32.0), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
        const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.pScene.add(q); }
    }
    r.setRenderTarget(this.rt); r.render(this.scene, cam); r.setRenderTarget(null);
    const u = this.post!.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = this.focus;
    u.px.value.set(1 / sz.x, 1 / sz.y); u.maxR.value = 0.0028 * sz.y;
    r.render(this.pScene, this.pCam);
  }
}
