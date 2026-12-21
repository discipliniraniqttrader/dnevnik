// rbx "He built the smallest house in the server" (21.12.2026). Noob's tiny house next to a rich kid's mansion; a tornado event
// flings the mansion apart piece by piece (pool, gold door, rich kid); the tiny house does not move: it goes down into a basement.
import * as THREE from "three";
import words from "../../../data/rbx_tiny_house_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { RbxStage, avatar, pose, setFace, P, GOLD, box, mk, studTex, shot, NOOB, RICH, PLAYER, Av, E, cl, lerp, hash, V3, Cam } from "./rbxkit";

export const THW = words.words as Word[];
export const TH_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(THW, TH_FRAMES);
export const TH_KEYS = ["town", "everyone", "noob", "noob's", "house", "toilet", "mansion", "pool", "gold", "door", "window", "chimney", "tornado", "flew", "rich", "kid", "move", "ground", "basement", "laughed", "tiny", "everybody"];

const mkT = () => ({ s0: 0, toilet: sw(0, "toilet"), s1: s(1), pool: sw(1, "pool"), s2: s(2), door: s(3), window: s(4), chim: s(5), torn: s(6), fly: s(7), piece: sw(7, "piece"),
  pool2: s(8), gdoor: s(9), kid: s(10), tiny: s(11), still: s(12), ground: s(13), base: s(14), end: TH_FRAMES });

type Part = { m: THREE.Object3D; home: V3; f0: number; seed: number };
const MAN_C: V3 = [21, 0, -3];

export class TinyHouseStage extends RbxStage {
  T = mkT(); parts: Part[] = []; front: THREE.Object3D[] = []; tor!: THREE.Group; torLayers: THREE.Mesh[] = []; debris!: THREE.InstancedMesh;
  hDoor!: THREE.Object3D; hWin!: THREE.Object3D; hChim!: THREE.Object3D; noob: Av; rich: Av; crowd: Av[] = []; party: Av[] = []; tmp = new THREE.Object3D(); basement!: THREE.Group;
  constructor() {
    super(); const T = this.T; this.end = TH_FRAMES; const R = this.root;
    // ---- ground: dirt slabs with a studded grass top, carved around a basement (x -14..14, y -15..-3, z -12..2.5) ----
    const dirt = P("#8a5a32", 0.85), dirtDark = P("#6a4222", 0.9);
    const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true, front = false) => {
      const w = x1 - x0, h = y1 - y0, d = z1 - z0; const t = studTex("#4cbc4a", [w / 2, d / 2]); const g = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 });
      const m = new THREE.Mesh(box(w, h, d), [dirt, dirt, top ? g : dirt, dirtDark, dirt, dirt]); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; R.add(m);
      if (top && y1 === 0) { const gr = new THREE.Mesh(box(w, 0.6, d), [P("#3a9a3a", 0.6), P("#3a9a3a", 0.6), g, dirt, P("#3a9a3a", 0.6), P("#3a9a3a", 0.6)]); gr.position.set((x0 + x1) / 2, -0.3, (z0 + z1) / 2); gr.receiveShadow = true; R.add(gr); m.scale.y = 1; if (front) this.front.push(gr); }
      if (front) this.front.push(m); return m; };
    slab(-220, 220, -20, 0, -220, -12); slab(-220, -14, -20, 0, -12, 2.5); slab(14, 220, -20, 0, -12, 2.5); slab(-14, 14, -20, -15, -12, 2.5, false);
    slab(-14, -1.1, -3, 0, -12, 2.5); slab(1.1, 14, -3, 0, -12, 2.5); slab(-1.1, 1.1, -3, 0, -12, -1.1);
    slab(-220, 220, -20, 0, 2.5, 220, true, true);
    // ---- the tiny house (x 0, z 0) + its shaft + ladder ----
    const wood = P("#b07a3e", 0.6);
    mk(box(3.6, 4.4, 3.6), wood, [0, 2.2, 0], R); mk(box(4.3, 0.5, 4.3), P("#6a3a1e", 0.6), [0, 4.65, 0], R);
    for (let i = 0; i < 4; i++) mk(box(3.64, 0.08, 3.64), P("#8a5a2a", 0.7), [0, 0.6 + i * 1.1, 0], R);
    this.hDoor = mk(box(1.3, 2.6, 0.16), P("#d8342a", 0.4), [-0.7, 1.3, 1.85], R); mk(new THREE.SphereGeometry(0.1, 10, 8), GOLD(), [0.4, 0, 0.1], this.hDoor);
    this.hWin = new THREE.Group(); this.hWin.position.set(1.0, 2.9, 1.85); R.add(this.hWin); mk(box(1.0, 1.0, 0.12), P("#ffffff", 0.4), [0, 0, 0], this.hWin); mk(box(0.8, 0.8, 0.14), P("#8ad8ff", 0.1, 0.25), [0, 0, 0.01], this.hWin);
    this.hChim = new THREE.Group(); this.hChim.position.set(1.0, 4.9, -0.8); R.add(this.hChim); mk(box(0.8, 1.6, 0.8), P("#c8402a", 0.6), [0, 0.8, 0], this.hChim); mk(box(1.0, 0.25, 1.0), P("#8a2a1a", 0.6), [0, 1.65, 0], this.hChim);
    mk(box(2.2, 3.0, 2.2), wood, [0, -1.5, 0], R);                                // foundation sleeve down to the basement
    for (const x of [-0.45, 0.45]) mk(box(0.15, 15, 0.15), P("#d0a060"), [x, -7.5, 1.0], R);
    for (let i = 0; i < 18; i++) mk(box(0.9, 0.12, 0.12), P("#d0a060"), [0, -14.5 + i * 0.85, 1.0], R);
    // ---- basement ----
    this.basement = new THREE.Group(); R.add(this.basement); const B = this.basement;
    mk(box(28, 0.2, 14.5), new THREE.MeshStandardMaterial({ map: studTex("#c89a5a", [14, 7]), roughness: 0.5 }), [0, -14.9, -4.75], B);
    mk(box(28, 12, 0.2), P("#f4e0b0", 0.7), [0, -9, -11.9], B);
    mk(box(6, 1.4, 2), P("#d8342a"), [-8, -14.1, -10], B); mk(box(6, 2.2, 0.8), P("#d8342a"), [-8, -13.6, -10.9], B);   // sofa
    mk(box(6, 3.4, 0.3), P("#111", 0.2), [5, -9.5, -11.7], B); mk(box(5.6, 3.0, 0.1), P("#3a9aff", 0.3, 0.9), [5, -9.5, -11.5], B);   // screen
    mk(new THREE.IcosahedronGeometry(0.9, 1), new THREE.MeshStandardMaterial({ color: "#ddd", metalness: 1, roughness: 0.15, flatShading: true }), [0, -4.6, -5], B);
    for (let i = 0; i < 14; i++) mk(new THREE.SphereGeometry(0.22, 10, 8), P(["#ff4a4a", "#ffd21e", "#4aff6a", "#4ab0ff"][i % 4], 0.3, 1.2), [-13 + i * 2, -3.6 - 0.5 * Math.sin((i / 13) * Math.PI * 3) ** 2, -11.6], B);
    const L1 = new THREE.PointLight("#ffd8a0", 260, 40, 1.3); L1.position.set(-5, -5, -3); const L2 = new THREE.PointLight("#a0c8ff", 200, 40, 1.3); L2.position.set(7, -5, -4); B.add(L1, L2);
    // ---- the mansion: every part flies ----
    const cream = P("#f6eedc", 0.5), blue = P("#2a5ad0", 0.4), win = P("#8ad8ff", 0.1, 0.3), white = P("#ffffff", 0.4);
    const add = (m: THREE.Object3D, f0: number) => { this.parts.push({ m, home: [m.position.x, m.position.y, m.position.z], f0, seed: this.parts.length }); };
    const at = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, f0: number) => { const o = mk(g, m, [MAN_C[0] + p[0], p[1], MAN_C[2] + p[2]], R); add(o, f0); return o; };
    const tf = (k: number) => lerp(T.fly + 4, T.pool2 - 4, k);
    at(box(26, 0.6, 16), P("#d8d8d8", 0.5), [0, 0.3, 0], T.still + 10);
    // roof first, then upper storey, then lower
    at(box(24, 0.8, 14), blue, [0, 15.4, 0], tf(0)); at(box(16, 0.8, 9), blue, [0, 16.2, 0], tf(0.02)); at(box(8, 0.8, 4), blue, [0, 17.0, 0], tf(0.05));
    [[0, 8.2, 6.4, 22, 0.6], [0, 8.2, -6.4, 22, 0.6]].forEach(([x, y, z, w, d], i) => at(box(w, 0.6, 13.4 + d), white, [x, y, z * 0], tf(0.3 + 0.05 * i)));
    const storey = (y0: number, k0: number) => {
      at(box(22, 7, 0.6), cream, [0, y0 + 3.5, -6.4], tf(k0)); at(box(0.6, 7, 13.4), cream, [-10.7, y0 + 3.5, 0], tf(k0 + 0.08)); at(box(0.6, 7, 13.4), cream, [10.7, y0 + 3.5, 0], tf(k0 + 0.12));
      at(box(8.8, 7, 0.6), cream, [-6.6, y0 + 3.5, 6.4], tf(k0 + 0.16)); at(box(8.8, 7, 0.6), cream, [6.6, y0 + 3.5, 6.4], tf(k0 + 0.2)); at(box(4.4, 2.2, 0.6), cream, [0, y0 + 5.9, 6.4], tf(k0 + 0.24));
      for (const x of [-7.5, -4, 4, 7.5]) at(box(2, 2.6, 0.3), win, [x, y0 + 3.8, 6.8], tf(k0 + 0.05 + 0.04 * Math.abs(x)));
    };
    storey(8.5, 0.12); storey(0.6, 0.5);
    for (const x of [-3, 3]) at(new THREE.CylinderGeometry(0.5, 0.5, 15, 16), white, [x, 8.1, 8.3], tf(0.7 + 0.02 * x));
    at(box(9, 0.5, 3.4), white, [0, 15.4, 8.3], tf(0.66));
    // gold door, the pool, a lamp post, a gold car-sized block of "money"
    const door = new THREE.Group(); door.position.set(MAN_C[0], 2.6, MAN_C[2] + 6.75); R.add(door); mk(box(4.2, 4.4, 0.3), GOLD(), [0, 0, 0], door);
    for (const sx of [-1, 1]) mk(box(1.4, 3.2, 0.1), GOLD(), [sx * 1.0, 0, 0.18], door); add(door, T.gdoor + 2);
    const pool = new THREE.Group(); pool.position.set(MAN_C[0] + 8, 0, MAN_C[2] + 13.5); R.add(pool);
    mk(box(11, 0.8, 7), white, [0, 0.4, 0], pool); mk(box(9.6, 0.5, 5.6), new THREE.MeshStandardMaterial({ color: "#2ad8ff", emissive: "#0a8ab0", emissiveIntensity: 0.6, roughness: 0.05, transparent: true, opacity: 0.9 }), [0, 0.62, 0], pool);
    mk(new THREE.TorusGeometry(0.8, 0.28, 10, 24).rotateX(Math.PI / 2), P("#ff4a8a"), [2, 0.95, 1], pool); mk(box(1.2, 2.2, 0.2), P("#e0e0e0", 0.2), [-5.4, 1.4, -1.5], pool);
    add(pool, T.pool2 + 2);
    // ---- tornado ----
    this.tor = new THREE.Group(); R.add(this.tor);
    const stripe = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "rgba(200,205,215,0.55)"; g.fillRect(0, 0, 128, 256);
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "rgba(120,125,140,0.6)" : "rgba(240,242,248,0.6)"; g.beginPath(); g.moveTo(0, i * 26); g.lineTo(128, i * 26 + 60); g.lineTo(128, i * 26 + 74); g.lineTo(0, i * 26 + 14); g.fill(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(16 - i * 3, 1.6 + i * 0.6, 60, 32, 8, true), new THREE.MeshStandardMaterial({ map: stripe.clone(), transparent: true, opacity: 0.75 - i * 0.12, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }));
      (m.material as THREE.MeshStandardMaterial).map!.needsUpdate = true; m.position.y = 30; m.renderOrder = 3; this.tor.add(m); this.torLayers.push(m); }
    this.debris = new THREE.InstancedMesh(box(1, 1, 1), P("#8a6a4a", 0.7), 40); this.debris.castShadow = true; this.tor.add(this.debris);
    // ---- cast ----
    this.noob = avatar(NOOB); R.add(this.noob); this.rich = avatar(RICH); R.add(this.rich);
    for (let i = 0; i < 6; i++) { const a = avatar(PLAYER(i)); R.add(a); this.crowd.push(a); }
    for (let i = 0; i < 9; i++) { const a = avatar(PLAYER(i + 6, i === 4 ? { hat: "crown", hatCol: "#ffd21e" } : {})); B.add(a); this.party.push(a); }
    // ---- shots ----
    this.cams = [
      shot(0, [6, 5, 3], 44, 12, 40, 44, 0.88),                    // hook: tiny house vs the mansion, players pointing
      shot(T.toilet, [-0.5, 2.5, 1], 20, 32, 72, 40, 0.85),               // the toilet-sized house, laughing faces in front
      shot(T.s1, [21, 7, 2], 30, -4, 100, 44, 0.86),                 // the rich kid, low angle, mansion behind
      shot(T.pool, [26, 1.5, 9], 18, 22, 60, 42, 0.85),              // pool + gold door
      shot(T.s2, [-1.5, 3, 1], 24, 10, 60, 42, 0.9),                 // Noob building
      shot(T.door, [-0.3, 2.2, 2], 11, 6, 75, 42, 0.85),             // a door
      shot(T.window, [0.6, 2.9, 2], 10, 6, 60, 42, 0.85),            // a window
      shot(T.chim, [0.8, 5, -0.5], 9, 30, 110, 42, 0.8),             // a little chimney
      shot(T.torn, [30, 18, -10], 80, 8, 110, 46, 0.9),              // tornado on the horizon
      shot(T.fly, [21, 10, -3], 52, 10, 80, 46, 0.92),              // the mansion flies apart
      shot(T.piece, [21, 14, -3], 36, -12, 120, 48, 0.9),            // piece by piece, from below
      shot(T.pool2, [29, 6, 10], 28, 6, 70, 46, 0.85),               // the pool
      shot(T.gdoor, [21, 5, 4], 22, 4, 96, 46, 0.85),                // the gold door
      shot(T.kid, [21, 9, 6], 20, 0, 90, 48, 0.85),                  // the rich kid
      shot(T.tiny, [0, 3, 0], 16, 4, 70, 42, 0.8),                   // and the tiny house?
      shot(T.still, [3, 6, 0], 26, 14, 112, 44, 0.9),                // it didn't move, debris flies past
      shot(T.ground, [0, -7, -4], 42, 6, 90, 44, 0.9),               // cutaway: built into the ground
      shot(T.base, [0, -10.5, -5], 24, 4, 92, 48, 0.86),             // everybody lives in the basement
    ];
    this.shakes = [[T.torn + 6, 0.6], [T.fly, 1.0], [T.pool2 + 4, 0.8], [T.gdoor + 4, 0.8], [T.kid + 4, 0.9], [T.still + 2, 0.7], [T.ground, 0.4]];
  }
  torX(f: number) { const T = this.T; return f < T.fly ? lerp(90, 32, E(f, T.torn, T.fly)) : f < T.tiny ? lerp(32, 22, E(f, T.fly, T.kid)) : lerp(22, 6, E(f, T.tiny, T.ground)); }
  torZ(f: number) { const T = this.T; return f < T.tiny ? lerp(-30, -8, E(f, T.torn, T.kid)) : lerp(-8, -22, E(f, T.tiny, T.ground)); }

  pose(f: number): Cam {
    this.reset(); const T = this.T, t = f / 30;
    const storm = E(f, T.torn - 6, T.torn + 20) * (1 - E(f, T.ground - 10, T.ground + 6));
    this.skyMat.uniforms.top.value.copy(this.sky0.top).lerp(new THREE.Color("#4a5468"), storm); this.skyMat.uniforms.hor.value.copy(this.sky0.hor).lerp(new THREE.Color("#a8aebc"), storm);
    this.sun.intensity = this.base.sun * (1 - 0.45 * storm);
    const cut = f >= T.ground; this.front.forEach((m) => (m.visible = !cut)); this.basement.visible = f >= T.ground - 1;
    // house details pop in
    const popIn = (o: THREE.Object3D, t0: number) => { const k = f < t0 ? 0 : Math.min(1.25 - 0.25 * E(f, t0 + 4, t0 + 10), E(f, t0, t0 + 5) * 1.25); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, k)); };
    popIn(this.hDoor, T.door + 3); popIn(this.hWin, T.window + 3); popIn(this.hChim, T.chim + 3);
    if (f >= T.door + 3 && f < T.door + 12) this.impact(f, "d", T.door + 3, [-0.7, 1, 2], "#ffd21e", 0.8);
    if (f >= T.window + 3 && f < T.window + 12) this.impact(f, "w", T.window + 3, [1, 3, 2], "#ffd21e", 0.8);
    if (f >= T.chim + 3 && f < T.chim + 12) this.impact(f, "c", T.chim + 3, [1, 5.5, -0.8], "#ffd21e", 0.8);
    // tornado
    const tx = this.torX(f), tz = this.torZ(f), tOn = f >= T.torn - 2 && f < T.ground;
    this.tor.visible = tOn; this.tor.position.set(tx, 0, tz); this.tor.scale.setScalar(0.6 + 0.4 * E(f, T.torn, T.fly));
    this.torLayers.forEach((m, i) => { m.rotation.y = -t * (3 + i * 1.5); m.rotation.z = 0.04 * Math.sin(t * 2 + i); });
    for (let i = 0; i < 40; i++) { const a = -t * (2.5 + hash(i)) + i * 2.4, y = 2 + 52 * ((hash(i + 3) + t * 0.15) % 1), r = 3 + y * 0.24;
      this.tmp.position.set(r * Math.cos(a), y, r * Math.sin(a)); this.tmp.rotation.set(t * 3 + i, t * 2, i); this.tmp.scale.setScalar(0.5 + 1.2 * hash(i + 7)); this.tmp.updateMatrix(); this.debris.setMatrixAt(i, this.tmp.matrix); }
    this.debris.instanceMatrix.needsUpdate = true;
    if (tOn) for (let k = 0; k < 3; k++) this.puffs.put([tx + 6 * Math.cos(t * 5 + k * 2.1), 0.8, tz + 6 * Math.sin(t * 5 + k * 2.1)], 5, "#9a8a70", 0.5);
    // mansion parts fly
    for (const p of this.parts) {
      const u = (f - p.f0) / 30; p.m.visible = !(f >= T.ground);
      if (u <= 0) { p.m.position.set(...p.home); p.m.rotation.set(0, 0, 0); continue; }
      const c0x = this.torX(p.f0), c0z = this.torZ(p.f0), dx = p.home[0] - c0x, dz = p.home[2] - c0z, r0 = Math.hypot(dx, dz), a0 = Math.atan2(dz, dx);
      const cx = this.torX(f), cz = this.torZ(f), r = r0 * Math.max(0.35, 1 - 0.8 * u) + 6 * u * u, a = a0 + 2.2 * u + 0.8 * u * u;
      p.m.position.set(cx + r * Math.cos(a), p.home[1] + 4 * u + 9 * u * u, cz + r * Math.sin(a));
      p.m.rotation.set(u * (2 + 3 * hash(p.seed)), u * (1 + 2 * hash(p.seed + 1)), u * (1.5 + 2 * hash(p.seed + 2)));
      if (p.m.position.y > 140) p.m.visible = false;
    }
    // Noob
    const n = this.noob; n.visible = f < T.ground;
    if (f < T.s2) { n.position.set(-3, 0, 2.6); n.rotation.y = 0.3; pose(n, "idle", t); setFace(n, f < T.s1 ? "sad" : "smile"); }
    else if (f < T.torn) { n.position.set(-3.3, 0, 0.6); n.rotation.y = Math.PI / 2; pose(n, "build", t); setFace(n, "grin"); }
    else if (f < T.tiny) { n.position.set(-0.7, 0, 2.6); n.rotation.y = 0.0; pose(n, "idle", t); setFace(n, "shock"); }
    else { n.position.set(-0.7, 0, 2.6); n.rotation.y = 0.0; pose(n, f >= T.still ? "wave" : "idle", t); setFace(n, "smirk"); }
    // the rich kid
    const k = this.rich; k.visible = f < T.ground; k.scale.setScalar(1);
    if (f < T.torn) { k.position.set(21, 0.6, 6.2); k.rotation.y = f < T.pool ? -0.4 : 0.2; pose(k, f < T.s1 + 20 ? "point" : f < T.s2 ? "wave" : "laugh", t); setFace(k, f < T.s1 + 20 ? "smirk" : "laugh"); if (f < T.s1) { k.position.set(9, 0, 5); k.rotation.y = -1.0; pose(k, "laugh", t); setFace(k, "laugh"); } }
    else if (f < T.kid + 2) { k.position.set(21, 0.6, 9.6); k.rotation.y = 0; pose(k, f < T.fly ? "idle" : "flail", t); setFace(k, "shock"); k.rotation.y = f < T.fly ? 0 : 0.4 * Math.sin(t * 9); }
    else { const u = (f - T.kid - 2) / 30; const cx = this.torX(f), cz = this.torZ(f);
      k.position.set(lerp(21, cx, Math.min(1, u * 1.4)) + 3 * Math.sin(u * 6), 0.6 + 6 * u + 12 * u * u, lerp(9.6, cz, Math.min(1, u * 1.4)) + 3 * Math.cos(u * 6)); k.rotation.set(u * 5, u * 7, u * 3); pose(k, "flail", t); setFace(k, "shock"); }
    // crowd: pointing and laughing until the storm, then running
    this.crowd.forEach((a, i) => { a.visible = f < T.ground; const x = -7 + i * 2.6, z = 11 + 1.6 * hash(i);
      if (f < T.s2) { a.position.set(x, 0, z); a.rotation.y = Math.PI + Math.atan2(x - 0, z - 0) * 0.6; pose(a, i % 2 ? "point" : "laugh", t + i); setFace(a, i % 3 ? "laugh" : "grin"); }
      else if (f < T.torn) { a.position.set(x, 0, z + 3); a.rotation.y = Math.PI; pose(a, "laugh", t + i * 0.3); setFace(a, "laugh"); }
      else { const u = Math.max(0, f - T.torn) / 30; a.position.set(x - 14 * u, 0, z + 2 + 4 * u); a.rotation.y = -1.3; pose(a, "run", t + i); setFace(a, "shock"); }
      if (f >= T.toilet && f < T.s1) { a.position.set(-4 + i * 1.7, 0, 7 + (i % 2) * 1.4); a.rotation.y = Math.PI; }
    });
    // the basement party
    this.party.forEach((a, i) => { const x = -10 + (i % 5) * 4.6 + (i >= 5 ? 2.3 : 0), z = i >= 5 ? -2 : -6.5; a.position.set(x, -14.8, z); a.rotation.y = 0.3 * Math.sin(i * 2);
      pose(a, i % 3 === 0 ? "cheer" : "dance", t + i * 0.4); setFace(a, i % 2 ? "grin" : "laugh"); });
    if (f >= T.ground) { n.visible = true; n.position.set(0, -14.8, 0.5); n.rotation.y = 0; pose(n, "cheer", t); setFace(n, "grin");
      k.visible = f >= T.base; k.position.set(-8, -13.8, -9.4); k.rotation.set(0, 0, 0); pose(k, "sit", t); k.position.y = -13.4; setFace(k, "sad"); }
    if (f >= T.ground) this.shakes.length; void cl;
    this.finish();
    return this.cam(f);
  }
}
