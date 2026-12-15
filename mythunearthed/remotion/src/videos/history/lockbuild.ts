// History Reloaded "Egyptian pin lock", slow build (15.12.2026, crane v3 style). One spot: a mud-brick house on the plaza, seen
// from inside (cut-open, no roof); the door in the wall x = 0 (hinge at z = -1, swings inward toward the camera on -x), the
// outside (+x) is where the thief stands. Steps: close the door -> pushed open -> a rock behind it -> a bar across -> reached and
// slid back -> a box over the bar -> reached through -> pins drop into the bar (PIN LOCK) -> stuck -> a key with pegs (KEY) ->
// push in, lift, the bar slides -> a stick lifts all pins -> pins of different heights -> only the right key -> wrong key: X ->
// 5, 7 pins -> thousands of keys -> EGYPTIAN PIN LOCK, 4,000 years -> today: the same pins in your front door (z 40).
import * as THREE from "three";
import words from "../../../data/hr_egypt_lock_words.json";
import { BuildStage, C, M, box, cyl, xcyl, zcyl, pop, out, win, MAN, sents, keyCam, O, E, cl, lerp, mesh, rodTo, V3, Cam, Word } from "./buildkit";

export const ELW = words.words as Word[];
export const EL_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(ELW, EL_FRAMES);
export const T = {
  q: s(1), thieves: 0, close: s(1), push: s(2), rock: s(3), cantin: s(4), bar: s(5), wontopen: s(6), reach: s(7), boxhide: s(8), through: s(9),
  pins: s(10), stuck: s(11), pinlock: s(12), cantopen: s(13), key: s(14), pushlift: s(15), pegs: s(16), stick: s(17), heights: s(18), rightkey: s(19),
  wrong: s(20), nothing: s(21), more: s(22), five: s(23), seven: s(24), thousands: s(25), name: s(26), old: s(27), today: s(28), end: EL_FRAMES,
};
export const EL_CUTS = () => [T.rock, T.cantin, T.bar, T.today];
export const EL_KEYS = ["thieves", "close", "push", "rock", "either", "bar", "won't", "reach", "box", "hole", "pins", "stuck", "pin", "lock", "key",
  "pegs", "lift", "stick", "different", "heights", "right", "wrong", "nothing", "more", "five", "seven", "thousands", "egyptian", "four", "thousand", "front", "door"];
export const EL_FAILS = () => [T.push + 16, T.cantin + 22, T.reach + 42, T.through + 46, T.cantopen + 20, T.stick + 64, T.nothing + 2];
export const elTags = () => [
  { a: T.thousands + 4, b: T.name - 2, text: "1000s OF KEYS", col: "#ffd21e" },
  { a: T.old + 2, b: T.today - 2, text: "4,000 YEARS OLD", col: "#ffd21e" },
];

// ---------------- layout ----------------
const HZ = -1, DW = 2, DH = 2.6;            // hinge z, door width, door height
const BY = 1.3, BX = -0.36;                  // bar centre height, bar centre x (in front of the door face)
const LOCKED = 0, SHIFT = -0.45;             // bar offset: locked / slid open
const BAR0 = -0.55, BARL = 2.0;              // bar start z (locked) and length -> locked span -0.55..1.45 (into the wall staple)
const PINZ = [-0.15, 0, 0.15, -0.3, 0.3, -0.45, 0.45];   // pins 1-3, then 4-5, then 6-7 (world z with the bar locked)
const PINL = 0.36, PINH = [0.28, 0.44, 0.34, 0.45, 0.26, 0.4, 0.31];   // same / different lengths
const REST = BY + 0.07, TOP = BY + 0.115;      // pin bottom: dipped into the bar's top plate (locks) / clear of it
const ERR = [0.08, -0.05, 0.1, -0.04, 0.07, -0.06, 0.05];   // the wrong key: too high / too low
const MODZ = 40, KEYZ = -1.0;                // key start z when pushed in

type Seg = [number, number, number];        // start, duration, target value
const track = (f: number, v0: number, segs: Seg[]) => { let v = v0; for (const [t, d, to] of segs) { if (f < t) break; v = lerp(v, to, E(f, t, t + d)); } return v; };
const jig = (t: number, a: number, b: number): Seg[] => [[t, 4, a], [t + 4, 4, b], [t + 8, 4, a], [t + 12, 4, b]];

export class LockBuildStage extends BuildStage {
  door!: THREE.Group; bar!: THREE.Group; boxG!: THREE.Group; pins: THREE.Mesh[] = []; key!: THREE.Group; wkey!: THREE.Group; arm!: THREE.Mesh; hand!: THREE.Mesh; sack!: THREE.Group; stick!: THREE.Group;
  rock!: THREE.Mesh; mod!: THREE.Group; mkey!: THREE.Group; mpins: THREE.Group[] = [];
  constructor() {
    super({ plaza: [[0, 0, 30], [0, MODZ, 14]], avoid: (x, z) => Math.abs(z - MODZ) < 16 && Math.abs(x) < 18 });
    const R = this.root, mud = M("#f1e4c6", 0.95), mud2 = M("#e6d4ae", 0.95), wood = M("#c27a3a", 0.7), dwood = M("#7a4520", 0.75), ivory = M(C.ivory, 0.5, 0.08);
    // the house: the door wall (x 0..0.35) with the opening, two short side walls, a floor
    const H = this.grp("house");
    H.add(mesh(box(0.35, 3.0, 3), mud, [0.175, 1.5, HZ - 1.5])); H.add(mesh(box(0.35, 3.0, 3), mud, [0.175, 1.5, HZ + DW + 1.5]));
    H.add(mesh(box(0.35, 3.0 - DH, DW), mud, [0.175, DH + (3.0 - DH) / 2, HZ + DW / 2]));
    for (const z of [HZ - 3, HZ + DW + 3]) H.add(mesh(box(4.2, 3.0, 0.35), mud2, [-1.92, 1.5, z]));
    H.add(mesh(box(4.2, 0.04, 6.4), M("#e0c493", 1), [-1.92, 0.02, HZ + 1]));
    for (let i = 0; i < 7; i++) H.add(mesh(box(0.37, 0.04, 2.98), M("#c4925a"), [0.175, 0.45 * (i + 1), HZ - 1.5], false));
    H.add(mesh(box(0.37, 0.04, 0.4), M("#c4925a"), [0.175, 0.2, HZ + DW + 0.4], false));
    // the wall staple the locked bar runs into
    for (const dy of [-0.14, 0.14]) H.add(mesh(box(0.52, 0.05, 0.16), dwood, [-0.26, BY + dy, 1.35])); H.add(mesh(box(0.04, 0.33, 0.16), dwood, [-0.5, BY, 1.35]));
    // the door: hinge at (0, HZ); panel local z 0..DW; a hole for the hand at local z 0.2
    this.door = this.grp("door", [0, 0, HZ]);
    this.door.add(mesh(box(0.14, DH - 0.04, DW - 0.04), wood, [-0.07, DH / 2, DW / 2]));
    for (const y of [0.4, DH - 0.4]) this.door.add(mesh(box(0.06, 0.18, DW - 0.1), dwood, [-0.17, y, DW / 2]));
    this.door.add(mesh(box(0.16, 0.2, 0.18), M("#2a1a0e"), [-0.07, 1.62, 1.78], false));
    for (const z of [0.25, 1.92]) this.door.add(mesh(box(0.12, 0.34, 0.12), dwood, [-0.2, BY, z]));         // bar guides on the door
    // the bar: a U-channel open toward the camera so the key inside shows; holes on top for the pins
    this.bar = this.grp("bar"); const bm = M("#f0b860", 0.6);
    this.bar.add(mesh(box(0.22, 0.05, BARL), bm, [0, 0.09, BARL / 2])); this.bar.add(mesh(box(0.22, 0.05, BARL), bm, [0, -0.09, BARL / 2]));
    this.bar.add(mesh(box(0.04, 0.22, BARL), bm, [0.1, 0, BARL / 2]));
    PINZ.forEach((z) => this.bar.add(mesh(cyl(0.05, 0.05, 0.052, 12), M("#3a2210"), [0, 0.09, z - BAR0], false)));
    // the lock box, cut open toward the camera
    this.boxG = this.grp("box"); const bxm = M("#e3a96a", 0.7), bxb = M("#7a4a24", 0.8);
    this.boxG.add(mesh(box(0.5, 0.06, 1.3), bxm, [BX, 2.02, 0])); this.boxG.add(mesh(box(0.06, 0.57, 1.3), bxb, [BX + 0.22, 1.705, 0]));
    for (const z of [-0.66, 0.66]) this.boxG.add(mesh(box(0.5, 0.57, 0.06), bxm, [BX, 1.705, z]));
    // pins (ivory), key (gold), wrong key (grey), the thief's arm and stick, the rock
    PINZ.forEach(() => { const p = mesh(cyl(0.045, 0.045, 1, 14), ivory.clone()); this.pins.push(p); R.add(p); });
    const mkKey = (col: string) => { const g = new THREE.Group(), m = M(col, 0.4, 0.15); g.add(mesh(box(0.15, 0.06, 1.5), m, [0, 0, 0.75])); g.add(mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), m, [0, 0.05, -0.32])); g.add(mesh(box(0.12, 0.1, 0.16), m, [0, 0, -0.06]));
      PINZ.forEach((z, i) => { const pg = mesh(cyl(0.045, 0.045, 0.06, 12), m, [0, 0.06, z - KEYZ]); pg.userData.i = i; g.add(pg); }); R.add(g); return g; };
    this.key = mkKey(C.gold); this.wkey = mkKey("#9aa0a8");
    this.arm = mesh(cyl(0.085, 0.075, 1, 12), M("#4a4f58", 0.8)); R.add(this.arm); this.hand = mesh(new THREE.SphereGeometry(0.1, 14, 10), M("#a87450", 0.7)); R.add(this.hand);
    this.sack = new THREE.Group(); R.add(this.sack); this.sack.add(mesh(new THREE.SphereGeometry(0.32, 14, 10), M("#d8c08a", 0.9), [0, 0.3, 0])); this.sack.add(mesh(cyl(0.08, 0.14, 0.18, 10), M("#c4a872", 0.9), [0, 0.62, 0])); this.sack.add(mesh(cyl(0.09, 0.09, 0.04, 10), M("#8a5a2e"), [0, 0.56, 0]));
    this.stick = new THREE.Group(); R.add(this.stick); this.stick.add(mesh(box(0.13, 0.06, 1.5), M("#7a4a24", 0.8), [0, 0, 0.75])); this.stick.add(mesh(box(0.13, 0.14, 0.3), M("#7a4a24", 0.8), [0, 0, -0.15]));
    this.rock = mesh(new THREE.DodecahedronGeometry(0.62, 1), M(C.stone, 0.85)); R.add(this.rock);
    // today: a modern front door, cut open at the lock: brass cylinder, five pin stacks with springs, a silver key
    this.mod = this.grp("mod", [0, 0, MODZ]);
    this.mod.add(mesh(box(0.12, 2.2, 1.0), M("#f4f1ea", 0.5), [0, 1.1, 0.5])); this.mod.add(mesh(box(0.14, 2.3, 0.08), M("#4a4f5a"), [0, 1.15, -0.04]));
    this.mod.add(mesh(box(0.14, 2.3, 0.08), M("#4a4f5a"), [0, 1.15, 1.04])); this.mod.add(mesh(box(0.04, 0.42, 0.62), M("#c8a040", 0.35, 0.05), [-0.08, 1.02, 0.5]));
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group(); g.position.set(-0.16, 0.95, 0.32 + i * 0.09); this.mod.add(g); this.mpins.push(g);
      g.add(mesh(cyl(0.022, 0.022, 0.08 + 0.02 * (i % 3), 10), M("#d8a838", 0.35), [0, 0, 0])); g.add(mesh(cyl(0.022, 0.022, 0.07, 10), M("#c0c4cc", 0.3), [0, 0.1, 0])); g.add(mesh(cyl(0.012, 0.012, 0.06, 6), M("#6a6e76", 0.4), [0, 0.17, 0]));
    }
    this.mkey = new THREE.Group(); this.mod.add(this.mkey); this.mkey.add(mesh(box(0.03, 0.05, 0.5), M("#c8ccd4", 0.25, 0.1), [0, 0, 0.25])); this.mkey.add(mesh(box(0.03, 0.2, 0.2), M("#c8ccd4", 0.25, 0.1), [0, 0.02, -0.1]));
  }

  pose(f: number): Cam {
    this.begin();
    const lock = LOCKED, open = SHIFT;
    // ---- tracks ----
    const doorA = track(f, -1.25, [
      [T.close + 4, 16, 0], [T.push + 4, 10, -1.1], [T.rock + 16, 10, 0], ...jig(T.cantin + 8, -0.06, 0), ...jig(T.wontopen + 8, -0.03, 0),
      [T.reach + 40, 12, -0.6], [T.boxhide - 14, 10, 0], [T.through + 44, 12, -0.6], [T.pins - 18, 12, 0], ...jig(T.cantopen + 8, 0.03, 0),
      [T.pegs + 34, 14, -1.0], [T.stick - 22, 12, 0], [T.stick + 52, 12, -1.0], [T.heights - 16, 10, 0], [T.rightkey + 40, 12, -0.8], [T.wrong - 16, 10, 0]]);
    const barOff = track(f, lock, [
      [T.reach + 26, 14, open], [T.boxhide - 4, 8, lock], [T.through + 26, 12, open], [T.pins - 6, 8, lock], ...jig(T.stuck + 8, lock - 0.05, lock),
      ...jig(T.cantopen + 8, lock - 0.05, lock), [T.pegs + 16, 14, open], [T.stick - 8, 6, lock], [T.stick + 46, 12, open], [T.heights - 4, 6, lock],
      [T.rightkey + 26, 10, open], [T.wrong - 4, 6, lock], ...jig(T.nothing + 4, lock - 0.05, lock)]);
    const keyIn = track(f, 0, [[T.pushlift + 2, 14, 1], [T.stick - 14, 8, 0], [T.rightkey + 2, 12, 1], [T.wrong - 10, 8, 0]]);
    const keyUp = track(f, 0, [[T.pushlift + 20, 8, 1], [T.stick - 14, 6, 0], [T.rightkey + 16, 6, 1], [T.wrong - 10, 6, 0]]);
    const wIn = track(f, 0, [[T.wrong + 4, 12, 1], [T.more - 8, 8, 0]]), wUp = track(f, 0, [[T.wrong + 18, 6, 1], [T.more - 8, 6, 0]]);
    const stIn = track(f, 0, [[T.stick + 14, 12, 1], [T.heights - 10, 8, 0]]), stUp = track(f, 0, [[T.stick + 30, 8, 1], [T.heights - 10, 6, 0]]);

    // ---- house, door, bar ----
    this.show("house", true);
    this.P.door.rotation.y = doorA;
    const toWorld = (lz: number, y: number, x: number): V3 => { const c = Math.cos(doorA), sn = Math.sin(doorA); return [x * c + lz * sn, y, HZ - x * sn + lz * c]; };
    const bk = pop(f, T.bar + 4, 12), barStart = BAR0 + barOff;
    this.P.bar.visible = bk > 0; this.P.bar.scale.setScalar(Math.max(1e-3, bk));
    { const p = toWorld(barStart - HZ, BY, BX); this.P.bar.position.set(...p); this.P.bar.rotation.y = doorA; }
    const bxk = this.part("box", f, T.boxhide + 4); { const p = toWorld(0 - HZ, 0, 0); this.P.box.position.set(p[0], 0, p[2]); this.P.box.rotation.y = doorA; }
    void bxk;
    if (f >= T.bar + 12 && f < T.wontopen + 30) this.labels.push({ t: "BAR", col: "#d8902a", p: toWorld(0.4 - HZ, BY, BX), a: win(f, T.bar + 12, T.wontopen + 30), off: [-150, -200] });

    // ---- the rock (3-4) ----
    const rk = f >= T.rock ? E(f, T.rock + 26, T.rock + 54) : 0, gone = out(f, T.bar - 10, 10);
    this.rock.visible = rk > 0 && gone > 0.01; this.rock.position.set(lerp(-3.2, -0.95, rk), 0.62, lerp(1.6, -0.1, rk)); this.rock.rotation.set(rk * 6, 0, rk * 2); this.rock.scale.setScalar(Math.max(1e-3, gone));

    // ---- pins: drop in (10), more (22-24), different lengths from (18) ----
    const nPins = f >= T.seven + 4 ? 7 : f >= T.five + 4 ? 5 : 3, kk = E(f, T.heights + 8, T.heights + 24);
    // lifters: the gold key (15-16, 19), the stick (17), the wrong key (20-21); each lifts by its "up" amount once pushed in
    const goodLift = keyUp * keyIn, flat = stUp * stIn, bad = wUp * wIn;
    const inHole = Math.abs(barOff - lock) < 0.03;
    this.pins.forEach((p, i) => {
      const t0 = i < 3 ? T.pins + 12 + i * 6 : i < 5 ? T.five + 4 + (i - 3) * 6 : T.seven + 4 + (i - 5) * 6;
      const vis = f >= t0; p.visible = vis; if (!vis) return;
      const len = lerp(PINL, PINH[i], kk);
      let bottom = inHole ? REST : TOP;                                          // dipped into the bar's hole, or riding on the bar
      bottom = lerp(REST + 0.28, bottom, E(f, t0, t0 + 10));                     // drops in from the box
      bottom = Math.max(bottom, lerp(REST, TOP, Math.max(goodLift, flat)));
      if (bad > 0) bottom = lerp(bottom, TOP + ERR[i], bad);
      const w = toWorld(PINZ[i] - HZ, 0, BX);
      p.scale.set(1, len * Math.max(1e-3, pop(f, t0, 8)), 1); p.position.set(w[0], bottom + len / 2, w[2]); p.rotation.y = doorA;
      (p.material as THREE.MeshStandardMaterial).color.set(bad > 0.5 && ERR[i] < 0 ? C.red : C.ivory);
    });
    if (f >= T.stuck + 6 && f < T.pinlock) this.labels.push({ t: "STUCK", col: C.red, p: toWorld(0.4 - HZ, BY, BX), a: win(f, T.stuck + 6, T.pinlock), off: [150, 170] });
    if (f >= T.pinlock && f < T.cantopen) this.labels.push({ t: "PIN LOCK", col: "#3f7fd0", p: toWorld(1 - HZ, 2.05, BX), a: win(f, T.pinlock, T.cantopen), off: [-60, -260] });
    if (f >= T.five + 6 && f < T.seven) this.labels.push({ t: "5 PINS", col: "#3f7fd0", p: toWorld(1 - HZ, 2.05, BX), a: win(f, T.five + 6, T.seven), off: [-160, -220] });
    if (f >= T.seven + 6 && f < T.thousands) this.labels.push({ t: "7 PINS", col: "#3f7fd0", p: toWorld(1 - HZ, 2.05, BX), a: win(f, T.seven + 6, T.thousands), off: [-160, -220] });

    // ---- keys and the stick: slide in from the left along the bar's channel, lift, then pull the bar along ----
    const place = (g: THREE.Object3D, inK: number, up: number, slide: number) => {
      const zk = lerp(KEYZ - 1.6, KEYZ, inK) + slide, p = toWorld(zk - HZ, BY - 0.03 + 0.06 * up, BX); g.position.set(...p); g.rotation.y = doorA;
    };
    const keyVis = f >= T.key + 4 && f < T.wrong - 2 && !(f >= T.stick - 6 && f < T.rightkey);
    this.key.visible = keyVis;
    if (keyVis) {
      place(this.key, keyIn, keyUp, (barOff - lock) * keyIn); this.key.scale.setScalar(Math.max(1e-3, pop(f, T.key + 4, 10)));
      this.key.children.forEach((c) => { const i = c.userData.i; if (i !== undefined) c.visible = i < nPins; });
      if (f >= T.key + 10 && f < T.pegs) this.labels.push({ t: "KEY", col: "#e8a800", p: this.key.position.toArray() as V3, a: win(f, T.key + 10, T.pegs), off: [-120, 190] });
    }
    const wVis = f >= T.wrong && f < T.more - 2; this.wkey.visible = wVis;
    if (wVis) {
      place(this.wkey, wIn, wUp, 0); this.wkey.scale.setScalar(Math.max(1e-3, pop(f, T.wrong, 10)));
      this.wkey.children.forEach((c) => { const i = c.userData.i; if (i !== undefined) c.visible = i < nPins; });
    }
    const stVis = f >= T.stick + 8 && f < T.heights - 2; this.stick.visible = stVis;
    if (stVis) {
      place(this.stick, stIn, stUp, (barOff - lock) * stIn); this.stick.scale.setScalar(Math.max(1e-3, pop(f, T.stick + 8, 10)));
    }

    // ---- the thief's arm through the hole by the latch (7, 9, 11) ----
    const reachW = (t: number, d: number) => win(f, t, t + d, 8);
    const ra = Math.max(reachW(T.reach + 4, 60), reachW(T.through + 4, 60), reachW(T.stuck + 2, 34));
    this.arm.visible = ra > 0.02;
    if (ra > 0.02) {
      const hole = toWorld(1.78, 1.62, 0.5), hand = toWorld(0.75 + barOff - HZ, BY + 0.16, BX), tip: V3 = [lerp(hole[0] - 0.3, hand[0], ra), lerp(hole[1], hand[1], ra), lerp(hole[2], hand[2], ra)];
      rodTo(this.arm, hole, tip); this.hand.position.set(...tip);
    }
    this.hand.visible = this.arm.visible;

    // ---- people: the thief (grey hood, black mask) and the owner (purple) ----
    const thief = MAN(5, { tunic: "#4a4f58", hat: "hood", hatCol: "#33373e", legs: "#2a2c30" }), owner = MAN(1, { tunic: "#8a4fc0" });
    const tIn = T.push + 12, tSack = T.rock - 4, tOut = T.rock + 18;                            // walks in, grabs the sack, walks out
    const OUT: V3 = [1.35, 0, 0.1], INS: V3 = [-1.7, 0, 0.9], AWAY: V3 = [2.8, 0, 0.6];
    let tp: V3 = OUT, tr = -Math.PI / 2, tpose = "stand", tph = f * 0.3, to: any = {};
    if (f < T.push) { tp = [lerp(2.6, 1.35, E(f, T.close + 8, T.push)), 0, 0.1]; tpose = f > T.close + 8 ? "walk" : "stand"; tph = f * 0.35; to = { pitch: 0.25 }; }
    else if (f < tIn) to = { armR: -1.5, armL: -1.5, pitch: 0.2 };
    else if (f < tSack) { const u = E(f, tIn, tSack); tp = [lerp(1.35, INS[0], u), 0, lerp(0.1, INS[2], u)]; tpose = "walk"; tph = f * 0.4; to = { pitch: 0.2 }; }
    else if (f < tSack + 6) { tp = INS; tpose = "kneel"; }
    else if (f < tOut) { const u = E(f, tSack + 6, tOut); tp = [lerp(INS[0], AWAY[0], u), 0, lerp(INS[2], AWAY[2], u)]; tr = Math.PI / 2; tpose = "carry"; tph = f * 0.45; }
    else { tp = OUT; to = {}; }
    const carrying = f >= tSack + 4 && f < tOut + 10; this.sack.visible = f < tSack + 4 ? f >= T.push : carrying;
    if (f < tSack + 4) this.sack.position.set(INS[0] - 0.55, 0, INS[2] + 0.4); else this.sack.position.set(tp[0] + 0.1, 0.62, tp[2] + 0.35);
    if (f >= tOut) { tpose = "stand"; to = (f >= T.wontopen && f < T.reach) ? { armR: -1.5, armL: -1.5, pitch: 0.12 } : {}; }
    const grin = f >= T.stick + 56 && f < T.heights;
    const thiefOn = f < T.heights && !(f >= tOut && f < T.wontopen - 6);
    if (thiefOn) {
      const fig = this.act("thief", thief, f >= tOut ? (grin ? [0.75, 0, 0.45] : OUT) : tp, f >= tOut ? -Math.PI / 2 : tr, tpose, tph, { ...to, face: grin ? "grin" : undefined });
      const head = (fig.userData.parts as any)?.head as THREE.Object3D | undefined;
      if (head && !head.userData.mask) { head.userData.mask = true; head.add(mesh(box(0.34, 0.08, 0.12), M("#111111", 0.6), [0, 0.03, 0.12], false)); }
    }
    // the owner: rolls the rock in (inside), then can't get in (outside), then tries the lock (inside)
    if (f >= T.rock + 20 && f < T.cantin - 2) { const rx = lerp(-3.2, -0.95, rk), rz = lerp(1.6, -0.1, rk); this.act("owner", owner, [rx - 0.85, 0, rz - 0.15], Math.PI / 2, "walk", f * 0.3, { armR: -1.5, armL: -1.5, pitch: 0.3 }).scale.setScalar(pop(f, T.rock + 20, 8)); }
    if (f >= T.cantin - 2 && f < T.bar) this.act("owner", owner, [1.05, 0, 0.2], -Math.PI / 2, "stand", f, { armR: -1.5, armL: -1.5, pitch: 0.14 });
    if (f >= T.cantopen - 4 && f < T.today && !(f >= T.stick + 40 && f < T.heights)) this.act("owner", owner, [-1.7, 0, 2.1], 2.2, f < T.key ? "shock" : "stand", f, f >= T.key && f < T.thousands ? { armR: -1.2 } : {}).scale.setScalar(pop(f, T.cantopen - 4, 8));

    // ---- the failed attempts: a red X on each (the mix adds a fail sting at EL_FAILS) ----
    const X = (t: number, p: V3, off: [number, number], len = 36) => { if (f >= t && f < t + len) this.labels.push({ t: "@x", col: C.red, p, a: pop(f, t, 8) * out(f, t + len - 8, 8), off }); };
    const latch = toWorld(1.6 - HZ + HZ + 0.6, 1.4, -0.3);
    X(T.push + 16, latch, [170, -160]);
    X(T.cantin + 22, [0.9, 1.6, 0.3], [170, -170]);
    X(T.reach + 42, toWorld(0.75 + barOff - HZ, BY, BX), [-160, -170]);
    X(T.through + 46, toWorld(0.75 + barOff - HZ, BY, BX), [-160, -170]);
    X(T.cantopen + 20, toWorld(1 - HZ, BY, BX), [-170, 160]);
    X(T.stick + 64, toWorld(0.3 - HZ, BY, BX), [-170, -170]);
    X(T.nothing + 2, toWorld(0.6 - HZ, BY + 0.5, BX), [-170, -200], 30);

    // ---- the name, then today ----
    if (f >= T.name && f < T.old) this.labels.push({ t: "EGYPTIAN PIN LOCK", col: "#3f7fd0", p: toWorld(0.2 - HZ, 2.05, BX), a: win(f, T.name, T.old), off: [-20, -300] });
    const mk = f >= T.today; this.show("mod", true);
    const mi = E(f, T.today + 16, T.today + 46), tip = lerp(-0.5, 0.3, mi) + 0.5;
    this.mkey.position.set(-0.16, 0.86, tip - 0.5);
    this.mpins.forEach((g, i) => { const lift = cl((tip - (0.32 + i * 0.09)) / 0.06); g.position.y = 0.95 + (0.03 + 0.012 * (i % 3)) * lift; });
    if (mk && f >= T.today + 8) this.labels.push({ t: "YOUR FRONT DOOR", col: C.iron, p: [-0.1, 1.15, MODZ + 0.5], a: E(f, T.today + 8, T.today + 16), off: [0, -330] });

    const HIGH: O = { c: [-0.5, 1.0, 0.0], d: 9.5, el: 28, az: 38 };          // the room from above, the doorway in view
    const OUTV: O = { c: [0.6, 1.4, 0.3], d: 8.5, el: 10, az: 150 };
    const IN: O = { c: [-0.3, 1.4, 0.3], d: 7, el: 10, az: -26 };
    const MECH: O = { c: [-0.36, 1.45, 0.35], d: 4, el: 8, az: -22 };
    const CLOSE: O = { c: [-0.36, 1.55, 0.05], d: 2.8, el: 8, az: -18 };
    const LIFT: O = { c: [-0.36, 1.45, -0.15], d: 2.3, el: 6, az: -16 };
    const K: [number, O, boolean?][] = [
      [0, { ...HIGH, d: 10.5 }], [T.push, HIGH], [T.rock + 20, { ...HIGH, c: [-1.0, 0.9, 0.2] }], [T.cantin, OUTV, true],
      [T.bar, IN, true], [T.bar + 30, MECH], [T.wontopen, MECH], [T.wontopen + 20, IN],
      [T.reach, { c: [-0.3, 1.5, 0.75], d: 4.2, el: 8, az: -28 }], [T.boxhide - 16, IN],
      [T.boxhide + 4, MECH], [T.through, { c: [-0.3, 1.55, 0.75], d: 4.2, el: 8, az: -28 }],
      [T.pins, CLOSE], [T.stuck + 30, CLOSE], [T.pinlock, MECH], [T.cantopen, IN],
      [T.key, { c: [-0.36, 1.35, -0.9], d: 3.4, el: 8, az: -34 }], [T.pushlift, LIFT], [T.pegs + 24, LIFT], [T.pegs + 40, IN],
      [T.stick, LIFT], [T.stick + 46, LIFT], [T.stick + 60, { ...IN, az: 34, c: [-0.2, 1.3, 0.2] }], [T.heights - 6, { ...IN, az: 34, c: [-0.2, 1.3, 0.2] }], [T.heights, CLOSE],
      [T.rightkey, LIFT], [T.rightkey + 36, IN], [T.wrong, LIFT], [T.more, CLOSE], [T.thousands, MECH], [T.name, IN],
      [T.today, { c: [-0.14, 1.0, MODZ + 0.5], d: 1.35, el: 6, az: -20 }, true],
      [T.end, { c: [-0.14, 1.0, MODZ + 0.5], d: 1.15, el: 6, az: -14 }],
    ];
    const cam = keyCam(K, f); this.sunOff = cam.az > 90 ? [30, 60, 26] : [-30, 60, -22];
    return this.end(cam);
  }
}
