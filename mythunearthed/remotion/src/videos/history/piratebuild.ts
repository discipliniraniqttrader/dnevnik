// History Reloaded "Pirates land at dawn. You only have a beach" (20.12.2026): the hr_bear_honey / hr_lava_village new look
// (daylight, canvas textures + normal maps, instanced density, a burst on every action, long low shots with a slow push, DoF).
// A black-sailed ship at anchor -> sand wall, a wave washes it flat (fail) -> stakes, a longboat lands beside them (fail) ->
// a net under the water, the oars tangle, a pirate cuts it (fail) -> an old boat of palm leaves and tar pushed out at night ->
// dawn: boats row in, the net tangles, the stakes stop them, the fire ship hits the anchor line -> the pirates sail away.
import * as THREE from "three";
import words from "../../../data/hr_pirate_beach_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, causticTex, cloudTex, canvasTex } from "./toonkit";

export const PBW = words.words as Word[];
export const PB_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(PBW, PB_FRAMES);
export const T = {
  beach: s(1), wall: s(2), wash: s(3), stakes: s(4), beside: s(5), net: s(6), tangled: s(7), cut: s(8), fire: s(9), night: sw(9, "push"),
  dawn: s(10), rowin: s(11), tangle2: s(12), stop: s(13), hits: s(14), away: s(15), end: PB_FRAMES,
};
const FAIL1 = () => T.wash + 14, FAIL2 = () => T.beside + 26, FAIL3 = () => T.cut + 22;
export const PB_FAILS = () => [FAIL1(), FAIL2(), FAIL3()];
export const PB_KEYS = ["pirate", "ship", "anchored", "island", "dawn", "ashore", "beach", "sand", "wall", "waves", "flat", "sharp", "stakes", "boats", "land", "beside",
  "fishing", "net", "water", "oars", "tangled", "cut", "old", "boat", "palm", "tar", "night", "tide", "Dawn.", "longboats", "tangles", "stop", "fire", "anchor", "line", "sail", "away", "nothing"];
export const pbTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => []; const _oldTags = () => [
  { a: 0, b: T.beach, text: "PIRATES", col: "#ffd21e", size: 140, stamp: true },
  { a: T.night, b: T.night + 40, text: "NIGHT", col: "#ffd21e", size: 140, stamp: true },
  { a: T.dawn, b: T.dawn + 40, text: "DAWN", col: "#ffb060", size: 140, stamp: true },
];
const nightK = (f: number) => E(f, T.night - 10, T.night + 14) * (1 - E(f, T.dawn - 4, T.dawn + 20));
const dawnK = (f: number) => E(f, T.dawn - 4, T.dawn + 20) * (1 - E(f, T.hits, T.away + 30));

// ---------------- layout: the shore is z = 0, sea at -z, beach at +z ----------------
const WALL_Z = 0.7, STAKE_Z = -0.9, NET: V3 = [5.2, 0, -3.6], SHIP: V3 = [8, 0, -62], ANCHOR: V3 = [-1.0, 0, -58.5];
const sandY = (z: number) => (z > 0 ? Math.min(0.5, 0.05 + z * 0.035) : 0.05 + z * 0.11);
const WATER_Y = 0.0;

// ---------------- camera: long low shots, slow push only ----------------
type Shot = { t: number; a: O; b?: O };
// pulled-back framing (Petar 21.12: "further back, parts feel cut off"): every shot's camera sits PB x further from its look point, FOV +FW
const PB = 1.6, FW = 10;
const back = (pos: V3, look: V3, k = PB): V3 => [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k];
const PL = (pos0: V3, look: V3, fov0 = 44, k = PB): O => { const pos = back(pos0, look, k), fov = fov0 + FW; const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
const sh = (t: number, pos: V3, look: V3, k = 0.08, fov = 44, kb = PB): Shot => { const p2: V3 = [lerp(pos[0], look[0], k), lerp(pos[1], look[1], k), lerp(pos[2], look[2], k)]; return { t, a: PL(pos, look, fov, kb), b: PL(p2, look, fov, kb) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [3.2, 1.9, 3.4], [0.4, 0.9, -14], 0.08, 40, 1.2),              // 1. a longboat rowing at the lens, the ship behind, the villager at the edge
  sh(T.wall, [6.2, 1.0, 3.2], [-0.6, 0.3, -0.2], 0.07, 44),         // 3. a sand wall; a wave washes it flat
  sh(T.stakes, [-5.4, 1.3, 3.0], [1.6, 0.2, -1.2], 0.07, 46),        // 4. stakes; a longboat lands beside them
  sh(T.net, [11.4, 1.3, 0.4], [5.0, -0.1, -3.8], 0.07, 46),          // 5. the net under the water
  sh(T.tangled, [9.0, 1.3, -0.8], [5.0, 0.5, -4.4], 0.06, 46),       // 6. the oars tangle; a pirate cuts it
  sh(T.fire, [-3.4, 1.6, 3.6], [-7.0, 0.35, 0.3], 0.3, 42),          // 7. the old boat, palm leaves and tar; pushed out at night
  sh(T.night + 6, [-2.4, 1.3, 3.4], [-6.2, 0.6, -3.6], 0.08, 44),       // 7b. night: the fire boat glides out on the tide
  sh(T.dawn, [0.6, 2.4, 4.6], [1.6, 0.4, -12], 0.06, 50, 1.15),             // 8. dawn: the longboats row in
  sh(T.tangle2, [9.0, 1.1, -0.8], [5.0, 0.5, -4.6], 0.06, 46),       // 9. the net tangles them
  sh(T.stop, [-5.2, 0.9, 1.6], [-1.2, 0.4, -2.0], 0.06, 46),          // 10. the stakes stop them
  sh(T.hits, [-9.0, 1.4, -45], [1.5, 3.0, -58], 0.06, 48, 2.0),            // 11. the fire ship hits the anchor line
  sh(T.away, [1.2, 4.4, 10.5], [2.4, 0.0, -30], 0.06, 46, 1.05),             // 12. the pirates sail away
]);
export const PB_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : PB_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return q.b ? mixO(q.a, q.b, u) : q.a; };

// ---------------- textures ----------------
const n1 = vn(41), n2 = vn(42), n3 = vn(43);
const sandFn = (x: number, y: number): [number, number, number, number] => {
  const rip = 0.5 + 0.5 * Math.sin((y * 40 + 3 * n1(x * 6, y * 6)) * Math.PI), g = n2(x * 160, y * 160), d = n3(x * 12, y * 12), shell = n2(x * 70 + 3, y * 70) > 0.86 ? 1 : 0;
  const h = 0.4 * rip + 0.4 * g + 0.2 * d, k = 0.86 + 0.18 * h; return [shell ? 250 : 236 * k, shell ? 240 : 212 * k, shell ? 228 : 160 * k, h]; };
const waterFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 8, y * 8), b = n2(x * 24, y * 24), c = n3(x * 64, y * 64), h = 0.5 * a + 0.3 * b + 0.2 * c; return [255, 255, 255, h]; };
const woodFn = (x: number, y: number): [number, number, number, number] => { const g = 0.5 + 0.5 * Math.sin((y * 60 + 4 * n1(x * 4, y * 8)) * Math.PI), d = n2(x * 40, y * 4), plank = Math.abs(((y * 8) % 1) - 0.5) > 0.47 ? 0 : 1;
  const h = (0.6 * g + 0.4 * d) * plank, k = 0.6 + 0.4 * h; return [120 * k, 80 * k, 48 * k, h]; };
const foamTex = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 64; const g = c.getContext("2d")!; const im = g.createImageData(512, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 512; x++) { const u = x / 512, v = y / 64, band = Math.exp(-Math.pow((v - 0.5 - 0.12 * (n1(u * 12, 0) - 0.5)) / 0.16, 2)), lace = n2(u * 80, v * 12) > 0.45 ? 1 : 0.35, a = cl(band * lace * 1.4);
    const k = (y * 512 + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * a; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; };
const flagTex = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 160; const g = c.getContext("2d")!; g.fillStyle = "#111"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#f4f0e6"; g.beginPath(); g.arc(128, 66, 34, 0, Math.PI * 2); g.fill(); g.fillRect(104, 82, 48, 28); g.fillStyle = "#111"; g.beginPath(); g.arc(114, 64, 10, 0, 7); g.arc(142, 64, 10, 0, 7); g.fill();
  g.fillRect(110, 96, 6, 14); g.fillRect(125, 96, 6, 14); g.fillRect(140, 96, 6, 14); g.strokeStyle = "#f4f0e6"; g.lineWidth = 14; g.lineCap = "round";
  g.beginPath(); g.moveTo(70, 112); g.lineTo(186, 150); g.moveTo(186, 112); g.lineTo(70, 150); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------------- people ----------------
const VILL = MAN(3, { tunic: "#e8b048", legs: "#6a4a2a" });
const FOLK: PersonOpts[] = [MAN(0, { tunic: "#3a9ac8" }), MAN(1, { tunic: "#d8583a" }), MAN(2, { tunic: "#6ab04a" }), MAN(5, { tunic: "#c84a8a" })];
const PIR: PersonOpts[] = [
  MAN(1, { tunic: "#c81e2a", legs: "#1a1a24", hat: "tricorn", beard: "#1a1008" }),
  MAN(2, { tunic: "#8a1a1a", legs: "#2a2a34", hat: "headband", hatCol: "#1e1e1e", beard: "#1a1410" }),
  MAN(0, { tunic: "#1e2e5a", legs: "#4a3a2a", hat: "headband", hatCol: "#d01e1e" }),
  MAN(3, { tunic: "#d8c8a0", legs: "#2a2a34", hat: "headband", hatCol: "#2a6ad0", beard: "#3a2414" }),
];

type Boat = { g: THREE.Group; oars: THREE.Group[] };

export class PirateStage extends HRStage {
  P: Record<string, THREE.Object3D> = {}; focus = 6; camPos: V3 = [0, 1, 6]; frameF = 0;
  waterM!: THREE.MeshStandardMaterial; foam!: THREE.Mesh; foamM!: THREE.MeshBasicMaterial; wave!: THREE.Group; wall!: THREE.Mesh; stakes: THREE.Mesh[] = [];
  boats: Boat[] = []; fireBoat!: Boat; ship!: THREE.Group; sails: THREE.Mesh[] = []; anchorLine!: THREE.Mesh; anchorLine2!: THREE.Mesh;
  netWater!: THREE.Mesh; netDrape!: THREE.Group; netHalves: THREE.Mesh[] = []; floats!: THREE.Group;
  moon = new THREE.DirectionalLight("#a8bcff", 0); fireL = new THREE.PointLight("#ff7a2a", 0, 18, 1.2); torchL = new THREE.PointLight("#ffa040", 0, 8, 1.3); burstL = new THREE.PointLight("#ff8a30", 0, 60, 1.0);
  toon = new Toon(3.5); xcut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e6); bubbles!: THREE.InstancedMesh; cloudMs: THREE.MeshBasicMaterial[] = []; section!: THREE.Mesh; tarM!: THREE.MeshStandardMaterial;
  rt?: THREE.WebGLRenderTarget; post?: THREE.ShaderMaterial; pScene = new THREE.Scene(); pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    super({ skyTop: "#3a8ae0", skyHor: "#bfe6f4", sun: [14, 22, 10], shadow: 26, sunI: 2.8 });
    this.sun.color.set("#fff4dc"); this.hemi.color.set("#dff0ff"); this.hemi.groundColor.set("#c8b088"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    this.scene.add(this.moon, this.moon.target, this.fireL, this.torchL, this.burstL);
    const R = this.root;
    // ---- sand: one sloping sheet running from the palms down under the water ----
    const sd = texPair("sand", 512, sandFn, [14, 14], 3); { const c = sd.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 3, 1.6, "rgba(90,50,14,0.8)"); } sd.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(220, 120, 110, 120); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(44);
      for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i); p.setY(i, Math.max(-6, sandY(z)) + 0.06 * (b(x * 0.4, z * 0.4) - 0.5) * (z > 0 ? 1 : 0.3)); }
      g.translate(0, 0, 30); g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: sd.map, normalMap: sd.normal, roughness: 0.95 }), [0, 0, 0], false); m.receiveShadow = true; R.add(m); }
    // ---- water: turquoise in the shallows, deep blue out, transparent so the sand and the net show through ----
    const wt = texPair("water", 512, waterFn, [30, 30], 2.5);
    { const g = new THREE.PlaneGeometry(400, 260, 80, 80); g.rotateX(-Math.PI / 2); g.translate(0, 0, -130 + 0.2); const p = g.getAttribute("position") as THREE.BufferAttribute; const cols: number[] = [];
      const sh = new THREE.Color("#7af8ff"), mid = new THREE.Color("#18d0f0"), deep = new THREE.Color("#0a78e0");
      for (let i = 0; i < p.count; i++) { const z = p.getZ(i), u = cl(-z / 8), v = cl((-z - 8) / 40), c = sh.clone().lerp(mid, u).lerp(deep, v); cols.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      const ca = causticTex("#8acfe0", "#ffffff", 2); ca.repeat.set(60, 40);
      this.waterM = new THREE.MeshStandardMaterial({ vertexColors: true, map: ca, emissive: "#0a3a40", emissiveIntensity: 0.5, normalMap: wt.normal, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.78, depthWrite: false });
      const w = mesh(g, this.waterM, [0, WATER_Y, 0], false); w.receiveShadow = true; w.renderOrder = 1; R.add(w); }
    // shore foam: a lacy band that runs up and back
    this.foamM = new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, depthWrite: false, opacity: 0.95 }); (this.foamM.map as THREE.Texture).repeat.set(10, 1);
    { const g = new THREE.PlaneGeometry(120, 1.6); g.rotateX(-Math.PI / 2); this.foam = mesh(g, this.foamM, [0, 0.03, 0], false); this.foam.renderOrder = 2; R.add(this.foam); }
    for (let j = 0; j < 4; j++) { const g = new THREE.PlaneGeometry(160, 1.2); g.rotateX(-Math.PI / 2); const m = this.foamM.clone(); m.opacity = 0.45; const f = mesh(g, m, [0, 0.02, -6 - 7 * j], false); f.renderOrder = 2; R.add(f); this.P["swell" + j] = f; }
    // the big wave that washes the wall flat: a curling roll of water topped with foam
    { this.wave = new THREE.Group(); R.add(this.wave);
      const rg = new THREE.CylinderGeometry(0.5, 0.5, 16, 24, 1, false, 0, Math.PI); rg.rotateZ(Math.PI / 2); const roll = mesh(rg, new THREE.MeshStandardMaterial({ color: "#5ad8e0", emissive: "#2a8a90", emissiveIntensity: 0.3, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.92 }), [0, 0, 0], false); roll.scale.set(1, 1.0, 1.5); this.wave.add(roll);
      const top = mesh(new THREE.PlaneGeometry(16, 1.4).rotateX(-Math.PI / 2), this.foamM.clone(), [0, 0.52, 0.2], false); this.wave.add(top); }
    // ---- palms, bushes, rocks, shells ----
    const bark = texPair("palmbark2", 256, (x, y) => { const r = Math.abs(Math.sin(y * 18 * Math.PI)), d = n1(x * 20, y * 20), h = 0.7 * Math.pow(r, 0.5) + 0.3 * d, k = 0.55 + 0.45 * h; return [140 * k, 110 * k, 78 * k, h]; }, [1, 6], 5);
    { const c = bark.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 256, 256, 7, 0.8); } bark.map.needsUpdate = true; }
    const barkM = new THREE.MeshStandardMaterial({ map: bark.map, normalMap: bark.normal, roughness: 1 });
    const frondMs = ["#3a8a2a", "#4aa032", "#2e7a2a"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide, flatShading: true }));
    const frondG = (() => { const g = new THREE.PlaneGeometry(0.7, 3.2, 6, 10); const p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 1.6, u = y / 3.2, w = Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - 0.4 * u); p.setXYZ(i, x * w * (1 + 0.6 * Math.abs(Math.sin(x * 30 + y * 8))), y, -1.2 * u * u + 0.25 * Math.abs(x) * 2); }
      g.computeVertexNormals(); return g; })();
    const palm = (x: number, z: number, h: number, lean: number, seed: number) => { const pts: THREE.Vector3[] = []; for (let q = 0; q <= 8; q++) { const u = q / 8; pts.push(new THREE.Vector3(lean * u * u * Math.cos(seed), h * u, lean * u * u * Math.sin(seed))); }
      const t = new THREE.Group(); t.position.set(x, sandY(z) - 0.05, z); R.add(t); t.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.17, 8), barkM));
      const top = pts[8]; for (let j = 0; j < 9; j++) { const fr = mesh(frondG, frondMs[(j + Math.floor(seed * 3)) % 3], [top.x, top.y - 0.1, top.z]); fr.rotation.order = "YXZ"; fr.rotation.y = j / 9 * Math.PI * 2 + seed; fr.rotation.x = 0.9 + 0.35 * hash(seed + j); t.add(fr); }
      for (let j = 0; j < 4; j++) t.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), M("#5a3a1a", 0.7), [top.x + 0.15 * Math.cos(j * 1.6), top.y - 0.25, top.z + 0.15 * Math.sin(j * 1.6)])); };
    for (let i = 0; i < 34; i++) { const x = -26 + 52 * hash(i * 3.3), z = 6.5 + 14 * hash(i * 5.7); if (Math.abs(x) < 1.6 && z < 9) continue; palm(x, z, 5 + 3.5 * hash(i * 7.1), 0.8 + 2.2 * hash(i * 2.1), hash(i * 9.9) * 6.28); }
    palm(-4.6, 4.6, 6.2, 2.4, 2.5); palm(7.6, 5.6, 7.0, 2.8, 0.6);
    { const N = 900, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.85, flatShading: true }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
      for (let i = 0; i < N * 2 && n < N; i++) { const x = -40 + 80 * hash(i * 1.7), z = 7 + 30 * hash(i * 2.9); if (z < 9 && Math.abs(x) < 3) continue; const sc = 0.5 + 1.1 * hash(i * 4.3);
        m4.compose(new THREE.Vector3(x, sandY(z) + 0.1, z), q.setFromEuler(new THREE.Euler(0, hash(i) * 6, 0)), new THREE.Vector3(sc * 1.3, sc * 0.8, sc)); im.setMatrixAt(n, m4); col.setHSL(0.27 + 0.06 * hash(i * 5.1), 0.55, 0.24 + 0.14 * hash(i * 6.3)); im.setColorAt(n, col); n++; }
      im.count = n; im.castShadow = true; R.add(im); }
    { const N = 700, im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
      for (let i = 0; i < N; i++) { const x = -20 + 40 * hash(i * 6.1), z = 0.3 + 6 * hash(i * 2.3), sc = 0.3 + 0.7 * hash(i * 4.4); m4.compose(new THREE.Vector3(x, sandY(z) + 0.01, z), q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i * 2) * 3, 0)), new THREE.Vector3(sc * 1.4, sc * 0.5, sc)); im.setMatrixAt(i, m4);
        col.setHSL(0.08, hash(i * 3) > 0.7 ? 0.4 : 0.15, 0.5 + 0.2 * hash(i * 8)); im.setColorAt(i, col); }
      R.add(im); }
    for (let i = 0; i < 9; i++) { const x = (hash(i * 7.7) > 0.5 ? 1 : -1) * (9 + 10 * hash(i * 3.1)), z = -1.5 + 3 * hash(i * 5.5); const r = mesh(new THREE.DodecahedronGeometry(0.5 + 0.8 * hash(i), 0), M("#6a6460", 0.9), [x, sandY(z), z]); r.scale.y = 0.6; R.add(r); }
    // a hilly green island behind
    for (let i = 0; i < 5; i++) { const h = mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2e6a2a", roughness: 1, flatShading: true }), [-60 + 30 * i, 0, 70 + 10 * hash(i)], false); h.scale.set(26, 14 + 10 * hash(i * 3), 18); R.add(h); }
    // ---- the sand wall ----
    { const g = new THREE.SphereGeometry(1, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(45);
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.15 * (b(p.getX(i) * 4 + 3, p.getZ(i) * 4) - 0.5); p.setXYZ(i, p.getX(i) * 4.2, p.getY(i) * 0.6 * k, p.getZ(i) * 0.55); } g.computeVertexNormals();
      this.wall = mesh(g, new THREE.MeshStandardMaterial({ map: sd.map, normalMap: sd.normal, color: "#d8c08a", roughness: 1 }), [-0.6, sandY(WALL_Z) - 0.02, WALL_Z]); R.add(this.wall); }
    // ---- stakes: sharpened poles leaning out to sea ----
    const woodT = texPair("pwood", 256, woodFn, [1, 1], 3); { const c = woodT.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; const g = c.getContext("2d")!; hatch(g, 256, 256, 5, 0.9); g.fillStyle = "#1a0e06"; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(8 + (i % 8) * 32, (Math.floor(i / 8) * 128 + 6), 2.5, 0, 7); g.fill(); } } woodT.map.needsUpdate = true; } const _w = 0, woodM = new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normal, roughness: 0.9 });
    for (let i = 0; i < 12; i++) { const x = -4.2 + 0.52 * i + 0.1 * (hash(i) - 0.5), g = new THREE.CylinderGeometry(0.0, 0.08, 1.5, 7, 3); g.translate(0, 0.75, 0); const p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < 1.2) { const r = Math.hypot(p.getX(k), p.getZ(k)); if (r > 0.01) { p.setX(k, p.getX(k) / r * 0.08); p.setZ(k, p.getZ(k) / r * 0.08); } } g.computeVertexNormals();
      const st = mesh(g, woodM, [x, sandY(STAKE_Z) - 0.35, STAKE_Z + 0.2 * (i % 2)]); st.rotation.x = -0.55 - 0.1 * hash(i * 3); st.rotation.z = 0.08 * (hash(i * 5) - 0.5); st.userData.i = i; R.add(st); this.stakes.push(st); }
    // ---- longboats (3) and the fire boat ----
    const hullM = new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normal, color: "#c89a6a", roughness: 0.85, side: THREE.DoubleSide });
    const mkBoat = (m: THREE.Material, oars: boolean): Boat => { const g = new THREE.Group(); R.add(g);
      const hg = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const p = hg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), bow = x > 0 ? 1 - 0.55 * x * x : 1; p.setXYZ(i, x * 2.4, y * 0.5 + 0.08 * x * x, z * 0.75 * bow); } hg.computeVertexNormals();
      const hull = mesh(hg, m, [0, 0.42, 0]); g.add(hull);
      const rim = mesh(new THREE.TorusGeometry(1, 0.045, 6, 40), M("#5a3a1e", 0.8), [0, 0.47, 0]); rim.rotation.x = Math.PI / 2; rim.scale.set(2.4, 0.74, 1); g.add(rim);
      for (let j = -1; j <= 1; j++) g.add(mesh(box(0.22, 0.05, 1.3), M("#7a5430", 0.9), [j * 0.85, 0.36, 0]));
      const os: THREE.Group[] = []; if (oars) for (let j = 0; j < 6; j++) { const og = new THREE.Group(); const side = j % 2 ? 1 : -1; og.position.set(-0.9 + 0.9 * Math.floor(j / 2), 0.5, side * 0.68); g.add(og); og.userData.side = side;
        const sh2 = mesh(cyl(0.025, 0.025, 2.2, 6), M("#a87a48", 0.8), [0, 0, side * 0.9]); sh2.rotation.x = Math.PI / 2; og.add(sh2); og.add(mesh(box(0.06, 0.02, 0.5), M("#a87a48", 0.8), [0, 0, side * 1.85])); os.push(og); }
      return { g, oars: os }; };
    for (let i = 0; i < 3; i++) this.boats.push(mkBoat(hullM, true));
    this.fireBoat = mkBoat(new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normal, color: "#6a5040", roughness: 1, side: THREE.DoubleSide }), false);
    { const fb = this.fireBoat.g; for (let j = 0; j < 22; j++) { const fr = mesh(frondG, frondMs[j % 3], [-1.6 + 3.2 * hash(j * 2.1), 0.3, -0.3 + 0.6 * hash(j * 3.7)]); fr.scale.setScalar(0.3); fr.userData.noInk = true; fr.rotation.set(1.5, hash(j * 5) * 6.28, 0); fb.add(fr); }
      fb.add(mesh(cyl(0.22, 0.22, 0.5, 12), M("#3a2414", 0.6), [0.6, 0.6, 0])); fb.add(mesh(cyl(0.21, 0.21, 0.02, 12), M("#0a0806", 0.2), [0.6, 0.86, 0])); }
    // ---- the pirate ship: tapered hull, three masts, black sails, a skull flag, an anchor line from the bow ----
    { const s2 = new THREE.Group(); s2.position.set(...SHIP); R.add(s2); this.ship = s2;
      const hg = new THREE.BoxGeometry(16, 3.4, 4.6, 24, 6, 6), p = hg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = x / 8, bow = u < 0 ? 1 - 0.85 * u * u : 1 - 0.25 * u * u, keel = 1 - 0.5 * cl(-y / 1.7); p.setXYZ(i, x, y + 0.6 * u * u, z * bow * keel); }
      hg.computeVertexNormals(); s2.add(mesh(hg, new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normal, color: "#4a3022", roughness: 0.8 }), [0, 1.2, 0]));
      s2.add(mesh(box(15, 0.25, 4.7), M("#c8a040", 0.6), [0.2, 2.2, 0])); s2.add(mesh(box(3.2, 1.6, 4.2), M("#3a2418", 0.8), [6.2, 3.4, 0]));
      const sailM = new THREE.MeshStandardMaterial({ color: "#1c1a1a", roughness: 0.9, side: THREE.DoubleSide });
      [[-4.2, 11], [0.6, 13], [5.0, 10]].forEach(([x, h], j) => { s2.add(mesh(cyl(0.18, 0.24, h, 10), M("#5a3a20", 0.8), [x, 2.8 + h / 2, 0]));
        for (let k = 0; k < 2; k++) { const w = (j === 1 ? 6.4 : 5.4) * (1 - 0.18 * k), hh = 3.2 - 0.3 * k, sg = new THREE.PlaneGeometry(w, hh, 8, 6), sp = sg.getAttribute("position") as THREE.BufferAttribute;
          for (let q = 0; q < sp.count; q++) { const a = sp.getX(q) / w * 2, b = sp.getY(q) / hh * 2; sp.setZ(q, 0.9 * (1 - a * a) * (1 - 0.6 * b * b)); } sg.computeVertexNormals();
          const sl = mesh(sg, sailM, [x, 4.6 + k * 3.6 + (h - 10) * 0.4, 0.3]); sl.rotation.y = Math.PI / 2; s2.add(sl); this.sails.push(sl); s2.add(mesh(cyl(0.08, 0.08, w + 0.6, 6), M("#5a3a20", 0.8), [x, 4.6 + k * 3.6 + (h - 10) * 0.4 + hh / 2, 0.3]).rotateX(Math.PI / 2)); } });
      const fl = mesh(new THREE.PlaneGeometry(2.4, 1.5, 8, 2), new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.9 }), [1.8, 16.0, 0]); fl.rotation.y = Math.PI / 2; s2.add(fl); this.P.flag = fl;
      for (let k = 0; k < 6; k++) s2.add(mesh(cyl(0.18, 0.18, 0.3, 10).rotateX(Math.PI / 2), M("#141414", 0.4), [-4 + 2 * k, 1.6, 2.35])); }
    const lm = new THREE.MeshStandardMaterial({ color: "#c8a870", roughness: 0.9, emissive: "#ff5010", emissiveIntensity: 0 });
    { const a = new THREE.Vector3(SHIP[0] - 7.6, 2.6, SHIP[2]), b = new THREE.Vector3(ANCHOR[0], -0.5, ANCHOR[2]), mid = a.clone().lerp(b, 0.5);
      const mk = (p0: THREE.Vector3, p1: THREE.Vector3) => { const len = p0.distanceTo(p1), m = mesh(cyl(0.07, 0.07, len, 6), lm, [0, 0, 0], false); m.position.copy(p0.clone().lerp(p1, 0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); R.add(m); return m; };
      this.anchorLine = mk(a, mid); this.anchorLine2 = mk(mid, b); }
    // ---- the fishing net: under the water at the landing spot, then draped over the oars, then cut in two ----
    const netM = new THREE.MeshBasicMaterial({ color: "#fff4d0", wireframe: true, transparent: true, opacity: 1 });
    { const g = new THREE.PlaneGeometry(4.4, 3.2, 22, 16); g.rotateX(-Math.PI / 2); this.netWater = mesh(g, netM, [NET[0], -0.28, NET[2]], false); R.add(this.netWater);
      this.floats = new THREE.Group(); R.add(this.floats); for (let i = 0; i < 10; i++) { const u = i / 9; this.floats.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), M("#d8a040", 0.6), [NET[0] - 2.2 + 4.4 * u, 0.02, NET[2] + (i % 2 ? 1.6 : -1.6)], false)); }
      this.netDrape = new THREE.Group(); R.add(this.netDrape);
      for (const s3 of [-1, 1]) { const dg = new THREE.PlaneGeometry(2.2, 1.6, 12, 8), dp = dg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < dp.count; i++) dp.setZ(i, -0.35 * Math.pow(dp.getY(i) / 0.8, 2) + 0.1 * Math.sin(dp.getX(i) * 5));
        const h = mesh(dg, netM, [s3 * 1.1, 0, 0], false); h.rotation.x = -Math.PI / 2 + 0.3; this.netDrape.add(h); this.netHalves.push(h); } }
    this.extras();
  }

  extras() {
    const R = this.root;
    for (let i = 0; i < 9; i++) { const m = new THREE.MeshBasicMaterial({ map: cloudTex(i + 1), transparent: true, depthWrite: false, fog: false }); this.cloudMs.push(m); const c = mesh(new THREE.PlaneGeometry(90, 45), m, [-180 + 45 * i + 20 * hash(i), 40 + 30 * hash(i * 3), -260 - 40 * hash(i * 5)], false); c.renderOrder = -1; c.userData.toon = true; R.add(c); }
    // clean stylized bubbles rising through the shallows
    { const N = 160, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshToonMaterial({ color: "#e8fcff", transparent: true, opacity: 0.55, emissive: "#a0f0ff", emissiveIntensity: 0.3 }), N); im.userData.toon = true; im.renderOrder = 3; this.bubbles = im; R.add(im); }
    // x-ray: the fire boat's layers (dry wood, tar, palm leaves), seen in the cut
    const fb = this.fireBoat.g; this.tarM = new THREE.MeshStandardMaterial({ color: "#141010", roughness: 0.2, emissive: "#ff5a10", emissiveIntensity: 0.0 });
    const lay = (y: number, h: number, w: number, c: THREE.Material) => { const g = new THREE.CylinderGeometry(1, 1, h, 28, 1); const m = mesh(g, c, [0, y, 0]); m.scale.set(w * 2.2, 1, w * 0.68); fb.add(m); return m; };
    lay(0.06, 0.12, 0.62, new THREE.MeshStandardMaterial({ color: "#c89050", roughness: 1 })); lay(0.19, 0.14, 0.8, this.tarM); lay(0.34, 0.16, 0.92, new THREE.MeshStandardMaterial({ color: "#6ab030", roughness: 1 }));
    { const W = 1024, H = 200, X = (x: number) => (x + 2.5) / 5 * W, Y = (y: number) => H - (y + 0.1) / 0.8 * H, yb = (x: number) => { const u = Math.min(1, Math.abs(x) / 2.4); return 0.42 - 0.5 * Math.sqrt(1 - u * u) + 0.08 * u * u; };
      const tex = canvasTex(W, H, (g) => { const hull = () => { g.beginPath(); g.moveTo(X(-2.4), Y(0.5)); for (let x = -2.4; x <= 2.4; x += 0.05) g.lineTo(X(x), Y(yb(x))); g.lineTo(X(2.4), Y(0.5)); g.closePath(); };
        const band = (y0: number, y1: number, c: string) => { g.save(); hull(); g.clip(); g.fillStyle = c; g.fillRect(0, Y(y1), W, Y(y0) - Y(y1)); g.restore(); };
        g.save(); hull(); g.fillStyle = "#6a3a1a"; g.fill(); g.restore();
        g.save(); g.beginPath(); g.moveTo(X(-2.3), Y(0.5)); for (let x = -2.3; x <= 2.3; x += 0.05) g.lineTo(X(x), Y(yb(x) + 0.05)); g.lineTo(X(2.3), Y(0.5)); g.closePath(); g.clip();
        g.fillStyle = "#d8a060"; g.fillRect(0, Y(0.11), W, H); hatch(g, W, H, 11, 1.2, "rgba(90,50,20,0.7)");
        g.fillStyle = "#151010"; g.fillRect(0, Y(0.30), W, Y(0.11) - Y(0.30)); g.strokeStyle = "#ff6a1a"; g.lineWidth = 5; g.shadowColor = "#ff8a30"; g.shadowBlur = 18; for (const yy of [0.30, 0.11]) { g.beginPath(); g.moveTo(0, Y(yy)); g.lineTo(W, Y(yy)); g.stroke(); } g.shadowBlur = 0;
        g.fillStyle = "#5ab028"; g.fillRect(0, Y(0.6), W, Y(0.30) - Y(0.6)); g.strokeStyle = "#2a6a10"; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 97) % W, y = Y(0.3 + 0.17 * ((i * 37) % 10) / 10); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 14, x + 46, y - 4); g.stroke(); }
        g.restore(); g.save(); hull(); g.strokeStyle = "#0a0606"; g.lineWidth = 6; g.stroke(); g.restore(); void band;
        g.font = "bold 26px Arial Black, sans-serif"; g.textAlign = "center"; g.lineWidth = 6; g.strokeStyle = "#0a0606"; g.fillStyle = "#ffffff";
        for (const [t, x, y] of [["PALM LEAVES", 0, 0.40], ["TAR", -0.9, 0.205], ["DRY WOOD", 0.9, 0.055]] as [string, number, number][]) { g.strokeText(t, X(x), Y(y) + 9); g.fillText(t, X(x), Y(y) + 9); } });
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1, 1);
      const sec = mesh(new THREE.PlaneGeometry(5, 0.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }), [0, 0.3, 0.0], false); sec.userData.toon = true; sec.userData.section = true; fb.add(sec); this.section = sec; }
    fb.traverse((o) => { const me = o as THREE.Mesh; if (me.userData.section) return; if (!me.isMesh) return; me.userData.noInk = true; const m = (me.material as THREE.Material).clone(); m.clippingPlanes = [this.xcut]; m.side = THREE.DoubleSide; me.material = m; });
    this.toon.apply(this.scene);
  }

  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string } = {}) {
    const fig = this.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0; { const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] }; P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); } fig.updateMatrixWorld(true); return fig; }

  /** place a longboat at (x, z) heading ry, rowing with phase ph (stroke) at strength k; 4 pirates aboard */
  boat(i: number, f: number, x: number, z: number, ry: number, row: number, crew = 4, cheer = false, tangled = 0) {
    const b = this.boats[i]; b.g.visible = true; const bob = 0.05 * Math.sin(f * 0.12 + i * 2); b.g.position.set(x, -0.18 + bob, z); b.g.rotation.set(0.02 * Math.sin(f * 0.1 + i), ry, 0.03 * Math.sin(f * 0.09 + i));
    const ph = f * 0.22 + i; b.oars.forEach((og, j) => { const side = og.userData.side as number, sw = Math.sin(ph) * row, lift = Math.cos(ph) * row;
      og.rotation.set(0, side * (0.5 * sw), side * (0.12 + 0.12 * lift) * (1 - tangled) + side * 0.35 * tangled * Math.sin(f * 0.6 + j)); });
    b.g.updateMatrixWorld(true);
    for (let k = 0; k < crew; k++) { const lx = 0.85 - 0.85 * k + (k > 2 ? 0.3 : 0), wp = b.g.localToWorld(new THREE.Vector3(lx, 0.16, 0));
      const stand = cheer && k === 0; this.person(`b${i}p${k}`, PIR[(k + i) % 4], [wp.x, wp.y, wp.z], ry - Math.PI / 2, stand ? "stand" : "sit", ph + k, { held: k === 0 ? "sabre" : undefined, face: tangled > 0.5 ? "o" : "frown", armR: stand ? -2.4 : row ? -1.2 + 0.5 * Math.sin(ph) : undefined, armL: row ? -1.2 + 0.5 * Math.sin(ph) : undefined }); }
    return b;
  }
  splash(f: number, t: number, at: V3, big = 1) { if (f < t || f > t + 18) return; this.puffs.column(f, { at, t0: t, t1: t + 3, k: Math.round(22 * big), life: 16, rise: 0.9 * big, spread: 0.9 * big, size: [0.08 * big, 0.05 * big], col: "#f4ffff", op: 0.95, seed: t + at[0] * 7 }); }
  sandPuff(f: number, t: number, at: V3, big = 1) { if (f < t || f > t + 20) return; this.puffs.column(f, { at, t0: t, t1: t + 4, k: Math.round(16 * big), life: 18, rise: 0.5 * big, spread: 0.9 * big, size: [0.12 * big, 0.4 * big], col: "#e8d4a0", op: 0.8, seed: t + 3 }); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    const nk = nightK(f), dk = dawnK(f);
    const col = (a: string, b: string, c: string) => new THREE.Color(a).lerp(new THREE.Color(b), nk).lerp(new THREE.Color(c), dk);
    this.skyMat.uniforms.top.value.copy(col("#1a78e8", "#040820", "#5a6ab0")); this.skyMat.uniforms.hor.value.copy(col("#7ad0ff", "#0e1a52", "#ffb07a"));
    this.sun.intensity = lerp(lerp(2.8, 0.0, nk), 2.0, dk); this.sun.color.set(dk > 0.3 ? "#ffc890" : "#fff4dc"); this.hemi.intensity = lerp(lerp(1.25, 0.35, nk), 1.1, dk); this.hemi.color.set(nk > 0.5 ? "#7a8ac8" : dk > 0.3 ? "#ffd8c0" : "#dff0ff");
    this.moon.intensity = 0.9 * nk; this.cloudMs.forEach((m) => m.color.copy(new THREE.Color("#ffffff").lerp(new THREE.Color("#2a3670"), nk).lerp(new THREE.Color("#ffd0c0"), dk * 0.5)));
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(col("#8ad4f4", "#0a1236", "#f0c0a0"));
    // ---- water ----
    this.waterM.normalMap!.offset.set(f * 0.0007, f * 0.0011); this.waterM.map!.offset.set(f * 0.0004 + 0.02 * Math.sin(f * 0.03), f * 0.0006); this.waterM.color.setScalar(lerp(1, 0.3, nk));
    const wash = Math.sin(f * 0.045); this.foam.position.z = -0.2 + 0.55 * wash; this.foam.position.y = 0.03 + 0.03 * wash; this.foamM.opacity = 0.75 + 0.2 * Math.cos(f * 0.045); (this.foamM.map as THREE.Texture).offset.x = f * 0.0005;
    for (let j = 0; j < 4; j++) { const sw2 = this.P["swell" + j]; sw2.position.z = -6 - 7 * j + ((f * 0.03 + j * 1.7) % 7); }
    // the big wave: rolls in from the sea over the wall
    const wv = E(f, FAIL1() - 26, FAIL1() + 6); this.wave.visible = wv > 0 && wv < 1 && f < T.stakes; this.wave.position.set(-0.6, lerp(0.35, 0.2, wv * wv), lerp(-7, WALL_Z + 1.4, wv)); this.wave.scale.set(1, lerp(1.4, 0.4, wv * wv), 1.2);
    // ---- the sand wall: piled up, then washed flat ----
    const built = E(f, T.wall + 6, T.wash - 6), flat = E(f, FAIL1() - 4, FAIL1() + 16);
    this.wall.visible = f >= T.wall && f < T.stakes; this.wall.scale.set(lerp(0.3, 1, built) * (1 + 0.15 * flat), Math.max(0.02, built * (1 - 0.92 * flat)), 1 + 0.6 * flat);
    if (f >= T.wall && f < T.wash) for (let t = T.wall + 8; t <= f; t += 16) this.sandPuff(f, t, [-1.6 + ((t / 16) % 4) * 0.7, sandY(WALL_Z) + 0.2, WALL_Z + 0.2], 0.7);
    if (f >= FAIL1() - 6 && f < FAIL1() + 30) { this.splash(f, FAIL1() - 4, [-2.4, 0.4, WALL_Z], 2.4); this.splash(f, FAIL1() - 2, [0.4, 0.4, WALL_Z], 2.4); this.splash(f, FAIL1(), [2.4, 0.4, WALL_Z], 2.0); }
    // ---- stakes: driven one by one from the stakes line, stay after ----
    this.stakes.forEach((st, i) => { const t = T.stakes + 8 + i * 6, k = E(f, t, t + 5); st.visible = f >= t; st.scale.setScalar(Math.max(0.01, 0.6 + 0.4 * k)); st.position.y = sandY(STAKE_Z) - 0.35 - 0.25 * (1 - k); if (f < T.beside) this.sandPuff(f, t + 4, [st.position.x, 0.2, st.position.z], 0.5); });
    // ---- the net: sunk under the water from the net line; draped over the oars when it tangles; cut in two ----
    const netOn = f >= T.net + 10, netK = E(f, T.net + 10, T.net + 50);
    this.netWater.visible = netOn && !(f >= T.tangled + 14 && f < T.fire) && !(f >= T.tangle2 + 10); this.netWater.position.y = lerp(0.04, -0.12, netK); this.floats.visible = netOn && this.netWater.visible;
    // ---- boats ----
    this.boats.forEach((b) => (b.g.visible = false)); this.fireBoat.g.visible = false; this.netDrape.visible = false; if (this.lw) [this.lw.bundle, this.lw.bucket, this.lw.stream, this.lw.pool, this.lw.pile].forEach((m) => (m.visible = false));
    if (f < T.wall) { const u = f / T.wall, z = lerp(-15, -4.5, u); this.boat(0, f, 0.4, z, PI / 2, 1); if (Math.floor(f / 28) !== Math.floor((f - 1) / 28)) void 0; for (let t = 4; t <= f; t += 28) this.splash(f, t, [0.4 + (t % 56 ? 0.9 : -0.9), 0.1, z + 0.6], 0.8); }
    if (f >= T.beside - 40 && f < T.net) { // a longboat lands right beside the stakes
      const u = E(f, T.beside - 40, FAIL2()), z = lerp(-14, 0.2, u), x = lerp(5.2, 3.6, u); this.boat(0, f, x, z, PI / 2 - 0.08, 1 - u, 4, u >= 1);
      if (f >= FAIL2() - 2) { this.sandPuff(f, FAIL2() - 2, [x, 0.3, 0.6], 1.4); this.splash(f, FAIL2() - 4, [x, 0.1, -0.2], 1.6); } }
    const NB: V3 = [NET[0], 0, NET[2] - 0.3];
    if (f >= T.tangled - 50 && f < T.fire) { // rows into the net, oars tangle, a pirate stands and cuts it, rows on
      const u = E(f, T.tangled - 50, T.tangled + 6), on = E(f, FAIL3() + 6, FAIL3() + 40), z = lerp(-16, NB[2], u) + lerp(0, 3.2, on), tg = E(f, T.tangled + 4, T.tangled + 14) * (1 - E(f, FAIL3(), FAIL3() + 6));
      const cutting = f >= T.cut && f < FAIL3() + 10; const b = this.boat(1, f, NB[0], z, PI / 2, (1 - tg) * (u < 1 || on > 0 ? 1 : 0.2), cutting ? 3 : 4, false, tg);
      if (tg > 0.01 || (f >= FAIL3() && f < FAIL3() + 30)) { this.netDrape.visible = true; this.netDrape.position.set(NB[0], 0.35 + 0.1 * Math.sin(f * 0.3), z - 0.1); this.netDrape.rotation.y = 0;
        const sp = E(f, FAIL3(), FAIL3() + 20); this.netHalves.forEach((h, j) => { const s3 = j ? 1 : -1; h.position.set(s3 * (1.1 + 1.2 * sp), -0.4 * sp, 0); h.rotation.z = s3 * 0.6 * sp; }); }
      if (cutting) { const sl = Math.sin((f - T.cut) * 0.5), wp = b.g.localToWorld(new THREE.Vector3(1.0, 0.16, 0)); this.person("cutter", PIR[1], [wp.x, wp.y, wp.z], 0, "stand", f * 0.3, { held: "sabre", armR: -2.6 + 1.6 * Math.max(0, sl), face: "frown" });
        for (let t = T.cut + 3; t <= f && t < FAIL3() + 4; t += 12) this.splash(f, t, [NB[0], 0.3, z + 1.2], 0.9); }
      if (f >= T.tangled && f < T.tangled + 30) for (let t = T.tangled; t <= f; t += 8) this.splash(f, t, [NB[0] + (t % 16 ? 1.6 : -1.6), 0.15, z], 1.2);
      if (f < T.tangled + 4 || on > 0) for (let t = Math.max(0, f - 40); t <= f; t++) if (t % 28 === 0) this.splash(f, t, [NB[0] + 1.6, 0.1, z], 0.8); }
    // the fire boat: loaded on the sand, pushed out at night, drifts on the tide to the anchor line
    const FB0: V3 = [-6.2, 0, 0.2];
    if (f >= T.fire && f < T.hits + 120) {
      const push = E(f, T.night + 6, T.dawn - 20), drift = E(f, T.dawn, T.hits);
      let x = FB0[0], z = lerp(FB0[2], -5, push), y = lerp(sandY(FB0[2]) + 0.06, -0.2, cl(push * 3));
      if (f >= T.dawn) { x = lerp(-6.2, ANCHOR[0] - 1.2, drift); z = lerp(-5, ANCHOR[2] + 1.0, drift); y = -0.2; }
      const fb = this.fireBoat.g; fb.visible = true; fb.position.set(x, y + 0.04 * Math.sin(f * 0.1), z); fb.rotation.set(0, PI / 2 + 0.2 * drift, 0.03 * Math.sin(f * 0.08));
      const lit = f >= T.night + 14; if (lit) { const k = f >= T.hits ? 2.2 : f >= T.dawn ? 1.2 : 0.7; this.glowP.column(f, { at: [x, y + 1.0, z], t0: T.night + 30, k: Math.round(18 * k), life: 18, rise: 1.6 * k, spread: 1.6, size: [0.9 * k, 0.25], col: "#ffa030", op: 1, seed: 61 }); this.glowP.put([x, y + 0.9, z], 2.2 * k, "#ff5a10", 0.55);
        this.puffs.column(f, { at: [x, y + 1.8 * k, z], t0: T.night + 30, k: 10, life: 50, rise: 4 * k, spread: 1.4 * k, size: [0.4 * k, 1.6 * k], col: "#3a3230", op: 0.7, seed: 62 });
        this.fireL.position.set(x, y + 1.6, z); this.fireL.intensity = (14 + 4 * Math.sin(f * 0.7)) * k; } }
    // dawn: three longboats row in; boat 1 tangles in the net, boat 2 runs onto the stakes, boat 0 behind; then all row back out
    if (f >= T.dawn && f < T.hits) {
      const u = E(f, T.dawn, T.tangle2 + 10), back = 0;
      const tg = E(f, T.tangle2 + 2, T.tangle2 + 14); this.boat(1, f, NB[0], lerp(-18, NB[2], u), PI / 2, 1 - tg, 4, false, tg);
      if (tg > 0.01) { this.netDrape.visible = true; this.netDrape.position.set(NB[0], 0.35 + 0.1 * Math.sin(f * 0.3), NB[2] - 0.1); this.netHalves.forEach((h, j) => { h.position.set((j ? 1 : -1) * 1.1, 0, 0); h.rotation.z = 0; }); }
      if (f >= T.tangle2 && f < T.tangle2 + 40) for (let t = T.tangle2; t <= f; t += 8) this.splash(f, t, [NB[0] + (t % 16 ? 1.6 : -1.6), 0.15, NB[2]], 1.2);
      const u2 = E(f, T.dawn + 10, T.stop + 6), hit = f >= T.stop + 6, z2 = lerp(-20, STAKE_Z - 2.3, u2) + (hit ? -0.4 * E(f, T.stop + 6, T.stop + 14) : 0);
      this.boat(2, f, -1.4, z2, PI / 2 + (hit ? 0.12 * E(f, T.stop + 6, T.stop + 14) : 0), hit ? 0 : 1, 4, false, hit ? 0.3 : 0);
      if (hit) { this.splash(f, T.stop + 6, [-1.4, 0.3, STAKE_Z - 1.2], 2.0); this.impact(f, "stk", T.stop + 6, [-1.4, 0.5, STAKE_Z - 1.0], "#ffe0a0", 1.4); }
      this.boat(0, f, 2.0, lerp(-26, -9, E(f, T.dawn, T.stop)), PI / 2, 1); void back;
    }
    if (f >= T.hits && f < T.away + 200) { const r = E(f, T.hits + 20, T.away + 80); this.boat(0, f, 2.0, lerp(-9, -30, r), -PI / 2, 1); this.boat(1, f, NB[0], lerp(NB[2], -26, r), -PI / 2, 1); this.boat(2, f, -1.4, lerp(STAKE_Z - 2.7, -28, r), -PI / 2, 1); }
    // ---- the ship: at anchor; the fire ship burns through the anchor line; she sails away ----
    const burst = f >= T.hits + 8, gone = E(f, T.hits + 30, PB_FRAMES), away = E(f, T.away - 20, PB_FRAMES);
    this.ship.position.set(SHIP[0] + 40 * away * away + 6 * away, 0.12 * Math.sin(f * 0.05), SHIP[2] - 70 * away * away); this.ship.rotation.set(0.01 * Math.sin(f * 0.04), -0.5 * away, 0.015 * Math.sin(f * 0.06));
    this.sails.forEach((sl) => (sl.scale.z = 1 + 0.6 * away + 0.1 * Math.sin(f * 0.08))); (this.P.flag as THREE.Mesh).rotation.x = 0.1 * Math.sin(f * 0.2);
    const lineCut = f >= T.hits + 26; this.anchorLine.visible = !lineCut || gone < 0.02; this.anchorLine2.visible = !lineCut;
    if (lineCut) this.anchorLine.visible = false;
    ((this.anchorLine.material as THREE.MeshStandardMaterial)).emissiveIntensity = burst ? 2 : 0;
    if (burst && f < T.hits + 160) { const at: V3 = [ANCHOR[0] - 0.4, 1.0, ANCHOR[2] + 0.4];
      this.glowP.column(f, { at, t0: T.hits + 8, t1: T.hits + 40, k: 70, life: 30, rise: 6, spread: 4.5, size: [1.6, 0.3], col: "#ffb040", op: 1, seed: 71 });
      this.glowP.column(f, { at, t0: T.hits + 8, t1: T.hits + 14, k: 40, life: 20, rise: 4, spread: 7, size: [0.25, 0.1], col: "#fff0a0", op: 1, seed: 72 });
      this.puffs.column(f, { at: [at[0], 4, at[2]], t0: T.hits + 10, k: 26, life: 90, rise: 14, spread: 5, size: [1.5, 5], col: "#2a2424", op: 0.8, seed: 73, drift: [2, 0, -1] });
      this.burstL.position.set(at[0], 3, at[2] + 2); this.burstL.intensity = 40 * (1 - E(f, T.hits + 20, T.hits + 150)); }
    if (f >= T.hits && f < T.hits + 12) this.splash(f, T.hits, [ANCHOR[0], 0.2, ANCHOR[2] + 1.2], 2.0);
    // wake behind the ship as it leaves
    if (away > 0.02) this.puffs.column(f, { at: [this.ship.position.x - 7, 0.2, this.ship.position.z], t0: T.away - 20, k: 14, life: 30, rise: 0.4, spread: 2.0, size: [0.4, 1.2], col: "#f4ffff", op: 0.6, seed: 75 });
    // torch light on the beach at night
    this.torchL.intensity = 12 * nk; this.torchL.position.set(-5.0, 1.6, 1.4);
    // x-ray: the camera glides in and the near half of the fire boat is cut away (fire beat, before night)
    const xr = f >= T.fire && f < T.night - 4; this.xcut.constant = xr ? -6.2 : 1e6; this.section.visible = xr; this.tarM.emissiveIntensity = xr ? 0.8 + 0.4 * Math.sin(f * 0.3) : f >= T.night ? 1.2 : 0;
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0; const cx = this.camPos[0], cz = this.camPos[2];
      for (let i = 0; i < 160; i++) { const life = 90, ph = (f + i * 37) % life, x = cx - 6 + 12 * hash(i * 3.1), z = Math.min(-0.8, cz - 4 - 10 * hash(i * 5.3)), y = -0.6 + 0.62 * (ph / life), r = 0.03 + 0.05 * hash(i * 7.7);
        if (y > -0.02) continue; m4.compose(new THREE.Vector3(x + 0.05 * Math.sin(f * 0.1 + i), y, z), q, new THREE.Vector3(r, r, r)); this.bubbles.setMatrixAt(n++, m4); }
      this.bubbles.count = n; this.bubbles.instanceMatrix.needsUpdate = true; this.bubbles.visible = nk < 0.5; }
    this.people(f);
    this.toon.apply(this.root);
    this.finish();
    return cam;
  }

  /** the villager (VILL) and the islanders (FOLK) */
  people(f: number) {
    const PI = Math.PI;
    if (f < T.wall) { this.person("v", VILL, [2.3, sandY(1.2), 1.2], PI - 0.15, f < T.beach ? "stand" : "shock", f * 0.2, { face: "o" }); return; }
    if (f < T.wall) { this.person("v", VILL, [-2.2, sandY(-1.0) + 0.05, -1.0], PI + 0.1, "shock", f * 0.2, { face: "o" }); return; }
    if (f < T.stakes) { const flat = f >= FAIL1() - 8; this.person("v", VILL, [lerp(-1.6, 0.8, cl((f - T.wall) / (T.wash - T.wall))), sandY(WALL_Z + 0.9), WALL_Z + 0.9 + (flat ? 0.6 : 0)], PI, flat ? "shock" : "dig", f * 0.4, { held: flat ? undefined : "shovel", face: flat ? "o" : "frown" });
      return; }
    if (f < T.net) { const ham = f < T.beside - 10, x = ham ? lerp(-4.2, 1.6, cl((f - T.stakes - 8) / 72)) : -0.4; this.person("v", VILL, [x, sandY(0.2), 0.2], PI, ham ? "dig" : f > FAIL2() - 4 ? "shock" : "stand", f * 0.5, { held: ham ? "axe" : undefined, face: f > FAIL2() - 4 ? "o" : "frown" });
      return; }
    if (f < T.fire) { if (f < T.tangled - 20) { this.person("v", VILL, [NET[0] - 1.6, -0.35, NET[2] + 1.8], PI + 0.4, "stir", f * 0.3, { face: "frown" }); this.person("f0", FOLK[0], [NET[0] + 1.6, -0.35, NET[2] + 1.8], PI - 0.4, "stir", f * 0.3 + 1, { face: "frown" }); }
      else this.person("v", VILL, [NET[0] - 3.6, sandY(0.6), 0.6], PI + 0.5, f > FAIL3() - 4 ? "shock" : "point", f * 0.2, { face: f > FAIL3() - 4 ? "o" : "grin" });
      return; }
    if (f < T.dawn) { // load the old boat with palm leaves and tar, then push it out at night
      const push = E(f, T.night + 6, T.dawn - 20), bz = lerp(0.2, -5, push);
      if (f < T.night) this.loadBoat(f);
      else [[-8.0, 0.8], [-8.1, -0.6], [-6.2, 2.9]].forEach(([dx, dz], i) => { const o = i === 0 ? VILL : FOLK[i - 1], key = i === 0 ? "v" : "f" + (i - 1); const z = Math.min(bz + dz, 2.0), x = dx, moving = push > 0.01 && push < 0.99 && bz + dz < 2.0;
        this.person(key, o, [x, Math.max(-0.5, sandY(z)), z], PI, moving ? "walk" : "stand", f * 0.35 + i, { held: i === 2 ? "torch" : undefined, face: "frown", armL: moving && i < 2 ? -1.3 : undefined, armR: moving && i < 2 ? -1.3 : undefined }); });
      if (f < T.night) for (let t = T.fire + 6; t <= f; t += 18) this.sandPuff(f, t, [-6.2, 0.3, 0.6], 0.5);
      if (push > 0 && push < 1) for (let t = T.night + 6; t <= f; t += 10) this.splash(f, t, [-6.2, 0.1, bz + 1.4], 0.8);
      return; }
    if (f < T.away) { // the islanders watch from the beach
      [[-3.2, 2.2], [-2.2, 2.6], [3.4, 2.4]].forEach(([x, z], i) => this.person(i ? "f" + (i - 1) : "v", i ? FOLK[i - 1] : VILL, [x, sandY(z), z], PI, f >= T.hits + 10 ? "cheer" : "stand", f * 0.3 + i, { face: f >= T.hits + 10 ? "grin" : "frown" }));
      return; }
    [[0.9, 2.6], [1.9, 2.6], [1.4, 3.3], [2.8, 3.2], [0.1, 3.2]].forEach(([x, z], i) => this.person(i ? "f" + (i - 1) : "v", i ? FOLK[(i - 1) % 4] : VILL, [x, sandY(z), z], PI + 0.3 * (i % 2 ? 1 : -1), "cheer", f * 0.35 + i, { face: "grin" }));
  }

  /** the fire beat: one villager carries armfuls of palm leaves and drops them in, one pours tar that spreads over the leaves */
  lw?: { bundle: THREE.Group; bucket: THREE.Group; stream: THREE.Mesh; pool: THREE.Mesh; pile: THREE.Group };
  loadBoat(f: number) {
    const PI = Math.PI, tt = f - T.fire, boatY = sandY(0.2) + 0.06, topY = boatY + 0.62;
    if (!this.lw) { const leaf = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide, flatShading: true });
      const mkB = () => { const g = new THREE.Group(); for (let j = 0; j < 7; j++) { const l = mesh(new THREE.PlaneGeometry(0.22, 1.1, 1, 3), leaf(["#4aa032", "#3a8a2a", "#6ab030"][j % 3]), [0.08 * (j - 3), 0, 0.03 * j]); l.rotation.set(1.3, 0.25 * (j - 3), 0.2 * (j - 3)); g.add(l); } return g; };
      const bundle = mkB(); this.root.add(bundle); const pile = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = mkB(); b.position.set(0.3 * k - 0.4, 0.1 + 0.08 * k, 0.2 * (k % 2)); b.rotation.y = k; pile.add(b); } this.root.add(pile);
      const tar = new THREE.MeshStandardMaterial({ color: "#0c0806", roughness: 0.08, metalness: 0.35 });
      const bucket = new THREE.Group(); { const w = new THREE.MeshStandardMaterial({ color: "#7a5030", roughness: 0.9 }); bucket.add(mesh(cyl(0.16, 0.12, 0.3, 14), w)); const t = mesh(cyl(0.14, 0.14, 0.02, 14), tar, [0, 0.13, 0]); bucket.add(t); } this.root.add(bucket);
      const stream = mesh(cyl(0.07, 0.09, 1, 8).translate(0, -0.5, 0), tar); this.root.add(stream);
      const pool = mesh(new THREE.SphereGeometry(1, 20, 8), tar); pool.userData.inkW = 0.5; this.root.add(pool);
      this.lw = { bundle, bucket, stream, pool, pile }; }
    const L = this.lw; L.pile.visible = true; L.pile.position.set(-9.9, sandY(2.6), 2.6);
    // carrier: pile (A) -> boat side (B), drop, back; 60-frame loop, starting half-way
    const A: V3 = [-9.6, 0, 2.3], B: V3 = [-7.25, 0, 0.9], P = 60, c = (tt + 8) % P;
    let x: number, z: number, ry: number, pose: string, carry = false, drop = -1;
    const dirAB = Math.atan2(B[0] - A[0], B[2] - A[2]);
    if (c < 20) { const u = c / 20; x = lerp(A[0], B[0], u); z = lerp(A[2], B[2], u); ry = dirAB; pose = "walk"; carry = true; }
    else if (c < 32) { x = B[0]; z = B[2]; ry = dirAB + 0.5; pose = "stand"; drop = (c - 20) / 12; }
    else if (c < 52) { const u = (c - 32) / 20; x = lerp(B[0], A[0], u); z = lerp(B[2], A[2], u); ry = dirAB + PI; pose = "walk"; }
    else { x = A[0]; z = A[2]; ry = dirAB + PI; pose = "dig"; }
    this.person("v", VILL, [x, sandY(z), z], ry, pose, f * 0.45, { face: "frown", armL: carry ? -1.25 : drop >= 0 ? -1.4 + 0.6 * drop : undefined, armR: carry ? -1.25 : drop >= 0 ? -1.4 + 0.6 * drop : undefined });
    L.bundle.visible = carry || (drop >= 0 && drop < 0.8);
    if (carry) L.bundle.position.set(x + 0.45 * Math.sin(ry), sandY(z) + 1.05, z + 0.45 * Math.cos(ry));
    else if (drop >= 0) { const d = Math.min(1, drop / 0.7), sx = B[0] + 0.45 * Math.sin(ry), sz = B[2] + 0.45 * Math.cos(ry); L.bundle.position.set(lerp(sx, -6.6, d), lerp(sandY(B[2]) + 1.05, topY, d) + 0.5 * Math.sin(d * PI), lerp(sz, 0.6, d)); }
    L.bundle.rotation.set(0, ry, 0);
    // pourer: stands at the far side, tilts a bucket, a glossy stream of tar spreads over the leaves
    const pz = -0.9, pu = E(f, T.fire + 4, T.fire + 14), flow = f >= T.fire + 12;
    this.person("f0", FOLK[0], [-7.45, sandY(pz), pz], PI / 2, "stand", f * 0.3, { face: "frown", armL: -1.35 - 0.3 * pu, armR: -1.35 - 0.3 * pu });
    const bx = -6.85, by = sandY(pz) + 1.3; L.bucket.visible = true; L.bucket.position.set(bx, by, pz); L.bucket.rotation.set(0, 0, -0.2 - 1.35 * pu);
    const lip: V3 = [bx + 0.18 * pu, by + 0.08, pz], tgt: V3 = [-6.45, topY, pz + 0.05]; const sl = Math.hypot(lip[0] - tgt[0], lip[1] - tgt[1]);
    L.stream.visible = flow; L.stream.position.set(...lip); L.stream.scale.set(1 + 0.15 * Math.sin(f * 0.9), sl, 1); L.stream.rotation.set(0, 0, Math.atan2(tgt[0] - lip[0], lip[1] - tgt[1]));
    const sp = E(f, T.fire + 12, T.night); L.pool.visible = flow; L.pool.position.set(-6.5, topY - 0.02, pz + 0.3 * sp); L.pool.scale.set(0.15 + 0.5 * sp, 0.07, 0.2 + 1.5 * sp);
    // the torch bearer waits at the bow
    this.person("f1", FOLK[1], [-8.4, sandY(-2.0), -2.0], PI / 2, "stand", f * 0.3, { held: "torch", face: "frown" });
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), Math.max(0.3, c[1] + oo.d * Math.sin(el)), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(pos[0] + 14, 22, pos[2] + 10); this.sun.target.position.set(pos[0], 0, pos[2] - 6); this.sun.target.updateMatrixWorld();
    this.moon.position.set(pos[0] - 8, 14, pos[2] - 10); this.moon.target.position.set(pos[0], 0, pos[2] - 6); this.moon.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 28); this.camPos = pos; return { pos, look: c, fov: oo.fov ?? 44 }; }

  /** DoF + a soft glow from the bright parts (fire, sun glints), then tone mapping */
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
    r.localClippingEnabled = true; if (r.shadowMap.type !== THREE.BasicShadowMap) { r.shadowMap.type = THREE.BasicShadowMap; r.shadowMap.needsUpdate = true; }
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
