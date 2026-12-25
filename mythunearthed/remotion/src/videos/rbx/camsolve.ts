// Shot solver + QA for Blox Stories (owner gate, 25.12.2026). Every shot names its subjects. The camera is aimed and sized from the subjects'
// boxes (at the start and end of the shot, so it follows motion), then checked at three moments for (1) a clear line of sight to every
// subject point, both ways (a camera inside a wall fails too), (2) every subject point inside the frame (no cropped bodies) and (3) a readable
// size. If the planned camera fails, nearby cameras (other azimuth, elevation, size) are tried in order of how far they move from the plan;
// the first that passes is kept. The verdict per shot (PASS / FAIL and why) is logged for qa.md.
import * as THREE from "three";
import { camOf, O } from "../history/buildkit";
import { V3 } from "./rbxkit";

export type Subj = THREE.Object3D | V3;
/** a shot spec: subjects, how much of the frame height they fill (or a fixed distance), elevation, azimuth, fov, look offset in y */
export type Spec = { backs?: boolean; t: number; subj: () => Subj[]; fill?: number; d?: number; el: number; az: number; fov?: number; dy?: number; close?: boolean; name: string };
export type ShotQA = { i: number; t: number; name: string; pass: boolean; why: string; tries: number; daz: number; del: number };
type Shot = { t: number; a: O; b?: O };

const isObj = (s: Subj): s is THREE.Object3D => (s as THREE.Object3D).isObject3D === true;
const visibleChain = (o: THREE.Object3D | null): boolean => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
const under = (o: THREE.Object3D | null, set: Set<THREE.Object3D>) => { for (let x = o; x; x = x.parent) if (set.has(x)) return true; return false; };

export class ShotSolver {
  blk = new Set<string>();
  note(o: THREE.Object3D) { let x = o; while (x.parent && x.parent !== this.root) x = x.parent; const p = new THREE.Box3().setFromObject(x).getCenter(new THREE.Vector3());
    this.blk.add(`${(x as any).u ? "avatar" : x.type}@${p.x.toFixed(0)},${p.y.toFixed(0)},${p.z.toFixed(0)}`); }
  backsOk = false; qa: ShotQA[] = []; rc = new THREE.Raycaster(); cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.3, 3000); targets: THREE.Object3D[] = [];
  constructor(public root: THREE.Object3D, public ignore: Set<THREE.Object3D>) {
    root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || (o as any).isSprite) return; if ((o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).count > 64) return;
      if (under(o, ignore)) return; const bb = new THREE.Box3().setFromObject(o), z = bb.getSize(new THREE.Vector3()); if ((z.y < 0.6 && Math.max(z.x, z.z) > 40) || bb.max.y < 0.3) return; // ground sheets never occlude
      this.targets.push(o); }); }
  box(subs: Subj[]) { const b = new THREE.Box3(); for (const s of subs) { if (isObj(s)) { if (visibleChain(s)) b.union(new THREE.Box3().setFromObject(s)); } else b.expandByPoint(new THREE.Vector3(...s)); } return b; }
  points(s: Subj): THREE.Vector3[] {
    if (!isObj(s)) return [new THREE.Vector3(...s)];
    if (!visibleChain(s)) return [];
    const b = new THREE.Box3().setFromObject(s), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    const hx = sz.x * 0.38, hz = sz.z * 0.38, hy = b.min.y + sz.y * 0.6;
    return [c, c.clone().setY(b.min.y + sz.y * 0.97), c.clone().setY(b.min.y + sz.y * 0.1), new THREE.Vector3(c.x - hx, hy, c.z - hz), new THREE.Vector3(c.x + hx, hy, c.z + hz), new THREE.Vector3(c.x - hx, hy, c.z + hz), new THREE.Vector3(c.x + hx, hy, c.z - hz)];
  }
  blocked(from: THREE.Vector3, to: THREE.Vector3, own: Set<THREE.Object3D>) {
    const dir = to.clone().sub(from), L = dir.length(); if (L < 0.5) return false; dir.normalize(); this.rc.set(from, dir); this.rc.far = L - 0.4; this.rc.near = 0.05;
    for (const h of this.rc.intersectObjects(this.targets, false)) {
      const o = h.object as THREE.Mesh; const m = o.material as any; if (m && m.transparent && m.opacity < 0.6) continue;
      if (!visibleChain(o) || under(o, own)) continue; this.note(o); return true; }
    return false;
  }
  check(o: O, subs: Subj[], close: boolean) {
    const c = camOf(o), cp = new THREE.Vector3(...c.pos); this.cam.fov = c.fov ?? 40; this.cam.position.copy(cp); this.cam.lookAt(...c.look); this.cam.updateMatrixWorld(); this.cam.updateProjectionMatrix();
    let bad = 0, off = 0, small = 0, ymin = 9, ymax = -9;
    // the shot's own subjects (and the avatars they belong to) never count as blockers: group shots overlap, a hand belongs to its body
    const own = new Set<THREE.Object3D>(); for (const s of subs) if (isObj(s)) { own.add(s); let x: THREE.Object3D = s; while (x.parent && x.parent !== this.root) x = x.parent; own.add(x); }
    if (cp.y < 0.8) { off += 5; this.blk.add("camera underground"); }
    for (const o of this.targets) if (visibleChain(o) && new THREE.Box3().setFromObject(o).containsPoint(cp) && !under(o, own)) { bad += 5; this.blk.add("camera inside mesh"); break; }
    for (const s of subs) if (isObj(s) && !visibleChain(s)) { bad += 3; this.blk.add("subject hidden"); }
    for (const s of subs) { const pts = this.points(s);
      pts.forEach((p, k) => { if (this.blocked(cp, p, own) || this.blocked(p, cp, own)) bad++; const q = p.clone().project(this.cam);
        if ((!close || k === 0) && (q.z > 1 || Math.abs(q.x) > 0.92 || q.y < -0.62 || q.y > 0.9)) off++; ymin = Math.min(ymin, q.y); ymax = Math.max(ymax, q.y); }); }
    if (subs.some(isObj) && ymax - ymin < 0.12) small++;
    // faces: an avatar subject must show its face (camera within ~75 deg of where it looks), unless the spec allows backs
    if (!this.backsOk) for (const s of subs.slice(0, 1)) if (isObj(s) && (s as any).u && s.visible) { const fw = s.getWorldDirection(new THREE.Vector3()).setY(0).normalize(); const to = cp.clone().sub(s.getWorldPosition(new THREE.Vector3())).setY(0).normalize();
      const up = cp.clone().sub(s.getWorldPosition(new THREE.Vector3())); const vang = Math.atan2(up.y, Math.hypot(up.x, up.z));
      if (fw.dot(to) < 0.26 || vang > 0.62) { bad += 2; this.blk.add("face"); } }
    // near occluders: a smaller object (avatar, vehicle, prop) closer than the subjects whose screen box covers part of the subjects' screen box
    const sb = this.screen(this.box(subs)); const sd = this.box(subs).getCenter(new THREE.Vector3()).distanceTo(cp);
    if (sb) for (const o of this.root.children) { if (!o.visible || own.has(o) || this.ignore.has(o) || (o as any).isSprite || (o as any).isLight) continue;
      const ob = new THREE.Box3().setFromObject(o); if (ob.isEmpty()) continue; const osz = ob.getSize(new THREE.Vector3()); if (Math.max(osz.x, osz.y, osz.z) > 15) continue;
      if (ob.getCenter(new THREE.Vector3()).distanceTo(cp) > sd - 1.0) continue; const r = this.screen(ob); if (!r) continue;
      const ix = Math.max(0, Math.min(r[2], sb[2]) - Math.max(r[0], sb[0])), iy = Math.max(0, Math.min(r[3], sb[3]) - Math.max(r[1], sb[1]));
      const fr = (Math.min(r[2], 1) - Math.max(r[0], -1)) * (Math.min(r[3], 1) - Math.max(r[1], -1)) / 4; // share of the whole frame
      if ((ix * iy) / Math.max(1e-4, (sb[2] - sb[0]) * (sb[3] - sb[1])) > 0.15 || fr > 0.05) { bad += 2; this.note(o); } }
    return { bad, off, small };
  }
  screen(b: THREE.Box3): [number, number, number, number] | null { if (b.isEmpty()) return null; let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z); const v = p.clone().applyMatrix4(this.cam.matrixWorldInverse); if (v.z > -0.3) return null;
      const q = p.project(this.cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    if (x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) return null; return [Math.max(-1, x0), Math.max(-1, y0), Math.min(1, x1), Math.min(1, y1)]; }
  /** aim + size: look at the subjects' box centre, distance so the box fills `fill` of the frame height (width-limited too) */
  frame(sp: Spec, f: number, place: (f: number) => void): O {
    place(f); this.root.updateMatrixWorld(true); const b = this.box(sp.subj()), fov = sp.fov ?? 50;
    if (b.isEmpty()) return { c: [0, 3, 12], d: sp.d ?? 20, el: sp.el, az: sp.az, fov };
    const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    const h = Math.max(sz.y, Math.max(sz.x, sz.z) / 0.5625 * 0.8), th = Math.tan((fov * Math.PI) / 360);
    const d = sp.d ?? Math.max(3, h / (2 * th * (sp.fill ?? 0.6)));
    // captions sit in the lower third: aim a little low so the subject sits above them
    return { c: [c.x, c.y + (sp.dy ?? 0) - 0.05 * h, c.z], d, el: sp.el, az: sp.az, fov };
  }
  solve(i: number, sp: Spec, t1: number, place: (f: number) => void, install: (s: Shot) => void): Shot {
    const fa = sp.t + 1, fb = Math.max(sp.t + 1, t1 - 2), fm = Math.round((fa + fb) / 2);
    const A0 = this.frame(sp, fa, place), B0 = this.frame(sp, fb, place); B0.d *= 0.92;
    const cands: [number, number, number][] = [];
    for (const k of [1, 0.8, 1.25, 0.65]) for (const de of [0, 12, -8, 25, 40]) for (const da of [0, 25, -25, 50, -50, 80, -80, 120, -120, 180]) cands.push([da, de, k]);
    const cost = (x: [number, number, number]) => Math.abs(x[0]) / 30 + Math.abs(x[1]) / 12 + Math.abs(Math.log(x[2])) * 4;
    cands.sort((x, y) => cost(x) - cost(y));
    let best: { s: number; shot: Shot; why: string; c: [number, number, number] } | null = null, tries = 0;
    for (const c of cands) { tries++;
      const mod = (o: O): O => ({ ...o, az: o.az + c[0], el: Math.max(-70, Math.min(75, o.el + c[1])), d: o.d / c[2] });
      this.backsOk = !!sp.backs; this.blk.clear(); const shot: Shot = { t: sp.t, a: mod(A0), b: mod(B0) }; install(shot); let bad = 0, off = 0, small = 0;
      for (const [f, k] of [[fa, 0], [fm, 0.5], [fb, 1]] as [number, number][]) { place(f); this.root.updateMatrixWorld(true);
        const o = { c: [A0.c[0] + (B0.c[0] - A0.c[0]) * k, A0.c[1] + (B0.c[1] - A0.c[1]) * k, A0.c[2] + (B0.c[2] - A0.c[2]) * k] as V3, d: shot.a.d + (shot.b!.d - shot.a.d) * k, el: shot.a.el, az: shot.a.az, fov: shot.a.fov };
        const r = this.check(o, sp.subj(), !!sp.close); bad += r.bad; off += r.off; small += r.small; }
      const s = bad * 10 + off * 4 + small * 3; if (!best || s < best.s) best = { s, shot, why: s ? `blocked ${bad}, off-frame ${off}, small ${small} [${[...this.blk].slice(0, 4).join(" ")}]` : "", c };
      if (s === 0 || tries >= 110) break; }
    install(best!.shot); this.qa.push({ i, t: sp.t, name: sp.name, pass: best!.s === 0, why: best!.why, tries, daz: best!.c[0], del: best!.c[1] });
    return best!.shot;
  }
}
