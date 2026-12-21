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
// Layered low-poly figures: jointed arms (shoulder/elbow/hand with thumb) and legs (hip/knee/foot with sandal straps); a face with
// eye whites, irises, highlights, brows that follow the expression, ears, nose, cheeks; clothing in layers (tunic body + sleeves,
// flared skirt with a hem band and folds, collar trim, belt with buckle, sash/toga drape, cape with clasps); detailed hats and props.
export type PersonOpts = {
  tunic: string; legs?: string; robe?: boolean; skin?: string; hair?: string; beard?: string;
  hat?: "laurel" | "persian" | "turban" | "roman" | "headband" | "hood" | "tricorn" | "none"; hatCol?: string;
  sash?: string; belt?: string; cape?: string; shield?: string;
};
export type Figure = THREE.Group;
type Parts = {
  hip: THREE.Group; legL: THREE.Group; legR: THREE.Group; kneeL: THREE.Group; kneeR: THREE.Group; footL: THREE.Group; footR: THREE.Group;
  torso: THREE.Group; armL: THREE.Group; armR: THREE.Group; elbL: THREE.Group; elbR: THREE.Group; head: THREE.Group; hand: THREE.Group;
  mouths: Record<string, THREE.Object3D>; brows: THREE.Mesh[]; eyes: THREE.Group[]; held: Record<string, THREE.Object3D>; skirt: THREE.Mesh;
};
const THIGH = 0.44, SHIN = 0.42, FOOT = 0.06, LEG = THIGH + SHIN + FOOT;   // hip height 0.92
const UPPER = 0.29, FORE = 0.26;
const MC = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string, r = 0.8, m = 0) => { const k = `${c}|${r}|${m}`; let x = MC.get(k); if (!x) { x = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); MC.set(k, x); } return x; };
const shade = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0: number, r1: number, h: number, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const sph = (r: number, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const ell = (r: number, sx: number, sy: number, sz: number, m: THREE.Material, p: V3, shadow = true) => { const o = mesh(sph(r), m, p, shadow); o.scale.set(sx, sy, sz); return o; };
/** a cylinder with soft vertical folds (cloth) */
const folds = (r0: number, r1: number, h: number, amp = 0.012, k = 9, t0 = 0, tl = Math.PI * 2) => {
  const g = new THREE.CylinderGeometry(r0, r1, h, 36, 3, true, t0, tl), p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), w = 1 + (amp / Math.max(0.05, Math.hypot(x, z))) * Math.sin(a * k) * (0.5 - y / h); p.setX(i, x * w); p.setZ(i, z * w); }
  g.computeVertexNormals(); return g;
};
const rx = <T extends THREE.Object3D>(o: T, a: number) => { o.rotation.x = a; return o; };
const DARK = "#1c1410", WHITE = "#f8f4ec", GOLD = "#d8b040";

const heldItem = (k: string): THREE.Object3D => {
  const g = new THREE.Group();
  const wood = mat("#8a5a30"), dwood = mat("#5a3a20"), iron = mat("#6a6a70", 0.35, 0.6), clay = mat("#b05a30"), rope = mat("#c8a870", 0.9);
  switch (k) {
    case "torch": {
      g.add(mesh(cyl(0.022, 0.03, 0.55, 8), wood, [0, 0.12, 0.02])); g.add(mesh(cyl(0.045, 0.04, 0.1, 10), rope, [0, 0.38, 0.02]));
      g.add(mesh(new THREE.ConeGeometry(0.075, 0.24, 10), glow("#ff8a20", 0.95), [0, 0.53, 0.02], false)); g.add(mesh(new THREE.ConeGeometry(0.04, 0.16, 8), glow("#fff0a0"), [0, 0.5, 0.02], false));
      break; }
    case "pot": {
      g.add(mesh(cyl(0.13, 0.11, 0.06, 14), clay, [0, -0.17, 0.12])); g.add(ell(0.16, 1, 0.8, 1, clay, [0, -0.05, 0.12]));
      g.add(rx(mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 16), mat("#8a4020"), [0, 0.07, 0.12]), Math.PI / 2));
      g.add(mesh(cyl(0.1, 0.1, 0.01, 14), glow("#ff7a20"), [0, 0.07, 0.12], false)); for (let i = 0; i < 4; i++) g.add(mesh(sph(0.03, 6, 5), glow("#ffb040"), [0.05 * Math.cos(i * 1.6), 0.08, 0.12 + 0.05 * Math.sin(i * 1.6)], false));
      break; }
    case "scroll": { const r = mesh(cyl(0.04, 0.04, 0.3, 12), mat("#f0e0b0"), [0, 0, 0.05]); r.rotation.z = Math.PI / 2; g.add(r); for (const s of [-1, 1]) { const e = mesh(cyl(0.025, 0.025, 0.05, 8), dwood, [s * 0.17, 0, 0.05]); e.rotation.z = Math.PI / 2; g.add(e); } break; }
    case "pick": { g.add(mesh(cyl(0.02, 0.022, 0.75, 8), wood, [0, 0.25, 0])); const t = new THREE.Group(); t.position.set(0, 0.6, 0); g.add(t);
      for (const s of [-1, 1]) { const c = mesh(new THREE.ConeGeometry(0.03, 0.26, 6), iron, [s * 0.13, 0, 0]); c.rotation.z = -s * (Math.PI / 2 + 0.25); t.add(c); } t.add(mesh(box(0.07, 0.07, 0.06), iron)); break; }
    case "basket": { g.add(mesh(cyl(0.22, 0.16, 0.24, 16), mat("#c8a060", 0.95), [0, 0, 0.18])); for (let i = 0; i < 3; i++) g.add(rx(mesh(new THREE.TorusGeometry(0.17 + i * 0.022, 0.012, 5, 18), mat("#a8803c"), [0, -0.08 + i * 0.08, 0.18]), Math.PI / 2));
      g.add(ell(0.2, 1, 0.35, 1, mat("#d8c8a8", 1), [0, 0.12, 0.18])); break; }
    case "ice": { const m = new THREE.MeshStandardMaterial({ color: "#dff4ff", roughness: 0.12, transparent: true, opacity: 0.88 });
      const b = mesh(box(0.34, 0.24, 0.34), m, [0, 0.06, 0.17]); g.add(b); g.add(mesh(box(0.3, 0.02, 0.3), mat("#ffffff", 0.3), [0, 0.19, 0.17])); g.add(mesh(box(0.36, 0.03, 0.03), rope, [0, 0.06, 0.17])); break; }
    case "cup": g.add(mesh(cyl(0.07, 0.05, 0.1, 12), mat("#3a6ab0", 0.4), [0, 0.04, 0.04])); g.add(mesh(new THREE.TorusGeometry(0.03, 0.01, 5, 10), mat("#3a6ab0", 0.4), [0.075, 0.04, 0.04])); g.add(ell(0.065, 1, 0.8, 1, mat("#fff6f0", 0.5), [0, 0.1, 0.04])); g.add(mesh(sph(0.02, 6, 5), mat("#e03a4a", 0.4), [0, 0.15, 0.04])); break;
    case "bucket": { g.add(mesh(cyl(0.14, 0.11, 0.24, 14), wood, [0, -0.2, 0])); for (const y of [-0.28, -0.12]) g.add(rx(mesh(new THREE.TorusGeometry(0.13 + (y + 0.2) * 0.12, 0.01, 5, 18), iron, [0, y, 0]), Math.PI / 2));
      g.add(mesh(cyl(0.125, 0.125, 0.01, 14), mat("#4a9ac8", 0.1), [0, -0.1, 0])); const h = mesh(new THREE.TorusGeometry(0.14, 0.008, 4, 16, Math.PI), iron, [0, -0.08, 0]); g.add(h); break; }
    case "log": { const l = mesh(cyl(0.09, 0.085, 0.75, 10), wood, [0, -0.05, 0.2]); l.rotation.z = Math.PI / 2; g.add(l); for (const s of [-1, 1]) { const e = mesh(cyl(0.075, 0.075, 0.01, 10), mat("#d8b080"), [s * 0.376, -0.05, 0.2]); e.rotation.z = Math.PI / 2; g.add(e); } break; }
    case "saw": { g.add(mesh(box(0.012, 0.13, 0.6), iron, [0, 0, 0.32])); for (let i = 0; i < 12; i++) { const t = mesh(new THREE.ConeGeometry(0.012, 0.03, 4), iron, [0, -0.075, 0.05 + i * 0.05], false); t.rotation.x = Math.PI; g.add(t); } g.add(mesh(box(0.04, 0.12, 0.12), wood, [0, 0.02, 0])); break; }
    case "sabre": { g.add(mesh(cyl(0.022, 0.022, 0.12, 8), dwood, [0, 0.02, 0])); g.add(mesh(box(0.14, 0.02, 0.04), mat(GOLD, 0.4, 0.6), [0, 0.09, 0])); for (let i = 0; i < 5; i++) { const b = mesh(box(0.012, 0.13, 0.04 - i * 0.004), mat("#d8dce4", 0.2, 0.9), [0, 0.16 + i * 0.12, 0.012 * i * i]); b.rotation.x = 0.1 * i; g.add(b); } break; }
    case "shovel": g.add(mesh(cyl(0.02, 0.022, 0.9, 8), wood, [0, 0.3, 0])); g.add(mesh(box(0.2, 0.26, 0.025), iron, [0, -0.25, 0.02])); break;
    case "axe": { g.add(mesh(cyl(0.02, 0.022, 0.8, 8), wood, [0, 0.25, 0])); const hd = mesh(box(0.03, 0.16, 0.2), iron, [0, 0.6, 0.09]); g.add(hd); g.add(mesh(box(0.035, 0.2, 0.03), mat("#c8c8d0", 0.25, 0.8), [0, 0.6, 0.19])); break; }
    case "spear": g.add(mesh(cyl(0.018, 0.02, 1.9, 8), wood, [0, 0.4, 0])); g.add(mesh(new THREE.ConeGeometry(0.045, 0.24, 6), iron, [0, 1.46, 0])); g.add(mesh(cyl(0.025, 0.025, 0.06, 8), mat(GOLD, 0.4, 0.6), [0, 1.33, 0])); break;
  }
  return g;
};

export const person = (o: PersonOpts): Figure => {
  const fig = new THREE.Group(); fig.rotation.order = "YXZ";
  const skinC = o.skin ?? skinTone(1), skin = mat(skinC, 0.65), tun = mat(o.tunic, 0.85), trim = mat(shade(o.tunic, 0.72), 0.85);
  const legM = mat(o.legs ?? skinC, o.legs && o.legs !== skinC ? 0.85 : 0.65), leather = mat("#6a4224", 0.7), hairM = mat(o.hair ?? "#2a1e16", 0.9);
  const hip = new THREE.Group(); hip.position.y = LEG; fig.add(hip);                          // children[0] = hip (episodes rely on it)
  // legs: hip group (x = +-0.1, y = 0) -> knee -> foot
  const L = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.1, 0, 0); hip.add(g);
    g.add(mesh(cyl(0.075, 0.06, THIGH, 10), legM, [0, -THIGH / 2, 0]));
    const knee = new THREE.Group(); knee.position.y = -THIGH; g.add(knee); knee.add(mesh(sph(0.062, 10, 8), legM));
    knee.add(mesh(cyl(0.058, 0.045, SHIN, 10), legM, [0, -SHIN / 2, 0])); knee.add(ell(0.05, 1, 1.2, 0.8, legM, [0, -0.12, -0.02]));   // calf
    const foot = new THREE.Group(); foot.position.y = -SHIN; knee.add(foot);
    foot.add(ell(0.05, 1, 0.6, 2.0, skin, [0, -0.025, 0.045])); foot.add(mesh(box(0.11, 0.018, 0.24), leather, [0, -FOOT + 0.009, 0.045]));
    foot.add(rx(mesh(new THREE.TorusGeometry(0.05, 0.008, 4, 12), leather, [0, -0.02, 0.07]), Math.PI / 2)); foot.add(rx(mesh(new THREE.TorusGeometry(0.05, 0.008, 4, 12), leather, [0, 0.02, 0]), Math.PI / 2));
    return { g, knee, foot };
  });
  // torso: chest, shoulders, tunic layers
  const torso = new THREE.Group(); hip.add(torso);
  const chest = mesh(folds(0.2, 0.17, 0.58, 0.006, 11), tun, [0, 0.31, 0]); chest.scale.z = 0.78; torso.add(chest);
  torso.add(ell(0.2, 1, 0.55, 0.78, tun, [0, 0.58, 0]));                                    // shoulder line
  const skirt = mesh(folds(0.19, o.robe ? 0.32 : 0.27, o.robe ? 0.82 : 0.36, o.robe ? 0.02 : 0.014), tun, [0, o.robe ? -0.37 : -0.14, 0]);
  (skirt.material as THREE.Material).side = THREE.DoubleSide; skirt.scale.z = 0.85; torso.add(skirt);
  const hemY = o.robe ? -0.78 : -0.32, hemR = o.robe ? 0.32 : 0.27;
  const hem = mesh(new THREE.TorusGeometry(hemR, 0.014, 5, 28), trim, [0, hemY, 0]); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.85; torso.add(hem);
  const col = mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 18), trim, [0, 0.62, 0.01]); col.rotation.x = Math.PI / 2 - 0.2; torso.add(col);
  if (o.belt) { const b = mesh(cyl(0.188, 0.188, 0.055, 18), mat(o.belt, 0.6), [0, 0.04, 0]); b.scale.z = 0.8; torso.add(b); torso.add(mesh(box(0.07, 0.06, 0.02), mat(GOLD, 0.35, 0.7), [0, 0.04, 0.155])); }
  if (o.sash) {   // toga-style drape: over the left shoulder, across the chest, hanging at the back
    const sm = mat(o.sash, 0.8); const a = mesh(box(0.12, 0.78, 0.025), sm, [-0.02, 0.3, 0.158]); a.rotation.z = -0.62; torso.add(a);
    const b = mesh(box(0.12, 0.6, 0.025), sm, [-0.08, 0.32, -0.158]); b.rotation.z = 0.5; torso.add(b);
    torso.add(ell(0.08, 1.2, 0.6, 1.4, sm, [-0.16, 0.6, 0])); const t = mesh(box(0.11, 0.42, 0.02), sm, [0.13, -0.08, 0.17]); t.rotation.z = 0.08; torso.add(t);
  }
  if (o.cape) { const c = mesh(folds(0.22, 0.36, 1.0, 0.02, 7, Math.PI / 2 + 0.25, Math.PI - 0.5), mat(o.cape, 0.85), [0, 0.1, -0.02]); (c.material as THREE.Material).side = THREE.DoubleSide; c.scale.z = 0.8; torso.add(c);
    for (const s of [-1, 1]) torso.add(mesh(sph(0.03, 8, 6), mat(GOLD, 0.35, 0.7), [s * 0.15, 0.58, 0.1])); }
  // arms: shoulder -> elbow -> hand (+thumb); short sleeves in the tunic colour
  const A = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.25, 0.55, 0); torso.add(g);
    g.add(mesh(sph(0.07, 10, 8), tun)); g.add(mesh(cyl(0.072, 0.066, 0.16, 10), tun, [0, -0.07, 0]));         // sleeve
    g.add(mesh(cyl(0.055, 0.048, UPPER, 10), skin, [0, -UPPER / 2, 0]));
    const elb = new THREE.Group(); elb.position.y = -UPPER; g.add(elb); elb.add(mesh(sph(0.049, 8, 6), skin));
    elb.add(mesh(cyl(0.047, 0.038, FORE, 10), skin, [0, -FORE / 2, 0])); if (o.robe) elb.add(rx(mesh(new THREE.TorusGeometry(0.045, 0.008, 4, 10), mat(GOLD, 0.4, 0.6), [0, -FORE + 0.04, 0]), Math.PI / 2));
    const hand = new THREE.Group(); hand.position.y = -FORE - 0.04; elb.add(hand);
    hand.add(ell(0.048, 0.8, 1.1, 1, skin, [0, 0, 0.005])); const th = ell(0.018, 1, 1.8, 1, skin, [-s * 0.035, 0.01, 0.03]); th.rotation.z = s * 0.5; hand.add(th);
    return { g, elb, hand };
  });
  if (o.shield) { const sh = new THREE.Group(); sh.position.set(-0.07, -0.12, 0.05); A[0].elb.add(sh); const d = mesh(cyl(0.32, 0.32, 0.05, 24), mat(o.shield, 0.5), [0, 0, 0]); d.rotation.z = Math.PI / 2; sh.add(d);
    const rim = mesh(new THREE.TorusGeometry(0.32, 0.02, 6, 28), mat("#8a8a90", 0.35, 0.6), [-0.03, 0, 0]); rim.rotation.y = Math.PI / 2; sh.add(rim); sh.add(mesh(sph(0.07, 10, 8), mat(GOLD, 0.3, 0.7), [-0.04, 0, 0])); }
  // neck + head
  torso.add(mesh(cyl(0.06, 0.07, 0.14, 10), skin, [0, 0.66, 0]));
  const head = new THREE.Group(); head.position.y = 0.82; torso.add(head);
  head.add(ell(0.15, 0.95, 1.06, 1, skin, [0, 0.03, 0]));
  head.add(ell(0.1, 1.05, 0.7, 0.9, skin, [0, -0.07, 0.035]));                               // jaw
  for (const s of [-1, 1]) { head.add(ell(0.035, 0.5, 1, 0.8, skin, [s * 0.145, 0.02, -0.005])); head.add(ell(0.032, 1, 0.6, 0.4, mat("#" + new THREE.Color(skinC).lerp(new THREE.Color("#ff7a7a"), 0.35).getHexString(), 0.8), [s * 0.085, -0.03, 0.12], false)); }
  const nose = ell(0.03, 0.8, 1.1, 1, skin, [0, 0.0, 0.15]); head.add(nose);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * 0.056, 0.05, 0.128); head.add(e);
    e.add(ell(0.03, 1, 0.85, 0.5, mat(WHITE, 0.4), [0, 0, 0], false)); e.add(mesh(sph(0.018, 10, 8), mat("#3a2414", 0.3), [0, -0.002, 0.012], false));
    e.add(mesh(sph(0.009, 8, 6), mat("#050505", 0.2), [0, -0.002, 0.022], false)); e.add(mesh(sph(0.004, 6, 4), mat("#ffffff", 0.1), [0.005, 0.006, 0.026], false));
    return e;
  });
  const brows = [-1, 1].map((s) => { const b = mesh(box(0.058, 0.014, 0.014), hairM, [s * 0.058, 0.098, 0.14], false); head.add(b); return b; });
  const mouths: Record<string, THREE.Object3D> = {}; const lip = mat("#7a2a24", 0.6), inner = mat("#3a0e0c", 0.8), teeth = mat(WHITE, 0.4);
  const arc = (up: number, w = 0.042) => { const t = mesh(new THREE.TorusGeometry(w, 0.009, 5, 12, Math.PI), lip, [0, up > 0 ? -0.045 : -0.075, 0.14], false); t.rotation.z = up > 0 ? Math.PI : 0; return t; };
  mouths.calm = mesh(box(0.055, 0.011, 0.012), lip, [0, -0.06, 0.142], false);
  mouths.smile = arc(1);
  { const g = new THREE.Group(); g.position.set(0, -0.06, 0.138); const m = mesh(new THREE.CircleGeometry(0.045, 14, Math.PI, Math.PI), inner, [0, 0.012, 0], false); g.add(m); g.add(mesh(box(0.07, 0.014, 0.004), teeth, [0, 0.006, 0.002], false)); mouths.grin = g; }
  mouths.frown = arc(-1, 0.036);
  { const g = new THREE.Group(); g.position.set(0, -0.065, 0.14); const m = mesh(new THREE.CircleGeometry(0.026, 14), inner, [0, 0, 0], false); m.scale.y = 1.35; g.add(m); const r = mesh(new THREE.TorusGeometry(0.027, 0.007, 5, 14), lip, [0, 0, 0], false); r.scale.y = 1.35; g.add(r); mouths.o = g; }
  Object.values(mouths).forEach((m) => head.add(m));
  if (o.hair) {
    head.add(mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, [0, 0.04, -0.012]));
    head.add(ell(0.15, 1, 0.9, 0.7, hairM, [0, 0.0, -0.06]));                                // back of the head
    for (const s of [-1, 1]) head.add(ell(0.05, 0.6, 1.2, 1, hairM, [s * 0.135, 0.06, 0.03]));  // sideburns / temples
    for (let i = 0; i < 5; i++) head.add(ell(0.035, 1.2, 0.7, 1, hairM, [-0.08 + i * 0.04, 0.135, 0.1 - Math.abs(i - 2) * 0.012], false)); // fringe curls
  }
  if (o.beard) { const bm = mat(o.beard, 0.95); head.add(ell(0.11, 1.05, 0.75, 0.85, bm, [0, -0.09, 0.04])); for (const s of [-1, 1]) head.add(ell(0.05, 0.9, 1.3, 0.8, bm, [s * 0.1, -0.04, 0.06]));
    const mu = ell(0.03, 1.8, 0.55, 0.8, bm, [0, -0.035, 0.145], false); head.add(mu); }
  const hc = mat(o.hatCol ?? "#c8a060", 0.7);
  switch (o.hat) {
    case "laurel": for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; if (Math.abs(Math.sin(a / 2)) < 0.12) continue; const l = ell(0.035, 1, 0.45, 1.8, hc, [0.158 * Math.sin(a), 0.1 + 0.012 * Math.sin(i * 2.3), 0.158 * Math.cos(a)], false); l.rotation.set(0.5, a + 0.7, 0); head.add(l); } break;
    case "persian": { head.add(mesh(folds(0.13, 0.158, 0.34, 0.008, 12), hc, [0, 0.27, -0.01])); head.add(ell(0.13, 1, 0.5, 1, hc, [0, 0.44, -0.01])); head.add(rx(mesh(new THREE.TorusGeometry(0.157, 0.02, 6, 20), mat(GOLD, 0.35, 0.6), [0, 0.12, -0.01]), Math.PI / 2)); break; }
    case "turban": for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.13 - i * 0.025, 0.055, 8, 18), hc, [0, 0.11 + i * 0.06, 0]); t.rotation.set(Math.PI / 2 + (i - 1) * 0.15, 0, i * 0.3); head.add(t); } head.add(mesh(sph(0.03, 8, 6), mat("#d03a3a", 0.3), [0, 0.16, 0.17])); break;
    case "roman": { const st = mat("#a8a8b0", 0.3, 0.7); head.add(mesh(new THREE.SphereGeometry(0.168, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), st, [0, 0.05, 0])); head.add(rx(mesh(new THREE.TorusGeometry(0.165, 0.016, 5, 22), st, [0, 0.05, 0]), Math.PI / 2));
      for (const s of [-1, 1]) head.add(mesh(box(0.012, 0.13, 0.08), st, [s * 0.16, -0.03, 0.04])); head.add(mesh(box(0.035, 0.12, 0.3), hc, [0, 0.26, -0.01])); head.add(mesh(box(0.2, 0.02, 0.06), st, [0, 0.05, -0.16])); break; }
    case "headband": head.add(rx(mesh(new THREE.TorusGeometry(0.155, 0.02, 6, 20), hc, [0, 0.1, 0]), Math.PI / 2)); { const t = ell(0.025, 1, 2.2, 0.6, hc, [0.02, 0.06, -0.16]); t.rotation.z = 0.4; head.add(t); } break;
    case "tricorn": { const tc = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 3), mat("#1a1414", 0.8), [0, 0.13, 0]); tc.rotation.y = Math.PI / 6; head.add(tc); head.add(mesh(new THREE.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#1a1414", 0.8), [0, 0.13, 0])); const rim = mesh(new THREE.TorusGeometry(0.2, 0.015, 4, 3), mat(GOLD, 0.4, 0.6), [0, 0.17, 0]); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI / 6; head.add(rim); head.add(mesh(sph(0.035, 8, 6), mat("#f4f0e6"), [0, 0.2, 0.17])); break; }
    case "hood": { const h = mesh(new THREE.SphereGeometry(0.185, 16, 10, Math.PI * 0.75, Math.PI * 1.5, 0, Math.PI * 0.65), hc, [0, 0.03, -0.012]); (h.material as THREE.Material).side = THREE.DoubleSide; head.add(h); torso.add(ell(0.2, 1.1, 0.35, 0.9, hc, [0, 0.62, -0.02])); break; }
  }
  fig.userData.parts = { hip, legL: L[0].g, legR: L[1].g, kneeL: L[0].knee, kneeR: L[1].knee, footL: L[0].foot, footR: L[1].foot, torso, armL: A[0].g, armR: A[1].g, elbL: A[0].elb, elbR: A[1].elb, head, hand: A[1].hand, mouths, brows, eyes, held: {}, skirt } as Parts;
  fig.traverse((c) => { if ((c as THREE.Mesh).isMesh && c.castShadow !== false) (c as THREE.Mesh).castShadow = true; });
  return fig;
};

export type ActO = { face?: string; held?: string; armR?: number; armL?: number; pitch?: number };
/** pose a figure: pose name + phase (e.g. f * 0.4) */
export const posePerson = (fig: Figure, pose: string, ph: number, o: ActO = {}) => {
  const P = fig.userData.parts as Parts; const s = Math.sin(ph), c = Math.cos(ph);
  let lL = 0, lR = 0, kL = 0, kR = 0, aL = 0, aR = 0, aLz = 0, aRz = 0, eL = -0.15, eR = -0.15, hipY = LEG, lean = 0, bob = 0, headX = 0, headY = 0;
  switch (pose) {
    case "run": lL = 0.95 * s; lR = -0.95 * s; kL = 1.3 * Math.max(0, -c); kR = 1.3 * Math.max(0, c); aL = -0.9 * s; aR = 0.9 * s; eL = eR = -1.2; bob = 0.08 * Math.abs(c); lean = 0.32; break;
    case "walk": lL = 0.5 * s; lR = -0.5 * s; kL = 0.7 * Math.max(0, -c); kR = 0.7 * Math.max(0, c); aL = -0.4 * s; aR = 0.4 * s; eL = eR = -0.35; bob = 0.025 * Math.abs(c); lean = 0.05; break;
    case "carry": lL = 0.4 * s; lR = -0.4 * s; kL = 0.6 * Math.max(0, -c); kR = 0.6 * Math.max(0, c); aL = -0.55; aR = -0.55; eL = eR = -1.05; bob = 0.02 * Math.abs(c); lean = -0.04; break;
    case "stand": aL = 0.05 * Math.sin(ph * 0.3); aR = -0.05 * Math.sin(ph * 0.3); aLz = 0.06; aRz = -0.06; headY = 0.12 * Math.sin(ph * 0.11); break;
    case "cheer": aL = -2.7 + 0.2 * s; aR = -2.7 - 0.2 * s; aLz = 0.35; aRz = -0.35; eL = eR = -0.3; bob = 0.06 * Math.abs(s); kL = kR = 0.25 * Math.abs(s); headX = -0.15; break;
    case "shock": aL = -2.3; aR = -2.3; aLz = 0.55; aRz = -0.55; eL = eR = -0.45; lean = -0.14; headX = -0.12; break;
    case "point": aR = -1.5; eR = -0.05; aL = 0.1; eL = -0.3; headY = 0; break;
    case "sit": hipY = 0.47; lL = -1.5; lR = -1.5; kL = 1.5; kR = 1.5; aL = -0.35; aR = -0.35; eL = eR = -0.8; break;
    case "kneel": hipY = 0.5; lL = -1.45; kL = 1.5; lR = 0.15; kR = 1.55; aL = -0.35; aR = -0.6; eL = -0.6; eR = -0.9; lean = 0.1; break;
    case "stir": aL = -0.7 + 0.15 * s; aR = -0.7 + 0.15 * c; eL = -0.8 + 0.2 * c; eR = -0.8 + 0.2 * s; lean = 0.15; kL = kR = 0.12; break;
    case "dig": aL = -1.5 - 0.9 * s; aR = -1.5 - 0.9 * s; eL = eR = -0.35 - 0.3 * Math.max(0, s); lean = 0.25 + 0.15 * s; lL = -0.25; lR = 0.2; kL = 0.35; kR = 0.15; break;
    case "climb": aL = -2.6 + 0.5 * s; aR = -2.6 - 0.5 * s; eL = eR = -0.4; lL = -0.7 * Math.max(0, s); lR = -0.7 * Math.max(0, -s); kL = 1.2 * Math.max(0, s); kR = 1.2 * Math.max(0, -s); lean = 0.2; break;
  }
  if (o.armR !== undefined) { aR = o.armR; aRz = 0; eR = -0.2; }
  if (o.armL !== undefined) { aL = o.armL; aLz = 0; eL = -0.2; }
  const held = o.held && o.held !== "none" ? o.held : null;
  if (held && o.armR === undefined && ["stand", "walk", "point"].includes(pose)) { aR = Math.min(aR, -0.35); eR = Math.min(eR, -0.9); }
  P.hip.position.y = hipY + bob; P.legL.rotation.x = lL; P.legR.rotation.x = lR; P.kneeL.rotation.x = kL; P.kneeR.rotation.x = kR;
  P.footL.rotation.x = -(lL + kL); P.footR.rotation.x = -(lR + kR);                // keep soles roughly flat
  P.armL.rotation.set(aL, 0, aLz); P.armR.rotation.set(aR, 0, aRz); P.elbL.rotation.x = eL; P.elbR.rotation.x = eR;
  P.torso.rotation.x = lean; P.head.rotation.set(headX, headY, 0);
  P.skirt.scale.x = 1 + 0.12 * Math.abs(lL - lR) * (pose === "sit" ? 0 : 1);
  const face = o.face ?? "calm"; Object.entries(P.mouths).forEach(([k, m]) => (m.visible = k === face));
  const bro = { calm: [0, 0], smile: [0.01, 0.1], grin: [0.015, 0.15], frown: [-0.012, -0.4], o: [0.025, 0.25] }[face as "calm"] ?? [0, 0];
  P.brows.forEach((b, i) => { b.position.y = 0.098 + bro[0]; b.rotation.z = (i ? -1 : 1) * bro[1]; });
  const blink = Math.sin(ph * 0.23 + fig.id) > 0.996 ? 0.15 : face === "o" ? 1.25 : face === "grin" ? 0.8 : 1;
  P.eyes.forEach((e) => (e.scale.y = blink));
  Object.values(P.held).forEach((h) => (h.visible = false));
  if (held) { if (!P.held[held]) { const h = heldItem(held); P.hand.add(h); P.held[held] = h; } const h = P.held[held]; h.visible = true; h.rotation.x = -(aR + eR + lean); }
  fig.rotation.x = o.pitch ?? 0;
};

// ---------------- the elephant ----------------
export const elephant = (o: { blanket?: string; trim?: string } = {}): THREE.Group => {
  // faces +z. Reads as an elephant at small sizes: capsule body, domed head, long curling trunk, white curved tusks,
  // big floppy ears (pink inside), pillar legs with toenails, thin tail with a tuft.
  const g = new THREE.Group(); g.rotation.order = "YXZ";
  const skin = mat("#8c8782", 0.92), dskin = mat("#6e6964", 0.95), pink = mat("#d89a94", 0.8), tusk = mat("#fbf6ea", 0.3), nail = mat("#ece4d0", 0.5);
  const bodyG = new THREE.Group(); g.add(bodyG);                                               // bobs while walking
  const body = mesh(new THREE.CapsuleGeometry(1.05, 1.55, 8, 20), skin, [0, 2.2, -0.1]); body.rotation.x = Math.PI / 2; body.scale.set(0.95, 1, 1.02); bodyG.add(body);
  bodyG.add(ell(0.95, 1.0, 0.9, 1.0, skin, [0, 2.45, 0.75]));                                 // shoulders (higher than the rump)
  bodyG.add(ell(0.9, 1.0, 0.9, 1.0, skin, [0, 2.25, -0.95]));
  bodyG.add(ell(0.7, 1.2, 0.45, 2.3, dskin, [0, 1.5, -0.05]));                                // belly shadow
  if (o.blanket) { const bl = mat(o.blanket, 0.85), tr = mat(o.trim ?? "#e0b030", 0.5, 0.3);
    const c = mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.45, 28, 1, true, Math.PI * 0.4, Math.PI * 1.2), bl, [0, 2.25, 0.1]); c.rotation.set(0, Math.PI / 2, Math.PI / 2); (c.material as THREE.Material).side = THREE.DoubleSide; bodyG.add(c);
    for (const s of [-1, 1]) { bodyG.add(mesh(box(0.05, 0.09, 1.47), tr, [s * 0.92, 1.6, 0.1])); for (let i = 0; i < 4; i++) bodyG.add(mesh(sph(0.055, 6, 5), tr, [s * 0.94, 1.52, -0.5 + i * 0.4])); }
    bodyG.add(mesh(box(0.9, 0.12, 0.7), mat("#6a3a1a", 0.6), [0, 3.36, 0.2])); }
  // head: big dome + forehead bulge, set low and forward
  const head = new THREE.Group(); head.position.set(0, 2.75, 1.75); bodyG.add(head);
  head.add(ell(0.78, 0.92, 1.0, 0.95, skin, [0, 0, 0]));
  head.add(ell(0.42, 1.25, 0.8, 1, skin, [0, 0.55, 0.1]));                                     // the dome
  head.add(ell(0.4, 1.1, 1.0, 1, skin, [0, -0.3, 0.42]));                                      // trunk root / upper lip
  for (const s of [-1, 1]) {
    head.add(ell(0.075, 1, 0.75, 0.5, mat("#f4f0e8", 0.4), [s * 0.5, 0.1, 0.5], false)); head.add(mesh(sph(0.045, 8, 6), mat("#16100c", 0.2), [s * 0.53, 0.1, 0.53], false));
    head.add(mesh(sph(0.016, 5, 4), mat("#ffffff", 0.1), [s * 0.55, 0.12, 0.56], false));
    const lid = mesh(new THREE.TorusGeometry(0.08, 0.014, 4, 10, Math.PI), dskin, [s * 0.52, 0.12, 0.52], false); lid.rotation.y = s * 0.9; head.add(lid);
  }
  // ears: a big rounded flap on each side, hinged at the front edge; pink inside, grey outside
  const earShape = new THREE.Shape(); earShape.moveTo(0, 0.35); earShape.bezierCurveTo(-0.55, 0.75, -1.35, 0.6, -1.3, -0.2); earShape.bezierCurveTo(-1.25, -0.9, -0.7, -1.3, -0.35, -1.25); earShape.bezierCurveTo(-0.1, -1.0, 0.05, -0.6, 0, 0.35);
  const earG = new THREE.ShapeGeometry(earShape, 16), innG = new THREE.ShapeGeometry(earShape, 16); innG.scale(0.8, 0.8, 1); innG.translate(-0.08, -0.12, 0);
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.62, 0.15, -0.05); head.add(e);
    const pivot = new THREE.Group(); pivot.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; e.add(pivot);       // shape x -> backwards (-z)
    const outer = mesh(earG, mat("#8c8782", 0.92), [0, 0, 0]); (outer.material as THREE.Material).side = THREE.DoubleSide; outer.scale.x = s > 0 ? -1 : 1; pivot.add(outer);
    const inner = mesh(innG, pink, [0, 0, -s * 0.02 * 0], false); inner.scale.x = s > 0 ? -1 : 1; inner.position.x = 0; inner.position.z = s > 0 ? -0.015 : 0.015; pivot.add(inner);
    if (s > 0) inner.position.z = -0.015; else inner.position.z = 0.015;
    return e; });
  // trunk: 10 tapered segments with joint spheres (curl/sway set in poseElephant)
  const trunk: THREE.Group[] = []; let parent: THREE.Object3D = head; let r = 0.3;
  for (let i = 0; i < 10; i++) { const t = new THREE.Group(); t.position.set(0, i ? -0.27 : -0.45, i ? 0 : 0.6); parent.add(t);
    t.add(mesh(cyl(r, r * 0.9, 0.29, 12), skin, [0, -0.135, 0])); t.add(mesh(sph(r * 0.98, 10, 8), skin, [0, 0, 0]));
    t.add(rx(mesh(new THREE.TorusGeometry(r * 0.95, 0.012, 4, 14), dskin, [0, -0.14, 0], false), Math.PI / 2)); trunk.push(t); parent = t; r *= 0.9; }
  parent.add(mesh(cyl(r * 1.15, r * 1.05, 0.08, 12), dskin, [0, -0.3, 0]));                  // tip
  head.add(ell(0.17, 1.3, 0.5, 1, dskin, [0, -0.62, 0.42]));                                   // lower lip
  // tusks: curved white tubes from the mouth corners, forward and up
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.3, -0.5, 0.45), new THREE.Vector3(s * 0.36, -0.95, 0.75), new THREE.Vector3(s * 0.34, -1.1, 1.2), new THREE.Vector3(s * 0.28, -0.9, 1.55)]);
    const tg = new THREE.TubeGeometry(c, 16, 0.07, 8, false), pp = tg.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) { const u = Math.floor(i / 9) / 16, k = 1 - 0.75 * u, ctr = c.getPoint(Math.min(1, u)), v = new THREE.Vector3().fromBufferAttribute(pp, i).sub(ctr).multiplyScalar(k).add(ctr); pp.setXYZ(i, v.x, v.y, v.z); }
    tg.computeVertexNormals(); head.add(mesh(tg, tusk)); head.add(mesh(cyl(0.11, 0.1, 0.14, 10), skin, [s * 0.3, -0.48, 0.45])); }
  // legs: thick pillars, slight knee, flared foot with toenails
  const legs = [[-0.58, 1.0], [0.58, 1.0], [-0.58, -1.05], [0.58, -1.05]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.75, z); g.add(l);
    l.add(mesh(cyl(0.4, 0.34, 0.95, 14), skin, [0, -0.42, 0])); l.add(mesh(sph(0.34, 12, 8), skin, [0, -0.9, 0.0]));
    l.add(mesh(cyl(0.33, 0.38, 0.8, 14), skin, [0, -1.33, 0])); l.add(mesh(cyl(0.38, 0.39, 0.06, 14), dskin, [0, -1.72, 0]));
    for (let k = 0; k < 4; k++) { const a = -0.75 + k * 0.5; l.add(ell(0.075, 1, 0.8, 0.6, nail, [0.34 * Math.sin(a), -1.66, 0.34 * Math.cos(a)], false)); }
    for (let k = 0; k < 3; k++) l.add(rx(mesh(new THREE.TorusGeometry(0.345, 0.012, 4, 16), dskin, [0, -1.05 - k * 0.08, 0], false), Math.PI / 2)); return l; });
  const tail = new THREE.Group(); tail.position.set(0, 2.55, -1.95); tail.rotation.x = -0.3; bodyG.add(tail);
  tail.add(mesh(cyl(0.06, 0.03, 1.0, 6), skin, [0, -0.5, 0])); tail.add(ell(0.07, 1, 2.2, 1, mat("#2a2420", 0.9), [0, -1.05, 0]));
  g.userData.el = { ears, trunk, legs, head, tail, bodyG };
  return g;
};
/** walk = gait phase; curl 0..1 lifts the trunk into a J (negative: hangs limp); flap 0..1 opens the ears */
export const poseElephant = (g: THREE.Group, walk: number, o: { curl?: number; flap?: number } = {}) => {
  const U = g.userData.el as { ears: THREE.Group[]; trunk: THREE.Group[]; legs: THREE.Group[]; head: THREE.Group; tail: THREE.Group; bodyG: THREE.Group };
  U.legs.forEach((l, i) => (l.rotation.x = 0.32 * Math.sin(walk + (i === 0 || i === 3 ? 0 : Math.PI))));
  U.bodyG.position.y = 0.04 * Math.abs(Math.sin(walk));
  const curl = o.curl ?? 0.2, n = U.trunk.length;
  U.trunk.forEach((t, i) => { const u = i / (n - 1);
    // base angle points the trunk slightly forward; curl bends progressively more toward the tip (negative x = forward/up)
    t.rotation.x = i === 0 ? -0.15 - 0.5 * Math.max(0, curl) : -(0.05 + 0.32 * Math.max(0, curl) * (0.4 + u)) + 0.06 * Math.min(0, curl) + 0.07 * Math.sin(walk * 0.5 + i * 0.6);
    t.rotation.z = 0.06 * Math.sin(walk * 0.37 + i * 0.5); });
  const flap = o.flap ?? 0.5; U.ears.forEach((e, j) => (e.rotation.y = (j ? -1 : 1) * (0.15 + 0.75 * flap)));
  U.head.rotation.x = 0.05 * Math.sin(walk) - 0.05; U.tail.rotation.z = 0.3 * Math.sin(walk * 0.7);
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

// ---------------- machines (MACHINE format) ----------------
/** a coloured part label: drawn by HRShell on a 2D overlay, pointing at world point p; a = 0..1 (pop-in), off = pill offset in px */
export type Label = { t: string; col: string; p: V3; a: number; off?: [number, number] };
/** machine phase = integral of a speed curve given as knots [frame, speed per frame] (linear between knots, held after the last) */
export const phaseFn = (knots: [number, number][], max = 4000) => {
  const sp = (f: number) => { if (f <= knots[0][0]) return knots[0][1]; for (let i = 1; i < knots.length; i++) if (f <= knots[i][0]) return lerp(knots[i - 1][1], knots[i][1], (f - knots[i - 1][0]) / Math.max(1e-6, knots[i][0] - knots[i - 1][0])); return knots[knots.length - 1][1]; };
  const acc = new Float64Array(max + 1); for (let f = 1; f <= max; f++) acc[f] = acc[f - 1] + 0.5 * (sp(f - 1) + sp(f));
  return { at: (f: number) => { const i = Math.max(0, Math.min(max - 1, Math.floor(f))), k = f - i; return lerp(acc[i], acc[i + 1], k); }, speed: sp };
};
/** light a part up in its label colour (k 0..1); call with k = 0 to switch it off */
export const lightUp = (m: THREE.Material | THREE.Material[], col: string, k: number) => {
  (Array.isArray(m) ? m : [m]).forEach((x) => { const s = x as THREE.MeshStandardMaterial; if (!s.emissive) return; s.emissive.set(col); s.emissiveIntensity = 0.6 * cl(k); });
};
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
/** a unit cylinder (height 1 along y) stretched between two points */
export const rodTo = (o: THREE.Object3D, a: V3, b: V3) => {
  _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _d.length();
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(UP, _d.normalize()); o.scale.set(1, Math.max(1e-4, L), 1); return o;
};

// ---------------- the stage ----------------
export type StageO = { skyTop: string; skyHor: string; sun: V3; shadow: number; sunI?: number };
export class HRStage {
  scene = new THREE.Scene(); root = new THREE.Group();
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; base: { sun: number; hemi: number };
  skyMat: THREE.ShaderMaterial; sky0: { top: THREE.Color; hor: THREE.Color };
  puffs = new Particles(false); glowP = new Particles(true);
  figs = new Map<string, { fig: Figure; sig: string }>(); props = new Map<string, THREE.Object3D>();
  labels: Label[] = [];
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
    this.puffs.clear(); this.glowP.clear(); this.labels = [];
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
