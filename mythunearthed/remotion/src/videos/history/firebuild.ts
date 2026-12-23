// History Reloaded "The frost comes tonight. You only have a knife and a stone" (23.12.2026), toon look of hr_bison_jump.
// The fire dies -> knife + flint: sparks die in dry grass (fail) -> bounce off wood shavings (fail) -> horse-hoof fungus cut off a birch,
// the soft brown layer scraped and pounded flat -> one spark lands, glows red -> a glow is not a fire (fail) -> folded into a nest of
// grass and birch bark, blown: smoke, more smoke, flames -> the frost comes down, a tree cracks -> asleep and warm by the fire.
import * as THREE from "three";
import words from "../../../data/hr_fire_fungus_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex, canvasTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const FFW = words.words as Word[];
export const FF_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(FFW, FF_FRAMES);
export const T = {
  knife: s(1), strike: s(2), sparks: s(3), die: s(4), shav: s(5), bounce: s(6), fungus: s(7), pound: s(8), lands: s(9), glows: s(10), notfire: s(11), nest: s(12),
  smoke: s(13), more: 0, flames: s(14), frost: s(15), crack: s(16), sleep: s(17), end: FF_FRAMES, scrape: 0,
};
T.more = T.smoke + Math.round((T.flames - T.smoke) * 0.45);
T.scrape = T.fungus + Math.round((T.pound - T.fungus) * 0.5);
const OPEN = 45;
export const FF_FAILS = () => [T.die + 8, T.bounce + 8, T.notfire + 6];
export const FF_KEYS = ["fire", "frost", "kill", "knife", "stone", "strike", "sparks", "die", "grass", "shavings", "bounce", "mushroom", "birch", "brown", "pound", "flat", "felt",
  "spark", "lands", "glows", "red", "glow", "nest", "bark", "blow", "smoke", "flames", "crack", "cold", "warm"];
export const ffTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: T.fungus + 24, b: T.scrape, text: "TINDER FUNGUS", col: "#ffd21e", size: 84, stamp: true },
];

// ---------------- layout ----------------
const PIT: V3 = [0, 0, 0], HERO: V3 = [0, 0, -1.0], BIRCH: V3 = [-2.6, 0, -2.3], ANVIL: V3 = [0.75, 0.2, -0.55], CRACKT: V3 = [2.7, 0, -3.4];
const FUN: V3 = [BIRCH[0] - 0.14, 1.35, BIRCH[2] + 0.1];

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [0.4, 0.75, 2.3], [0, 0.65, -0.9], 50, [0.35, 0.75, 2.0], [0, 0.65, -0.9], 48),     // 1a. the last ember dies in front of him
  sh(OPEN, [2.3, 1.6, 3.2], [0, 0.6, -0.6], 46),                                             // 1b. the frost creeps in; the cold clearing
  sh(T.knife, [0.9, 1.25, 1.4], [0, 0.85, -0.85], 46),                                      // 2. a knife and a stone, held up
  sh(T.strike, [1.7, 1.25, 1.6], [0, 0.45, -0.4], 46),                                      // 3. strike: sparks
  sh(T.die, [0.25, 0.65, 1.75], [0, 0.12, 0.75], 44),                                           // 4. sparks die in the dry grass
  sh(T.shav, [0.3, 0.6, 1.75], [0, 0.12, 0.8], 44),                                         // 5. wood shavings; sparks bounce off
  sh(T.fungus, [-3.75, 1.7, -1.15], [-2.6, 1.3, -2.1], 48),
  sh(T.fungus + 44, [-0.2, 1.6, 0.25], [-2.3, 1.15, -1.7], 44),                       // 6b. the mushroom in his hand                                   // 6. the hoof-shaped mushroom on the birch
  sh(T.scrape, [1.6, 1.5, -0.05], [0.75, 0.25, -0.55], 44),                                   // 7. scraping the soft brown layer
  sh(T.pound, [1.75, 1.6, 0.05], [0.72, 0.28, -0.58], 46),                                      // 8. pounding it flat
  sh(T.lands, [1.35, 0.75, 0.05], [0.75, 0.25, -0.55], 40, [1.2, 0.65, -0.05], [0.75, 0.25, -0.55], 38), // 9. one spark lands, glows red
  sh(T.notfire, [1.8, 1.0, 0.5], [0.6, 0.35, -0.55], 46),                                   // 10. a glow is not a fire
  sh(T.nest, [0.3, 1.3, 1.5], [0, 1.0, -0.75], 46),                                         // 11. the nest, blow
  sh(T.smoke, [1.5, 1.2, 2.2], [0, 0.6, -0.2], 48),                                         // 12. smoke, more smoke
  sh(T.flames, [0.8, 0.95, 2.8], [0, 0.6, -0.4], 48),                                       // 13. flames
  sh(T.frost, [3.2, 2.4, 6.0], [0, 0.8, -1.0], 46),                                         // 14. the frost comes down
  sh(T.crack, [1.5, 2.0, -0.7], [2.7, 2.5, -3.4], 48),                                      // 15. the trees crack
  sh(T.sleep, [2.1, 2.6, 3.5], [-0.3, 0.3, -0.5], 46, [1.8, 2.3, 3.0], [-0.3, 0.3, -0.5], 46),   // 16. asleep, warm
]);
export const FF_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : FF_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

// ---------------- people ----------------
const VIK: PersonOpts = MAN(2, { tunic: "#3a5a8a", legs: "#5a4a3a", hair: "#b8862a", beard: "#a87020", cape: "#8a2a1a", belt: "#3a2a1a" });

// ---------------- textures ----------------
const n1 = vn(81), n2 = vn(82);
const snowFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 5, y * 5), b = n2(x * 40, y * 40), h = 0.6 * a + 0.4 * b, k = 0.86 + 0.16 * h; return [232 * k, 238 * k, 250 * k, h]; };
const barkFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 4, y * 30), lent = Math.pow(n2(x * 3, y * 40), 6) > 0.25 ? 1 : 0, h = 0.5 * a + 0.5 * lent, k = 1 - 0.75 * lent;
  return [236 * k, 232 * k, 222 * k, h]; };

export class FireStage extends HRStage {
  focus = 4; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  fireL = new THREE.PointLight("#ff9a30", 0, 9, 1.3); emberL = new THREE.PointLight("#ff6a20", 0, 2.5, 1.5);
  stones: THREE.Mesh[] = []; logs: THREE.Mesh[] = []; frostM: THREE.MeshStandardMaterial[] = []; grass!: THREE.Group; shav!: THREE.Group; fungusT!: THREE.Group; fungusH!: THREE.Group;
  anvil!: THREE.Group; disc!: THREE.Mesh; glowSpot!: THREE.Mesh; nest!: THREE.Group; flames: THREE.Mesh[] = []; stars!: THREE.Points; crackLine!: THREE.Mesh; frostDisc!: THREE.Mesh;
  seat!: THREE.Mesh; knife?: THREE.Object3D; flint?: THREE.Object3D; hammer?: THREE.Object3D; held2: Record<string, THREE.Object3D> = {};

  constructor() {
    super({ skyTop: "#4a7ac8", skyHor: "#ffc890", sun: [-20, 8, -10], shadow: 18, sunI: 2.4 });
    this.sun.color.set("#ffd0a0"); this.hemi.color.set("#d0dcff"); this.hemi.groundColor.set("#a0a8c0"); this.hemi.intensity = 1.15; this.base.hemi = 1.15;
    this.scene.add(this.fireL); this.scene.add(this.emberL);
    const Rt = this.root;
    const sn = texPair("ffsnow", 512, snowFn, [30, 30], 2.5); { const c = sn.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 83, 0.8, "rgba(70,100,160,0.5)"); } sn.map.needsUpdate = true; }
    const bk = texPair("ffbark", 256, barkFn, [1, 3], 3); { const c = bk.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 256, 256, 85, 0.6); } bk.map.needsUpdate = true; }
    { const g = new THREE.PlaneGeometry(300, 300, 80, 80); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(86);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 0.8 * (b(x * 0.1, z * 0.1) - 0.5) * cl((r - 4) / 8) + Math.max(0, (r - 40) * 0.15)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: sn.map, normalMap: sn.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // trodden earth around the pit
    { const m = mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshStandardMaterial({ color: "#6a5240", roughness: 1 }), [0, 0.015, -0.3], false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // ---- the forest: birches (white bark, black lenticels) and snowy pines, dense ----
    const birchM = new THREE.MeshStandardMaterial({ map: bk.map, normalMap: bk.normal, roughness: 0.9 });
    const pineM = M("#2a5a3a", 0.9), pineS = M("#f4f8ff", 1);
    const birch = (x: number, z: number, h: number, i: number) => { const t = mesh(cyl(0.12, 0.17, h, 10), birchM, [x, h / 2, z]); t.rotation.z = 0.04 * (hash(i) - 0.5); Rt.add(t);
      for (let k = 0; k < 4; k++) { const b2 = mesh(cyl(0.02, 0.04, 1.4, 5), M("#3a2a20"), [x + 0.5 * Math.cos(k * 2 + i), h * (0.65 + 0.08 * k), z + 0.5 * Math.sin(k * 2 + i)]); b2.rotation.set(0.9 * Math.sin(k * 2 + i), 0, 0.9 * Math.cos(k * 2 + i)); Rt.add(b2); } return t; };
    const pine = (x: number, z: number, h: number) => { Rt.add(mesh(cyl(0.12, 0.16, h * 0.3, 8), M("#5a3a22"), [x, h * 0.15, z]));
      for (let k = 0; k < 4; k++) { const r = (1.3 - 0.27 * k) * h / 6, y = h * (0.25 + 0.18 * k); Rt.add(mesh(new THREE.ConeGeometry(r, h * 0.3, 9), pineM, [x, y + h * 0.15, z])); Rt.add(mesh(new THREE.ConeGeometry(r * 0.75, h * 0.12, 9), pineS, [x, y + h * 0.27, z])); } };
    birch(BIRCH[0], BIRCH[2], 7, 1); birch(CRACKT[0], CRACKT[2], 7.5, 2);
    for (let i = 0; i < 70; i++) { const a = hash(i * 3.3) * Math.PI * 2, r = 4.5 + 22 * hash(i * 7.1) ** 1.3, x = r * Math.cos(a), z = r * Math.sin(a); if (z > 1.5 && Math.abs(x) < 4 + r * 0.3) continue;
      if (Math.hypot(x - BIRCH[0], z - BIRCH[2]) < 1.5 || Math.hypot(x - CRACKT[0], z - CRACKT[2]) < 1.5) continue; if (i % 3) pine(x, z, 5 + 4 * hash(i)); else birch(x, z, 6 + 3 * hash(i * 2), i); }
    for (let i = 0; i < 6; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 71), transparent: true, depthWrite: false, fog: false, color: "#ffd8c0" }), [-150 + 60 * i, 40 + 20 * hash(i), -160], false); c.userData.toon = true; Rt.add(c); }
    // ---- the fire pit: stones, charred logs, ash; frost-able materials ----
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, m = new THREE.MeshStandardMaterial({ color: "#8a8a92", roughness: 1, flatShading: true }); this.frostM.push(m);
      const st = mesh(new THREE.DodecahedronGeometry(0.13 + 0.04 * hash(i), 0), m, [PIT[0] + 0.55 * Math.cos(a), 0.08, PIT[2] + 0.55 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); this.stones.push(st); }
    for (let i = 0; i < 4; i++) { const m = new THREE.MeshStandardMaterial({ color: "#2a2018", roughness: 1 }); this.frostM.push(m); const l = mesh(cyl(0.05, 0.06, 0.8, 8), m, [0, 0.08 + 0.03 * i, 0]); l.rotation.set(Math.PI / 2, 0, (i / 4) * Math.PI); l.rotation.order = "YXZ"; l.rotation.y = (i / 4) * Math.PI; Rt.add(l); this.logs.push(l); }
    { const m = mesh(new THREE.CircleGeometry(0.4, 20), M("#5a5a5a", 1), [0, 0.03, 0], false); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; Rt.add(m); }
    this.frostDisc = mesh(new THREE.RingGeometry(0.6, 6, 48), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); hatch(g, 256, 256, 87, 1.4, "rgba(120,180,255,0.9)"); }, [6, 6]), transparent: true, opacity: 0, depthWrite: false }), [0, 0.03, 0], false);
    this.frostDisc.rotation.x = -Math.PI / 2; this.frostDisc.userData.toon = true; Rt.add(this.frostDisc);
    // ---- dry grass tuft (fail 1) and wood shavings (fail 2) in front of the pit ----
    { const g = new THREE.Group(); g.position.set(0, 0.02, 0.8); Rt.add(g); this.grass = g; const gm = M("#d8b860", 1);
      for (let k = 0; k < 26; k++) { const b = mesh(new THREE.ConeGeometry(0.012, 0.22 + 0.1 * hash(k), 3), gm, [0.08 * (hash(k) - 0.5), 0.12, 0.08 * (hash(k * 3) - 0.5)]); b.rotation.set(0.5 * (hash(k * 5) - 0.5), 0, 0.5 * (hash(k * 7) - 0.5)); g.add(b); } }
    { const g = new THREE.Group(); g.position.set(0, 0.03, 0.8); Rt.add(g); this.shav = g; const sm = M("#f0d8a8", 0.8);
      for (let k = 0; k < 26; k++) { const c = mesh(new THREE.TorusGeometry(0.06, 0.014, 5, 12, 4.8), sm, [0.26 * (hash(k) - 0.5), 0.03 + 0.03 * (k % 4), 0.22 * (hash(k * 3) - 0.5)]); c.rotation.set(hash(k) * 3, hash(k * 2) * 3, 0); g.add(c); } }
    // ---- the tinder fungus on the birch (hoof shape: grey ridged top, brown pore band) ----
    const mkFungus = () => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const r = mesh(new THREE.CylinderGeometry(0.17 - 0.03 * k, 0.2 - 0.03 * k, 0.06, 16, 1, false, -Math.PI / 2, Math.PI), M(k % 2 ? "#8a8278" : "#a8a096", 0.9), [0, 0.05 * k, 0]); g.add(r); }
      const u = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16, 1, false, -Math.PI / 2, Math.PI), M("#8a5a30", 1), [0, -0.035, 0]); g.add(u); return g; };
    this.fungusT = mkFungus(); this.fungusT.scale.setScalar(2.0); this.fungusT.position.set(...FUN); this.fungusT.rotation.y = -0.93; Rt.add(this.fungusT);
    this.fungusH = mkFungus(); this.fungusH.scale.setScalar(0.8); Rt.add(this.fungusH);
    // ---- the anvil stone, the brown felt disc, the glowing spot ----
    { const g = new THREE.Group(); g.position.set(...ANVIL); Rt.add(g); this.anvil = g; const st = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.12, 9), M("#7a7a80", 1), [0, -0.06, 0]); g.add(st);
      const felt = canvasTex(128, 128, (c) => { c.fillStyle = "#8a5428"; c.fillRect(0, 0, 128, 128); hatch(c, 128, 128, 89, 0.8, "rgba(60,30,10,0.8)"); });
      this.disc = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 18), new THREE.MeshStandardMaterial({ map: felt, roughness: 1 }), [0, 0.025, 0]); g.add(this.disc);
      this.glowSpot = mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: "#ff5a10" }), [0.02, 0.003, 0.01], false); this.glowSpot.rotation.x = -Math.PI / 2; this.glowSpot.userData.toon = true; this.disc.add(this.glowSpot); }
    // ---- the nest: dry grass ring + curls of white birch bark ----
    { const g = new THREE.Group(); Rt.add(g); this.nest = g; const gm = M("#d8b860", 1), bm = M("#f4efe4", 0.7);
      for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2, b = mesh(cyl(0.006, 0.006, 0.18, 3), gm, [0.09 * Math.cos(a), 0.02 * hash(k), 0.09 * Math.sin(a)], false); b.rotation.set(Math.PI / 2 + 0.6 * (hash(k) - 0.5), a, 0.4); g.add(b); }
      for (let k = 0; k < 6; k++) { const c = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 10, 1, true, 0, 4.2), bm, [0.05 * Math.cos(k), 0.03, 0.05 * Math.sin(k)], false); c.rotation.set(1.2, k, 0); (c.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(c); } }
    // ---- flames ----
    for (let k = 0; k < 9; k++) { const fl = mesh(new THREE.ConeGeometry(0.09 - 0.005 * k, 0.5, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.6 }), [0.14 * Math.cos(k * 2.4) * (k ? 1 : 0), 0.3, 0.14 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); }
    // ---- night sky stars + the crack in the birch ----
    { const g = new THREE.BufferGeometry(), P: number[] = []; for (let i = 0; i < 500; i++) { const a = hash(i) * Math.PI * 2, e = 0.15 + 1.3 * hash(i * 3); P.push(800 * Math.cos(e) * Math.cos(a), 800 * Math.sin(e), 800 * Math.cos(e) * Math.sin(a)); }
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); this.scene.add(this.stars); }
    this.crackLine = mesh(new THREE.BoxGeometry(0.1, 1, 0.1), new THREE.MeshBasicMaterial({ color: "#140a06" }), [CRACKT[0] - 0.12, 2.4, CRACKT[2] + 0.12], false); this.crackLine.userData.toon = true; Rt.add(this.crackLine);
    this.seat = mesh(cyl(0.16, 0.18, 1.1, 10), M("#6a4426", 1), [-1.12, 0.3, -0.35]); this.seat.rotation.x = Math.PI / 2; Rt.add(this.seat);
    this.toon.apply(this.scene);
  }

  person(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = this.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[]; hand: THREE.Object3D; elbL: THREE.Object3D; armL: THREE.Object3D; armR: THREE.Object3D; elbR: THREE.Object3D };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; });
    if (!this.knife) { const k = new THREE.Group(); k.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.1), M("#4a2a14"), [0, 0, 0.04])); k.add(mesh(new THREE.BoxGeometry(0.012, 0.04, 0.2), M("#c8ccd4", 0.25), [0, 0, 0.19])); P.hand.add(k); this.knife = k;
      const lh = new THREE.Group(); lh.position.y = -0.3; P.elbL.add(lh); const fl = mesh(new THREE.DodecahedronGeometry(0.05, 0), M("#4a4e58", 0.4), [0, 0, 0.05]); fl.scale.set(1, 0.8, 1.3); lh.add(fl); this.flint = fl;
      const hm = mesh(new THREE.DodecahedronGeometry(0.07, 0), M("#7a7a80", 1), [0, 0, 0.05]); P.hand.add(hm); this.hammer = hm; this.held2.lh = lh; }
    fig.updateMatrixWorld(true); return fig; }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI; this.seat.visible = false;
    const cam = this.cam(camAt(f));
    if (f < OPEN) { const k = 0.02; cam.pos = [cam.pos[0] + k * Math.sin(f * 2.3), cam.pos[1] + k * Math.sin(f * 3.1 + 1), cam.pos[2]]; }
    // light: low golden sun -> night from the 'frost' beat
    const night = E(f, T.frost - 4, T.frost + 30);
    this.skyMat.uniforms.top.value.copy(new THREE.Color("#4a7ac8").lerp(new THREE.Color("#0c1430"), night)); this.skyMat.uniforms.hor.value.copy(new THREE.Color("#ffc890").lerp(new THREE.Color("#2a3a6a"), night));
    this.sun.intensity = lerp(2.4, 0.25, night); this.sun.color.set(night > 0.5 ? "#8aa0ff" : "#ffd0a0"); this.hemi.intensity = lerp(1.15, 0.6, night); (this.stars.material as THREE.PointsMaterial).opacity = night;
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.set(new THREE.Color("#f0dcc8").lerp(new THREE.Color("#1a2448"), night));
    // frost: creeps in at the open (and on the stones), retreats near the fire, comes down hard at night
    const frost = Math.max(0.6 * E(f, 0, OPEN + 40) * (1 - E(f, T.knife, T.knife + 20)), E(f, T.frost, T.frost + 40));
    (this.frostDisc.material as THREE.MeshBasicMaterial).opacity = 0.85 * frost; this.frostM.forEach((m, i) => m.color.set(new THREE.Color(i < 11 ? "#8a8a92" : "#2a2018").lerp(new THREE.Color("#e8f4ff"), (f < T.flames ? 0.8 : 0.3) * frost)));
    // breath in the cold
    if (f < T.flames) for (let t0 = 0; t0 < f; t0 += 50) { if (f - t0 > 30) continue; this.puffs.column(f, { at: [HERO[0], 1.35, HERO[2] + 0.25], t0, t1: t0 + 8, k: 8, life: 30, rise: 0.25, spread: 0.3, size: [0.05, 0.3], col: "#ffffff", op: 0.55, seed: t0, drift: [0, 0, 0.4] }); }
    // ---- the dying ember at the open ----
    { const e = 1 - E(f, 6, OPEN - 4); this.emberL.position.set(0, 0.25, 0.1); this.emberL.intensity = 4 * e + (f >= T.glows && f < T.flames ? 0 : 0);
      if (e > 0.02) { this.glowP.column(f, { at: [0, 0.12, 0.05], t0: 0, k: 14, life: 12, rise: 0.05, spread: 0.25, size: [0.06, 0.03], col: "#ff5a10", op: e, seed: 3 }); this.puffs.column(f, { at: [0, 0.2, 0], t0: 0, k: 10, life: 40, rise: 1.0 * e, spread: 0.15, size: [0.05, 0.25], col: "#9a9aa4", op: 0.6 * e, seed: 4 }); } }
    // ---- sparks from the strikes ----
    const strikes = (a: number, b: number, every: number) => { for (let t = a; t <= Math.min(f, b); t += every) if (f - t < 14) this.glowP.column(f, { at: [0.0, 0.55, -0.55], t0: t, t1: t + 2, k: 16, life: 12, rise: -0.45, spread: 0.35, size: [0.05, 0.015], col: "#ffd060", op: 1, seed: t }); };
    strikes(T.strike + 10, T.die + 20, 11); strikes(T.shav + 20, T.fungus - 8, 13);
    // sparks dying in the grass / bouncing off the shavings
    this.grass.visible = f >= T.strike - 10 && f < T.shav + 4; this.shav.visible = f >= T.shav && f < T.fungus; { const g = E(f, T.shav, T.shav + 30); this.shav.scale.set(1, Math.max(1e-3, g), 1); this.shav.children.forEach((c, k) => (c.visible = k < 4 + 22 * g)); }
    if (f >= T.shav && f < T.shav + 34) this.puffs.column(f, { at: [0, 0.55, 0.8], t0: T.shav, k: 10, life: 14, rise: -0.5, spread: 0.2, size: [0.05, 0.04], col: "#f0d8a8", op: 1, seed: 62 });
    if (f >= T.die && f < T.shav) this.glowP.column(f, { at: [0, 0.2, 0.8], t0: T.die, k: 10, life: 10, rise: -0.15, spread: 0.12, size: [0.03, 0.005], col: "#ff8a30", op: 1 - E(f, T.die + 20, T.die + 40), seed: 11 });
    if (f >= T.bounce && f < T.fungus) for (let t = T.bounce; t <= f; t += 9) if (f - t < 12) this.glowP.column(f, { at: [0, 0.12, 0.8], t0: t, t1: t + 2, k: 10, life: 12, rise: 0.4, spread: 0.6, size: [0.04, 0.01], col: "#ffd060", op: 1, seed: t + 5 });
    // ---- the fungus: on the tree, cut off, in his hand; then opened on the anvil ----
    const cutAt = T.fungus + 40; this.fungusT.visible = f < cutAt && f < T.scrape; this.fungusH.visible = f >= cutAt && f < T.scrape;
    if (f >= cutAt - 4 && f < cutAt + 10) this.impact(f, "cut", cutAt, [FUN[0], FUN[1], FUN[2] + 0.1], "#ffe0a0", 0.4);
    this.anvil.visible = f >= T.scrape && f < T.nest + 30;
    { const hits = Math.min(5, Math.max(0, Math.floor((f - T.pound - 6) / 11) + 1)), wide = f < T.pound ? 0 : hits / 5;
      this.disc.scale.set(1 + 0.9 * wide, Math.max(0.15, 1 - 0.8 * wide), 1 + 0.9 * wide); this.disc.position.y = 0.025 * this.disc.scale.y;
      if (f >= T.scrape && f < T.pound) { this.puffs.column(f, { at: [ANVIL[0], ANVIL[1] + 0.06, ANVIL[2]], t0: T.scrape, k: 12, life: 18, rise: 0.1, spread: 0.25, size: [0.025, 0.015], col: "#8a5428", op: 0.9, seed: 21 }); }
      if (f >= T.pound && f < T.lands) for (let k = 0; k < 5; k++) this.impact(f, "pd" + k, T.pound + 6 + 11 * k, [ANVIL[0], ANVIL[1] + 0.05, ANVIL[2]], "#c08050", 0.35);
      // one spark lands, glows red, spreads
      if (f >= T.lands && f < T.glows) { const u = E(f, T.lands + 4, T.glows - 2); this.glowP.put([ANVIL[0] + 0.02, ANVIL[1] + 0.25 - 0.22 * u, ANVIL[2] + 0.01], 0.03, "#ffd060", 1); }
      const g = f >= T.glows - 2 && f < T.nest + 30 ? E(f, T.glows - 2, T.glows + 30) : 0; this.glowSpot.visible = g > 0.01; this.glowSpot.scale.setScalar(Math.max(1e-3, 0.4 + 1.6 * g) * (1 + 0.08 * Math.sin(f * 0.5)));
      if (g > 0) { this.emberL.position.set(ANVIL[0], ANVIL[1] + 0.15, ANVIL[2]); this.emberL.intensity = 2.2 * g; this.glowP.column(f, { at: [ANVIL[0] + 0.02, ANVIL[1] + 0.03, ANVIL[2]], t0: T.glows, k: 6, life: 14, rise: 0.05, spread: 0.06, size: [0.04, 0.02], col: "#ff6a20", op: 0.9, seed: 23 });
        if (f >= T.notfire) this.puffs.column(f, { at: [ANVIL[0] + 0.02, ANVIL[1] + 0.04, ANVIL[2]], t0: T.notfire, k: 6, life: 30, rise: 0.35, spread: 0.05, size: [0.02, 0.08], col: "#a8a8b0", op: 0.5, seed: 25 }); } }
    // ---- the nest: lifted to his face, blown; then into the pit; smoke, more smoke, flames ----
    { const lift = E(f, T.nest + 20, T.nest + 44), down = E(f, T.smoke - 6, T.smoke + 6); this.nest.visible = f >= T.nest + 8;
      const pNest: V3 = [lerp(ANVIL[0], 0, Math.max(lift, down)), lerp(lerp(0.3, 1.18, lift), 0.12, down), lerp(ANVIL[2], -0.62, lift * (1 - down)) * (1 - down) + 0 * down];
      this.nest.position.set(...pNest); this.nest.scale.setScalar(lerp(1, 1.5, down));
      if (f >= T.nest + 50 && f < T.smoke) for (let t = T.nest + 50; t <= f; t += 22) if (f - t < 16) this.puffs.column(f, { at: [0, 1.28, -0.75], t0: t, t1: t + 6, k: 8, life: 14, rise: -0.1, spread: 0.1, size: [0.04, 0.14], col: "#ffffff", op: 0.5, seed: t, drift: [0, -0.1, 0.25] });
      if (f >= T.nest + 70 && f < T.flames + 20) { const sm = f < T.smoke ? 0.4 : f < T.more ? 1 : 2; const at: V3 = f < T.smoke ? [pNest[0], pNest[1] + 0.05, pNest[2]] : [0, 0.15, 0];
        this.puffs.column(f, { at, t0: T.nest + 70, k: Math.round(14 * sm), life: 50, rise: 1.0 + 0.8 * sm, spread: 0.2 + 0.2 * sm, size: [0.08 * sm, 0.6 * sm], col: "#b8b8c0", op: 0.75, seed: 31 }); }
      const fl = E(f, T.flames - 2, T.flames + 16); this.flames.forEach((m, k) => { m.visible = fl > 0.01; const h = fl * (0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7)) * (k ? 0.75 : 1.25); m.scale.set(1, Math.max(1e-3, h), 1); m.position.y = 0.06 + 0.25 * h; });
      this.fireL.position.set(0, 0.7, 0.1); this.fireL.intensity = fl * (7 + 1.5 * Math.sin(f * 0.7)) * (1 + 0.6 * night);
      if (fl > 0.05) { this.glowP.column(f, { at: [0, 0.4, 0], t0: T.flames, k: 14, life: 26, rise: 1.6, spread: 0.4, size: [0.04, 0.015], col: "#ffb040", op: 1, seed: 41 }); this.puffs.column(f, { at: [0, 0.9, 0], t0: T.flames, k: 10, life: 60, rise: 2.2, spread: 0.6, size: [0.2, 0.9], col: "#6a6a74", op: 0.35, seed: 43 }); } }
    // ---- the tree cracks in the cold ----
    { const c = E(f, T.crack + 10, T.crack + 16); this.crackLine.visible = c > 0.01; this.crackLine.scale.y = Math.max(1e-3, 2.4 * c);
      if (f >= T.crack + 10) { this.impact(f, "crk", T.crack + 10, [CRACKT[0], 2.4, CRACKT[2] + 0.15], "#ffffff", 1.2); this.puffs.column(f, { at: [CRACKT[0], 5.2, CRACKT[2]], t0: T.crack + 10, t1: T.crack + 40, k: 40, life: 30, rise: -4.5, spread: 1.6, size: [0.06, 0.06], col: "#ffffff", op: 0.95, seed: 51 }); } }
    this.people(f);
    if (this.knife) this.knife.visible = f >= T.knife && f < T.scrape + 30 || (f >= T.lands - 30 && f < T.glows);
    if (this.flint) this.flint.visible = (f >= T.knife && f < T.fungus) || (f >= T.lands - 30 && f < T.glows);
    if (this.hammer) this.hammer.visible = f >= T.pound && f < T.lands - 30;
    this.toon.apply(this.root);
    this.finish(); void PI;
    return cam;
  }

  people(f: number) {
    const PI = Math.PI, hp: V3 = [...HERO];
    if (f < T.knife) { this.person("h", VIK, hp, 0, "kneel", f * 0.3, { face: "o", pitch: 0.35, armR: -0.9, armL: -0.9 }); return; }
    if (f < T.strike) { this.person("h", VIK, hp, 0, "kneel", f * 0.3, { face: "frown", armR: -1.6, armL: -1.5 }); return; }
    if (f < T.fungus) { const ph = ((f - T.strike) % 11) / 11, sw = Math.sin(ph * PI * 2); this.person("h", VIK, hp, 0, "kneel", f * 0.3, { face: f >= T.die && f < T.shav || f >= T.bounce ? "frown" : "grin", armR: -1.15 + 0.35 * sw, armL: -0.95, pitch: 0.3 });
      if (f >= T.shav && f < T.shav + 30) this.puffs.column(f, { at: [0.05, 0.35, -0.4], t0: T.shav, k: 8, life: 10, rise: -0.3, spread: 0.15, size: [0.03, 0.02], col: "#f0d8a8", op: 1, seed: 61 }); return; }
    if (f < T.scrape) { const cutAt = T.fungus + 40, u = E(f, T.fungus, T.fungus + 24), back = 0 * E(f, cutAt, T.scrape);
      const p: V3 = [lerp(lerp(HERO[0], BIRCH[0] + 0.3, u), HERO[0] + 0.3, back), 0, lerp(lerp(HERO[2], BIRCH[2] + 0.62, u), HERO[2] + 0.4, back)];
      const walking = (u > 0 && u < 1) || (back > 0 && back < 1); const fig = this.person("h", VIK, p, walking ? (back > 0 ? PI * 0.3 : -PI * 0.75) : f >= cutAt + 8 ? 0.83 : -PI * 0.8, walking ? "walk" : "stand", f * 0.5, { face: f >= cutAt ? "grin" : "frown", armR: walking ? undefined : f < cutAt ? -2.2 + 0.6 * Math.sin(f * 0.6) : -1.3 });
      if (f >= cutAt) { const h = (fig.userData.parts as { hand: THREE.Object3D }).hand; const w = new THREE.Vector3(); h.getWorldPosition(w); this.fungusH.position.set(w.x, w.y + 0.02, w.z); this.fungusH.rotation.y = fig.rotation.y; } return; }
    if (f < T.nest) { const ph = f < T.lands - 30 && f >= T.pound ? Math.sin(((f - T.pound - 6) / 11) * PI * 2) : 0;
      this.person("h", VIK, [HERO[0] + 0.32, 0, HERO[2] + 0.05], 0.15, "kneel", f * 0.3, { face: f >= T.glows && f < T.notfire ? "grin" : f >= T.notfire ? "frown" : "frown", armR: f < T.pound ? -0.9 + 0.15 * Math.sin(f * 0.8) : f < T.lands - 30 ? -1.0 - 0.5 * ph : -1.4, armL: -0.9, pitch: 0.45 }); return; }
    if (f < T.smoke) { this.person("h", VIK, hp, 0, "kneel", f * 0.3, { face: f >= T.nest + 50 ? "o" : "frown", armR: -1.75, armL: -1.75, pitch: 0.05 }); return; }
    if (f < T.sleep) { this.person("h", VIK, hp, 0, f >= T.flames ? "sit" : "kneel", f * 0.3, { face: f >= T.flames ? "grin" : "o", armR: f >= T.flames && f < T.frost ? -1.2 : undefined, armL: f >= T.flames && f < T.frost ? -1.2 : undefined }); return; }
    this.seat.visible = true; const fig = this.person("h", VIK, [-1.05, 0, -0.35], PI / 2 - 0.25, "sit", 0, { face: "calm" });
    const P2 = fig.userData.parts as { eyes: THREE.Object3D[]; head: THREE.Object3D }; P2.eyes.forEach((e) => (e.scale.y = 0.15)); P2.head.rotation.x = 0.35 + 0.08 * Math.sin(f * 0.06);
    if ((f - T.sleep) % 70 < 40) this.puffs.column(f, { at: [-0.75, 1.3, -0.3], t0: T.sleep + Math.floor((f - T.sleep) / 70) * 70, t1: T.sleep + Math.floor((f - T.sleep) / 70) * 70 + 6, k: 5, life: 34, rise: 0.4, spread: 0.2, size: [0.04, 0.2], col: "#ffffff", op: 0.35, seed: 71 });
  }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 14, 7, c[2] - 10); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.0024); }
}
void hash;
