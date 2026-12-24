// History Reloaded "Winter comes in a week. You only have sticks" (fish weir), toon look of hr_fire_fungus.
// No food stored -> spear jab misses (fail) -> hands, the fish slips out (fail) -> fish swim downstream every morning ->
// two stake fences in a V -> a woven basket with a narrow funnel mouth at the tip -> fish follow the fences into the basket,
// cannot find the way out -> at dawn the basket is too full to lift -> hundreds of fish smoked and dried -> the family eats all winter.
import * as THREE from "three";
import words from "../../../data/hr_fish_weir_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const FWW = words.words as Word[];
export const FW_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(FWW, FW_FRAMES);
export const T = {
  river: s(1), jab: s(2), splash: s(3), gone: s(4), grab: s(5), slips: s(6), think: s(7), down: s(8), drive: s(9), tip: s(10), follow: s(11), noout: s(12),
  dawn: s(13), smoked: s(14), eat: s(15), end: FW_FRAMES,
};
const OPEN = 40;
export const FW_FAILS = () => [T.gone + 4, T.slips + 6];
export const FW_KEYS = ["winter", "week", "nothing", "eat", "river", "fish", "sticks", "jab", "splash", "gone", "hands", "slips", "downstream", "fences", "V", "basket",
  "narrow", "mouth", "follow", "slide", "can't", "out", "dawn", "full", "lift", "hundreds", "smoked", "dried", "winter"];
export const fwTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: 8, b: OPEN + 20, text: "WINTER IN 7 DAYS", col: "#ffd21e", size: 78, stamp: true },
  { a: T.drive + 30, b: T.tip, text: "FISH WEIR", col: "#ffd21e", size: 84, stamp: true },
  { a: T.smoked + 10, b: T.end, text: "HUNDREDS OF FISH", col: "#ffd21e", size: 78, stamp: true },
];

// ---------------- layout: the river runs along x, flowing to +x; water surface y=0, bed y=-0.6 for |z|<1.7 ----------------
const BED = -0.6, BANK = 0.3, XS = -4.6, XT = 0.85, ZS = 1.75, MOUTH = 0.46, BL = 1.9; // fence start x, tip x, fence half width at start, basket mouth radius, basket length
const CAMP: V3 = [2.6, BANK, 4.3], RACK: V3 = [4.2, BANK, 4.0];
const fenceHalf = (x: number) => lerp(ZS, MOUTH + 0.02, cl((x - XS) / (XT - XS)));

// ---------------- camera ----------------
type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.6, 1.5, 8.6], [2.4, 1.0, 4.0], 48, [1.7, 1.4, 8.0], [2.4, 1.0, 4.0], 46),      // 1. the family, the empty drying rack, first snow
  sh(T.river, [-4.2, 0.9, 3.4], [-1.2, -0.1, 0.2], 46),                                   // 2. the river full of fish, a bundle of sticks
  sh(T.jab, [-0.6, 1.0, -2.4], [-2.0, 0.3, 1.3], 46),                                      // 3. jab
  sh(T.gone, [-0.7, 1.1, -2.7], [-2.0, 0.4, 1.2], 44),                                   // 4. splash, the fish is gone
  sh(T.grab, [-0.7, 1.0, -2.2], [-2.0, 0.2, 1.3], 46),                                     // 5. grab with the hands
  sh(T.think, [-0.9, 1.5, -0.8], [-1.4, 1.1, 2.7], 46),                                    // 6. think like the fish
  sh(T.down, [-0.96, 14, 0], [-0.9, 0, 0], 40),                                        // 7. top view: they all swim downstream
  sh(T.drive, [-3.0, 2.4, -3.2], [-1.2, 0, 0.8], 46, [-2.4, 3.0, -3.6], [-0.8, 0, 0.6], 48),  // 8. driving the stakes, the V
  sh(T.tip, [3.2, 1.2, 2.8], [1.7, -0.1, 0], 44),                                       // 9. the basket at the tip
  sh(T.follow, [-0.96, 14, 0], [-0.9, 0, 0], 40),                                      // 10. top view: fish follow the fences in
  sh(T.noout, [3.4, 0.9, 1.9], [1.8, -0.15, 0], 44),                                     // 11. they can't find the way out
  sh(T.dawn, [3.4, 1.5, -2.8], [1.7, 0.2, 0.3], 46),                                       // 12. dawn: too full to lift
  sh(T.smoked, [5.6, 1.5, 8.0], [4.0, 0.9, 4.0], 46),                                     // 13. smoked and dried
  sh(T.eat, [0.2, 1.7, 9.2], [2.6, 0.8, 4.2], 46, [0.6, 1.9, 9.8], [2.6, 0.9, 4.2], 46),  // 14. the family eats all winter
]);
export const FW_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : FW_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

// ---------------- people ----------------
const HERO: PersonOpts = MAN(3, { tunic: "#7a5a3a", legs: "#4a3a2a", hair: "#3a2a1a", beard: "#2a1a10", belt: "#2a1a10" });
const WIFE: PersonOpts = MAN(2, { tunic: "#9a6a4a", legs: "#6a4a30", hair: "#2a1a10", robe: true });
const KID: PersonOpts = MAN(5, { tunic: "#6a7a4a", legs: "#4a3a2a", hair: "#4a3020" });

// ---------------- textures ----------------
const n1 = vn(91), n2 = vn(92);
const grassFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 6, y * 6), b = n2(x * 50, y * 50), h = 0.6 * a + 0.4 * b, k = 0.8 + 0.3 * h; return [168 * k, 150 * k, 96 * k, h]; };

const NF = 44;
export class FishStage extends HRStage {
  focus = 4; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  fireL = new THREE.PointLight("#ff9a30", 0, 7, 1.3);
  water!: THREE.Mesh; fish: THREE.Group[] = []; stakes: { m: THREE.Mesh; t: number; p: V3 }[] = []; basket!: THREE.Group; bRings: THREE.Object3D[] = []; rack!: THREE.Group; rackFish: THREE.Object3D[] = [];
  flames: THREE.Mesh[] = []; bundle!: THREE.Group; rails: { m: THREE.Mesh; sd: number }[] = []; snowOn = 0;

  constructor() {
    super({ skyTop: "#6a8ab8", skyHor: "#e8d8c0", sun: [-20, 8, -10], shadow: 18, sunI: 2.1 });
    this.sun.color.set("#ffe0b8"); this.hemi.intensity = 1.2; this.base.hemi = 1.2; this.scene.add(this.fireL);
    const Rt = this.root;
    const gr = texPair("fwgrass", 512, grassFn, [40, 40], 2.5); { const c = gr.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; void hatch; void c; /* no ink hatch on the ground: read as moire */ } gr.map.needsUpdate = true; }
    // ground: banks at y=BANK, a channel down to the bed for |z|<1.7 (smooth sides)
    { const g = new THREE.PlaneGeometry(300, 300, 300, 120); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute, b = vn(94);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), az = Math.abs(z), k = cl((az - 1.7) / 0.9), sm = k * k * (3 - 2 * k);
        p.setY(i, lerp(BED, BANK, sm) + (az > 2.6 ? 0.25 * (b(x * 0.15, z * 0.15) - 0.5) * cl((az - 4) / 6) : 0) + Math.max(0, (az - 40) * 0.2)); }
      g.computeVertexNormals(); const m = mesh(g, new THREE.MeshStandardMaterial({ map: gr.map, normalMap: gr.normal, roughness: 1 }), [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    // river bed (pebbly, darker) just above the channel floor
    { const m = mesh(new THREE.PlaneGeometry(300, 3.2), new THREE.MeshStandardMaterial({ color: "#6a6a5a", roughness: 1 }), [0, BED + 0.01, 0], false); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; m.receiveShadow = true; Rt.add(m);
      for (let i = 0; i < 160; i++) { const x = -30 + 60 * hash(i * 1.3), z = -1.5 + 3.0 * hash(i * 2.7); const st = mesh(new THREE.DodecahedronGeometry(0.06 + 0.06 * hash(i), 0), M(i % 3 ? "#8a8676" : "#a09a88", 1), [x, BED + 0.02, z], false); st.scale.y = 0.5; st.userData.noInk = true; Rt.add(st); } }
    // water: one clear blue surface (no other transparent volume anywhere)
    this.water = mesh(new THREE.PlaneGeometry(300, 5.4), new THREE.MeshStandardMaterial({ color: "#2a74c8", roughness: 0.6, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false }), [0, 0, 0], false);
    this.water.rotation.x = -Math.PI / 2; this.water.userData.toon = true; this.water.renderOrder = 5; Rt.add(this.water);
    // bare birches, pines, a far hill line, clouds
    const barkM = M("#e8e4da", 0.9), pineM = M("#2a4a32", 0.9);
    const tree = (x: number, z: number, h: number, i: number) => { if (i % 2) { Rt.add(mesh(cyl(0.1, 0.15, h, 8), barkM, [x, BANK + h / 2, z])); for (let k = 0; k < 4; k++) { const b2 = mesh(cyl(0.02, 0.035, 1.3, 5), M("#4a3a2a"), [x + 0.45 * Math.cos(k * 2 + i), BANK + h * (0.6 + 0.08 * k), z + 0.45 * Math.sin(k * 2 + i)]); b2.rotation.set(0.9 * Math.sin(k * 2 + i), 0, 0.9 * Math.cos(k * 2 + i)); Rt.add(b2); } }
      else { Rt.add(mesh(cyl(0.1, 0.14, h * 0.3, 8), M("#5a3a22"), [x, BANK + h * 0.15, z])); for (let k = 0; k < 4; k++) Rt.add(mesh(new THREE.ConeGeometry((1.2 - 0.25 * k) * h / 6, h * 0.3, 9), pineM, [x, BANK + h * (0.4 + 0.18 * k), z])); } };
    for (let i = 0; i < 90; i++) { const x = -40 + 80 * hash(i * 3.3), sd = i % 2 ? 1 : -1, z = sd * (3.2 + 18 * hash(i * 7.1) ** 1.4); if (sd > 0 && z < 7 && x > -1 && x < 7) continue; if (Math.abs(z) < 6 && Math.abs(x) < 9) continue; if (sd > 0 && z < 6.5 && Math.abs(x + 1) < 2.5) continue; tree(x, z, 5 + 4 * hash(i), i); }
    for (let i = 0; i < 6; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 91), transparent: true, depthWrite: false, fog: false, color: "#f0e0d0" }), [-150 + 60 * i, 40 + 20 * hash(i), -160], false); c.userData.toon = true; Rt.add(c); }
    // fish: silver-grey body, darker back, pink stripe, tail
    for (let i = 0; i < NF; i++) { const g = new THREE.Group(); const body = mesh(new THREE.SphereGeometry(0.1, 12, 8), M("#d8e2ea", 0.4), [0, 0, 0]); body.scale.set(2.4, 0.8, 0.6); g.add(body);
      const back = mesh(new THREE.SphereGeometry(0.1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.4), M("#7a8a90", 0.6), [0, 0.012, 0]); back.scale.set(2.3, 0.8, 0.62); g.add(back);
      const tail = mesh(new THREE.ConeGeometry(0.07, 0.12, 4), M("#8a9aa0", 0.6), [-0.27, 0, 0]); tail.rotation.z = Math.PI / 2; tail.scale.z = 0.3; g.add(tail);
      const eye = mesh(new THREE.SphereGeometry(0.014, 6, 6), M("#101010"), [0.17, 0.02, 0.045], false); g.add(eye); g.scale.setScalar(1.1); Rt.add(g); this.fish.push(g); }
    // the stakes: two fences in a V (tip pointing downstream), driven one by one
    { const sm = M("#6a4a2e", 1), N = 20;
      for (const sd of [1, -1]) for (let k = 0; k < N; k++) { const u = k / (N - 1), x = lerp(XS, XT, u), z = sd * fenceHalf(x); const st = mesh(cyl(0.045, 0.05, 1.45, 7), sm, [x, BED + 0.7, z]); Rt.add(st);
        const cap = mesh(new THREE.CircleGeometry(0.045, 8), M("#c8a070"), [0, 0.726, 0], false); cap.rotation.x = -Math.PI / 2; st.add(cap); this.stakes.push({ m: st, t: k * 2 + (sd > 0 ? 0 : 1), p: [x, BED + 0.7, z] }); } 
      for (const sd of [1, -1]) { const x0 = XS, x1 = XT, z0 = sd * fenceHalf(x0), z1 = sd * fenceHalf(x1), L = Math.hypot(x1 - x0, z1 - z0);
        for (const y of [0.06, 0.2]) { const r = mesh(new THREE.BoxGeometry(L, 0.05, 0.03), M("#8a6a3e", 1), [(x0 + x1) / 2, y, (z0 + z1) / 2]); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); Rt.add(r); this.rails.push({ m: r, sd }); } } }
    // the basket: a woven cone along +x, a funnel mouth turned inward (open weave: rings + rods, so the fish stay visible)
    { const g = new THREE.Group(); g.position.set(XT, -0.12, 0); Rt.add(g); this.basket = g; const wm = M("#b08850", 1), R0 = MOUTH, R1 = 0.16;
      for (let k = 0; k <= 6; k++) { const u = k / 6, r = lerp(R0, R1, u), ring = mesh(new THREE.TorusGeometry(r, 0.016, 5, 22), wm, [u * BL, 0, 0]); ring.rotation.y = Math.PI / 2; g.add(ring); this.bRings.push(ring); }
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, rod = new THREE.Group(); g.add(rod);
        const p0 = new THREE.Vector3(0, R0 * Math.cos(a), R0 * Math.sin(a)), p1 = new THREE.Vector3(BL, R1 * Math.cos(a), R1 * Math.sin(a)), L = p0.distanceTo(p1), c = mesh(cyl(0.011, 0.011, L, 4), wm, [0, 0, 0]);
        c.position.copy(p0.clone().add(p1).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); rod.add(c); this.bRings.push(rod);
        // funnel: rods from the mouth rim inward to a narrow hole
        const q1 = new THREE.Vector3(0.5, 0.12 * Math.cos(a), 0.12 * Math.sin(a)), L2 = p0.distanceTo(q1), c2 = mesh(cyl(0.009, 0.009, L2, 4), wm, [0, 0, 0]);
        c2.position.copy(p0.clone().add(q1).multiplyScalar(0.5)); c2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q1.clone().sub(p0).normalize()); rod.add(c2); }
      { const cap = mesh(new THREE.CircleGeometry(R1, 12), wm, [BL, 0, 0]); cap.rotation.y = Math.PI / 2; g.add(cap); } }
    // camp: hut, fire pit, drying rack (empty -> full)
    { const g = new THREE.Group(); g.position.set(CAMP[0] - 2.4, BANK, CAMP[2] + 1.6); Rt.add(g); const hm = M("#8a6a4a", 1);
      for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, p = mesh(cyl(0.04, 0.05, 2.4, 6), hm, [0.55 * Math.cos(a), 1.0, 0.55 * Math.sin(a)]); p.rotation.set(-0.42 * Math.sin(a), 0, 0.42 * Math.cos(a)); g.add(p); }
      const c = mesh(new THREE.ConeGeometry(1.0, 1.9, 12, 1, true), M("#a8885a", 1), [0, 0.95, 0]); (c.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(c); }
    { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const st = mesh(new THREE.DodecahedronGeometry(0.11, 0), M("#7a7a80", 1), [CAMP[0] + 0.4 * Math.cos(a), BANK + 0.06, CAMP[2] + 0.4 * Math.sin(a)]); st.scale.y = 0.7; Rt.add(st); }
      for (let k = 0; k < 7; k++) { const fl = mesh(new THREE.ConeGeometry(0.08, 0.45, 7), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffd040" : "#ff8a20", emissive: k % 2 ? "#ffb020" : "#ff5a10", emissiveIntensity: 2.6 }), [CAMP[0] + 0.12 * Math.cos(k * 2.4) * (k ? 1 : 0), BANK + 0.25, CAMP[2] + 0.12 * Math.sin(k * 2.4) * (k ? 1 : 0)], false); fl.userData.noInk = true; Rt.add(fl); this.flames.push(fl); } }
    { const g = new THREE.Group(); g.position.set(...RACK); Rt.add(g); this.rack = g; const wm = M("#6a4a2e", 1);
      for (const x of [-1.0, 1.0]) for (const z of [-0.25, 0.25]) { const p = mesh(cyl(0.04, 0.05, 1.6, 6), wm, [x, 0.8, z]); p.rotation.x = z > 0 ? -0.15 : 0.15; g.add(p); }
      for (const y of [1.05, 1.45]) { const b = mesh(cyl(0.03, 0.03, 2.2, 6), wm, [0, y, 0]); b.rotation.z = Math.PI / 2; g.add(b); }
      for (let k = 0; k < 22; k++) { const row = k % 2, x = -0.9 + 1.8 * (Math.floor(k / 2) / 10), fsh = new THREE.Group(); fsh.position.set(x, row ? 1.05 : 1.45, row ? -0.08 : 0.08);
        const b = mesh(new THREE.SphereGeometry(0.09, 10, 6), M("#c8784a", 0.7), [0, -0.2, 0]); b.scale.set(0.6, 2.4, 0.3); fsh.add(b); const t = mesh(new THREE.ConeGeometry(0.06, 0.1, 4), M("#8a5030", 0.7), [0, -0.44, 0]); t.rotation.z = Math.PI; t.scale.z = 0.3; fsh.add(t); g.add(fsh); this.rackFish.push(fsh); } }
    // the bundle of sticks on the bank (what he has)
    { const g = new THREE.Group(); g.position.set(0.4, BANK + 0.08, 3.0); Rt.add(g); this.bundle = g; for (let k = 0; k < 9; k++) { const st = mesh(cyl(0.035, 0.035, 1.5, 6), M("#7a5636", 1), [0, 0.035 + 0.06 * (k % 3), -0.12 + 0.06 * Math.floor(k / 3)]); st.rotation.z = Math.PI / 2 + 0.05 * (hash(k) - 0.5); g.add(st); } }
    this.toon.apply(this.scene);
  }

  /** fish i at frame f: free downstream loop before the weir, guided into the basket after */
  fishAt(i: number, f: number): { p: V3; yaw: number; vis: boolean } {
    const wig = Math.sin(f * 0.35 + i * 1.7);
    const lane = -1.4 + 2.8 * hash(i * 4.1), depth = -0.07 - 0.06 * hash(i * 2.3);
    if (f < T.follow) { // free: drifting downstream in loops (scattered on the gone/slips beats near the hero)
      const x = -9 + ((f * 0.035 + 18 * hash(i * 1.9)) % 18), scat = f >= T.splash && f < T.grab + 20 ? 1 : 0;
      const dx = x + 2.0, dz = lane - 1.0, d = Math.hypot(dx, dz), push = scat * Math.max(0, 1.6 - d) * 1.2;
      return { p: [x + (push * dx) / (d + 1e-3), depth, cl(lane + (push * dz) / (d + 1e-3) + 0.05 * wig, -1.5, 1.5)], yaw: 0.15 * wig, vis: true }; }
    // guided: fish i starts upstream at its own time and swims down; the fences squeeze it to the tip, then it sits in the basket
    const t0 = T.follow - 70 + i * 4.2, x = -7.5 + (f - t0) * 0.07;
    if (f >= T.dawn) return this.inBasket(i, f);
    if (x < XS) return { p: [x, depth, lane + 0.05 * wig], yaw: 0.15 * wig, vis: true };
    if (x < XT + 0.2) { const w = fenceHalf(x) - 0.12; return { p: [x, depth * (1 - 0.5 * cl((x - XS) / (XT - XS))), cl(lane * (w / 1.5), -w, w) + 0.04 * wig], yaw: 0.15 * wig, vis: true }; }
    return this.inBasket(i, f);
  }
  inBasket(i: number, f: number): { p: V3; yaw: number; vis: boolean } {
    const u = 0.3 + 0.55 * ((i * 0.618) % 1), r = (lerp(MOUTH, 0.16, u) - 0.1) * 0.85, a = i * 2.4, wig = Math.sin(f * 0.3 + i);
    const b = this.basket.position; return { p: [b.x + u * BL + 0.03 * wig, b.y + r * 0.8 * Math.cos(a), b.z + r * 0.8 * Math.sin(a)], yaw: Math.PI + 0.4 * wig, vis: true };
  }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    // light: grey-gold autumn day -> night -> dawn (orange) -> day -> winter evening
    const nightK = 0, dawnK = f >= T.dawn && f < T.smoked ? 1 - E(f, T.dawn + 30, T.smoked) : 0, eveK = E(f, T.eat - 10, T.eat + 30);
    const top = new THREE.Color("#6a8ab8").lerp(new THREE.Color("#ffb070"), dawnK * 0.6).lerp(new THREE.Color("#3a4a6a"), Math.max(nightK, eveK * 0.7));
    const hor = new THREE.Color("#e8d8c0").lerp(new THREE.Color("#ff9a50"), dawnK).lerp(new THREE.Color("#8a8aa8"), Math.max(nightK, eveK * 0.7));
    this.skyMat.uniforms.top.value.copy(top); this.skyMat.uniforms.hor.value.copy(hor); this.sun.intensity = lerp(2.1, 0.6, Math.max(nightK, eveK * 0.6)); this.sun.color.set(dawnK > 0.3 ? "#ffb070" : "#ffe0b8");
    if (this.scene.fog) (this.scene.fog as THREE.Fog).color.copy(hor);
    // snow: a few flakes at the open, falling at the end
    const snow = Math.max(1 - E(f, OPEN, OPEN + 30), eveK); if (snow > 0.02) { const c = camAt(f).c; this.puffs.column(f, { at: [c[0], c[1] + 3, c[2]], t0: 0, k: Math.round(90 * snow), life: 60, rise: -4, spread: 9, size: [0.05, 0.05], col: "#ffffff", op: 0.95 * snow, seed: 7, drift: [0.8, 0, 0.3] }); }
    // water shimmer
    (this.water.material as THREE.MeshStandardMaterial).color.set(new THREE.Color("#2a74c8").lerp(new THREE.Color("#ff9a60"), dawnK * 0.35).lerp(new THREE.Color("#2a3a5a"), nightK));
    // ---- fish ----
    this.fish.forEach((g, i) => { const q = this.fishAt(i, f); let vis = q.vis; if (f < T.follow && i >= 18) vis = false; g.visible = vis; if (!vis) return; g.position.set(...q.p); g.rotation.set(0, q.yaw, 0); g.scale.setScalar(Math.abs(q.yaw) > 1 ? 0.8 : 1.1); });
    // ---- the jab: splash, the fish darts away; the grab: one fish slips out of his hands and arcs back ----
    if (f >= T.splash && f < T.splash + 16) this.impact(f, "spl", T.splash, [-2.0, 0.02, 1.0], "#e8f4ff", 0.9);
    if (f >= T.splash && f < T.splash + 30) this.puffs.column(f, { at: [-2.0, 0.05, 1.0], t0: T.splash, t1: T.splash + 6, k: 30, life: 20, rise: 0.6, spread: 0.7, size: [0.06, 0.04], col: "#ffffff", op: 1, seed: 13 });
    { const jumpF = this.fish[0], u = E(f, T.slips, T.slips + 22); if (f >= T.slips - 14 && f < T.slips + 22) { jumpF.visible = true;
        jumpF.position.set(-2.0 + 0.9 * u, f < T.slips ? 0.55 : 0.55 + 0.6 * Math.sin(PI * u) - 0.7 * u * u, 1.0 - 0.4 * u); jumpF.rotation.set(0, 0, f < T.slips ? 0.3 * Math.sin(f * 1.3) : -2.4 * u); }
      if (f >= T.slips + 20 && f < T.slips + 34) this.impact(f, "spl2", T.slips + 20, [-1.15, 0.02, 0.6], "#e8f4ff", 0.6); }
    // ---- stakes: driven one by one, the V grows from the bank side to the tip ----
    { const t0 = T.drive + 12, span = T.tip - 8 - t0, n = this.stakes.length / 2;
      this.stakes.forEach((s0) => { const ti = t0 + (s0.t / (2 * n)) * span, u = E(f, ti, ti + 6); s0.m.visible = f >= ti; s0.m.position.set(s0.p[0], s0.p[1] + 0.9 * (1 - u), s0.p[2]);
        if (f >= ti + 6 && f < ti + 14 && f < T.tip + 10) this.impact(f, "st" + s0.t + s0.p[2], ti + 6, [s0.p[0], 0.02, s0.p[2]], "#e8f4ff", 0.35); }); }
    this.rails.forEach((r) => (r.m.visible = f >= T.tip - 8));
    // ---- the basket: woven at the tip ring by ring; at dawn he tries to lift it ----
    { const t0 = T.tip + 10, N = this.bRings.length; this.basket.visible = f >= t0; this.bRings.forEach((r, k) => { const u = E(f, t0 + (k / N) * 60, t0 + (k / N) * 60 + 8); r.visible = u > 0.01; r.scale.setScalar(Math.max(1e-3, u)); });
      const lift = f >= T.dawn + 20 && f < T.smoked ? 0.1 + 0.06 * Math.sin(f * 0.9) : 0; this.basket.position.y = -0.12 + lift; this.basket.rotation.z = lift * 0.6; }
    // ---- the flow arrows on the top-view beats ----
    if (f >= T.down + 6 && f < T.drive) { const a = E(f, T.down + 6, T.down + 16); this.labels.push({ t: "DOWNSTREAM ↑", col: "#2a7aff", p: [-2.6, 0.2, 0], a }); }
    // ---- camp: rack fills with fish, fire burns for the smoking and at the end ----
    this.rack.visible = true; { const full = E(f, T.smoked - 6, T.smoked + 30); this.rackFish.forEach((r, k) => { r.visible = f >= T.smoked - 6 && k < full * this.rackFish.length; r.rotation.z = 0.05 * Math.sin(f * 0.1 + k); }); }
    { const fl = f < T.river ? 0 : f >= T.smoked - 10 ? E(f, T.smoked - 10, T.smoked + 6) : 0; this.flames.forEach((m, k) => { m.visible = fl > 0.01; const h = fl * (0.8 + 0.35 * Math.sin(f * 0.55 + k * 1.7)) * (k ? 0.75 : 1.2); m.scale.set(1, Math.max(1e-3, h), 1); m.position.y = BANK + 0.05 + 0.22 * h; });
      this.fireL.position.set(CAMP[0], BANK + 0.8, CAMP[2]); this.fireL.intensity = fl * (5 + Math.sin(f * 0.7)) * (1 + eveK);
      if (fl > 0.05) { this.puffs.column(f, { at: [CAMP[0], BANK + 0.8, CAMP[2]], t0: T.smoked - 10, k: 14, life: 60, rise: 1.6, spread: 0.6, size: [0.15, 0.7], col: "#a8a8b0", op: 0.45, seed: 43, drift: [1.4, 0, -0.3] });
        this.glowP.column(f, { at: [CAMP[0], BANK + 0.35, CAMP[2]], t0: T.smoked - 10, k: 10, life: 22, rise: 1.2, spread: 0.3, size: [0.04, 0.015], col: "#ffb040", op: 1, seed: 41 }); } }
    this.bundle.visible = f < T.drive + 12;
    this.people(f);
    this.toon.apply(this.root);
    this.finish();
    return cam;
  }

  people(f: number) {
    const PI = Math.PI, fam = (face: string, sitting = false) => { this.act("w", WIFE, [CAMP[0] - 0.7, BANK, CAMP[2] + 0.5], 0.3, sitting ? "sit" : "stand", f * 0.3, { face }); this.act("k", KID, [CAMP[0] - 0.2, BANK, CAMP[2] + 0.8], 0.1, sitting ? "sit" : "stand", f * 0.3 + 2, { face }); };
    const big = (k: string) => { const fig = this.root.getObjectByName(k); void fig; };
    void big;
    if (f < T.river) { fam("frown"); this.act("h", HERO, [CAMP[0] + 0.4, BANK, CAMP[2] + 0.2], -0.2, "stand", f * 0.3, { face: "frown" }); return; }
    if (f < T.jab) { this.act("h", HERO, [-1.0, BANK, 3.2], PI, "stand", f * 0.3, { face: "frown" }); return; }
    if (f < T.grab) { const ph = ((f - T.jab) % 22) / 22, jab = f < T.splash + 6 ? Math.max(0, Math.sin(ph * PI * 2)) : 0;
      this.act("h", HERO, [-2.0, BED + 0.02, 1.55], PI, "stand", f * 0.3, { face: f >= T.gone ? "o" : "frown", held: "spear", armR: -0.9 + 0.9 * jab, pitch: 0.25 + 0.2 * jab }); return; }
    if (f < T.think) { this.act("h", HERO, [-2.0, BED + 0.02, 1.55], PI, "stir", f * 0.4, { face: f >= T.slips ? "o" : "frown", pitch: 0.45, armR: f >= T.slips - 14 && f < T.slips + 4 ? -1.6 : undefined, armL: f >= T.slips - 14 && f < T.slips + 4 ? -1.6 : undefined }); return; }
    if (f < T.drive) { this.act("h", HERO, [-1.4, BANK, f < T.down ? 2.7 : 4.2], PI, f < T.down ? "point" : "stand", f * 0.3, { face: "grin" }); return; }
    if (f < T.tip) { // wading along the growing fence, hammering the stakes in
      const t0 = T.drive + 12, span = T.tip - 8 - t0, n = this.stakes.length / 2, k = cl((f - t0) / span) * (n - 1), x = lerp(XS, XT, k / (n - 1)) - 0.3, z = fenceHalf(x) + 0.45, ph = Math.sin(f * 0.9);
      this.act("h", HERO, [x, BED + 0.02, z], PI * 0.9, "dig", f * 0.45, { face: "grin", held: "axe", armR: -2.0 + 0.8 * ph }); return; }
    if (f < T.follow) { this.act("h", HERO, [XT + 0.9, BED + 0.02, -0.85], 0.2, "stir", f * 0.4, { face: "grin", pitch: 0.4 }); return; }
    if (f < T.dawn) { this.act("h", HERO, [0.6, BANK, f < T.noout ? 4.2 : 2.7], PI, f >= T.noout ? "point" : "stand", f * 0.3, { face: "grin" }); return; }
    if (f < T.smoked) { this.act("h", HERO, [XT + 0.9, BED + 0.02, 0.85], PI * 0.95, f >= T.dawn + 20 ? "dig" : "stand", f * 0.6, { face: f >= T.dawn + 20 ? "o" : "grin", pitch: 0.3, armR: -1.3, armL: -1.3 }); return; }
    if (f < T.eat) { fam("grin"); this.act("h", HERO, [RACK[0] - 1.4, BANK, RACK[2] + 0.8], 0.6, "point", f * 0.3, { face: "grin" }); return; }
    fam("grin", true); this.act("h", HERO, [CAMP[0] + 0.7, BANK, CAMP[2] + 0.5], -0.5, "sit", f * 0.3, { face: "grin", held: "basket" });
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 10, 18, c[2] - 8); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
void hash;
