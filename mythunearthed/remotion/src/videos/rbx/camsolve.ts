// Shot solver + QA for Blox Stories (owner gate, 25.12.2026): every shot names its subjects; before a shot is used, the camera is checked at
// three moments of the shot (start, middle, end) for (1) a clear line of sight to every subject point, both ways (so a camera inside a wall
// fails too), (2) every subject point inside the frame (no cropped bodies) and (3) a readable size. If the planned camera fails, nearby
// cameras (other azimuth, elevation, distance) are tried in order of how far they move from the plan; the first that passes is kept.
// The result per shot (PASS / FAIL and why) is kept for the QA overlay and qa.md.
import * as THREE from "three";
import { camOf, mixO, O } from "../history/buildkit";
import { V3 } from "./rbxkit";

export type Subj = THREE.Object3D | V3;
export type ShotQA = { pass: boolean; why: string; tries: number; az: number; el: number; d: number };
type Shot = { t: number; a: O; b?: O };

const isObj = (s: Subj): s is THREE.Object3D => (s as THREE.Object3D).isObject3D === true;
const visibleChain = (o: THREE.Object3D | null): boolean => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
const under = (o: THREE.Object3D | null, set: Set<THREE.Object3D>) => { for (let x = o; x; x = x.parent) if (set.has(x)) return true; return false; };

export class ShotSolver {
  qa = new Map<number, ShotQA>(); rc = new THREE.Raycaster(); cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.3, 3000);
  constructor(public scene: THREE.Scene, public ignore: Set<THREE.Object3D>) {}
  /** subject points: an avatar/object gives its box centre, upper part and lower part; a point is used as it is */
  points(s: Subj): { p: THREE.Vector3; h: number }[] {
    if (!isObj(s)) return [{ p: new THREE.Vector3(...s), h: 0 }];
    if (!visibleChain(s)) return [];
    const b = new THREE.Box3().setFromObject(s), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    return [{ p: c, h: sz.y }, { p: c.clone().setY(b.min.y + sz.y * 0.82), h: sz.y }, { p: c.clone().setY(b.min.y + sz.y * 0.12), h: sz.y }];
  }
  blocked(from: THREE.Vector3, to: THREE.Vector3, subj: THREE.Object3D | null) {
    const dir = to.clone().sub(from), L = dir.length(); dir.normalize(); this.rc.set(from, dir); this.rc.far = L - 0.35; this.rc.near = 0.05;
    for (const h of this.rc.intersectObjects(this.scene.children, true)) {
      const o = h.object as THREE.Mesh; if ((o as any).isSprite || (o as any).isPoints || (o as any).isLine) continue;
      const m = o.material as THREE.Material | undefined; if (m && (m as any).transparent && (m as any).opacity < 0.6) continue;
      if (!visibleChain(o) || under(o, this.ignore) || (subj && under(o, new Set([subj])))) continue; return true; }
    return false;
  }
  check(o: O, subs: Subj[], minH: number) {
    const c = camOf(o), cp = new THREE.Vector3(...c.pos); this.cam.fov = c.fov ?? 40; this.cam.position.copy(cp); this.cam.lookAt(...c.look); this.cam.updateMatrixWorld(); this.cam.updateProjectionMatrix();
    let bad = 0, off = 0, small = 0;
    for (const s of subs) { const pts = this.points(s); if (!pts.length) continue; let ymin = 9, ymax = -9; const so = isObj(s) ? s : null;
      for (const { p } of pts) { if (this.blocked(cp, p, so) || this.blocked(p, cp, so)) bad++; const q = p.clone().project(this.cam); if (q.z > 1 || Math.abs(q.x) > 0.9 || q.y < -0.95 || q.y > 0.9) off++; ymin = Math.min(ymin, q.y); ymax = Math.max(ymax, q.y); }
      if (so && ymax - ymin < minH) small++; }
    return { bad, off, small };
  }
  /** solve shot i: place(f) poses the scene for frame f; subs() lists the subjects after placing */
  solve(i: number, cams: Shot[], end: number, place: (f: number) => void, subs: () => Subj[], minH = 0.12): ShotQA {
    const have = this.qa.get(i); if (have) return have;
    const q = cams[i], t1 = i + 1 < cams.length ? cams[i + 1].t : end, F = [q.t + 2, Math.round((q.t + t1) / 2), Math.max(q.t + 2, t1 - 3)];
    const b0 = q.b ?? q.a; const cands: [number, number, number][] = [];
    for (const dk of [1, 1.25, 0.85, 1.6, 2.1]) for (const de of [0, 10, 22, -8, 35]) for (const da of [0, 20, -20, 40, -40, 70, -70, 110, -110, 150, -150, 180]) cands.push([da, de, dk]);
    cands.sort((x, y) => (Math.abs(x[0]) / 40 + Math.abs(x[1]) / 15 + Math.abs(Math.log(x[2])) * 3) - (Math.abs(y[0]) / 40 + Math.abs(y[1]) / 15 + Math.abs(Math.log(y[2])) * 3));
    let best: { s: number; c: [number, number, number]; why: string } | null = null; let tries = 0;
    for (const c of cands) { tries++; let bad = 0, off = 0, small = 0;
      const A = { ...q.a, az: q.a.az + c[0], el: Math.max(-70, Math.min(80, q.a.el + c[1])), d: q.a.d * c[2] }, B = { ...b0, az: b0.az + c[0], el: Math.max(-70, Math.min(80, b0.el + c[1])), d: b0.d * c[2] };
      for (const f of F) { place(f); this.scene.updateMatrixWorld(true); const u = Math.min(1, Math.max(0, (f - q.t) / Math.max(1, t1 - q.t))); const k = u * u * (3 - 2 * u) * 0.6 + u * 0.4;
        const r = this.check(mixO(A, B, k), subs(), minH); bad += r.bad; off += r.off; small += r.small; }
      const sc = bad * 10 + off * 4 + small * 2; if (!best || sc < best.s) best = { s: sc, c, why: sc ? `blocked ${bad}, off-frame ${off}, small ${small}` : "" };
      if (sc === 0 || tries > 160) break; }
    const c = best!.c; q.a = { ...q.a, az: q.a.az + c[0], el: Math.max(-70, Math.min(80, q.a.el + c[1])), d: q.a.d * c[2] }; q.b = { ...b0, az: b0.az + c[0], el: Math.max(-70, Math.min(80, b0.el + c[1])), d: b0.d * c[2] };
    const r: ShotQA = { pass: best!.s === 0, why: best!.why, tries, az: c[0], el: c[1], d: c[2] }; this.qa.set(i, r); return r;
  }
}
