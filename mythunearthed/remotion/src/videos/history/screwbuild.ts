// History Reloaded "Archimedes screw", slow build (15.12.2026, crane v3 style, failure beats shown). One spot: a river (x ~ -7.5)
// below a hill (slope x -5..1, plateau y 4) with a dry field on top. Steps (each part stays): water in cupped hands (spills) ->
// a bucket (100 trips, still dry) -> a SHADOOF (one bucket) -> a bucket wheel in the river (only as high as the wheel) -> a pipe
// up the hill (runs back down) -> a spiral round a pole, tilted into the river and turned (leaks) -> sealed in a wooden tube ->
// hard work -> a handle, a second one -> the water pours out on top, the field turns green -> ARCHIMEDES SCREW -> Netherlands.
// Camera on +z (az ~68): river left, hill and field right. Every failed attempt gets a red X (and a fail sting in the mix).
import * as THREE from "three";
import words from "../../../data/hr_archimedes_screw_words.json";
import { BuildStage, C, M, box, cyl, xcyl, zcyl, L3, pop, out, win, MAN, sents, keyCam, O, E, cl, lerp, mesh, rodTo, V3, Cam, Word } from "./buildkit";

export const ASW = words.words as Word[];
export const AS_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(ASW, AS_FRAMES);
export const T = {
  q: s(1), hill: 0, river: s(1), rain: s(2), hands: s(3), spills: s(4), bucket: s(5), trips: s(6), shadoof: s(7), swings: s(8), sname: s(9),
  onebucket: s(10), wheel: s(11), better: s(12), high: s(13), pipe: s(14), uphill: s(15), spiral: s(16), tilt: s(17), scoop: s(18), leak: s(19),
  tube: s(20), noleak: s(21), hard: s(22), handle: s(23), second: s(24), climbs: s(25), nopump: s(26), noelec: s(27), name: s(28), dutch: s(29),
  end: AS_FRAMES,
};
export const AS_CUTS = () => [T.dutch];
export const AS_FAILS = () => [T.spills + 6, T.trips + 40, T.onebucket + 20, T.high + 24, T.uphill + 24, T.leak + 24, T.hard + 20];
export const AS_KEYS = ["field", "hill", "river", "rained", "months", "hands", "spills", "bucket", "hundred", "dry", "pole", "weight", "swings",
  "shadoof", "one", "wheel", "better", "high", "pipe", "uphill", "spiral", "tilt", "turn", "scoops", "higher", "leaks", "seal", "tube", "nothing",
  "hard", "handle", "second", "climbs", "pours", "pump", "electricity", "archimedes", "screw", "giant", "netherlands"];
export const asTags = () => [
  { a: T.rain + 2, b: T.hands - 2, text: "NO RAIN", col: "#ffd21e" },
  { a: T.nopump + 2, b: T.noelec - 1, text: "NO PUMP", col: "#ffd21e" },
  { a: T.noelec + 1, b: T.name - 1, text: "NO ELECTRICITY", col: "#ffd21e" },
  { a: T.dutch + 4, b: T.end, text: "NETHERLANDS, TODAY", col: "#ffffff" },
];

// ---------------- layout ----------------
const HY = 3.5;                                            // plateau height
const slopeY = (x: number) => cl((x + 3) / 4) * HY;     // ground height along the hill
const WALKZ = 4.6;                                       // the carrier's path (nearest the camera, early steps only)
const SHZ = -2.6, WHZ = 0, PIPEZ = -5.2, SCZ = 2.4;     // shadoof, wheel, pipe, screw
const B: V3 = [-5.2, -0.3, SCZ], TP: V3 = [1.2, 4.3, SCZ];
const SL = Math.hypot(TP[0] - B[0], TP[1] - B[1]), SA = Math.atan2(TP[1] - B[1], TP[0] - B[0]), PITCH = 0.85, SR = 0.55;
const along = (x: number, y = 0, z = 0): V3 => [B[0] + x * Math.cos(SA) - y * Math.sin(SA), B[1] + x * Math.sin(SA) + y * Math.cos(SA), B[2] + z];
const DUTCHZ = 80;

export class ScrewBuildStage extends BuildStage {
  man!: THREE.Group; bucketM!: THREE.Group; drops: THREE.Mesh[] = []; blobs: THREE.Mesh[] = []; crops: THREE.Mesh[] = []; cracks!: THREE.Group;
  shPole!: THREE.Group; shBucket!: THREE.Group; wheelR!: THREE.Group; pipeW!: THREE.Mesh; screwR!: THREE.Group; tubeG!: THREE.Group; crank1!: THREE.Group; crank2!: THREE.Group;
  streaks: THREE.Mesh[] = []; splash: THREE.Mesh[] = [];
  trough!: THREE.Mesh; troughW!: THREE.Mesh; field!: THREE.Mesh; dScrew!: THREE.Group;
  constructor() {
    super({ plaza: [], river: { x: -5.4, w: 4 }, avoid: (x, z) => x > -9 && (x < 15 || Math.abs(z - DUTCHZ) < 25) });
    const R = this.root, earth = M("#c9a46a", 0.95), wood = M(C.wood, 0.7), dark = M(C.dark), water = M(C.water, 0.2, 0.15);
    // river banks (sand strips) and flow streaks
    for (const x of [-7.65, -3.15]) R.add(mesh(box(0.5, 0.04, 80), M("#e2cf96", 1), [x, 0.03, 0], false));
    const stM = new THREE.MeshBasicMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.75 });
    for (let i = 0; i < 18; i++) { const st = mesh(box(0.07, 0.01, 1.1), stM, [-7.0 + 3.2 * ((i * 0.618) % 1), 0.04, 0], false); this.streaks.push(st); R.add(st); }
    // the hill: a prism (slope + plateau), grass on top, a dry field
    const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(1, HY); sh.lineTo(12, HY); sh.lineTo(12, 0); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 14.6, bevelEnabled: false }); hg.translate(0, 0, -9);
    R.add(mesh(hg, earth)); R.add(mesh(box(11, 0.06, 14.6), M(C.grass, 0.95), [6.5, HY + 0.03, -1.7], false));
    this.field = mesh(box(5, 0.1, 5.4), M(C.field, 1), [5.2, HY + 0.07, 1.0], false); R.add(this.field);
    this.cracks = new THREE.Group(); R.add(this.cracks); const ck = M("#5a3e20");
    for (let i = 0; i < 16; i++) { const c = mesh(box(1.1, 0.03, 0.11), ck, [3.4 + (i % 4) * 1.2 + 0.25 * Math.sin(i * 2.1), HY + 0.13, -0.9 + Math.floor(i / 4) * 1.3 + 0.2 * Math.cos(i)], false); c.rotation.y = i * 1.3; this.cracks.add(c);
      const b = mesh(box(0.5, 0.03, 0.08), ck, [c.position.x + 0.45 * Math.cos(i), HY + 0.13, c.position.z + 0.3], false); b.rotation.y = i * 1.3 + 1.1; this.cracks.add(b); }
    for (let i = 0; i < 6; i++) { const c = mesh(box(4.6, 1, 0.3), M(C.crop, 0.8), [5.2, HY + 0.12, -1.1 + i * 0.82]); this.crops.push(c); R.add(c); }
    // the carrier and his bucket
    this.bucketM = new THREE.Group(); R.add(this.bucketM);
    this.bucketM.add(mesh(cyl(0.2, 0.15, 0.32, 14), M("#8a5428", 0.7), [0, 0, 0])); this.bucketM.add(mesh(cyl(0.18, 0.18, 0.02, 14), water, [0, 0.13, 0], false));
    for (let i = 0; i < 10; i++) { const d = mesh(new THREE.SphereGeometry(0.07, 8, 6), water, [0, 0, 0], false); d.visible = false; R.add(d); this.drops.push(d); }
    // the shadoof: a post, a pole on a pivot, a stone weight, a bucket on a rope
    const SH = this.grp("shadoof", [-3.3, 0, SHZ]);
    SH.add(mesh(box(0.3, 2.6, 0.3), wood, [0, 1.3, 0])); SH.add(mesh(box(0.5, 0.2, 0.5), dark, [0, 2.55, 0]));
    this.shPole = new THREE.Group(); this.shPole.position.set(0, 2.6, 0); SH.add(this.shPole);
    this.shPole.add(mesh(box(4.0, 0.16, 0.16), M(C.frame), [-0.8, 0, 0])); this.shPole.add(mesh(new THREE.DodecahedronGeometry(0.36, 0), M(C.stone, 0.8), [1.15, -0.1, 0]));
    this.shBucket = new THREE.Group(); SH.add(this.shBucket); this.shBucket.add(mesh(cyl(0.24, 0.18, 0.36, 14), M("#8a5428", 0.7), [0, 0, 0])); this.shBucket.add(mesh(cyl(0.22, 0.22, 0.02, 14), water, [0, 0.15, 0], false));
    // the bucket wheel in the river: rim, spokes, 8 buckets
    const WH = this.grp("wheel", [-5.0, 1.0, WHZ]); this.wheelR = new THREE.Group(); WH.add(this.wheelR);
    this.wheelR.add(mesh(new THREE.TorusGeometry(1.4, 0.08, 8, 40), wood)); this.wheelR.add(mesh(zcyl(0.14, 0.5), dark));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = mesh(box(0.08, 1.4, 0.08), wood, [0.7 * Math.cos(a), 0.7 * Math.sin(a), 0]); sp.rotation.z = a - Math.PI / 2; this.wheelR.add(sp);
      const bk = mesh(box(0.32, 0.26, 0.34), M("#8a5428", 0.7), [1.5 * Math.cos(a), 1.5 * Math.sin(a), 0]); this.wheelR.add(bk); }
    for (const z of [-0.5, 0.5]) WH.add(mesh(box(0.2, 1.2, 0.2), dark, [0, -0.45, z]));
    WH.add(mesh(box(1.6, 0.12, 0.5), wood, [1.3, 1.45, 0.0]));                                // its trough, at wheel height
    // the straight pipe up the hill and its water slug
    const PP = this.grp("pipe", [0, 0, PIPEZ]); const pm = mesh(cyl(0.2, 0.2, 1, 16), M("#b87a50", 0.8)); rodTo(pm, [-5.3, 0.2, 0], [1.6, HY + 0.3, 0]); PP.add(pm);
    this.pipeW = mesh(new THREE.SphereGeometry(0.24, 12, 8), water); this.pipeW.scale.set(2.2, 1.3, 1.3); R.add(this.pipeW);
    for (let i = 0; i < 8; i++) { const d = mesh(new THREE.SphereGeometry(0.1, 8, 6), water, [0, 0, 0], false); d.visible = false; R.add(d); this.splash.push(d); }
    // the screw: a pole, a spiral (rotating), water pockets, a half wooden tube (back half), two cranks
    const S = this.grp("screw", B); S.rotation.z = SA;
    this.screwR = new THREE.Group(); S.add(this.screwR);
    this.screwR.add(mesh(xcyl(0.16, SL), M(C.frame), [SL / 2, 0, 0]));
    const pts: THREE.Vector3[] = []; for (let x = 0.15; x <= SL - 0.15; x += 0.04) { const th = (2 * Math.PI * x) / PITCH; pts.push(new THREE.Vector3(x, SR * Math.cos(th), SR * Math.sin(th))); }
    this.P.spiral = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.075, 8, false), M(C.rope, 0.6, 0.1)); this.screwR.add(this.P.spiral);
    for (let i = 0; i < 14; i++) { const b = mesh(new THREE.SphereGeometry(0.2, 12, 8), water); b.scale.set(1.4, 0.8, 1.6); b.visible = false; S.add(b); this.blobs.push(b); }
    this.tubeG = this.grp("tube", [0, 0, 0], S); const tg = new THREE.CylinderGeometry(SR + 0.12, SR + 0.12, SL, 32, 1, true, Math.PI / 2, Math.PI).rotateZ(-Math.PI / 2);
    const tm = M("#a8642c", 0.8); tm.side = THREE.DoubleSide; this.tubeG.add(mesh(tg, tm, [SL / 2, 0, 0]));
    for (const x of [0.05, SL - 0.05]) { const r = mesh(new THREE.TorusGeometry(SR + 0.12, 0.06, 8, 32), M(C.dark)); r.rotation.y = Math.PI / 2; r.position.x = x; this.tubeG.add(r); }
    const crank = (z: number) => { const g = new THREE.Group(); g.position.set(SL + 0.25, 0, 0); g.add(mesh(box(0.1, 0.9, 0.1), dark, [0, 0.45, 0])); g.add(mesh(zcyl(0.06, 0.5), M(C.frame), [0, 0.9, z])); this.screwR.add(g); return g; };
    this.crank1 = crank(0.25); this.crank2 = crank(-0.25); this.crank2.rotation.x = Math.PI;
    // the outlet trough on top to the field
    this.trough = mesh(box(1.3, 0.2, 0.5), wood, [1.95, HY + 0.18, SCZ]); R.add(this.trough);
    this.troughW = mesh(box(1.2, 0.06, 0.38), water, [1.95, HY + 0.3, SCZ], false); R.add(this.troughW);
    // the Netherlands: a giant steel screw in a concrete chute by a canal
    const D = this.dScrew = this.grp("dutch", [0, 0, DUTCHZ]);
    D.add(mesh(box(40, 0.05, 8), M(C.water, 0.2, 0.15), [-14, 0.05, 0], false)); D.add(mesh(box(14, 4, 9), M("#c8ccd2", 0.9), [10, 2, 0]));
    const dg = new THREE.Group(); dg.position.set(-8, 0, 0); dg.rotation.z = 0.5; D.add(dg);
    dg.add(mesh(xcyl(0.8, 20), M("#7d8794", 0.4, 0.05), [10, 0, 0]));
    const dp: THREE.Vector3[] = []; for (let x = 0.3; x <= 19.7; x += 0.08) { const th = (2 * Math.PI * x) / 3; dp.push(new THREE.Vector3(x, 2.2 * Math.cos(th), 2.2 * Math.sin(th))); }
    dg.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dp), 1200, 0.3, 8, false), M("#5a6470", 0.4)));
    this.P.dg = dg;
  }

  pose(f: number): Cam {
    this.begin();
    // ---- the field: dry (cracks) until the screw pours, then green rows grow ----
    const green = E(f, T.climbs + 20, T.climbs + 60);
    this.cracks.visible = green < 0.5; this.crops.forEach((c, i) => { const k = E(f, T.climbs + 20 + i * 4, T.climbs + 44 + i * 4); c.visible = k > 0; c.scale.set(1, Math.max(1e-3, k * 0.35), 1); c.position.y = HY + 0.12 + 0.175 * k; });
    (this.field.material as THREE.MeshStandardMaterial).color.set(green > 0.5 ? "#8a6a3a" : C.field);

    this.streaks.forEach((st, i) => { st.position.z = -14 + (((f * 0.06 + i * 1.7) % 30) + 30) % 30; });
    // ---- the carrier: cupped hands (3-4), then a bucket (5-6, 100 trips) ----
    const walkPos = (u: number): V3 => { const x = lerp(-3.4, 3.8, u); return [x, slopeY(x), WALKZ]; };
    let nd = 0;
    if (f >= T.hands - 6 && f < T.shadoof + 10) {
      const k = pop(f, T.hands - 6, 8) * out(f, T.shadoof, 10);
      let u = 0, back = false, withBucket = f >= T.bucket;
      if (!withBucket) u = E(f, T.hands + 4, T.spills + 30);
      else if (f < T.trips) u = E(f, T.bucket + 4, T.trips);
      else { const ph = ((f - T.trips) / 18) % 2; back = ph > 1; u = back ? 2 - ph : ph; }
      const p = walkPos(u), ry = back ? -Math.PI / 2 : Math.PI / 2;
      this.act("man", MAN(2), p, ry, withBucket ? "carry" : "walk", f * (f >= T.trips ? 0.7 : 0.4), withBucket ? {} : { armR: -1.25, armL: -1.25 }).scale.setScalar(k);
      this.bucketM.visible = withBucket && k > 0.5; this.bucketM.position.set(p[0] + (back ? -0.42 : 0.42), p[1] + 0.82, p[2] + 0.12);
      if (!withBucket && f >= T.spills - 6) for (let i = 0; i < 6; i++) { const d = this.drops[nd++], t = ((f + i * 5) % 18) / 18; d.visible = true; d.position.set(p[0] + 0.35 + 0.05 * i, p[1] + 1.05 - 1.0 * t * t, p[2] + 0.05 * (i % 3)); }
      if (f >= T.trips + 8 && f < T.shadoof) this.labels.push({ t: "x100", col: C.blue, p: [p[0], p[1] + 2, p[2]], a: win(f, T.trips + 8, T.shadoof), off: [0, -200] });
    } else this.bucketM.visible = false;
    for (let i = nd; i < this.drops.length; i++) this.drops[i].visible = false;

    // ---- the shadoof (7-10): dips, swings up ----
    this.part("shadoof", f, T.shadoof + 4, Infinity, 14);
    const aside = E(f, T.spiral - 16, T.spiral + 8), shX = lerp(-3.3, -12, aside); this.P.shadoof.position.x = shX;
    const cyc = f < T.swings ? 0 : ((f - T.swings) % 60) / 60, tilt = f < T.swings ? 0.55 : lerp(0.55, -0.45, Math.sin(Math.PI * cyc) ** 2 > 0 ? (cyc < 0.5 ? E(cyc, 0.05, 0.45) : 1 - E(cyc, 0.55, 0.95)) : 0);
    this.shPole.rotation.z = tilt;
    { const tip: V3 = [-2.8 * Math.cos(tilt), 2.6 - 2.8 * Math.sin(tilt), 0];
      this.shBucket.position.set(tip[0], Math.max(0.15, tip[1] - 0.8), 0);
      if (this.P.shadoof.visible) this.rope([shX + tip[0], tip[1], SHZ], [shX + tip[0], Math.max(0.15, tip[1] - 0.8) + 0.18, SHZ], 0.4); }
    if (f >= T.sname && f < T.onebucket) this.labels.push({ t: "SHADOOF", col: C.frame, p: [-3.3, 2.7, SHZ], a: win(f, T.sname, T.onebucket), off: [140, -230] });

    // ---- the bucket wheel (11-13) ----
    this.part("wheel", f, T.wheel + 4, Infinity, 14); this.P.wheel.position.x = lerp(-5.0, -13, aside); this.wheelR.rotation.z = f >= T.wheel + 10 ? -(f - T.wheel - 10) * 0.03 : 0;

    // ---- the pipe (14-15): water pushed in, runs back down ----
    this.part("pipe", f, T.pipe + 4, T.spiral - 14, 14);
    const pw = f >= T.uphill - 4 && f < T.spiral ? ((f - T.uphill + 4) % 50) / 50 : -1; this.pipeW.visible = pw >= 0;
    if (pw >= 0) { const u = pw < 0.35 ? 0.45 * E(pw, 0, 0.35) : 0.45 * (1 - E(pw, 0.4, 0.72) ** 1.6); this.pipeW.visible = pw < 0.74; this.pipeW.position.set(...L3([-5.3, 0.2, PIPEZ], [1.6, HY + 0.3, PIPEZ], u)); this.pipeW.rotation.z = Math.atan2(HY + 0.1, 6.9); }
    this.splash.forEach((d, i) => { const t = (pw - 0.72) / 0.26; d.visible = pw >= 0.72 && t <= 1; if (!d.visible) return; const a = (i / 8) * Math.PI * 2; d.position.set(-5.5 + 0.9 * t * Math.cos(a), 0.15 + 1.6 * t - 2.2 * t * t, PIPEZ + 0.9 * t * Math.sin(a)); });

    // ---- the screw (16-25): spiral, tilt + turn, water pockets, leaks, tube, cranks ----
    const sk = this.part("screw", f, T.spiral + 4, Infinity, 14); void sk;
    const tiltIn = E(f, T.tilt, T.tilt + 24);
    this.P.screw.rotation.z = lerp(0.0, SA, tiltIn); this.P.screw.position.set(lerp(-1.5, B[0], tiltIn), lerp(HY + 0.7, B[1], tiltIn), SCZ);
    const hard = f >= T.hard && f < T.handle + 10, speed = f < T.tilt + 24 ? 0 : hard ? 0.025 : f >= T.second + 6 ? 0.16 : f >= T.handle + 6 ? 0.1 : 0.07;
    // the spin angle integrates the speed schedule (deterministic: piecewise)
    const segs: [number, number][] = [[T.tilt + 24, 0.07], [T.hard, 0.025], [T.handle + 10, 0.1], [T.second + 6, 0.16]];
    let ang = 0; for (let i = 0; i < segs.length; i++) { const a = segs[i][0], b = i + 1 < segs.length ? segs[i + 1][0] : 1e9; if (f > a) ang += (Math.min(f, b) - a) * segs[i][1]; } void speed;
    this.screwR.rotation.x = -ang;
    const sealed = f >= T.tube + 10, pourOn = f >= T.climbs;
    const tk = this.part("tube", f, T.tube + 4, Infinity, 14); void tk;
    this.crank1.visible = f >= T.handle + 2; this.crank2.visible = f >= T.second + 2;
    // pockets: each sits at the bottom of a turn and climbs one pitch per turn
    const frac = (ang / (2 * Math.PI)) % 1, filling = f >= T.scoop - 6;
    this.blobs.forEach((b, k) => {
      const x = (k + frac) * PITCH + 0.2, show = filling && tiltIn > 0.99 && x < SL - 0.1 && (k <= (f - T.scoop + 6) / 8 || pourOn);
      b.visible = show; if (!show) return;
      b.position.set(x, -SR * 0.55, 0); b.scale.setScalar(1); b.scale.set(1.4 * (sealed ? 1.2 : 1), 0.8, 1.6);
    });
    // leaks (19): drops fall out of the open spiral
    if (filling && !sealed && f >= T.leak - 10) for (let i = 0; i < 8 && nd < this.drops.length; i++) { const d = this.drops[nd++], t = ((f + i * 7) % 20) / 20, x = 1 + i * 1.1, p = along(x, -SR * 0.6, 0.2); d.visible = true; d.position.set(p[0], p[1] - 2.5 * t * t, p[2] + 0.3); }
    for (let i = nd; i < this.drops.length; i++) this.drops[i].visible = false;
    // pouring out on top (25) into the trough to the field
    this.trough.visible = f >= T.climbs - 30; this.troughW.visible = pourOn && f >= T.climbs + 6;
    if (pourOn) { const top = along(SL + 0.05, -SR * 0.3, 0); this.rope(top, [top[0] + 0.4, HY + 0.32, SCZ], 1.4); }
    // men at the top: one (22-23, struggling then cranking), two (24-)
    if (f >= T.hard - 4 && f < T.dutch) {
      const c = along(SL + 0.25, 0, 0);
      this.act("c1", MAN(4), [c[0] + 0.55, HY, SCZ + 0.85], Math.PI, hard ? "stand" : "stir", f * (hard ? 0.1 : 0.3), hard ? { armR: -1.6, armL: -1.6, pitch: 0.25, face: "frown" } : {}).scale.setScalar(pop(f, T.hard - 4, 8));
      if (f >= T.second) this.act("c2", MAN(3), [c[0] + 1.05, HY, SCZ - 0.9], 0, "stir", f * 0.3 + 1).scale.setScalar(pop(f, T.second, 8));
    }
    if (f >= T.name && f < T.dutch) this.labels.push({ t: "ARCHIMEDES SCREW", col: C.frame, p: along(SL * 0.5, SR + 0.2, 0), a: win(f, T.name, T.dutch), off: [-60, -300] });
    if (f >= T.handle + 4 && f < T.second + 30) this.labels.push({ t: "HANDLE", col: C.dark, p: along(SL + 0.25, 0.9, 0), a: win(f, T.handle + 4, T.second + 30), off: [130, -200] });

    // ---- the failed attempts: a red X each ----
    const X = (t: number, p: V3, off: [number, number], len = 40) => { if (f >= t && f < t + len) this.labels.push({ t: "@x", col: C.red, p, a: pop(f, t, 8) * out(f, t + len - 8, 8), off }); };
    const [f0, f1, f2, f3, f4, f5, f6] = AS_FAILS();
    { const p = walkPos(E(f0, T.hands + 4, T.spills + 30)); X(f0, [p[0] + 0.4, p[1] + 0.6, WALKZ], [150, -160]); }   // spills
    X(f1, [5.2, HY + 0.2, 1.0], [0, -220], 60);                           // still dry
    X(f2, [-5.8, 1.2, SHZ], [150, -150]);     // one bucket
    X(f3, [-3.7, 2.55, WHZ], [150, -170], 50);                           // only as high as the wheel
    X(f4, [-5.3, 0.4, PIPEZ], [150, -190]);                               // runs back down
    X(f5, along(4, -SR, 0.3), [150, 170]);                                // leaks
    X(f6, along(SL + 0.3, 0.6, 0.8), [-160, -170]);                       // hard work

    // ---- camera ----
    const HERO: O = { c: [-0.2, 2.2, 0.2], d: 33, el: 20, az: 82 };
    const PUSH = (c: V3, d: number, az = 80): O => ({ c, d, el: 12, az });
    const K: [number, O, boolean?][] = [
      [0, PUSH([5.0, HY + 0.3, 1.0], 11, 70)], [T.q, PUSH([4.0, HY, 1.0], 14, 72)], [T.river, { c: [0.8, 2.0, 0.6], d: 38, el: 24, az: 82 }], [T.hands - 8, { c: [0.8, 2.0, 0.6], d: 38, el: 24, az: 82 }], [T.hands, PUSH([walkPos(0.15)[0], walkPos(0.15)[1] + 1, WALKZ], 13)], [T.spills, PUSH([walkPos(0.75)[0], walkPos(0.75)[1] + 1, WALKZ], 13)], [T.spills + 30, PUSH([0.5, 2.4, WALKZ], 16)],
      [T.trips, HERO], [T.shadoof + 6, PUSH([-4.2, 1.8, SHZ], 14)], [T.onebucket + 30, PUSH([-4.2, 1.8, SHZ], 15)],
      [T.wheel, HERO], [T.wheel + 30, PUSH([-4.4, 1.6, WHZ], 13)], [T.high + 10, PUSH([-4.4, 2.0, WHZ], 14)],
      [T.pipe, HERO], [T.pipe + 40, { c: [-2, 1.8, PIPEZ], d: 15, el: 30, az: 25 }], [T.uphill + 40, { c: [-3.0, 1.4, PIPEZ], d: 14, el: 28, az: 25 }],
      [T.spiral, HERO], [T.scoop, PUSH(along(SL * 0.45, 0, 0), 13)], [T.leak + 10, PUSH(along(SL * 0.45, 0, 0), 12)],
      [T.tube + 10, PUSH(along(SL * 0.55, 0, 0), 17)], [T.hard, PUSH([along(SL, 0.4, 0)[0] + 0.3, along(SL, 0.4, 0)[1], SCZ], 15)], [T.second + 20, PUSH([along(SL, 0.4, 0)[0] + 0.7, along(SL, 0.4, 0)[1], SCZ], 15)],
      [T.climbs, PUSH([2.5, HY, SCZ - 1], 15)], [T.climbs + 50, PUSH([3.5, HY, 1.0], 18)], [T.name, HERO],
      [T.dutch, { c: [-2, 5, DUTCHZ], d: 34, el: 14, az: 62 }, true], [T.end, { c: [-2, 5, DUTCHZ], d: 30, el: 14, az: 58 }],
    ];
    this.P.dg.children[1].rotation.x = -f * 0.04;
    return this.end(keyCam(K, f));
  }
}
