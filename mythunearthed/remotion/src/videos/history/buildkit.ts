// History Reloaded slow-build kit (15.12.2026): the shared bright world and helpers of the step-by-step episodes (crane v3 style).
// One persistent daylight world (sky, clouds, grass, a sandy plaza, trees, a river), flat saturated colour-coded parts, a rope
// pool, pop-in/out curves, the small tunic people, and a camera that eases between keyframes (orbit params around a centre).
import * as THREE from "three";
import { HRStage, E, cl, lerp, mesh, rodTo, hash, clock, Cam, V3, Word, PersonOpts, skinTone } from "./hrkit";

export const C = {
  grass: "#8fcf62", plaza: "#f0dfb2", river: "#4fb0ea", trunk: "#8a5a32", leaf: ["#4fb54f", "#67c45a", "#3fa84a"],
  marble: "#fbf6ea", sand: "#e8cf9a", mud: "#d8b07a", brick: "#c9935a", stone: "#a9b1bd", dstone: "#8d96a3", rope: "#ffc41a", wood: "#d88a3a",
  frame: "#a8642c", dark: "#6e4422", iron: "#5a5f68", leather: "#8a4a22", red: "#e8362a", green: "#2fae4a", blue: "#3a7ae0", water: "#4fb0ea",
  wall: "#d9cfbf", roof: "#d8603a", gold: "#ffbe1e", ivory: "#fffaf0", field: "#c8a45a", crop: "#5cb84a",
};
export const M = (c: string, r = 0.8, e = 0) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r }); if (e) { m.emissive.set(c); m.emissiveIntensity = e; } return m; };
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const cyl = (r0: number, r1: number, h: number, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
export const xcyl = (r: number, len: number, n = 28) => cyl(r, r, len, n).rotateZ(Math.PI / 2);   // along x
export const zcyl = (r: number, len: number, n = 28) => cyl(r, r, len, n).rotateX(Math.PI / 2);   // along z
export const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** backOut pop 0..1 for a part that appears at t */
export const pop = (f: number, t: number, len = 12) => { const x = cl((f - t) / len); if (x <= 0) return 0; const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const out = (f: number, t: number, len = 10) => 1 - E(f, t, t + len);
export const win = (f: number, a: number, b: number, fade = 8) => E(f, a, a + fade) * out(f, b - fade, fade);

export const TUN = ["#e0483a", "#3a7ae0", "#2fa85a", "#f08a24", "#8a5ad0", "#18a8b8"];
export const MAN = (i: number, o: Partial<PersonOpts> = {}): PersonOpts => ({ tunic: TUN[((i % TUN.length) + TUN.length) % TUN.length], legs: "#5a4030", skin: skinTone(1 + (i % 4)), hair: ["#1a1410", "#3a2414", "#5a3a20"][i % 3], hat: "none", belt: "#3a2a1a", ...o });

/** sentence starts as frames, safe past the end */
export const sents = (W: Word[], end: number) => {
  const { S, SW } = clock(W), NS = Math.max(...W.map((w) => w.sent)) + 1;
  return { s: (i: number) => (i < NS ? S(i) : end), sw: (i: number, p: string) => (i < NS ? SW(i, p) : end) };
};

// ---------------- camera ----------------
export type O = { c: V3; d: number; el: number; az: number; fov?: number };
export const camOf = (o: O): Cam => { const el = (o.el * Math.PI) / 180, az = (o.az * Math.PI) / 180;
  return { pos: [o.c[0] - o.d * Math.cos(el) * Math.cos(az), o.c[1] + o.d * Math.sin(el), o.c[2] + o.d * Math.cos(el) * Math.sin(az)], look: o.c, fov: o.fov ?? 36 }; };
export const mixO = (a: O, b: O, k: number): O => ({ c: L3(a.c, b.c, k), d: lerp(a.d, b.d, k), el: lerp(a.el, b.el, k), az: lerp(a.az, b.az, k), fov: lerp(a.fov ?? 36, b.fov ?? 36, k) });
/** eases between keyframes [frame, O]; a key with cut = true jumps there instead of easing */
export const keyCam = (K0: [number, O, boolean?][], f: number): O => {
  const K = [...K0].sort((a, b) => a[0] - b[0]); let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const [a, oa] = K[i], [b, ob, cut] = K[i + 1];
  if (cut) return f >= b ? ob : oa;
  const x = cl((f - a) / Math.max(1, b - a)); return mixO(oa, ob, x * x * (3 - 2 * x));
};

// ---------------- the stage ----------------
export type WorldO = { plaza?: [number, number, number][]; river?: { x: number; w: number }; avoid?: (x: number, z: number) => boolean; trees?: number; treeR?: [number, number]; center?: [number, number] };
export class BuildStage extends HRStage {
  P: Record<string, THREE.Object3D> = {};
  sunOff: V3 = [-30, 60, -22];                                 // the sun, relative to the camera's focus
  ropes: THREE.Mesh[] = []; nRope = 0; ropeM = M(C.rope, 0.6, 0.12);
  constructor(w: WorldO = {}) {
    super({ skyTop: "#3f8fe2", skyHor: "#c4e3ff", sun: [-30, 60, -20], shadow: 70, sunI: 2.4 });
    this.hemi.color.set("#f2f7ff"); this.hemi.groundColor.set("#b8a888"); this.hemi.intensity = 1.25;
    this.groundPlane(C.grass, 200);
    for (const [x, z, r] of w.plaza ?? [[0, 0, 40]]) { const d = mesh(new THREE.CircleGeometry(r, 64), M(C.plaza, 1), [x, 0.01, z]); d.rotation.x = -Math.PI / 2; d.castShadow = false; this.root.add(d); }
    const rv = w.river ?? { x: 100, w: 22 }; const riv = mesh(new THREE.PlaneGeometry(rv.w, 1400), M(C.river, 0.25), [rv.x, 0.02, 100], false); riv.rotation.x = -Math.PI / 2; this.root.add(riv);
    const [cx, cz] = w.center ?? [0, 0], [r0, r1] = w.treeR ?? [48, 76];
    for (let i = 0; i < (w.trees ?? 46); i++) {
      const a = hash(i * 3.1) * Math.PI * 2, r = r0 + hash(i * 7.7) * (r1 - r0), x = cx + r * Math.cos(a), z = cz + r * Math.sin(a);
      if (x < cx - 28 && Math.abs(z - cz) < 40) continue;                                 // keep the camera side open
      if (Math.abs(x - rv.x) < rv.w / 2 + 4) continue;
      if (w.avoid && w.avoid(x, z)) continue;
      this.tree(x, z, 0.9 + 0.4 * hash(i * 1.3), i);
    }
    const cloudM = M("#ffffff", 1, 0.45);
    for (let i = 0; i < 14; i++) {
      const a = -1.4 + (i / 13) * 2.8 + 0.1 * hash(i), r = 260 + 120 * hash(i * 5.3), g = new THREE.Group(); this.root.add(g);
      g.position.set(cx + r * Math.cos(a), 45 + 40 * hash(i * 2.9), cz + 150 + r * Math.sin(a)); g.scale.setScalar(6 + 4 * hash(i * 4.1));
      for (let j = 0; j < 5; j++) { const s = mesh(new THREE.SphereGeometry(1, 16, 12), cloudM, [(j - 2) * 1.3, j % 2 ? 0.5 : 0, 0.4 * hash(i + j)], false); s.scale.setScalar(j === 2 ? 1.6 : 1.1); g.add(s); }
    }
    for (let i = 0; i < 24; i++) { const r = mesh(cyl(0.065, 0.065, 1, 10), this.ropeM); r.visible = false; this.root.add(r); this.ropes.push(r); }
  }
  tree(x: number, z: number, s: number, i: number) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); this.root.add(g);
    g.add(mesh(cyl(0.3, 0.38, 3.2, 10), M(C.trunk), [0, 1.6, 0])); g.add(mesh(new THREE.SphereGeometry(2.3, 20, 14), M(C.leaf[i % 3], 0.9), [0, 4.6, 0]));
    return g;
  }
  grp(k: string, p: V3 = [0, 0, 0], parent: THREE.Object3D = this.root) { const g = new THREE.Group(); g.position.set(...p); this.P[k] = g; parent.add(g); return g; }
  show(k: string, v: boolean) { this.P[k].visible = v; }
  /** show a part popping in at t (scale), optionally popping out at t1; returns its scale */
  part(k: string, f: number, t: number, t1 = Infinity, len = 12) { const s = pop(f, t, len) * (t1 < Infinity ? out(f, t1, 8) : 1); this.P[k].visible = s > 0.001; this.P[k].scale.setScalar(Math.max(1e-3, s)); return s; }
  rope(a: V3, b: V3, r = 1) { const m = this.ropes[this.nRope++]; if (!m) return; m.visible = true; rodTo(m, a, b); m.scale.x = m.scale.z = r; }
  ropePath(pts: V3[], r = 1) { for (let i = 0; i < pts.length - 1; i++) this.rope(pts[i], pts[i + 1], r); }
  begin() { this.reset(); this.nRope = 0; this.ropes.forEach((r) => (r.visible = false)); }
  end(o: O): Cam {
    const fo = o.c, so = this.sunOff; this.sun.position.set(fo[0] + so[0], fo[1] + so[1], fo[2] + so[2]); this.sun.target.position.set(...fo); this.sun.target.updateMatrixWorld();
    this.finish(); return camOf(o);
  }
}
export { E, cl, lerp, mesh, rodTo, hash };
export type { V3, Cam, Word };
