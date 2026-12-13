// History Reloaded kit (rebuilt 13.12.2026 after the container loss): math helpers, cameras, the low-poly people and the
// elephant, particles, and HRStage (scene + sky + sun + per-frame pose()). Everything is deterministic in the frame number.
import * as THREE from "three";

export type V3 = [number, number, number];
export type Word = { w: string; s: number; e: number; sent: number };
export type Cam = { pos: V3; look: V3; fov?: number };
export type Shot = { at: number; cam: (f: number) => Cam };

// ---------------- math ----------------
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const E = (f: number, a: number, b: number) => { const x = cl((f - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
export const hump = (f: number, a: number, b: number) => Math.sin(Math.PI * cl((f - a) / (b - a)));
export const flick = (f: number, i = 0, a = 1) => 1 + a * (0.1 * Math.sin(f * 0.7 + i * 2.1) + 0.06 * Math.sin(f * 1.9 + i * 1.3));
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const std = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const glow = (c: string, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], shadow = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); o.castShadow = shadow; o.receiveShadow = shadow; return o;
};
export const skinTone = (i: number) => ["#f2c8a0", "#e0b088", "#c89468", "#a87450", "#8a5a3a", "#6a4430"][((i % 6) + 6) % 6];

// ---------------- cameras ----------------
type SideO = { x?: number; z: number; y: number; d: number; h: number; yaw: number; fov?: number };
/** a side-on camera (cut plane x = 0, camera on -x): looks at (x, y + yo, z) from distance d, raised h, turned yaw degrees; eases c0 -> c1 over [a, b] */
export const side = (a: number, b: number, c0: SideO, c1: SideO) => (f: number): Cam => {
  const k = E(f, a, b), L = (p: number, q: number) => lerp(p, q, k);
  const x = L(c0.x ?? 0, c1.x ?? 0), z = L(c0.z, c1.z), y = L(c0.y, c1.y), d = L(c0.d, c1.d), h = L(c0.h, c1.h), yw = (L(c0.yaw, c1.yaw) * Math.PI) / 180;
  const yo = -Math.min(0.07 * d, 1.4);
  return { pos: [x - d * Math.cos(yw), y + 0.5 * yo + h, z + d * Math.sin(yw)], look: [x, y + yo, z], fov: L(c0.fov ?? 36, c1.fov ?? 36) };
};
export const shotAt = (shots: Shot[], f: number) => { let k = 0; shots.forEach((s, i) => { if (f >= s.at) k = i; }); return k; };
/** a little hand-held drift so a held shot never looks frozen */
export const drift = (c: Cam, f: number, a = 0.04): Cam => ({ ...c, pos: [c.pos[0], c.pos[1] + a * Math.sin(f * 0.05), c.pos[2] + a * Math.sin(f * 0.037 + 1)] });

/** walk along a polyline (x,z) between frames a and b: position + heading (0 = facing +z) */
export const path = (f: number, pts: [number, number][], a: number, b: number) => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const s = cl((f - a) / Math.max(1e-6, b - a)) * L[L.length - 1]; let i = 1; while (i < pts.length - 1 && L[i] < s) i++;
  const k = cl((s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])), dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1];
  return { x: lerp(pts[i - 1][0], pts[i][0], k), z: lerp(pts[i - 1][1], pts[i][1], k), moving: f > a && f < b, dir: Math.atan2(dx, dz) };
};

// ---------------- words ----------------
export const clock = (W: Word[]) => ({
  S: (i: number) => Math.round(W.filter((w) => w.sent === i)[0].s * 30),
  SW: (i: number, pat: string) => Math.round((W.find((w) => w.sent === i && w.w.toLowerCase().includes(pat)) ?? W.filter((w) => w.sent === i)[0]).s * 30),
});
/** caption chunks (1-3 words) straight from the words: break after punctuation, else every 2 words (3 if the 3rd is short) */
export const autoCaps = (W: Word[]) => {
  const out: { t: string; s: number; e: number }[] = []; let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ t: cur.map((w) => w.w).join(" ").replace(/[.,!?:;]+|\.\.\./g, "").toUpperCase(), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  W.forEach((w, i) => {
    cur.push(w);
    const nx = W[i + 1], punct = /[.,!?:;]$/.test(w.w) || (nx && nx.sent !== w.sent);
    if (punct || cur.length >= 3 || (cur.length === 2 && !(nx && nx.w.replace(/\W/g, "").length <= 3 && nx.sent === w.sent))) push();
  });
  push();
  for (let i = 0; i < out.length - 1; i++) out[i].e = Math.max(out[i].e, Math.min(out[i + 1].s, out[i].e + 0.4));
  return out;
};

// ---------------- people ----------------
export type PersonOpts = {
  tunic: string; legs?: string; robe?: boolean; skin?: string; hair?: string; beard?: string;
  hat?: "laurel" | "persian" | "turban" | "roman" | "headband" | "hood" | "none"; hatCol?: string;
  sash?: string; belt?: string; cape?: string; shield?: string;
};
export type Figure = THREE.Group;
type Parts = { hip: THREE.Group; legL: THREE.Group; legR: THREE.Group; torso: THREE.Group; armL: THREE.Group; armR: THREE.Group; head: THREE.Group; hand: THREE.Group; mouths: Record<string, THREE.Object3D>; held: Record<string, THREE.Object3D> };
const LEG = 0.9;
const M_ = { dark: new THREE.MeshStandardMaterial({ color: "#1a1410", roughness: 0.6 }), white: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }) };
const mat = (c: string, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0: number, r1: number, h: number, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n);
const sph = (r: number, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);

const heldItem = (k: string): THREE.Object3D => {
  const g = new THREE.Group();
  const wood = mat("#8a5a30"), iron = mat("#5a5a60", 0.4), clay = mat("#a0502a");
  switch (k) {
    case "torch": g.add(mesh(cyl(0.025, 0.03, 0.5), wood, [0, 0.1, 0])); g.add(mesh(new THREE.ConeGeometry(0.07, 0.2, 8), glow("#ffa030"), [0, 0.42, 0], false)); break;
    case "pot": g.add(mesh(cyl(0.16, 0.12, 0.22, 12), clay, [0, -0.05, 0.12])); g.add(mesh(cyl(0.14, 0.14, 0.01, 12), glow("#ff7a20"), [0, 0.07, 0.12], false)); break;
    case "scroll": g.add(mesh(cyl(0.04, 0.04, 0.3), mat("#f0e0b0"), [0, 0, 0.05])).rotation.z = Math.PI / 2; break;
    case "pick": { const h = mesh(cyl(0.02, 0.02, 0.7), wood, [0, 0.25, 0]); g.add(h); const t = mesh(box(0.4, 0.05, 0.05), iron, [0, 0.58, 0]); g.add(t); break; }
    case "basket": g.add(mesh(cyl(0.22, 0.16, 0.22, 12), mat("#c8a060"), [0, 0, 0.18])); break;
    case "ice": g.add(mesh(box(0.32, 0.22, 0.32), new THREE.MeshStandardMaterial({ color: "#dff4ff", roughness: 0.15, transparent: true, opacity: 0.9 }), [0, 0.05, 0.16])); break;
    case "cup": g.add(mesh(cyl(0.07, 0.05, 0.1, 10), mat("#3a6ab0"), [0, 0.04, 0.04])); g.add(mesh(sph(0.065), M_.white, [0, 0.1, 0.04])); break;
    case "bucket": g.add(mesh(cyl(0.14, 0.11, 0.24, 12), wood, [0, -0.12, 0])); break;
    case "log": { const l = mesh(cyl(0.08, 0.08, 0.7, 8), wood, [0, 0, 0.18]); l.rotation.z = Math.PI / 2; g.add(l); break; }
    case "saw": g.add(mesh(box(0.03, 0.12, 0.6), iron, [0, 0, 0.3])); break;
    case "spear": g.add(mesh(cyl(0.02, 0.02, 1.8), wood, [0, 0.4, 0])); g.add(mesh(new THREE.ConeGeometry(0.045, 0.2, 6), iron, [0, 1.38, 0])); break;
  }
  return g;
};

export const person = (o: PersonOpts): Figure => {
  const fig = new THREE.Group(); fig.rotation.order = "YXZ";
  const skin = mat(o.skin ?? skinTone(1), 0.7), tun = mat(o.tunic), legM = mat(o.legs ?? o.skin ?? skinTone(1));
  const hip = new THREE.Group(); hip.position.y = LEG; fig.add(hip);
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.1, 0, 0); hip.add(g); g.add(mesh(cyl(0.065, 0.055, LEG - 0.06), legM, [0, -(LEG - 0.06) / 2, 0])); g.add(mesh(box(0.12, 0.07, 0.22), M_.dark, [0, -LEG + 0.035, 0.04])); return g; });
  const torso = new THREE.Group(); hip.add(torso);
  torso.add(mesh(cyl(0.2, 0.17, 0.62, 12), tun, [0, 0.3, 0]));
  torso.add(mesh(cyl(0.21, o.robe ? 0.3 : 0.24, o.robe ? 0.85 : 0.3, 12), tun, [0, o.robe ? -0.38 : -0.1, 0]));
  if (o.belt) torso.add(mesh(cyl(0.205, 0.205, 0.06, 12), mat(o.belt), [0, 0.06, 0]));
  if (o.sash) { const s = mesh(box(0.08, 0.72, 0.03), mat(o.sash), [0, 0.32, 0.19]); s.rotation.z = 0.6; torso.add(s); const s2 = mesh(box(0.08, 0.72, 0.03), mat(o.sash), [0, 0.32, -0.19]); s2.rotation.z = -0.6; torso.add(s2); }
  if (o.cape) { const c = mesh(box(0.42, 0.95, 0.03), mat(o.cape), [0, 0.12, -0.2]); c.rotation.x = 0.12; torso.add(c); }
  const arms = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.25, 0.56, 0); torso.add(g);
    g.add(mesh(cyl(0.06, 0.05, 0.55), tun, [0, -0.25, 0])); g.add(mesh(sph(0.06), skin, [0, -0.56, 0])); return g;
  });
  const hand = new THREE.Group(); hand.position.set(0, -0.58, 0.02); arms[1].add(hand);
  if (o.shield) { const sh = mesh(cyl(0.3, 0.3, 0.05, 18), mat(o.shield, 0.5), [-0.05, -0.35, 0.12]); sh.rotation.x = Math.PI / 2; arms[0].add(sh); sh.add(mesh(sph(0.06), mat("#8a8a90", 0.3), [0, 0.03, 0])); }
  const head = new THREE.Group(); head.position.y = 0.78; torso.add(head);
  head.add(mesh(cyl(0.06, 0.07, 0.12), skin, [0, -0.1, 0]));
  head.add(mesh(sph(0.15, 16, 12), skin, [0, 0.04, 0]));
  head.add(mesh(sph(0.025, 6, 6), skin, [0, 0.03, 0.15]));                                   // nose
  for (const s of [-1, 1]) { head.add(mesh(sph(0.022, 6, 6), M_.dark, [s * 0.055, 0.08, 0.135], false)); head.add(mesh(box(0.06, 0.012, 0.01), M_.dark, [s * 0.055, 0.125, 0.14], false)); }
  const mouths: Record<string, THREE.Object3D> = {};
  const arc = (up: number) => { const t = mesh(new THREE.TorusGeometry(0.04, 0.008, 4, 10, Math.PI), M_.dark, [0, -0.03 + (up > 0 ? 0.02 : -0.01), 0.142], false); t.rotation.z = up > 0 ? Math.PI : 0; return t; };
  mouths.calm = mesh(box(0.06, 0.01, 0.01), M_.dark, [0, -0.03, 0.145], false);
  mouths.o = mesh(new THREE.CircleGeometry(0.03, 12), M_.dark, [0, -0.04, 0.148], false);
  mouths.smile = arc(1); mouths.grin = arc(1); mouths.grin.scale.set(1.4, 1.4, 1); mouths.frown = arc(-1);
  Object.values(mouths).forEach((m) => head.add(m));
  if (o.hair) head.add(mesh(new THREE.SphereGeometry(0.158, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(o.hair), [0, 0.05, -0.01]));
  if (o.beard) { head.add(mesh(new THREE.SphereGeometry(0.152, 14, 8, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.55, Math.PI * 0.35), mat(o.beard), [0, 0.03, 0.01])); }
  const hc = mat(o.hatCol ?? "#c8a060");
  switch (o.hat) {
    case "laurel": head.add(mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), hc, [0, 0.12, 0])).rotation.x = Math.PI / 2; break;
    case "persian": head.add(mesh(cyl(0.12, 0.155, 0.34, 14), hc, [0, 0.3, -0.01])); head.add(mesh(sph(0.12, 12, 6), hc, [0, 0.47, -0.01])); break;
    case "turban": head.add(mesh(new THREE.TorusGeometry(0.12, 0.06, 8, 16), hc, [0, 0.13, 0])).rotation.x = Math.PI / 2; head.add(mesh(sph(0.12), hc, [0, 0.17, 0])); break;
    case "roman": head.add(mesh(new THREE.SphereGeometry(0.165, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#9a9aa0", 0.35), [0, 0.06, 0])); head.add(mesh(box(0.05, 0.12, 0.3), hc, [0, 0.27, 0])); break;
    case "headband": head.add(mesh(new THREE.TorusGeometry(0.155, 0.018, 6, 16), hc, [0, 0.1, 0])).rotation.x = Math.PI / 2; break;
    case "hood": head.add(mesh(new THREE.SphereGeometry(0.18, 14, 10, Math.PI * 0.85, Math.PI * 2 - Math.PI * 0.85 * 0 - 1.5, 0, Math.PI * 0.62), hc, [0, 0.04, -0.01])); break;
  }
  fig.userData.parts = { hip, legL: legs[0], legR: legs[1], torso, armL: arms[0], armR: arms[1], head, hand, mouths, held: {} } as Parts;
  fig.traverse((c) => { if ((c as THREE.Mesh).isMesh) { (c as THREE.Mesh).castShadow = true; } });
  return fig;
};

export type ActO = { face?: string; held?: string; armR?: number; armL?: number; pitch?: number };
/** pose a figure: pose name + phase (radians-ish, e.g. f * 0.4) */
export const posePerson = (fig: Figure, pose: string, ph: number, o: ActO = {}) => {
  const P = fig.userData.parts as Parts; const s = Math.sin(ph), c = Math.cos(ph);
  let lL = 0, lR = 0, aL = 0, aR = 0, aLz = 0, aRz = 0, hipY = LEG, lean = 0, bob = 0, headX = 0;
  switch (pose) {
    case "walk": lL = 0.55 * s; lR = -0.55 * s; aL = -0.45 * s; aR = 0.45 * s; bob = 0.03 * Math.abs(c); break;
    case "carry": lL = 0.45 * s; lR = -0.45 * s; aL = -1.2; aR = -1.2; bob = 0.02 * Math.abs(c); break;
    case "stand": aL = 0.05 * Math.sin(ph * 0.3); aR = -0.05 * Math.sin(ph * 0.3); break;
    case "cheer": aL = -2.8 + 0.2 * s; aR = -2.8 - 0.2 * s; aLz = 0.3; aRz = -0.3; bob = 0.06 * Math.abs(s); break;
    case "shock": aL = -2.4; aR = -2.4; aLz = 0.6; aRz = -0.6; lean = -0.12; headX = -0.15; break;
    case "point": aR = -1.5; aL = 0.1; break;
    case "sit": hipY = 0.45; lL = -1.45; lR = -1.45; aL = -0.5; aR = -0.5; break;
    case "kneel": hipY = 0.55; lL = -1.4; lR = 0.4; aL = -0.4; aR = -0.6; break;
    case "stir": aL = -0.9 + 0.2 * s; aR = -0.9 + 0.2 * c; lean = 0.15; break;
    case "dig": aL = -1.6 - 0.9 * s; aR = -1.6 - 0.9 * s; lean = 0.25 + 0.15 * s; lL = -0.2; lR = 0.2; break;
    case "climb": aL = -2.6 + 0.5 * s; aR = -2.6 - 0.5 * s; lL = -0.6 * Math.max(0, s); lR = -0.6 * Math.max(0, -s); lean = 0.2; break;
  }
  if (o.armR !== undefined) { aR = o.armR; aRz = 0; }
  if (o.armL !== undefined) { aL = o.armL; aLz = 0; }
  if (o.held && o.held !== "none" && o.armR === undefined && ["stand", "walk", "point"].includes(pose)) aR = Math.min(aR, -0.5);
  P.hip.position.y = hipY + bob; P.legL.rotation.x = lL; P.legR.rotation.x = lR;
  P.armL.rotation.set(aL, 0, aLz); P.armR.rotation.set(aR, 0, aRz); P.torso.rotation.x = lean; P.head.rotation.x = headX;
  const face = o.face ?? "calm"; Object.entries(P.mouths).forEach(([k, m]) => (m.visible = k === face));
  Object.values(P.held).forEach((h) => (h.visible = false));
  if (o.held && o.held !== "none") { if (!P.held[o.held]) { const h = heldItem(o.held); P.hand.add(h); P.held[o.held] = h; } P.held[o.held].visible = true; P.held[o.held].rotation.x = -aR; }
  fig.rotation.x = o.pitch ?? 0;
};

// ---------------- the elephant ----------------
export const elephant = (): THREE.Group => {
  const g = new THREE.Group(); g.rotation.order = "YXZ";
  const skin = new THREE.MeshStandardMaterial({ color: "#9a948c", roughness: 0.9 }), tusk = new THREE.MeshStandardMaterial({ color: "#f4eee0", roughness: 0.4 });
  const body = mesh(sph(1, 20, 14), skin, [0, 2.1, 0]); body.scale.set(1.15, 1.05, 1.7); g.add(body);
  const head = new THREE.Group(); head.position.set(0, 2.55, 1.75); g.add(head);
  head.add(mesh(sph(0.75, 18, 14), skin)); head.children[0].scale.set(0.95, 1, 0.9);
  for (const s of [-1, 1]) head.add(mesh(sph(0.09, 8, 6), M_.dark, [s * 0.42, 0.18, 0.5], false));
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.6, 0.15, -0.15); head.add(e); const m = mesh(new THREE.CircleGeometry(0.75, 16), skin, [s * 0.45, -0.1, 0]); m.rotation.y = Math.PI / 2; m.scale.set(1, 1.15, 1); (m.material as THREE.Material).side = THREE.DoubleSide; e.add(m); return e; });
  const trunk: THREE.Group[] = []; let parent: THREE.Object3D = head; let r = 0.26;
  for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(0, i ? -0.36 : -0.25, i ? 0 : 0.62); parent.add(t); t.add(mesh(cyl(r, r * 0.85, 0.38, 10), skin, [0, -0.18, 0])); trunk.push(t); parent = t; r *= 0.85; }
  for (const s of [-1, 1]) { const t = mesh(new THREE.ConeGeometry(0.07, 0.7, 8), tusk, [s * 0.28, -0.45, 0.6]); t.rotation.x = 2.2; head.add(t); }
  const legs = [[-0.6, 1.0], [0.6, 1.0], [-0.6, -1.0], [0.6, -1.0]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.6, z); g.add(l); l.add(mesh(cyl(0.3, 0.27, 1.6, 12), skin, [0, -0.8, 0])); return l; });
  const tail = mesh(cyl(0.04, 0.02, 0.8, 6), skin, [0, 2.0, -1.75]); tail.rotation.x = -0.4; g.add(tail);
  g.userData.el = { ears, trunk, legs, head };
  return g;
};
/** walk = gait phase; curl 0..1 lifts the trunk (negative droops); flap 0..1 opens the ears */
export const poseElephant = (g: THREE.Group, walk: number, o: { curl?: number; flap?: number } = {}) => {
  const U = g.userData.el as { ears: THREE.Group[]; trunk: THREE.Group[]; legs: THREE.Group[]; head: THREE.Group };
  U.legs.forEach((l, i) => (l.rotation.x = 0.35 * Math.sin(walk + (i === 0 || i === 3 ? 0 : Math.PI))));
  const curl = o.curl ?? 0.2; U.trunk.forEach((t, i) => (t.rotation.x = i === 0 ? 0.2 - 0.3 * curl : -0.35 * curl + 0.05 * Math.sin(walk * 0.5 + i)));
  const flap = o.flap ?? 0.5; U.ears.forEach((e, j) => (e.rotation.y = (j ? 1 : -1) * (1.2 - 0.35 * flap) - (j ? 1 : -1) * 1.0));
  U.head.rotation.x = 0.04 * Math.sin(walk);
};

// ---------------- particles ----------------
type ColO = { at: V3; t0: number; t1?: number; k: number; life: number; rise: number; spread: number; size: [number, number]; col: string; op: number; seed?: number; drift?: V3 };
export class Particles {
  N = 9000; n = 0; pts: THREE.Points; pos: Float32Array; col: Float32Array; siz: Float32Array; alp: Float32Array; mat: THREE.ShaderMaterial; c = new THREE.Color();
  constructor(additive: boolean) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.N * 3); this.col = new Float32Array(this.N * 3); this.siz = new Float32Array(this.N); this.alp = new Float32Array(this.N);
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    g.setAttribute("size", new THREE.BufferAttribute(this.siz, 1)); g.setAttribute("alpha", new THREE.BufferAttribute(this.alp, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { scale: { value: 1000 } }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, vertexColors: true,
      vertexShader: `attribute float size; attribute float alpha; varying vec3 vC; varying float vA; uniform float scale;
        void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.0, size * scale / -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vC, vA * smoothstep(1.0, 0.35, d)); }`,
    });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 10;
  }
  clear() { this.n = 0; }
  put(p: V3, size: number, col: string, op: number) {
    if (this.n >= this.N) return; const i = this.n++; this.c.set(col);
    this.pos.set(p, i * 3); this.col[i * 3] = this.c.r; this.col[i * 3 + 1] = this.c.g; this.col[i * 3 + 2] = this.c.b; this.siz[i] = size; this.alp[i] = cl(op);
  }
  /** a continuous emitter: about k particles alive, each living `life` frames, rising `rise` m over its life, spread `spread` m */
  column(f: number, o: ColO) {
    if (f < o.t0) return; const step = Math.max(0.2, o.life / o.k), seed = (o.seed ?? 0) * 977 + o.at[0] * 13 + o.at[2] * 7;
    const n1 = Math.floor((f - o.t0) / step), n0 = Math.max(0, Math.ceil((f - o.t0 - o.life) / step));
    for (let n = n0; n <= n1; n++) {
      const te = o.t0 + n * step; if (o.t1 !== undefined && te > o.t1) break; const a = f - te; if (a < 0 || a >= o.life) continue;
      const u = a / o.life, r1 = hash(seed + n * 3.1), r2 = hash(seed + n * 5.7 + 1), r3 = hash(seed + n * 9.3 + 2), sp = o.spread * (0.35 + 0.65 * u);
      const dr = o.drift ?? [0, 0, 0];
      const p: V3 = [o.at[0] + (r1 - 0.5) * sp + dr[0] * u, o.at[1] + o.rise * u + (r3 - 0.5) * 0.1 * o.spread + dr[1] * u, o.at[2] + (r2 - 0.5) * sp + dr[2] * u];
      this.put(p, lerp(o.size[0], o.size[1], u), o.col, o.op * Math.min(1, u * 6) * (1 - u));
    }
  }
  flush() {
    const g = this.pts.geometry; g.setDrawRange(0, this.n);
    (["position", "color", "size", "alpha"] as const).forEach((k) => ((g.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true));
  }
}

// ---------------- the stage ----------------
export type StageO = { skyTop: string; skyHor: string; sun: V3; shadow: number; sunI?: number };
export class HRStage {
  scene = new THREE.Scene(); root = new THREE.Group();
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; base: { sun: number; hemi: number };
  skyMat: THREE.ShaderMaterial; sky0: { top: THREE.Color; hor: THREE.Color };
  puffs = new Particles(false); glowP = new Particles(true);
  figs = new Map<string, { fig: Figure; sig: string }>(); props = new Map<string, THREE.Object3D>();
  constructor(o: StageO) {
    this.scene.add(this.root); this.scene.add(this.puffs.pts); this.scene.add(this.glowP.pts);
    this.sky0 = { top: new THREE.Color(o.skyTop), hor: new THREE.Color(o.skyHor) };
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: this.sky0.top.clone() }, hor: { value: this.sky0.hor.clone() } }, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float k = smoothstep(-0.02, 0.45, vP.y); gl_FragColor = vec4(mix(hor, top, k), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), this.skyMat); sky.renderOrder = -1; sky.frustumCulled = false; this.scene.add(sky);
    this.base = { sun: o.sunI ?? 2.6, hemi: 1.15 };
    this.hemi = new THREE.HemisphereLight("#eef4ff", "#7a6a58", this.base.hemi); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff2dc", this.base.sun); this.sun.position.set(...o.sun); this.sun.castShadow = true;
    const s = o.shadow / 2, sc = this.sun.shadow.camera; sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = 0.5; sc.far = 400;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
  }
  groundPlane(col: string, size: number, y = 0) {
    const g = new THREE.Mesh(new THREE.CircleGeometry(1400, 48), new THREE.MeshStandardMaterial({ color: col, roughness: 1 }));
    g.rotation.x = -Math.PI / 2; g.position.y = y - 0.03; g.receiveShadow = true; g.userData.size = size; this.scene.add(g);
  }
  /** particle size scale for the current view (px height / (2 tan(fov/2))) */
  setView(hPx: number, fovDeg: number) { const k = hPx / (2 * Math.tan((fovDeg * Math.PI) / 360)); this.puffs.mat.uniforms.scale.value = k; this.glowP.mat.uniforms.scale.value = k; }
  reset() {
    this.figs.forEach((v) => (v.fig.visible = false)); this.props.forEach((p) => (p.visible = false));
    this.puffs.clear(); this.glowP.clear();
    this.skyMat.uniforms.top.value.copy(this.sky0.top); this.skyMat.uniforms.hor.value.copy(this.sky0.hor);
    this.sun.intensity = this.base.sun; this.hemi.intensity = this.base.hemi;
  }
  finish() { this.puffs.flush(); this.glowP.flush(); }
  prop<T extends THREE.Object3D>(key: string, make: () => T): T {
    let p = this.props.get(key) as T | undefined; if (!p) { p = make(); this.root.add(p); this.props.set(key, p); }
    p.visible = true; return p;
  }
  act(key: string, o: PersonOpts, p: V3, ry: number, pose: string, ph: number, a: ActO = {}): Figure {
    const sig = JSON.stringify(o); let e = this.figs.get(key);
    if (!e || e.sig !== sig) { if (e) this.root.remove(e.fig); e = { fig: person(o), sig }; this.root.add(e.fig); this.figs.set(key, e); }
    const fig = e.fig; fig.visible = true; fig.position.set(p[0], p[1], p[2]); fig.rotation.y = ry; posePerson(fig, pose, ph, a); return fig;
  }
  /** a short burst (dust + sparks) at frame t0 */
  impact(f: number, key: string, t0: number, at: V3, col: string, size = 1) {
    if (f < t0 || f > t0 + 14) return; void key;
    this.puffs.column(f, { at, t0, t1: t0 + 3, k: 12, life: 12, rise: 0.4 * size, spread: 1.0 * size, size: [0.15 * size, 0.5 * size], col: "#d8d0c0", op: 0.7, seed: t0 });
    this.glowP.column(f, { at, t0, t1: t0 + 2, k: 10, life: 8, rise: 0.6 * size, spread: 0.8 * size, size: [0.08 * size, 0.04 * size], col, op: 1, seed: t0 + 1 });
  }
  pose(f: number): Cam { void f; return { pos: [-10, 2, 0], look: [0, 1, 0] }; }
}
