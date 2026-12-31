// base.ts: what every outdoor stage of the "invent" clips shares: light, land, effects, props in hands, crowd helpers.
import * as THREE from "three";
import { CLOTH, METAL, M4, Man, Part, join } from "./man";
import { V3, hash, lerp, v } from "./tex";
import { Out, Stage } from "./view";
import { Fx, Land, MAT } from "./gate/castle";
const PI = Math.PI;
export const kick = (f: number, h: number, a = 0.1, n = 5) => (f >= h ? a * Math.exp(-(f - h) / n) : 0);
export abstract class Base implements Stage { scene = new THREE.Scene(); body = new THREE.Group(); sun = new THREE.DirectionalLight("#fff0d2", 3.1); hemi = new THREE.HemisphereLight("#cfe6ff", "#a98f68", 0.95); fill = new THREE.PointLight("#ffd9a0", 0, 16, 1.4); M = MAT(); land = new Land(this.M); fx = new Fx(); all: Man[] = []; P: Record<string, THREE.Object3D> = {}; f = 0; sh = 14; sunK: V3 = [-0.5, 0.75, 0.62];
  constructor() { const s = this.scene; s.add(this.body, this.sun, this.sun.target, this.hemi); s.fog = new THREE.Fog("#c9e2ee", 60, 330); this.body.add(this.land.root, this.fx.root, this.fill); const h = this.sun.shadow; this.sun.castShadow = true; h.mapSize.set(2048, 2048); h.bias = -0.0005; h.normalBias = 0.035; h.radius = 3; }
  man(k: ConstructorParameters<typeof Man>[0], id: number) { const m = new Man(k, id); this.all.push(m); this.body.add(m.root); return m; }
  mk(k: string, ps: Part[], m: THREE.Material = CLOTH) { const g = new THREE.Group(), q = new THREE.Mesh(join(ps), m); q.castShadow = q.receiveShadow = true; g.add(q); this.P[k] = g; this.body.add(g); }
  metal(k: string, ps: Part[]) { this.mk(k, ps, METAL); }
  at(k: string, p: V3, r: V3 = [0, 0, 0], s = 1) { const o = this.P[k]; o.visible = true; o.position.set(...p); o.rotation.set(...r, "YXZ"); o.scale.setScalar(s); return o; }
  held(k: string, m: Man, side: 0 | 1, r: V3 = [0, 0, 0]) { const o = this.P[k], h = m.hands[side]; o.visible = true; h.updateWorldMatrix(true, false); o.position.set(...m.hw[side]); o.quaternion.copy(h.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2 + r[0], r[1], r[2])))); return o; }
  aim(k: string, p: V3, d: V3, s = 1) { const o = this.P[k]; o.visible = true; o.position.set(...p); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v(d).normalize()); o.scale.setScalar(s); return o; }
  headAt(m: Man, a: V3): V3 { m.head.updateWorldMatrix(true, false); const q = m.head.localToWorld(v(a)); return [q.x, q.y, q.z]; }
  zzz(p: V3, sd = 0) { for (let i = 0; i < 3; i++) { const q = (this.f * 0.016 + i / 3 + sd) % 1, s = 0.05 + 0.07 * q, x = p[0] + 0.14 * Math.sin(q * 6 + sd * 9), y = p[1] + q * 0.9, k = Math.sin(PI * q) * s; for (const [dy, r, l] of [[0.5, 0, 1], [-0.5, 0, 1], [0, 0.9, 1.25]] as const) this.fx.put(2, [x, y + dy * k * 1.6, p[2]], [0.02 + k * 0.25, k * 0.42, k * 1.6 * l], "#ffffff", [r, 0, 0]); } }
  /** 0 = day, 1 = night */
  night(k = 1) { const u = this.land.sky.uniforms; u.top.value.set("#2f86dd").lerp(new THREE.Color("#07102e"), k); u.low.value.set("#bfe4f7").lerp(new THREE.Color("#223a6b"), k); u.cc.value.set("#ffffff").lerp(new THREE.Color("#3a4a78"), k); (this.scene.fog as THREE.Fog).color.set("#c9e2ee").lerp(new THREE.Color("#1c2c55"), k); this.sun.color.set("#fff0d2").lerp(new THREE.Color("#8fb0ff"), k); this.sun.intensity = lerp(3.1, 1.25, k); this.hemi.color.set("#cfe6ff").lerp(new THREE.Color("#5a78c8"), k); this.hemi.groundColor.set("#a98f68").lerp(new THREE.Color("#25304f"), k); this.hemi.intensity = lerp(0.95, 0.6, k); this.scene.environmentIntensity = lerp(0.35, 0.1, k); }
  reset() {}
  abstract shot(f: number): Out;
  pose(f: number): Out { this.f = f; for (const m of this.all) m.root.visible = false; for (const k in this.P) this.P[k].visible = false; this.fx.begin(); this.land.root.visible = true; this.land.sky.uniforms.t.value = f; this.night(0); this.fill.intensity = 0; this.fill.color.set("#ffd9a0"); this.sunK = [-0.5, 0.75, 0.62]; this.sh = 14; this.reset(); const o = this.shot(f); this.fx.end(); const c = v(o.look), d = v(this.sunK).normalize(); this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(d, 60); const q = this.sun.shadow.camera; q.left = q.bottom = -this.sh; q.right = q.top = this.sh; q.near = 1; q.far = 140; q.updateProjectionMatrix(); this.land.dome.position.set(...o.pos); return o; } }
void hash;
