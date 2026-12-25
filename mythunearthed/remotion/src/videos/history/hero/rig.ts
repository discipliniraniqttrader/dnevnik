// Trapper rig for the lean-to hero cut: big fur-hooded head with real eyelids, parka, and skinned tube limbs solved with two-bone IK,
// so hands really hold poles/boughs and feet really stand on the snow.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { V3, cl, lerp } from "../hrkit";

export const v = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const std = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
export const M4 = (p: V3, s: V3 = [1, 1, 1], r: V3 = [0, 0, 0]) => new THREE.Matrix4().compose(v(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), v(s));
export const merge = (gs: [THREE.BufferGeometry, THREE.Matrix4][]) => mergeGeometries(gs.map(([g, m]) => { const q = (g.index ? g.toNonIndexed() : g.clone()); q.deleteAttribute("uv"); q.applyMatrix4(m); return q; }))!;
const sph = (r = 1, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b);

/** fixed-topology tapered tube, updated in place each frame (the ink hull shares the geometry) */
export class Tube {
  geo = new THREE.BufferGeometry(); mesh: THREE.Mesh; pos: Float32Array;
  constructor(mat: THREE.Material, public N = 16, public K = 12) {
    this.pos = new Float32Array(N * K * 3); this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    const ix: number[] = []; for (let i = 0; i < N - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K); ix.push(a, b, a + K, b, b + K, a + K); }
    this.geo.setIndex(ix); this.geo.computeVertexNormals(); this.mesh = new THREE.Mesh(this.geo, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  }
  /** centre line pts + radius(u); ends are rounded off */
  set(at: (u: number) => THREE.Vector3, rad: (u: number) => number) {
    const { N, K } = this, P: THREE.Vector3[] = [], U: number[] = [];
    for (let i = 0; i < N; i++) { const u = cl((i - 1) / (N - 3)); U.push(u); P.push(at(u)); }
    const t0 = P[2].clone().sub(P[1]).normalize(), t1 = P[N - 2].clone().sub(P[N - 3]).normalize();
    P[0].addScaledVector(t0, -rad(0) * 0.35); P[N - 1].addScaledVector(t1, rad(1) * 0.35);
    let n = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < N; i++) {
      const t = (i === 0 ? t0 : i === N - 1 ? t1 : P[i + 1].clone().sub(P[i - 1])).clone().normalize();
      n = n.clone().addScaledVector(t, -n.dot(t)).normalize(); const b = new THREE.Vector3().crossVectors(t, n), r = rad(U[i]) * (i === 0 || i === N - 1 ? 0.02 : 1);
      for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r, q = (i * K + k) * 3;
        this.pos[q] = P[i].x + n.x * c + b.x * s; this.pos[q + 1] = P[i].y + n.y * c + b.y * s; this.pos[q + 2] = P[i].z + n.z * c + b.z * s; }
    }
    (this.geo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true; this.geo.computeVertexNormals(); (this.geo.getAttribute("normal") as THREE.BufferAttribute).needsUpdate = true;
  }
}

/** two-bone IK: returns [joint, end] */
export const ik = (a: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, hint: THREE.Vector3) => {
  const d = t.clone().sub(a); const L = cl(d.length(), 0.06, (l1 + l2) * 0.995); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = hint.clone().addScaledVector(d, -hint.dot(d)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize();
  return [a.clone().addScaledVector(d, x).addScaledVector(n, h), a.clone().addScaledVector(d, L)];
};

export type Tgt = { s: "w" | "c" | "p"; v: V3 };            // world / chest / pelvis space
export type Face = { lid: number; brow: number; mouth: "o" | "grin" | "grit" | "calm" | "smile"; open?: number; look?: [number, number] };
export type Pose = { p: V3; q: THREE.Quaternion; chest: V3; head: V3; hL: Tgt; hR: Tgt; fL: Tgt; fR: Tgt; flat?: boolean; face: Face; squash?: number };
export const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
/** orientation from where the model's up (y) and front (z) should point */
export const qB = (up: V3, front: V3) => { const y = v(up).normalize(), z = v(front); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };

const RED = "#b8763a", DRED = "#7a4a22", FUR = "#7d6a5c", SKIN = "#e9b48c", MITT = "#d23a2a", BOOT = "#5a3820", PANT = "#3b4a6b", BEARD = "#5a3018";
export class Trapper {
  root = new THREE.Group(); pel = new THREE.Group(); chest = new THREE.Group(); head = new THREE.Group();
  arm: Tube[] = []; leg: Tube[] = []; mitt: THREE.Group[] = []; boot: THREE.Group[] = []; scarf: Tube;
  lids: THREE.Mesh[] = []; lidM = std("#dba27a"); pupils: THREE.Group[] = []; brows: THREE.Mesh[] = []; mouths: Record<string, THREE.Object3D> = {}; ice: THREE.Mesh; rime: THREE.Mesh;
  skinM = std(SKIN, 0.7); beardM = std(BEARD, 1); browM = std(BEARD, 1); noseM = std("#e08a6a", 0.6); lipM = std("#7a2a24");
  constructor() {
    const { root, pel, chest, head } = this; this.lidM.side = THREE.DoubleSide; root.add(pel); pel.add(chest); chest.position.y = 0.1; chest.add(head); head.position.y = 0.62;
    const red = std(RED), dred = std(DRED), fur = std(FUR, 1), add = (o: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], ink = 1) => { const k = new THREE.Mesh(g, m); k.position.set(...p); k.castShadow = k.receiveShadow = true; k.userData.inkW = ink; o.add(k); return k; };
    const lathe = (pts: [number, number][], sz = 0.82) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.slice(1, -1).map(([r, y]) => new THREE.Vector2(r, y))).getPoints(18).concat([new THREE.Vector2(...pts[pts.length - 1])]), 44); g.scale(1, 1, sz); return g; };
    // coat: skirt on the pelvis, body on the chest, belt over the seam
    add(pel, lathe([[0.02, -0.3], [0.33, -0.3], [0.345, -0.24], [0.3, -0.05], [0.265, 0.1], [0.25, 0.16], [0.02, 0.18]]), red);
    const ring = (n: number, R: number, rr: number, sz: number, y = 0) => merge(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [sph(rr, 8, 6), M4([R * Math.sin(a), y, R * sz * Math.cos(a)], [1, 1.1, 1])] as [THREE.BufferGeometry, THREE.Matrix4]; }));
    add(pel, ring(22, 0.335, 0.062, 0.82, -0.29), fur);
    add(chest, lathe([[0.02, -0.05], [0.25, -0.04], [0.275, 0.1], [0.285, 0.24], [0.25, 0.37], [0.16, 0.45], [0.02, 0.47]]), red);
    const belt = lathe([[0.02, -0.045], [0.278, -0.045], [0.284, 0], [0.278, 0.045], [0.02, 0.045]]); add(chest, belt, std("#4a2a18", 0.6)); add(chest, new THREE.BoxGeometry(0.11, 0.1, 0.03), std("#e8dcc0", 0.4), [0, 0, 0.235]);
    add(chest, merge([[new THREE.CapsuleGeometry(0.022, 0.3, 4, 8), M4([0, 0.2, 0.232], [1, 1, 0.6], [0.02, 0, 0])]]), dred);
    for (const y of [0.12, 0.25]) add(chest, new THREE.CapsuleGeometry(0.018, 0.07, 4, 8).rotateZ(Math.PI / 2), std("#e8d8a8"), [0, y, 0.25], 0.7);
    // scarf roll + tail
    const sc = std("#d23a2a", 0.95); add(chest, new THREE.TorusGeometry(0.15, 0.06, 12, 28).rotateX(Math.PI / 2), sc, [0, 0.375, -0.01]); this.scarf = new Tube(sc, 18, 8); root.add(this.scarf.mesh);
    // head
    add(head, sph(0.25, 40, 30).scale(1, 1.02, 0.96), this.skinM, [0, 0, 0]);
    const hood = new THREE.SphereGeometry(0.335, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62); hood.rotateX(-Math.PI / 2 + 0.05); add(head, hood, new THREE.MeshStandardMaterial({ color: RED, side: THREE.DoubleSide }), [0, 0.015, -0.03]);
    add(head, merge([[new THREE.ConeGeometry(0.17, 0.26, 14), M4([0, 0.2, -0.27], [1, 1, 1], [-1.0, 0, 0])]]), red);
    const ruff: [THREE.BufferGeometry, THREE.Matrix4][] = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, w = i % 2 ? 1 : 0.82; ruff.push([sph(0.075, 10, 8), M4([0.3 * Math.sin(a), 0.02 + 0.315 * Math.cos(a), 0.115 - 0.02 * (i % 2)], [0.75, 1.25 * w, 1], [0, 0, -a])]); }
    add(head, merge(ruff), fur);
    for (const s of [-1, 1]) add(head, sph(0.06, 12, 8).scale(1, 0.75, 0.4), std("#e8806a"), [s * 0.145, -0.055, 0.195], 0);
    add(head, sph(0.062, 14, 10).scale(0.95, 0.9, 1.15), this.noseM, [0, -0.02, 0.255], 0.8);
    for (const s of [-1, 1]) { const x = s * 0.092;
      add(head, sph(0.078).scale(0.92, 1.12, 0.6), std("#ffffff", 0.3), [x, 0.065, 0.2], 0.8);
      const pu = new THREE.Group(); pu.position.set(x, 0.065, 0.2); head.add(pu); this.pupils.push(pu);
      const b = add(pu, sph(0.036, 14, 10).scale(1, 1.15, 0.5), new THREE.MeshBasicMaterial({ color: "#140a06" }), [0, 0, 0.042], 0); b.castShadow = false; const g0 = add(pu, sph(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0.012, 0.016, 0.06], 0); g0.castShadow = false;
      const lid = add(head, new THREE.SphereGeometry(0.084, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.94, 1.12, 0.72), this.lidM, [x, 0.065, 0.198], 0.8); this.lids.push(lid);
      const br = add(head, new THREE.CapsuleGeometry(0.02, 0.095, 4, 8).rotateZ(Math.PI / 2), this.browM, [x, 0.185, 0.225], 0.8); this.brows.push(br); }
    // beard + moustache
    const bd: [THREE.BufferGeometry, THREE.Matrix4][] = []; for (let i = 0; i < 11; i++) { const a = -1.25 + (2.5 * i) / 10; bd.push([sph(0.075, 10, 8), M4([0.19 * Math.sin(a), -0.15 - 0.075 * Math.cos(a * 1.1), 0.09 + 0.1 * Math.cos(a)], [0.8, 1.35, 0.9], [0, 0, -a * 0.5])]); }
    bd.push([sph(0.13, 14, 10), M4([0, -0.17, 0.11], [1.2, 0.8, 0.8])]); add(head, merge(bd), this.beardM);
    add(head, merge([[sph(0.055, 12, 8), M4([-0.055, -0.085, 0.235], [1.35, 0.6, 0.7], [0, 0, 0.3])], [sph(0.055, 12, 8), M4([0.055, -0.085, 0.235], [1.35, 0.6, 0.7], [0, 0, -0.3])]]), this.beardM, [0, 0, 0], 0.7);
    // mouths
    const dark = new THREE.MeshBasicMaterial({ color: "#3a0c0c" }), teeth = std("#fffaf0", 0.4); const mg = (k: string) => { const g = new THREE.Group(); g.position.set(0, -0.145, 0.232); head.add(g); this.mouths[k] = g; return g; };
    { const g = mg("o"); add(g, sph(0.045, 16, 12).scale(1, 1.2, 0.35), dark, [0, 0, 0], 1).castShadow = false; }
    { const g = mg("grin"); const s = new THREE.Shape(); s.moveTo(-0.085, 0.02); s.quadraticCurveTo(0, -0.0, 0.085, 0.02); s.quadraticCurveTo(0.05, -0.075, 0, -0.075); s.quadraticCurveTo(-0.05, -0.075, -0.085, 0.02); add(g, new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), dark); add(g, new THREE.BoxGeometry(0.13, 0.024, 0.012), teeth, [0, -0.003, 0.01], 0); }
    { const g = mg("grit"); add(g, new THREE.BoxGeometry(0.135, 0.056, 0.02), dark); for (let i = 0; i < 5; i++) for (const y of [-1, 1]) add(g, new THREE.BoxGeometry(0.022, 0.021, 0.012), teeth, [-0.05 + 0.025 * i, y * 0.0125, 0.012], 0); }
    { const g = mg("calm"); add(g, new THREE.CapsuleGeometry(0.009, 0.06, 4, 8).rotateZ(Math.PI / 2), dark, [0, 0, 0], 0); }
    { const g = mg("smile"); const t = new THREE.TorusGeometry(0.06, 0.011, 6, 16, Math.PI * 0.8); t.rotateZ(Math.PI * 1.1); add(g, t, dark, [0, 0.04, 0.01], 0); }
    // frost: icicles on nose and beard, rime tufts on ruff/beard
    const cone = (l: number) => new THREE.ConeGeometry(0.016, l, 7).rotateX(Math.PI).translate(0, -l / 2, 0); const iceM = new THREE.MeshStandardMaterial({ color: "#d8f2ff", emissive: "#5aa0d8", emissiveIntensity: 0.35 });
    this.ice = add(head, merge([[cone(0.11), M4([0.012, -0.06, 0.3])], ...[-0.13, -0.085, -0.04, 0.03, 0.075, 0.125].map((x, i) => [cone(0.08 + 0.05 * ((i * 7) % 3) / 2), M4([x, -0.25 + Math.abs(x) * 0.35, 0.2 - Math.abs(x) * 0.35])] as [THREE.BufferGeometry, THREE.Matrix4])]), iceM, [0, 0, 0], 0.6);
    const rm: [THREE.BufferGeometry, THREE.Matrix4][] = []; for (let i = 0; i < 9; i++) { const a = -1.1 + (2.2 * i) / 8; rm.push([sph(0.03, 8, 6), M4([0.2 * Math.sin(a), -0.2 - 0.07 * Math.cos(a), 0.14 + 0.1 * Math.cos(a)], [1.2, 0.8, 0.8])]); }
    this.rime = add(head, merge(rm), std("#f4fbff", 1), [0, 0, 0], 0.5);
    // limbs
    for (const s of [-1, 1]) { const a = new Tube(red); root.add(a.mesh); this.arm.push(a); const l = new Tube(std(PANT)); root.add(l.mesh); this.leg.push(l);
      const m = new THREE.Group(); root.add(m); this.mitt.push(m); const mm = std(MITT, 0.9);
      add(m, merge([[sph(0.082, 14, 10), M4([0, -0.065, 0], [0.8, 1.2, 0.95])], [sph(0.036, 10, 8), M4([-s * 0.05, -0.045, 0.045], [0.85, 1.5, 0.9], [0, 0, -s * 0.6])]]), mm); add(m, ring(9, 0.062, 0.034, 1, 0.03), fur);
      const b = new THREE.Group(); root.add(b); this.boot.push(b); add(b, merge([[sph(0.1, 14, 10), M4([0, -0.01, 0.0], [0.95, 1.15, 1])], [sph(0.1, 14, 10), M4([0, -0.05, 0.1], [0.98, 0.72, 1.35])]]), std(BOOT)); add(b, sph(0.1, 16, 8).scale(1.08, 0.24, 1.75), std("#2a1a10"), [0, -0.095, 0.065]); add(b, ring(11, 0.09, 0.042, 1, 0.1), fur); }
  }
  /** cold 0..1 = icicles, rime, blue skin; wind = scarf direction */
  set(P: Pose, o: { cold: number; blue?: number; f: number; scarf: V3; warm?: number }) {
    const { root, pel, chest, head } = this; pel.position.set(...P.p); pel.quaternion.copy(P.q); const sq = P.squash ?? 0; pel.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    chest.rotation.set(P.chest[0], P.chest[1], P.chest[2]); head.rotation.set(P.head[0], P.head[1], P.head[2], "YXZ"); root.updateMatrixWorld(true);
    const W = (t: Tgt) => { const x = v(t.v); return t.s === "w" ? x : t.s === "c" ? chest.localToWorld(x) : pel.localToWorld(x); };
    const dir = (g: THREE.Object3D, a: V3) => v(a).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
    [P.hL, P.hR].forEach((t, i) => { const s = i ? 1 : -1, a = chest.localToWorld(v([s * 0.225, 0.33, 0.01])), [e, h] = ik(a, W(t), 0.3, 0.29, dir(chest, [s * 0.75, -0.65, -0.35]));
      const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(e, 0.55), e, e.clone().lerp(h, 0.45), h]); this.arm[i].set((u) => c.getPoint(u), (u) => lerp(0.092, 0.066, u) + 0.008 * Math.sin(u * 9));
      const m = this.mitt[i], d = h.clone().sub(e).normalize(); m.position.copy(h); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); });
    [P.fL, P.fR].forEach((t, i) => { const s = i ? 1 : -1, a = pel.localToWorld(v([s * 0.12, -0.06, 0])), [k, h] = ik(a, W(t), 0.35, 0.34, dir(pel, [s * 0.18, 0, 1]));
      const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(k, 0.55), k, k.clone().lerp(h, 0.45), h]); this.leg[i].set((u) => c.getPoint(u), (u) => lerp(0.115, 0.08, u));
      const b = this.boot[i]; b.position.copy(h); if (P.flat) { const e = new THREE.Euler().setFromQuaternion(P.q, "YXZ"); b.rotation.set(0, e.y + s * 0.18, 0); } else b.quaternion.copy(P.q); });
    // scarf tail: from the neck, streaming along the wind with a travelling wave
    { const a = chest.localToWorld(v([0.13, 0.37, -0.1])), w = v(o.scarf), L = 0.62, sd = new THREE.Vector3(0, 1, 0).cross(w); if (sd.lengthSq() < 0.01) sd.set(1, 0, 0); sd.normalize(); const up = w.clone().normalize().cross(sd).normalize(), k = Math.min(1, w.length());
      this.scarf.set((u) => a.clone().addScaledVector(w, L * u).addScaledVector(up, 0.11 * u * k * Math.sin(u * 7 - o.f * 0.9)).addScaledVector(sd, 0.06 * u * k * Math.sin(u * 5 - o.f * 0.7 + 1)), (u) => lerp(0.05, 0.075, u)); }
    // face
    const F = P.face, bl = o.blue ?? 0; this.lids.forEach((l) => (l.rotation.x = lerp(1.62, -0.42, cl(F.lid)))); const [lx, ly] = F.look ?? [0, 0]; this.pupils.forEach((p) => p.position.set(p.position.x, 0.065 + ly * 0.03, 0.2)); this.pupils.forEach((p, i) => (p.position.x = (i ? 1 : -1) * 0.092 + lx * 0.03));
    this.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.185 + 0.035 * F.brow; b.rotation.z = s * (F.brow > 0 ? -0.15 * F.brow : -0.55 * F.brow); });
    Object.entries(this.mouths).forEach(([k, m]) => { m.visible = k === F.mouth; m.scale.set(1, F.open ?? 1, 1); });
    this.ice.scale.set(1, Math.max(0.001, o.cold), 1); this.ice.visible = o.cold > 0.03; this.rime.visible = o.cold > 0.05; this.rime.scale.setScalar(0.94 + 0.08 * o.cold);
    this.skinM.color.set(SKIN).lerp(new THREE.Color("#7fa6d8"), bl * 0.75); this.noseM.color.set("#e8745a").lerp(new THREE.Color("#7c98d8"), bl * 0.7); this.lidM.color.set("#dba27a").lerp(new THREE.Color("#7497cc"), bl * 0.75);
    this.beardM.color.set(BEARD).lerp(new THREE.Color("#a8683a"), o.warm ?? 0).lerp(new THREE.Color("#b8d4ee"), Math.max(0.12 * o.cold, bl * 0.75)); this.browM.color.set(BEARD).lerp(new THREE.Color("#eaf6ff"), Math.max(0.75 * o.cold, bl));
  }
}
