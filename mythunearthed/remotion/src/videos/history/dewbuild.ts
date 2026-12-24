// History Reloaded "You're lost in the desert. You only have a cloth" (dew collection), toon look of hr_fire_fungus.
// Two days to live -> dig: dry sand (fail) -> wait for rain: nothing (fail) -> before sunrise the cold night leaves dew on grass and stone ->
// cloth tied round the legs, walk through the grass, it soaks up the dew -> wring it out into the mouth: a sip, again, and again ->
// a heap of cold stones gathers dew too -> the sun burns it away, but a full cup is drunk -> one more day -> the well.
import * as THREE from "three";
import words from "../../../data/hr_dew_cloth_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const DCW = words.words as Word[];
export const DC_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(DCW, DC_FRAMES);
export const T = { cloth: s(1), dig: s(2), dry: s(3), rain: s(4), nothing: s(5), dew: s(6), tie: s(7), soaks: s(8), wring: s(9), sip: s(10), again: s(11), again2: s(12), stones: s(13), sun: s(14), walk: s(15), well: s(16), end: DC_FRAMES };
const OPEN = 40;
export const DC_FAILS = () => [T.dry + 4, T.nothing + 4];
export const DC_KEYS = ["lost", "desert", "water", "dead", "two", "days", "cloth", "dig", "dry", "sand", "rain", "Nothing", "sunrise", "cold", "dew", "grass", "stone", "legs",
  "walk", "soaks", "wring", "mouth", "sip", "Again", "stones", "heap", "sun", "cup", "day", "well"];
export const dcTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: OPEN + 40, text: "DEAD IN 2 DAYS", col: "#ff5a1a", size: 84, stamp: true },
  { a: T.dew + 40, b: T.tie, text: "DEW", col: "#7ad0ff", size: 96, stamp: true },
  { a: T.sun + 40, b: T.walk, text: "1 FULL CUP", col: "#ffd21e", size: 84, stamp: true },
];

// ---------------- layout ----------------
const HEAP: V3 = [1.7, 0, -0.9], WELL: V3 = [3.0, 0, -16];

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [0.6, 1.5, 3.4], [0.0, 1.2, 0.0], 46, [0.5, 1.4, 3.0], [0.0, 1.2, 0.0], 44),       // 1. lost under the sun
  sh(T.cloth, [0.8, 1.4, 2.8], [0.0, 1.1, 0.0], 44),                                      // 2. only a cloth
  sh(T.dig, [2.4, 1.8, 4.4], [0.2, 0.6, 0.1], 44),                                        // 3. digging
  sh(T.dry, [1.8, 1.5, 3.4], [0.3, 0.4, 0.3], 44),                                        // 4. just dry sand
  sh(T.rain, [0.4, 0.5, 2.6], [0.0, 1.6, 0.0], 50),                                       // 5. waiting for rain (low, sky)
  sh(T.dew, [-1.6, 0.35, 1.4], [-2.2, 0.15, 0.3], 40, [-1.7, 0.3, 1.2], [-2.2, 0.12, 0.3], 36), // 6. night: dew on the grass (close)
  sh(T.dew + 90, [0.6, 0.7, 0.6], [1.7, 0.2, -0.9], 42),                                // 6b. dew on the stones
  sh(T.tie, [-2.2, 1.1, 3.8], [-3.2, 0.5, 0.35], 48, [-0.4, 1.1, 3.8], [-1.0, 0.5, 0.35], 48),                                      // 7. cloth round the legs, walking the grass
  sh(T.soaks, [0.1, 0.7, 2.0], [-0.6, 0.4, 0.35], 44),                                   // 8. it soaks up the dew
  sh(T.wring, [0.5, 1.6, 2.4], [0.0, 1.5, 0.0], 44),                                     // 9. wring it into the mouth
  sh(T.sip, [0.3, 1.6, 1.9], [0.0, 1.55, 0.0], 42),                                     // 10. a sip
  sh(T.again, [-0.7, 1.5, 2.1], [0.0, 1.5, 0.0], 44),                                    // 11. again
  sh(T.again2, [0.9, 1.7, 2.6], [0.0, 1.45, 0.0], 44),                                    // 12. and again
  sh(T.stones, [3.5, 1.5, 1.6], [1.5, 0.55, -1.1], 46),                                    // 13. a heap of cold stones
  sh(T.sun, [-1.5, 1.3, 3.4], [0.6, 0.8, -1.0], 46),                                      // 14. the sun burns it away; a full cup
  sh(T.walk, [-1.0, 1.4, 4.0], [1.0, 1.0, -4.0], 46),                                     // 15. one more day
  sh(T.well, [1.0, 1.8, -6.0], [3.0, 0.8, -15.0], 46, [1.4, 1.7, -7.5], [3.0, 0.8, -15.5], 44), // 16. the well
]);
export const DC_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : DC_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

// ---------------- people ----------------
const HERO: PersonOpts = MAN(4, { tunic: "#e8dcc0", legs: "#a08060", hat: "turban", hatCol: "#3a5a8a", beard: "#2a1a10", belt: "#6a3a1a" });

const n1 = vn(121), n2 = vn(122);
const desertFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.86 + 0.2 * h; return [214 * k, 170 * k, 118 * k, h]; };

export class DewStage extends HRStage {
  focus = 3; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  tufts: { g: THREE.Group; p: V3 }[] = []; heap: THREE.Mesh[] = []; hole!: THREE.Mesh; cloth!: THREE.Mesh; clothM!: THREE.MeshStandardMaterial; wraps: THREE.Mesh[] = []; stars!: THREE.Points; well!: THREE.Group; sunDisc!: THREE.Mesh;

  constructor() {
    super({ skyTop: "#4a8ad8", skyHor: "#ffe0b0", sun: [-6, 18, 4], shadow: 14, sunI: 2.8 });
    this.sun.color.set("#fff0d0"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    const Rt = this.root;
    const ds = texPair("dcdesert", 512, desertFn, [40, 40], 2.5); { const c = ds.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 123, 0.6, "rgba(110,60,20,0.4)"); } ds.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(400, 400, 100, 100); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(124);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 3 * (b(x * 0.03, z * 0.03) - 0.5) * cl((r - 8) / 20)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: ds.map, normalMap: ds.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // far dunes
    for (let i = 0; i < 9; i++) { const d = mesh(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#e0a868", 1), [-160 + 40 * i, 0, -120 - 30 * hash(i)], false); d.scale.set(28, 8 + 8 * hash(i * 2), 16); d.userData.noInk = true; Rt.add(d); }
    // pebbles scattered
    for (let i = 0; i < 120; i++) { const x = -12 + 24 * hash(i * 1.7), z = -12 + 18 * hash(i * 2.9); if (Math.hypot(x, z) < 0.8) continue; const st = mesh(new THREE.DodecahedronGeometry(0.04 + 0.06 * hash(i), 0), M(i % 3 ? "#9a7a5a" : "#7a6a5a", 1), [x, 0.02, z], false); st.scale.y = 0.6; st.userData.noInk = true; Rt.add(st); }
    // dry grass tufts in a patch to the left (where the dew forms and he walks)
    for (let i = 0; i < 46; i++) { const x = -3.4 + 2.8 * hash(i * 3.7), z = -1.2 + 2.4 * hash(i * 5.1); const g = new THREE.Group(); g.position.set(x, 0, z); Rt.add(g); const gm = M(i % 2 ? "#b8a060" : "#a89048", 1);
      for (let k = 0; k < 9; k++) { const b = mesh(new THREE.ConeGeometry(0.014, 0.32 + 0.12 * hash(i + k), 3), gm, [0.06 * (hash(i * 3 + k) - 0.5), 0.17, 0.06 * (hash(i * 7 + k) - 0.5)]); b.rotation.set(0.5 * (hash(k * 5 + i) - 0.5), 0, 0.5 * (hash(k * 7 + i) - 0.5)); g.add(b); } this.tufts.push({ g, p: [x, 0, z] }); }
    // the stone heap (built at 'stones')
    for (let k = 0; k < 11; k++) { const lay = k < 6 ? 0 : k < 9 ? 1 : 2, n = lay === 0 ? 6 : lay === 1 ? 3 : 2, j = lay === 0 ? k : lay === 1 ? k - 6 : k - 9, a = (j / n) * Math.PI * 2 + lay, r = lay === 0 ? 0.34 : lay === 1 ? 0.17 : 0.07;
      const st = mesh(new THREE.DodecahedronGeometry(0.16 - 0.02 * lay, 0), M("#8a7a6a", 1), [HEAP[0] + r * Math.cos(a), 0.11 + 0.2 * lay, HEAP[2] + r * Math.sin(a)]); st.scale.y = 0.75; Rt.add(st); this.heap.push(st); }
    this.hole = mesh(new THREE.CircleGeometry(0.32, 20), M("#a87a4a", 1), [0.3, 0.01, 0.5], false); this.hole.rotation.x = -Math.PI / 2; this.hole.userData.noInk = true; Rt.add(this.hole);
    this.clothM = new THREE.MeshStandardMaterial({ color: "#f0ece0", roughness: 1, side: THREE.DoubleSide });
    this.cloth = mesh(new THREE.PlaneGeometry(0.34, 0.5, 4, 6), this.clothM, [0, 0, 0]); Rt.add(this.cloth);
    // stars for the night
    { const g = new THREE.BufferGeometry(), P: number[] = []; for (let i = 0; i < 600; i++) { const a = hash(i) * Math.PI * 2, e = 0.12 + 1.3 * hash(i * 3); P.push(800 * Math.cos(e) * Math.cos(a), 800 * Math.sin(e), 800 * Math.cos(e) * Math.sin(a)); }
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); this.scene.add(this.stars); }
    // the sun disc low on the horizon at sunrise
    this.sunDisc = mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: "#ffd060", fog: false }), [40, 6, -150], false); this.sunDisc.userData.toon = true; this.sunDisc.lookAt(0, 6, 0); Rt.add(this.sunDisc);
    // the well with palms
    { const g = new THREE.Group(); g.position.set(...WELL); Rt.add(g); this.well = g; g.add(mesh(cyl(0.7, 0.75, 0.7, 18), M("#b89a70", 1), [0, 0.35, 0])); const w = mesh(new THREE.CircleGeometry(0.6, 18), M("#2a5a8a", 0.2), [0, 0.6, 0], false); w.rotation.x = -Math.PI / 2; g.add(w);
      for (const sx of [-1, 1]) g.add(mesh(cyl(0.05, 0.05, 1.4, 6), M("#6a4a2e"), [sx * 0.6, 1.0, 0])); const bar = mesh(cyl(0.04, 0.04, 1.3, 6), M("#6a4a2e"), [0, 1.65, 0]); bar.rotation.z = Math.PI / 2; g.add(bar);
      for (const [px, pz, h] of [[-2.2, -0.8, 4.2], [2.0, -1.4, 4.8], [-0.6, -2.6, 3.8]] as [number, number, number][]) { g.add(mesh(cyl(0.1, 0.16, h, 8), M("#8a6a44", 1), [px, h / 2, pz]));
        for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, fr = mesh(new THREE.ConeGeometry(0.18, 1.8, 4), M("#4a8a3a", 0.9), [px + 0.7 * Math.cos(a), h - 0.1, pz + 0.7 * Math.sin(a)]); fr.scale.z = 0.25; fr.rotation.order = "YXZ"; fr.rotation.set(1.25, -a + Math.PI / 2, 0); g.add(fr); } } }
    this.toon.apply(this.scene);
  }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    // light: blazing day -> night (dew) -> dawn (orange, the sun rises and burns the dew) -> day
    const night = f >= T.dew - 10 && f < T.sun ? E(f, T.dew - 10, T.dew + 20) * (1 - 0.6 * E(f, T.wring, T.stones)) : 0, dawn = f >= T.wring && f < T.walk ? E(f, T.wring, T.stones) * (1 - E(f, T.sun + 60, T.walk)) : 0;
    const top = new THREE.Color("#4a8ad8").lerp(new THREE.Color("#0c1838"), night).lerp(new THREE.Color("#6a7ab8"), dawn * 0.5), hor = new THREE.Color("#ffe0b0").lerp(new THREE.Color("#2a3a6a"), night).lerp(new THREE.Color("#ff9a50"), dawn);
    this.skyMat.uniforms.top.value.copy(top); this.skyMat.uniforms.hor.value.copy(hor); this.sun.intensity = lerp(2.8, 0.5, night); this.sun.color.set(night > 0.4 ? "#8aa0ff" : dawn > 0.3 ? "#ffb070" : "#fff0d0"); this.hemi.intensity = lerp(1.25, 0.75, night);
    (this.stars.material as THREE.PointsMaterial).opacity = night; if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(hor);
    this.sunDisc.visible = f >= T.stones && f < T.walk; this.sunDisc.position.y = lerp(-6, 10, E(f, T.stones, T.sun + 40));
    // heat shimmer at the open
    if (f < T.dew - 10) { const c = camAt(f).c; this.puffs.column(f, { at: [c[0], 0.3, c[2] - 1], t0: 0, k: 16, life: 40, rise: 1.2, spread: 3, size: [0.2, 0.5], col: "#fff0d0", op: 0.2, seed: 9 }); }
    // ---- the dig: a shallow pit, dust; dry ----
    this.hole.visible = f >= T.dig + 10 && f < T.dew; this.hole.scale.setScalar(Math.max(1e-3, E(f, T.dig + 10, T.dry)));
    if (f >= T.dig + 10 && f < T.rain) this.puffs.column(f, { at: [0.3, 0.1, 0.5], t0: T.dig + 10, k: 10, life: 20, rise: 0.5, spread: 0.5, size: [0.08, 0.3], col: "#e0b880", op: 0.7, seed: 11 });
    // ---- dew: droplets on the grass tufts and on the stones; soaked up where he walks; burnt off by the sun ----
    const dewOn = f >= T.dew + 10 && f < T.sun + 70 ? E(f, T.dew + 10, T.dew + 50) * (1 - E(f, T.sun, T.sun + 70)) : 0, walkX = this.walkX(f);
    if (dewOn > 0) this.tufts.forEach((t, i) => { const taken = f >= T.tie && t.p[0] < walkX + 0.2 && Math.abs(t.p[2] - 0.35) < 0.45; if (taken) return;
      for (let k = 0; k < 5; k++) this.glowP.put([t.p[0] + 0.05 * (hash(i * 9 + k) - 0.5), 0.12 + 0.22 * hash(i * 5 + k), t.p[2] + 0.05 * (hash(i * 3 + k) - 0.5)], 0.02, "#c8f0ff", dewOn * (0.7 + 0.3 * Math.sin(f * 0.2 + i + k))); });
    const heapU = (k: number) => E(f, T.stones + 10 + 8 * k, T.stones + 18 + 8 * k); this.heap.forEach((st, k) => { const u = heapU(k); st.visible = f >= T.dew - 10 && (f < T.stones || u > 0.01); if (f >= T.stones) { st.scale.set(u, 0.75 * u, u); } });
    if (dewOn > 0 && (f < T.stones || f >= T.stones + 100)) this.heap.forEach((st, k) => { for (let j = 0; j < 3; j++) this.glowP.put([st.position.x + 0.1 * (hash(k * 7 + j) - 0.5), st.position.y + 0.08, st.position.z + 0.12 * (hash(k * 3 + j) - 0.5) + 0.06], 0.03, "#c8f0ff", dewOn); });
    // ---- the cloth: in his hand, round his legs, wrung out ----
    const wet = f >= T.tie + 40 && f < T.sun ? E(f, T.tie + 40, T.soaks + 20) : 0; this.clothM.color.set(new THREE.Color("#f0ece0").lerp(new THREE.Color("#8a9aaa"), wet));
    this.people(f);
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  walkX(f: number) { return f < T.tie + 20 ? -3.6 : lerp(-3.6, -0.4, E(f, T.tie + 20, T.wring - 10)); }
  hand(fig: THREE.Object3D, k: "hand" | "elbL"): THREE.Vector3 { const P = fig.userData.parts as Record<string, THREE.Object3D>, w = new THREE.Vector3(); (k === "hand" ? P.hand : P.elbL).localToWorld(w.set(0, k === "hand" ? 0 : -0.3, 0)); return w; }

  people(f: number) {
    const PI = Math.PI; this.cloth.visible = true; this.wraps.forEach((w) => (w.visible = false));
    const holdCloth = (fig: THREE.Object3D, twist = 0) => { const a = this.hand(fig, "hand"), b = this.hand(fig, "elbL"); this.cloth.position.copy(a.clone().add(b).multiplyScalar(0.5)); this.cloth.position.y += twist ? 0.0 : -0.12; if (twist) this.cloth.position.z += 0.1; this.cloth.lookAt(this.cloth.position.x, this.cloth.position.y, this.cloth.position.z + 1); this.cloth.rotation.z = twist ? Math.PI / 2 + 0.3 * twist : 0; this.cloth.scale.set(twist ? 0.35 : 0.8, twist ? 1.1 : 0.8, 1); };
    if (f < T.cloth) { this.act("h", HERO, [0, 0, 0], 0.1, "stand", f * 0.3, { face: "frown", armR: -2.6, pitch: 0.05 }); this.cloth.visible = false; return; }
    if (f < T.dig) { const fig = this.act("h", HERO, [0, 0, 0], 0.1, "stand", f * 0.3, { face: "frown", armR: -1.3, armL: -1.3 }); holdCloth(fig); return; }
    if (f < T.rain) { this.act("h", HERO, [0.3, 0, -0.15], 0.1, f < T.dry ? "dig" : "kneel", f * 0.5, { face: f >= T.dry ? "o" : "frown", pitch: 0.4 }); this.cloth.visible = false; return; }
    if (f < T.dew) { this.act("h", HERO, [0, 0, 0], 0.1, f < T.nothing ? "stand" : "shock", f * 0.3, { face: f >= T.nothing ? "o" : "frown", pitch: -0.4 }); this.cloth.visible = false; return; }
    if (f < T.tie) { this.act("h", HERO, [-0.6, 0, 1.2], -PI * 0.3, "sit", f * 0.2, { face: "calm" }); this.cloth.visible = false; return; }
    if (f < T.wring) { // walking through the grass with the cloth tied round his shins
      const fig = this.act("h", HERO, [this.walkX(f), 0, 0.35], PI / 2, f < T.tie + 20 ? "kneel" : "walk", f * 0.35, { face: "grin" }); this.cloth.visible = false;
      const P = fig.userData.parts as Record<string, THREE.Object3D>; if (!this.wraps.length) for (let k = 0; k < 2; k++) { const w = mesh(cyl(0.1, 0.1, 0.28, 12), this.clothM, [0, 0, 0]); this.wraps.push(w); }
      [P.kneeL, P.kneeR].forEach((kn, k) => { const w = this.wraps[k]; if (w.parent !== kn) kn.add(w); w.position.set(0, -0.2, 0); w.visible = true; }); return; }
    if (f < T.stones) { const ph = f >= T.sip ? Math.sin(((f - T.wring) % 22) / 22 * PI * 2) : 0; const fig = this.act("h", HERO, [-0.1, 0, 0], 0.1, "stand", f * 0.3, { face: "grin", armR: -2.3, armL: -2.3, pitch: -0.3 });
      holdCloth(fig, 0.6 + 0.4 * ph); const c = this.cloth.position; for (let t = T.wring + 10; t <= f; t += 7) if (f - t < 10) this.glowP.put([c.x, c.y - 0.06 - 0.3 * ((f - t) / 10), c.z + 0.04], 0.03, "#7ad0ff", 1); return; }
    if (f < T.sun) { this.act("h", HERO, [HEAP[0] - 0.4, 0, HEAP[2] - 0.75], PI * 0.15, "kneel", f * 0.3, { face: "grin", pitch: 0.3 }); this.cloth.visible = false; return; }
    if (f < T.walk) { const fig = this.act("h", HERO, [0.2, 0, -0.2], 0.4, "stand", f * 0.3, { face: "grin", armR: -1.8 }); this.cloth.visible = false; void fig;
 return; }
    const u = E(f, T.walk, DC_FRAMES), p: V3 = [lerp(0.4, 2.6, u), 0, lerp(-2, -13.8, u)];
    this.act("h", HERO, p, f >= T.well + 30 ? PI : PI * 0.95, f >= T.well + 30 ? "cheer" : "walk", f * 0.35, { face: "grin" }); this.cloth.visible = false;
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 6, 14, c[2] + 6); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
void hash;
