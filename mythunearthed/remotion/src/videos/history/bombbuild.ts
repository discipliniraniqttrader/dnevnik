// History Reloaded "Bouncing bomb" (WW2), slow build with visible fails (15.12.2026). One spot: a lake (water level WL) held by a
// big concrete dam (x 0..4, across z), green hills on both sides, the valley below. A generic 4-engine bomber (no markings) flies
// +x at the dam. Frame 1 is already the dive (no static setup). Fails, each a red X + sting: the high bomb splashes wide, the
// torpedo stops in the steel net, the plain bouncing bomb skips over the dam, at night the plane flies too low (spray) and the
// two light spots sit apart. Parts stay: the net, the barrel bomb, its backspin arrows, the two lights. Finale: drop, three
// bounces, it sinks along the wall, a water column, the dam cracks. End: golf balls skipping in a bathtub.
import * as THREE from "three";
import words from "../../../data/hr_bouncing_bomb_words.json";
import { BuildStage, C, M, box, cyl, xcyl, zcyl, L3, pop, out, win, sents, keyCam, mixO, O, E, cl, lerp, mesh, rodTo, V3, Cam, Word } from "./buildkit";

export const BBW = words.words as Word[];
export const BB_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(BBW, BB_FRAMES);
export const T = {
  q: s(1), dam: 0, high: s(1), miss: s(2), torp: s(3), net: s(4), bounce: s(5), over: s(6), spin: s(7), low: s(8), h18: s(9), night: s(10),
  lights: s(11), spots: s(12), drop: s(13), one: s(14), two: s(15), three: s(16), boom: s(17), name: s(18), golf: s(19), end: BB_FRAMES,
};
export const BB_CUTS = () => [T.golf];
export const BB_FAILS = () => [T.miss + 2, T.net + 6, T.over + 8, T.night + 14, T.spots + 10];
export const BB_KEYS = ["dam", "bomb", "high", "misses", "torpedo", "steel", "net", "bounce", "skipping", "stone", "too", "over", "spin", "backwards",
  "low", "wall", "bottom", "eighteen", "meters", "night", "two", "lights", "spots", "touch", "perfect", "drop", "one", "two.", "three.", "boom.",
  "bouncing", "golf", "balls", "bathtub"];
export const bbTags = () => [
  { a: T.night + 1, b: T.lights - 1, text: "AT NIGHT", col: "#ffd21e" },
  { a: T.name + 2, b: T.golf - 1, text: "THE BOUNCING BOMB", col: "#ffd21e" },
];

// ---------------- layout ----------------
const WL = 9, DH = 16, DX = 0, DT = 4;            // water level, dam height, dam upstream face x, dam thickness
const NETX = -16, TUBZ = 600;                     // the torpedo net, the bathtub (far away, behind a cut)
const PH = 5;                                     // the right height above the water ("18 m")
const BR = 0.8;                                   // bomb radius
const PS = 0.55;                                  // plane scale
const LX = 2.8 * PS;                              // the two lights: x offsets on the plane (world)
const HANG = 0.4 + BR;                            // bomb centre below the plane centre
const night = (f: number) => E(f, T.night - 4, T.night + 10) * (1 - E(f, T.drop + 10, T.drop + 40));

// ---------------- the plane path (flies +x) ----------------
type Seg = [number, number, number, number, (u: number, x: number) => number];   // t0, t1, x0, x1, y(u, x)
const climb = (x: number, from: number) => Math.max(0, x - from) * 0.45;
const segs = (): Seg[] => [
  [-1, T.high, -78, -30, (u) => lerp(30, WL + 7, E(u, 0, 0.9))],                                   // the dive at the dam
  [T.high, T.torp, -62, 30, () => 30],                                                                // high pass
  [T.torp, T.bounce, -96, 20, (_u, x) => WL + PH + 2.2 * climb(x, -64)],                                    // torpedo run
  [T.bounce, T.spin, -110, 26, (_u, x) => WL + PH + 2.2 * climb(x, -80)],                                   // plain bomb
  [T.spin, T.h18, -92, 10, (_u, x) => WL + PH + 2.2 * climb(x, -54)],                                       // spun bomb: close-up, then the run
  [T.h18, T.drop, -100, -46, (u) => WL + (u < 0.38 ? PH : u < 0.5 ? lerp(PH, 1.6, E(u, 0.38, 0.41)) : u < 0.62 ? lerp(1.6, 8.5, E(u, 0.5, 0.6)) : lerp(8.5, PH, E(u, 0.78, 0.97)))],
  [T.drop, T.golf, -46, 60, (_u, x) => WL + PH + 2.2 * climb(x, -43)],                                      // the final run
];
const segAt = (f: number) => segs().find((g) => f >= g[0] && f < g[1]) ?? segs()[segs().length - 1];
const planeAt = (f: number): V3 => { const [t0, t1, x0, x1, y] = segAt(f), u = cl((f - t0) / (t1 - t0)), x = lerp(x0, x1, u); return [x, y(u, x), 0]; };
const planeH = (f: number) => planeAt(f)[1] - WL;
// the h18 segment is mapped so that h18..night shows PH, night dips too low, lights..spots too high, spots descends to PH

// ---------------- bomb paths ----------------
/** a skipping path: released at tr from the plane, contacts at times cs (with hop heights hs), reaches the wall at tw, sinks till ts */
const skip = (f: number, tr: number, cs: number[], hs: number[], tw: number, ts: number): V3 | null => {
  if (f < tr) return null;
  const pr = planeAt(tr), xw = DX - BR - 0.05, x = f >= tw ? xw : lerp(pr[0], xw, (f - tr) / (tw - tr));
  let y: number;
  if (f < cs[0]) { const u = (f - tr) / (cs[0] - tr); y = lerp(pr[1] - HANG, WL + BR * 0.5, u * u); }
  else if (f < cs[cs.length - 1]) { let i = 0; while (f >= cs[i + 1]) i++; const u = (f - cs[i]) / (cs[i + 1] - cs[i]); y = WL + BR * 0.5 + 4 * hs[i] * u * (1 - u); }
  else if (f < tw) y = WL + BR * 0.5;
  else y = lerp(WL + BR * 0.5, 1 + BR, E(f, tw + 2, ts));
  return [x, y, 0];
};
/** the plain (no spin) bomb: two hops, then one big hop over the dam into the valley */
const plainAt = (f: number): V3 | null => {
  const tr = T.bounce + 22, c0 = tr + 12, c1 = c0 + 22, c2 = c1 + 26, land = T.over + 30; if (f < tr) return null;
  const pr = planeAt(tr), xs = [pr[0] + 10, pr[0] + 30, pr[0] + 52, 34];
  if (f < c0) { const u = (f - tr) / (c0 - tr); return [lerp(pr[0], xs[0], u), lerp(pr[1] - HANG, WL + 0.3, u * u), 0]; }
  if (f < c1) { const u = (f - c0) / (c1 - c0); return [lerp(xs[0], xs[1], u), WL + 0.3 + 4 * 4 * u * (1 - u), 0]; }
  if (f < c2) { const u = (f - c1) / (c2 - c1); return [lerp(xs[1], xs[2], u), WL + 0.3 + 4 * 6 * u * (1 - u), 0]; }
  const u = cl((f - c2) / (land - c2)), x = lerp(xs[2], xs[3], u), y0 = WL + 0.3, yl = BR;          // over the dam: up 10, down to the valley
  return [x, Math.max(yl, y0 + 4 * 14 * u * (1 - u) - (y0 - yl) * u * u), 0];
};
const lowDemo = (f: number) => { const tr = T.low + 6; return skip(f, tr, [tr + 12, tr + 30, tr + 44, tr + 54], [2.2, 1.3, 0.6], tr + 64, T.h18 - 6); };
const finalBomb = (f: number) => { const tr = T.drop + 4; return skip(f, tr, [T.one, T.two, T.three, T.three + 8], [2.4, 1.4, 0.4], T.three + 12, T.boom - 2); };
const torpAt = (f: number): V3 | null => {
  const tr = T.torp + 16, tw = tr + 10, tn = T.net + 2; if (f < tr) return null;
  const pr = planeAt(tr); if (f < tw) { const u = (f - tr) / (tw - tr); return [pr[0] + 8 * u, lerp(pr[1] - 0.8, WL - 0.25, u * u), 0]; }
  return [lerp(pr[0] + 8, NETX - 1.6, E(f, tw, tn) ** 0.8), WL - 0.25, 0];
};
const highBomb = (f: number): V3 | null => {
  const tr = T.high + 14, tl = T.miss; if (f < tr) return null;
  const pr = planeAt(tr), u = cl((f - tr) / (tl - tr)); return [lerp(pr[0], -5, u), lerp(pr[1] - 1, WL, u * u), lerp(0, 17, u)];
};

export class BombBuildStage extends BuildStage {
  plane!: THREE.Group; spinners: THREE.Object3D[] = []; bomb!: THREE.Group; arrows!: THREE.Group; hb!: THREE.Group; torp!: THREE.Group;
  beams: THREE.Mesh[] = []; spots: THREE.Mesh[] = []; cracks: THREE.Mesh[] = []; chunk!: THREE.Group; gush!: THREE.Mesh; colM!: THREE.Mesh; balls: THREE.Mesh[] = [];
  waterM!: THREE.MeshStandardMaterial; wake!: THREE.Mesh; dots: THREE.Mesh[] = []; bubbles: THREE.Mesh[] = []; splashM!: THREE.Mesh; netMid!: THREE.Group; hillN!: THREE.Mesh; outl: THREE.Mesh[] = []; bodyM!: THREE.MeshStandardMaterial; crackD: THREE.Mesh[] = []; crown: THREE.Mesh[] = [];
  constructor() {
    super({ plaza: [], river: { x: 60, w: 10 }, trees: 0 });
    const R = this.root, conc = M("#d3cec2", 0.9), conc2 = M("#bdb7a9", 0.9), hill = M("#78bd58", 0.95), dark = M("#2e3330", 0.6);
    // the lake, the hills, the valley trees
    this.waterM = new THREE.MeshStandardMaterial({ color: C.water, roughness: 0.25, transparent: true, opacity: 0.82 }); this.waterM.depthWrite = false;
    R.add(mesh(box(400, WL, 64), this.waterM, [-200, WL / 2, 0], false));
    R.add(mesh(box(400, 0.2, 64), M("#6b8a8f", 1), [-200, 0.1, 0], false));                         // lake bed
    for (const sgn of [-1, 1]) { const h = mesh(box(420, DH + 4, 80), hill, [-190, (DH + 4) / 2, sgn * 72]); R.add(h); if (sgn > 0) this.hillN = h; }
    for (let i = 0; i < 18; i++) this.tree(10 + 4 * (i % 6) + 2 * Math.sin(i), (i < 9 ? -1 : 1) * (18 + 3 * (i % 3)), 0.8, i);
    // the dam: left + right blocks, a middle base and a middle top chunk (breaks at the end), a crest road, two towers
    const dam = this.grp("dam");
    for (const [z0, z1] of [[-32, -3], [3, 32]] as [number, number][]) dam.add(mesh(box(DT, DH, z1 - z0), conc, [DX + DT / 2, DH / 2, (z0 + z1) / 2]));
    dam.add(mesh(box(DT, 4, 6), conc, [DX + DT / 2, 2, 0]));
    this.chunk = new THREE.Group(); this.chunk.position.set(DX + DT / 2, 4, 0); dam.add(this.chunk); this.chunk.add(mesh(box(DT, DH - 4, 6), conc, [0, (DH - 4) / 2, 0]));
    this.chunk.add(mesh(box(DT + 0.6, 0.4, 6), conc2, [0, DH - 4 + 0.2, 0]));
    for (const zc of [-17.5, 17.5]) dam.add(mesh(box(DT + 0.6, 0.4, 29), conc2, [DX + DT / 2, DH + 0.2, zc]));
    for (const z of [-12, 12]) { dam.add(mesh(box(2.4, 2.6, 2.4), conc2, [DX + DT / 2, DH + 1.7, z])); dam.add(mesh(new THREE.ConeGeometry(1.9, 1.4, 4).rotateY(Math.PI / 4), M("#8a6a5a"), [DX + DT / 2, DH + 3.7, z])); }
    for (let i = 0; i < 7; i++) dam.add(mesh(box(0.12, DH - 0.6, 0.5), conc2, [DX + DT + 0.06, DH / 2, -27 + 9 * i]));            // downstream pilasters
    // cracks on the upstream face (appear after the boom)
    const ck = M("#2a2a2a");
    const crackPts: [number, number, number, number][] = [[7, 0, 10, -1.8], [10, -1.8, 14, -1.0], [10, -1.8, 12, -4.2], [7, 0, 10.5, 2.4], [10.5, 2.4, 15, 3.0], [7, 0, 4.4, 1.6], [7, 0, 3.8, -2.4], [10.5, 2.4, 9.2, 5.4], [14, -1, 15.6, -2.2], [4.4, 1.6, 2, 3.4]];
    for (const [y0, z0, y1, z1] of crackPts) { const c = mesh(box(0.08, 1, 0.16), ck, [0, 0, 0], false); rodTo(c, [DX - 0.05, y0, z0], [DX - 0.05, y1, z1]); c.scale.x = 2.2; R.add(c); this.cracks.push(c);
      const d = mesh(box(0.08, 1, 0.16), ck, [0, 0, 0], false); rodTo(d, [DX + DT + 0.13, y0, z0], [DX + DT + 0.13, y1, z1]); d.scale.x = 2.2; R.add(d); this.crackD.push(d); }
    // the breach gush (downstream), the water column
    this.gush = mesh(box(1, 1, 5), M(C.water, 0.2, 0.15), [0, 0, 0], false); R.add(this.gush);
    this.colM = mesh(cyl(4.2, 1.6, 1, 24), M("#f4fbff", 0.9, 0.25), [0, 0, 0], false); R.add(this.colM);
    for (let i = 0; i < 7; i++) { const c = mesh(new THREE.SphereGeometry(1, 14, 10), M("#ffffff", 0.9, 0.3), [0, 0, 0], false); R.add(c); this.crown.push(c); }
    this.splashM = mesh(cyl(1.7, 2.4, 1, 20), M("#ffffff", 0.9, 0.35), [0, 0, 0], false); R.add(this.splashM);
    const dotM = M("#ffe27a", 0.5, 0.6); for (let i = 0; i < 26; i++) { const d = mesh(new THREE.SphereGeometry(0.16, 8, 6), dotM, [0, 0, 0], false); d.visible = false; R.add(d); this.dots.push(d); }
    const bubM = M("#ffffff", 0.4, 0.3); for (let i = 0; i < 18; i++) { const b = mesh(new THREE.SphereGeometry(0.22, 8, 6), bubM, [0, 0, 0], false); b.visible = false; R.add(b); this.bubbles.push(b); }
    // the torpedo net: verticals, horizontals, orange floats
    const net = this.grp("net"), nm = M("#4a4f58", 0.6);
    this.netMid = new THREE.Group(); net.add(this.netMid);
    for (let z = -12; z <= 12.01; z += 1.2) (Math.abs(z) < 3.7 ? this.netMid : net).add(mesh(box(0.08, 6, 0.08), nm, [NETX, WL - 2.6, z], false));
    for (let y = WL - 5.4; y <= WL + 0.3; y += 0.9) { net.add(mesh(box(0.08, 0.08, 8.4), nm, [NETX, y, -7.8], false)); net.add(mesh(box(0.08, 0.08, 8.4), nm, [NETX, y, 7.8], false)); this.netMid.add(mesh(box(0.08, 0.08, 7.2), nm, [NETX, y, 0], false)); }
    for (let z = -12; z <= 12.01; z += 2.4) (Math.abs(z) < 3.7 ? this.netMid : net).add(mesh(new THREE.SphereGeometry(0.32, 12, 8), M("#f08a24", 0.6), [NETX, WL + 0.1, z]));
    // the plane: fuselage, nose, cockpit, wings, 4 engines + props, tailplane, twin fins (no markings)
    const P = this.plane = this.grp("plane"); P.scale.setScalar(PS); const body = (this.bodyM = M("#5d6b52", 0.7)), under = M("#3e4540", 0.7), glass = M("#bfe0ff", 0.2, 0.2);
    P.add(mesh(xcyl(0.62, 8.4), body, [0, 0, 0])); P.add(mesh(new THREE.SphereGeometry(0.62, 16, 12), glass, [4.2, 0, 0]));
    P.add(mesh(new THREE.SphereGeometry(0.42, 14, 10), glass, [2.4, 0.55, 0])); P.add(mesh(new THREE.ConeGeometry(0.62, 1.4, 16).rotateZ(Math.PI / 2), body, [-4.9, 0, 0]));
    P.add(mesh(box(1.7, 0.16, 14.5), body, [0.6, -0.1, 0])); P.add(mesh(box(1.1, 0.12, 5), body, [-4.6, 0.15, 0]));
    for (const z of [-2.5, 2.5]) { P.add(mesh(box(1.2, 1.5, 0.1), body, [-4.7, 0.75, z])); }
    for (const z of [-4.6, -2.1, 2.1, 4.6]) {
      P.add(mesh(xcyl(0.3, 1.6), under, [1.4, -0.12, z]));
      const pr = new THREE.Group(); pr.position.set(2.25, -0.12, z); P.add(pr); this.spinners.push(pr);
      for (let k = 0; k < 3; k++) { const b = mesh(box(0.05, 1.5, 0.16), dark, [0, 0, 0], false); b.rotation.x = (k * Math.PI * 2) / 3; pr.add(b); }
    }
    const rimM = new THREE.MeshBasicMaterial({ color: "#d8e8ff", side: THREE.BackSide });
    [...P.children].forEach((c) => { if (!(c instanceof THREE.Mesh)) return; const o = new THREE.Mesh(c.geometry, rimM); o.scale.setScalar(1.12); o.visible = false; c.add(o); this.outl.push(o); });
    // the two lights under the plane (beams) and their spots on the water
    const beamM = new THREE.MeshBasicMaterial({ color: "#fff2a0", transparent: true, opacity: 0.35, depthWrite: false });
    const spotM = new THREE.MeshBasicMaterial({ color: "#fff27a" });
    for (let i = 0; i < 2; i++) {
      const b = mesh(cyl(0.7, 0.12, 1, 16), beamM, [0, 0, 0], false); b.visible = false; R.add(b); this.beams.push(b);
      const sp = mesh(new THREE.CircleGeometry(0.75, 24), spotM, [0, WL + 0.04, 0], false); sp.rotation.x = -Math.PI / 2; sp.visible = false; R.add(sp); this.spots.push(sp);
      P.add(mesh(cyl(0.2, 0.14, 0.3), M("#fff27a", 0.4, 0.8), [(i ? -LX : LX) / PS, -0.7, 0]));
    }
    // bombs: the high bomb (teardrop), the torpedo, the barrel bomb + backspin arrows
    this.hb = this.grp("hb"); this.hb.add(mesh(new THREE.SphereGeometry(0.45, 14, 10), dark)); this.hb.add(mesh(new THREE.ConeGeometry(0.45, 1.2, 14).rotateZ(Math.PI), dark, [0, 0.8, 0]));
    this.torp = this.grp("torp"); const tm = M("#3a3f46", 0.45); this.torp.add(mesh(xcyl(0.42, 4.0), tm)); this.torp.add(mesh(new THREE.SphereGeometry(0.42, 14, 10), tm, [2.0, 0, 0])); this.torp.add(mesh(new THREE.ConeGeometry(0.42, 1.0, 14).rotateZ(Math.PI / 2), tm, [-2.5, 0, 0]));
    for (let k = 0; k < 4; k++) { const fin = mesh(box(0.6, 0.9, 0.06), tm, [-2.6, 0, 0]); fin.rotation.x = (k * Math.PI) / 2; this.torp.add(fin); }
    this.torp.add(mesh(box(0.06, 0.9, 0.14), M("#c8a040", 0.4), [-3.05, 0, 0]));
    this.wake = mesh(box(1, 0.04, 1.1), M("#ffffff", 0.6, 0.3), [0, 0, 0], false); this.wake.visible = false; R.add(this.wake);
    this.bomb = this.grp("bomb"); const bm = M("#3e434c", 0.5);
    this.bomb.add(mesh(zcyl(BR, 1.5, 28), bm)); for (const z of [-0.75, 0.75]) this.bomb.add(mesh(zcyl(BR * 0.98, 0.05, 28), M("#e8362a", 0.5), [0, 0, z]));
    this.bomb.add(mesh(box(0.14, BR * 1.6, 0.06), M("#e0e4ea", 0.5), [0, 0, 0.79]));   // a stripe on the end cap to show the spin
    this.arrows = new THREE.Group(); this.bomb.add(this.arrows); const am = M(C.red, 0.5, 0.35);
    for (let k = 0; k < 2; k++) {
      const a0 = k * Math.PI, pts: THREE.Vector3[] = []; for (let i = 0; i <= 16; i++) { const a = a0 + 0.3 + (i / 16) * 2.0; pts.push(new THREE.Vector3((BR + 0.35) * Math.cos(a), (BR + 0.35) * Math.sin(a), 0.95)); }
      this.arrows.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 8), am, [0, 0, 0], false));
      const ae = a0 + 2.3, hd = mesh(new THREE.ConeGeometry(0.17, 0.4, 12), am, [(BR + 0.35) * Math.cos(ae), (BR + 0.35) * Math.sin(ae), 0.95], false);
      hd.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(ae), Math.cos(ae), 0)); this.arrows.add(hd);
    }
    // the bathtub scene (far away)
    const tub = this.grp("tub", [0, 0, TUBZ]), white = M("#fbfbfb", 0.35);
    tub.add(mesh(box(24, 0.1, 24), M("#dfe9ee", 0.8), [0, 0.05, 0])); tub.add(mesh(box(24, 10, 0.3), M("#b8d6e4", 0.9), [0, 5, -6]));
    for (let i = 0; i < 12; i++) tub.add(mesh(box(0.04, 0.02, 24), M("#c4d2da"), [-11 + 2 * i, 0.11, 0], false));
    tub.add(mesh(box(6.4, 0.3, 2.8), white, [0, 0.75, 0])); for (const s2 of [-1, 1]) { tub.add(mesh(box(6.4, 1.6, 0.2), white, [0, 1.6, s2 * 1.3])); tub.add(mesh(box(0.2, 1.6, 2.8), white, [s2 * 3.1, 1.6, 0])); }
    for (const s2 of [-1, 1]) tub.add(mesh(zcyl(0.18, 2.8), white, [s2 * 3.1, 2.4, 0])); for (const s2 of [-1, 1]) tub.add(mesh(xcyl(0.18, 6.4), white, [0, 2.4, s2 * 1.3]));
    for (const [x, z] of [[-2.7, -1], [2.7, -1], [-2.7, 1], [2.7, 1]]) tub.add(mesh(new THREE.SphereGeometry(0.28, 12, 8), M(C.gold, 0.3), [x, 0.3, z]));
    tub.add(mesh(box(6.0, 1.0, 2.4), M(C.water, 0.2, 0.1), [0, 1.4, 0], false));
    tub.add(mesh(cyl(0.06, 0.06, 1.2), M("#c8ccd2", 0.2), [-3.0, 3.0, -1.0])); tub.add(mesh(xcyl(0.06, 0.8), M("#c8ccd2", 0.2), [-2.65, 3.6, -1.0]));
    for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.2, 14, 10), M("#ffffff", 0.3), [0, 0, 0]); tub.add(b); this.balls.push(b); }
  }

  pose(f: number): Cam {
    this.begin();
    const end = f >= T.golf, P = this.P;
    // night: dark sky, low light, the lights glow
    const nk = night(f);
    if (nk > 0) { this.skyMat.uniforms.top.value.lerp(new THREE.Color("#1f3f7e"), nk); this.skyMat.uniforms.hor.value.lerp(new THREE.Color("#6a8ac4"), nk); this.sun.intensity *= 1 - 0.45 * nk; this.hemi.intensity *= 1 - 0.3 * nk; }
    this.outl.forEach((o) => (o.visible = nk > 0.3)); this.bodyM.color.set(nk > 0.3 ? "#7d9070" : "#5d6b52");
    ["dam", "plane"].forEach((k) => (P[k].visible = !end)); P.tub.visible = end;

    // ---- the plane ----
    const pp = planeAt(f), pv = planeAt(f + 1);
    P.plane.position.set(...pp); P.plane.rotation.z = cl(Math.atan2(pv[1] - pp[1], pv[0] - pp[0]) * 0.8, -0.16, 0.16);
    this.spinners.forEach((p, i) => (p.rotation.x = f * 0.9 + i));
    if (f < T.high - 4) this.labels.push({ t: "DAM", col: C.red, p: [DX, DH + 0.5, 6], a: win(f, 8, T.high - 4), off: [-120, -200] });

    // ---- the high bomb: falls wide, splash ----
    const hb = f < T.torp ? highBomb(f) : null; P.hb.visible = !!hb && f < T.miss; if (hb) P.hb.position.set(...hb);
    let nDot = 0;
    if (hb && f < T.miss + 20) for (let g = T.high + 16; g <= Math.min(f, T.miss) && nDot < 12; g += 4) { const q = highBomb(g); if (q) { const d = this.dots[nDot++]; d.visible = true; d.position.set(...q); } }
    const sk = f >= T.miss && f < T.torp ? E(f, T.miss, T.miss + 8) * (1 - E(f, T.miss + 20, T.miss + 34)) : 0; this.splashM.visible = sk > 0.01;
    if (sk > 0.01) { const hh = 10 * sk; this.splashM.position.set(-5, WL + hh / 2, 17); this.splashM.scale.set(1 + 0.3 * sk, hh, 1 + 0.3 * sk); }
    if (f >= T.miss && f < T.miss + 40) this.puffs.column(f, { at: [-5, WL + 1, 17], t0: T.miss, t1: T.miss + 10, k: 80, life: 30, rise: 3.2, spread: 2.6, size: [1.4, 3.0], col: "#ffffff", op: 0.95, seed: 3 });

    // ---- the torpedo: runs, stops in the net ----
    const tp = f < T.bounce ? torpAt(f) : null; P.torp.visible = !!tp && f < T.bounce - 6; if (tp) P.torp.position.set(...tp);
    const bulge = E(f, T.net + 2, T.net + 12); this.netMid.position.x = 1.3 * bulge; this.netMid.scale.y = 1;
    if (tp) P.torp.position.x += 1.3 * bulge;
    let nb = 0; if (tp && tp[1] < WL + 0.1 && f < T.bounce - 6) { const x0 = planeAt(T.torp + 26)[0];
      for (let i = 0; i < this.bubbles.length; i++) { const x = P.torp.position.x - 3.4 - i * 1.0; if (x < x0) break; const b = this.bubbles[nb++]; b.visible = true; b.position.set(x, WL + 0.05 + 0.1 * Math.sin(i * 1.7 + f * 0.3), 0.3 * Math.sin(i * 2.1)); b.scale.setScalar(0.6 + 0.5 * ((i * 0.37) % 1) * (1 - bulge * 0.5)); } }
    for (let i = nb; i < this.bubbles.length; i++) this.bubbles[i].visible = false;
    this.part("net", f, T.net - 18, T.bounce - 4, 12); if (f >= T.boom + 24 && !end) { P.net.visible = true; P.net.scale.setScalar(1); }
    if (f >= T.net - 12 && f < T.bounce + 10) this.labels.push({ t: "STEEL NET", col: "#4a4f58", p: [NETX, WL + 0.4, -8], a: win(f, T.net - 10, T.bounce + 10), off: [-140, -190] });
    if (f >= T.net + 2 && f < T.net + 20) this.puffs.column(f, { at: [NETX, WL, 0], t0: T.net + 2, t1: T.net + 6, k: 24, life: 16, rise: 0.6, spread: 1.2, size: [0.4, 0.9], col: "#ffffff", op: 0.9, seed: 9 });

    // ---- the barrel bomb: plain (over the dam), spun (demo), final ----
    let bp: V3 | null = null, spin = false;
    if (f >= T.bounce && f < T.spin) bp = plainAt(f) ?? [pp[0], pp[1] - HANG, 0];
    else if (f >= T.spin && f < T.h18) { spin = true; bp = lowDemo(f) ?? [pp[0], pp[1] - HANG, 0]; }
    else if (f >= T.h18 && f < T.boom + 4) { spin = true; bp = finalBomb(f) ?? [pp[0], pp[1] - HANG, 0]; }
    P.bomb.visible = !!bp && !end; if (bp) P.bomb.position.set(...bp);
    P.bomb.rotation.z = spin ? f * 0.45 : 0;
    this.arrows.visible = spin && E(f, T.spin + 6, T.spin + 14) > 0; this.arrows.scale.setScalar(Math.max(1e-3, pop(f, T.spin + 6, 12)));
    if (f >= T.spin + 8 && f < T.low) this.labels.push({ t: "BACKSPIN", col: C.red, p: bp ?? pp, a: win(f, T.spin + 8, T.low), off: [120, 170] });
    // splashes on every water contact
    const splash = (t: number, x: number) => { if (f >= t && f < t + 18) this.puffs.column(f, { at: [x, WL, 0], t0: t, t1: t + 4, k: 18, life: 16, rise: 0.55, spread: 0.9, size: [0.35, 0.8], col: "#ffffff", op: 0.9, seed: t }); };
    for (const [path, ts] of [[plainAt, [T.bounce + 34, T.bounce + 56, T.bounce + 82]], [lowDemo, [T.low + 18, T.low + 36, T.low + 50, T.low + 60]], [finalBomb, [T.one, T.two, T.three, T.three + 8]]] as [(g: number) => V3 | null, number[]][])
      for (const t of ts) { const q = path(t); if (q) splash(t, q[0]); }
    if (f >= T.over - 14 && f < T.spin) { const c2 = T.bounce + 22 + 60; for (let g = c2; g <= Math.min(f, T.over + 30) && nDot < this.dots.length; g += 3) { const q = plainAt(g); if (q) { const d = this.dots[nDot++]; d.visible = true; d.position.set(...q); d.scale.setScalar(1.6); } } }
    for (let i = nDot; i < this.dots.length; i++) { this.dots[i].visible = false; this.dots[i].scale.setScalar(1); }
    // the plain bomb lands in the valley
    if (f >= T.over + 30 && f < T.over + 48) this.impact(f, "valley", T.over + 30, [34, 0.4, 0], "#ffb020", 2.4);
    // the count on the final bounces
    [T.one, T.two, T.three].forEach((t, i) => { const q = finalBomb(t); if (q && f >= t && f < t + 22) this.labels.push({ t: String(i + 1), col: C.blue, p: [q[0], WL + 0.4, 0], a: win(f, t, t + 22, 5), off: [0, -150] }); });

    // ---- 18 m, the night, the two lights ----
    const h = planeH(f);
    if (f >= T.h18 + 10 && f < T.night) { this.rope([pp[0], pp[1] - 0.4, 1.2], [pp[0], WL + 0.05, 1.2], 0.6); this.labels.push({ t: "18 m", col: C.gold, p: [pp[0], WL + h / 2, 1.2], a: win(f, T.h18 + 10, T.night), off: [150, 0] }); }
    const lightsOn = f >= T.lights + 6 && f < T.boom; const lk = pop(f, T.lights + 6, 10);
    this.beams.forEach((b, i) => {
      b.visible = lightsOn && f < T.drop + 30; this.spots[i].visible = b.visible;
      if (!b.visible) return; const src: V3 = [pp[0] + (i ? -LX : LX), pp[1] - 0.75 * PS, 0], hit: V3 = [pp[0] + (i ? -LX : LX) + (i ? 1 : -1) * LX * (h / PH), WL + 0.03, 0];
      rodTo(b, src, L3(src, hit, lk)); b.scale.x = b.scale.z = 1; this.spots[i].position.set(hit[0], WL + 0.04 + i * 0.01, 0); this.spots[i].scale.setScalar(Math.max(1e-3, lk));
    });
    if (f >= T.drop - 16 && f < T.drop + 6) this.labels.push({ t: "18 m", col: "#2fae4a", p: [pp[0], WL + 0.1, 0], a: win(f, T.drop - 16, T.drop + 6), off: [0, 190] });
    // too low at night: props hit the water
    if (f >= T.night + 8 && f < T.night + 30) this.puffs.column(f, { at: [pp[0] + 1.4, WL, 0], t0: T.night + 8, t1: T.night + 18, k: 30, life: 14, rise: 0.5, spread: 2.2, size: [0.3, 0.7], col: "#ffffff", op: 0.9, seed: 21 });

    const cut = f >= T.low + 52 && f < T.h18; this.hillN.visible = !cut; this.waterM.opacity = cut ? 0.4 : 0.82;
    if (cut && f >= T.low + 60) this.labels.push({ t: "WALL", col: "#8d96a3", p: [DX + DT / 2, DH - 1, 0], a: win(f, T.low + 60, T.h18), off: [140, -120] });
    // ---- boom: water column, cracks, the breach ----
    const ck = E(f, T.boom, T.boom + 30);
    const colK = f >= T.boom && !end ? E(f, T.boom, T.boom + 16) : 0; this.colM.visible = colK > 0;
    this.crown.forEach((c) => (c.visible = colK > 0));
    if (colK > 0) { const hh = 30 * colK * (1 - 0.5 * E(f, T.name + 20, T.golf)); this.colM.position.set(DX - 3, WL + hh / 2, 0); this.colM.scale.set(1, Math.max(0.01, hh), 1);
      this.crown.forEach((c, i) => { const a = (i / 7) * Math.PI * 2; c.position.set(DX - 3 + 3.2 * Math.cos(a), WL + hh + 0.6 * Math.sin(i * 2.3), 3.2 * Math.sin(a)); c.scale.setScalar(1.6 + 0.5 * Math.sin(f * 0.2 + i)); }); }
    if (f >= T.boom && f < T.boom + 60) this.puffs.column(f, { at: [DX - 2.5, WL + 2, 0], t0: T.boom, t1: T.boom + 20, k: 90, life: 40, rise: 2.4, spread: 3.2, size: [1.2, 3.2], col: "#ffffff", op: 0.9, seed: 33 });
    this.cracks.forEach((c, i) => (c.visible = !end && f >= T.boom + 6 + i * 2)); this.crackD.forEach((c, i) => (c.visible = !end && f >= T.boom + 6 + i * 2));
    const br = E(f, T.boom + 22, T.boom + 44); this.chunk.position.set(DX + DT / 2 + 7 * br, 4 - 3.6 * br * br, 0); this.chunk.rotation.z = -1.35 * br; this.chunk.visible = !end;
    this.gush.visible = !end && br > 0.1;
    if (this.gush.visible) { const a: V3 = [DX - 1, WL - 0.6, 0], b: V3 = [DX + DT + 22 * br, 0.4, 0]; rodTo(this.gush, a, b); this.gush.scale.x = 3.0; this.gush.scale.z = 1.15; }
    if (f >= T.boom + 30 && !end) this.puffs.column(f, { at: [DX + DT + 18, 0.8, 0], t0: f - 2, t1: f, k: 6, life: 18, rise: 0.8, spread: 2.6, size: [0.8, 1.6], col: "#ffffff", op: 0.85, seed: f });
    void ck;

    // ---- the bathtub: golf balls skip across ----
    if (end) {
      this.balls.forEach((b, i) => { const t0 = T.golf + 12 + i * 22, u = ((f - t0) / 40) % 1.6; const on = f >= t0 && u < 1;
        b.visible = on; if (!on) return; const x = lerp(-2.7, 2.7, u), hop = Math.abs(Math.sin(u * Math.PI * 3)) * 0.5 * (1 - 0.6 * u); b.position.set(x, 2.02 + hop, -0.6 + 0.6 * i); if (hop < 0.03) this.puffs.column(f, { at: [x, 1.95, TUBZ - 0.6 + 0.6 * i], t0: f - 1, t1: f, k: 3, life: 10, rise: 0.12, spread: 0.15, size: [0.06, 0.12], col: "#ffffff", op: 0.9, seed: f + i }); });
      if (f >= T.golf + 20) this.labels.push({ t: "GOLF BALLS", col: C.blue, p: [0, 2.2, TUBZ - 0.6], a: E(f, T.golf + 20, T.golf + 28), off: [-80, -260] });
    }

    // ---- the failed attempts: a red X each ----
    const X = (t: number, p: V3, off: [number, number], len = 40) => { if (f >= t && f < t + len) this.labels.push({ t: "@x", col: C.red, p, a: pop(f, t, 8) * out(f, t + len - 8, 8), off }); };
    const [x0, x1, x2, x3, x4] = BB_FAILS();
    X(x0, [-5, WL + 4, 17], [140, -170]);                                // splashes wide
    X(x1, [NETX + 0.4, WL + 0.3, 0], [-140, -180]);                        // stuck in the net
    X(x2, [DX + DT / 2, DH + 2.5, 0], [-140, -180]);                                     // over the dam
    X(x3, [planeAt(x3)[0] + 1.2, WL + 0.4, 0], [140, -170]);             // too low at night
    X(x4, [planeAt(x4)[0], WL + 0.1, 0], [140, -190]);                   // spots apart

    // ---- camera ----
    const chase = (g: number, d: number, el: number, az: number, ahead = 8): O => { const q = planeAt(g); return { c: [q[0] + ahead, q[1] - 2, 0], d, el, az }; };
    const side = (g: number, d: number): O => { const q = planeAt(g); return { c: [q[0], WL + 2.5, 0], d, el: 6, az: 88 }; };
    const K: [number, O, boolean?][] = [
      [0, chase(0, 34, 8, -14, 20)], [T.high - 10, chase(T.high - 10, 40, 10, -20, 26)],
      [T.high, { c: [-22, 18, 4], d: 64, el: 8, az: -16 }, true], [T.miss + 20, { c: [-16, 16, 6], d: 60, el: 10, az: -20 }],
      [T.torp, { c: [-40, 9, 0], d: 30, el: 20, az: -40 }, true], [T.net - 6, { c: [-22, 8.5, 0], d: 24, el: 22, az: -42 }], [T.bounce - 1, { c: [-19, 8.5, 0], d: 22, el: 24, az: -44 }],
      [T.bounce, { c: [-50, 13, 0], d: 46, el: 12, az: -30 }, true], [T.over - 10, { c: [-12, 14, 0], d: 58, el: 12, az: -36 }], [T.over + 40, { c: [4, 12, 0], d: 66, el: 14, az: -40 }],
      [T.spin, { ...side(T.spin, 12), c: [planeAt(T.spin + 20)[0], WL + PH - 1, 0] }, true], [T.spin + 30, { c: [planeAt(T.spin + 40)[0], WL + PH - 1, 0], d: 9, el: 6, az: 80 }],
      [T.low, { c: [-18, 10, 0], d: 40, el: 30, az: -14 }, true], [T.low + 51, { c: [-6, 9, 0], d: 34, el: 30, az: -12 }], [T.low + 52, { c: [-2, 6, 0], d: 40, el: 4, az: 90 }, true], [T.h18 - 1, { c: [-1, 5, 0], d: 36, el: 4, az: 90 }],
      [T.h18, side(T.h18, 26), true], [T.night, side(T.night, 26)], [T.lights, side(T.lights, 24)], [T.spots, side(T.spots, 24)], [T.drop - 1, side(T.drop - 1, 26)],
      [T.drop, { c: [-24, 11, 0], d: 46, el: 30, az: -24 }, true], [T.three, { c: [-6, 8, 0], d: 34, el: 38, az: -28 }],
      [T.boom, { c: [-3, 13, 0], d: 50, el: 16, az: -30 }], [T.boom + 24, { c: [0, 16, 0], d: 70, el: 14, az: -36 }], [T.name + 8, { c: [0, 16, 0], d: 72, el: 14, az: -38 }],
      [T.name + 40, { c: [6, 10, 0], d: 62, el: 20, az: 120 }], [T.golf - 1, { c: [8, 9, 0], d: 58, el: 20, az: 130 }],
      [T.golf, { c: [0.6, 1.8, TUBZ], d: 10, el: 30, az: 12 }, true], [T.end, { c: [0.6, 1.8, TUBZ], d: 9, el: 28, az: 18 }],
    ];
    // the moving keys track the plane: recompute chase / side at the current frame inside their spans
    let o = keyCam(K, f);
    if (f < T.high - 10) o = chase(f, lerp(40, 46, E(f, 0, T.high - 10)), 8, lerp(0, -6, E(f, 0, T.high - 10)), 18);
    else if (f >= T.h18 && f < T.drop) o = side(f, 30);
    else if (f >= T.bounce + 10 && f < T.over + 40) { const q = plainAt(Math.min(f, T.over + 8)) ?? pp; const k = E(f, T.bounce + 10, T.bounce + 30); o = mixO(o, { c: [Math.min(q[0] + 12, -2), 10, 0], d: 40, el: 22, az: -4 }, k); }
    else if (f >= T.torp + 12 && f < T.bounce) { const q = torpAt(f) ?? pp; const k = E(f, T.torp + 12, T.torp + 22); o = mixO(o, { c: [Math.min(q[0] + 3, NETX - 1), 8.5, 0], d: 26, el: 22, az: -40 }, k); }
    else if (f >= T.low + 4 && f < T.low + 52) { const q = lowDemo(f) ?? pp; const k = E(f, T.low + 4, T.low + 14); o = mixO(o, { c: [Math.min(q[0] + 12, -3), 9.5, 0], d: 40, el: 22, az: -4 }, k); }
    else if (f >= T.drop && f < T.three + 14) { const q = finalBomb(f) ?? pp; const k = E(f, T.drop, T.drop + 12); o = mixO(o, { c: [Math.min(q[0] + 12, -3), 9.5, 0], d: 40, el: 22, az: -4 }, k); }
    else if (f >= T.spin && f < T.low) { const k = E(f, T.spin, T.spin + 30); o = { c: [pp[0], WL + PH - 1.2, 0], d: lerp(11, 8, k), el: 6, az: lerp(88, 80, k) }; }
    return this.end(o);
  }
}
