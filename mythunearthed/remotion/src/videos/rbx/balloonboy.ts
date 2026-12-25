// rbx "In this town, every kid is born with a lucky charm" (24.12.2026): Blox Stories, no-voice episode. A remake of the beat structure of a
// reference reel (everyone is born with a gift, the narrator gets a useless one, mocked, a public ranking trial, the rival gets top rank,
// the narrator gets F rank "hold", the rival's strongest thing can't move it, the reveal, a cliffhanger) with our own story, world and
// avatars: a balloon whose string goes up into the clouds, the town square, Gary's bulldozer, a giant golden sheep. No copied assets.
import * as THREE from "three";
import words from "../../../data/rbx_balloon_boy_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { BallPitStage } from "./ballpit";
import { avatar2, PLAYER2, SKIN, pose, setFace, P, GOLD, box, mk, shot, Av, Pose, Expr, E, cl, lerp, hash, V3, Cam } from "./rbxkit";

export const BBW = words.words as Word[];
export const BB_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(BBW, BB_FRAMES);
export const BB_KEYS = ["charm", "stars", "crowns", "golden", "sheep", "balloon", "string", "clouds", "saw", "scratch", "balloon", "yanked", "back", "trials", "castle", "rex", "crown", "s", "crystal", "f", "hold", "laughed", "show", "bulldozer", "pulled", "move", "did", "sky", "silent", "understood", "holding", "pulled", "split", "down", "two"];

const HOMEP: V3 = [-2, 0, 46], DAD0: V3 = [1.6, 0, 47.4], STAGE: V3 = [0, 0, 12], CRYS: V3 = [0, 2.5, 11.4], REXP: V3 = [-2.6, 0.6, 12.6], THEOS: V3 = [2.0, 0.6, 12.6];
const DOZ0: V3 = [-11, 0, 9];

export class BalloonBoyStage extends BallPitStage {
  W = { stars: s(1), crowns: s(2), luck: s(3), me: s(4), born: s(5), wrist: s(6), above: s(7), dad: s(8), saw: s(9), boy: s(10), yank: s(11), nobody: s(12), back: s(13), backW: sw(13, "back"),
    trials: s(14), rank: s(15), rex: s(16), crown: s(17), srank: s(18), stood: s(19), then: s(20), hand: s(21), frank: s(22), hold: s(23), laugh: s(24), show: s(25), hook: s(26), away: s(27),
    pull: s(28), still: s(29), did: s(30), sky: s(31), silent: s(32), under: s(33), never: s(34), some: s(35), ipull: s(36), ipullW: sw(36, "pulled"), split: s(37), down: s(38), two: s(39), end: BB_FRAMES };
  bal!: THREE.Mesh; rex: Av; dad: Av; str!: THREE.Mesh; rope!: THREE.Mesh; saw = new THREE.Group(); knot!: THREE.Mesh; charms: THREE.Object3D[] = []; bigCrown = new THREE.Group(); rexCrown = new THREE.Group();
  crys!: THREE.Mesh; beam!: THREE.Mesh; giant = new THREE.Group(); platform = new THREE.Group(); hookW = new THREE.Vector3();
  constructor() {
    super(); const W = this.W, R = this.root; this.end = BB_FRAMES; this.sky0.top.set("#2a7ae8"); this.sky0.hor.set("#c8e8ff");
    const T2 = <X extends THREE.Object3D>(m: X): X => { m.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh && !(mm.material as any).isMeshBasicMaterial) mm.material = this.toonC(mm.material); }); return m; };
    const crownG = (k: number) => { const g = new THREE.Group(); const gm = GOLD(); mk(new THREE.CylinderGeometry(0.6 * k, 0.6 * k, 0.4 * k, 8, 1, true), gm, [0, 0, 0], g);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mk(new THREE.ConeGeometry(0.13 * k, 0.4 * k, 4), gm, [0.58 * k * Math.sin(a), 0.38 * k, 0.58 * k * Math.cos(a)], g); }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; mk(new THREE.SphereGeometry(0.09 * k, 8, 6), P(["#ff3b3b", "#2a8af0", "#3ac04a", "#ff7ac0"][i]), [0.62 * k * Math.sin(a), 0, 0.62 * k * Math.cos(a)], g); } return T2(g); };
    // the cast: Rex (the mayor's son) and Theo's dad the builder
    this.rex = avatar2({ skin: SKIN[5], shirt: "#c81e2a", print: "pocket", printCol: "#ffd21e", pants: "#1a1a2a", shoes: "#111", hair: "short", hairCol: "#f4d060" }); R.add(this.rex);
    this.dad = avatar2({ skin: SKIN[1], shirt: "#e8a21e", print: "pocket", printCol: "#8a5a10", pants: "#3a4a6a", shoes: "#4a2a10", hair: "short", hairCol: "#7a3e16", beard: "#7a3e16", hat: "hard", hatCol: "#ffd21e" }); R.add(this.dad);
    for (const a of [this.rex, this.dad]) T2(a);
    mk(box(0.12, 0.5, 1.6), P("#b8bcc4", 0.3), [0, -0.5, 0.7], this.saw); mk(box(0.25, 0.5, 0.4), P("#c8342a"), [0, -0.3, -0.1], this.saw); this.dad.u.hand.add(T2(this.saw));
    // Theo's string (from his hand straight up into the clouds), its knot, and the rope Gary hooks to it
    this.str = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), new THREE.MeshBasicMaterial({ color: "#ffffff" })); R.add(this.str);
    this.bal = mk(new THREE.SphereGeometry(2.6, 20, 14), P("#ff3b3b", 0.3), [0, 0, 0], R); this.bal.scale.y = 1.2; T2(this.bal);
    this.knot = mk(new THREE.TorusGeometry(0.22, 0.08, 6, 14).rotateX(Math.PI / 2), P("#ff3b3b"), [0, -0.15, 0], this.theo.u.hand); T2(this.knot);
    this.rope = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1), this.toonC(P("#8a6a3a"))); R.add(this.rope);
    // lucky charms over the kids' heads: star, crown, tiny golden sheep
    const star = () => { const g = new THREE.Group(); const sm = new THREE.MeshBasicMaterial({ color: "#ffe01e" }); for (const r of [0, Math.PI / 2]) { const m = mk(new THREE.OctahedronGeometry(0.5, 0), sm, [0, 0, 0], g); m.scale.set(1, 1.3, 0.35); m.rotation.y = r; } return g; };
    const miniSheep = () => { const g = new THREE.Group(); const w = GOLD(); mk(box(0.6, 0.45, 0.9), w, [0, 0, 0], g); mk(box(0.32, 0.32, 0.32), w, [0, 0.15, 0.55], g); for (const [x, z] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]]) mk(box(0.12, 0.3, 0.12), w, [x, -0.32, z], g); return T2(g); };
    this.crowd.forEach((a, i) => { const c = i % 3 === 0 ? star() : i % 3 === 1 ? crownG(0.7) : miniSheep(); c.position.set(0, 2.9, 0); a.u.head.add(c); this.charms.push(c); });
    for (const a of [this.ivy, this.gary, this.mayor]) { const c = star(); c.position.set(0, 2.9, 0); a.u.head.add(c); this.charms.push(c); }
    this.rexCrown = crownG(0.7); this.rexCrown.position.set(0, 2.9, 0); this.rex.u.head.add(this.rexCrown);
    this.bigCrown = crownG(4.5); R.add(this.bigCrown);
    // the trials stage on the square: platform, steps, pedestal, the crystal, bunting
    { const g = this.platform; g.position.set(...STAGE); R.add(g); mk(box(14, 0.6, 8), P("#e8e0d0"), [0, 0.3, 0], g); mk(box(14.4, 0.25, 8.4), P("#c81e2a"), [0, 0.62, 0], g); mk(box(4, 0.3, 1.2), P("#e8e0d0"), [0, 0.15, 4.6], g);
      mk(box(1.4, 1.5, 1.4), P("#9aa0b0"), [0, 1.35, -0.6], g); for (const x of [-6.5, 6.5]) { mk(box(0.4, 7, 0.4), P("#ffffff"), [x, 3.5, -3.6], g); mk(new THREE.ConeGeometry(1.2, 2, 4), P(x < 0 ? "#2a8af0" : "#ff3b3b"), [x, 7.6, -3.6], g); }
      T2(g); }
    { const geo = new THREE.OctahedronGeometry(0.95, 0); geo.scale(1, 1.6, 1); this.crys = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#8ad8ff", transparent: true, opacity: 0.92 })); this.crys.position.set(...CRYS); R.add(this.crys); }
    // the reveal: a beam of light and a giant golden sheep coming down out of the clouds
    { const bm = new THREE.MeshBasicMaterial({ color: "#fff2b0", transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }); this.beam = new THREE.Mesh(new THREE.CylinderGeometry(9, 14, 220, 24, 1, true), bm); this.beam.position.set(0, 110, -10); R.add(this.beam);
      const w = GOLD(), dk = P("#7a5a10"); mk(box(1.9, 1.5, 3.0), w, [0, 2.0, 0], this.giant); for (let i = 0; i < 14; i++) mk(new THREE.SphereGeometry(0.5, 10, 8), w, [(hash(i) - 0.5) * 1.9, 2.4 + (hash(i + 1) - 0.2) * 0.8, (hash(i + 2) - 0.5) * 3], this.giant);
      for (const [x, z] of [[-0.6, 1], [0.6, 1], [-0.6, -1], [0.6, -1]]) mk(box(0.4, 1.3, 0.4), w, [x, 0.65, z], this.giant); mk(box(1.0, 1.1, 1.1), w, [0, 3.0, 1.75], this.giant);
      for (const x of [-0.3, 0.3]) mk(box(0.18, 0.2, 0.05), P("#fff6c0", 0.3, 0.8), [x, 3.15, 2.31], this.giant); void dk;
      this.giant.scale.setScalar(14); this.giant.rotation.y = Math.PI * 0.85; R.add(T2(this.giant)); }
    // ---- shots ----
    const sh = (t: number, c: V3, d: number, el: number, az: number, fov = 56, push = 0.9, daz = 0) => shot(t, c, d, el, az, fov, Math.min(push, 0.85), daz || (hash(t) > 0.5 ? 6 : -6));
    const H = HOMEP;
    this.cams = [
      sh(0, [H[0], 6, H[2] - 2], 30, 22, 90, 58, 0.85, 10),                // the street, kids with charms over their heads
      sh(W.stars, [H[0] - 4, 5.4, H[2] - 1], 7, 6, 80, 46),                // a star kid
      sh(W.crowns, [H[0] + 3.5, 5.4, H[2] - 2.5], 7, 6, 100, 46),          // a crown kid
      sh(W.luck, [H[0] - 1, 5.6, H[2] - 4.5], 6.5, 8, 90, 44),             // a tiny golden sheep
      sh(W.me, [H[0], 4.6, H[2]], 6, 6, 90, 44),                           // but me?
      sh(W.born, [H[0], 6, H[2]], 13, 6, 95, 52),                          // a balloon (the string goes up)
      sh(W.wrist, [H[0] + 0.9, 3.4, H[2] + 0.3], 6.5, 18, 80, 44),         // tied to my wrist
      sh(W.above, [H[0], 30, H[2]], 24, -55, 90, 70, 0.9),                 // up the string, into the clouds
      sh(W.dad, [H[0] + 1, 3.6, H[2] + 0.6], 10, 10, 60, 52),              // dad saws at the string
      sh(W.saw, [H[0] + 0.9, 4.2, H[2] + 0.4], 4.5, 6, 70, 40),            // sparks, no scratch
      sh(W.boy, [H[0], 3.4, H[2] - 2], 16, 14, 100, 56),                   // Balloon Boy: kids point and laugh
      sh(W.yank, [H[0] + 0.6, 3.4, H[2]], 9, 10, 75, 50),                  // a kid yanks the string
      sh(W.nobody, [H[0], 4.6, H[2]], 6, 4, 95, 44),                       // nobody noticed one thing
      sh(W.back, [H[0] + 0.8, 4, H[2]], 12, 12, 75, 54),                   // something yanked back: the kid flies
      sh(W.trials, [0, 3, 14], 42, 24, 90, 58, 0.85, 10),                  // the charm trials on the square (wide)
      sh(W.rank, [0, 3.5, 12], 16, 10, 80, 54),                            // A RANK = CASTLE JOB
      sh(W.rex, [REXP[0], 4.4, REXP[2]], 8, 8, 95, 46),                    // Rex goes first
      sh(W.crown, [REXP[0], 9, REXP[2]], 20, 8, 90, 58),                   // a crown the size of a car
      sh(W.stood, [0, 3, 22], 22, 28, 270, 58, 0.9, 10),                   // the square stands up (reverse, over the stage)
      sh(W.then, [THEOS[0], 4.2, THEOS[2]], 9, 8, 85, 48),                 // then me
      sh(W.hand, [CRYS[0] + 0.8, 3, CRYS[2] + 0.4], 9, 10, 60, 48),         // hand on the crystal
      sh(W.frank, [CRYS[0] + 1, 3.6, CRYS[2]], 11, 8, 80, 50),                  // F RANK, ABILITY: HOLD
      sh(W.laugh, [0, 3, 23], 18, 26, 270, 56, 0.9, 12),                   // everybody laughs (reverse)
      sh(W.show, [REXP[0], 4.4, REXP[2]], 6.5, 6, 75, 44),                 // Rex wants a show
      sh(W.hook, [-4, 3.6, 11], 18, 12, 110, 56),                          // Gary hooks the string to the bulldozer
      sh(W.away, [9, 4, 16], 7, 6, 100, 44),                               // dad looks away
      sh(W.pull, [-6, 3, 10], 20, 10, 80, 56),                             // the bulldozer pulls
      sh(W.still, [THEOS[0], 4, THEOS[2]], 7, 8, 100, 46),                 // the string doesn't move
      sh(W.did, [-8, 6, 9], 22, 8, 90, 58),                                // the bulldozer does
      sh(W.sky, [-6, 16, 8], 34, -10, 90, 62),                             // it floats up into the sky
      sh(W.silent, [0, 3, 23], 18, 26, 270, 56),                           // silence (reverse on the crowd)
      sh(W.under, [THEOS[0], 4.4, THEOS[2]], 6, 6, 90, 44),                // that's when I understood
      sh(W.never, [THEOS[0], 30, THEOS[2]], 26, -50, 100, 68),             // never a balloon: up the string
      sh(W.some, [THEOS[0], 4.4, THEOS[2]], 5, 4, 95, 42),                 // something was holding on to me
      sh(W.ipull, [THEOS[0], 4, THEOS[2]], 9, 6, 80, 50),                  // I pulled
      sh(W.split, [0, 40, 10], 70, -12, 90, 66, 0.9),                      // the clouds split
      sh(W.down, [0, 50, 14], 80, 2, 90, 64, 0.9),                         // something comes down
      sh(W.two, [0, 48, 14], 90, 4, 90, 64, 0.9),                          // PART 2
    ];
    this.shakes = [[W.backW, 0.5], [W.pull + 4, 0.4], [W.ipullW, 0.9], [W.split, 1.0], [W.down + 10, 1.2]];
    for (const a of [this.theo, this.rex, this.dad, this.gary, this.mayor, this.ivy, ...this.crowd]) { (a.u as any).expr = ""; setFace(a, "smile"); }
  }
  speaking(f: number) { const t = f / 30; return BBW.some((w) => t >= w.s && t < (w as any).e); }

  pose(f: number): Cam {
    this.reset(); const W = this.W, t = f / 30; this.fNow = f; if (this.starS) this.starS.visible = false; this.blobs.forEach((b) => (b.visible = false));
    this.mtn.visible = true; this.mtn.scale.set(1, 1, 1); this.fly.count = 0; this.fly.visible = false; this.lastBall.visible = false; this.gem2.visible = false; this.ring.visible = false; this.xhat.visible = false; this.crown.visible = false;
    this.strainer.visible = false; this.theoItems.forEach((g) => (g.visible = false)); this.tools.forEach((g) => (g.visible = false)); this.kids.forEach((a) => (a.visible = false)); this.feeder.visible = false; this.stick.visible = false; this.gem.visible = false; this.lolli.visible = false;
    this.coinMs.forEach((c) => (c.visible = false)); this.sock.visible = false; this.old.visible = false; this.gran.visible = false; this.sheep.visible = true; this.sheep.position.set(70, 1.2, 10);
    this.shoppers.forEach((a, i) => { pose(a, (["point", "wave", "build"] as Pose[])[i], t + i); });
    this.charms.forEach((c, i) => { c.rotation.y = t * 1.5 + i; c.position.y = 2.9 + 0.15 * Math.sin(t * 3 + i); });
    const square = f >= W.trials, H = HOMEP;
    // ---- Theo ----
    const th = this.theo;
    if (!square) { const jerk = f >= W.yank && f < W.nobody ? 0.25 * Math.sin((f - W.yank) * 0.7) : 0; this.av(th, H, 0, "idle", t, f >= W.boy && f < W.nobody ? "sad" : f >= W.back ? "smirk" : f >= W.me ? "worried" : "smile");
      pose(th, "idle", t); th.rotation.z = jerk; th.u.rA.rotation.set(0, 0, 2.5); if (f >= W.wrist && f < W.above) th.u.rA.rotation.set(0, 0, 2.2 + 0.15 * Math.sin(t * 2)); }
    else if (f < W.then) { this.av(th, [6, 0, 19.5], Math.PI, "idle", t, "worried"); th.u.rA.rotation.set(0, 0, 2.5); }
    else { const u = E(f, W.then, W.hand - 2); this.av(th, [lerp(6, THEOS[0], u), lerp(0, 0.6, E(f, W.then + 10, W.hand - 6)), lerp(19.5, THEOS[2], u)], u < 1 ? Math.PI : f >= W.laugh ? 0.3 : -1.2, u < 1 ? "walk" : "idle", t, f >= W.ipull ? "grit" : f >= W.under ? "smirk" : f >= W.frank ? "sad" : "worried");
      th.u.rA.rotation.set(0, 0, 2.5);
      if (f >= W.hand && f < W.laugh) th.u.lA.rotation.set(-1.5, 0, -0.2);
      if (f >= W.ipull) { const k = E(f, W.ipullW - 4, W.ipullW + 4); th.u.rA.rotation.set(0, 0, 2.5 - 1.6 * k); th.u.lA.rotation.set(-2.6 + 1.5 * k, 0, 0); th.u.body.rotation.x = -0.25 * k; } }
    // ---- the string: from the hand straight up ----
    this.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); th.u.hand.getWorldPosition(hp); hp.y -= 0.15;
    { const top = 58, taut = f >= W.pull && f < W.under ? 1 : 0; this.str.position.set(hp.x, (hp.y + top) / 2, hp.z); this.str.scale.set(1 + taut * 0.5, top - hp.y, 1 + taut * 0.5); this.str.visible = true; this.bal.position.set(hp.x + 0.6 * Math.sin(t * 0.7), top + 3, hp.z);
      (this.str.material as THREE.MeshBasicMaterial).color.set(f >= W.ipull ? (Math.floor(f / 3) % 2 ? "#ffe680" : "#ffffff") : "#ffffff"); }
    // ---- dad: saws at the string (sparks), looks away later ----
    const dd = this.dad; this.saw.visible = f >= W.dad && f < W.boy;
    if (!square) { this.av(dd, DAD0, -1.4, f >= W.dad && f < W.boy ? "hammer" : "idle", t * 1.6, f >= W.saw && f < W.boy ? "grit" : "smile"); if (f < W.dad || f >= W.boy) dd.visible = f < W.boy;
      if (f >= W.dad && f < W.boy && Math.floor(f / 4) % 2) for (let i = 0; i < 6; i++) this.glowP.put([hp.x + 0.2 * Math.cos(f + i), hp.y + 1.6 + 0.4 * hash(f + i), hp.z + 0.3 * Math.sin(f * 1.3 + i)], 0.25, "#ffd060", 1); }
    else this.av(dd, [9, 0, 16.5], f >= W.away && f < W.did ? 2.6 : -2.1, "idle", t, f >= W.did ? "shock" : f >= W.away ? "sad" : "worried");
    // ---- Ivy (tags along), kids with charms ----
    this.ivy.visible = false;
    // ---- the crowd: on the street around Theo, later the audience on the square ----
    this.crowd.forEach((a, i) => {
      if (!square) { if (i > 7) { a.visible = false; return; } const an = Math.PI * (0.25 + 1.5 * (i / 7)), r = 4.5 + 1.2 * (i % 2); const p: V3 = [H[0] + r * Math.cos(an), 0, H[2] - 1.5 + r * Math.sin(an) * 0.8];
        const tease = f >= W.boy && f < W.nobody; this.av(a, p, Math.atan2(H[0] - p[0], H[2] - p[2]), tease ? (i % 2 ? "point" : "laugh") : "idle", t + i, tease ? "laugh" : (["smile", "grin", "smirk"] as Expr[])[(i + Math.floor(t / 1.8)) % 3]);
        if (i === 0 && f >= W.yank && f < W.trials) { const lift = f >= W.backW ? Math.sin(Math.PI * cl((f - W.backW) / 22)) * 4 : 0; this.av(a, [H[0] + 1.0, lift, H[2] + 0.9], -2.4, f >= W.backW && f < W.backW + 22 ? "flail" : f < W.back ? "pickup" : "idle", (f - W.yank) / 30, f >= W.backW ? "shock" : "laugh"); } }
      else { const row = Math.floor(i / 6), col = i % 6; const p: V3 = [-8 + col * 3.2 + (row % 2) * 1.6, 0, 21 + row * 3.2];
        const ps: Pose = f >= W.stood && f < W.then ? "cheer" : f >= W.laugh && f < W.show ? (i % 2 ? "point" : "laugh") : f >= W.silent && f < W.ipull ? "idle" : f >= W.split ? "flail" : "idle";
        this.av(a, p, Math.PI, ps, t + i, f >= W.did ? "shock" : f >= W.laugh && f < W.show ? "laugh" : f >= W.stood && f < W.then ? "grin" : "smile"); } });
    // ---- Rex + crowns ----
    const rx = this.rex; rx.visible = square; this.bigCrown.visible = false;
    if (square) { const u = E(f, W.rank, W.rex); this.av(rx, f < W.rank ? [-5, 0, 18] : [lerp(-5, REXP[0], u), lerp(0, 0.6, E(f, W.rank + 10, W.rex - 4)), lerp(18, REXP[2], u)], f < W.rex ? Math.PI : 0.3, u > 0 && u < 1 ? "walk" : f >= W.srank && f < W.then ? "cheer" : f >= W.show && f < W.pull ? "point" : "idle", t, f >= W.did ? "shock" : f >= W.laugh && f < W.hook ? "laugh" : "smirk");
      if (f >= W.crown && f < W.then) { const k = E(f, W.crown + 2, W.crown + 14); this.bigCrown.visible = true; this.bigCrown.position.set(REXP[0], 7.5 + 0.3 * Math.sin(t * 2), REXP[2]); this.bigCrown.scale.setScalar(0.2 + 0.8 * k + 0.12 * Math.sin(Math.PI * k)); this.bigCrown.rotation.y = t * 0.6; } }
    // ---- the crystal: blue; flashes gold for Rex, grey for Theo ----
    this.crys.visible = square; this.crys.rotation.y = t * 0.8; const cm = this.crys.material as THREE.MeshBasicMaterial;
    cm.color.set(f >= W.crown && f < W.then ? "#ffd84a" : f >= W.hand + 8 && f < W.laugh ? "#9a9aa0" : "#8ad8ff"); this.platform.visible = true;
    if (f >= W.crown && f < W.srank + 10) this.glowP.put([...CRYS] as V3, 4, "#ffe080", 0.6);
    // ---- Gary + the bulldozer: hooks the string, pulls, gets lifted into the sky ----
    const gy = this.gary, dz = this.dozer; dz.add(gy); dz.visible = true;
    if (!square) { dz.position.set(-40, 0, 80); } else {
      const back = E(f, W.pull, W.still), up = E(f, W.did, W.silent + 10); dz.position.set(DOZ0[0] - 4 * back, up * 22 + (f >= W.pull && f < W.did ? 0.12 * Math.abs(Math.sin(f * 1.3)) : 0), DOZ0[2]);
      dz.rotation.set(0.25 * up * Math.sin(t * 1.5), -Math.PI / 2 + 0.6 * up * Math.sin(t), 0.2 * up);
      if (f >= W.pull && f < W.did && f % 8 < 5) this.puffs.column(f, { at: [dz.position.x + 1.5, 5, DOZ0[2] - 0.8], t0: W.pull, t1: W.did, k: 10, life: 18, rise: 2.5, spread: 0.8, size: [0.5, 1.6], col: "#5a5a60", op: 0.8, seed: 4 }); }
    this.av(gy, [0, 2.0, -0.8], 0, f >= W.did && f < W.split ? "flail" : "sit", t, f >= W.did ? "shock" : f >= W.pull ? "grit" : "grin"); if (!(f >= W.did && f < W.split)) { gy.u.lA.rotation.set(-1.3, 0, 0.1); gy.u.rA.rotation.set(-1.3, 0, -0.1); } gy.visible = square;
    // the rope: from the back of the bulldozer to the string at chest height
    this.rope.visible = square && f >= W.hook + 10 && f < W.ipull + 30;
    if (this.rope.visible) { this.root.updateMatrixWorld(true); const a = new THREE.Vector3(2.4, 1.4, 0).applyMatrix4(dz.matrixWorld), b = new THREE.Vector3(hp.x, hp.y + 2.5 + (f >= W.did ? 4 * E(f, W.did, W.silent) : 0), hp.z);
      if (f >= W.did) b.set(hp.x, Math.min(hp.y + 26, a.y + 3), hp.z); const L = a.distanceTo(b); this.rope.position.copy(a).add(b).multiplyScalar(0.5); this.rope.lookAt(b); this.rope.scale.set(1, 1, L); }
    // ---- the mayor watches ----
    if (square) this.av(this.mayor, [-9.5, 0, 16], -2.4, f >= W.srank && f < W.then ? "cheer" : "idle", t, f >= W.did ? "shock" : "grin"); else this.mayor.visible = false;
    // ---- the reveal: clouds split, beam, the giant golden sheep comes down ----
    const bm = this.beam.material as THREE.MeshBasicMaterial; bm.opacity = f >= W.split ? 0.35 * E(f, W.split, W.split + 12) : 0; this.beam.visible = bm.opacity > 0.01;
    this.giant.visible = f >= W.split + 10; if (this.giant.visible) { const k = E(f, W.split + 10, W.two + 20); this.giant.position.set(0, lerp(180, 46, k), -14); this.giant.rotation.z = 0.05 * Math.sin(t); }
    if (f >= W.split) { const k = E(f, W.split, W.split + 10); this.skyMat.uniforms.top.value.lerp(new THREE.Color("#ffe8a0"), 0.6 * k); this.sun.intensity = this.base.sun * (1 + 0.6 * k); }
    this.blockClouds.forEach((c) => (c.visible = false));
    // ---- stickers ----
    this.stk("STAR", f, W.stars + 2, W.crowns, [H[0] - 4, 9.4, H[2] - 1], 0.8, "#ffe01e"); this.stk("CROWN", f, W.crowns + 2, W.luck, [H[0] + 3.5, 9.4, H[2] - 2.5], 0.8, "#ffd21e"); this.stk("GOLDEN SHEEP", f, W.luck + 2, W.me, [H[0] - 1, 9.4, H[2] - 4.5], 0.6, "#ffd21e");
    this.stk("???", f, W.me + 2, W.born, [H[0], 7.4, H[2]], 0.8, "#ffffff"); this.stk("NO SCRATCH", f, W.saw + 6, W.boy, [H[0] + 0.9, 6.3, H[2] + 0.4], 0.45, "#ff3b3b");
    this.stk("BALLOON BOY", f, W.boy + 4, W.yank, [H[0], 9, H[2] - 2], 1.0, "#ffe01e"); this.stk("!", f, W.backW, W.trials, [H[0] + 1, 9, H[2] + 0.9], 1.0, "#ff3b3b");
    this.stk("CHARM TRIALS", f, W.trials + 4, W.rank, [0, 13, 12], 2.4, "#ffe01e"); this.stk("A RANK = CASTLE JOB", f, W.rank + 2, W.rex, [0, 7.2, 12], 0.75, "#ffffff");
    this.stk("S RANK", f, W.srank, W.then, [REXP[0], 12, REXP[2]], 1.6, "#ffd21e"); this.stk("F RANK", f, W.frank, W.hold, [CRYS[0], 5.6, CRYS[2]], 1.0, "#ff5ab0"); this.stk("ABILITY: HOLD", f, W.hold, W.laugh, [CRYS[0], 5.6, CRYS[2]], 0.6, "#ffffff");
    this.stk("HA HA HA", f, W.laugh + 2, W.show, [0, 8, 22], 1.6, "#ffffff"); this.stk("PULL!", f, W.pull + 2, W.still, [-6, 7.5, 10], 1.4, "#ffe01e"); this.stk("PART 2", f, W.two + 4, W.end + 1, [0, 66, 14], 7, "#ffe01e");
    // ---- distant life ----
    this.lamps.forEach((o) => (o.visible = true)); this.piles.visible = true;
    this.walkers.forEach((a, i) => { const r = 44 + 3 * (i % 3), sp = (i % 2 ? 1 : -1) * 0.035, an = i * 0.8 + t * sp; const p: V3 = [r * Math.sin(an), 0, -36 + r * Math.cos(an)]; if (p[2] > -6) { a.visible = false; return; } this.av(a, p, an + (sp > 0 ? Math.PI / 2 : -Math.PI / 2), "walk", t + i, "smile"); });
    this.balloons.forEach((g, i) => { const u = ((t * 0.05 + hash(i * 3)) % 1); g.position.set(-40 + 80 * hash(i * 5.5) + 3 * Math.sin(t * 0.7 + i), 14 + 40 * u, -40 + 30 * hash(i * 2.2)); });
    this.birds.forEach((g, i) => { const an = t * 0.12 + i * 0.9; g.position.set(30 * Math.sin(an), 30 + 4 * Math.sin(i * 2 + t * 0.5), 10 + 30 * Math.cos(an)); g.rotation.y = an + Math.PI / 2; const fl2 = 0.5 * Math.sin(t * 12 + i); g.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * fl2)); });
    // ---- camera + stable culling ----
    const cam = this.cam(f);
    { const S = this.cams; let si = 0; while (si < S.length - 1 && f >= S[si + 1].t) si++; const t1 = si + 1 < S.length ? S[si + 1].t : this.end; const tests = [this.cam(S[si].t), this.cam(Math.max(S[si].t, t1 - 1)), cam];
      for (const x of [...this.crowd, this.dad, this.mayor, this.rex]) if (x.visible && x.parent === this.root) { const p = x.position.clone(); p.y += 3;
        for (const c of tests) { const cp = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), dl = cp.distanceTo(lk), dir = lk.clone().sub(cp).normalize(), t0 = p.clone().sub(cp).dot(dir);
          const off = p.distanceTo(cp.clone().add(dir.clone().multiplyScalar(t0))); if ((t0 > 0 && t0 < dl * 0.85 && off < 2.6) || (this.crowd.includes(x) && p.distanceTo(cp) < 4)) { x.visible = false; break; } } } }
    this.blobs.forEach((b, a) => { if (!a.visible || a.position.y > 0.6) b.visible = false; });
    { const lk = new THREE.Vector3(...cam.look); this.sun.target.position.copy(lk); this.sun.position.copy(lk).add(new THREE.Vector3(20, 60, 50).normalize().multiplyScalar(150)); this.sun.target.updateMatrixWorld(); }
    this.finish();
    return cam;
  }
}
