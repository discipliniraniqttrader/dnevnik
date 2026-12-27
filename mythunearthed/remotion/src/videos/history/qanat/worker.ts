// Qanat digger: round head with real lids, turban or headscarf, robe, and skinned tube limbs solved with two-bone IK (see hero/rig.ts).
import * as THREE from "three";
import { V3, cl, lerp } from "../hrkit";
import { Face, M4, Tgt, Tube, ik, merge, qE, v } from "../hero/rig";

const std = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const sph = (r = 1, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b);
export type Look = { robe: string; pants: string; skin: string; wrap: string; sash: string; beard?: string; scarf?: boolean; k?: number };
export type WP = { p: V3; ry?: number; lean?: number; twist?: number; cr?: number; head?: [number, number]; L: Tgt; R: Tgt; walk?: number; wide?: number; fz?: [number, number]; face: Face };
export const ch = (x: number, y: number, z: number): Tgt => ({ s: "c", v: [x, y, z] }), wo = (p: V3): Tgt => ({ s: "w", v: p });

export class Worker {
  root = new THREE.Group(); pel = new THREE.Group(); chest = new THREE.Group(); head = new THREE.Group(); arm: Tube[] = []; leg: Tube[] = []; hand: THREE.Group[] = []; foot: THREE.Group[] = [];
  lids: THREE.Mesh[] = []; pupils: THREE.Group[] = []; brows: THREE.Mesh[] = []; mouths: Record<string, THREE.Object3D> = {}; k: number; hw: V3[] = [[0, 0, 0], [0, 0, 0]];
  constructor(o: Look) {
    this.k = o.k ?? 1; const { root, pel, chest, head } = this, skin = std(o.skin, 0.7), robe = std(o.robe), dark = std("#" + new THREE.Color(o.robe).multiplyScalar(0.6).getHexString()), hair = std(o.beard ?? "#2a1a12", 1), lidM = std("#" + new THREE.Color(o.skin).multiplyScalar(0.86).getHexString()); lidM.side = THREE.DoubleSide;
    root.add(pel); pel.add(chest); chest.position.y = 0.1; chest.add(head); head.position.y = 0.62;
    const add = (g0: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], ink = 1) => { const q = new THREE.Mesh(g, m); q.position.set(...p); q.castShadow = q.receiveShadow = true; q.userData.inkW = ink; g0.add(q); return q; };
    const lathe = (pts: [number, number][], sz = 0.8) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(20), 36).scale(1, 1, sz);
    add(pel, lathe([[0.01, -0.36], [0.33, -0.36], [0.34, -0.3], [0.28, -0.05], [0.235, 0.12], [0.01, 0.16]]), robe); add(pel, new THREE.TorusGeometry(0.335, 0.026, 8, 32).rotateX(Math.PI / 2).scale(1, 1, 0.8), dark, [0, -0.34, 0], 0.7);
    add(chest, lathe([[0.01, -0.05], [0.24, -0.03], [0.26, 0.12], [0.265, 0.27], [0.22, 0.4], [0.1, 0.47], [0.01, 0.48]]), robe); add(chest, new THREE.TorusGeometry(0.24, 0.055, 10, 30).rotateX(Math.PI / 2).scale(1, 1, 0.84), std(o.sash)); add(chest, new THREE.BoxGeometry(0.1, 0.26, 0.03), std(o.sash), [0.1, -0.15, 0.225]);
    add(chest, merge([[new THREE.CapsuleGeometry(0.022, 0.24, 4, 8), M4([-0.06, 0.32, 0.205], [1, 1, 0.6], [-0.1, 0, 0.5])], [new THREE.CapsuleGeometry(0.022, 0.24, 4, 8), M4([0.06, 0.32, 0.205], [1, 1, 0.6], [-0.1, 0, -0.5])]]), dark, [0, 0, 0], 0.5); add(chest, new THREE.CylinderGeometry(0.075, 0.09, 0.16, 12), skin, [0, 0.46, 0]);
    add(head, sph(0.25, 36, 26).scale(1, 1.02, 0.96), skin); for (const s of [-1, 1]) add(head, sph(0.055, 10, 8).scale(0.5, 1, 0.8), skin, [s * 0.248, -0.01, 0], 0.8);
    for (const s of [-1, 1]) add(head, sph(0.055, 12, 8).scale(1, 0.7, 0.35), std("#e8806a"), [s * 0.15, -0.06, 0.192], 0); add(head, sph(0.05, 12, 8).scale(0.95, 0.95, 1.2), skin, [0, -0.015, 0.25], 0.8);
    for (const s of [-1, 1]) { const x = s * 0.092; add(head, sph(0.076).scale(0.92, 1.12, 0.6), std("#ffffff", 0.3), [x, 0.06, 0.2], 0.8); const pu = new THREE.Group(); pu.position.set(x, 0.06, 0.2); head.add(pu); this.pupils.push(pu);
      add(pu, sph(0.037, 14, 10).scale(1, 1.15, 0.5), new THREE.MeshBasicMaterial({ color: "#1c0d06" }), [0, 0, 0.041], 0).castShadow = false; add(pu, sph(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0.012, 0.016, 0.059], 0).castShadow = false;
      this.lids.push(add(head, new THREE.SphereGeometry(0.082, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.94, 1.12, 0.72), lidM, [x, 0.06, 0.198], 0.8)); this.brows.push(add(head, new THREE.CapsuleGeometry(0.018, 0.09, 4, 8).rotateZ(Math.PI / 2), hair, [x, 0.17, 0.222], 0.7)); }
    if (o.beard) { const b: [THREE.BufferGeometry, THREE.Matrix4][] = [[sph(0.12, 14, 10), M4([0, -0.19, 0.1], [1.15, 0.75, 0.8])]]; for (let i = 0; i < 11; i++) { const a = -1.35 + (2.7 * i) / 10; b.push([sph(0.062, 10, 8), M4([0.205 * Math.sin(a), -0.13 - 0.09 * Math.cos(a * 1.1), 0.06 + 0.12 * Math.cos(a)], [0.8, 1.3, 0.9], [0, 0, -a * 0.5])]); } add(head, merge(b), hair);
      add(head, merge([[sph(0.05, 12, 8), M4([-0.05, -0.083, 0.232], [1.35, 0.5, 0.6], [0, 0, 0.3])], [sph(0.05, 12, 8), M4([0.05, -0.083, 0.232], [1.35, 0.5, 0.6], [0, 0, -0.3])]]), hair, [0, 0, 0], 0.6); }
    const wrap = std(o.wrap);
    if (o.scarf) { const h = new THREE.SphereGeometry(0.3, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.63); h.rotateX(-Math.PI / 2 + 0.02); add(head, h, new THREE.MeshStandardMaterial({ color: o.wrap, side: THREE.DoubleSide }), [0, 0.01, -0.03]); add(head, new THREE.TorusGeometry(0.265, 0.035, 10, 32), wrap, [0, 0.01, 0.1]); add(chest, new THREE.TorusGeometry(0.16, 0.07, 10, 24).rotateX(Math.PI / 2 - 0.15), wrap, [0, 0.4, 0]); }
    else { add(head, merge([0, 1, 2, 3].map((i) => [new THREE.TorusGeometry(0.215 - 0.028 * i, 0.066 - 0.005 * i, 10, 28), M4([0.012 * (i % 2 ? 1 : -1), 0.135 + 0.06 * i, -0.02], [1, 1, 1], [Math.PI / 2 + (i % 2 ? 0.16 : -0.1), 0.1 * (i % 2 ? 1 : -1), 0])] as [THREE.BufferGeometry, THREE.Matrix4])), wrap); add(head, sph(0.17, 18, 12).scale(1, 0.7, 1), wrap, [0, 0.27, -0.02]); add(head, new THREE.CapsuleGeometry(0.045, 0.24, 4, 10), wrap, [-0.17, -0.05, -0.17]); }
    const ink = new THREE.MeshBasicMaterial({ color: "#3a0c0c" }), teeth = std("#fffaf0", 0.4), mg = (n: string) => { const g = new THREE.Group(); g.position.set(0, o.beard ? -0.14 : -0.12, o.beard ? 0.222 : 0.222); head.add(g); this.mouths[n] = g; return g; };
    add(mg("o"), sph(0.044, 16, 12).scale(1, 1.25, 0.35), ink).castShadow = false;
    { const g = mg("grin"), s = new THREE.Shape(); s.moveTo(-0.082, 0.02); s.quadraticCurveTo(0, 0, 0.082, 0.02); s.quadraticCurveTo(0.05, -0.072, 0, -0.072); s.quadraticCurveTo(-0.05, -0.072, -0.082, 0.02); add(g, new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), ink); add(g, new THREE.BoxGeometry(0.125, 0.022, 0.012), teeth, [0, -0.003, 0.01], 0); }
    { const g = mg("grit"); add(g, new THREE.BoxGeometry(0.13, 0.054, 0.02), ink); for (let i = 0; i < 5; i++) for (const y of [-1, 1]) add(g, new THREE.BoxGeometry(0.021, 0.02, 0.012), teeth, [-0.048 + 0.024 * i, y * 0.012, 0.012], 0); }
    add(mg("calm"), new THREE.CapsuleGeometry(0.009, 0.06, 4, 8).rotateZ(Math.PI / 2), ink, [0, 0, 0], 0); add(mg("smile"), new THREE.TorusGeometry(0.058, 0.011, 6, 16, Math.PI * 0.8).rotateZ(Math.PI * 1.1), ink, [0, 0.04, 0.008], 0);
    for (const s of [-1, 1]) { const a = new Tube(robe); root.add(a.mesh); this.arm.push(a); const l = new Tube(std(o.pants)); root.add(l.mesh); this.leg.push(l);
      const h = new THREE.Group(); root.add(h); this.hand.push(h); add(h, merge([[sph(0.068, 14, 10), M4([0, -0.05, 0], [0.8, 1.15, 0.95])], [sph(0.028, 10, 8), M4([-s * 0.045, -0.035, 0.035], [0.85, 1.5, 0.9], [0, 0, -s * 0.6])]]), skin); add(h, new THREE.TorusGeometry(0.062, 0.022, 8, 18).rotateX(Math.PI / 2), dark, [0, 0.02, 0], 0.6);
      const b = new THREE.Group(); root.add(b); this.foot.push(b); add(b, merge([[sph(0.075, 14, 10), M4([0, -0.03, 0], [0.95, 1, 1])], [sph(0.08, 14, 10), M4([0, -0.05, 0.09], [0.95, 0.6, 1.4])]]), skin); add(b, sph(0.09, 16, 8).scale(1.05, 0.22, 1.75), std("#5a3418"), [0, -0.09, 0.055]); add(b, new THREE.TorusGeometry(0.075, 0.016, 6, 16).rotateX(0.4), std("#5a3418"), [0, -0.04, 0.1], 0.4); }
  }
  /** p = the ground under the feet; hands in chest or world space; walk = stride phase */
  set(q: WP) {
    const { root, pel, chest, head, k } = this, d = (a: V3): V3 => [a[0] / k, a[1] / k, a[2] / k], P = d(q.p), ry = q.ry ?? 0, w = q.walk, cr = q.cr ?? 0, bob = w === undefined ? 0 : 0.035 * Math.abs(Math.cos(w)); root.visible = true; root.scale.setScalar(1);
    pel.position.set(P[0], P[1] + 0.74 - cr + bob, P[2]); pel.quaternion.copy(qE(cr * 0.25, ry, 0)); chest.rotation.set(q.lean ?? 0.04, q.twist ?? 0, 0); const [hx, hy] = q.head ?? [0, 0]; head.rotation.set(hx - (q.lean ?? 0) * 0.55, hy, 0, "YXZ"); root.updateMatrixWorld(true);
    const W = (t: Tgt) => (t.s === "w" ? v(d(t.v)) : t.s === "c" ? chest.localToWorld(v(t.v)) : pel.localToWorld(v(t.v))), dir = (g: THREE.Object3D, a: V3) => v(a).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
    [q.L, q.R].forEach((t, i) => { const s = i ? 1 : -1, a = chest.localToWorld(v([s * 0.215, 0.34, 0.01])), [e, h] = ik(a, W(t), 0.3, 0.29, dir(chest, [s * 0.8, -0.65, -0.35])), c = new THREE.CatmullRomCurve3([a, a.clone().lerp(e, 0.55), e, e.clone().lerp(h, 0.45), h]); this.arm[i].set((u) => c.getPoint(u), (u) => lerp(0.082, 0.07, u) + 0.006 * Math.sin(u * 9));
      const m = this.hand[i]; m.position.copy(h); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), h.clone().sub(e).normalize()); this.hw[i] = [h.x * k, h.y * k, h.z * k]; });
    const wd = q.wide ?? 0.13; [0, 1].forEach((i) => { const s = i ? 1 : -1, ph = (w ?? 0) + (i ? Math.PI : 0), fz = w === undefined ? q.fz?.[i] ?? (i ? 0.05 : -0.03) : 0.27 * Math.sin(ph), up = w === undefined ? 0 : 0.13 * Math.max(0, Math.cos(ph)), t = v([s * wd, 0, fz]).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(v([P[0], P[1] + 0.105 + up, P[2]]));
      const a = pel.localToWorld(v([s * 0.11, -0.08, 0])), [kn, h] = ik(a, t, 0.32, 0.31, dir(pel, [s * 0.15, 0, 1])), c = new THREE.CatmullRomCurve3([a, a.clone().lerp(kn, 0.55), kn, kn.clone().lerp(h, 0.45), h]); this.leg[i].set((u) => c.getPoint(u), (u) => lerp(0.115, 0.072, u)); const b = this.foot[i]; b.position.copy(h); b.rotation.set(w === undefined ? 0 : 0.35 * Math.sin(ph + 0.6), ry + s * 0.16, 0, "YXZ"); });
    const F = q.face, [lx, ly] = F.look ?? [0, 0]; this.lids.forEach((l) => (l.rotation.x = lerp(1.62, -0.42, cl(F.lid)))); this.pupils.forEach((p, i) => p.position.set((i ? 1 : -1) * 0.092 + lx * 0.03, 0.06 + ly * 0.03, 0.2)); this.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.17 + 0.035 * F.brow; b.rotation.z = s * (F.brow > 0 ? -0.15 * F.brow : -0.55 * F.brow); }); Object.entries(this.mouths).forEach(([n, m]) => { m.visible = n === F.mouth; m.scale.set(1, F.open ?? 1, 1); });
    root.scale.setScalar(k); root.updateMatrixWorld(true); return this;
  }
}
