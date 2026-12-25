// rbx "In this town, the golden sheep grants one wish a year" (24.12.2026): Blox Stories ep. 2, same world kit as the ball pit (town square,
// golden sheep statue, Doris, Gary + bulldozer, Mr. Hobbs, grandpa, the mayor, Theo and Ivy). HUSS-HERO structure: hook + rule in 6 s, a
// gag per character, a race at 11:58, a twist (Ivy sat on the statue the whole time), a payoff (lollipop rain) and a closing question.
// Rules applied: an action per verb, every held prop parented to a hand, wide establishing shots, cel shading. Original story and assets only.
import * as THREE from "three";
import words from "../../../data/rbx_wish_sheep_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { BallPitStage } from "./ballpit";
import { pose, setFace, P, GOLD, box, mk, shot, Av, Pose, Expr, E, cl, lerp, hash, V3, Cam } from "./rbxkit";

export const WSW = words.words as Word[];
export const WS_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(WSW, WS_FRAMES);
export const WS_KEYS = ["golden", "sheep", "wish", "midnight", "dog", "bone", "plan", "hobbs", "tent", "toaster", "forty-one", "gary", "bulldozer", "fountain", "doris", "coins", "mayor", "ladder", "clouds", "heights", "grandpa", "stretches", "push-ups", "theo", "fast", "ivy", "lollipop", "fifty-eight", "running", "socks", "wobble", "sprints", "ten", "jump", "slide", "three", "two", "one", "falls", "honks", "hand", "ivy's", "lollipops", "nine", "sock", "fainted", "stick", "july"];

const STAT: V3 = [15, 0, 23], HOBBS: V3 = [6, 0, 22.4], TENT: V3 = [4.6, 0, 26.2], FOUNT: V3 = [-14, 0, 22], DORIS: V3 = [-5, 0, 11.5], LAD: V3 = [11.6, 0, 19.2];
const GRAN0: V3 = [-2, 0, 24.5], THEO0: V3 = [-3, 0, 29], IVY0: V3 = [-8, 0, 15], TRIP: V3 = [7.6, 0, 21.2], REACH: V3 = [12.3, 0, 21.9], IVYTOP: V3 = [15.2, 3.05, 23.1];
const CAND = ["#ff4fa8", "#ffd21e", "#3ac0ff", "#7ae05a", "#ff8a1e", "#b06aff"];

const lolliMesh = (col: string, k = 1) => { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(0.05 * k, 0.05 * k, 1.0 * k, 6), P("#ffffff", 0.4), [0, -0.5 * k, 0], g);
  mk(new THREE.CylinderGeometry(0.42 * k, 0.42 * k, 0.14 * k, 20).rotateX(Math.PI / 2), P(col, 0.4), [0, -1.12 * k, 0], g); mk(new THREE.TorusGeometry(0.26 * k, 0.06 * k, 6, 18), P("#ffffff", 0.4), [0, -1.12 * k, 0.08 * k], g); return g; };

export class WishSheepStage extends BallPitStage {
  W = { golden: sw(0, "golden"), night: sw(0, "tonight"), rule: s(1), who: s(2), mid: sw(2, "midnight"), dog: s(3), bone: s(4), got: s(5), plan: s(6), hobbs: s(7), tent: sw(8, "tent"), toaster: sw(8, "toaster"), socks: sw(8, "forty"),
    gary: s(9), parks: sw(9, "parks"), doris: s(10), promise: sw(10, "promises"), mayor: s(11), clouds: sw(11, "clouds"), scared: s(12), gran: s(13), stretch: s(14), push: s(15), shoes: s(16),
    me: s(17), theo: s(18), simple: s(19), fast: s(20), ivy: s(21), wants: s(22), asks: s(23), nobody: s(24), run: s(25), trip: s(26), dead: s(27), wobble: s(28), sprint: s(29), ten: s(30),
    jump: sw(31, "jump"), slide: sw(31, "slide"), reach: sw(31, "reach"), three: s(32), two: s(33), one: s(34), falls: s(35), onto: s(36), honk: s(37), dust: s(38), ivys: s(39), whole: s(40),
    breath: s(41), what: s(42), looks: s(43), wishW: sw(43, "wish"), rain: s(44), nine: s(45), sockW: s(46), faint: s(47), andme: s(48), stickW: s(49), next: s(50), you: s(51), end: WS_FRAMES };
  statue!: THREE.Object3D; dog = new THREE.Group(); bone = new THREE.Group(); tent = new THREE.Group(); toaster = new THREE.Group(); toast!: THREE.Mesh; socks!: THREE.InstancedMesh;
  ladder = new THREE.Group(); ladderIn = new THREE.Group(); rain: THREE.Group[] = []; bunch = new THREE.Group(); bareStick!: THREE.Mesh; sockPop!: THREE.Group; handCoin!: THREE.Mesh;
  candy!: THREE.Group; dorisPile!: THREE.Mesh; tent2 = new THREE.Group();
  constructor() {
    super(); const W = this.W, R = this.root; this.end = WS_FRAMES;
    // dusk: wish night
    this.sky0.top.set("#3a3a9e"); this.sky0.hor.set("#ffa27a"); this.sun.color.set("#ffc890"); this.base.sun = 2.5; this.base.hemi = 0.62;
    this.statue = R.children.find((o) => Math.abs(o.position.x - 15) < 1e-3 && Math.abs(o.position.y - 1.6) < 1e-3 && Math.abs(o.position.z - 23) < 1e-3)!;
    const T2 = <X extends THREE.Object3D>(m: X): X => { m.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.material = this.toonC(mm.material); }); return m; };
    // the dog that won last year, and its bone
    { const br = P("#b0743a"), dk = P("#5a3418"); mk(box(1.2, 1.0, 2.2), br, [0, 1.3, 0], this.dog); mk(box(1.0, 1.0, 1.0), br, [0, 2.0, 1.3], this.dog); mk(box(0.6, 0.45, 0.6), P("#d8a878"), [0, 1.8, 1.95], this.dog);
      mk(box(0.22, 0.2, 0.1), P("#111"), [0, 2.0, 2.27], this.dog); for (const x of [-0.25, 0.25]) mk(box(0.14, 0.16, 0.06), P("#111"), [x, 2.25, 1.81], this.dog); for (const x of [-0.45, 0.45]) mk(box(0.25, 0.6, 0.4), dk, [x, 2.5, 1.1], this.dog);
      for (const [x, z] of [[-0.4, 0.8], [0.4, 0.8], [-0.4, -0.8], [0.4, -0.8]]) mk(box(0.32, 0.9, 0.32), br, [x, 0.45, z], this.dog); const tl = mk(box(0.18, 0.18, 0.9), dk, [0, 1.8, -1.3], this.dog); tl.name = "tail"; tl.rotation.x = 0.6;
      const wh = P("#f6f2e6"); mk(box(1.2, 0.22, 0.22), wh, [0, 0, 0], this.bone); for (const x of [-0.6, 0.6]) for (const z of [-0.13, 0.13]) mk(new THREE.SphereGeometry(0.17, 10, 8), wh, [x, 0, z], this.bone);
      this.bone.position.set(0, 1.75, 2.35); this.dog.add(this.bone); this.dog.scale.setScalar(0.9); R.add(T2(this.dog)); }
    // Hobbs's camp: tent, toaster (in his hand), 41 socks
    { const o = P("#ff7a1a"); const cn = mk(new THREE.ConeGeometry(2.4, 3.2, 4), o, [0, 1.6, 0], this.tent); cn.rotation.y = Math.PI / 4; mk(box(1.0, 1.8, 0.1), P("#5a2a10"), [0, 0.9, 1.72], this.tent); this.tent.position.set(...TENT); R.add(T2(this.tent));
      mk(box(1.0, 0.75, 0.6), P("#c8ccd4", 0.3), [0, -0.5, 0.35], this.toaster); for (const x of [-0.2, 0.2]) mk(box(0.16, 0.05, 0.45), P("#333"), [x, -0.12, 0.35], this.toaster);
      this.toast = mk(box(0.34, 0.5, 0.08), P("#c88a3a"), [-0.2, -0.2, 0.35], this.toaster); T2(this.toaster);
      this.socks = new THREE.InstancedMesh(box(0.35, 0.7, 0.3), this.toonC(P("#ffffff")), 41); const c = new THREE.Color();
      for (let i = 0; i < 41; i++) { const a = i * 2.4, r = 0.4 + 1.6 * Math.sqrt(i / 41); this.tmp.position.set(TRIP[0] + 0.6 + r * Math.cos(a), 0.18 + 0.12 * (i % 3), TRIP[2] + 0.5 + r * Math.sin(a)); this.tmp.rotation.set(Math.PI / 2, a, 0); this.tmp.updateMatrix();
        this.socks.setMatrixAt(i, this.tmp.matrix); this.socks.setColorAt(i, c.set(CAND[i % CAND.length])); } this.tmp.rotation.set(0, 0, 0); this.socks.castShadow = true; R.add(this.socks); }
    // the mayor's ladder (grows), rails + rungs; pivot at the base so it can wobble and fall
    { const L = 34, wd = P("#c89a5a"); for (const x of [-0.7, 0.7]) mk(box(0.22, L, 0.22), wd, [x, L / 2, 0], this.ladderIn); for (let k = 0; k < 40; k++) mk(box(1.4, 0.14, 0.14), wd, [0, 0.8 + k * 0.85, 0], this.ladderIn);
      this.ladder.add(this.ladderIn); this.ladder.position.set(...LAD); R.add(T2(this.ladder)); }
    // Doris's coin pile at the square
    this.dorisPile = mk(new THREE.CylinderGeometry(1.6, 2.0, 0.7, 24), this.toonC(GOLD()) as THREE.MeshStandardMaterial, [DORIS[0] - 2.4, 0.35, DORIS[2] + 0.4], R);
    this.handCoin = mk(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16).rotateX(Math.PI / 2), this.toonC(GOLD()) as THREE.MeshStandardMaterial, [0, -0.35, 0.25], this.crowd[0].u.hand);
    // lollipops: Ivy's (her old prop group, candy instead of the diamond), grandpa's bunch of nine, Hobbs's sock, Theo's bare stick, the rain
    this.gem.visible = false; this.candy = T2(lolliMesh("#ff4fa8", 1.1)); this.candy.position.set(0, 0.2, 0); this.lolli.add(this.candy);
    for (let i = 0; i < 9; i++) { const l = lolliMesh(CAND[i % CAND.length], 0.8); l.rotation.set(0.3 * Math.cos(i * 0.7) * (i ? 1 : 0), 0, 0.35 * Math.sin(i * 0.7) * (i ? 1 : 0)); l.position.y = 0.3; this.bunch.add(l); }
    this.gran.u.hand.add(T2(this.bunch));
    this.sockPop = T2(lolliMesh("#3ac0ff", 0.8)); this.sockPop.rotation.x = Math.PI; this.sockPop.position.set(0, -0.6, 0.1); this.sock.add(this.sockPop);
    this.bareStick = mk(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), this.toonC(P("#ffffff")) as THREE.MeshStandardMaterial, [0, -0.7, 0.15], this.theo.u.hand);
    for (let i = 0; i < 140; i++) { const l = T2(lolliMesh(CAND[i % CAND.length], 0.9)); R.add(l); this.rain.push(l); }
    this.tent2.add(T2(lolliMesh("#ffd21e", 0)));
    // ---- shots (look point, distance, elevation, azimuth: 90 = camera on +z looking -z) ----
    const sh = (t: number, c: V3, d: number, el: number, az: number, fov = 56, push = 0.9, daz = 0) => shot(t, c, d, el, az, fov, Math.min(push, 0.85), daz || (hash(t) > 0.5 ? 6 : -6));
    this.cams = [
      sh(0, [THEO0[0], 4.5, THEO0[2]], 5.5, 8, 90, 45, 2.0, -12),          // Theo's face fills the frame, pulls back
      sh(W.golden, [15, 4.4, 23], 11, 12, 112, 48, 0.85),                    // the golden sheep (sparkle)
      sh(W.night, [2, 3, 18], 56, 30, 96, 58, 0.85, 12),                     // wide: the whole square at dusk
      sh(W.rule, [9, 3.5, 21], 22, 16, 80, 56),                              // the rule: crowd around the statue
      sh(W.mid, [15, 5, 23], 8.5, 6, 100, 46),                               // MIDNIGHT
      sh(W.dog, [12.2, 1.6, 25.4], 9, 12, 70, 50),                           // last year, a dog won
      sh(W.bone, [12.2, 1.6, 25.4], 6, 10, 95, 44),                          // a bigger bone
      sh(W.got, [12.2, 2.4, 25.4], 13, 14, 80, 54),                          // he got it: giant bone
      sh(W.plan, [2, 3, 18], 42, 26, 80, 58, 0.85, -12),                     // everybody has a plan
      sh(W.hobbs, [HOBBS[0], 2.2, HOBBS[2]], 7.5, 8, 80, 48),                // Mr. Hobbs, camping
      sh(W.tent, [5.4, 2.4, 24.2], 13, 14, 70, 54),                          // tent
      sh(W.toaster, [HOBBS[0], 2.0, HOBBS[2]], 5.5, 8, 95, 44),              // toaster: toast pops
      sh(W.socks, [TRIP[0] + 0.6, 0.8, TRIP[2] + 0.5], 9, 34, 100, 52),       // 41 socks
      sh(W.gary, [-27, 2.5, 22], 22, 16, 270, 56, 0.9, 10),                   // Gary drives the bulldozer in
      sh(W.parks, [-14, 3, 22], 17, 16, 100, 54),                            // parks it on the fountain
      sh(W.doris, [-5.5, 2.5, 13.2], 12, 12, 80, 52),                        // Doris hands out coins
      sh(W.promise, [-5, 3.4, 15.2], 7, 8, 210, 44),                        // promise: a nod, a coin in the hand
      sh(W.mayor, [LAD[0] + 1, 3, LAD[2]], 15, 12, 70, 56),                     // the mayor builds a ladder (it grows)
      sh(W.clouds, [LAD[0], 20, LAD[2]], 30, -24, 100, 64, 0.9),             // ...to the clouds (low angle)
      sh(W.scared, [LAD[0], 2.6, LAD[2] - 0.6], 9, 12, 70, 48),              // scared of heights: clings to the first rung
      sh(W.gran, [GRAN0[0], 3, GRAN0[2]], 9, 10, 95, 48),                    // grandpa: arms crossed
      sh(W.stretch, [GRAN0[0], 2.6, GRAN0[2]], 12, 12, 70, 52),              // stretches
      sh(W.push, [GRAN0[0], 1, GRAN0[2]], 9, 20, 30, 50),                    // push-ups
      sh(W.shoes, [GRAN0[0], 0.8, GRAN0[2]], 5.5, 22, 85, 42),               // running shoes from 1970
      sh(W.me, [THEO0[0], 3.4, THEO0[2]], 13, 12, 90, 50),                   // and me?
      sh(W.theo, [THEO0[0], 4.5, THEO0[2]], 6, 6, 80, 44),                   // I'm Theo
      sh(W.fast, [THEO0[0], 2.6, THEO0[2]], 14, 10, 110, 56),                // be fast: runs in place, FAST
      sh(W.ivy, [IVY0[0], 2, IVY0[2]], 7, 10, 90, 46),                       // Ivy, no plan
      sh(W.wants, [IVY0[0], 2, IVY0[2]], 7, 8, 100, 46),                     // wants a lollipop
      sh(W.asks, [-9, 2.5, 11.5], 14, 30, 90, 56),                           // she asks everybody
      sh(W.nobody, [-9, 2.6, 11.5], 10, 8, 110, 50),                         // nobody has one
      sh(W.run, [2, 3, 18], 52, 28, 92, 58, 0.85, 12),                       // 11:58: the whole town runs (wide)
      sh(W.trip, [TRIP[0], 1.2, TRIP[2]], 10, 14, 80, 50),                   // Hobbs trips over his socks
      sh(W.dead, [-14, 4, 22], 16, 18, 60, 52),                              // the bulldozer won't start
      sh(W.wobble, [LAD[0], 12, LAD[2]], 28, 4, 105, 60),                    // the ladder wobbles
      sh(W.sprint, [-2, 2.5, 16], 20, 8, 80, 56, 0.9, 25),                   // grandpa sprints (tracking)
      sh(W.ten, [6, 3, 20], 28, 20, 92, 56),                                 // ten seconds left
      sh(W.jump, [TRIP[0], 2.5, TRIP[2]], 12, 8, 80, 52),                    // jump over Hobbs
      sh(W.slide, [LAD[0] - 0.4, 1.5, LAD[2] + 1.2], 9, 6, 108, 48),         // slide under the ladder
      sh(W.reach, [REACH[0] + 0.6, 3, REACH[2]], 7, 8, 120, 44),             // reach out
      sh(W.three, [13.6, 3.6, 22.4], 10, 8, 100, 46, 0.92), sh(W.two, [13.6, 3.6, 22.4], 8.5, 9, 104, 44, 0.92), sh(W.one, [13.6, 3.6, 22.4], 7.5, 10, 108, 42, 0.92),
      sh(W.falls, [0, 9, 20], 46, 8, 80, 60),                                // the ladder falls
      sh(W.onto, [-14, 3, 21], 16, 14, 70, 54),                              // onto the bulldozer
      sh(W.honk, [0, 3, 62], 46, 28, 90, 58, 0.85, 8),                       // HONK: the whole street wakes up
      sh(W.dust, [15, 4, 23], 13, 12, 70, 50),                               // dust clears: one hand on the sheep
      sh(W.ivys, [IVYTOP[0], 4.5, IVYTOP[2]], 7, 10, 60, 44),               // Ivy's.
      sh(W.whole, [IVYTOP[0], 4.3, IVYTOP[2]], 9, 14, 50, 48),             // sitting there the whole time, licking a lollipop
      sh(W.breath, [9, 3, 22], 24, 12, 100, 56),                             // the town holds its breath
      sh(W.what, [IVYTOP[0], 4.6, IVYTOP[2]], 7, 6, 62, 44),                 // ???
      sh(W.looks, [IVYTOP[0], 4.5, IVYTOP[2]], 6, 8, 56, 42),                // she says
      sh(W.rain, [8, 8, 20], 42, 16, 92, 60, 0.85, 12),                      // it rains lollipops
      sh(W.nine, [9, 3, 26.5], 8, 10, 60, 48),                               // grandpa caught nine
      sh(W.sockW, [7.2, 2.8, 19.4], 9, 30, 30, 48),                         // Hobbs, one in his sock
      sh(W.faint, [2, 1.5, 22.5], 10, 22, 100, 52),                           // the mayor fainted
      sh(W.andme, [REACH[0], 3.4, REACH[2]], 8, 10, 90, 48),                 // and me?
      sh(W.stickW, [REACH[0], 3.6, REACH[2]], 5, 6, 100, 42),                // I got the stick
      sh(W.next, [15, 5, 23], 14, 12, 62, 52),                              // next year: Theo on the sheep, in July
      sh(W.you, [15.3, 6.0, 23.6], 6.5, 6, 56, 44),                          // what would you wish for?
    ];
    this.shakes = [[W.parks + 6, 0.4], [W.trip + 8, 0.4], [W.onto + 2, 0.8], [W.honk, 0.7], [W.faint + 10, 0.4]];
    for (const a of [this.theo, this.ivy, this.old, this.gran, this.mayor, this.gary, ...this.crowd]) { (a.u as any).expr = ""; setFace(a, "smile"); }
  }
  speaking(f: number) { const t = f / 30; return WSW.some((w) => t >= w.s && t < (w as any).e); }
  talk(a: Av, f: number, idle: Expr) { setFace(a, this.speaking(f) ? (["talkA", "talkB", "grin", "talkB"] as Expr[])[Math.floor(f / 4) % 4] : idle); }

  pose(f: number): Cam {
    this.reset(); const W = this.W, t = f / 30; this.fNow = f; if (this.starS) this.starS.visible = false; this.blobs.forEach((b) => (b.visible = false));
    // ball-pit leftovers off; pit itself stays as the town's backdrop
    this.mtn.visible = true; this.mtn.scale.set(1, 1, 1); this.fly.count = 0; this.fly.visible = false; this.lastBall.visible = false; this.gem2.visible = false; this.ring.visible = false; this.xhat.visible = false; this.crown.visible = false;
    this.strainer.visible = false; this.theoItems.forEach((g) => (g.visible = false)); this.tools.forEach((g) => (g.visible = false)); this.kids.forEach((a) => (a.visible = false)); this.feeder.visible = false; this.stick.visible = false; this.gem.visible = false;
    this.coinMs.forEach((c) => (c.visible = false)); this.shoppers.forEach((a, i) => { pose(a, (["point", "wave", "build"] as Pose[])[i], t + i); });
    const run = f >= W.run, after = f >= W.dust;
    // ---- statue sparkle ----
    if (f >= W.golden && f < W.night) this.star(f, W.golden, W.night, [14.2, 6.2, 24.4], 1.2);
    if (f >= W.rain) { this.glowP.put([15, 4.5, 23], 9, "#ffe6a0", 0.25 + 0.1 * Math.sin(f * 0.3)); }
    // ---- dog + bone (last year) ----
    this.dog.visible = f >= W.dog && f < W.plan; if (this.dog.visible) { this.dog.position.set(12.2, 0, 24.4); this.dog.rotation.y = 0.5; const tl = this.dog.getObjectByName("tail")!; tl.rotation.y = 0.6 * Math.sin(f * 0.9);
      this.bone.visible = f >= W.bone; const g = f >= W.got ? 1 + 4 * E(f, W.got, W.got + 8) + 0.6 * Math.sin(Math.PI * cl((f - W.got - 8) / 8)) * (f < W.got + 16 ? 1 : 0) : 1; this.bone.scale.set(g, g, g);
      this.dog.position.y = f >= W.got ? 0.4 * Math.abs(Math.sin((f - W.got) * 0.3)) : 0; }
    // ---- Hobbs ----
    const ho = this.old; this.tent.visible = true; this.socks.visible = f >= W.socks - 2;
    ho.u.hand.add(this.toaster); this.toaster.visible = f >= W.hobbs && f < W.run; this.sock.visible = f >= W.sockW; this.sockPop.visible = f >= W.sockW;
    if (!run) { this.av(ho, HOBBS, 0.3, "sit", t, f >= W.toaster && f < W.socks ? "grin" : "smirk"); ho.position.y = 0.55; ho.u.rA.rotation.set(-1.25, 0, 0); ho.u.lA.rotation.set(-1.1, 0, 0.3);
      this.toast.position.y = f >= W.toaster + 6 ? -0.2 + 0.9 * Math.sin(Math.PI * cl((f - W.toaster - 6) / 14)) + 0.25 : -0.2; this.toast.rotation.z = f >= W.toaster + 6 && f < W.toaster + 20 ? (f - W.toaster) * 0.4 : 0; }
    else if (!after) { const u = E(f, W.run, W.trip + 6); const p: V3 = [lerp(HOBBS[0], TRIP[0], u), 0, lerp(HOBBS[2], TRIP[2], u)];
      if (f < W.trip + 6) this.av(ho, p, Math.atan2(TRIP[0] - HOBBS[0], TRIP[2] - HOBBS[2]), "run", t * 1.2, "grit");
      else { const k = E(f, W.trip + 6, W.trip + 16); this.av(ho, TRIP, 1.4, "dive", t, "shock"); ho.rotation.x = 1.5 * k; ho.position.y = 0.5 * k + 1.2 * Math.sin(Math.PI * k) * 0.5; } }
    else this.av(ho, [7.2, 0, 19.2], Math.atan2(STAT[0] - 7.2, STAT[2] - 19.2), f >= W.sockW ? "hold" : "idle", t, f >= W.rain ? "laugh" : f >= W.ivys ? "shock" : "sad");
    if (f >= W.sockW) { ho.u.rA.rotation.set(0, 0, 2.8); }
    // ---- Gary + bulldozer: drives in, climbs the fountain, won't start, gets hit by the ladder, honks ----
    const gy = this.gary, dz = this.dozer; dz.visible = true; dz.add(gy);
    { const u = E(f, W.gary - 4, W.parks + 8), x = f < W.gary - 4 ? -32 : lerp(-32, FOUNT[0], u), up = E(f, W.parks - 2, W.parks + 8);
      dz.position.set(x, 1.0 * up + (u > 0 && u < 1 ? 0.1 * Math.abs(Math.sin(f * 0.9)) : 0), FOUNT[2]); dz.rotation.set(-0.25 * Math.sin(Math.PI * up), Math.PI / 2, 0);
      if (f >= W.dead && f < W.falls) { dz.position.x += 0.12 * Math.sin(f * 3.1); dz.position.y += 0.08 * Math.abs(Math.sin(f * 2.3)); if (f % 9 < 5) this.puffs.column(f, { at: [FOUNT[0] - 2.2, 5, FOUNT[2] - 0.8], t0: W.dead, t1: W.falls, k: 10, life: 18, rise: 2.5, spread: 0.8, size: [0.5, 1.6], col: "#5a5a60", op: 0.8, seed: 3 }); }
      if (f >= W.onto && f < W.onto + 14) { const k = 1 - (f - W.onto) / 14; dz.scale.set(1 + 0.15 * k, 1 - 0.25 * k, 1 + 0.15 * k); } else dz.scale.set(1, 1, 1);
      if (f >= W.parks && f < W.parks + 30) for (let i = 0; i < 12; i++) { const v = cl((f - W.parks) / 26 - 0.02 * i), an = i * 0.52; this.glowP.put([FOUNT[0] + Math.cos(an) * 4 * v, 1 + 6 * v - 7 * v * v, FOUNT[2] + Math.sin(an) * 4 * v], 0.7, "#7ad0ff", 1 - v); }
      if (f >= W.onto) this.impact(f, "crash", W.onto, [FOUNT[0], 4, FOUNT[2]], "#ffe080", 2.2);
      const angry = f >= W.dead && f < W.honk; this.av(gy, [0, 2.0, -0.8], 0, angry ? "hammer" : "sit", t, f >= W.onto && f < W.dust ? "shock" : angry ? "angry" : f >= W.gary && f < W.doris ? "laugh" : "grin");
      if (!angry) { gy.u.lA.rotation.set(-1.3, 0, 0.1); gy.u.rA.rotation.set(-1.3 + 0.15 * Math.sin(f * 0.8), 0, -0.1); } gy.visible = true; }
    // ---- Doris: coins for promises ----
    const ds = this.sheep; ds.visible = true; ds.scale.set(1, 1, 1); ds.position.set(...DORIS); ds.rotation.set(0, 0.25, 0); this.dorisPile.visible = true;
    if (f >= W.promise && f < W.mayor) { const u = cl((f - W.promise - 6) / 12); const c = this.coinMs[0]; if (u > 0 && u < 1) { c.visible = true; c.position.set(lerp(DORIS[0], DORIS[0] + 0.2, u), 3.2 + 2 * Math.sin(Math.PI * u), lerp(DORIS[2] + 1.4, DORIS[2] + 3.6, u)); c.rotation.set(f * 0.5, 0, 0); } }
    if (after && f >= W.rain) ds.position.set(19, 0, 18);
    // ---- the mayor: hammers the ladder up, clings to rung one, the ladder wobbles, falls; he faints at the end ----
    const my = this.mayor; const grow = f < W.mayor ? 0.08 : E(f, W.mayor + 4, W.clouds + 6); this.ladderIn.scale.set(1, Math.max(0.08, grow), 1); this.ladder.visible = true;
    let tilt = 0; if (f >= W.wobble && f < W.falls) tilt = 0.12 * Math.sin((f - W.wobble) * 0.25) * E(f, W.wobble, W.wobble + 20); if (f >= W.falls) tilt = 1.47 * Math.pow(cl((f - W.falls) / 22), 2);
    this.ladder.rotation.set(0, 0, tilt); if (f >= W.falls + 22 && f < W.falls + 34) this.ladder.rotation.z = 1.47 - 0.05 * Math.abs(Math.sin((f - W.falls - 22) * 0.5));
    this.ladder.rotation.y = 0;
    if (f < W.mayor) this.av(my, [LAD[0] + 2.2, 0, LAD[2] + 1.2], -1.2, "idle", t, "smile");
    else if (f < W.scared) this.av(my, [LAD[0] + 1.6, 0, LAD[2] + 0.9], -1.0, "hammer", t, "grit");
    else if (!after) { this.av(my, [LAD[0], 0, LAD[2] - 0.9], 0, "cling", t, f >= W.scared ? "worried" : "grit"); my.position.y = 0.8; if (f >= W.falls) { this.av(my, [LAD[0] - 1.5, 0, LAD[2] + 2.5], 0.6, "flail", t, "shock"); } }
    else if (f < W.faint) this.av(my, [2, 0, 22.5], Math.atan2(STAT[0] - 2, STAT[2] - 22.5), f >= W.rain ? "cheer" : "idle", t, f >= W.rain ? "laugh" : "shock");
    else { const k = E(f, W.faint + 2, W.faint + 12); this.av(my, [2, 0, 22.5], 2.4, "idle", t, "shock"); my.rotation.x = -1.5 * k; my.position.y = 0.6 * k + 0.4 * Math.abs(Math.sin((f - W.faint - 12) * 0.4)) * (f > W.faint + 12 ? Math.exp(-(f - W.faint - 12) / 8) : 0); setFace(my, k > 0.5 ? "bored" : "shock"); }
    // ---- grandpa: crossed arms, stretches, push-ups, shoes, sprint, nine lollipops ----
    const gr = this.gran; this.bunch.visible = f >= W.nine;
    if (!run) { const ps: Pose = f >= W.push && f < W.shoes ? "pushup" : f >= W.stretch && f < W.push ? "stretch" : "cross"; this.av(gr, GRAN0, 0.2, f < W.gran ? "idle" : ps, t, f >= W.shoes ? "grin" : f >= W.stretch ? "grit" : "smirk");
      if (f >= W.shoes && f < W.me) this.star(f, W.shoes, W.me, [GRAN0[0] + 0.7, 0.7, GRAN0[2] + 0.8], 0.6); }
    else if (!after) { const u = E(f, W.sprint - 6, W.ten + 4); const p: V3 = [lerp(-14, 9.4, u), 0, lerp(15, 25.4, u)]; this.av(gr, p, Math.atan2(23.4, 10.4), f < W.sprint - 6 ? "run" : u < 1 ? "run" : "idle", t * 1.6, "grit");
      if (f < W.sprint - 6) gr.position.set(lerp(GRAN0[0], -14, E(f, W.run, W.run + 30)), 0, lerp(GRAN0[2], 15, E(f, W.run, W.run + 30))); }
    else this.av(gr, [9.4, 0, 25.4], Math.atan2(STAT[0] - 9.4, STAT[2] - 25.4), f >= W.nine ? "hold" : "idle", t, f >= W.rain ? "laugh" : "shock");
    if (f >= W.nine) gr.u.rA.rotation.set(0, 0, 2.7);
    // ---- Ivy: asks everybody for a lollipop, then sits on the statue the whole time ----
    const iv = this.ivy; this.lolli.visible = run; this.candy.visible = run;
    if (!run) { if (f < W.asks) this.av(iv, IVY0, 0.3, f >= W.wants ? "beg" : "idle", t, f >= W.wants ? "worried" : "smile");
      else { const u = E(f, W.asks, W.nobody - 4); const p: V3 = [lerp(IVY0[0], -2, u), 0, lerp(IVY0[2], 12, u)]; this.av(iv, p, Math.PI, Math.floor(f / 12) % 2 ? "beg" : "walk", t, f >= W.nobody ? "sad" : "worried"); if (f >= W.nobody) { iv.rotation.y = 0.3; pose(iv, "idle", t); setFace(iv, "sad"); } } }
    else { this.av(iv, IVYTOP, -0.55, "sit", t, f >= W.looks ? "grin" : f >= W.ivys ? "happy" : "smile"); iv.position.y = IVYTOP[1];
      const lick = Math.floor((f - W.run) / 20) % 3 === 0 && f < W.looks; iv.u.rA.rotation.set(lick ? -2.4 : -1.6, 0, lick ? -0.45 : -0.15);
      if (f >= W.looks && f < W.rain) this.talk(iv, f, "grin"); if (f >= W.rain) { pose(iv, "sit", t); iv.u.rA.rotation.set(0, 0, 2.6); iv.u.lA.rotation.set(0, 0, -2.6); setFace(iv, "laugh"); } }
    // ---- Theo ----
    const th = this.theo; this.bareStick.visible = f >= W.stickW; const STH = Math.atan2(STAT[0] - REACH[0], STAT[2] - REACH[2]);
    if (f < W.run) { const ps: Pose = f >= W.fast ? "run" : f >= W.simple ? "point" : f >= W.theo ? "wave" : "idle"; this.av(th, THEO0, 0, ps, f >= W.fast ? t * 1.8 : t, "grin");
      if (f < W.golden || (f >= W.me && f < W.fast)) this.talk(th, f, "grin"); }
    else if (f < W.jump) { const u = E(f, W.run + 6, W.jump); this.av(th, [lerp(THEO0[0], TRIP[0] - 3, u), 0, lerp(THEO0[2], TRIP[2] - 0.4, u)], Math.atan2(TRIP[0] - THEO0[0], TRIP[2] - THEO0[2]), u < 1 ? "run" : "idle", t * 1.4, "grit"); }
    else if (f < W.slide) { const u = cl((f - W.jump) / Math.max(1, W.slide - W.jump)); this.av(th, [lerp(TRIP[0] - 3, TRIP[0] + 2.2, u), 3.2 * Math.sin(Math.PI * u), lerp(TRIP[2] - 0.4, TRIP[2] + 0.2, u)], 1.45, u < 0.95 ? "jump" : "run", t, "grit"); }
    else if (f < W.reach) { const u = E(f, W.slide, W.reach); this.av(th, [lerp(TRIP[0] + 2.2, LAD[0] + 0.3, u), 0.5, lerp(TRIP[2] + 0.2, LAD[2] + 1.6, u)], 1.3, "slide", t, "grit"); }
    else if (f < W.next) { const u = E(f, W.reach, W.reach + 12); this.av(th, [lerp(LAD[0] + 0.3, REACH[0], u), 0, lerp(LAD[2] + 1.6, REACH[2], u)], STH, f < W.dust ? "point" : f >= W.stickW ? "give" : f >= W.rain ? "beg" : "idle", f < W.dust ? 0 : t, f >= W.stickW ? "sad" : f >= W.rain ? "happy" : f >= W.ivys ? "shock" : "grit");
      if (f >= W.reach + 6 && f < W.dust) { th.u.rA.rotation.set(-1.5, 0, 0.1); } if (f >= W.andme) th.rotation.y = 0.2; if (f >= W.andme && f < W.stickW) this.talk(th, f, "smirk"); }
    else { this.av(th, [15.3, 3.05, 23.6], -0.6, "sit", t, "grin"); th.position.y = 2.75; if (f >= W.you) { this.talk(th, f, "grin"); th.u.rA.rotation.set(-1.5, 0, 0.2); } }
    if (f >= W.next) { this.tent.position.set(19.5, 0, 26); this.tent.rotation.y = -0.5; } else { this.tent.position.set(...TENT); this.tent.rotation.y = 0; }
    if (f >= W.next) { this.av(iv, [11.5, 0, 25.5], 0.6, "idle", t, "smirk"); }
    // ---- the crowd: around the square, run at 11:58, a ring around the statue after the dust ----
    this.crowd.forEach((a, i) => {
      const home: V3 = i < 10 ? [-18 + i * 4, 0, 9.2] : [i % 2 ? 20.5 : -20.5, 0, 12 + Math.floor((i - 10) / 2) * 4];
      const an = Math.PI * (0.28 + 0.9 * (i / 17)), rr = 7.5 + 1.8 * (i % 2); const ring: V3 = [STAT[0] + rr * Math.sin(an), 0, STAT[2] + rr * Math.cos(an)];
      if (!run) { const asked = f >= W.asks && f < W.run && i < 6; const coin = i === 0 && f >= W.promise; const p: V3 = i === 0 && f >= W.doris ? [DORIS[0], 0, DORIS[2] + 3.6] : home;
        this.av(a, p, i === 0 && f >= W.doris ? Math.PI : Math.atan2(STAT[0] - p[0], STAT[2] - p[2]) * 0.4, asked ? "shake" : coin && f >= W.promise + 16 ? "hold" : "idle", t + i, asked ? "bored" : (["smile", "grin", "smirk"] as Expr[])[(i + Math.floor(t / 1.8)) % 3]);
        if (i === 0 && f >= W.promise && f < W.promise + 16) a.u.head.rotation.x = 0.35 * Math.abs(Math.sin((f - W.promise) * 0.5)); }
      else if (!after) { const u = E(f, W.run + 3 * (i % 5), W.ten + 10 + 2 * (i % 4)); this.av(a, [lerp(home[0], ring[0], u), 0, lerp(home[2], ring[2], u)], Math.atan2(ring[0] - home[0], ring[2] - home[2]), u < 1 ? "run" : "idle", t * 1.3 + i, "grit"); }
      else this.av(a, ring, Math.atan2(STAT[0] - ring[0], STAT[2] - ring[2]), f >= W.rain ? (i % 2 ? "cheer" : "beg") : "idle", t + i, f >= W.rain ? "laugh" : f >= W.ivys ? "shock" : "worried");
      if (f >= W.breath && f < W.what) setFace(a, "shock"); });
    this.handCoin.visible = f >= W.promise + 16 && f < W.run;
    // ---- lollipop rain ----
    this.rain.forEach((l, i) => { if (f < W.rain) { l.visible = false; return; } const per = 50 + 30 * hash(i * 3.3), u = ((f - W.rain) / per + hash(i * 1.7)) % 1, born = (f - W.rain) / per + hash(i * 1.7) >= 1 || hash(i * 1.7) < 0.5;
      l.visible = born; l.position.set(-14 + 36 * hash(i * 5.1), lerp(30, 0.3, u), 10 + 20 * hash(i * 7.3)); l.rotation.set(f * 0.1 + i, i, f * 0.07 * (i % 2 ? 1 : -1)); if (u > 0.97) l.rotation.set(Math.PI / 2, i, 0); });
    // ---- stickers ----
    this.stk("WISH NIGHT", f, W.night + 4, W.rule, [2, 14, 18], 2.6, "#ffe01e");
    this.stk("MIDNIGHT", f, W.mid + 2, W.dog, [15, 7.6, 23], 1.1, "#ffffff");
    this.stk("LAST YEAR", f, W.dog + 2, W.bone, [12.2, 5.2, 25.4], 1.0, "#ffe01e");
    this.stk("x41", f, W.socks + 4, W.gary, [TRIP[0] + 0.6, 3.2, TRIP[2] + 0.5], 0.9, "#ff5ab0");
    this.stk("MORE COINS", f, W.promise + 4, W.mayor, [-5, 6.3, 15.2], 0.7, "#ffe01e");
    this.stk("1970", f, W.shoes + 3, W.me, [GRAN0[0], 2.6, GRAN0[2] + 0.6], 0.6, "#ffffff");
    this.stk("FAST", f, W.fast + 2, W.ivy, [THEO0[0], 7.4, THEO0[2]], 1.2, "#ff5ab0");
    this.stk("11:58", f, W.run + 2, W.trip, [2, 15, 18], 2.8, "#ffe01e");
    this.stk("0:10", f, W.ten + 2, W.jump, [6, 9.5, 20], 1.8, "#ff3b3b");
    this.stk("3", f, W.three, W.two, [13.4, 4.9, 22.6], 0.75, "#ffffff"); this.stk("2", f, W.two, W.one, [13.4, 4.8, 22.6], 0.7, "#ffe01e"); this.stk("1", f, W.one, W.falls, [13.4, 4.7, 22.6], 0.65, "#ff3b3b");
    this.stk("HONK!", f, W.honk + 2, W.dust, [0, 13, 64], 3.2, "#ffe01e");
    this.stk("???", f, W.what + 2, W.looks, [IVYTOP[0], 6.6, IVYTOP[2]], 0.8, "#ffffff");
    this.stk("x9", f, W.nine + 4, W.sockW, [9.4, 6.4, 25.4], 0.7, "#ff5ab0");
    this.stk("JULY", f, W.next + 6, W.you, [15.3, 8, 23.6], 1.2, "#ffe01e");
    if (f >= W.dust && f < W.ivys) for (let i = 0; i < 14; i++) { const an = i * 0.45, v = cl((f - W.dust) / 40); this.puffs.put([STAT[0] + Math.cos(an) * (2 + 5 * v), 1.5 + 2 * hash(i), STAT[2] + Math.sin(an) * (2 + 5 * v)], 2.5, "#e8dcc0", 0.8 * (1 - v)); }
    if (f >= W.honk && f < W.dust) for (let k = 0; k < 16; k++) { const sx = k % 2 ? 1 : -1, z = 34 + Math.floor(k / 2) * 13; this.glowP.put([sx * 15.3, 4, z + 2], 2.2, "#fff2a0", Math.min(1, (f - W.honk - k) / 6)); }
    // ---- lamps on, walkers, balloons, birds ----
    this.lamps.forEach((o) => (o.visible = true)); this.piles.visible = true;
    this.walkers.forEach((a, i) => { const r = 44 + 3 * (i % 3), sp = (i % 2 ? 1 : -1) * 0.035, an = i * 0.8 + t * sp; const p: V3 = [r * Math.sin(an), 0, -36 + r * Math.cos(an)]; if (p[2] > -6) { a.visible = false; return; } this.av(a, p, an + (sp > 0 ? Math.PI / 2 : -Math.PI / 2), "walk", t + i, "smile"); });
    this.balloons.forEach((g, i) => { const u = ((t * 0.05 + hash(i * 3)) % 1); g.position.set(-40 + 80 * hash(i * 5.5) + 3 * Math.sin(t * 0.7 + i), 14 + 40 * u, -40 + 30 * hash(i * 2.2)); });
    this.birds.forEach((g, i) => { const an = t * 0.12 + i * 0.9; g.position.set(30 * Math.sin(an), 30 + 4 * Math.sin(i * 2 + t * 0.5), 10 + 30 * Math.cos(an)); g.rotation.y = an + Math.PI / 2; const fl2 = 0.5 * Math.sin(t * 12 + i); g.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * fl2)); });
    // ---- overlap push (grounded avatars) ----
    { const L = [this.theo, this.ivy, this.old, this.gran, this.mayor, ...this.crowd].filter((x) => x.visible && x.parent === this.root && x.position.y < 0.6 && x.rotation.x === 0);
      for (let it = 0; it < 4; it++) for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = L[a].position, B = L[b].position, dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
        if (d < 1.7) { const k = (1.7 - d) / 2 / Math.max(d, 1e-3); A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k; } } }
    // ---- camera + stable culling (start and end camera of the shot) ----
    const cam = this.cam(f);
    { const S = this.cams; let si = 0; while (si < S.length - 1 && f >= S[si + 1].t) si++; const t1 = si + 1 < S.length ? S[si + 1].t : this.end; const tests = [this.cam(S[si].t), this.cam(Math.max(S[si].t, t1 - 1)), cam];
      for (const x of [...this.crowd, this.gran, this.old, this.mayor, this.ivy, this.theo]) if (x.visible && x.parent === this.root && (this.crowd.includes(x) || Math.hypot(x.position.x - cam.look[0], x.position.z - cam.look[2]) > 3)) { const p = x.position.clone(); p.y += 3;
        for (const c of tests) { const cp = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), dl = cp.distanceTo(lk), dir = lk.clone().sub(cp).normalize(), t0 = p.clone().sub(cp).dot(dir);
          const off = p.distanceTo(cp.clone().add(dir.clone().multiplyScalar(t0))); if ((t0 > 0 && t0 < dl * 0.85 && off < 3.2) || (this.crowd.includes(x) && p.distanceTo(cp) < 5)) { x.visible = false; break; } } } }
    this.blobs.forEach((b, a) => { if (!a.visible || a.position.y > 0.6 || a.rotation.x !== 0) b.visible = false; });
    { const lk = new THREE.Vector3(...cam.look); this.sun.target.position.copy(lk); this.sun.position.copy(lk).add(new THREE.Vector3(20, 60, 50).normalize().multiplyScalar(150)); this.sun.target.updateMatrixWorld(); }
    this.finish();
    return cam;
  }
}
