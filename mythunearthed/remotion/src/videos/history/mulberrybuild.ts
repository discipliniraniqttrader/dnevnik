// History Reloaded "Mulberry harbour" (17.12.2026), in the sword style: dusk, dramatic light, close moving camera with a cut every
// ~1.2 s, fails by action + SFX (no red X), one continuous build that stays on screen. A beach with no port (+x is land). The ship
// grounds on the sandbar; a wooden pier is smashed by the first storm; old ships are sunk in a line and the waves break on them;
// giant concrete boxes are built, towed and sunk with bubbles into a wall; the 6 m tide leaves a fixed ramp hanging; floating
// roads on a pierhead that slides up its steel legs rise and fall with the tide; trucks drive off the ships. End: a wide reveal.
import * as THREE from "three";
import words from "../../../data/hr_mulberry_words.json";
import { M, box, cyl, sents, mixO, O, E, cl, lerp, mesh, rodTo, hash, V3, Cam, Word, pop } from "./buildkit";
import { HRStage } from "./hrkit";
import { noiseTex, woodTex } from "./hrworld";

export const MBW = words.words as Word[];
export const MB_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(MBW, MB_FRAMES);
export const T = {
  q: s(1), army: 0, noport: s(1), reach: s(2), stuck: s(3), pier: s(4), storm: s(5), block: s(6), breakw: sw(6, "break"), better: s(7), docks: s(8),
  boxes: s(9), float: sw(9, "float"), sinkc: sw(9, "sink"), wall: s(10), tide: s(11), roads: s(12), legs: sw(12, "legs"), slide: sw(12, "slide"),
  trucks: s(13), mulberry: s(14), secret: s(15), towed: s(16), end: MB_FRAMES,
};
export const MB_FAILS = () => [T.stuck + 6, T.storm + 14, T.tide + 40];
export const MB_KEYS = ["army", "beach.", "port.", "sand.", "stuck.", "wooden", "pier.", "storm", "smashes", "sink", "ships", "line,", "waves.", "better.", "docks.",
  "concrete", "boxes", "england,", "float", "wall.", "tide", "six", "meters.", "floating", "roads,", "steel", "legs", "slide", "trucks", "mulberry", "secret.", "channel", "night."];
export const mbTags = () => [
  { a: T.mulberry + 2, b: T.secret, text: "MULBERRY HARBOUR", col: "#ffd21e", size: 92, stamp: true },
  { a: T.secret + 2, b: T.towed, text: "TOP SECRET", col: "#ff5a3a", size: 110, stamp: true },
  { a: T.towed + 6, b: T.end, text: "IN ONE NIGHT", col: "#ffd21e", size: 92, stamp: true },
];

// ---------------- layout (metres; +x = land, sea to -x; z along the beach) ----------------
const ground = (x: number) => (x > -40 ? 0.08 * x : x > -70 ? -3.2 + 0.3 * (x + 40) * 0 - 0.02 * (x + 40) : Math.max(-16, -2.6 + 0.06 * (x + 70)));
const BAR_X = -55;                               // the sandbar where the ship grounds
const BLOCK_X = -330, CAIS_X = -300;             // blockships line, caisson wall
const PH: V3 = [-185, 0, 40];                    // the pierhead (floating roads)
const PIER_Z = -40;                              // the wooden pier
const RAMP_Z = 120;                              // the fixed ramp that fails with the tide
const YARD: V3 = [-260, 0, -900];                // "England": the caisson yard, far up the coast
const tideY = (f: number) => (f < T.tide ? 0 : 3 - 3 * Math.cos(((f - T.tide) / 70) * Math.PI));
const stormK = (f: number) => (f >= T.storm - 6 && f < T.block + 10 ? E(f, T.storm - 6, T.storm + 6) * (1 - E(f, T.block - 10, T.block + 10)) : 0);
const calm = (x: number, f: number) => (f >= T.breakw && x > BLOCK_X + 20 ? 0.3 : 1);
const waveAmp = (f: number) => 0.6 + 2.6 * stormK(f);
const waveH = (x: number, z: number, f: number) => { const a = waveAmp(f) * calm(x, f);
  return a * (0.55 * Math.sin(x * 0.045 + f * 0.11 + z * 0.01) + 0.3 * Math.sin(x * 0.11 - z * 0.05 + f * 0.17) + 0.15 * Math.sin(z * 0.13 + f * 0.21)); };
const seaY = (x: number, z: number, f: number) => tideY(f) + waveH(x, z, f);

// the hero ship: sails in, grounds at the bar; later the transports at the pierhead
const heroX = (f: number) => (f < T.stuck ? lerp(-260, BAR_X - 38, E(f, -60, T.stuck + 4)) : BAR_X - 38 + 2 * E(f, T.stuck, T.stuck + 8));
// blockships: sail into the line then sink
const BLK = 6, blkZ = (i: number) => -150 + i * 60;
const blkSink = (f: number, i: number) => E(f, T.block + 8 + i * 5, T.block + 34 + i * 5);
// caissons: 7 in the wall along x = CAIS_X; #0 is the towed hero
const CN = 7, caisZ = (i: number) => -200 + i * 66;
const caisSink = (f: number, i: number) => (i === 0 ? E(f, T.sinkc, T.sinkc + 28) : E(f, T.sinkc + 4 + i * 4, T.sinkc + 30 + i * 4));
const towK = (f: number) => E(f, T.float - 4, T.sinkc - 2);
const caisPos = (f: number, i: number): V3 => {
  const sk = caisSink(f, i), top = lerp(tideY(f) + 7, 3.5, sk);
  if (i === 0 && f < T.sinkc) { const k = towK(f); return [lerp(YARD[0], CAIS_X, k), top, lerp(YARD[2] + 140, caisZ(0), k)]; }
  return [CAIS_X, top, caisZ(i)];
};
// trucks along the floating road: pierhead -> beach
const roadX0 = PH[0] + 20, roadX1 = 14;
const roadY = (x: number, f: number) => Math.max(ground(x) + 0.6, tideY(f) + 1.6 + 0.4 * waveH(x, PH[2], f) * 0.2);
const truckX = (f: number, i: number) => { const t0 = T.trucks + i * 9; return f < t0 ? PH[0] - 34 : lerp(PH[0] - 34, roadX1 + 40, E(f, t0, t0 + 70)); };

// ---------------- camera: a cut every ~1.2 s, every shot moves ----------------
type Seg = { t: number; c: V3 | ((f: number) => V3); d: number; az: number; el: number; one?: [O, O] };
const segs = (): Seg[] => [
  { t: 0, c: (f) => [heroX(f) + 10, 6, 0], d: 130, az: -150, el: 10 },
  { t: T.noport, c: [-20, 4, 0], d: 160, az: -160, el: 14, one: [{ c: [-30, 4, 0], d: 190, el: 12, az: -150 }, { c: [-10, 4, 0], d: 150, el: 16, az: -168 }] },
  { t: T.reach, c: (f) => [heroX(f) + 20, 4, 0], d: 125, az: -125, el: 12 },
  { t: T.pier, c: [-30, 3, PIER_Z], d: 80, az: -140, el: 16 },
  { t: T.storm, c: [-40, 3, PIER_Z], d: 85, az: -150, el: 10 },
  { t: T.block, c: [BLOCK_X, 3, 0], d: 150, az: -110, el: 12 },
  { t: T.better, c: [BLOCK_X + 30, 2, 20], d: 110, az: 160, el: 20, one: [{ c: [BLOCK_X + 30, 2, 20], d: 140, el: 22, az: 150 }, { c: [BLOCK_X + 20, 2, 20], d: 120, el: 18, az: 170 }] },
  { t: T.docks, c: [-440, 6, -120], d: 170, az: -120, el: 10 },
  { t: T.boxes, c: [YARD[0] + 50, 8, YARD[2] - 10], d: 200, az: -140, el: 18 },
  { t: T.float, c: (f) => caisPos(f, 0), d: 120, az: -120, el: 12 },
  { t: T.sinkc, c: [CAIS_X, 2, -40], d: 150, az: -110, el: 10 },
  { t: T.wall, c: [CAIS_X + 40, 0, 0], d: 360, az: 175, el: 30, one: [{ c: [CAIS_X + 60, 0, 0], d: 420, el: 34, az: 170 }, { c: [CAIS_X + 40, 0, 0], d: 360, el: 28, az: 180 }] },
  { t: T.tide, c: [-45, 5, RAMP_Z], d: 110, az: -140, el: 10, one: [{ c: [-45, 5, RAMP_Z], d: 120, el: 10, az: -146 }, { c: [-50, 6, RAMP_Z], d: 100, el: 12, az: -134 }] },
  { t: T.roads, c: [PH[0] + 30, 6, PH[2]], d: 120, az: -120, el: 16 },
  { t: T.trucks, c: (f) => [truckX(f, 1), 3, PH[2]], d: 75, az: -70, el: 20 },
  { t: T.mulberry, c: [-120, 0, 30], d: 300, az: -150, el: 26, one: [{ c: [-120, 0, 30], d: 280, el: 22, az: -160 }, { c: [-140, 0, 20], d: 340, el: 30, az: -140 }] },
  { t: T.secret, c: [PH[0] + 40, 6, PH[2]], d: 130, az: -70, el: 14 },
  { t: T.towed, c: [-150, 0, 0], d: 520, az: -150, el: 30, one: [{ c: [-160, 0, 20], d: 200, el: 16, az: -160 }, { c: [-170, 0, 0], d: 720, el: 34, az: -135 }] },
];
type Shot = { t: number; t1: number; A: O; B: O; seg: Seg };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => {
  if (SHOTS) return SHOTS; const S = segs(), out: Shot[] = []; let n = 0;
  S.forEach((g, i) => {
    const t1 = i + 1 < S.length ? S[i + 1].t : MB_FRAMES; const len = t1 - g.t;
    const k = g.one ? 1 : Math.max(1, Math.round(len / 36)), step = len / k;
    for (let j = 0; j < k; j++, n++) {
      const a = Math.round(g.t + j * step), b = Math.round(g.t + (j + 1) * step);
      if (g.one) { out.push({ t: a, t1: b, A: g.one[0], B: g.one[1], seg: g }); continue; }
      const c0: V3 = [0, 0, 0], st = n % 4, az = g.az + (hash(n * 1.7) - 0.5) * 16, d = g.d;
      const P: [O, O][] = [
        [{ c: c0, d: d * 1.3, el: g.el, az: az + 8 }, { c: c0, d: d * 0.95, el: g.el + 2, az }],
        [{ c: c0, d, el: g.el + 6, az: az - 24 }, { c: c0, d: d * 0.95, el: g.el + 8, az: az + 6 }],
        [{ c: c0, d: d * 1.05, el: Math.max(3, g.el - 6), az: az + 26 }, { c: c0, d: d * 0.9, el: Math.max(4, g.el - 4), az: az + 38 }],
        [{ c: c0, d: d * 1.2, el: g.el + 22, az: az - 8 }, { c: c0, d: d * 1.05, el: g.el + 26, az: az - 24 }],
      ];
      out.push({ t: a, t1: b, A: P[st][0], B: P[st][1], seg: g });
    }
  });
  return (SHOTS = out);
};
export const MB_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => {
  const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const sh = S[i], u = cl((f - sh.t) / Math.max(1, sh.t1 - sh.t)), k = sh.seg.one ? u * u * (3 - 2 * u) : 0.15 * u + 0.85 * (1 - (1 - u) * (1 - u));
  const o = mixO(sh.A, sh.B, k); if (sh.seg.one) return o;
  const c = typeof sh.seg.c === "function" ? sh.seg.c(f) : sh.seg.c; return { ...o, c: [c[0] + o.c[0], c[1] + o.c[1], c[2] + o.c[2]] };
};

// ---------------- the stage ----------------
const DUSK = { top: "#1a2045", hor: "#e8803c" };
export class MulberryStage extends HRStage {
  P: Record<string, THREE.Object3D> = {};
  water!: THREE.Mesh; wpos!: THREE.BufferAttribute; wbase!: Float32Array;
  hero!: THREE.Group; blk: THREE.Group[] = []; cais: THREE.Group[] = []; piles: THREE.Object3D[] = []; planks: THREE.Object3D[] = [];
  spans: THREE.Mesh[] = []; legs: THREE.Mesh[] = []; pierhead!: THREE.Group; trucks: THREE.Group[] = []; ramp!: THREE.Mesh; rampShip!: THREE.Group; tugs: THREE.Group[] = [];
  yardC: THREE.Group[] = []; pole!: THREE.Group; ships: THREE.Group[] = [];
  flashL = new THREE.PointLight("#cfe0ff", 0, 900, 0.6);
  constructor() {
    super({ skyTop: DUSK.top, skyHor: DUSK.hor, sun: [-300, 60, 120], shadow: 500, sunI: 1.6 });
    this.sun.color.set("#ffb27a"); this.hemi.color.set("#b0b4e0"); this.hemi.groundColor.set("#7a6050"); this.hemi.intensity = 1.9; this.base.hemi = 1.9;
    this.scene.add(this.flashL);
    const R = this.root;
    // sea floor + beach (one sloped plane), dunes and a dark cliff behind
    const gg = new THREE.PlaneGeometry(4000, 3000, 200, 4); gg.rotateX(-Math.PI / 2); const gp = gg.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < gp.count; i++) gp.setY(i, ground(gp.getX(i))); gg.computeVertexNormals();
    const st = noiseTex(7, [196, 166, 120], 0.35); st.repeat.set(200, 150);
    const gm = mesh(gg, new THREE.MeshStandardMaterial({ color: "#ffffff", map: st, roughness: 1 }), [0, 0, 0], false); gm.receiveShadow = true; R.add(gm);
    const cliffM = M("#3a3238", 1); for (let i = 0; i < 14; i++) { const c = mesh(new THREE.SphereGeometry(60, 18, 10), cliffM, [190 + 30 * hash(i), 0, -700 + i * 110], false); c.scale.set(1, 0.5 + 0.3 * hash(i * 3), 1.2); R.add(c); }
    const grassM = M("#4a5030", 1); for (let i = 0; i < 40; i++) { const g = mesh(new THREE.ConeGeometry(2.2, 3, 6), grassM, [60 + 80 * hash(i * 2.1), 6, -500 + 1000 * hash(i * 5.3)], false); R.add(g); }
    // the sea: a displaced grid
    const wg = new THREE.PlaneGeometry(3000, 3000, 150, 150); wg.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: "#2e5c78", roughness: 0.3, metalness: 0.2, emissive: "#0c2030", transparent: true, opacity: 0.93, flatShading: true }));
    this.water.receiveShadow = true; R.add(this.water); this.wpos = wg.getAttribute("position") as THREE.BufferAttribute; this.wbase = Float32Array.from(this.wpos.array as Float32Array);
    // a ship builder: hull + deck house + funnel
    const hullM = M("#56606c", 0.8), houseM = M("#8a929c", 0.7), rustM = M("#8a5234", 0.9), funM = M("#2e3238", 0.8);
    const ship = (L: number, rust = false) => { const g = new THREE.Group(); const h = mesh(box(L, 8, L * 0.16), rust ? rustM : hullM, [0, 0, 0]); g.add(h);
      const bow = mesh(new THREE.ConeGeometry(L * 0.08, L * 0.18, 4), rust ? rustM : hullM, [-L / 2 - L * 0.07, 0, 0]); bow.rotation.z = Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, 0.9); g.add(bow);
      g.add(mesh(box(L * 0.25, 7, L * 0.12), houseM, [L * 0.08, 7, 0])); g.add(mesh(cyl(1.8, 2.2, 9, 10), funM, [L * 0.12, 13, 0])); g.add(mesh(cyl(0.3, 0.3, 14, 6), funM, [-L * 0.25, 10, 0]));
      R.add(g); return g; };
    this.hero = ship(70); this.hero.children.forEach((c) => (c.position.x *= -1)); this.hero.children[1].rotation.z = -Math.PI / 2;
    for (let i = 0; i < BLK; i++) this.blk.push(ship(64 + 10 * hash(i), true));
    for (let i = 0; i < 5; i++) this.ships.push(ship(80));
    // landing craft at the pierhead later share the transports
    // the wooden pier: piles + planks, from the beach out to x = -70
    const woodM = new THREE.MeshStandardMaterial({ color: "#8a6040", map: woodTex(), roughness: 0.85 });
    for (let i = 0; i < 10; i++) { const x = 6 - i * 7.5; for (const dz of [-3, 3]) { const p = mesh(cyl(0.45, 0.5, 14, 8), woodM, [x, ground(x) + 5, PIER_Z + dz]); R.add(p); this.piles.push(p); } }
    for (let i = 0; i < 20; i++) { const x = 6 - i * 3.75; const pl = mesh(box(3.6, 0.5, 7.5), woodM, [x, 4, PIER_Z]); R.add(pl); this.planks.push(pl); }
    // caissons (concrete boxes, hollow look: a lighter rim on top)
    const conM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: noiseTex(13, [176, 170, 160], 0.3), roughness: 0.9 }), rimM = M("#d8d2c8", 0.8), darkM = M("#2a2a2e", 1);
    const caisson = () => { const g = new THREE.Group(); g.add(mesh(box(18, 18, 60), conM, [0, -9, 0])); g.add(mesh(box(18.4, 0.8, 60.4), rimM, [0, 0, 0])); g.add(mesh(box(14, 0.3, 56), darkM, [0, 0.3, 0])); R.add(g); return g; };
    for (let i = 0; i < CN; i++) this.cais.push(caisson());
    for (let i = 0; i < 4; i++) { const c = caisson(); c.position.set(YARD[0] + 30 + i * 26, 9, YARD[2] - 40 + 30 * (i % 2)); c.rotation.y = Math.PI / 2; this.yardC.push(c); }
    const yard = this.grp("yard", YARD); yard.add(mesh(box(240, 2, 160), M("#5a5650", 1), [60, 0, -30]));
    for (let i = 0; i < 3; i++) { const cr = new THREE.Group(); cr.position.set(20 + i * 50, 0, 20); cr.add(mesh(box(2, 40, 2), funM, [0, 20, 0])); cr.add(mesh(box(28, 1.5, 1.5), funM, [8, 40, 0])); yard.add(cr); }
    // tugs
    for (let i = 0; i < 2; i++) { const g = new THREE.Group(); g.add(mesh(box(14, 4, 5), hullM, [0, 0, 0])); g.add(mesh(box(5, 4, 4), houseM, [1, 4, 0])); g.add(mesh(cyl(0.8, 0.8, 4, 8), funM, [3, 7, 0])); R.add(g); this.tugs.push(g); }
    // the fixed ramp (fails with the tide) and its ship; a tide pole
    this.ramp = mesh(box(40, 1, 6), M("#6a6258", 0.9), [0, 0, 0]); R.add(this.ramp); this.rampShip = ship(60);
    this.pole = this.grp("pole", [-36, 0, RAMP_Z + 12]); this.pole.add(mesh(box(0.8, 16, 0.8), M("#e8e2d4", 0.8), [0, 6, 0]));
    for (let i = 0; i <= 6; i++) this.pole.add(mesh(box(1.6, 0.25, 1.2), M(i % 2 ? "#e8362a" : "#202020", 0.8), [0, i, 0]));
    // the floating road: pierhead pontoon on 4 steel legs, spans to the beach
    const steelM = new THREE.MeshStandardMaterial({ color: "#7a8088", roughness: 0.45, metalness: 0.5 }), deckM = M("#5a5a58", 0.9);
    this.pierhead = this.grp("pierhead", PH); this.pierhead.add(mesh(box(60, 4, 24), steelM, [0, 0, 0])); this.pierhead.add(mesh(box(60, 0.4, 24), deckM, [0, 2.2, 0]));
    for (const [dx, dz] of [[-26, -10], [26, -10], [-26, 10], [26, 10]]) { const l = mesh(cyl(1.1, 1.1, 34, 10), steelM, [PH[0] + dx, 4, PH[2] + dz]); R.add(l); this.legs.push(l); }
    const NS = 12; for (let i = 0; i < NS; i++) { const sp = mesh(box(1, 1, 1), deckM); R.add(sp); this.spans.push(sp); }
    for (let i = 0; i < NS; i++) { const pn = mesh(box(4, 2.2, 6), steelM); pn.name = "pont"; R.add(pn); this.spans.push(pn); }
    // trucks
    const truckM = M("#4a5a3a", 0.8), cabM = M("#3a4a2e", 0.8);
    for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.add(mesh(box(5, 2.6, 2.4), truckM, [0.8, 1.6, 0])); g.add(mesh(box(2, 2.2, 2.3), cabM, [-2.4, 1.4, 0])); for (const dx of [-2.4, 0, 1.8]) for (const dz of [-1.2, 1.2]) { const w = mesh(cyl(0.55, 0.55, 0.4, 10), darkM, [dx, 0.55, dz]); w.rotation.x = Math.PI / 2; g.add(w); } R.add(g); this.trucks.push(g); }
  }
  grp(k: string, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; this.root.add(g); return g; }
  bubbles(f: number, at: V3, t0: number, t1: number, spread: number, seed: number) {
    if (f < t0 || f > t1 + 30) return;
    this.puffs.column(f, { at, t0, t1, k: 40, life: 26, rise: 4, spread, size: [0.8, 2.4], col: "#e8f4ff", op: 0.85, seed });
  }
  spray(f: number, at: V3, t: number, k = 1, seed = 0) { if (f < t || f > t + 20) return; this.puffs.column(f, { at, t0: t, t1: t + 3, k: Math.round(30 * k), life: 18, rise: 8 * k, spread: 10 * k, size: [1, 3.5 * k], col: "#f4f8ff", op: 0.9, seed: seed + t }); }

  pose(f: number): Cam {
    this.reset(); const st = stormK(f);
    // light: dusk, darker in the storm, lightning flashes
    const flash = st > 0.3 ? Math.max(0, Math.sin(f * 1.7) > 0.93 ? 1 : 0) * st : 0;
    this.skyMat.uniforms.top.value.set(DUSK.top).lerp(new THREE.Color("#0c0e18"), 0.7 * st); this.skyMat.uniforms.hor.value.set(DUSK.hor).lerp(new THREE.Color("#3a3a4a"), 0.8 * st);
    if (flash) { this.skyMat.uniforms.hor.value.set("#c8d4ff"); this.skyMat.uniforms.top.value.set("#6a7aa8"); }
    this.sun.intensity = 2.4 * (1 - 0.6 * st); this.hemi.intensity = 1.9 * (1 - 0.35 * st) + 2 * flash; this.flashL.intensity = 0;
    // the sea surface
    const wp = this.wpos, b = this.wbase; for (let i = 0; i < wp.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; wp.setY(i, seaY(x, z, f)); } wp.needsUpdate = true; this.water.geometry.computeVertexNormals();
    // rain in the storm
    if (st > 0.05) this.puffs.column(f, { at: [-40, 40, PIER_Z], t0: T.storm - 6, k: Math.round(260 * st), life: 10, rise: -40, spread: 160, size: [0.25, 0.25], col: "#b8c4d8", op: 0.5 * st, seed: 3 });
    // ---- the hero ship: sails in, grounds on the bar (sand + foam), tilts ----
    { const x = heroX(f), g = this.hero; const stuck = E(f, T.stuck, T.stuck + 8); g.visible = f < T.block + 20;
      g.position.set(x, seaY(x, 0, f) * (1 - stuck) + 1.5 * stuck + 0.5, 0); g.rotation.set(0.03 * Math.sin(f * 0.12) * (1 - stuck) + 0.12 * stuck, 0, 0.07 * stuck);
      if (f < T.stuck) this.puffs.column(f, { at: [x + 40, seaY(x - 40, 0, f) + 0.5, 0], t0: 0, k: 18, life: 14, rise: 2.5, spread: 8, size: [0.8, 2.2], col: "#f4f8ff", op: 0.8, seed: 5 });
      if (f >= T.stuck && f < T.stuck + 30) this.puffs.column(f, { at: [x + 38, 1, 0], t0: T.stuck, t1: T.stuck + 10, k: 90, life: 30, rise: 7, spread: 30, size: [3, 9], col: "#d8b888", op: 0.9, seed: 6 }); this.spray(f, [x + 38, 1, 0], T.stuck, 1.6, 4); }
    // the other transports wait offshore; later two of them moor at the pierhead
    this.ships.forEach((g, i) => { const moor = i < 2 && f >= T.roads; const x = moor ? PH[0] - 37 : -420 - 70 * (i % 3), z = moor ? PH[2] + (i ? 95 : 0) : -260 + i * 140;
      g.position.set(x, seaY(x, z, f) + 1, z); g.rotation.set(0.02 * Math.sin(f * 0.1 + i), moor ? Math.PI / 2 : 0.2, 0); });
    // ---- the wooden pier: piles pop in from the beach out, planks follow; the storm smashes it ----
    this.piles.forEach((p, i) => { const k = Math.floor(i / 2), t0 = T.pier + 2 + k * 4, sc = pop(f, t0, 8); p.visible = sc > 0.001; p.scale.set(1, Math.max(1e-3, sc), 1);
      const hit = T.storm + 6 + k * 3, kk = E(f, hit, hit + 18) * (k > 2 ? 1 : 0.4); p.rotation.set(0.0, 0, 0.9 * kk * (i % 2 ? 1 : 0.7)); p.position.y = ground(p.position.x) + 5 - 4 * kk; });
    this.planks.forEach((p, i) => { const t0 = T.pier + 6 + i * 2, sc = pop(f, t0, 8); p.visible = sc > 0.001; p.scale.setScalar(Math.max(1e-3, sc));
      const x0 = 6 - i * 3.75, hit = T.storm + 4 + Math.floor(i / 2) * 3, kk = i > 5 ? E(f, hit, hit + 22) : 0; const fly = hit + 22;
      p.position.set(x0 + 30 * kk, 4 + 14 * Math.sin(Math.PI * Math.min(1, kk)) * (1 - 0.3 * (i % 3)) - 6 * E(f, fly, fly + 20) * (i > 5 ? 1 : 0), PIER_Z + (hash(i) - 0.5) * 30 * kk);
      p.rotation.set(3 * kk * hash(i * 3), 2 * kk, 4 * kk * hash(i * 5)); if (f > fly + 20 && i > 5) p.position.y = seaY(p.position.x, p.position.z, f) + 0.2; });
    for (let k = 0; k < 10; k++) { const hit = T.storm + 4 + k * 3; this.spray(f, [6 - k * 7.5, 4, PIER_Z], hit, 1.4, k * 7); }
    if (st > 0.3) for (let k = 0; k < 4; k++) this.spray(f, [-70 + k * 4, 2, PIER_Z + (k - 2) * 10], T.storm - 4 + ((f - T.storm) - ((f - T.storm) % 16)) + k * 4, 1.2, k);
    // ---- blockships: sail into the line, scuttled, the waves break on them ----
    this.blk.forEach((g, i) => { const z = blkZ(i), sk = blkSink(f, i), arrive = E(f, T.block - 30 + i * 3, T.block + 6 + i * 3); g.visible = f >= T.block - 30;
      g.position.set(BLOCK_X - 200 * (1 - arrive), seaY(BLOCK_X, z, f) * (1 - sk) - 6.5 * sk + 0.5, z + 30 * (1 - arrive)); g.rotation.set(0.08 * sk * (i % 2 ? 1 : -1), Math.PI / 2 - 0.05 * (i % 3), 0.04 * sk);
      this.bubbles(f, [BLOCK_X, tideY(f), z], T.block + 8 + i * 5, T.block + 34 + i * 5, 20, i * 13); });
    if (f >= T.breakw) for (let i = 0; i < BLK; i++) { const t = T.breakw + i * 7 + 40 * Math.floor((f - T.breakw - i * 7) / 40); this.spray(f, [BLOCK_X - 12, tideY(f) + 2, blkZ(i)], t, 1.1, i * 3); }
    // ---- England: the yard with boxes being built; the hero box is towed and sunk; the wall fills ----
    this.yardC.forEach((c, i) => { const sc = pop(f, T.boxes + i * 6, 10); c.visible = f >= T.boxes - 2 && f < T.wall; c.scale.setScalar(Math.max(1e-3, sc)); });
    this.P.yard.visible = f >= T.boxes - 10 && f < T.wall;
    this.cais.forEach((g, i) => { const vis = i === 0 ? f >= T.boxes : f >= T.sinkc - 10; g.visible = vis; if (!vis) return; const p = caisPos(f, i);
      g.position.set(p[0], p[1] + (caisSink(f, i) < 1 ? 0.6 * Math.sin(f * 0.1 + i) : 0), p[2]); if (i === 0 && f < T.float) g.position.set(YARD[0], tideY(f) + 7, YARD[2] + 140);
      if (i > 0 && f < T.sinkc + i * 4) g.position.x = CAIS_X - 120 * (1 - E(f, T.sinkc - 10 + i * 2, T.sinkc + 4 + i * 4));
      const sk = caisSink(f, i); if (sk > 0 && sk < 1) this.bubbles(f, [p[0], tideY(f) + 0.5, p[2]], T.sinkc + (i ? 4 + i * 4 : 0), T.sinkc + 28 + i * 4, 26, i * 17);
      if (sk >= 1) this.spray(f, [p[0] - 9, tideY(f) + 2, p[2]], T.wall + i * 5 + 36 * Math.floor((f - T.wall - i * 5) / 36), 0.9, i); });
    this.tugs.forEach((g, i) => { const on = f >= T.float - 6 && f < T.sinkc + 6; g.visible = on || f >= T.towed; if (!g.visible) return;
      let p: V3 = on ? caisPos(f, 0) : [lerp(-700, CAIS_X - 60, E(f, T.towed, T.end)), 0, -100 + 60 * i]; if (on) p = [p[0] + 40 * (1 - towK(f)) * 0 + 50, 0, p[2] + 70 + 12 * i];
      g.position.set(p[0], seaY(p[0], p[2], f) + 1.5, p[2]); g.rotation.y = on ? Math.atan2(-(CAIS_X - YARD[0]), caisZ(0) - (YARD[2] + 140)) + Math.PI / 2 : 0;
      if (on) this.puffs.column(f, { at: [p[0], seaY(p[0], p[2], f) + 0.4, p[2] - 6], t0: 0, k: 10, life: 16, rise: 1.5, spread: 5, size: [0.8, 2.2], col: "#f4f8ff", op: 0.8, seed: 20 + i }); });
    // tow ropes (re-using the pole mesh idea is overkill: thin rods)
    // ---- the tide: a fixed ramp to a ship; the ship rides up and down, the ramp floods / hangs ----
    const rampOn = f >= T.tide - 6 && f < T.roads + 30; this.ramp.visible = rampOn; this.rampShip.visible = rampOn; this.P.pole.visible = f >= T.tide - 6 && f < T.trucks;
    if (rampOn) { const sy = seaY(-80, RAMP_Z, f) + 0.5, deck = sy + 4, slip = E(f, T.tide + 40, T.tide + 50);
      const A: V3 = [-6, ground(-6) + 0.6, RAMP_Z], B: V3 = [lerp(-48, -44, slip), lerp(deck + 0.5, tideY(f) - 1.5, slip * slip), RAMP_Z];
      const dv = new THREE.Vector3(B[0] - A[0], B[1] - A[1], 0), L = dv.length(); this.ramp.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, RAMP_Z);
      this.ramp.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dv.normalize()); this.ramp.scale.set(L / 40, 1, 1);
      this.rampShip.position.set(-80, sy, RAMP_Z); this.rampShip.rotation.set(0, 0, 0);
      this.spray(f, [-45, tideY(f), RAMP_Z], T.tide + 49, 1.3, 9); }
    this.P.pole.position.set(-48, ground(-48), RAMP_Z + 10);
    // ---- the floating road: pierhead slides up its legs; pontoon spans follow the tide ----
    const pk = pop(f, T.roads, 12); this.P.pierhead.visible = f >= T.roads; this.P.pierhead.scale.setScalar(Math.max(1e-3, pk));
    this.P.pierhead.position.set(PH[0], tideY(f) + 2.6, PH[2]); this.legs.forEach((l, i) => { const sc = pop(f, T.legs + i * 3, 10); l.visible = f >= T.legs; l.scale.set(1, Math.max(1e-3, sc), 1); l.position.y = ground(l.position.x) + 17 * sc; });
    const NS = this.spans.length / 2; for (let i = 0; i < NS; i++) { const u0 = i / NS, u1 = (i + 1) / NS, x0 = lerp(roadX0, roadX1, u0), x1 = lerp(roadX0, roadX1, u1);
      const sp = this.spans[i], pn = this.spans[NS + i], t0 = T.roads + 6 + i * 3, on = f >= t0; sp.visible = pn.visible = on; if (!on) continue; const k = pop(f, t0, 8);
      rodTo(sp, [x0, roadY(x0, f), PH[2]], [x1, roadY(x1, f), PH[2]]); sp.rotation.order = "XYZ"; sp.scale.set(5, Math.hypot(x1 - x0, roadY(x1, f) - roadY(x0, f)) * Math.max(1e-3, k), 1); sp.position.y += 0.2;
      // re-aim along the span (rodTo uses y-axis; turn the box so its long side follows the road)
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, roadY(x1, f) - roadY(x0, f), 0).normalize()); sp.scale.set(0.8, Math.hypot(x1 - x0, roadY(x1, f) - roadY(x0, f)) * Math.max(1e-3, k), 5);
      const xm = (x0 + x1) / 2; pn.position.set(xm, roadY(xm, f) - 1.2, PH[2]); pn.visible = on && roadY(xm, f) > ground(xm) + 1.2; pn.scale.setScalar(Math.max(1e-3, k)); }
    // ---- trucks drive off the ships, over the pierhead and the road, onto the beach ----
    this.trucks.forEach((g, i) => { const on = f >= T.trucks + i * 9 - 1; g.visible = on; if (!on) return; const x = truckX(f, i), y = x < PH[0] + 30 ? tideY(f) + 4.8 : roadY(x, f) + 0.6;
      g.position.set(x, y, PH[2]); g.rotation.set(0, Math.PI, 0); });
    this.finish();
    return this.cam(camAt(f));
  }
  cam(o: O): Cam { const el = (o.el * Math.PI) / 180, az = (o.az * Math.PI) / 180;
    const c = o.c, pos: V3 = [c[0] - o.d * Math.cos(el) * Math.cos(az), c[1] + o.d * Math.sin(el), c[2] + o.d * Math.cos(el) * Math.sin(az)];
    pos[1] = Math.max(pos[1], seaY(pos[0], pos[2], 0) + tideY(0) + 2.5, ground(pos[0]) + 2);
    this.sun.position.set(c[0] - 300, c[1] + 60, c[2] + 120); this.sun.target.position.set(...c); this.sun.target.updateMatrixWorld();
    return { pos, look: c, fov: o.fov ?? 40 }; }
}
void box; void rodTo; void lerp;
