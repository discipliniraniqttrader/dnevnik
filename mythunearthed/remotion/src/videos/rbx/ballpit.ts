// rbx "In this town, everybody digs for one diamond" (22.12.2026), v3 look (approved stills): first-person kid narrator (Theo), an ocean of
// ball-pit balls hiding one diamond; gags (Mr. Hobbs, Doris the sheep bank, gear, Gary + the bulldozer, grandpa's clap, a pasta strainer);
// the whole town digs; one ball left: nothing; the "lollipop" little sister Ivy held since shot 1 is the diamond (replay with a ring).
// Player-camera shots (wide, above head height, 2+ people), slow travelling moves. Original story and characters, no logos or game assets.
import * as THREE from "three";
import words from "../../../data/rbx_ball_pit_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { FACE_STYLE, avatar2, PLAYER2, SKIN, grassMat, softClouds, RbxStage, pose, setFace, P, GOLD, box, mk, shot, Av, Pose, Expr, E, cl, lerp, hash, mixO, camOf, V3, Cam } from "./rbxkit";

export const BPW = words.words as Word[];
export const BP_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(BPW, BP_FRAMES);
export const BP_KEYS = ["town", "ocean", "balls", "diamond", "fist", "bottom", "hobbs", "eleven", "fifty-three", "sock", "theo", "everybody", "sheep", "doris", "two", "four", "gear", "gary", "bulldozer", "monday", "thursday", "grandpa", "claps", "strainer", "ivy", "lollipop", "saturday", "three", "hundred", "twelve", "pool", "puddle", "one", "mayor", "nothing", "fainted", "pink", "shiny", "first", "shot", "owns", "see"];

const M: V3 = [0, 0, -36], MR = 26, MH = 15;
const HOME: V3 = [4, 0, 50], IVY0: V3 = [6.4, 0, 50.8], CENTER: V3 = [0, 0, -20], THEO_END: V3 = [3.6, 0, -13.4], IVY_END: V3 = [1.2, 0, -16.2];
const SCH: V3 = [44, 0, 34];
const OLD: V3 = [-9, 0, -8], SHEEP: V3 = [70, 0, 10], GRAN: V3 = [-14, 0, 4], STAND: V3 = [-80, 0, 2], SQ: V3 = [0, 0, 18];
const COLS = ["#ff3b3b", "#ffd21e", "#2a8af0", "#3ac04a", "#ff7ac0", "#ff8a1e", "#8a4ad8"];

// a brilliant-cut diamond: 8-sided table + crown + pavilion, flat facets in 4 pinks with white highlight facets (unlit, so it never reads as a lamp)
const diamondGeo = () => { const pts: THREE.Vector3[] = [], N = 8, tri: number[][] = [];
  const ring = (r: number, y: number, o = 0) => Array.from({ length: N }, (_, i) => new THREE.Vector3(r * Math.cos((i + o) / N * Math.PI * 2), y, r * Math.sin((i + o) / N * Math.PI * 2)));
  const T0 = ring(0.24, 0.18), G = ring(0.42, 0.0, 0.5), tip = new THREE.Vector3(0, -0.5, 0), top = new THREE.Vector3(0, 0.18, 0);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri.push([0, i, j]); tri.push([1, i, j]); tri.push([2, i, j]); tri.push([3, i, j]); }
  const pos: number[] = [], col: number[] = []; const pinks = ["#ff4fa8", "#ff7ac0", "#ffa8d8", "#e0307e"].map((c) => new THREE.Color(c)), wh = new THREE.Color("#ffffff"); let k = 0;
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, cc: THREE.Color) => { for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); col.push(cc.r, cc.g, cc.b); } };
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, pick = () => (hash(k++ * 3.1) > 0.82 ? wh : pinks[Math.floor(hash(k * 7.7) * 4)]);
    push(top, T0[j], T0[i], i % 3 === 0 ? wh : pinks[2]); push(T0[i], T0[j], G[i], pick()); push(T0[j], G[(i + 1) % N], G[i], pick()); push(G[i], G[(i + 1) % N], tip, pinks[(i % 2) * 3]); push(G[i], tip, G[(i + 1) % N], pinks[0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
const sheep = () => { const g = new THREE.Group(); const w = P("#f6f4ee", 0.9), dk = P("#2a2420", 0.5);
  mk(box(1.9, 1.5, 3.0), w, [0, 2.0, 0], g); for (let i = 0; i < 22; i++) mk(new THREE.SphereGeometry(0.42 + 0.15 * hash(i), 10, 8), w, [(hash(i) - 0.5) * 1.9, 2.0 + (hash(i + 1) - 0.2) * 1.0, (hash(i + 2) - 0.5) * 3], g);
  for (const [x, z] of [[-0.6, 1], [0.6, 1], [-0.6, -1], [0.6, -1]]) mk(box(0.4, 1.3, 0.4), dk, [x, 0.65, z], g);
  mk(box(1.0, 1.1, 1.1), dk, [0, 3.0, 1.75], g); for (const x of [-0.3, 0.3]) { mk(box(0.22, 0.26, 0.05), P("#fff", 0.3), [x, 3.15, 2.31], g); mk(box(0.1, 0.12, 0.06), P("#111", 0.3), [x, 3.12, 2.34], g); mk(box(0.5, 0.2, 0.25), dk, [x * 2.3, 3.3, 1.6], g); }
  for (let i = 0; i < 5; i++) mk(new THREE.SphereGeometry(0.3, 10, 8), w, [(i - 2) * 0.22, 3.65, 1.7], g);
  const ch = mk(new THREE.TorusGeometry(0.72, 0.09, 8, 28), GOLD(), [0, 2.55, 1.45], g); ch.rotation.x = 1.0; return g; };

export class BallPitStage extends RbxStage {
  T = { s0: 0, check: sw(13, "check"), rakeW: sw(18, "rake"), blowW: sw(18, "leaf"), theoW: sw(10, "theo"), dinner: sw(11, "after"), xmas: sw(11, "even"), satW: sw(29, "town"), ocean: sw(0, "hidden"), nine: sw(0, "nine"), somewhere: sw(0, "balls"), diamond: s(1) - 12, bottomW: sw(3, "bottom"), fist: s(1), worth: s(2), bottom: s(3), guy: s(4), hobbs: s(5), dive: s(7), age: s(8), sock: s(9), theo: s(10), every: sw(10, "everybody"), sched: s(11),
    how: s(12), grab: s(13), throw: sw(13, "throw"), doris: s(14), coins: s(15), houses: s(16), gear: s(17), list: s(18), gary: s(19), monday: s(20), thurs: s(21), never: s(22),
    gran: s(23), clap: s(24), me: s(25), strain: s(26), ivy: s(27), lolli: s(28), sat: s(29), people: s(30), swarm: s(31), garyback: s(32), living: s(33), pool: s(34), puddle: s(35),
    one: s(36), held: sw(41, "held"), mayor: s(37), nothing: s(38), notone: s(39), faint: s(40), walk: s(41), wasnt: s(42), pink: s(43), found: s(44), replay: s(45), owns: s(46), see: s(47), end: BP_FRAMES };
  mtn = new THREE.Group(); balls!: THREE.InstancedMesh; fly!: THREE.InstancedMesh; tmp = new THREE.Object3D(); ballM: THREE.MeshPhysicalMaterial;
  theo: Av; ivy: Av; old: Av; gran: Av; mayor: Av; gary: Av; feeder: Av; crowd: Av[] = []; sheep: THREE.Group; ring: THREE.Mesh; gem!: THREE.Mesh; lolli = new THREE.Group();
  lastBall!: THREE.Mesh; rim: THREE.Object3D[] = []; dozer = new THREE.Group(); strainer = new THREE.Group(); sock!: THREE.Mesh; crown = new THREE.Group(); houses4 = new THREE.Group();
  constructor() {
    super(); FACE_STYLE.v3 = true; const T = this.T; this.end = BP_FRAMES; const R = this.root;
    this.ground = mk(box(500, 1, 500), grassMat(160), [0, -0.5, 0], R); this.ground.receiveShadow = true;
    this.blockClouds.forEach((c) => (c.visible = false)); softClouds(this.scene);
    this.skyMat.uniforms.top.value.set("#1f6fe0"); this.sky0.top.set("#1f6fe0"); this.sky0.hor.set("#cfe8ff"); this.sun.intensity = this.base.sun = 3.2;
    this.ballM = new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    // ---- the ocean of balls (a wide dome) inside a low padded rim ----
    this.mtn.position.set(...M); R.add(this.mtn); const c = new THREE.Color(); const PTS: V3[] = [];
    for (let gx = -MR; gx <= MR; gx += 1.12) for (let gz = -MR; gz <= MR; gz += 1.12) { const jx = gx + 0.3 * (hash(gx * 3 + gz) - 0.5), jz = gz + 0.3 * (hash(gz * 5 - gx) - 0.5), r = Math.hypot(jx, jz); if (r > MR + 0.3) continue;
      const top = MH * Math.sqrt(Math.max(0, 1 - (Math.min(r, MR) / MR) ** 2)); for (let y = Math.max(0.6, top); y >= Math.max(0.6, top - 3.2) - 0.01; y -= 1.05) PTS.push([jx, y + 0.25 * hash(jx + jz * 7 + y), jz]); }
    const N = PTS.length;
    this.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 14, 10), this.ballM, N); this.balls.castShadow = true; this.balls.receiveShadow = true; this.mtn.add(this.balls);
    for (let i = 0; i < N; i++) {
      this.tmp.position.set(...PTS[i]); this.tmp.rotation.set(0, 0, 0); this.tmp.scale.setScalar(1); this.tmp.updateMatrix();
      this.balls.setMatrixAt(i, this.tmp.matrix); this.balls.setColorAt(i, c.set(COLS[Math.floor(hash(i * 9.9) * COLS.length)])); }
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; const p = mk(box(3.6, 1.4, 1.2), P(i % 2 ? "#2a8af0" : "#ff3b3b", 0.5), [M[0] + (MR + 0.6) * Math.cos(a), 0.7, M[2] + (MR + 0.6) * Math.sin(a)], R); p.rotation.y = -a + Math.PI / 2; this.rim.push(p); }
    this.fly = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 12, 8), this.ballM, 160); this.fly.castShadow = true; R.add(this.fly);
    for (let i = 0; i < 160; i++) this.fly.setColorAt(i, c.set(COLS[i % COLS.length]));
    // scattered balls + grass tufts on the lawn
    { const sc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 12, 8), this.ballM, 220); const tu = new THREE.InstancedMesh(new THREE.ConeGeometry(0.18, 0.7, 4), P("#4aa83a", 0.8), 900);
      for (let i = 0; i < 220; i++) { const a = hash(i * 1.3) * 6.283, r = 6 + 36 * Math.sqrt(hash(i * 2.9)); this.tmp.position.set(Math.cos(a) * r, 0.6, -10 + Math.sin(a) * r * 0.7); this.tmp.updateMatrix(); sc.setMatrixAt(i, this.tmp.matrix); sc.setColorAt(i, c.set(COLS[i % COLS.length])); }
      for (let i = 0; i < 900; i++) { this.tmp.position.set((hash(i * 3.7) - 0.5) * 90, 0.3, (hash(i * 5.1) - 0.5) * 70 - 5); this.tmp.rotation.set((hash(i) - 0.5) * 0.4, hash(i + 1) * 3, (hash(i + 2) - 0.5) * 0.4); this.tmp.scale.setScalar(0.6 + 0.8 * hash(i + 3)); this.tmp.updateMatrix(); tu.setMatrixAt(i, this.tmp.matrix); }
      this.tmp.rotation.set(0, 0, 0); this.tmp.scale.setScalar(1); sc.castShadow = true; R.add(sc, tu); this.tufts = tu; }

    // ================= places (owner: a big world, one place per act) =================
    const WALL = ["#f4e0b0", "#b0d8ff", "#ffc8a8", "#d8f0c0", "#f8f8f0", "#e8c8f0", "#c8a0e8", "#ffd88a"], ROOF = ["#d8342a", "#3a6ad8", "#5a3a2a", "#2a8a5a", "#8a3ad8"];
    const house = (x: number, z: number, ry: number, i: number, big = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.root.add(g); const w = (8 + 3 * hash(i * 1.7)) * big, h = (6 + 5 * hash(i * 2.3)) * big, two = h > 8;
      mk(box(w, h, 9), P(WALL[i % WALL.length]), [0, h / 2, 0], g); const rf = mk(new THREE.ConeGeometry(w * 0.76, 3.6, 4).rotateY(Math.PI / 4), P(ROOF[i % ROOF.length]), [0, h + 1.8, 0], g); rf.scale.z = 0.9;
      mk(box(1.8, 3, 0.3), P(["#7a3e16", "#2a5ad0", "#d8342a"][i % 3]), [0, 1.5, 4.55], g); for (const dx of [-w * 0.3, w * 0.3]) for (const y of two ? [2.4, h - 2.2] : [h * 0.55]) { mk(box(1.6, 1.5, 0.25), P("#9ad8ff", 0.1), [dx, y, 4.55], g); mk(box(2.0, 0.2, 0.35), P("#ffffff"), [dx, y - 0.85, 4.6], g); }
      mk(box(w + 0.4, 0.4, 9.4), P("#ffffff"), [0, h, 0], g); if (i % 3 === 0) mk(box(1.2, 2.6, 1.2), P("#9a5a3a"), [w * 0.25, h + 2.2, -1], g); return g; };
    const tree = (x: number, z: number, k = 1) => { mk(box(0.7 * k, 2.6 * k, 0.7 * k), P("#7a4a22"), [x, 1.3 * k, z], R); mk(new THREE.IcosahedronGeometry(2.1 * k, 0), P(hash(x + z) > 0.5 ? "#3aa84a" : "#2a9a3a"), [x, 4 * k, z], R); };
    // -- Theo's street (z 28..120): road, sidewalks, houses both sides, Theo's house --
    mk(box(12, 0.06, 110), P("#4a4a52"), [0, 0.03, 80], R); for (let z = 28; z < 134; z += 6) mk(box(0.4, 0.07, 3), P("#ffffff"), [0, 0.05, z], R);
    for (const sx of [-1, 1]) { mk(box(4, 0.3, 110), P("#d8d8d0"), [sx * 8, 0.15, 80], R); for (let k = 0; k < 8; k++) { const z = 34 + k * 13; house(sx * 20, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, k * 2 + (sx > 0 ? 1 : 0)); tree(sx * 11.5, z + 6, 0.9);
        mk(new THREE.CylinderGeometry(0.12, 0.16, 5.5, 8), P("#3a3a44"), [sx * 10.5, 2.75, z], R); mk(box(0.6, 0.5, 0.6), P("#fff6c0", 0.5, 0.6), [sx * 10.5, 5.6, z], R); } }
    { const th = house(-20, 47, Math.PI / 2, 3, 1.1); mk(box(0.6, 1.2, 0.6), P("#2a6ad8"), [-12, 0.6, 52], R); mk(box(1.0, 0.7, 0.8), P("#2a6ad8"), [-12, 1.5, 52], R); for (let i = 0; i < 9; i++) mk(box(0.18, 1.1, 0.14), P("#ffffff"), [-11.2, 0.55, 42 + i * 1.3], R); th.name = "theoHouse"; }
    // -- the town square (SQ): plaza tiles, fountain, a sheep statue, bunting --
    { const c2 = document.createElement("canvas"); c2.width = c2.height = 128; const g = c2.getContext("2d")!; g.fillStyle = "#c8b89a"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#e0d2b4"; g.fillRect(3, 3, 58, 58); g.fillRect(67, 67, 58, 58); g.fillStyle = "#d6c6a6"; g.fillRect(67, 3, 58, 58); g.fillRect(3, 67, 58, 58);
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(18, 10); const pl = new THREE.Mesh(new THREE.BoxGeometry(44, 0.1, 22), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(SQ[0], 0.05, SQ[2]); pl.receiveShadow = true; R.add(pl); }
    mk(new THREE.CylinderGeometry(3.4, 3.6, 1, 24), P("#9ab0c8"), [SQ[0] - 14, 0.5, SQ[2] + 4], R); mk(new THREE.CylinderGeometry(3.0, 3.0, 0.2, 24), P("#4aa8f0", 0.2), [SQ[0] - 14, 1.0, SQ[2] + 4], R); mk(new THREE.CylinderGeometry(0.4, 0.6, 3, 12), P("#9ab0c8"), [SQ[0] - 14, 2.4, SQ[2] + 4], R);
    { const stt = sheep(); stt.scale.setScalar(0.8); stt.position.set(SQ[0] + 15, 1.6, SQ[2] + 5); stt.rotation.y = -0.5; R.add(stt); stt.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.material = P("#d8b03a"); }); mk(box(4, 1.6, 5), P("#a8a8b0"), [SQ[0] + 15, 0.8, SQ[2] + 5], R); }
    for (const [x, z] of [[-21, 8], [21, 8], [-21, 28], [21, 28]]) mk(new THREE.CylinderGeometry(0.18, 0.18, 7, 8), P("#ffffff"), [SQ[0] + x * 0.95, 3.5, z], R);
    for (let i = 0; i < 24; i++) { const u = i / 23, x = lerp(-20, 20, u), y = 6.6 - 1.4 * Math.sin(Math.PI * u); const fl3 = mk(new THREE.ConeGeometry(0.45, 0.9, 3), P(COLS[i % 7]), [x, y + 0.6, 8], R); fl3.rotation.x = Math.PI; fl3.scale.z = 0.12; }
    // -- Doris's bank: a big columned building behind her coin pile --
    { const g = new THREE.Group(); g.position.set(SHEEP[0] + 2, 0, SHEEP[2] - 16); g.rotation.y = -0.3; R.add(g); mk(box(34, 1.2, 14), P("#e8e4dc"), [0, 0.6, 3], g); mk(box(30, 2, 3), P("#e8e4dc"), [0, 0.4, 10], g);
      mk(box(30, 16, 12), P("#f4f0e6"), [0, 8.6, -2], g); for (let k = 0; k < 8; k++) mk(new THREE.CylinderGeometry(0.8, 0.9, 14, 12), P("#ffffff"), [-13 + k * (26 / 7), 8.2, 5.6], g);
      mk(box(32, 1.2, 14), P("#ffffff"), [0, 15.8, 0], g); const ped = mk(new THREE.CylinderGeometry(0.01, 17, 5, 3, 1).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), P("#f4f0e6"), [0, 18.8, 0], g); ped.scale.set(1, 1, 0.5);
      mk(box(5, 8, 0.4), P("#7a3e16"), [0, 5.2, 4.3], g); const c2 = document.createElement("canvas"); c2.width = 1024; c2.height = 160; const gg = c2.getContext("2d")!; gg.fillStyle = "#1a3a8a"; gg.fillRect(0, 0, 1024, 160); gg.fillStyle = "#ffd21e"; gg.font = "900 110px Arial Black, Arial"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("DORIS BANK", 512, 86);
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.1), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(0, 13.6, 6.5); g.add(pl); }
    for (let i = 0; i < 6; i++) house(SHEEP[0] + 34 + 14 * (i % 2), SHEEP[2] - 30 + i * 12, -Math.PI / 2, i + 20, 1.2);
    // -- the gear shop: an open-front interior (floor, three walls, shelves of gear) --
    { const g = new THREE.Group(); g.position.set(STAND[0], 0, STAND[2] - 3); R.add(g); const fl5 = mk(box(26, 0.3, 18), P("#c89a5a"), [0, 0.15, 0], g); fl5.receiveShadow = true;
      mk(box(26, 10, 0.6), P("#7ac0b0"), [0, 5, -9], g); for (const sx of [-1, 1]) mk(box(0.6, 10, 18), P("#7ac0b0"), [sx * 13, 5, 0], g); mk(box(26, 1.2, 0.8), P("#ffffff"), [0, 10.2, -9], g);
      for (let row = 0; row < 3; row++) for (const sx of [-1, 1]) { const sh2 = new THREE.Group(); sh2.position.set(sx * 7, 0, -8); g.add(sh2); mk(box(9, 0.25, 1.6), P("#8a5a2a"), [0, 1.6 + row * 2.4, 0], sh2);
        for (let k = 0; k < 4; k++) { const x = -3.3 + k * 2.2, y = 2.0 + row * 2.4, kind = (k + row + (sx > 0 ? 1 : 0)) % 3;
          if (kind === 0) { mk(new THREE.TorusGeometry(0.5, 0.07, 8, 18).rotateX(Math.PI / 2), P(COLS[(k + row) % 7]), [x, y + 0.2, 0.2], sh2); mk(box(0.08, 0.08, 1.4), P("#c8a060"), [x, y + 0.2, 0.9], sh2); }
          else if (kind === 1) { mk(box(0.7, 0.6, 0.9), P(["#ff7a1a", "#3a7ae8", "#e83a3a"][row]), [x, y + 0.3, 0], sh2); mk(new THREE.CylinderGeometry(0.12, 0.16, 1.0, 10).rotateX(Math.PI / 2), P("#8a8a90"), [x, y + 0.25, 0.8], sh2); }
          else { mk(box(0.08, 1.6, 0.08), P("#c8a060"), [x, y + 0.8, 0], sh2); mk(box(0.9, 0.12, 0.12), P("#555"), [x, y + 1.6, 0], sh2); } } }
      const c2 = document.createElement("canvas"); c2.width = 1024; c2.height = 200; const gg = c2.getContext("2d")!; gg.fillStyle = "#e83a3a"; gg.fillRect(0, 0, 1024, 200); gg.fillStyle = "#fff"; gg.font = "900 130px Arial Black, Arial"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("GEAR SHOP", 512, 108);
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(0, 8.6, -8.6); g.add(pl);
      for (let i = 0; i < 3; i++) { const a = avatar2(PLAYER2(40 + i)); a.position.set(-8 + i * 7, 0, -4 + 2 * (i % 2)); a.rotation.y = Math.PI * (i % 2 ? 0.8 : 0.2); g.add(a); this.shoppers.push(a); } }
    for (let i = 0; i < 6; i++) house(STAND[0] - 8 + i * 13 - 30, STAND[2] - 28, 0, i + 30, 1.1);
    // -- the far world: a ball "sea" behind the pit, hills and a skyline --
    { const c2 = document.createElement("canvas"); c2.width = c2.height = 256; const g = c2.getContext("2d")!; g.fillStyle = "#ff8ac0"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 64; i++) { g.fillStyle = COLS[i % 7]; const x = (i % 8) * 32 + 16, y = Math.floor(i / 8) * 32 + 16; g.beginPath(); g.arc(x + (Math.floor(i / 8) % 2) * 8, y, 15, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(x - 5 + (Math.floor(i / 8) % 2) * 8, y - 5, 4, 0, 7); g.fill(); }
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(90, 24);
      const sea = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ map: tx })); sea.scale.set(170, 38, 120); sea.position.set(0, -2, -175); R.add(sea); this.sea = sea; }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = 330; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), P(i % 2 ? "#5ab84a" : "#4aa840")); h.scale.set(70 + 40 * hash(i), 26 + 20 * hash(i + 1), 60); h.position.set(r * Math.sin(a), -1, r * Math.cos(a)); R.add(h); }
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2 + 0.05, r = 230 + 20 * hash(i); const w = 10 + 10 * hash(i * 2), h = 8 + 26 * hash(i * 3); mk(box(w, h, w), P(WALL[i % WALL.length]), [r * Math.sin(a), h / 2, r * Math.cos(a)], R); }
    // -- the school (red brick, clock, sign) beside the square --
    { const g = new THREE.Group(); g.position.set(SCH[0], 0, SCH[2] - 10); R.add(g); mk(box(30, 11, 12), P("#c0482a"), [0, 5.5, 0], g); mk(box(31, 1, 13), P("#ffffff"), [0, 11.2, 0], g); mk(box(8, 6, 10), P("#c0482a"), [0, 14.5, 0], g);
      mk(new THREE.ConeGeometry(6.5, 4, 4).rotateY(Math.PI / 4), P("#3a3a44"), [0, 19.5, 0], g); mk(new THREE.CylinderGeometry(1.6, 1.6, 0.3, 24).rotateX(Math.PI / 2), P("#ffffff"), [0, 14.5, 5.1], g); mk(box(0.15, 1.2, 0.1), P("#111"), [0, 14.9, 5.3], g); mk(box(0.9, 0.15, 0.1), P("#111"), [0.35, 14.5, 5.3], g);
      for (let k = 0; k < 6; k++) for (const y of [3, 7.6]) mk(box(2.4, 2, 0.3), P("#9ad8ff", 0.1), [-12 + k * 4.8, y, 6.1], g); mk(box(4, 4.2, 0.4), P("#2a5ad0"), [0, 2.1, 6.1], g);
      const c2 = document.createElement("canvas"); c2.width = 1024; c2.height = 180; const gg = c2.getContext("2d")!; gg.fillStyle = "#1a5a2a"; gg.fillRect(0, 0, 1024, 180); gg.fillStyle = "#fff"; gg.font = "900 120px Arial Black, Arial"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("SCHOOL", 512, 96);
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.1), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(0, 9.6, 6.2); g.add(pl);
      mk(box(40, 0.1, 14), P("#9a9aa0"), [0, 0.05, 13], g); }
    for (let i = 0; i < 6; i++) { const a = avatar2(PLAYER2(50 + i)); a.scale.setScalar(0.8); R.add(a); this.kids.push(a); }
    { const hat = new THREE.Group(); mk(new THREE.ConeGeometry(1.1, 2.2, 16), P("#e02a2a"), [0, 1.1, 0], hat); mk(new THREE.TorusGeometry(1.05, 0.3, 8, 20).rotateX(Math.PI / 2), P("#ffffff"), [0, 0, 0], hat); mk(new THREE.SphereGeometry(0.35, 10, 8), P("#ffffff"), [0.3, 2.2, 0], hat);
      hat.position.set(SQ[0] + 15 - 0.67, 4.45, SQ[2] + 5 + 1.23); hat.scale.setScalar(0.45); hat.rotation.z = -0.25; R.add(hat); this.xhat = hat; }
    // ---- town ring + edge props (owner: more background detail; flat style) ----
    { const okAt = (x: number, z: number, r = 4) => [OLD, SHEEP, STAND, GRAN, HOME, IVY0, CENTER, [12, 0, -10] as V3, [7, 0, -15] as V3].every((q) => Math.hypot(x - q[0], z - q[2]) > r);
      const wall = ["#f4e0b0", "#b0d8ff", "#ffc8a8", "#d8f0c0", "#f8f8f0", "#e8c8f0"], roof = ["#d8342a", "#3a6ad8", "#5a3a2a", "#2a8a5a"];
      for (let i = 0; i < 26; i++) { const a = Math.PI * (0.55 + 0.9 * (i / 25)) * (i % 2 ? 1 : -1) + Math.PI, r = 50 + 8 * hash(i * 1.9); const x = M[0] + r * Math.sin(a), z = M[2] + r * Math.cos(a); if (z > 0) continue;
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a + Math.PI; R.add(g); const w = 7 + 3 * hash(i), h = 5 + 4 * hash(i + 3), shop = i % 4 === 0;
        mk(box(w, h, 7), P(wall[i % 6]), [0, h / 2, 0], g); mk(new THREE.ConeGeometry(w * 0.78, 3, 4).rotateY(Math.PI / 4), P(roof[i % 4]), [0, h + 1.5, 0], g).scale.z = 0.75;
        mk(box(1.6, 2.8, 0.2), P("#6a4022"), [0, 1.4, 3.55], g); for (const dx of [-w * 0.3, w * 0.3]) mk(box(1.4, 1.3, 0.2), P("#9ad8ff", 0.1), [dx, h * 0.62, 3.55], g);
        if (shop) { mk(box(w, 0.25, 1.8), P(i % 8 ? "#ff5a5a" : "#3ac0ff"), [0, 3.2, 4.4], g); mk(box(w * 0.7, 1.1, 0.25), P("#ffffff"), [0, h - 0.6, 3.6], g); } }
      // white picket fence segments, trees, lamps
      for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2, r = 31.5, x = M[0] + r * Math.sin(a), z = M[2] + r * Math.cos(a); if (z > -3 || !okAt(x, z, 3.2)) continue;
        const f2 = mk(box(2.6, 0.18, 0.12), P("#ffffff"), [x, 0.9, z], R); f2.rotation.y = a + Math.PI / 2; for (const d of [-1, 0, 1]) { const pst = mk(box(0.22, 1.4, 0.14), P("#ffffff"), [x + d * 0.9 * Math.cos(a), 0.7, z - d * 0.9 * Math.sin(a)], R); pst.rotation.y = a + Math.PI / 2; } }
      for (let i = 0; i < 40; i++) { const a = hash(i * 4.4) * Math.PI * 2, r = 35 + 12 * hash(i * 2.1), x = M[0] + r * Math.sin(a), z = M[2] + r * Math.cos(a); if (z > 2 || !okAt(x, z, 5)) continue; const k = 0.8 + 0.6 * hash(i);
        mk(box(0.6 * k, 2.4 * k, 0.6 * k), P("#7a4a22"), [x, 1.2 * k, z], R); mk(new THREE.IcosahedronGeometry(1.9 * k, 0), P(i % 3 ? "#3aa84a" : "#2a8a3a"), [x, 3.6 * k, z], R); }
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.1, r = 29.5, x = M[0] + r * Math.sin(a), z = M[2] + r * Math.cos(a); if (z > -4 || !okAt(x, z, 3)) continue;
        this.lamps.push(mk(new THREE.CylinderGeometry(0.12, 0.16, 5.5, 8), P("#3a3a44"), [x, 2.75, z], R), mk(box(0.6, 0.5, 0.6), P("#fff6c0", 0.5, 0.6), [x, 5.6, z], R)); }
      // parked cars
      for (let i = 0; i < 9; i++) { const x = i % 2 ? 6.8 : -6.8, z = 34 + i * 9 + 2 * hash(i + 1); if (!okAt(x, z, 5)) continue; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = 0; R.add(g); const cc = ["#e83a3a", "#3a7ae8", "#f4c21e", "#f4f4f4", "#3ab05a"][i % 5];
        mk(box(2.2, 1.0, 4.2), P(cc), [0, 0.9, 0], g); mk(box(1.9, 0.9, 2.2), P(cc), [0, 1.85, -0.2], g); mk(box(1.95, 0.7, 2.0), P("#9ad8ff", 0.1), [0, 1.85, -0.2], g); for (const [wx, wz] of [[-1.1, 1.3], [1.1, 1.3], [-1.1, -1.3], [1.1, -1.3]]) mk(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 12).rotateZ(Math.PI / 2), P("#222"), [wx, 0.45, wz], g); }
      // water tower
      { const g = new THREE.Group(); g.position.set(-34, 0, -78); R.add(g); for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) mk(box(0.5, 16, 0.5), P("#8a8a90"), [x, 8, z], g);
        mk(new THREE.CylinderGeometry(4.6, 4.6, 6, 20), P("#7ac0f0"), [0, 19, 0], g); mk(new THREE.ConeGeometry(5, 2.4, 20), P("#e83a3a"), [0, 23.2, 0], g); }
      // signs (original text only)
      const sign = (txt: string, bg: string, p: V3, ry: number, w = 6) => { const c2 = document.createElement("canvas"); c2.width = 512; c2.height = 160; const g = c2.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.fillStyle = "#fff"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 84);
        const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.31), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(...p); pl.rotation.y = ry; R.add(pl); const grp = [pl as THREE.Object3D];
        for (const d of [-w * 0.35, w * 0.35]) grp.push(mk(box(0.2, p[1], 0.2), P("#7a4a22"), [p[0] + d * Math.cos(ry), p[1] / 2, p[2] - d * Math.sin(ry) - 0.1], R)); this.signs.set(txt, grp); };
      sign("DIG HERE!", "#e83a3a", [-19, 4.2, -10], 0.6);  sign("NO DIVING", "#3a6ad8", [14, 3.6, -9], -0.5, 5); 
      // edge props: buckets, ladders, ball piles, a lifeguard chair
      const bc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 12, 8), this.ballM, 260); let nb = 0; const cc2 = new THREE.Color();
      for (let i = 0; i < 22; i++) { const a = hash(i * 7.7) * Math.PI * 2, r = 28 + 2.5 * hash(i * 3.1), x = M[0] + r * Math.sin(a), z = M[2] + r * Math.cos(a); if (z > -2 || !okAt(x, z, 3.5)) continue;
        if (i % 3 === 0) { mk(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 14), P(COLS[i % 7]), [x, 0.45, z], R); }
        else if (i % 3 === 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, a, -0.35); R.add(g); for (const d of [-0.5, 0.5]) mk(box(0.14, 4.4, 0.14), P("#c89a5a"), [d, 2.1, 0], g); for (let k = 0; k < 7; k++) mk(box(1.0, 0.1, 0.1), P("#c89a5a"), [0, 0.5 + k * 0.6, 0], g); }
        else for (let k = 0; k < 10 && nb < 260; k++) { const lay = k < 6 ? 0 : k < 9 ? 1 : 2, an = k * 1.1; this.tmp.position.set(x + (lay < 2 ? Math.cos(an) * (1 - lay * 0.5) : 0), 0.6 + lay * 0.95, z + (lay < 2 ? Math.sin(an) * (1 - lay * 0.5) : 0)); this.tmp.updateMatrix(); bc.setMatrixAt(nb, this.tmp.matrix); bc.setColorAt(nb++, cc2.set(COLS[(k + i) % 7])); } }
      bc.count = nb; R.add(bc); this.piles = bc;
      { const g = new THREE.Group(); g.position.set(-16, 0, -12.5); g.rotation.y = 0.6; R.add(g); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) mk(box(0.18, 4.6, 0.18), P("#ffffff"), [x, 2.3, z], g);
        mk(box(1.9, 0.25, 1.9), P("#e83a3a"), [0, 4.6, 0], g); mk(box(1.9, 1.6, 0.2), P("#e83a3a"), [0, 5.4, -0.9], g); mk(box(2.6, 0.15, 2.6), P("#f4f4f4"), [0, 7.2, 0], g); mk(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), P("#ccc"), [0, 6.6, 0], g); } }
    // ---- walkers in the distance, balloons and birds (animated in pose) ----
    for (let i = 0; i < 8; i++) { const a = avatar2(PLAYER2(30 + i)); R.add(a); this.walkers.push(a); }
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); mk(new THREE.SphereGeometry(0.9, 14, 10), P(COLS[i % 7]), [0, 0, 0], g).scale.y = 1.2; mk(box(0.04, 3, 0.04), P("#eee"), [0, -2.4, 0], g); R.add(g); this.balloons.push(g); }
    for (let i = 0; i < 7; i++) { const g = new THREE.Group(); for (const s2 of [-1, 1]) { const w2 = mk(box(1.1, 0.08, 0.35), P("#2a2a30"), [s2 * 0.5, 0, 0], g); w2.name = "w"; } R.add(g); this.birds.push(g); }
    // ---- Doris the sheep: coin pile, four little houses (hers) ----
    mk(new THREE.CylinderGeometry(3.4, 4.2, 1.2, 28), GOLD(), [SHEEP[0], 0.6, SHEEP[2]], R);
    for (let i = 0; i < 24; i++) mk(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 16), GOLD(), [SHEEP[0] + 4.5 * Math.cos(i) * (0.8 + 0.4 * hash(i)), 0.06, SHEEP[2] + 4.5 * Math.sin(i) * (0.8 + 0.4 * hash(i))], R);
    this.sheep = sheep(); R.add(this.sheep);
    this.houses4.position.set(SHEEP[0] + 2, 0, SHEEP[2] - 9); R.add(this.houses4);
    for (let i = 0; i < 4; i++) { mk(box(3.4, 3, 3.4), P("#ffffff", 0.5), [(i - 1.5) * 4.2, 1.5, 0], this.houses4); mk(new THREE.ConeGeometry(2.7, 1.8, 4).rotateY(Math.PI / 4), P("#ff7ac0", 0.5), [(i - 1.5) * 4.2, 3.9, 0], this.houses4); }
    // ---- gear stand: net, rake, leaf blower ----
    const st = new THREE.Group(); st.position.set(...STAND); st.rotation.y = -0.4; R.add(st);
    mk(box(4.6, 0.3, 2), P("#a06a3a", 0.6), [0, 2.4, 0], st); for (const [x, z] of [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]]) mk(box(0.25, 2.4, 0.25), P("#7a4a22"), [x, 1.2, z], st);
    mk(new THREE.TorusGeometry(0.5, 0.06, 8, 20).rotateX(Math.PI / 2), P("#d8342a"), [-1.5, 2.62, -0.2], st); mk(box(0.08, 0.08, 1.6), P("#c8a060"), [-1.5, 2.62, 0.9], st);
    mk(box(0.08, 0.08, 1.8), P("#c8a060"), [0, 2.6, 0.2], st); mk(box(0.9, 0.1, 0.12), P("#555"), [0, 2.6, -0.7], st);
    mk(box(0.8, 0.7, 1.0), P("#ff7a1a", 0.4), [1.5, 2.9, -0.2], st); mk(new THREE.CylinderGeometry(0.15, 0.2, 1.4, 12).rotateX(Math.PI / 2), P("#8a8a90", 0.3), [1.5, 2.8, 0.9], st);
    // ---- bulldozer ----
    R.add(this.dozer); const yl = P("#ffc21e", 0.4);
    mk(box(3.6, 1.6, 4.6), yl, [0, 1.6, 0], this.dozer); mk(box(3.0, 2.2, 2.2), yl, [0, 3.5, -0.8], this.dozer); mk(box(2.6, 1.6, 0.1), P("#8ad8ff", 0.1, 0.2), [0, 3.7, 0.32], this.dozer);
    for (const x of [-2, 2]) mk(box(0.9, 1.3, 5.2), P("#222", 0.8), [x, 0.65, 0], this.dozer); mk(box(5.2, 1.8, 0.3), P("#9a9aa0", 0.3), [0, 1.2, 3.2], this.dozer);
    // ---- the last ball ----
    this.lastBall = mk(new THREE.SphereGeometry(0.62, 20, 14), P("#ff3b3b", 0.3), [...CENTER], R);
    // ---- cast ----
    this.theo = avatar2({ skin: SKIN[1], shirt: "#2a7ae0", print: "star", printCol: "#1a3a8a", pants: "#26324a", shoes: "#f4f4f4", hair: "spiky", hairCol: "#7a3e16" }); R.add(this.theo);
    this.theo.u.hand.add(this.strainer); mk(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#d0d4da", metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }), [0, -0.9, 0.3], this.strainer);
    mk(box(0.1, 0.7, 0.1), P("#d0d4da", 0.3), [0, -0.3, 0.1], this.strainer);
    this.ivy = avatar2({ skin: SKIN[1], shirt: "#ff7ac0", print: "stripe", printCol: "#ffffff", pants: "#8a4ad8", shoes: "#ffffff", hair: "bun", hairCol: "#7a3e16" }); this.ivy.scale.setScalar(0.72); R.add(this.ivy);
    this.ivy.u.hand.add(this.lolli); this.stick = mk(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), P("#ffffff", 0.4), [0, -0.6, 0], this.lolli);
    this.gem = mk(diamondGeo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0, -1.4, 0], this.lolli); this.gem.scale.setScalar(1.35); this.gem.rotation.x = Math.PI;
    this.gem2 = mk(diamondGeo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0.3, 13.0, -21], R); this.gem2.scale.setScalar(1.6);
    this.ivy.u.head.add(this.crown); { const gm = GOLD(); mk(new THREE.CylinderGeometry(0.6, 0.6, 0.36, 8, 1, true), gm, [0, 1.6, 0], this.crown); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mk(new THREE.ConeGeometry(0.12, 0.32, 4), gm, [0.58 * Math.sin(a), 1.92, 0.58 * Math.cos(a)], this.crown); } }
    this.old = avatar2({ skin: SKIN[0], shirt: "#c0502a", print: "pocket", printCol: "#7a2a10", pants: "#3a5ad0", shoes: "#4a2a10", hair: "short", hairCol: "#8a8a8a", beard: "#9a9a9a", hat: "cap", hatCol: "#2a6a3a" }); R.add(this.old);
    this.sock = mk(box(0.4, 0.9, 0.4), P("#d8342a", 0.7), [0, -0.5, 0], this.old.u.hand); mk(box(0.4, 0.3, 0.7), P("#d8342a", 0.7), [0, -0.95, 0.2], this.sock);
    this.gran = avatar2({ skin: SKIN[2], shirt: "#8a4ad8", print: "none", pants: "#5a3a22", shoes: "#2a1a10", hair: "short", hairCol: "#e8e8e8", glasses: true, beard: "#e8e8e8" }); R.add(this.gran);
    this.mayor = avatar2({ skin: SKIN[5], shirt: "#1a1a2a", print: "pocket", printCol: "#f4f4f4", pants: "#1a1a2a", shoes: "#111", hair: "short", hairCol: "#4a2a10", hat: "top" }); R.add(this.mayor);
    mk(box(0.12, 1.4, 1.3), P("#d81e2a"), [0, 3.4, 0.52], this.mayor.u.body).rotation.z = 0.7;
    this.gary = avatar2(PLAYER2(5, { hat: "hard", hatCol: "#ffb21e", hair: "short" })); R.add(this.gary);
    this.feeder = avatar2(PLAYER2(2)); R.add(this.feeder);
    for (let i = 0; i < 18; i++) { const a = avatar2(PLAYER2(i + 7)); R.add(a); this.crowd.push(a); }
    for (let k = 0; k < 2; k++) { const c = mk(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 18), GOLD(), [0, 0, 0], R); c.visible = false; this.coinMs.push(c); }
    this.crowd.forEach((a, i) => { const g = new THREE.Group(); if (i % 2) { mk(new THREE.TorusGeometry(0.55, 0.07, 8, 18).rotateX(Math.PI / 2), P(COLS[i % 7]), [0, -1.6, 0.4], g); mk(box(0.1, 1.8, 0.1), P("#c8a060"), [0, -0.7, 0.1], g); }
      else { mk(box(0.1, 2.0, 0.1), P("#c8a060"), [0, -0.8, 0.1], g); mk(box(1.1, 0.15, 0.15), P("#555"), [0, -1.8, 0.1], g); } a.u.hand.add(g); this.tools.push(g); });
    { const net = new THREE.Group(); mk(new THREE.TorusGeometry(0.55, 0.07, 8, 18).rotateX(Math.PI / 2), P("#e83a3a"), [0, -1.7, 0.3], net); mk(box(0.1, 1.9, 0.1), P("#c8a060"), [0, -0.8, 0.1], net);
      const rake = new THREE.Group(); mk(box(0.1, 2.0, 0.1), P("#c8a060"), [0, -0.9, 0.1], rake); mk(box(1.1, 0.15, 0.15), P("#555"), [0, -1.9, 0.1], rake);
      const blow = new THREE.Group(); mk(box(0.8, 0.7, 1.0), P("#ff7a1a"), [0, -0.5, 0.2], blow); mk(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 10).rotateX(Math.PI / 2), P("#8a8a90"), [0, -0.5, 1.2], blow);
      this.theoItems = [net, rake, blow]; for (const g of this.theoItems) { this.theo.u.hand.add(g); g.visible = false; } }
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 10, 48), new THREE.MeshBasicMaterial({ color: "#ffe01e", depthTest: false, transparent: true })); this.ring.renderOrder = 20; R.add(this.ring);
    // ---- shots: player camera (wide, above head height, 2+ people), slow travelling moves (daz) ----
    const sh = (t: number, c: V3, d: number, el: number, az: number, fov = 56, push = 0.9, daz = 0) => shot(t, c, d, el, az, fov, Math.min(push, 0.8), daz || (hash(t) > 0.5 ? 7 : -7));
    this.cams = [
      // opening, rebuilt after the in-this-town skill rules: big readable face at frame 0, then pull back; a cut on every named thing
      sh(0, [HOME[0], 4.5, HOME[2]], 5.5, 8, 90, 45, 2.3, -14),         // Theo's face fills the frame, pulls back to show Ivy + the ocean
      sh(T.ocean, [0, 6, -30], 64, 26, 88, 58, 0.72, 12),               // drone in over the whole ocean of balls
      sh(T.nine, [0, 10.5, -16.5], 16, 26, 92, 60, 0.8, 12),               // player camera among the diggers ("9,000,000" sticker)
      sh(T.somewhere, [0, 12.5, -21], 22, 50, 96, 55, 0.65),             // down at the edge of the ocean: "at the bottom"
      sh(T.diamond, [0.3, 13.2, -21], 7.5, 45, 84, 42, 0.8),              // insert: a pink glint between the balls
      sh(T.fist, [HOME[0] + 0.9, 6.2, HOME[2]], 13, 6, 84, 42, 0.9),          // Theo holds up his fist: "THIS BIG"
      sh(T.worth, [0, 8, -20], 70, 14, 70, 56, 0.92, 30),              // the whole town around the pit (travel)
      sh(T.bottom, [0, 11, -17], 12, 26, 102, 58, 0.75, -8),           // the diggers, shocked: nobody touched the bottom ("???")
      sh(T.bottomW, [0, 12.6, -17.5], 9.5, 16, 96, 45, 0.85),               // punch-in on "bottom"
      sh(T.guy, [-9, 3, -8], 22, 14, 110, 56, 0.9, -12),               // see that guy?
      sh(T.hobbs, [OLD[0], 4.4, OLD[2]], 6.5, 8, 70, 40, 0.85),        // Mr. Hobbs, face close-up
      sh(T.dive, [-8.5, 5, -10], 18, 4, 105, 56, 0.9),                   // diving: balls fly
      sh(T.age, [-8, 3.8, -8], 13, 14, 100, 52, 0.88),                 // fifty-three
      sh(T.sock, [-8.8, 5.2, -7.8], 12, 10, 80, 54, 0.9),             // one sock
      sh(T.theo, [0, 3, 62], 46, 30, 90, 58, 0.85, 8),                  // high wide street establishing shot (HUSS-style)
      sh(T.theoW, [4, 3.4, 50], 15, 14, 92, 56, 0.9, 10),                // my name is Theo
      sh(T.every, [0, 4, -8], 32, 16, 85, 58, 0.92, 24),               // everybody digs (travel along the rim)
      sh(T.sched, [SCH[0], 4, SCH[2] + 6], 26, 14, 90, 58, 0.85, 10),   // before school: kids run out of the school with nets
      sh(T.dinner, [0, 3, 80], 30, 22, 100, 56, 0.85, -10),             // after dinner: down the street, families with buckets
      sh(T.xmas, [SQ[0] + 14.4, 4, SQ[2] + 6], 11, 18, 75, 48, 0.85),     // even on Christmas: santa hat on the sheep statue
      sh(T.how, [5, 3.4, 49], 15, 15, 66, 56, 0.9),                     // here's how it works
      sh(T.grab, [66.5, 3.5, 11], 18, 14, 95, 56, 0.9, 6),              // grab, check, throw to the sheep
      sh(T.doris, [69, 3.4, 11.5], 13, 10, 110, 52, 0.86),             // Doris
      sh(T.coins, [68, 3.6, 13], 15, 15, 100, 56, 0.9),                // two coins per ball
      sh(T.houses, [70, 4, 6], 22, 16, 70, 58, 0.9, 20),              // Doris owns four houses
      sh(T.gear, [-81, 3, 3], 16, 20, 60, 56, 0.9),                    // gear
      sh(T.list, [-80.5, 3.4, 3.5], 10, 8, 140, 52, 0.9),                  // net, rake, leaf blower
      sh(T.gary, [19, 2.5, -3], 20, 14, 40, 56, 0.9),                   // Gary's bulldozer
      sh(T.monday, [10, 4, -16], 24, 16, 120, 58, 0.9, -15),           // drove it in on Monday
      sh(T.thurs, [7, 7.5, -15], 18, 30, 80, 54, 0.86),                // found the bulldozer on Thursday
      sh(T.never, [7, 8, -15], 22, 30, 100, 54, 0.88),                // empty seat
      sh(T.gran, [-14, 3.4, 4], 15, 14, 150, 56, 0.9),                  // grandpa
      sh(T.clap, [-14, 3.2, 3], 18, 16, 70, 58, 0.9, 12),              // he claps, balls roll away
      sh(T.me, [0, 3, 60], 40, 28, 100, 58, 0.85, -8),                  // high street establishing shot, Theo by his house                      // and me?
      sh(T.strain, [5, 3.4, 50.3], 15, 18, 95, 52, 0.88),                // a pasta strainer
      sh(T.ivy, [5.6, 2.6, 50.6], 10, 14, 100, 52, 0.88),               // Ivy, four
      sh(T.lolli, [6.2, 2.2, 50.8], 8, 12, 120, 50, 0.88),              // her lollipop (the gem is right there)
      sh(T.sat, [0, 3, 18], 52, 32, 95, 58, 0.85, 10),                  // high wide over the square
      sh(T.satW, [0, 3.3, 14], 22, 14, 95, 58, 0.9),                    // enough
      sh(T.people, [0, 3, 10], 30, 18, 140, 58, 0.92, -20),            // 312 people at once
      sh(T.swarm, [0, 7, -26], 46, 14, 100, 56, 0.9, 20),              // the swarm
      sh(T.garyback, [0, 14, -23], 22, 30, 95, 52, 0.86),               // Gary pops out
      sh(T.living, [0, 14.5, -23], 15, 28, 80, 50, 0.85),
      sh(T.pool, [0, 6, -32], 52, 12, 90, 56, 0.92, 15),               // pool
      sh(T.puddle, [0, 3, -28], 34, 14, 70, 56, 0.9),                  // puddle
      sh(T.one, [0, 2, -20], 22, 12, 95, 54, 0.88),                    // one ball left
      sh(T.mayor, [-0.6, 2.8, -18.8], 13, 24, 165, 54, 0.9),           // the mayor picks it up
      sh(T.nothing, [0, 0.6, -20], 9, 82, 60, 46, 0.9),              // nothing underneath
      sh(T.notone, [0, 3, -19], 20, 18, 105, 58, 0.9, -10),            // not one diamond
      sh(T.faint, [-6, 2.5, -16.5], 12, 14, 120, 54, 0.88),            // Doris faints
      sh(T.walk, [1.5, 3, -16], 15, 14, 100, 56, 0.9),                 // Ivy walks over, holds it up
      // wasnt / pink / found: overridden (macro on the gem), replay: overridden
      sh(T.wasnt, [1.2, 3, -16], 4, 6, 92, 40, 0.85), sh(T.pink, [1.2, 3, -16], 3, 10, 70, 38, 0.85), sh(T.found, [1.2, 3, -16], 7, 12, 105, 46, 0.86),
      sh(T.replay, [5.2, 4, 48], 14, 16, 84, 56, 1.0),
      sh(T.owns, [1.5, 3, -16], 16, 22, 90, 58, 0.9, 15),              // Ivy owns the town (crown)
      sh(T.see, [2.6, 3, -14.8], 14, 12, 92, 54, 0.86),                // did you see it?
    ];
    for (const a of [this.theo, this.ivy, this.old, this.gran, this.mayor, this.gary, this.feeder, ...this.crowd, ...this.walkers, ...this.shoppers, ...this.kids]) { (a.u as any).expr = ""; setFace(a, "smile"); }
    // ---- HUSS-style flat matte look: no clearcoat, no gloss, tiled green ground ----
    // cel shading: every lit material becomes a 3-step toon material; shirt/pant colours get more saturation (skin tones are kept)
    { const grad = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
      const skins = new Set(SKIN.map((c) => new THREE.Color(c).getHexString())); const conv = new Map<THREE.Material, THREE.Material>(); const hsl = { h: 0, s: 0, l: 0 };
      const toon = (m: any): THREE.Material => { if (conv.has(m)) return conv.get(m)!; let out = m;
        if ((m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.isMeshLambertMaterial) && !m.transparent && m !== this.gem.material) { const c = m.color.clone(); if (!skins.has(c.getHexString()) && !m.map) { c.getHSL(hsl); c.setHSL(hsl.h, Math.min(1, hsl.s * 1.3), hsl.l * 0.97); }
          out = new THREE.MeshToonMaterial({ color: c, map: m.map ?? null, gradientMap: grad, side: m.side, emissive: m.emissive ?? new THREE.Color(0), emissiveIntensity: m.emissiveIntensity ?? 1, vertexColors: m.vertexColors }); }
        conv.set(m, out); return out; };
      this.scene.traverse((o) => { const mm = o as THREE.Mesh; if (!mm.isMesh || (o as any).isSprite) return; mm.material = Array.isArray(mm.material) ? mm.material.map(toon) : toon(mm.material); }); this.toonC = toon; }
    this.hemi.intensity = this.base.hemi = 0.6; this.sun.intensity = this.base.sun = 3.0; this.sun.shadow.mapSize.set(4096, 4096); const sc = this.sun.shadow.camera; sc.left = sc.bottom = -45; sc.right = sc.top = 45; sc.updateProjectionMatrix();
    { const c2 = document.createElement("canvas"); c2.width = c2.height = 256; const g = c2.getContext("2d")!; g.fillStyle = "#4fbf4a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#62cf58"; g.fillRect(6, 6, 116, 116); g.fillRect(134, 134, 116, 116); g.fillStyle = "#58c850"; g.fillRect(134, 6, 116, 116); g.fillRect(6, 134, 116, 116);
      const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(120, 120); tx.anisotropy = 16; this.ground.material = this.toonC(new THREE.MeshLambertMaterial({ map: tx })); this.tufts.visible = false; }
    this.shakes = [[T.monday + 8, 0.5], [T.swarm, 0.6], [T.clap + 4, 0.4], [T.faint + 4, 0.5]];
  }
  level(f: number) { const T = this.T; return f < T.pool ? 1 : f < T.puddle ? lerp(1, 0.4, E(f, T.pool, T.puddle)) : f < T.one ? lerp(0.4, 0.1, E(f, T.puddle, T.one)) : lerp(0.1, 0, E(f, T.one, T.one + 8)); }
  av(a: Av, p: V3, ry: number, ps: Pose, t: number, e: Expr) { a.visible = true; a.position.set(...p); a.rotation.set(0, ry, 0); pose(a, ps, t); setFace(a, e);
    if (a.parent === this.root && p[1] < 0.5) { let b = this.blobs.get(a); if (!b) { if (!this.blobM) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 10, 64, 64, 62); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        this.blobM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); } b = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8).rotateX(-Math.PI / 2), this.blobM); b.renderOrder = 2; this.root.add(b); this.blobs.set(a, b); }
      b.visible = true; b.position.set(p[0], 0.08, p[2]); b.rotation.y = ry; b.scale.setScalar(a.scale.x); } }
  stick!: THREE.Mesh; theoItems: THREE.Group[] = []; coinMs: THREE.Mesh[] = []; tools: THREE.Group[] = []; kids: Av[] = []; xhat!: THREE.Group; gem2!: THREE.Mesh; shoppers: Av[] = []; sea!: THREE.Mesh; piles!: THREE.Object3D; lamps: THREE.Object3D[] = []; signs = new Map<string, THREE.Object3D[]>(); walkers: Av[] = []; balloons: THREE.Group[] = []; birds: THREE.Group[] = []; ground!: THREE.Mesh; tufts!: THREE.Object3D;
  toonC: (m: any) => THREE.Material = (m) => m; blobs = new Map<Av, THREE.Mesh>(); blobM?: THREE.MeshBasicMaterial;
  starS?: THREE.Sprite;
  star(f: number, f0: number, f1: number, p: V3, h: number) { if (!this.starS) { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.translate(128, 128); g.fillStyle = "#ffffff"; g.strokeStyle = "#ff4fa8"; g.lineWidth = 10; g.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 22 : 118, a = (i / 8) * Math.PI * 2 - Math.PI / 2; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.stroke(); g.fill();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.starS = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); this.starS.renderOrder = 31; this.root.add(this.starS); }
    const sp = this.starS; sp.visible = true; const k = 0.6 + 0.4 * Math.abs(Math.sin((f - f0) * 0.25)); sp.position.set(...p); sp.scale.set(h * k, h * k, 1); sp.material.rotation = (f - f0) * 0.06; }
  overlaps = 0; stks = new Map<string, THREE.Sprite>();
  speaking(f: number) { const t = f / 30; return BPW.some((w) => t >= w.s && t < (w as any).e); }
  stk(txt: string, f: number, f0: number, f1: number, p: V3, h: number, col: string) {
    let sp = this.stks.get(txt);
    if (!sp) { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d")!; g.font = `900 ${Math.min(170, Math.floor(1750 / Math.max(1, txt.length)))}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = "#111"; g.strokeText(txt, 512, 132); g.fillStyle = col; g.fillText(txt, 512, 128);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.renderOrder = 30; this.root.add(sp); this.stks.set(txt, sp); }
    sp.visible = f >= f0 && f < f1; if (!sp.visible) return; const u = cl((f - f0) / 6), k = u < 1 ? 1.25 * Math.sin(u * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1 + 0.03 * Math.sin(f * 0.6);
    sp.position.set(...p); sp.scale.set(h * 4 * k, h * k, 1); }
  topAt(r: number) { const lv = this.level(this.fNow); return MH * lv * Math.sqrt(Math.max(0, 1 - (r / (MR * (0.3 + 0.7 * lv))) ** 2)); }
  fNow = 0;
  gemPos() { this.root.updateMatrixWorld(true); const v = new THREE.Vector3(); this.gem.getWorldPosition(v); return [v.x, v.y, v.z] as V3; }

  pose(f0: number): Cam {
    this.reset(); const T = this.T; this.fNow = f0; if (this.starS) this.starS.visible = false; this.blobs.forEach((b) => (b.visible = false)); const rep = f0 >= T.replay && f0 < T.owns; const f = rep ? 14 + (f0 - T.replay) * 0.4 : f0, t = f / 30;
    this.rim.forEach((r) => (r.visible = f < this.T.puddle));
    const lv = this.level(f); this.mtn.visible = lv > 0.001; this.mtn.scale.set(0.3 + 0.7 * lv, Math.max(0.001, lv), 0.3 + 0.7 * lv);
    if (f >= T.fist && f < T.fist + 30) { const k = Math.sin(Math.PI * cl((f - T.fist) / 30)); this.glowP.put([0, 13.6, -27], 3 * k, "#ffc0e8", 0.9 * k); this.glowP.put([0, 13.6, -27], 1.2 * k, "#ffffff", k); }
    // ---- flying balls ----
    let n = 0; const fl = (p: V3) => { if (n >= 160) return; this.tmp.position.set(...p); this.tmp.updateMatrix(); this.fly.setMatrixAt(n++, this.tmp.matrix); };
    if (f < T.sat) for (let i = 0; i < 18; i++) { const ang = (-65 + (130 * i) / 17) * (Math.PI / 180), r0 = MR - 5 - 2 * hash(i), y0 = this.topAt(r0) + 0.6;
      for (let j = 0; j < 2; j++) { const u = ((t * (0.9 + 0.3 * hash(i))) + hash(i * 3 + j * 0.5) + j * 0.5) % 1, d = 5 + 3 * hash(i + j);
        fl([M[0] + (r0 + d * u) * Math.sin(ang + 0.2 * (j - 0.5)), y0 + 7 * u - (7 + y0 * 0.6) * u * u, M[2] + (r0 + d * u) * Math.cos(ang + 0.2 * (j - 0.5))]); } }
    if (f >= T.guy && f < T.theo) for (let i = 0; i < 5; i++) { const u = ((f / 30 + i * 0.3) % 1.5) / 1.5; fl([OLD[0] - 1 - 5 * u, 1.5 + 6 * u - 7 * u * u, OLD[2] - 1.5 - 3 * u + i * 0.7]); }
    if (f >= T.check && f < T.throw) fl([SHEEP[0] - 6.3, 5.2, SHEEP[2] + 0.6]); if (f >= T.throw + 6 && f < T.doris + 24) { const u = cl((f - T.throw - 6) / 11), A = [SHEEP[0] - 6.4, 5.9, SHEEP[2] + 0.9], B = [SHEEP[0] - 1.4, 3.9, SHEEP[2] + 2.0]; fl([lerp(A[0], B[0], u), lerp(A[1], B[1], u) + 3 * Math.sin(Math.PI * u), lerp(A[2], B[2], u)]); }
    if (f >= T.clap + 6 && f < T.me) for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, u = cl((f - T.clap - 6) / 40 + 0.1 * hash(i)); fl([GRAN[0] + Math.cos(a) * (1.5 + 10 * u), 0.62, GRAN[2] + Math.sin(a) * (1.5 + 10 * u)]); }
    if (f >= T.swarm && f < T.one) for (let i = 0; i < 80; i++) { const a = hash(i * 2.2) * Math.PI * 2, u = ((f / 30) * (0.7 + 0.4 * hash(i)) + hash(i * 5)) % 1, r0 = MR * lv * 0.5, r1 = r0 + 14 + 8 * hash(i + 1);
      const h0 = MH * lv * 0.6; fl([M[0] + Math.cos(a) * lerp(r0, r1, u), Math.max(0.6, h0 + 9 * u - (h0 + 9) * u * u), M[2] + Math.sin(a) * lerp(r0, r1, u)]); }
    this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true; this.fly.visible = n > 0;
    // ---- the last ball: on the floor, then lifted by the mayor ----
    this.lastBall.visible = f >= T.one - 2; this.lastBall.position.set(CENTER[0], 0.62, CENTER[2]);
    // ---- Theo ----
    const m = this.theo; this.strainer.visible = f >= T.me && f < T.sat;
    if (f < T.sat) { const ps: Pose = f >= T.theo && f < T.how ? "wave" : f >= T.how && f < T.gear ? "point" : f >= T.gear && f < T.list ? "give" : f >= T.list && f < T.gary ? "hold" : f >= T.strain && f < T.ivy ? "dig" : "idle";
      const pos: V3 = f >= T.gear && f < T.gary ? [STAND[0] - 2.2, 0, STAND[2] + 2.6] : HOME; const wk = 0;
      this.av(m, [pos[0] - 1.5 * wk, 0, pos[2] - 8 * wk], f >= T.gear && f < T.gary ? 0.9 : 0.15, wk > 0.02 ? "run" : ps, t, f >= T.how ? "grin" : f < T.fist ? "grin" : (["smile", "smirk"] as Expr[])[Math.floor(t / 1.4) % 2]); }
    else if (f < T.one) { const u = E(f, T.sat + 20, T.swarm + 20); this.av(m, [lerp(2, 6, u), 0, lerp(20, -8, u)], Math.PI, u > 0 && u < 1 ? "run" : f < T.people ? "point" : "build", t, "angry"); if (f < T.people) m.rotation.y = 0; }
    else this.av(m, THEO_END, f >= T.walk ? -0.4 : Math.atan2(CENTER[0] - THEO_END[0], CENTER[2] - THEO_END[2]), f >= T.see ? "point" : "idle", t, f >= T.wasnt ? "shock" : f >= T.nothing ? "sad" : "smile");
    if (f >= T.owns) setFace(m, "grin");
    // talking mouth + a raised fist in the opening
    if (f < T.ocean + 4 || (f >= T.fist && f < T.worth)) { const sp = this.speaking(f); setFace(m, sp ? (["talkA", "talkB", "grin", "talkB"] as Expr[])[Math.floor(f / 4) % 4] : f < T.ocean ? "happy" : "grin"); }
    if (f >= T.fist + 4 && f < T.worth) { const k = E(f, T.fist + 4, T.fist + 10); m.u.rA.rotation.set(0, 0, (3.1 + 0.2 * (1 - E(f, T.fist + 10, T.fist + 16))) * k); }
    // ---- stickers (pop in with overshoot, one at a time, never over a face) ----
    this.stk("9,000,000", f, T.nine + 3, T.somewhere, [0, 15.5, -24], 2.2, "#ffe01e");
    this.stk("!", f, T.diamond + 2, T.fist, [1.4, 14.6, -21], 0.7, "#ff5ab0");
    this.stk("THIS BIG", f, T.fist + 8, T.worth, [HOME[0] - 0.3, 9.3, HOME[2] + 0.3], 0.6, "#ffffff");
    this.stk("???", f, T.bottomW, T.guy, [0, 14.6, -21], 1.5, "#ffffff");
    this.gem2.visible = f >= T.diamond && f < T.fist; if (this.gem2.visible) { this.gem2.rotation.y = f * 0.05; this.star(f, T.diamond, T.fist, [0.9, 13.7, -20.6], 0.9); }
    // ---- Ivy: always holding the "lollipop" ----
    const iv = this.ivy; this.crown.visible = f >= T.owns;
    if (f < T.sat) { this.av(iv, IVY0, -0.25, f >= T.ivy ? "sit" : "drink", t * 1.2, f >= T.lolli ? "happy" : "smile"); if (f >= T.ivy) { iv.u.rA.rotation.set(-1.9, 0, -0.2); iv.position.y = 0.55; } }
    else if (f < T.walk) { const u = E(f, T.people, T.one); this.av(iv, [lerp(4.4, 9, u), 0, lerp(20.8, -10, u)], f < T.people ? -0.25 : Math.PI, u > 0 && u < 1 ? "walk" : "drink", t, "smile"); }
    else { const u = E(f, T.walk, Math.min(T.walk + 30, T.held - 2)); this.av(iv, [lerp(9, IVY_END[0], u), 0, lerp(-10, IVY_END[2], u)], u < 1 ? Math.atan2(IVY_END[0] - 9, IVY_END[2] + 10) : 0.15, u < 1 ? "walk" : f >= T.held ? "hold" : "idle", t, f >= T.owns ? "grin" : f >= T.held ? "happy" : "smirk"); if (u >= 1 && f >= T.held) iv.position.y = 0.25 * Math.abs(Math.sin((f - T.held) * 0.2)) * Math.exp(-(f - T.held) / 30);
      if (u >= 1) { iv.u.rA.rotation.set(0, 0, 2.7); } }
    // ---- Mr. Hobbs ----
    this.sock.visible = f >= T.sock && f < T.theo;
    this.av(this.old, OLD, 0.25, f >= T.sock && f < T.theo ? "hold" : "idle", t, f >= T.age && f < T.sock ? "sad" : "smile");
    if (f >= T.dive && f < T.age) { const u = E(f, T.dive + 4, T.dive + 22), dir = Math.atan2(M[0] - OLD[0], M[2] - OLD[2]), dd = 3.5 * u;
      this.av(this.old, [OLD[0] + dd * Math.sin(dir), (u < 0.8 ? 1.2 + 7 * Math.sin(Math.PI * 0.62 * u / 0.8) : lerp(7.2, -2, (u - 0.8) / 0.2)), OLD[2] + dd * Math.cos(dir)], dir, u > 0.02 ? "dive" : "jump", t, "grin");
      if (u > 0.85) { const v = cl((f - T.dive - 22) / 16); for (let i = 0; i < 10; i++) { const an = i * 0.63; fl([OLD[0] + 3.5 * Math.sin(dir) + Math.cos(an) * 3 * v, 2 + 6 * v - 7 * v * v, OLD[2] + 3.5 * Math.cos(dir) + Math.sin(an) * 3 * v]); } this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true; this.fly.visible = true; } }
    if (f >= T.sock && f < T.theo) this.old.u.rA.rotation.set(0, 0, 2.6);
    if (f >= T.guy && f < T.dive) setFace(this.old, f < T.hobbs ? "bored" : (["smirk", "bored", "grin"] as Expr[])[Math.floor((f - T.hobbs) / 9) % 3]);
    if (f >= T.people && f < T.one) { const u = E(f, T.people, T.swarm); this.av(this.old, [lerp(OLD[0], -4, u), 0, lerp(OLD[2], -14, u)], Math.PI, u < 1 ? "run" : "build", t, "angry"); }
    if (f >= T.one) this.av(this.old, [-4.5, 0, -15.5], Math.atan2(4.5, -4.5), "idle", t, f >= T.nothing ? "shock" : "smile");
    // ---- Doris ----
    const g = this.sheep; g.rotation.set(0, 0, 0);
    if (f < T.one) { g.position.set(SHEEP[0], 1.2, SHEEP[2]); g.rotation.y = -0.6; if (f >= T.throw + 17 && f < T.doris + 24) { const v = f - T.throw - 17; g.rotation.x = 0.12 * Math.sin(v * 0.25); g.rotation.y = -0.6 + 0.15 * Math.sin(v * 0.18); } }
    else { g.position.set(-6, 0, -16.5); g.rotation.y = Math.atan2(6, -3.5); if (f >= T.faint) { const st = cl((f - T.faint) / 6), k = E(f, T.faint + 8, T.faint + 18), b = f > T.faint + 18 ? Math.abs(Math.sin((f - T.faint - 18) * 0.35)) * Math.exp(-(f - T.faint - 18) / 8) : 0;
      g.scale.set(1 + 0.06 * st * (1 - k), 1 + 0.12 * st * (1 - k), 1); if (f < T.faint + 8) g.rotation.x = 0.03 * Math.sin(f * 2.5) * st;
      g.rotation.z = Math.PI * k; g.position.y = 3.9 * Math.sin(Math.PI * 0.5 * k) + 1.2 * b + (k > 0 && k < 1 ? 1.2 * Math.sin(Math.PI * k) : 0); } else g.scale.set(1, 1, 1); }
    this.coinMs.forEach((c, k) => { c.visible = false; if (f >= T.coins + 6 + 5 * k && f < T.coins + 26 + 5 * k) { const u = (f - T.coins - 6 - 5 * k) / 20; c.visible = true; c.position.set(lerp(SHEEP[0] - 0.5, SHEEP[0] - 6.2, u), 4.5 + 3 * u - 3 * u * u, lerp(SHEEP[2] + 1.6, SHEEP[2] + 0.6, u)); c.rotation.set(f * 0.4, 0, f * 0.3); }
      if (f >= T.gear + 8 + 5 * k && f < T.gear + 26 + 5 * k) { const u = (f - T.gear - 8 - 5 * k) / 18; c.visible = true; c.position.set(lerp(STAND[0] - 1.6, STAND[0], u), 3.4 + 2 * u - 2 * u * u, lerp(STAND[2] + 2.2, STAND[2] + 0.2, u)); c.rotation.set(f * 0.4, 0, f * 0.3); } });
    this.houses4.visible = true;
    // ---- feeder: grabs, checks and throws ----
    this.av(this.feeder, [SHEEP[0] - 6.5, 0, SHEEP[2] + 0.5], 1.2, f >= T.grab && f < T.check ? "dig" : f >= T.check && f < T.throw ? "hold" : f >= T.throw && f < T.throw + 12 ? "throw" : f >= T.throw && f < T.doris ? "point" : f >= T.coins + 10 && f < T.houses ? "hold" : "idle", f >= T.throw && f < T.doris ? (f - T.throw) / 30 + 0.3 : t, f >= T.check && f < T.throw ? "smirk" : "grin"); this.feeder.visible = f < T.sat;
    // ---- Gary + bulldozer ----
    const gy = this.gary; gy.visible = false;
    if (f < T.monday) { const u = E(f, T.gary - 6, T.monday - 4); this.dozer.position.set(lerp(26, 12, u), 0.12 * Math.abs(Math.sin(f * 0.9)) * (u < 1 ? 1 : 0), lerp(4, -10, u)); this.dozer.rotation.set(0, lerp(-0.9, 0.6, u), 0); this.dozer.add(gy); this.av(gy, [0, 2.0, -0.8], 0, "sit", t, u < 1 ? "grin" : "laugh"); gy.u.lA.rotation.set(-1.3, 0, 0.1); gy.u.rA.rotation.set(-1.3 + 0.15 * Math.sin(f * 0.8), 0, -0.1); gy.visible = true; }
    else if (f < T.thurs) { const u = E(f, T.monday, T.thurs - 6); this.dozer.position.set(lerp(12, 7, u), lerp(0, this.topAt(22) - 1.6, u), lerp(-10, -15, u)); this.dozer.rotation.set(-0.25 * u, 0.6 - 0.2 * u, 0); this.dozer.add(gy); this.av(gy, [0, 2.0, -0.8], 0, u < 0.6 ? "sit" : "flail", t, u < 0.6 ? "grin" : "shock"); if (u < 0.6) { gy.u.lA.rotation.set(-1.3, 0, 0.1); gy.u.rA.rotation.set(-1.3, 0, -0.1); } gy.visible = u < 0.85; }
    else { this.dozer.position.set(7, Math.max(-1.2, this.topAt(22) - 1.6), -15); this.dozer.rotation.set(-0.3, 0.4, 0.15); if (f >= T.people && f < T.one) { const u = E(f, T.people, T.pool); this.dozer.position.set(lerp(7, 9, u), lerp(-1.2, 0, u), lerp(-15, -24, u)); this.dozer.rotation.set(0, -0.5, 0); this.dozer.add(gy); this.av(gy, [0, 2.4, -0.8], 0, "cheer", t, "angry"); gy.visible = false; }
      if (f >= T.one) { this.dozer.position.set(9, 0, -25); this.dozer.rotation.set(0, -0.5, 0); } }
    if (f >= T.garyback && f < T.pool) { this.root.add(gy); const u = cl((f - T.garyback) / 12), bk = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); this.av(gy, [0, lerp(8.2, 13.2, bk), -23], 0, f < T.garyback + 14 ? "jump" : "cheer", t, f < T.garyback + 14 ? "shock" : "laugh"); gy.visible = true;
      if (f < T.garyback + 22) { const v = cl((f - T.garyback) / 22); for (let i = 0; i < 14; i++) { const an = i * 0.45; fl([Math.cos(an) * 4 * v, 12 + 7 * v - 8 * v * v, -23 + Math.sin(an) * 4 * v]); } this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true; this.fly.visible = true; } }
    if (f >= T.one) { this.root.add(gy); this.av(gy, [5.8, 0, -22.5], Math.atan2(-5.8, 2.5), "idle", t, f >= T.nothing ? "shock" : "smile"); }
    // ---- grandpa ----
    if (f < T.sat) { this.av(this.gran, GRAN, 0, f >= T.gran && f < T.clap ? "cross" : "idle", t * 0.3, "smirk"); if (f >= T.clap && f < T.me) { const k = Math.abs(Math.sin(t * 10)); this.gran.u.lA.rotation.set(-1.4, 0, -0.5 * k); this.gran.u.rA.rotation.set(-1.4, 0, 0.5 * k); setFace(this.gran, "angry"); } }
    else if (f < T.one) { const u = E(f, T.swarm, T.pool); this.av(this.gran, [lerp(-10, -3, u), 0, lerp(-6, -16, u)], Math.PI + 0.3, f < T.swarm ? "walk" : "clap", t * 0.6, f >= T.swarm ? "grit" : "smirk"); }
    else this.av(this.gran, [-1.8, 0, -14.2], Math.atan2(1.8, -5.8), "idle", t, "smirk");
    // ---- mayor ----
    this.mayor.visible = f >= T.one - 2; if (this.mayor.visible) this.av(this.mayor, [-1.3, 0, -18.4], Math.atan2(1.3, -1.6), f >= T.mayor && f < T.faint ? "pickup" : "idle", f >= T.mayor && f < T.faint ? (f - T.mayor) / 30 : t, f >= T.nothing ? "shock" : "smile");
    if (this.mayor.visible && f >= T.mayor + 10 && f < T.faint) { this.root.updateMatrixWorld(true); const v = new THREE.Vector3(); this.mayor.u.hand.getWorldPosition(v); this.lastBall.position.copy(v); }
    // ---- crowd ----
    this.crowd.forEach((a, i) => { const ang = (-65 + (130 * i) / 17) * (Math.PI / 180), jit = 2 * hash(i);
      if (f < T.sat) { const r = MR - 5 - 2 * hash(i); const p: V3 = [M[0] + r * Math.sin(ang), this.topAt(r) - 2.2, M[2] + r * Math.cos(ang)]; this.av(a, p, Math.atan2(M[0] - p[0], M[2] - p[2]) + Math.PI, "dig", t * 1.1 + i * 0.37, f >= T.bottom && f < T.guy ? "shock" : (["smile", "grin", "angry", "smirk"] as Expr[])[(i + Math.floor(t / 1.6)) % 4]); }
      else if (f < T.people) { const p: V3 = [-12 + (i % 9) * 3, 0, 16 + Math.floor(i / 9) * 3.2]; this.av(a, p, 0, i % 2 ? "point" : "idle", t + i, "angry"); }
      else if (f < T.one) { const u = E(f, T.people, T.swarm), r = lerp(27, MR * lv * 0.7 + 3, u); const p: V3 = [M[0] + r * Math.sin(ang * 1.6), 0, M[2] + r * Math.cos(ang * 1.6)];
        this.av(a, u < 1 ? [lerp(-12 + (i % 9) * 3, p[0], u), 0, lerp(16, p[2], u)] : p, Math.atan2(M[0] - p[0], M[2] - p[2]), u < 1 ? "run" : "dig", t + i, "angry"); }
      else { const aa = Math.PI * 0.08 + (Math.PI * 0.84 * i) / 17, r = 7.5 + 1.6 * (i % 2); const p: V3 = [CENTER[0] + r * Math.cos(aa), 0, CENTER[2] - r * Math.sin(aa)];
        this.av(a, p, Math.atan2(CENTER[0] - p[0], CENTER[2] - p[2]), f >= T.owns ? "cheer" : "idle", t + i, f >= T.owns ? "laugh" : f >= T.wasnt ? "shock" : f >= T.nothing ? "sad" : "smile"); } });
    if (f >= T.somewhere && f < T.diamond) { const a = this.crowd[0], u = E(f, T.somewhere + 4, T.somewhere + 14), P0: V3 = [-1.6, 0, -20.5], y = this.topAt(Math.hypot(P0[0] - M[0], P0[2] - M[2]));
      this.av(a, [P0[0], lerp(y - 5, y - 1.4, u) + 0.3 * Math.sin(f * 0.6) * u, P0[2]], 0.3, "cheer", t * 1.5, u < 1 ? "shock" : "laugh"); a.visible = true;
      for (let i = 0; i < 14; i++) { const v = cl((f - T.somewhere - 4) / 26 - 0.03 * i); if (v <= 0 || v >= 1) continue; const an = i * 2.4; fl([P0[0] + Math.cos(an) * 5 * v, y + 9 * v - 9 * v * v, P0[2] + Math.sin(an) * 5 * v]); } this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true; this.fly.visible = n > 0; }
    if (f >= T.nine && f < T.guy) this.crowd.forEach((a, i) => { if (i % 3 === 1) a.visible = false; });
    
    this.piles.visible = f < T.one;
    this.lamps.forEach((o) => (o.visible = f < T.one && !(f >= T.gear && f < T.gary) && !(f >= T.gran && f < T.me)));
    if (f >= T.list && f < T.gary) { this.av(this.theo, [-80.5, 0, 3.5], -0.88 + Math.PI - 1.1, "hold", t, f < T.rakeW ? "grin" : f < T.blowW ? "happy" : "laugh"); }
    this.shoppers.forEach((a, i) => { pose(a, (["point", "wave", "build"] as Pose[])[i], t + i); setFace(a, (["grin", "talkA", "smirk"] as Expr[])[(i + Math.floor(t / 1.2)) % 3]); });
    this.xhat.visible = f >= T.xmas && f < T.how;
    this.kids.forEach((a, i) => { if (f < T.sched || f >= T.xmas) { a.visible = false; return; } const u = cl((f - T.sched) / 50 - 0.06 * i); const p: V3 = [SCH[0] - 10 + 4 * i + 1.5 * Math.sin(i), 0, lerp(SCH[2] - 2, SCH[2] + 14, u)];
      this.av(a, p, 0.3 * Math.sin(i), "run", t * 1.2 + i, (["grin", "laugh", "talkA"] as Expr[])[(i + Math.floor(t * 2)) % 3]); a.u.rA.rotation.set(0, 0, 2.7); });
    if (f >= T.dinner && f < T.xmas) this.walkers.forEach((a, i) => { const p: V3 = [i % 2 ? 4.5 : -4.5, 0, 70 + 6 * i - 4 * (f - T.dinner) / 30]; this.av(a, p, Math.PI, "walk", t + i, i % 2 ? "grin" : "talkB"); });
    this.theoItems.forEach((g, k) => (g.visible = f >= T.list && f < T.gary && k === (f < T.rakeW ? 0 : f < T.blowW ? 1 : 2)));
    this.tools.forEach((g) => (g.visible = f < T.one));
    if (f >= T.faint + 6 && f < T.faint + 30) this.crowd.forEach((a, i) => { if (i % 3 === 0) pose(a, "flail", t + i); });
    // ---- distant life ----
    if (!(f >= T.dinner && f < T.xmas)) this.walkers.forEach((a, i) => { const r = 44 + 3 * (i % 3), sp = (i % 2 ? 1 : -1) * 0.035, an = i * 0.8 + t * sp; const p: V3 = [M[0] + r * Math.sin(an), 0, M[2] + r * Math.cos(an)]; if (p[2] > -6) { a.visible = false; return; } this.av(a, p, an + (sp > 0 ? Math.PI / 2 : -Math.PI / 2), "walk", t + i, "smile"); });
    this.balloons.forEach((g, i) => { const u = ((t * 0.05 + hash(i * 3)) % 1); g.position.set(-40 + 80 * hash(i * 5.5) + 3 * Math.sin(t * 0.7 + i), 14 + 40 * u, -60 + 30 * hash(i * 2.2)); g.rotation.z = 0.1 * Math.sin(t + i); });
    this.birds.forEach((g, i) => { const an = t * 0.12 + i * 0.9; g.position.set(M[0] + 30 * Math.sin(an), 26 + 4 * Math.sin(i * 2 + t * 0.5), M[2] - 10 + 30 * Math.cos(an)); g.rotation.y = an + Math.PI / 2; const fl2 = 0.5 * Math.sin(t * 12 + i); g.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * fl2)); });
    // ---- overlap check: push apart any two grounded avatars closer than 1.7 ----
    { const L = [this.theo, this.ivy, this.old, this.gran, this.mayor, this.feeder, ...this.crowd].filter((x) => x.visible && x.parent === this.root);
      for (let it = 0; it < 4; it++) for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = L[a].position, B = L[b].position, dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
        if (d < 1.7 && Math.abs(A.y - B.y) < 3) { const k = (1.7 - d) / 2 / Math.max(d, 1e-3); A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k; if (it === 3 && d < 1.2) this.overlaps++; } } }
    // ---- camera ----
    { const inHand = f >= T.held; this.stick.visible = !inHand; this.gem.position.set(0, inHand ? -0.55 : -1.4, inHand ? 0.15 : 0); }
    const gp = this.gemPos(); let cam: Cam;
    if (f >= T.held && f < T.replay) { const k = f < T.wasnt ? 3 : f < T.pink ? 0 : f < T.found ? 1 : 2, a = [{ d: 4, el: 6, az: 92, fov: 40 }, { d: 3, el: 10, az: 70, fov: 38 }, { d: 7, el: 14, az: 80, fov: 46 }, { d: 12, el: 4, az: 100, fov: 52 }][k];
      const t0 = [T.wasnt, T.pink, T.found, T.held][k], t1 = [T.pink, T.found, T.replay, T.wasnt][k], u = cl((f - t0) / Math.max(1, t1 - t0));
      cam = camOf({ c: gp, d: a.d * (1 - 0.12 * u), el: a.el, az: a.az + 8 * u, fov: a.fov });
      if (f >= T.held + 20 && f < T.held + 50) this.impact(f, "h", T.held + 22, gp, "#ffc0e8", 0.5);
      if (f >= T.pink) this.star(f, T.pink, T.replay, [gp[0] + 0.35, gp[1] + 0.35, gp[2] + 0.2], 0.45); }
    else if (rep) { const u = E(f0, T.replay + 6, T.owns - 4); const o = mixO({ c: [HOME[0], 4.5, HOME[2]], d: 12, el: 12, az: 90, fov: 50 }, { c: gp, d: 6, el: 8, az: 90, fov: 42 }, u); cam = camOf(o);
      this.ring.visible = true; this.ring.position.set(...gp); this.ring.lookAt(...cam.pos); this.ring.scale.setScalar((1 + 0.12 * Math.sin(f0 * 0.5)) * lerp(1.3, 0.6, u)); }
    else cam = this.cam(f0);
    if (!rep) this.ring.visible = false;
    { // stable culling: test against the cameras at the start and end of the current shot, so nothing pops on and off inside a shot
      const S = this.cams; let si = 0; while (si < S.length - 1 && f0 >= S[si + 1].t) si++; const t1 = si + 1 < S.length ? S[si + 1].t : this.end;
      const special = (f >= T.held && f < T.replay) || rep; const tests = special ? [cam] : [this.cam(S[si].t), this.cam(Math.max(S[si].t, t1 - 1)), cam];
      const exempt = (x: Av) => (x === this.theo && f >= T.gear && f < T.gary) || (x === this.old && f >= T.guy && f < T.theo) || (x === this.mayor && f >= T.mayor && f < T.faint);
      for (const x of [...this.crowd, this.feeder, this.old, this.gran, this.theo, this.mayor]) if (x.visible && !exempt(x)) { const p = x.position.clone(); p.y += 3;
        for (const c of tests) { const cp = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), dl = cp.distanceTo(lk), dir = lk.clone().sub(cp).normalize(), t0 = p.clone().sub(cp).dot(dir);
          const off = p.distanceTo(cp.clone().add(dir.clone().multiplyScalar(t0))); if ((t0 > 0 && t0 < dl * 0.9 && off < 3.6) || (this.crowd.includes(x) && p.distanceTo(cp) < 6)) { x.visible = false; break; } } } }
    this.blobs.forEach((b, a) => { if (!a.visible) b.visible = false; });
    { const lk = new THREE.Vector3(...cam.look); this.sun.target.position.copy(lk); this.sun.position.copy(lk).add(new THREE.Vector3(40, 70, 30).normalize().multiplyScalar(150)); this.sun.target.updateMatrixWorld(); }
    this.finish();
    return cam;
  }
}
