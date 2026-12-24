// History Reloaded "You fall through the ice. You only have two nails" (ice claws), toon look of hr_fire_fungus.
// Through the ice, ten minutes -> grab the edge: it breaks off (fail) -> kick up: too slippery (fail) -> the two handles with nails on a cord
// round the neck -> one in each hand -> turn back the way you came -> kick flat, stab, left right left -> slide out on the belly -> roll away -> alive.
import * as THREE from "three";
import words from "../../../data/hr_ice_claws_words.json";
import { M, cyl, sents, mixO, O, E, cl, lerp, mesh, hash, V3, Cam, Word, MAN } from "./buildkit";
import { HRStage, PersonOpts } from "./hrkit";
import { texPair, vn } from "./bearbuild";
import { Toon, hatch, cloudTex } from "./toonkit";
import { DofPass, PO } from "./dofpass";

export const ICW = words.words as Word[];
export const IC_FRAMES = Math.ceil(words.duration * 30);
const { s } = sents(ICW, IC_FRAMES);
export const T = { nails: s(1), grab: s(2), breaks: s(3), kick: s(4), slip: s(5), carved: s(6), claws: s(7), turn: s(8), flat: s(9), stab: s(10), lrl: s(11), slide: s(12), roll: s(13), alive: s(14), end: IC_FRAMES };
const FALL = 18, R = 0.8;
export const IC_FAILS = () => [T.breaks + 4, T.slip + 4];
export const IC_KEYS = ["fall", "ice", "ten", "minutes", "arms", "nails", "grab", "edge", "breaks", "kick", "slippery", "grip", "morning", "carved", "handles", "nail", "cord", "neck",
  "hand", "turn", "came", "legs", "flat", "swimming", "stab", "Left", "right", "slide", "belly", "roll", "hole", "never", "stand", "alive"];
export const icTags = (): { a: number; b: number; text: string; col: string; size: number; stamp: boolean }[] => [
  { a: FALL + 6, b: T.nails + 10, text: "10 MINUTES", col: "#ff4a3a", size: 90, stamp: true },
  { a: T.carved + 10, b: T.turn, text: "ICE CLAWS", col: "#ffd21e", size: 88, stamp: true },
  { a: T.alive + 10, b: T.end, text: "OUT ALIVE", col: "#ffd21e", size: 86, stamp: true },
];

type Shot = { t: number; a: O; b: O };
const sh = (t: number, pos: V3, look: V3, fov = 46, pos2?: V3, look2?: V3, fov2 = fov): Shot => {
  const p2: V3 = pos2 ?? [lerp(pos[0], look[0], 0.07), lerp(pos[1], look[1], 0.07), lerp(pos[2], look[2], 0.07)];
  return { t, a: PO(pos, look, fov), b: PO(p2, look2 ?? look, fov2) }; };
let SHOTS: Shot[] | null = null;
export const shots = (): Shot[] => SHOTS ?? (SHOTS = [
  sh(0, [1.3, 1.7, -3.4], [0, 0.6, 0], 46, [1.1, 1.3, -2.8], [0, 0.3, 0], 46),   // 1. walking on the ice, falls through
  sh(T.nails, [0.45, 0.75, -1.5], [0, 0.15, 0], 40),                              // 2. the two nails on the cord
  sh(T.grab, [1.5, 1.1, -2.5], [0, 0.1, -0.5], 46),                               // 3. grabs the edge
  sh(T.breaks, [1.0, 0.8, -2.1], [0, 0.05, -0.6], 42),                            // 4. it breaks off
  sh(T.kick, [2.7, 1.0, -0.6], [0, 0.2, -0.4], 46),                               // 5. kicks up
  sh(T.slip, [1.2, 0.7, -2.0], [0, 0.1, -0.6], 44),                               // 6. too slippery
  sh(T.carved, [0.4, 0.6, -1.3], [0, 0.2, 0], 38),                                // 7. the claws, close
  sh(T.claws, [0.9, 0.9, -1.9], [0, 0.25, 0], 44),                                // 8. one in each hand
  sh(T.turn, [0.2, 4.8, -4.0], [0, 0, 2.0], 50),                                  // 9. aerial: the way he came, the shore
  sh(T.flat, [2.9, 1.0, 0.6], [0, 0, 0.2], 46),                                   // 10. kicks flat
  sh(T.stab, [1.3, 1.3, 3.6], [0, 0.1, 0.6], 44),                                 // 11. stabs the nails in (front)
  sh(T.lrl, [0.9, 1.0, 2.8], [0, 0.1, 0.8], 42),                                // 12. left, right, left (close)
  sh(T.slide, [3.0, 1.1, 1.4], [0, 0.1, 0.9], 46),                                // 13. slides out
  sh(T.roll, [2.2, 3.2, 3.8], [0.9, 0, 1.2], 46),                                 // 14. rolls away (high)
  sh(T.alive, [3.4, 1.5, 3.8], [1.4, 0.5, 1.2], 46, [3.9, 1.8, 4.6], [1.2, 0.4, 1.0], 46), // 15. alive
]);
export const IC_CUTS = () => shots().map((x) => x.t).filter((t) => t > 0);
const camAt = (f: number): O => { const S = shots(); let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
  const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : IC_FRAMES, u = cl((f - q.t) / Math.max(1, t1 - q.t)); return mixO(q.a, q.b, u * u * (3 - 2 * u)); };

const HERO: PersonOpts = MAN(4, { tunic: "#c84a3a", legs: "#3a3a4a", hat: "hood", hatCol: "#2a4a8a", beard: "#5a3a20", belt: "#2a2a2a" });

const n1 = vn(141), n2 = vn(142);
const iceFn = (x: number, y: number): [number, number, number, number] => { const a = n1(x * 4, y * 4), b = n2(x * 30, y * 30), h = 0.6 * a + 0.4 * b, k = 0.86 + 0.16 * h; return [205 * k, 228 * k, 248 * k, h]; };

export class IceStage extends HRStage {
  focus = 4; toon = new Toon(3.5); dof = new DofPass(); frameF = 0;
  cover!: THREE.Mesh; water!: THREE.Mesh; slab!: THREE.Mesh; claws: THREE.Group[] = []; cord!: THREE.Mesh; marks: THREE.Mesh[] = []; trail!: THREE.Mesh;

  constructor() {
    super({ skyTop: "#6a9ae0", skyHor: "#e8f0ff", sun: [-20, 10, -10], shadow: 14, sunI: 2.2 });
    this.sun.color.set("#fff4e8"); this.hemi.color.set("#d8e4ff"); this.hemi.intensity = 1.25; this.base.hemi = 1.25;
    const Rt = this.root;
    const ic = texPair("icclaw", 512, iceFn, [24, 24], 2); { const c = ic.map.image as HTMLCanvasElement; if (!c.dataset.ink) { c.dataset.ink = "1"; hatch(c.getContext("2d")!, 512, 512, 143, 0.7, "rgba(60,100,170,0.4)"); } ic.map.needsUpdate = true; }
    const iceM = new THREE.MeshStandardMaterial({ map: ic.map, normalMap: ic.normal, roughness: 0.25, metalness: 0.05 });
    { const g = new THREE.RingGeometry(R, 120, 64, 8); g.rotateX(-Math.PI / 2); const m = mesh(g, iceM, [0, 0, 0], false); m.receiveShadow = true; m.userData.noInk = true; Rt.add(m); }
    { const w = mesh(new THREE.CylinderGeometry(R, R, 0.14, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#9ad0f0", roughness: 0.2, side: THREE.BackSide }), [0, -0.07, 0], false); Rt.add(w); }
    this.water = mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ color: "#123a6a", roughness: 0.1, transparent: true, opacity: 0.94 }), [0, -0.06, 0], false); this.water.rotation.x = -Math.PI / 2; this.water.userData.noInk = true; Rt.add(this.water);
    this.cover = mesh(new THREE.CircleGeometry(R, 40), iceM, [0, 0.001, 0], false); this.cover.rotation.x = -Math.PI / 2; this.cover.userData.noInk = true; Rt.add(this.cover);
    this.slab = mesh(new THREE.BoxGeometry(0.5, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: "#cfe6f8", roughness: 0.2 }), [0, -0.05, -R + 0.08]); Rt.add(this.slab);
    // cracks radiating from the hole
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + hash(i) * 0.5, L = 0.6 + 1.2 * hash(i * 3.1); const c = mesh(new THREE.PlaneGeometry(0.025, L), M("#3a6aa0", 1), [Math.cos(a) * (R + L / 2), 0.004, Math.sin(a) * (R + L / 2)], false); c.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2); c.userData.noInk = true; Rt.add(c); this.marks.push(c); }
    // the shore he came from (+z), forest and a cabin; far shore behind (-z)
    const pineM = M("#2a5a3a", 0.9), pineS = M("#f4f8ff", 1);
    const pine = (x: number, z: number, h: number) => { Rt.add(mesh(cyl(0.12, 0.16, h * 0.3, 8), M("#5a3a22"), [x, h * 0.15 + 0.4, z]));
      for (let k = 0; k < 4; k++) { const r = (1.3 - 0.27 * k) * h / 6, y = h * (0.25 + 0.18 * k) + 0.4; Rt.add(mesh(new THREE.ConeGeometry(r, h * 0.3, 9), pineM, [x, y + h * 0.15, z])); Rt.add(mesh(new THREE.ConeGeometry(r * 0.75, h * 0.12, 9), pineS, [x, y + h * 0.27, z])); } };
    for (const zs of [14, -30]) { const bank = mesh(new THREE.SphereGeometry(1, 32, 12), M("#f2f6ff", 1), [0, -2.6, zs + Math.sign(zs) * 6]); bank.scale.set(80, 3.2, 8); Rt.add(bank);
      for (let i = 0; i < 40; i++) pine(-40 + 80 * hash(i * 1.7 + zs), zs + Math.sign(zs) * (1.5 + 8 * hash(i * 2.9)), 5 + 4 * hash(i * 5.3 + zs)); }
    { const g = new THREE.Group(); g.position.set(-3, 0.4, 16.5); Rt.add(g); g.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 2.0), M("#7a4a2a", 1), [0, 0.8, 0]));
      const roof = mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 3), M("#f4f8ff", 1), [0, 1.9, 0]); roof.rotation.set(0, 0, Math.PI / 2); roof.scale.set(0.6, 1, 1); g.add(roof); g.add(mesh(new THREE.BoxGeometry(0.5, 0.9, 0.05), M("#3a2414"), [0.4, 0.45, -1.02])); }
    for (let i = 0; i < 6; i++) { const c = mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: cloudTex(i + 141), transparent: true, depthWrite: false, fog: false }), [-150 + 60 * i, 40 + 20 * hash(i), 160 * (i % 2 ? 1 : -1)], false); c.userData.toon = true; if (i % 2) c.rotation.y = Math.PI; Rt.add(c); }
    // fishing gear left on the ice: a little hole, a stool, a bucket, a rod
    Rt.add(mesh(new THREE.CircleGeometry(0.12, 16), M("#123a6a"), [-1.8, 0.003, 2.2], false).rotateX(-Math.PI / 2));
    Rt.add(mesh(cyl(0.16, 0.13, 0.26, 12), M("#8a8a90", 0.4, 0.6), [-1.4, 0.13, 2.6])); Rt.add(mesh(cyl(0.2, 0.2, 0.06, 12), M("#7a4a2a"), [-2.3, 0.35, 2.5]));
    for (const [x, z] of [[-2.2, 2.4], [-2.4, 2.4], [-2.3, 2.62]] as [number, number][]) Rt.add(mesh(cyl(0.02, 0.02, 0.34, 6), M("#5a3a22"), [x, 0.17, z]));
    { const rod = mesh(cyl(0.012, 0.015, 0.9, 6), M("#3a2a1a"), [-1.9, 0.3, 2.4]); rod.rotation.x = 1.1; Rt.add(rod); }
    // nail marks + wet trail on the ice
    this.trail = mesh(new THREE.PlaneGeometry(0.6, 1), new THREE.MeshStandardMaterial({ color: "#4a7ab0", transparent: true, opacity: 0.35, roughness: 0.05 }), [0, 0.003, 0], false); this.trail.rotation.x = -Math.PI / 2; this.trail.userData.noInk = true; Rt.add(this.trail);
    for (let i = 0; i < 10; i++) { const m = mesh(new THREE.CircleGeometry(0.025, 8), M("#2a4a7a"), [0, 0.005, 0], false); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; Rt.add(m); this.marks.push(m); }
    // the claws: a wooden handle with a nail; cord round the neck
    for (let k = 0; k < 2; k++) { const g = new THREE.Group(); const h = mesh(cyl(0.03, 0.03, 0.15, 10), M("#c8945a", 0.9), [0, 0, 0]); h.rotation.z = Math.PI / 2; g.add(h);
      const n = mesh(new THREE.ConeGeometry(0.012, 0.09, 6), M("#b8bcc8", 0.25, 0.9), [0, 0, 0.06]); n.rotation.x = Math.PI / 2; g.add(n); g.add(mesh(cyl(0.006, 0.006, 0.02, 6), M("#b8bcc8", 0.25, 0.9), [0, 0, 0.02])); this.claws.push(g); }
    this.cord = mesh(new THREE.TorusGeometry(0.16, 0.008, 5, 24), M("#e8d8b0", 1), [0, 0, 0]);
    this.toon.apply(this.scene);
  }

  pose(f: number): Cam {
    this.reset(); this.frameF = f; const PI = Math.PI;
    const cam = this.cam(camAt(f));
    const open = f >= FALL; this.cover.visible = !open; this.water.visible = open;
    this.marks.slice(0, 9).forEach((m, i) => { m.visible = f >= FALL - 12 + i; });
    if (f >= FALL && f < FALL + 20) this.puffs.column(f, { at: [0, 0.1, 0], t0: FALL, t1: FALL + 5, k: 28, life: 18, rise: 2.2, spread: 1.4, size: [0.08, 0.3], col: "#e8f6ff", op: 0.85, seed: 3 });
    // the edge slab: there, then breaks off and sinks
    { const br = E(f, T.breaks + 4, T.breaks + 18); this.slab.visible = open && f < T.kick; this.slab.position.set(0, -0.05 - 0.4 * br, -R + 0.08 + 0.2 * br); this.slab.rotation.x = 1.1 * br; }
    if (f >= T.breaks + 4 && f < T.breaks + 18) this.impact(f, "brk", T.breaks + 4, [0, 0.05, -R], "#ffffff", 0.7);
    if (f >= T.slip + 4 && f < T.slip + 18) this.impact(f, "slp", T.slip + 4, [0, 0.05, -R], "#ffffff", 0.5);
    // ---- hero ----
    const P0 = this.people(f);
    // claws: on the chest (cord), then in the hands
    const P = P0.userData.parts as Record<string, THREE.Object3D>; const inHand = f >= T.claws + 8;
    const hands = [P.elbL, P.elbR].map((e) => e.children.find((c) => c.type === "Group" && c.position.y < -0.2) as THREE.Object3D);
    this.claws.forEach((c, k) => { if (inHand) { if (c.parent !== hands[k]) hands[k].add(c); c.position.set(0, -0.02, 0.05); c.rotation.set(-PI / 2, 0, 0); }
      else { if (c.parent !== P.torso) P.torso.add(c); c.position.set((k ? 1 : -1) * 0.08, 0.4, 0.16); c.rotation.set(0.1, 0, (k ? -1 : 1) * 0.3); } c.scale.setScalar(1.4); });
    if (this.cord.parent !== P.torso) { P.torso.add(this.cord); this.cord.position.set(0, 0.55, 0.02); this.cord.rotation.x = PI / 2 - 0.35; }
    if (f >= T.carved + 20 && f < T.claws) this.labels.push({ t: "NAIL", col: "#2a7aff", p: [0, 0.08, -0.3], a: E(f, T.carved + 20, T.carved + 30) });
    // nail marks appear as he stabs, the wet trail grows as he slides
    this.marks.slice(9).forEach((m, i) => { const t0 = T.stab + 8 + i * 12; m.visible = f >= t0; m.position.set((i % 2 ? 1 : -1) * 0.18, 0.005, R + 0.25 + 0.12 * Math.floor(i / 2)); });
    { const sl = E(f, T.slide, T.roll); this.trail.visible = f >= T.slide; this.trail.scale.set(1, 0.2 + 2.0 * sl, 1); this.trail.position.set(0, 0.003, R + 0.1 + (1.0 * sl) + 0.1); }
    this.toon.apply(this.root);
    this.finish();
    return cam;
  }

  people(f: number): THREE.Object3D {
    const PI = Math.PI, A = (p: V3, ry: number, pose: string, a: Parameters<HRStage["act"]>[6]) => this.act("h", HERO, p, ry, pose, f * 0.3, a);
    const breath = (at: V3, t0: number) => { for (let t = t0; t < f; t += 40) if (f - t < 22) this.puffs.column(f, { at, t0: t, t1: t + 6, k: 6, life: 22, rise: 0.25, spread: 0.15, size: [0.04, 0.2], col: "#ffffff", op: 0.6, seed: t }); };
    if (f < FALL) { const u = f / FALL; return A([0, 0, lerp(1.2, 0, u)], PI, "walk", { face: "calm" }); }
    if (f < FALL + 12) { const u = E(f, FALL, FALL + 12); return A([0, lerp(0, -1.22, u), 0], PI, "shock", { face: "o" }); }
    const wy = -1.22 + 0.03 * Math.sin(f * 0.12);
    if (f < T.grab) { breath([0, 0.75, -0.2], FALL); return A([0, wy, 0], PI, "shock", { face: "o" }); }
    if (f < T.kick) { const br = E(f, T.breaks + 4, T.breaks + 14); return A([0, wy + 0.1 - 0.15 * br, -0.25], PI, "stand", { face: br > 0 ? "o" : "frown", armL: -1.4 + 0.9 * br, armR: -1.4 + 0.9 * br }); }
    if (f < T.carved) { const up = f < T.slip + 4 ? E(f, T.kick, T.kick + 25) : 1 - E(f, T.slip + 4, T.slip + 16); return A([0, wy + 0.4 * up, -0.3], PI, "stand", { face: f >= T.slip ? "o" : "frown", armL: -1.6, armR: -1.6, pitch: -0.3 * up }); }
    if (f < T.turn) { breath([0, 0.75, -0.2], T.carved); const lift = f >= T.claws ? E(f, T.claws, T.claws + 10) : 0; return A([0, wy, 0], PI, "stand", { face: f >= T.claws ? "frown" : "calm", armL: -0.6 * lift, armR: -0.6 * lift }); }
    if (f < T.flat) { const u = E(f, T.turn, T.turn + 40); return A([0, wy, 0.05], lerp(PI, 0, u), "stand", { face: "frown", armL: -0.6, armR: -0.6 }); }
    if (f < T.stab) { const u = E(f, T.flat, T.flat + 30); return A([0, lerp(wy, -0.45, u), lerp(0.05, -0.35, u)], 0, "walk", { face: "frown", armL: -2.4, armR: -2.4, pitch: 1.3 * u }); }
    if (f < T.slide) { const u = E(f, T.stab, T.slide), st = Math.sin(f * 0.25); return A([0, lerp(-0.45, -0.05, u), lerp(-0.35, -0.15, u)], 0, "walk", { face: "frown", armL: -2.7 - 0.35 * st, armR: -2.7 + 0.35 * st, pitch: lerp(1.3, 1.5, u) }); }
    if (f < T.roll) { const u = E(f, T.slide, T.roll), st = Math.sin(f * 0.25); return A([0, 0.12, lerp(-0.15, 1.0, u)], 0, "walk", { face: "grin", armL: -2.8 - 0.3 * st, armR: -2.8 + 0.3 * st, pitch: PI / 2 }); }
    if (f < T.alive) { const u = E(f, T.roll, T.alive); return A([lerp(0, 1.6, u), 0.12 + 0.1 * Math.abs(Math.sin(u * PI * 2)), 1.0 + 0.3 * u], -u * PI * 4, "stand", { face: "grin", armL: -2.9, armR: -2.9, pitch: PI / 2 }); }
    breath([1.6, 0.9, 1.6], T.alive); return A([1.6, 0, 1.3], -0.6, "sit", { face: "grin" });
  }

  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: { armR?: number; armL?: number; face?: string; held?: string; pitch?: number } = {}) {
    const fig = super.act(key, o, p, ry, pose, ph, a); fig.rotation.z = 0;
    const P = fig.userData.parts as { head: THREE.Object3D; eyes: THREE.Object3D[] };
    P.head.scale.setScalar(1.5); P.eyes.forEach((e) => { e.scale.x = e.scale.z = 1.7; e.scale.y *= 1.7; }); fig.updateMatrixWorld(true); return fig; }

  cam(oo: O): Cam { const el = (oo.el * Math.PI) / 180, az = (oo.az * Math.PI) / 180;
    const c = oo.c, pos: V3 = [c[0] - oo.d * Math.cos(el) * Math.cos(az), c[1] + oo.d * Math.sin(el), c[2] + oo.d * Math.cos(el) * Math.sin(az)];
    this.sun.position.set(c[0] - 14, 10, c[2] - 10); this.sun.target.position.set(c[0], 0, c[2]); this.sun.target.updateMatrixWorld();
    this.focus = Math.min(oo.d, 60); return { pos, look: c, fov: oo.fov ?? 46 }; }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.dof.render(r, this.scene, cam, this.focus, 0.002); }
}
void vn;
