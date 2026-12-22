// rbx "In this town, everybody opens boxes" (21.12.2026), long-form in the structure of the owner's reference reel: first-person kid
// narrator (Milo), a giant set piece (a mountain of cardboard boxes) that looms over low avatar-height shots, a gag list about how the
// town works (goat bank, tools, bulldozer neighbour, grandpa), the whole town at once, one box left: empty; the golden key was on the
// dog's collar since shot 1 (replay of the first shot with a ring). Original story, original blocky avatars, no logos or game assets.
import * as THREE from "three";
import words from "../../../data/rbx_box_mountain_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { avatar2, PLAYER2, SKIN, grassMat, softClouds } from "./rbxkit";
import { RbxStage, avatar, pose, setFace, P, GOLD, box, mk, studMat, shot, PLAYER, Av, AvO, E, cl, lerp, hash, mixO, camOf, V3, Cam, Pose, Expr } from "./rbxkit";

export const BMW = words.words as Word[];
export const BM_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(BMW, BM_FRAMES);
export const BM_KEYS = ["town", "mountain", "boxes", "golden", "key", "vault", "forty-two", "tape", "milo", "everybody", "goat", "coin", "rich", "tools", "chainsaw", "bulldozer", "grandpa", "tweezers", "biscuit", "enough", "whole", "hill", "heap", "one", "mayor", "empty", "silence", "sneezed", "collar", "jingled", "shiny", "key-shaped", "first", "shot", "see"];

const M: V3 = [0, 0, -36], MR = 24, MH = 28;               // the mountain
const HOME: V3 = [4, 0, 6], DOG0: V3 = [6.6, 0, 6.4];       // Milo + Biscuit at the start
const BOX_END: V3 = [0, 0, -20], MILO_END: V3 = [3.6, 0, -13.6], DOG_END: V3 = [5.9, 0, -13.2];
const OLD: V3 = [-9, 0, -8], GOAT: V3 = [20, 0, -4], VAULT: V3 = [-22, 0, -8], BOXHOUSE: V3 = [24, 0, -20], GRAN: V3 = [-14, 0, 4], STAND: V3 = [9.5, 0, 3];
const KEY_LOCAL: V3 = [0, 1.55, 1.62];

const cardTex = () => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = "#c8945a"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(90,50,10,0.25)"; g.fillRect(0, 0, 128, 6); g.fillRect(0, 122, 128, 6); g.fillRect(0, 0, 6, 128); g.fillRect(122, 0, 6, 128);
  g.fillStyle = "#e8d6a8"; g.fillRect(52, 0, 24, 128); g.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i < 30; i++) g.fillRect(8 + (i * 37) % 110, 8 + (i * 53) % 110, 10, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

type Dog = THREE.Group & { u: { body: THREE.Group; legs: THREE.Group[]; tail: THREE.Mesh; head: THREE.Group } };
const dog = (): Dog => { const g = new THREE.Group() as Dog, body = new THREE.Group(); g.add(body);
  const fur = P("#d89a4a", 0.6), dark = P("#7a4a22", 0.6);
  mk(box(1.4, 1.1, 2.6), fur, [0, 1.45, 0], body);
  const head = new THREE.Group(); head.position.set(0, 2.25, 1.35); body.add(head);
  mk(box(1.2, 1.1, 1.1), fur, [0, 0.15, 0.1], head); mk(box(0.7, 0.5, 0.5), P("#f0c890", 0.6), [0, -0.05, 0.8], head); mk(box(0.3, 0.22, 0.15), P("#111", 0.3), [0, 0.12, 1.06], head);
  for (const x of [-0.3, 0.3]) { mk(box(0.16, 0.22, 0.05), P("#111", 0.2), [x, 0.4, 0.66], head); mk(box(0.32, 0.7, 0.18), dark, [x * 2.1, 0.35, -0.1], head).rotation.z = x > 0 ? -0.25 : 0.25; }
  // the collar + the golden key (visible from the very first shot)
  const col = mk(new THREE.TorusGeometry(0.62, 0.1, 8, 24), P("#d8342a", 0.4), [0, 1.98, 1.1], body); col.rotation.x = Math.PI / 2 - 0.5;
  const key = new THREE.Group(); key.position.set(...KEY_LOCAL); body.add(key); const gm = GOLD();
  mk(new THREE.TorusGeometry(0.13, 0.045, 8, 16), gm, [0, 0.12, 0], key); mk(box(0.07, 0.4, 0.07), gm, [0, -0.15, 0], key); mk(box(0.15, 0.06, 0.06), gm, [0.08, -0.3, 0], key); mk(box(0.12, 0.06, 0.06), gm, [0.06, -0.2, 0], key);
  const legs: THREE.Group[] = [];
  for (const [x, z] of [[-0.45, 0.9], [0.45, 0.9], [-0.45, -0.9], [0.45, -0.9]]) { const l = new THREE.Group(); l.position.set(x, 0.95, z); body.add(l); mk(box(0.42, 0.95, 0.42), fur, [0, -0.47, 0], l); legs.push(l); }
  const tail = mk(box(0.22, 0.22, 0.9), fur, [0, 1.9, -1.55], body); tail.geometry.translate(0, 0, -0.3);
  g.u = { body, legs, tail, head }; return g; };
const dogPose = (d: Dog, p: "idle" | "walk" | "sit", t: number) => { const { body, legs, tail, head } = d.u;
  body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); legs.forEach((l) => l.rotation.set(0, 0, 0)); head.rotation.set(0, 0.2 * Math.sin(t * 1.3), 0);
  tail.rotation.set(0.5, 0.5 * Math.sin(t * 14), 0);
  if (p === "walk") { legs.forEach((l, i) => (l.rotation.x = 0.6 * Math.sin(t * 12 + (i % 3 ? Math.PI : 0)))); body.position.y = 0.06 * Math.abs(Math.sin(t * 12)); }
  if (p === "sit") { body.rotation.x = -0.35; body.position.set(0, -0.15, -0.35); legs[2].rotation.x = 1.3; legs[3].rotation.x = 1.3; legs[0].rotation.x = 0.35; legs[1].rotation.x = 0.35; head.rotation.x = 0.3; } };

export const goat = () => { const g = new THREE.Group(); const w = P("#f4f2ec", 0.6);
  mk(box(1.8, 1.5, 3.0), w, [0, 2.0, 0], g); for (const [x, z] of [[-0.6, 1], [0.6, 1], [-0.6, -1], [0.6, -1]]) mk(box(0.45, 1.3, 0.45), w, [x, 0.65, z], g);
  mk(box(1.2, 1.2, 1.3), w, [0, 3.1, 1.8], g); mk(box(0.4, 0.6, 0.3), P("#d8d0c0"), [0, 2.3, 2.3], g);
  for (const x of [-0.35, 0.35]) { mk(new THREE.ConeGeometry(0.16, 0.9, 6), P("#8a7a60"), [x, 4.0, 1.6], g).rotation.x = -0.5; mk(box(0.18, 0.24, 0.05), P("#111", 0.2), [x, 3.3, 2.46], g); }
  const sh = GOLD(); mk(box(1.3, 0.14, 0.1), sh, [0, 3.45, 2.5], g); for (const x of [-0.32, 0.32]) mk(box(0.46, 0.3, 0.08), P("#111", 0.15), [x, 3.3, 2.5], g);
  const ch = mk(new THREE.TorusGeometry(0.75, 0.1, 8, 28), GOLD(), [0, 2.65, 1.6], g); ch.rotation.x = 1.0; return g; };

export class BoxMountainStage extends RbxStage {
  T = { s0: 0, ten: sw(0, "ten"), gold: sw(0, "golden"), vault: s(1), vault2: s(2), guy: s(3), opened: s(4), age: s(5), tape: s(6), milo: s(7), every: sw(7, "everybody"),
    sched: s(8), how: s(9), open: s(10), feed: sw(10, "feed"), coin: s(11), rich: s(12), tools: s(13), list: s(14), bull: s(15), lives: s(16), gran: s(17), stare: s(18),
    pops: sw(18, "until"), me: s(19), twz: s(20), dog: s(21), enough: s(22), whole: s(23), swarm: s(24), bulld2: sw(24, "bulldozer"), gran2: sw(24, "grandpa"),
    hill: s(25), heap: s(26), one: s(27), mayor: s(28), empty: s(29), silence: s(30), sneeze: s(31), sat: s(32), collar: sw(32, "collar"), golden: s(33), shiny: s(34),
    shaped: s(35), replay: s(36), see: s(37), end: BM_FRAMES };
  mtn = new THREE.Group(); boxes!: THREE.InstancedMesh; fly!: THREE.InstancedMesh; tmp = new THREE.Object3D(); cardM: THREE.MeshStandardMaterial;
  milo: Av; old: Av; gran: Av; mayor: Av; neigh: Av; feeder: Av; crowd: Av[] = []; biscuit: Dog; goat: THREE.Group; ring: THREE.Mesh;
  lastBox = new THREE.Group(); lid!: THREE.Group; granBox = new THREE.Group(); granLid!: THREE.Group; dozer = new THREE.Group(); tweez = new THREE.Group(); tape = new THREE.Group();
  constructor() {
    super(); const T = this.T; this.end = BM_FRAMES; const R = this.root;
    mk(box(500, 1, 500), grassMat(160), [0, -0.5, 0], R).receiveShadow = true; void studMat;
    this.blockClouds.forEach((c) => (c.visible = false)); softClouds(this.scene);
    this.skyMat.uniforms.top.value.set("#1f6fe0"); this.sky0.top.set("#1f6fe0"); this.sky0.hor.set("#cfe8ff"); this.sun.intensity = this.base.sun = 3.2;
    this.cardM = new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.75 });
    // ---- the mountain: ~1300 boxes in a cone ----
    this.mtn.position.set(...M); R.add(this.mtn); const N = 1300;
    this.boxes = new THREE.InstancedMesh(box(1, 1, 1), this.cardM, N); this.boxes.castShadow = true; this.boxes.receiveShadow = true; this.mtn.add(this.boxes);
    for (let i = 0; i < N; i++) { const r = MR * Math.sqrt(hash(i * 3.3)), a = hash(i * 7.1) * Math.PI * 2, top = MH * (1 - r / MR);
      const sc = 1.6 + 1.6 * hash(i + 0.5); this.tmp.position.set(r * Math.cos(a), Math.max(sc / 2, top * (0.55 + 0.45 * hash(i * 1.7))), r * Math.sin(a));
      this.tmp.rotation.set(0.25 * (hash(i + 3) - 0.5), hash(i + 9) * 3, 0.25 * (hash(i + 4) - 0.5)); this.tmp.scale.set(sc, sc * (0.7 + 0.3 * hash(i + 2)), sc * (0.8 + 0.4 * hash(i + 6))); this.tmp.updateMatrix(); this.boxes.setMatrixAt(i, this.tmp.matrix); }
    // flying boxes (tossed by diggers / the swarm)
    this.fly = new THREE.InstancedMesh(box(1, 1, 1), this.cardM, 70); this.fly.castShadow = true; R.add(this.fly);
    { const sc = new THREE.InstancedMesh(box(1, 0.06, 1), this.cardM, 260); const tu = new THREE.InstancedMesh(new THREE.ConeGeometry(0.18, 0.7, 4), P("#4aa83a", 0.8), 900);
      for (let i = 0; i < 260; i++) { const a = hash(i * 1.3) * 6.283, r = 6 + 40 * Math.sqrt(hash(i * 2.9)); this.tmp.position.set(Math.cos(a) * r, 0.04, -12 + Math.sin(a) * r * 0.7);
        this.tmp.rotation.set(0, hash(i) * 3, (hash(i + 4) - 0.5) * 0.1); const k = 0.5 + 1.4 * hash(i + 7); this.tmp.scale.set(k, 1, k * (0.6 + 0.6 * hash(i + 9))); this.tmp.updateMatrix(); sc.setMatrixAt(i, this.tmp.matrix); }
      for (let i = 0; i < 900; i++) { this.tmp.position.set((hash(i * 3.7) - 0.5) * 90, 0.3, (hash(i * 5.1) - 0.5) * 70 - 5); this.tmp.rotation.set((hash(i) - 0.5) * 0.4, hash(i + 1) * 3, (hash(i + 2) - 0.5) * 0.4); this.tmp.scale.setScalar(0.6 + 0.8 * hash(i + 3)); this.tmp.updateMatrix(); tu.setMatrixAt(i, this.tmp.matrix); }
      sc.receiveShadow = true; R.add(sc, tu); }
    // ---- town backdrop: blocky houses far left/right ----
    for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, x = side * (40 + 14 * (i >> 1) * 0.5 + 8 * hash(i)), z = -20 - 30 * hash(i + 4);
      mk(box(9, 7, 9), P(["#f4e0b0", "#b0d8ff", "#ffc8a8", "#d8f0c0"][i % 4], 0.6), [x, 3.5, z], R); mk(box(10, 1.2, 10), P(["#d8342a", "#3a6ad8", "#5a3a2a"][i % 3], 0.5), [x, 7.6, z], R); }
    // ---- the vault ----
    const v = new THREE.Group(); v.position.set(...VAULT); v.rotation.y = 0.5; R.add(v);
    mk(box(11, 9, 3), P("#9aa2ac", 0.5), [0, 4.5, 0], v); const dr = mk(new THREE.CylinderGeometry(3, 3, 0.6, 40).rotateX(Math.PI / 2), P("#c8ced6", 0.25), [0, 4.3, 1.6], v); void dr;
    for (let i = 0; i < 6; i++) { const sp = mk(box(0.25, 2.4, 0.25), P("#555", 0.3), [0, 4.3, 2.05], v); sp.rotation.z = (i / 6) * Math.PI; }
    mk(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 16).rotateX(Math.PI / 2), P("#555", 0.3), [0, 4.3, 2.1], v);
    // ---- goat bank: coin pile + flattened stack ----
    mk(new THREE.CylinderGeometry(3.4, 4.2, 1.2, 28), GOLD(), [GOAT[0], 0.6, GOAT[2]], R);
    for (let i = 0; i < 24; i++) mk(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 16), GOLD(), [GOAT[0] + 4.5 * Math.cos(i) * (0.8 + 0.4 * hash(i)), 0.06, GOAT[2] + 4.5 * Math.sin(i) * (0.8 + 0.4 * hash(i))], R);
    for (let i = 0; i < 9; i++) mk(box(3, 0.12, 2.2), this.cardM, [GOAT[0] - 5.5, 0.07 + i * 0.13, GOAT[2] + 2.5], R).rotation.y = 0.2 * hash(i);
    this.goat = goat(); R.add(this.goat);
    // ---- tool stand ----
    const st = new THREE.Group(); st.position.set(...STAND); st.rotation.y = -0.4; R.add(st);
    mk(box(4.6, 0.3, 2), P("#a06a3a", 0.6), [0, 2.4, 0], st); for (const [x, z] of [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]]) mk(box(0.25, 2.4, 0.25), P("#7a4a22"), [x, 1.2, z], st);
    const sc = new THREE.Group(); sc.position.set(-1.5, 2.6, 0); st.add(sc); for (const r of [0.4, -0.4]) { const b = mk(box(0.12, 0.06, 1.4), P("#c8ced6", 0.2), [0, 0, 0], sc); b.rotation.y = r; mk(new THREE.TorusGeometry(0.2, 0.06, 6, 12).rotateX(Math.PI / 2), P("#d8342a"), [Math.sin(r) * -0.8, 0, -0.75], sc); }
    mk(box(0.3, 0.25, 0.9), P("#ffd21e", 0.4), [0, 2.68, 0], st); mk(box(0.06, 0.05, 0.3), P("#c8ced6", 0.2), [0, 2.7, 0.55], st);
    mk(box(0.8, 0.7, 1.0), P("#ff7a1a", 0.4), [1.5, 2.9, -0.2], st); mk(box(0.18, 0.3, 1.6), P("#8a8a90", 0.3), [1.5, 2.8, 0.9], st);
    // ---- the neighbour's box house + bulldozer ----
    const bh = new THREE.Group(); bh.position.set(...BOXHOUSE); bh.rotation.y = -0.3; R.add(bh);
    mk(box(9, 8, 9), this.cardM, [0, 4, 0], bh); mk(box(2, 3.6, 0.1), P("#4a2a10"), [-2, 1.8, 4.52], bh); mk(box(2.2, 1.6, 0.1), P("#2a1a0a"), [2, 5, 4.52], bh);
    mk(box(4.6, 0.12, 9.2), this.cardM, [-2.5, 8.4, 0], bh).rotation.z = 0.5; mk(box(4.6, 0.12, 9.2), this.cardM, [2.5, 8.4, 0], bh).rotation.z = -0.5;
    R.add(this.dozer); const yl = P("#ffc21e", 0.4);
    mk(box(3.6, 1.6, 4.6), yl, [0, 1.6, 0], this.dozer); mk(box(3.0, 2.2, 2.2), yl, [0, 3.5, -0.8], this.dozer); mk(box(2.6, 1.6, 0.1), P("#8ad8ff", 0.1, 0.2), [0, 3.7, 0.32], this.dozer);
    for (const x of [-2, 2]) mk(box(0.9, 1.3, 5.2), P("#222", 0.8), [x, 0.65, 0], this.dozer); mk(box(5.2, 1.8, 0.3), P("#9a9aa0", 0.3), [0, 1.2, 3.2], this.dozer);
    // ---- grandpa's box, the last box, tape pile ----
    const mkBox = (g: THREE.Group, s0: number) => { mk(box(s0, s0 * 0.8, s0), this.cardM, [0, s0 * 0.4, 0], g); const lid = new THREE.Group(); lid.position.set(0, s0 * 0.8, -s0 / 2); g.add(lid);
      mk(box(s0 * 1.02, 0.08, s0 / 2), this.cardM, [0, 0, s0 / 4], lid); const l2 = mk(box(s0 * 1.02, 0.08, s0 / 2), this.cardM, [0, 0, s0 * 0.75], lid); void l2; return lid; };
    this.granBox.position.set(GRAN[0], 0, GRAN[2] + 3.6); R.add(this.granBox); this.granLid = mkBox(this.granBox, 2.2);
    this.lastBox.position.set(...BOX_END); R.add(this.lastBox); this.lid = mkBox(this.lastBox, 2.6);
    mk(box(2.4, 0.06, 2.4), P("#3a2410", 0.9), [0, 0.05, 0], this.lastBox);
    this.tape.position.set(OLD[0] + 2.6, 0, OLD[2] + 0.5); R.add(this.tape);
    for (let i = 0; i < 16; i++) mk(new THREE.TorusGeometry(0.4, 0.16, 8, 16).rotateX(Math.PI / 2), P("#e8d6a8", 0.3), [(hash(i) - 0.5) * 2.2, 0.16 + 0.3 * Math.floor(i / 6), (hash(i + 5) - 0.5) * 2.2], this.tape);
    // ---- cast ----
    this.milo = avatar2({ skin: SKIN[1], shirt: "#2a7ae0", print: "star", printCol: "#1a3a8a", pants: "#26324a", shoes: "#f4f4f4", hair: "spiky", hairCol: "#7a3e16" }); R.add(this.milo);
    this.milo.u.hand.add(this.tweez); for (const x of [-0.07, 0.07]) mk(box(0.06, 0.06, 0.9), P("#c8ced6", 0.15), [x, 0, 0.45], this.tweez).rotation.y = x * 0.6;
    this.old = avatar2({ skin: SKIN[0], shirt: "#c0502a", print: "pocket", printCol: "#7a2a10", pants: "#3a5ad0", shoes: "#4a2a10", hair: "short", hairCol: "#8a8a8a", beard: "#9a9a9a", hat: "cap", hatCol: "#2a6a3a" }); R.add(this.old);
    this.gran = avatar2({ skin: SKIN[2], shirt: "#8a4ad8", print: "none", pants: "#5a3a22", shoes: "#2a1a10", hair: "short", hairCol: "#e8e8e8", glasses: true, beard: "#e8e8e8" }); R.add(this.gran);
    this.mayor = avatar2({ skin: SKIN[5], shirt: "#1a1a2a", print: "pocket", printCol: "#f4f4f4", pants: "#1a1a2a", shoes: "#111", hair: "short", hairCol: "#4a2a10", hat: "top" }); R.add(this.mayor);
    mk(box(0.12, 1.4, 1.3), P("#d81e2a"), [0, 3.4, 0.52], this.mayor.u.body).rotation.z = 0.7;
    this.neigh = avatar2(PLAYER2(5, { hat: "hard", hatCol: "#ffb21e", hair: "short" })); R.add(this.neigh);
    this.feeder = avatar2(PLAYER2(2)); R.add(this.feeder);
    for (let i = 0; i < 18; i++) { const a = avatar2(PLAYER2(i + 7)); R.add(a); this.crowd.push(a); }
    this.biscuit = dog(); R.add(this.biscuit);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.14, 10, 48), new THREE.MeshBasicMaterial({ color: "#ffe01e", depthTest: false, transparent: true })); this.ring.renderOrder = 20; R.add(this.ring);
    // ---- shots (low, avatar height) ----
    const kE: V3 = [DOG_END[0] + KEY_LOCAL[0], KEY_LOCAL[1] - 0.25, DOG_END[2] + KEY_LOCAL[2] - 0.35];
    this.cams = [
      shot(0, [5.4, 4.2, 3], 13, 16, 84, 56, 0.92),                         // the mountain looms; Milo + Biscuit (key on collar) small in front
      shot(T.ten, [-4, 4, -10], 22, 16, 70, 56, 0.9),                   // diggers at the base
      shot(T.gold, [0, 20, -30], 30, 8, 95, 44, 0.85),                  // a glint near the top
      shot(T.vault, [-21, 4.5, -7], 20, 3, 60, 44, 0.88),               // the town vault
      shot(T.vault2, [-21.5, 4.3, -7.4], 12, 0, 70, 42, 0.85),
      shot(T.guy, [-9, 3, -8], 22, 4, 110, 46, 0.88),                   // see that guy?
      shot(T.opened, [-9, 3, -8], 13, 6, 60, 44, 0.86),                 // opening boxes, tossing them
      shot(T.age, [-8, 3.8, -8], 13, 14, 100, 52, 0.88),                  // he's forty-two (beard)
      shot(T.tape, [-7.5, 2, -7.5], 12, 12, 80, 44, 0.86),              // a lot of tape
      shot(T.milo, [4, 3.4, 6], 15, 14, 92, 56, 0.9),                   // my name is Milo
      shot(T.every, [0, 4, -8], 32, 3, 85, 48, 0.9),                    // everybody opens boxes
      shot(T.sched, [8, 3, -9], 18, 3, 125, 46, 0.86),
      shot(T.how, [5, 3.4, 5], 15, 15, 66, 56, 0.9),                     // here's how it works
      shot(T.open, [15, 2.5, -1], 13, 6, 105, 44, 0.86),                // flatten it
      shot(T.feed, [19, 3.4, -2.5], 13, 3, 110, 44, 0.86),              // feed it to the goat
      shot(T.coin, [18, 3.6, -1], 15, 15, 100, 56, 0.9),                // one coin per box
      shot(T.rich, [20, 3, -4], 17, -4, 80, 46, 0.88),                  // the goat is very rich (low hero angle)
      shot(T.tools, [8, 3, 4], 13, 5, 105, 44, 0.86),                   // tools
      shot(T.list, [9.5, 2.6, 3], 6.5, 18, 85, 42, 0.85),               // scissors, cutter, chainsaw
      shot(T.bull, [15, 3, -16], 15, 30, 75, 56, 0.9),               // bulldozer
      shot(T.lives, [24, 4.2, -20], 19, 2, 100, 44, 0.86),              // lives inside a box
      shot(T.gran, [-14, 3.4, 5], 16, 15, 30, 56, 0.9),                 // grandpa
      shot(T.stare, [-14, 3.8, 5], 12, 16, 70, 50, 0.88),
      shot(T.pops, [-14, 2, 7.2], 8, 12, 40, 44, 0.85),                 // the box opens itself
      shot(T.me, [5, 3.6, 6], 12, 14, 96, 54, 0.9),                      // and me?
      shot(T.twz, [5.1, 3, 6.6], 5.5, 8, 70, 40, 0.85),                 // tweezers
      shot(T.dog, [6.6, 2, 6.4], 9, 5, 165, 42, 0.86),                  // a dog named Biscuit (side; the key is right there)
      shot(T.enough, [0, 3.3, -2], 20, 2, 95, 46, 0.88),                // everyone had had enough
      shot(T.whole, [0, 3, -6], 26, 3, 140, 48, 0.9),                   // the whole town runs
      shot(T.swarm, [0, 7, -26], 44, 5, 100, 48, 0.9),                  // the swarm
      shot(T.bulld2, [10, 3, -16], 17, 3, 120, 46, 0.86),
      shot(T.gran2, [-6, 3.4, -11], 11, 2, 80, 44, 0.86),
      shot(T.hill, [0, 6, -32], 50, 4, 90, 48, 0.92),                   // hill
      shot(T.heap, [0, 3, -28], 34, 4, 70, 46, 0.9),                    // heap
      shot(T.one, [0, 2, -20], 22, 8, 95, 46, 0.88),                  // one box left
      shot(T.mayor, [-0.6, 2.8, -18.8], 13, 24, 165, 54, 0.9),                // the mayor opens it
      shot(T.empty, [0, 0.8, -20], 7.5, 74, 90, 44, 0.9),                 // empty
      shot(T.silence, [0, 3, -19], 20, 18, 105, 58, 0.9),             // total silence
      shot(T.sneeze, [-5, 3, -16.5], 11, 6, 120, 44, 0.86),              // the goat sneezed
      shot(T.sat, [4.6, 2.8, -13.4], 15, 14, 100, 56, 0.9),             // Biscuit sits next to Milo
      shot(T.collar, [kE[0], kE[1] + 0.3, kE[2]], 4.5, 4, 95, 40, 0.8),  // collar jingles
      shot(T.golden, kE, 2.6, 3, 80, 38, 0.85),
      shot(T.shiny, kE, 2.3, 10, 108, 38, 0.85),
      shot(T.shaped, kE, 2.8, 16, 90, 38, 0.85),
      shot(T.replay, [5.4, 4.2, 3], 13, 16, 84, 56, 1.0),                  // (overridden: the first shot again, ring + push to the key)
      shot(T.see, [4.6, 3, -13.4], 14, 12, 92, 54, 0.86),                // did you see it?
    ];
    this.shakes = [[T.bull + 8, 0.5], [T.swarm, 0.6], [T.bulld2 + 4, 0.7], [T.sneeze + 6, 0.5], [T.empty, 0.3]];
  }
  level(f: number) { const T = this.T; return f < T.hill ? 1 : f < T.heap ? lerp(1, 0.45, E(f, T.hill, T.heap)) : f < T.one ? lerp(0.45, 0.12, E(f, T.heap, T.one)) : lerp(0.12, 0, E(f, T.one, T.one + 8)); }
  av(a: Av, p: V3, ry: number, ps: Pose, t: number, e: Expr) { a.visible = true; a.position.set(...p); a.rotation.set(0, ry, 0); pose(a, ps, t); setFace(a, e); }

  pose(f0: number): Cam {
    this.reset(); const T = this.T; const rep = f0 >= T.replay && f0 < T.see; const f = rep ? 14 + (f0 - T.replay) * 0.4 : f0, t = f / 30;
    const lv = this.level(f); this.mtn.visible = lv > 0.001; this.mtn.scale.set(0.35 + 0.65 * lv, Math.max(0.001, lv), 0.35 + 0.65 * lv);
    this.lastBox.visible = f >= T.one - 2;
    this.lid.rotation.x = -1.8 * E(f, T.mayor + 8, T.mayor + 20);
    this.granLid.rotation.x = -2.4 * E(f, T.pops + 6, T.pops + 14);
    if (f >= T.pops + 6 && f < T.pops + 20) this.impact(f, "g", T.pops + 6, [GRAN[0], 2.2, GRAN[2] + 3.6], "#ffd21e", 0.8);
    if (f >= T.gold && f < T.gold + 30) { const k = Math.sin(Math.PI * cl((f - T.gold) / 30)); this.glowP.put([0, 19, -27], 3.5 * k, "#ffe680", 0.9 * k); this.glowP.put([0, 19, -27], 1.4 * k, "#ffffff", k); }
    // ---- flying boxes: the old guy tosses (opened..milo), the swarm tosses (swarm..one) ----
    let n = 0; const fl = (p: V3, s0: number, rot: number) => { if (n >= 70) return; this.tmp.position.set(...p); this.tmp.rotation.set(rot, rot * 0.7, rot * 0.3); this.tmp.scale.setScalar(s0); this.tmp.updateMatrix(); this.fly.setMatrixAt(n++, this.tmp.matrix); };
    if (f >= T.guy && f < T.milo) for (let i = 0; i < 4; i++) { const u = ((f / 30 + i * 0.37) % 1.5) / 1.5; fl([OLD[0] - 1 - 4 * u, 4 + 5 * u - 8 * u * u, OLD[2] - 1 - 3 * u + i * 0.6], 1.3, u * 6 + i); }
    if (f >= T.swarm && f < T.one) for (let i = 0; i < 60; i++) { const a = hash(i * 2.2) * Math.PI * 2, u = ((f / 30) * (0.7 + 0.4 * hash(i)) + hash(i * 5)) % 1, r0 = (MR * lv) * 0.5, r1 = r0 + 14 + 8 * hash(i + 1);
      const h0 = MH * lv * 0.5; fl([M[0] + Math.cos(a) * lerp(r0, r1, u), Math.max(0.6, h0 + 10 * u - (h0 + 10) * u * u * 1.0), M[2] + Math.sin(a) * lerp(r0, r1, u)], 1.6 + hash(i), u * 8 + i); }
    this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true; this.fly.visible = n > 0;
    // ---- Milo ----
    const m = this.milo; this.tweez.visible = f >= T.me && f < T.enough;
    if (f < T.enough) { const ps: Pose = f >= T.milo && f < T.how ? "wave" : f >= T.how && f < T.tools ? "point" : f >= T.twz && f < T.enough ? "build" : "idle";
      const pos: V3 = f >= T.tools && f < T.bull ? [STAND[0] - 2.2, 0, STAND[2] + 2.6] : HOME;
      this.av(m, pos, f >= T.tools && f < T.bull ? 0.9 : 0, ps, t, f >= T.twz ? "smile" : f >= T.how ? "grin" : "smile"); }
    else if (f < T.one) { const u = E(f, T.enough + 20, T.swarm + 20); this.av(m, [lerp(HOME[0], 6, u), 0, lerp(HOME[2], -8, u)], Math.PI, u > 0 && u < 1 ? "run" : f < T.whole ? "point" : "build", t, "angry"); if (f < T.whole) m.rotation.y = 0; }
    else this.av(m, MILO_END, f >= T.sat ? 0 : Math.atan2(BOX_END[0] - MILO_END[0], BOX_END[2] - MILO_END[2]), f >= T.see ? "point" : "idle", t, f >= T.golden ? "shock" : f >= T.empty ? "sad" : "smile");
    if (f >= T.see) setFace(m, "grin");
    // ---- Biscuit ----
    const d = this.biscuit; d.rotation.set(0, 0, 0);
    if (f < T.enough) { d.position.set(...DOG0); dogPose(d, "idle", t); }
    else if (f < T.sat) { d.position.set(DOG0[0], 0, lerp(DOG0[2], -6, E(f, T.whole, T.one))); d.rotation.y = f < T.whole ? 0 : Math.PI; dogPose(d, f > T.whole && f < T.one ? "walk" : "idle", t); if (f >= T.one) { d.position.set(10, 0, -9); d.rotation.y = -2.4; } }
    else { const u = E(f, T.sat, T.sat + 36); d.position.set(lerp(10, DOG_END[0], u), 0, lerp(-9, DOG_END[2], u)); d.rotation.y = u < 1 ? Math.atan2(DOG_END[0] - 10, DOG_END[2] + 9) : 0; dogPose(d, u < 1 ? "walk" : "sit", t); }
    if (f >= T.collar && f < T.golden + 10) this.impact(f, "k", T.collar + 2, [DOG_END[0], KEY_LOCAL[1], DOG_END[2] + KEY_LOCAL[2]], "#ffe680", 0.3);
    if (f >= T.golden && f < T.replay) { const k = 0.6 + 0.4 * Math.sin(f * 0.6); this.glowP.put([DOG_END[0] + 0.1, KEY_LOCAL[1] + 0.05 - 0.15, DOG_END[2] + KEY_LOCAL[2] + 0.1], 0.18 * k, "#fff6c0", 0.9); }
    // ---- the old guy ----
    this.av(this.old, OLD, 0.25, f >= T.opened && f < T.age ? "build" : f >= T.tape && f < T.milo ? "point" : "idle", t, f >= T.age && f < T.tape ? "sad" : "smile");
    if (f >= T.whole && f < T.one) { const u = E(f, T.whole, T.swarm); this.av(this.old, [lerp(OLD[0], -4, u), 0, lerp(OLD[2], -14, u)], Math.PI, u < 1 ? "run" : "build", t, "angry"); }
    if (f >= T.one) this.av(this.old, [-4.5, 0, -15.5], Math.atan2(4.5, -4.5), "idle", t, f >= T.empty ? "shock" : "smile");
    // ---- goat ----
    const g = this.goat; g.rotation.set(0, 0, 0);
    if (f < T.one) { g.position.set(GOAT[0], 1.2, GOAT[2]); g.rotation.y = -0.6; g.position.y = 1.2 + (f >= T.feed && f < T.rich ? 0.1 * Math.abs(Math.sin(t * 10)) : 0); }
    else { g.position.set(-6, 0, -16.5); g.rotation.y = Math.atan2(6, -3.5); if (f >= T.sneeze + 6 && f < T.sneeze + 18) { g.rotation.x = -0.15; this.impact(f, "s", T.sneeze + 6, [-4.2, 3.2, -18], "#ffffff", 1.4); } }
    if (f >= T.coin + 6 && f < T.coin + 30) { const u = (f - T.coin - 6) / 24; const c = this.tmp; void c; this.glowP.put([GOAT[0] - 1.4, 4 + 2.5 * u - 3 * u * u, GOAT[2] + 2.4], 0.6, "#ffd21e", 1 - u); }
    // ---- feeder (flattens and feeds) ----
    this.av(this.feeder, [GOAT[0] - 6, 0, GOAT[2] + 0.5], 1.2, f >= T.open && f < T.coin ? "build" : "idle", t, "grin"); this.feeder.visible = f < T.enough;
    // ---- neighbour + bulldozer ----
    if (f < T.lives) { this.dozer.position.set(lerp(12, 17, E(f, T.bull, T.lives)), 0, -16); this.dozer.rotation.y = 0.4; this.av(this.neigh, [0, 0, 0], 0, "cheer", t, "grin"); this.dozer.add(this.neigh); this.neigh.position.set(0, 2.4, -0.8); }
    else if (f < T.whole) { this.dozer.position.set(17, 0, -14); this.dozer.rotation.y = 0.4; this.av(this.neigh, [BOXHOUSE[0] + 0.6, 2.8, BOXHOUSE[2] + 3.4], -0.3, "wave", t, "smile"); this.root.add(this.neigh); }
    else { const u = E(f, T.whole, T.hill); this.dozer.position.set(lerp(17, 9, u), 0, lerp(-14, -22, u)); this.dozer.rotation.y = -0.5; this.dozer.add(this.neigh); this.av(this.neigh, [0, 2.4, -0.8], 0, "cheer", t, "angry"); this.neigh.position.set(0, 2.4, -0.8);
      if (f >= T.one) { this.dozer.position.set(9, 0, -24); this.neigh.position.set(0, 2.4, -0.8); setFace(this.neigh, f >= T.empty ? "shock" : "smile"); } }
    // ---- grandpa ----
    if (f < T.whole) this.av(this.gran, GRAN, 0, f >= T.stare && f < T.me ? "idle" : "idle", t * 0.3, "smirk");
    else if (f < T.one) { const u = E(f, T.gran2 - 10, T.hill); this.av(this.gran, [lerp(-10, -3, u), 0, lerp(-6, -16, u)], Math.PI + 0.3, f >= T.gran2 - 10 ? "walk" : "idle", t * 0.6, "smirk"); }
    else this.av(this.gran, [-1.8, 0, -14.2], Math.atan2(1.8, -5.8), "idle", t, "smirk");
    // ---- mayor ----
    this.mayor.visible = f >= T.one - 2 || (f >= T.vault && f < T.guy);
    if (f < T.guy) this.av(this.mayor, [VAULT[0] + 5, 0, VAULT[2] + 5], -0.2, "point", t, "smile");
    else this.av(this.mayor, [-1.3, 0, -17.2], Math.atan2(1.3, -2.8), f >= T.mayor && f < T.empty + 10 ? "build" : "idle", t, f >= T.empty ? "shock" : "smile");
    // ---- crowd ----
    this.crowd.forEach((a, i) => { const ang = (-65 + (130 * i) / 17) * (Math.PI / 180), jit = 2 * hash(i);
      if (f < T.enough) { const r = MR + 2 + jit; const p: V3 = [M[0] + r * Math.sin(ang), 0, M[2] + r * Math.cos(ang)]; this.av(a, p, Math.atan2(M[0] - p[0], M[2] - p[2]), "build", t + i, i % 3 ? "smile" : "grin"); }
      else if (f < T.whole) { const p: V3 = [-12 + (i % 9) * 3, 0, 4 + Math.floor(i / 9) * 3.2]; this.av(a, p, 0, i % 2 ? "point" : "idle", t + i, "angry"); }
      else if (f < T.one) { const u = E(f, T.whole, T.swarm), r = lerp(26, MR * lv * 0.7 + 3, u); const p: V3 = [M[0] + r * Math.sin(ang * 1.6), 0, M[2] + r * Math.cos(ang * 1.6)];
        this.av(a, u < 1 ? [lerp(-12 + (i % 9) * 3, p[0], u), 0, lerp(4, p[2], u)] : p, Math.atan2(M[0] - p[0], M[2] - p[2]), u < 1 ? "run" : "build", t + i, "angry"); }
      else { const aa = Math.PI * 0.08 + (Math.PI * 0.84 * i) / 17, r = 7.5 + 1.6 * (i % 2); const p: V3 = [BOX_END[0] + r * Math.cos(aa), 0, BOX_END[2] - r * Math.sin(aa)];
        this.av(a, p, Math.atan2(BOX_END[0] - p[0], BOX_END[2] - p[2]), "idle", t + i, f >= T.empty ? (f >= T.sneeze + 8 ? "laugh" : "shock") : "smile"); } });
    // ---- replay ring ----
    this.ring.visible = rep; let cam: Cam;
    if (rep) { const u = E(f0, T.replay + 6, T.see - 4); const k0: V3 = [DOG0[0], KEY_LOCAL[1] - 0.2, DOG0[2] + KEY_LOCAL[2]];
      const o = mixO({ c: [5.4, 4.2, 3], d: 13, el: 16, az: 84, fov: 56 }, { c: k0, d: 7, el: 3, az: 88, fov: 40 }, u); cam = camOf(o);
      this.ring.position.set(...k0); this.ring.lookAt(...cam.pos); this.ring.scale.setScalar((1 + 0.12 * Math.sin(f0 * 0.5)) * lerp(1, 0.55, u)); }
    else cam = this.cam(f0);
    { const cp = new THREE.Vector3(...cam.pos), lk = new THREE.Vector3(...cam.look), dl = cp.distanceTo(lk);   // no extras between the camera and the subject
      for (const x of [...this.crowd, this.feeder, this.old, this.gran]) if (x.visible) { if (f0 >= this.T.bull && f0 < this.T.lives && x !== this.feeder) { x.visible = false; continue; } const p = x.position.clone().setY(3); const t0 = p.clone().sub(cp).dot(lk.clone().sub(cp).normalize());
        const off = p.distanceTo(cp.clone().add(lk.clone().sub(cp).normalize().multiplyScalar(t0))); if (t0 > 0 && t0 < dl * 0.8 && off < 2.6) x.visible = false; } }
    this.finish();
    return cam;
  }
}
export type { AvO };
