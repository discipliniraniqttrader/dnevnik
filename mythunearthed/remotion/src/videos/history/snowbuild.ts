// History Reloaded "A blizzard comes tonight. You only have snow" (23.12.2026), in the toon look of hr_bison_jump.
// Snow hole fills in (fail) -> loose wall blows away (fail) -> wind-packed blocks cut with a bone knife hold -> a flat roof falls in (fail)
// -> blocks in a rising spiral, a key block locks the dome -> the cold pours in at the door (fail) -> the door dug down below the floor,
// cold air sinks into the tunnel (x-ray cutaway) -> seal-oil lamp, walls glaze to ice -> the blizzard hits -> gloves off inside.
import * as THREE from "three";
import words from "../../../data/hr_snow_house_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex, canvasTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const SHW = words.words as Word[];
export const SH_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(SHW, SH_FRAMES);
export const T = {
  snow: s(1), hole: s(2), fills: s(3), wall: s(4), blows: s(5), blocks: s(6), hold: s(7), flat: s(8), spiral: s(9), cold: s(10), down: s(11), sinks: s(12),
  lamp: s(13), ice: s(14), hits: s(15), screams: s(16), forty: s(17), inside: s(18), end: SH_FRAMES, key: 0,
};
T.key = T.cold - 22;
const OPEN = 45, H = 1.0, R = 2.6;
export const SH_FAILS = () => [T.fills + 10, T.blows + 8, T.flat + 14, T.cold + 10];
export const SH_KEYS = ["blizzard", "forty", "below", "snow", "dig", "hole", "wind", "fills", "pile", "wall", "blows", "packed", "hard", "blocks", "knife", "hold",
  "flat", "roof", "falls", "spiral", "leaning", "smaller", "locks", "dome", "cold", "door", "down", "below", "floor", "sinks", "tunnel", "lamp", "melt", "ice", "hits", "screams", "gloves", "nothing"];
export const shTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: T.snow, text: "-40°", col: "#9ad8ff", size: 120, stamp: true },
  { a: T.forty, b: T.inside, text: "-40° OUTSIDE", col: "#9ad8ff", size: 96, stamp: true },
];

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
const HOLE: V3 = [-4.2, H, 0.5], LOOSE: V3 = [-2.6, H, 3.0], QUARRY: V3 = [4.4, H, 1.6], HUT: V3 = [-4.6, H, -4.2];
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.7, H + 1.0, 7.6], [1.1, H + 1.5, -8], 50, [1.6, H + 1.0, 6.9], [1.1, H + 1.5, -8], 48),  // 1a. the hero turns from the storm wall rolling in
  sh(OPEN, [4.5, H + 1.6, 9.5], [0.5, H + 1.2, 0], 48),                                             // 1b. all you have is snow: the empty white plain
  sh(T.hole, [-1.2, H + 1.7, 5.4], [-4.0, H + 0.6, 0.6], 46),                                       // 2. dig a hole in a snowbank
  sh(T.wall, [1.6, H + 1.4, 7.2], [-2.6, H + 0.6, 2.6], 46),                                        // 3. loose snow wall
  sh(T.blocks, [8.8, H + 2.0, 7.2], [4.4, H + 0.5, 1.8], 44),                                       // 4. cutting blocks with the bone knife
  sh(T.flat, [HUT[0] + 2.4, H + 3.4, HUT[2] + 7.0], [HUT[0] + 0.3, H + 0.5, HUT[2] + 1.0], 46),   // 5. the flat roof falls in
  sh(T.spiral, [7.6, H + 3.4, 4.6], [0, H + 0.6, 0], 46, [8.2, H + 4.4, 5.0], [0, H + 1.2, 0], 46), // 6. the spiral dome rises
  sh(T.cold, [7.6, H + 1.3, 1.8], [0, H + 0.8, 1.6], 48),   // 7. x-ray: the cold pours in at the door
  sh(T.down, [7.0, H + 1.0, 3.4], [0, H - 0.1, 3.3], 48),   // 8. digging the doorway down
  sh(T.sinks, [4.6, 0.75, R + 1.6], [0, 0.55, R + 1.4], 50),   // 9. x-ray: cold air pools in the tunnel
  sh(T.lamp, [7.4, H + 1.5, -0.3], [0, H + 1.2, -0.5], 46),   // 10. the seal-oil lamp
  sh(T.ice, [8.4, H + 1.8, 0.0], [0, H + 1.3, -0.4], 46),   // 11. the walls glaze into ice
  sh(T.hits, [5.2, H + 1.4, 9.6], [0, H + 1.2, 0], 48),                                             // 12. the blizzard hits
  sh(T.screams, [2.4, H + 0.35, 5.0], [0, H + 1.6, 0], 52),                                         // 13. the wind screams
  sh(T.forty, [0.6, H + 5.4, 15], [0, H + 0.6, 0], 44),                                             // 14. forty below outside
  sh(T.inside, [7.6, H + 1.4, -0.4], [0, H + 1.0, -0.7], 46, [7.0, H + 1.3, -0.4], [0, H + 1.0, -0.7], 46), // 15. gloves off inside
]);
export const SH_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : SH_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };
const cutaway = (f: number) => (f >= T.cold && f < T.hits) || f >= T.inside;
const hutCut = (f: number) => f >= T.flat - 4 && f < T.spiral;

// ---------------- people ----------------
const HERO: PersonOpts = MAN(4, { tunic: "#a8784a", legs: "#6a4a2e", hat: "hood", hatCol: "#7a5434", beard: "#1a1410", belt: "#5a3a1e" });
const WIFE: PersonOpts = MAN(2, { tunic: "#c09060", legs: "#7a5534", hat: "hood", hatCol: "#8a6440", robe: true });
const KID: PersonOpts = MAN(5, { tunic: "#8a6440", legs: "#5a4030", hat: "hood", hatCol: "#6a4a2e" });

// ---------------- textures ----------------
const n1 = vn(61), n2 = vn(62), n3 = vn(63);
const snowFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), rip = Math.pow(0.5 + 0.5 * Math.sin((y * 26 + 4 * a) * Math.PI), 4), h = 0.45 * a + 0.25 * b + 0.3 * rip, k = 0.86 + 0.16 * h;
  return [232 * k, 240 * k, 255 * k, h]; };
const blockFn = (x: number, y: number): [number, number, number, number] => { const a = n3(x * 8, y * 8), b = n2(x * 50, y * 50), ly = 0.5 + 0.5 * Math.sin(y * 40 + 2 * a), h = 0.35 * a + 0.25 * b + 0.4 * ly, k = 0.84 + 0.18 * h;
  return [228 * k, 238 * k, 252 * k, h]; };

type Blk = { p: V3; q: THREE.Quaternion; s: V3; ring: number; z: number };
export class SnowStage extends HRStage {
  focus = 8; toon = new Toon(3.5); dof = new DofPass(); grassT = { value: 0 };
  secs: THREE.Mesh[] = []; secFill!: THREE.Mesh; rightBox!: THREE.Mesh; drifts: THREE.Mesh[] = []; lumps!: THREE.InstancedMesh; iceShell!: THREE.Mesh; arrows: THREE.Group[] = [];
  blocks: Blk[] = []; dome!: THREE.InstancedMesh; domeM!: THREE.MeshStandardMaterial; keyB!: THREE.Mesh;
  hut!: THREE.Group; hutRoof: THREE.Mesh[] = []; wallLoose!: THREE.Mesh; bank!: THREE.Mesh; hole!: THREE.Mesh; quarry: THREE.Mesh[] = []; stack: THREE.Mesh[] = [];
  trenchFill!: THREE.Mesh; trench!: THREE.Group; platform!: THREE.Group; lamp!: THREE.Group; lampL = new THREE.PointLight("#ffa040", 0, 9, 1.4); coldBox!: THREE.Mesh; warmBox!: THREE.Mesh;
  storm: THREE.Mesh[] = []; knife?: THREE.Mesh; mitts: THREE.Mesh[] = []; mittDrop: THREE.Mesh[] = []; blockM!: THREE.MeshStandardMaterial; blockGeo = new THREE.BoxGeometry(0.86, 0.44, 0.34); keyTop = 1.2;

  constructor() {
    super({ skyTop: "#5a8ad0", skyHor: "#ffd8b0", sun: [-20, 10, 10], shadow: 34, sunI: 2.4 });
    this.sun.color.set("#ffe0b8"); this.hemi.color.set("#d8e8ff"); this.hemi.groundColor.set("#a8b8d0"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    this.scene.add(this.lampL);
    const Rt = this.root;
    const sn = texPair("snowfield", 512, snowFn, [24, 24], 2.5); { const c = sn.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 71, 0.9, "rgba(70,100,160,0.55)"); } sn.map.needsUpdate = true; }
    const bk = texPair("snowblock", 256, blockFn, [1, 1], 3); { const c = bk.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 256, 256, 73, 0.9, "rgba(60,90,150,0.6)"); } bk.map.needsUpdate = true; }
    this.blockM = new THREE.MeshStandardMaterial({ map: bk.map, normalMap: bk.normal, roughness: 0.9 });
    const snowM = new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1 });
    // ---- the plain (y=0) and the wind-packed bank the house stands on (top y=H), with soft rolling drifts ----
    { const g = new THREE.PlaneGeometry(600, 600, 90, 90); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(64);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 1.6 * (b(x * 0.04, z * 0.04) - 0.5) * cl((r - 16) / 30) + Math.max(0, (r - 120) * 0.12)); }
      g.computeVertexNormals(); const m = mesh(g, snowM, [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    { const sm2 = snowM.clone(); (sm2.map as THREE.Texture) = sn.map;
      const parts: [number, number, number, number, number][] = [[-10, 9, 0.75 + 0.0, -9, 9], [0.55, 9, 0, 0, 0]]; void parts;
      // left / right of the tunnel channel (x = +-0.45), the back block, and the channel floor (y 0..0.2)
      const add = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => { const m: THREE.Mesh = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), sm2, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); return m; };
      add(-10, -0.5, -9, 9, 0, H); this.rightBox = add(0.5, 10, -9, 9, 0, H); add(-0.5, 0.5, -9, R - 0.4, 0, H); add(-0.5, 0.5, R - 0.4, 9, 0, 0.2);
      this.trenchFill = mesh(new THREE.BoxGeometry(1.0, H - 0.2, 9 - (R - 0.4)), sm2, [0, 0.2 + (H - 0.2) / 2, (R - 0.4 + 9) / 2]); this.trenchFill.userData.noInk = true; this.trenchFill.receiveShadow = true; Rt.add(this.trenchFill);
      // rounded drift edges so the bank reads as snow, not a box
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, rr = 9.6; const d = mesh(new THREE.SphereGeometry(1, 14, 8), sm2, [Math.max(-9.8, Math.min(9.8, rr * Math.cos(a))), 0.2, Math.max(-9.6, Math.min(9.6, rr * Math.sin(a)))], false);
        d.scale.set(2.2, H * 0.9, 2.2); d.userData.noInk = true; if (Math.abs(Math.cos(a)) < 0.12 && Math.sin(a) > 0) continue; Rt.add(d); if (Math.cos(a) > 0) this.drifts.push(d); } }
    // ---- density: instanced snow lumps + sastrugi across the plain and the bank ----
    { const g = new THREE.DodecahedronGeometry(0.22, 0), m = new THREE.MeshStandardMaterial({ map: bk.map, roughness: 1, flatShading: true }), NI = 2600, im = new THREE.InstancedMesh(g, m, NI), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let n = 0; for (let i = 0; n < NI && i < NI * 2; i++) { const x = -60 + 120 * hash(i * 1.17), z = -60 + 120 * hash(i * 2.33); const onBank = Math.abs(x) < 9.5 && Math.abs(z) < 9.3;
        if (Math.hypot(x, z) < R + 1.6 || (Math.abs(x) < 1.2 && z > 0)) continue; const sc = 0.4 + 1.6 * hash(i * 5.1) ** 2;
        q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i * 3) * 6, 0)); m4.compose(new THREE.Vector3(x, (onBank ? H : 0) + 0.02, z), q, new THREE.Vector3(sc * 1.6, sc * 0.45, sc)); im.setMatrixAt(n++, m4); }
      im.count = n; im.receiveShadow = true; im.castShadow = true; im.userData.noInk = true; Rt.add(im); this.lumps = im; }
    // ---- far ice ridges + painted clouds ----
    for (let i = 0; i < 10; i++) { const h = mesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshStandardMaterial({ color: "#c8d8f0", roughness: 1, flatShading: true }), [-260 + 55 * i, 0, -230 - 30 * hash(i)], false); h.scale.set(40, 14 + 18 * hash(i * 3), 25); h.userData.noInk = true; Rt.add(h); }
    for (let i = 0; i < 8; i++) { const c = mesh(new THREE.PlaneGeometry(110, 55), new THREE.MeshBasicMaterial({ map: cloudTex(i + 31), transparent: true, depthWrite: false, fog: false, color: "#ffe8d8" }), [-200 + 60 * i, 55 + 25 * hash(i), 280], false); c.rotation.y = Math.PI; c.userData.toon = true; Rt.add(c); }
    // ---- the storm wall: dark painted cloud banks that roll in from -z ----
    for (let i = 0; i < 7; i++) { const m = new THREE.MeshBasicMaterial({ map: cloudTex(i + 51), transparent: true, depthWrite: false, fog: false, color: "#4a5670" });
      const c = mesh(new THREE.PlaneGeometry(150, 80), m, [-210 + 70 * i, 22 + 12 * hash(i * 2), -200], false); c.userData.toon = true; c.userData.base = c.position.clone(); Rt.add(c); this.storm.push(c); }
    // ---- the snowbank for the hole, the loose wall, the quarry slots, a 3-block test stack ----
    this.bank = mesh(new THREE.DodecahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: "#eef3fb", roughness: 1, flatShading: true }), [HOLE[0] - 0.6, H, HOLE[2] - 0.9]); this.bank.scale.set(2.6, 1.1, 1.3); Rt.add(this.bank);
    this.hole = mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: "#2a3a64" }), [HOLE[0] - 0.2, H + 0.55, HOLE[2] + 0.62], false); this.hole.rotation.x = -0.35; this.hole.userData.toon = true; Rt.add(this.hole);
    this.wallLoose = mesh(new THREE.BoxGeometry(3.0, 1, 0.7, 12, 4, 2), snowM, [LOOSE[0], H, LOOSE[2]]); { const p = this.wallLoose.geometry.getAttribute("position") as THREE.BufferAttribute, b = vn(65);
      this.wallLoose.geometry.translate(0, 0.5, 0); for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) + 0.12 * (b(p.getY(i) * 3, p.getZ(i) * 3) - 0.5)); p.setY(i, p.getY(i) * (1 - 0.2 * Math.abs(p.getX(i)) / 1.5)); } this.wallLoose.geometry.computeVertexNormals(); } Rt.add(this.wallLoose);
    for (let k = 0; k < 6; k++) { const q = mesh(new THREE.PlaneGeometry(0.86, 0.34), new THREE.MeshBasicMaterial({ color: "#5a7ab8" }), [QUARRY[0] - 1.2 + 0.98 * (k % 3), H + 0.02, QUARRY[2] - 0.5 + 0.5 * Math.floor(k / 3)], false); q.rotation.x = -Math.PI / 2; q.userData.toon = true; Rt.add(q); this.quarry.push(q); }
    for (let k = 0; k < 4; k++) { const b = mesh(this.blockGeo, this.blockM, [0, 0, 0]); Rt.add(b); this.stack.push(b); }
    // ---- the square hut with a flat roof (fails) ----
    { const g = new THREE.Group(); g.position.set(...HUT); Rt.add(g); this.hut = g;
      for (let side = 0; side < 4; side++) for (let row = 0; row < 3; row++) for (let k = 0; k < 3; k++) { if (side === 1 && k === 1 && row < 2) continue; const b = mesh(this.blockGeo, this.blockM, [0, 0, 0]); const along = -0.88 + 0.88 * k, y = 0.22 + 0.44 * row;
        const p: V3 = side === 0 ? [along, y, -1.3] : side === 1 ? [along, y, 1.3] : side === 2 ? [-1.5, y, along] : [1.5, y, along]; b.scale.set(0.97, 0.95, 1); b.position.set(...p); if (side >= 2) b.rotation.y = Math.PI / 2; g.add(b); }
      for (const sd of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(sd * 1.33, 1.32, 0); g.add(pv); const b = mesh(new THREE.BoxGeometry(1.67, 0.28, 2.2), this.blockM, [-sd * 0.5, 0.14, 0]); pv.add(b); pv.userData.sd = sd; this.hutRoof.push(pv as unknown as THREE.Mesh); } }
    // ---- the dome: rising spiral of blocks on a sphere of radius R (front-half blocks hide for the x-ray) ----
    { const RI = R - 0.17, step = 0.2, DOOR = Math.PI / 2; let top = 0;
      const put = (ph: number, th: number, h: number, len: number, ring: number) => { const nrm = new THREE.Vector3(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)), tan = new THREE.Vector3(-Math.sin(th), 0, Math.cos(th)), up = new THREE.Vector3().crossVectors(nrm, tan);
        const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tan, up, nrm)); this.blocks.push({ p: [R * nrm.x, H + R * nrm.y, R * nrm.z], q, s: [len / 0.86, h / 0.44, 1], ring, z: R * nrm.z }); };
      // course 0: the ramp cut into the first ring (heights climb 0 -> one course); then every block sits on the one below, climbing continuously
      for (let ring = 0; ring < 7; ring++) { const phC = ring === 0 ? step * 0.5 : step * (ring - 0.5) + step * 0.5; if (phC + step > 1.32) break; const n = Math.max(4, Math.floor((2 * Math.PI * RI * Math.cos(phC + step / 2)) / 0.95));
        for (let j = 0; j < n; j++) { const fr = j / n, th = DOOR + 0.5 + fr * Math.PI * 2, len = 2 * RI * Math.cos(Math.min(1.3, (ring === 0 ? 0 : step * (ring - 1 + fr)) + step)) * Math.sin(Math.PI / n) * 0.9;
          const dth = Math.abs(((th - DOOR + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (ring <= 1 && dth < 0.42) continue;
          if (ring === 0) { const h = step * Math.max(0.3, fr); put(h / 2, th, RI * h * 0.9, len, 0); }
          else { const ph0 = step * (ring - 1 + fr); put(ph0 + step / 2, th, RI * step * 0.88, len, ring); top = Math.max(top, ph0 + step); } } }
      this.keyTop = top;       this.domeM = this.blockM.clone(); this.domeM.emissive = new THREE.Color("#000000");
      this.dome = new THREE.InstancedMesh(this.blockGeo, this.domeM, this.blocks.length); this.dome.castShadow = true; this.dome.receiveShadow = true; this.dome.frustumCulled = false; Rt.add(this.dome);
      this.keyB = mesh(new THREE.CylinderGeometry(R * Math.cos(this.keyTop) * 0.92, R * Math.cos(this.keyTop) * 0.86, 0.34, 10), this.domeM, [0, H + R * Math.sin(this.keyTop) + 0.1, 0]); Rt.add(this.keyB); }
    // ---- the tunnel roof arch over the dug channel (appears with the dig) ----
    { const g = new THREE.Group(); Rt.add(g); this.trench = g; const tm = this.blockM;
      for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.3, 0.6, 0.8), tm, [sd * 0.66, H + 0.3, R + 0.45 + 0.85 * k]); b.scale.set(1, 1, 0.95); g.add(b); } }
    // ---- interior: sleeping platform, skins, the qulliq lamp; thermal x-ray volumes ----
    { const g = new THREE.Group(); Rt.add(g); this.platform = g;
      const pf = mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.55, 30, 1, false, Math.PI, Math.PI / 2), new THREE.MeshStandardMaterial({ map: bk.map, roughness: 1 }), [0, H + 0.275, -0.2]); g.add(pf);
      g.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 1.95), (pf.material as THREE.Material), [0.25, H + 0.275, -0.2 - 0.975]));
      const skin = canvasTex(256, 256, (c) => { c.fillStyle = "#c8a070"; c.fillRect(0, 0, 256, 256); hatch(c, 256, 256, 77, 1.4, "rgba(90,50,20,0.8)"); });
      for (let k = 0; k < 3; k++) { const s2 = mesh(new THREE.CircleGeometry(0.75, 16), new THREE.MeshStandardMaterial({ map: skin, roughness: 1, side: THREE.DoubleSide }), [-1.3 + 0.55 * k, H + 0.56, -1.1], false); s2.rotation.x = -Math.PI / 2; s2.scale.setScalar(0.6); g.add(s2); } }
    { const g = new THREE.Group(); g.position.set(-0.15, H + 0.56, -0.45); g.rotation.y = Math.PI / 2; Rt.add(g); this.lamp = g;
      const st = mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.14, 20, 1, false, 0, Math.PI), M("#6a6660", 0.8), [0, 0.07, 0]); g.add(st); g.add(mesh(new THREE.BoxGeometry(0.64, 0.14, 0.03), M("#5a5650", 0.8), [0, 0.07, 0]));
      const oil = mesh(new THREE.CircleGeometry(0.28, 20, 0, Math.PI), M("#c8a030", 0.3), [0, 0.135, 0], false); oil.rotation.x = -Math.PI / 2; g.add(oil);
      for (let k = 0; k < 7; k++) { const fl = mesh(new THREE.ConeGeometry(0.035, 0.12, 6), new THREE.MeshStandardMaterial({ color: "#ffd060", emissive: "#ff9a20", emissiveIntensity: 2.5 }), [-0.26 + 0.087 * k, 0.2, 0.02], false); fl.userData.noInk = true; fl.userData.flame = k; g.add(fl); } }
    this.coldBox = mesh(new THREE.BoxGeometry(0.98, 0.7, 9 - R), new THREE.MeshBasicMaterial({ color: "#2a7aff", transparent: true, opacity: 0, depthWrite: false }), [0, 0.55, (R + 9) / 2], false); this.coldBox.userData.toon = true; Rt.add(this.coldBox);
    this.warmBox = mesh(new THREE.SphereGeometry(R - 0.3, 24, 12, -Math.PI / 2, Math.PI, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff8a30", transparent: true, opacity: 0, depthWrite: false }), [0, H, 0], false);  this.warmBox.userData.toon = true; Rt.add(this.warmBox);
    { const cm = new THREE.MeshBasicMaterial({ color: "#dcecfb" }), lm = new THREE.LineBasicMaterial({ color: "#1a2030" });
      const sec = (z0: number, z1: number, y0: number, y1: number) => { const m = mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), cm, [0.52, (y0 + y1) / 2, (z0 + z1) / 2], false); m.rotation.y = Math.PI / 2; m.userData.toon = true; m.userData.noInk = true;
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), lm); e.position.x = 0.002; m.add(e); Rt.add(m); this.secs.push(m); return m; };
      sec(-9, R - 0.4, 0, H); sec(R - 0.4, 9, 0, 0.2); this.secFill = sec(R - 0.4, 9, 0.2, H); }
    this.iceShell = mesh(new THREE.SphereGeometry(R - 0.2, 32, 14, -Math.PI / 2, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#d4f4ff", roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0, side: THREE.DoubleSide, emissive: "#5aa8e0", emissiveIntensity: 0.25, depthWrite: false }), [0, H, 0], false);
    this.iceShell.userData.toon = true; Rt.add(this.iceShell);
    const arrow = (col: string, len: number) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: col, transparent: true }), k = new THREE.MeshBasicMaterial({ color: "#0a0606", side: THREE.BackSide, transparent: true });
      const sh2 = mesh(cyl(0.07, 0.07, len * 0.75, 10), m, [0, len * 0.375, 0], false), hd = mesh(new THREE.ConeGeometry(0.17, len * 0.3, 14), m, [0, len * 0.85, 0], false);
      const sk = mesh(cyl(0.1, 0.1, len * 0.75, 10), k, [0, len * 0.375, 0], false), hk = mesh(new THREE.ConeGeometry(0.22, len * 0.36, 14), k, [0, len * 0.84, 0], false);
      [sk, hk, sh2, hd].forEach((x, i) => { x.userData.toon = true; x.renderOrder = 20 + (i > 1 ? 1 : 0); g.add(x); }); g.userData.mat = m; g.userData.mk = k; Rt.add(g); this.arrows.push(g); return g; };
    // 0: cold pours in at the door (before the dig); 1-3: cold sinks into the tunnel and pools; 4-6: warm air rises from the lamp to the dome
    arrow("#3a9aff", 1.3); arrow("#3a9aff", 1.0); arrow("#3a9aff", 1.1); arrow("#3a9aff", 1.1); arrow("#ff6a1a", 1.1); arrow("#ff6a1a", 1.1); arrow("#ff3a1a", 1.0);
    this.toon.apply(this.scene);
  }

  /** place arrow i from p along dir (flowing: slides forward and fades in a loop) */
  arrowAt(i: number, f: number, p: V3, dir: V3, k: number) { const g = this.arrows[i]; g.visible = k > 0.01; if (!g.visible) return;
    const d = new THREE.Vector3(...dir).normalize(), u = ((f + 13 * i) % 40) / 40; g.scale.setScalar(0.7); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    g.position.set(p[0] + d.x * 0.35 * u, p[1] + d.y * 0.35 * u, p[2] + d.z * 0.35 * u); const o = k * Math.min(1, 4 * Math.sin(u * Math.PI)); (g.userData.mat as THREE.MeshBasicMaterial).opacity = o; (g.userData.mk as THREE.MeshBasicMaterial).opacity = o; }

  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = this.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[]; hand: THREE.Object3D; elbL: THREE.Object3D };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; });
    if (!fig.userData.mitts) { fig.userData.mitts = true; const mm = M("#5a3a20", 1); for (const par of [P.hand, P.elbL]) { const m = mesh(new THREE.SphereGeometry(0.075, 10, 8), mm, par === P.hand ? [0, 0, 0.01] : [0, -0.3, 0.01]); m.scale.set(0.9, 1.25, 0.9); m.name = "mitt"; par.add(m); } }
    if (key === "h" && !this.knife) { const k = mesh(new THREE.BoxGeometry(0.03, 0.06, 0.5), M("#f2ead6", 0.5), [0, -0.02, 0.28]); k.scale.y = 1; P.hand.add(k); this.knife = k; k.userData.toon = false; }
    fig.traverse((x) => { if (x.name === "mitt") x.visible = !(key === "h" && this.frameF >= T.inside + 24) && !(key !== "h" && this.frameF >= T.inside); });
    fig.updateMatrixWorld(true); return fig; }
  frameF = 0;
  dust(f: number, t0: number, at: V3, big = 1, seed = 0, life = 40, drift: V3 = [0, 0, 0]) { if (f < t0) return; this.puffs.column(f, { at, t0, k: Math.round(14 * big), life, rise: 1.2 * big, spread: 2.0 * big, size: [0.5 * big, 2.0 * big], col: "#f4f8ff", op: 0.8, seed: seed + t0, drift }); }
  /** blowing snow: streaks streaming with the wind around a point; strength 0..1 */
  blow(f: number, at: V3, k: number, seed: number, w = 14) { if (k <= 0.01) return;
    for (let j = 0; j < 4; j++) this.puffs.column(f, { at: [at[0] - 12 + 6 * j * 0.3, at[1] + 0.6 + 1.6 * hash(seed + j), at[2] - 8], t0: 0, k: Math.round(60 * k), life: 26, rise: -0.4, spread: w, size: [0.06, 0.05], col: "#ffffff", op: 0.95 * k, seed: seed * 10 + j, drift: [10, 0, 22] }); }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    if (f < OPEN) { const k = 0.05 * (0.5 + 0.5 * E(f, 0, OPEN)); cam.pos = [cam.pos[0] + k * Math.sin(f * 2.3), cam.pos[1] + k * Math.sin(f * 3.1 + 1), cam.pos[2]]; }
    // light: golden low arctic sun -> the storm darkens the sky from the 'hits' beat; warm lamp inside
    const dark = Math.max(0.45 * (1 - E(f, OPEN, OPEN + 30)), E(f, T.hits - 6, T.hits + 14) * (f >= T.inside ? 0.6 : 1));
    this.skyMat.uniforms.top.value.copy(new THREE.Color("#5a8ad0").lerp(new THREE.Color("#2a3448"), dark)); this.skyMat.uniforms.hor.value.copy(new THREE.Color("#ffd8b0").lerp(new THREE.Color("#7a8aa0"), dark));
    this.sun.intensity = lerp(2.4, 0.7, dark); this.hemi.intensity = lerp(1.25, 0.8, dark);
    if (this.scene.fog) { (this.scene.fog as THREE.Fog).color.set(new THREE.Color("#e0e8f4").lerp(new THREE.Color("#8a96aa"), dark)); (this.scene.fog as THREE.Fog).far = lerp(500, 90, dark); (this.scene.fog as THREE.Fog).near = lerp(120, 12, dark); }
    // the storm wall rolls in: near at the open, pushed back for the day beats, right on top at 'hits'
    const near = Math.max(1 - E(f, OPEN, OPEN + 40), E(f, T.hits - 20, T.hits + 10));
    this.storm.forEach((c, i) => { const b = c.userData.base as THREE.Vector3; c.position.set(b.x, b.y - 8 * near, lerp(-260, -70, near) - 4 * i); c.scale.setScalar(lerp(1, 1.6, near)); });
    // blowing snow: a gust at the open, during the fails, and the full blizzard
    const g0 = (1 - E(f, OPEN - 10, OPEN + 10)) * 0.8, gF = (f >= T.fills && f < T.wall ? 1 : 0) + (f >= T.blows && f < T.blocks ? 1 : 0), gB = E(f, T.hits - 8, T.hits + 4) * (f < T.inside ? 1 : 0);
    const camC = (camAt(f).c); this.blow(f, [camC[0], H, camC[2]], Math.max(g0, 0.7 * gF, gB * 1.4), 1 + (f < T.hits ? 0 : 7));
    // ---- the hole fills, the loose wall blows away ----
    this.bank.visible = f < T.blocks; this.hole.visible = f >= T.hole + 20 && f < T.wall; this.hole.scale.setScalar(Math.max(1e-3, E(f, T.hole + 20, T.hole + 50) * (1 - E(f, T.fills + 6, T.fills + 30))));
    if (f >= T.hole + 18 && f < T.fills) this.dust(f, T.hole + 18, [HOLE[0] + 0.3, H + 0.4, HOLE[2] + 0.9], 0.5, 3, 20);
    if (f >= T.fills && f < T.wall) this.puffs.column(f, { at: [HOLE[0] - 2, H + 0.9, HOLE[2] + 0.4], t0: T.fills, k: 40, life: 20, rise: -0.6, spread: 1.0, size: [0.25, 0.5], col: "#ffffff", op: 0.9, seed: 5, drift: [2.2, 0, 0.3] });
    { const up = E(f, T.wall + 6, T.blows - 4), gone = E(f, T.blows + 4, T.blows + 34); this.wallLoose.visible = f >= T.wall && f < T.blocks && up > 0.01; this.wallLoose.scale.set(1, Math.max(1e-3, up * 1.0 * (1 - gone)), 1 - 0.4 * gone); this.wallLoose.position.x = LOOSE[0] + 1.4 * gone;
      if (f >= T.blows + 2 && f < T.blocks) for (let k = 0; k < 4; k++) this.puffs.column(f, { at: [LOOSE[0] - 1.2 + 0.8 * k, H + 0.6, LOOSE[2]], t0: T.blows + 2, k: 26, life: 26, rise: 1.0, spread: 0.8, size: [0.3, 1.2], col: "#ffffff", op: 0.85, seed: 30 + k, drift: [5, 0, 1.2] }); }
    // ---- quarry: blocks cut and lifted; a stack of three that holds ----
    { const cut = (k: number) => T.blocks + 26 + 12 * k; this.quarry.forEach((q, k) => (q.visible = f >= cut(k) && f < T.spiral));
      this.stack.forEach((b, k) => { const t0 = cut(k) + 4, u = E(f, t0, t0 + 14); b.visible = f >= t0 && f < T.flat;
        const from: V3 = [QUARRY[0] - 1.2 + 0.98 * (k % 3), H + 0.0, QUARRY[2] - 0.5 + 0.5 * Math.floor(k / 3)], to: V3 = [QUARRY[0] + 1.0 + (k === 3 ? 0.2 : 0), H + 0.22 + 0.44 * Math.min(k, 2), QUARRY[2] + 0.9];
        b.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 0.6 * Math.sin(PI * u), lerp(from[2], to[2], u)); b.rotation.set(0, 0.1 * k, 0);
        if (f >= t0 && f < t0 + 10) this.impact(f, "q" + k, t0, [from[0], H + 0.1, from[2]], "#cfe8ff", 0.6); }); }
    // ---- the flat-roof hut: walls, roof, collapse ----
    { this.hut.visible = f >= T.flat - 4 && f < T.spiral + 4; this.hut.children.forEach((c) => { if (c.position.x > 1.4 && !this.hutRoof.includes(c as THREE.Mesh)) c.visible = !hutCut(f); }); const fall = E(f, T.flat + 10, T.flat + 22);
      this.hutRoof.forEach((pv) => { const kk = E(f, T.flat + 10, T.flat + 22); pv.rotation.z = (pv.userData.sd as number) * 0.95 * kk * kk; });
      if (fall > 0.5) for (let k = 0; k < 3; k++) this.dust(f, T.flat + 20 + 2 * k, [HUT[0] - 0.6 + 0.6 * k, H + 0.6, HUT[2]], 1.0, 40 + k, 40); }
    // ---- the dome ----
    const xr = cutaway(f); { const m4 = new THREE.Matrix4(), N = this.blocks.length, t0 = T.spiral + 8, t1 = T.key - 6, ice = E(f, T.ice + 4, T.ice + 40);
      this.blocks.forEach((b, i) => { const ti = t0 + Math.pow(i / N, 0.8) * (t1 - t0), u = E(f, ti, ti + 6); const hide = xr && b.p[0] > -0.05; const sc = hide ? 1e-3 : Math.max(1e-3, u);
        m4.compose(new THREE.Vector3(b.p[0], b.p[1] + 0.6 * (1 - u), b.p[2]), b.q, new THREE.Vector3(b.s[0] * sc, b.s[1] * sc, b.s[2] * sc)); this.dome.setMatrixAt(i, m4); });
      this.dome.instanceMatrix.needsUpdate = true; this.dome.visible = f >= t0;
      const kb = E(f, T.key, T.key + 8); this.keyB.visible = f >= T.key && !xr; this.keyB.position.y = H + R * Math.sin(this.keyTop) + 0.1 + 1.2 * (1 - kb);
      if (f >= T.key + 6 && f < T.key + 30) { this.impact(f, "key", T.key + 6, [0, H + R * Math.sin(this.keyTop) + 0.3, 0], "#ffe8a0", 1.6); this.dust(f, T.key + 6, [0, H + R, 0], 0.8, 61, 26); }
      this.domeM.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#bfe6ff"), ice)); this.domeM.roughness = lerp(0.9, 0.15, ice); this.domeM.emissive.set("#ff9a40"); this.domeM.emissiveIntensity = xr && f >= T.lamp ? 0.03 + 0.05 * ice : 0; }
    // ---- the tunnel: channel dug down below the floor (fill sinks away), arch blocks, the cold pools ----
    { const dug = E(f, T.down + 10, T.sinks - 6); this.trenchFill.visible = dug < 0.99; this.trenchFill.scale.y = Math.max(1e-3, 1 - dug); this.trenchFill.position.y = 0.2 + (H - 0.2) * (1 - dug) / 2;
      this.trench.visible = f >= T.sinks - 4; this.trench.children.forEach((c, k) => (c.visible = f >= T.sinks - 4 + Math.floor(k / 2) * 2 && (!xr || c.position.x < 0)));
      if (f >= T.down + 10 && f < T.sinks) this.dust(f, T.down + 10, [0, H + 0.3, R + 1.6], 0.6, 70, 22);
      const cold = f >= T.sinks && f < T.hits ? E(f, T.sinks + 4, T.sinks + 24) : f >= T.inside ? 0.6 : 0; void cold; this.coldBox.visible = false;
      const warm = xr && f >= T.sinks ? (f >= T.lamp ? 0.07 : 0.04) * E(f, T.sinks + 10, T.sinks + 30) : 0; void warm; this.warmBox.visible = false;
      // the cold air: before the dig it pours across the floor at the door; after, it sinks and stays low in the tunnel
      if (f >= T.cold && f < T.down) this.puffs.column(f, { at: [0, H + 0.3, R + 2.5], t0: T.cold, k: 70, life: 40, rise: -0.1, spread: 0.7, size: [0.12, 0.35], col: "#5ab0ff", op: 0.9, seed: 81, drift: [0, 0, -4.4] });
      if (f >= T.sinks && f < T.lamp + 30) this.puffs.column(f, { at: [0, 0.6, R + 3.6], t0: T.sinks, k: 60, life: 46, rise: -0.4, spread: 0.6, size: [0.12, 0.3], col: "#5ab0ff", op: 0.85, seed: 83, drift: [0, 0, -2.4] }); }
    // ---- side cross-section: the near half of the bank, drifts and lumps go away; ice shell, flow arrows, temperature labels ----
    this.rightBox.visible = !xr; this.secs.forEach((m) => (m.visible = xr)); { const dug = E(f, T.down + 10, T.sinks - 6); this.secFill.visible = xr && dug < 0.99; this.secFill.scale.y = Math.max(1e-3, 1 - dug); this.secFill.position.y = 0.2 + (H - 0.2) * (1 - dug) / 2; } this.drifts.forEach((d) => (d.visible = !xr)); this.lumps.visible = !xr && !hutCut(f);
    { const ice = E(f, T.ice + 4, T.ice + 40); const sm = this.iceShell.material as THREE.MeshStandardMaterial; sm.opacity = xr && f >= T.ice ? 0.5 * ice : 0; this.iceShell.visible = false;
      if (xr && f >= T.ice + 4 && f < T.hits) this.glowP.column(f, { at: [0.2, H + 1.6, -0.8], t0: T.ice + 4, k: 8, life: 24, rise: 0.3, spread: 2.6, size: [0.07, 0.05], col: "#e8fbff", op: 0.9, seed: 99 }); }
    this.arrows.forEach((g) => (g.visible = false));
    { const X = 0.35, coldIn = f >= T.cold + 6 && f < T.down ? E(f, T.cold + 6, T.cold + 16) : 0, sinkK = xr && f >= T.sinks + 6 ? E(f, T.sinks + 6, T.sinks + 18) : 0, warmK = xr && f >= T.lamp + 16 ? E(f, T.lamp + 16, T.lamp + 28) : 0;
      this.arrowAt(0, f, [X, H + 0.3, R + 1.1], [0, 0, -1], coldIn);
      this.arrowAt(1, f, [X, H + 0.2, R + 0.55], [0, -1, 0.15], sinkK); this.arrowAt(2, f, [X, 0.55, R + 1.3], [0, -0.25, 1], sinkK); this.arrowAt(3, f, [X, 0.55, R + 2.6], [0, -0.1, 1], sinkK);
      this.arrowAt(4, f, [X, H + 0.85, -0.45], [0, 1, 0.05], warmK); this.arrowAt(5, f, [X, H + 1.3, -1.0], [0, 1, 0.3], warmK); this.arrowAt(6, f, [X, H + 1.3, 0.15], [0, 1, -0.3], warmK);
      const labC = xr && f >= T.sinks + 14 && f < T.lamp ? E(f, T.sinks + 14, T.sinks + 24) : 0, labW = xr && f >= T.lamp + 24 && f < T.hits ? E(f, T.lamp + 24, T.lamp + 34) : 0;
      if (labC > 0) this.labels.push({ t: "-40°", col: "#2a7aff", p: [X, H + 0.7, R + 2.0], a: labC });
      if (labW > 0) this.labels.push({ t: "+5°", col: "#ff5a1a", p: [X, H + 2.0, -0.4], a: labW }); }
    // ---- interior + lamp ----
    this.platform.visible = xr && f >= T.sinks - 0; this.lamp.visible = xr && f >= T.lamp;
    { const lit = E(f, T.lamp + 12, T.lamp + 26); this.lamp.children.forEach((c) => { const k = c.userData.flame; if (k === undefined) return; c.visible = lit > 0.01; c.scale.set(1, lit * (0.8 + 0.3 * Math.sin(f * 0.7 + k)), 1); });
      this.lampL.position.set(0.6, H + 1.3, -0.4); this.lampL.intensity = xr ? 3.5 * lit : (f >= T.hits ? 0 : 0);
      if (xr && lit > 0) this.glowP.column(f, { at: [-0.15, H + 0.8, -0.45], t0: T.lamp + 12, k: 10, life: 14, rise: 0.4, spread: 0.4, size: [0.12, 0.04], col: "#ffb040", op: 0.8, seed: 91 });
      if (f >= T.ice + 4 && f < T.hits) for (let k = 0; k < 5; k++) this.glowP.column(f, { at: [-1.6 + 0.8 * k, H + 1.8 + 0.3 * hash(k), -1.6 + 0.4 * hash(k * 3)], t0: T.ice + 4 + 6 * k, k: 3, life: 30, rise: -0.6, spread: 0.1, size: [0.06, 0.06], col: "#bff0ff", op: 0.9, seed: 95 + k }); }
    // warm light leaking from the vent and the tunnel during the blizzard
    if (f >= T.hits && f < T.inside) { this.glowP.column(f, { at: [0, H + R + 0.1, 0], t0: T.hits, k: 6, life: 30, rise: 1.4, spread: 0.3, size: [0.3, 0.6], col: "#ffa040", op: 0.5, seed: 97 }); this.lampL.position.set(0, H + 0.4, R + 1.2); this.lampL.intensity = 5; }
    this.people(f);
    this.toon.apply(this.root);
    if (this.knife) { this.knife.visible = f >= T.blocks && f < T.flat; }
    this.finish();
    return cam;
  }

  people(f: number) {
    const PI = Math.PI;
    if (f < T.hole) { const turn = E(f, 0, 16); this.person("h", HERO, [1.1, H, 3.0], lerp(PI, 0, turn), f < T.snow ? "shock" : "stand", f * 0.2, { face: f < T.snow ? "o" : "frown" }); return; }
    if (f < T.wall) { const fail = f >= T.fills; this.person("h", HERO, [HOLE[0] + 1.5, H, HOLE[2] + 1.0], -PI * 0.6, fail ? "shock" : "dig", f * 0.35, { held: fail ? undefined : "shovel", face: fail ? "o" : "frown" }); return; }
    if (f < T.blocks) { const fail = f >= T.blows; this.person("h", HERO, [LOOSE[0] + (fail ? 0.2 : 0.5), H, LOOSE[2] + 1.1], fail ? PI * 0.15 : PI, fail ? "shock" : "dig", f * 0.35, { face: fail ? "o" : "frown" }); return; }
    if (f < T.flat) { const held = f >= T.hold; this.person("h", HERO, held ? [QUARRY[0] + 0.1, H, QUARRY[2] + 1.6] : [QUARRY[0] - 0.4, H, QUARRY[2] + 0.4], held ? PI * 0.6 : -0.3, held ? "cheer" : "kneel", f * 0.3, { face: held ? "grin" : "frown", pitch: held ? 0 : 0.5 });
      if (!held && (f - T.blocks) % 12 < 2) this.impact(f, "cut", T.blocks + Math.floor((f - T.blocks) / 12) * 12, [QUARRY[0] - 0.4, H + 0.05, QUARRY[2] - 0.2], "#cfe8ff", 0.5); return; }
    if (f < T.spiral) { const fail = f >= T.flat + 12; this.person("h", HERO, [HUT[0] + 0.6, H, HUT[2] + 2.5], PI * 0.85, fail ? "shock" : "point", f * 0.3, { face: fail ? "o" : "grin" }); return; }
    if (f < T.cold) { // the builder stands inside the rising ring and sets each block
      const N = this.blocks.length, t0 = T.spiral + 8, t1 = T.key - 6, i = Math.min(N - 1, Math.max(0, Math.floor(Math.pow(Math.max(0, (f - t0) / (t1 - t0)), 1 / 0.8) * N))), b = this.blocks[i];
      this.person("h", HERO, [0, H, 0], Math.atan2(b.p[0], b.p[2]), f < T.key ? "carry" : "cheer", f * 0.3, { face: "grin", held: f < T.key ? "ice" : undefined });
      this.person("w", WIFE, [0, H, R + 1.4 + 0.6 * Math.sin(f * 0.03)], PI, "carry", f * 0.35, { face: "calm", held: "ice" }); return; }
    if (f < T.down) { this.person("h", HERO, [0.05, H, 0.9], PI / 2, "shock", f * 0.3, { face: "o" }); this.person("k", KID, [-0.5, H + 0.55, -1.2], PI / 2, "sit", f * 0.3, { face: "o" }); return; }
    if (f < T.sinks) { this.person("h", HERO, [0, 0.2 + (H - 0.2) * (1 - E(f, T.down + 10, T.sinks - 6)), R + 2.0], PI, "dig", f * 0.4, { held: "shovel", face: "frown" }); return; }
    if (f < T.hits) { this.person("k", KID, [-0.6, H + 0.55, -1.75], PI / 2, "sit", f * 0.3, { face: "grin" }); this.person("w", WIFE, [-0.8, H + 0.55, -1.15], PI / 2, "sit", f * 0.3 + 1, { face: "calm" });
      this.person("h", HERO, [-0.1, H + 0.55, -1.0], PI / 2, f >= T.lamp && f < T.ice ? "stir" : "sit", f * 0.3 + 2, { face: "grin" }); return; }
    if (f < T.inside) return;
    const off = E(f, T.inside + 20, T.inside + 34);
    this.person("h", HERO, [-0.1, H + 0.55, -1.0], PI / 2, "sit", f * 0.25, { face: "grin" });
    this.person("w", WIFE, [-0.8, H + 0.55, -1.15], PI / 2, "sit", f * 0.3 + 1, { face: "grin" }); this.person("k", KID, [-0.6, H + 0.55, -1.75], PI / 2, "sit", f * 0.3 + 3, { face: "grin" });
    if (off > 0) { const mm = M("#5a3a20", 1); while (this.mittDrop.length < 2) { const m = mesh(new THREE.SphereGeometry(0.075, 10, 8), mm, [0, 0, 0]); m.scale.set(0.9, 1.25, 0.9); this.root.add(m); this.mittDrop.push(m); }
      this.mittDrop.forEach((m, k) => { m.visible = true; m.position.set(0.15 + 0.2 * off, H + 0.6 + 0.7 * (1 - off) + 0.4 * Math.sin(PI * off), -0.75 + (k ? 0.25 : -0.1) * off); }); }
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(pos[0] - 26, Math.max(pos[1], 0) + 12, pos[2] - 12); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.mittDrop.forEach((m) => { if (this.frameF < T.inside + 20) m.visible = false; }); this.dof.render(r, this.scene, cam, this.focus); }
}
void cyl; void hash; void n1;
