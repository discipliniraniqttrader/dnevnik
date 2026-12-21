// Blocky-avatar kit for the "rbx" channel (21.12.2026). ORIGINAL generic R6-style avatars (block torso/limbs, cylinder head
// with a simple printed face), studded baseplate, plastic materials, blocky clouds. No logos, names, UI or official assets.
import * as THREE from "three";
import { HRStage } from "../history/hrkit";
import { E, cl, lerp, hash, camOf, mixO, O, V3, Cam } from "../history/buildkit";
export { E, cl, lerp, hash, camOf, mixO };
export type { O, V3, Cam };

// ---------------- materials ----------------
const matCache = new Map<string, THREE.MeshStandardMaterial>();
/** shiny plastic */
export const P = (c: string, r = 0.38, e = 0) => { const k = c + r + e; let m = matCache.get(k); if (m) return m;
  m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }); if (e) { m.emissive.set(c); m.emissiveIntensity = e; } matCache.set(k, m); return m; };
export const GOLD = () => { const m = new THREE.MeshStandardMaterial({ color: "#ffc428", roughness: 0.22, metalness: 0.85, emissive: "#5a3a00", emissiveIntensity: 0.35 }); return m; };
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const mk = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], parent?: THREE.Object3D) => {
  const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = true; o.receiveShadow = true; parent?.add(o); return o; };

const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
/** one stud per tile: base colour, a raised round stud with a lit rim and a soft shadow */
export const studTex = (base: string, rep: [number, number], line = true) => canvasTex(64, 64, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 64, 64);
  if (line) { g.strokeStyle = "rgba(0,0,0,0.10)"; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); }
  g.fillStyle = "rgba(0,0,0,0.22)"; g.beginPath(); g.arc(35, 36, 17, 0, 7); g.fill();
  g.fillStyle = base; g.beginPath(); g.arc(32, 32, 16, 0, 7); g.fill();
  const gr = g.createRadialGradient(27, 26, 2, 32, 32, 16); gr.addColorStop(0, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 16, 0, 7); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 15, 0.2, 2.9); g.stroke();
}, rep);
export const studMat = (base: string, rep: [number, number]) => new THREE.MeshStandardMaterial({ map: studTex(base, rep), roughness: 0.45 });
/** animated lava: bright cells over deep orange, scrolled per frame */
export const lavaTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#ff5a00"; g.fillRect(0, 0, 256, 256); let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 256, R = 8 + 26 * r(); const gr = g.createRadialGradient(x, y, 0, x, y, R);
    gr.addColorStop(0, i % 3 ? "#ffe25a" : "#fff2a0"); gr.addColorStop(0.6, "rgba(255,170,20,0.7)"); gr.addColorStop(1, "rgba(255,90,0,0)");
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.restore(); } }
  g.fillStyle = "rgba(120,20,0,0.5)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 256, r() * 256, 3 + 8 * r(), 0, 7); g.fill(); }
}, [10, 10]);

// ---------------- faces ----------------
export type Expr = "smile" | "grin" | "shock" | "sad" | "smirk" | "laugh" | "angry";
const faceCache = new Map<string, THREE.Texture>();
export const faceTex = (e: Expr) => { let t = faceCache.get(e); if (t) return t;
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  const cx = 256, ey = 104; g.fillStyle = "#111"; g.strokeStyle = "#111"; g.lineCap = "round"; g.lineJoin = "round";
  const eye = (x: number, h = 30, w = 13) => { g.beginPath(); g.ellipse(x, ey, w, h, 0, 0, 7); g.fill(); };
  if (e === "laugh") { g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 62 - 18, ey + 8); g.lineTo(cx + s * 62, ey - 12); g.lineTo(cx + s * 62 + 18, ey + 8); g.stroke(); } }
  else if (e === "shock") { eye(cx - 60, 34, 17); eye(cx + 60, 34, 17); g.fillStyle = "#fff"; g.beginPath(); g.arc(cx - 64, ey - 12, 6, 0, 7); g.arc(cx + 56, ey - 12, 6, 0, 7); g.fill(); g.fillStyle = "#111"; }
  else if (e === "angry") { eye(cx - 60, 24); eye(cx + 60, 24); g.lineWidth = 11; g.beginPath(); g.moveTo(cx - 92, ey - 50); g.lineTo(cx - 34, ey - 30); g.moveTo(cx + 92, ey - 50); g.lineTo(cx + 34, ey - 30); g.stroke(); }
  else { eye(cx - 60); eye(cx + 60); }
  if (e === "sad") { g.lineWidth = 11; g.beginPath(); g.moveTo(cx - 92, ey - 40); g.lineTo(cx - 40, ey - 52); g.moveTo(cx + 92, ey - 40); g.lineTo(cx + 40, ey - 52); g.stroke(); }
  g.lineWidth = 12;
  if (e === "smile") { g.beginPath(); g.arc(cx, 150, 62, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (e === "smirk") { g.beginPath(); g.moveTo(cx - 50, 190); g.quadraticCurveTo(cx + 20, 205, cx + 70, 168); g.stroke(); }
  if (e === "sad" || e === "angry") { g.beginPath(); g.arc(cx, 240, 52, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); }
  if (e === "grin" || e === "laugh") { g.beginPath(); g.moveTo(cx - 74, 160); g.lineTo(cx + 74, 160); g.arc(cx, 160, 74, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = "#e8505a"; g.beginPath(); g.ellipse(cx, 212, 36, 18, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - 56, 160, 112, 16); }
  if (e === "shock") { g.beginPath(); g.ellipse(cx, 196, 28, 38, 0, 0, 7); g.fill(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(e, t); return t; };

// ---------------- avatars ----------------
export type AvO = { head: string; torso: string; arms?: string; legs: string; hair?: string; hat?: "cap" | "crown" | "hard" | "none"; hatCol?: string; shades?: "gold" | "black"; chain?: boolean; shirt?: string; tie?: string };
export type Av = THREE.Group & { u: { lA: THREE.Group; rA: THREE.Group; lL: THREE.Group; rL: THREE.Group; body: THREE.Group; head: THREE.Group; face: THREE.MeshStandardMaterial; expr: Expr; hand: THREE.Group } };
/** 5.2 units tall, feet at y=0, facing +z */
export const avatar = (o: AvO): Av => {
  const root = new THREE.Group() as Av, body = new THREE.Group(); root.add(body);
  const skin = P(o.head), arms = P(o.arms ?? o.head);
  mk(box(2, 2, 1), P(o.torso), [0, 3, 0], body);
  if (o.shirt) mk(box(0.7, 1.96, 0.04), P(o.shirt), [0, 3, 0.51], body);
  if (o.tie) mk(box(0.22, 1.2, 0.05), P(o.tie), [0, 3.25, 0.53], body);
  const limb = (x: number, y: number, m: THREE.Material, top: THREE.Material | null) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g);
    mk(box(1, 2, 1), m, [0, -1 + (y > 3 ? 0.2 : 0), 0], g); if (top) mk(box(1.02, 0.7, 1.02), top, [0, -0.15, 0], g); return g; };
  const lA = limb(-1.5, 3.8, arms, null), rA = limb(1.5, 3.8, arms, null);
  const lL = limb(-0.5, 2, P(o.legs), null), rL = limb(0.5, 2, P(o.legs), null);
  const hand = new THREE.Group(); hand.position.set(0, -1.9, 0); rA.add(hand);
  const head = new THREE.Group(); head.position.set(0, 4, 0); body.add(head);
  const hc = mk(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 28), skin, [0, 0.62, 0], head);
  mk(new THREE.SphereGeometry(0.62, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.18, 1), skin, [0, 1.22, 0], head); void hc;
  const face = new THREE.MeshStandardMaterial({ map: faceTex("smile"), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fm = new THREE.Mesh(new THREE.CylinderGeometry(0.625, 0.625, 1.0, 24, 1, true, -1.05, 2.1), face); fm.position.set(0, 0.6, 0); fm.renderOrder = 2; head.add(fm);
  if (o.hair) { mk(box(1.36, 0.42, 1.36), P(o.hair, 0.6), [0, 1.28, -0.05], head); mk(box(1.36, 0.9, 0.3), P(o.hair, 0.6), [0, 0.95, -0.58], head); }
  if (o.hat === "cap") { mk(new THREE.CylinderGeometry(0.68, 0.68, 0.42, 28), P(o.hatCol ?? "#d02a2a"), [0, 1.35, 0], head); mk(box(1.0, 0.1, 0.7), P(o.hatCol ?? "#d02a2a"), [0, 1.18, 0.75], head); }
  if (o.hat === "hard") { mk(new THREE.SphereGeometry(0.74, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), P(o.hatCol ?? "#ff9a10"), [0, 1.18, 0], head); mk(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 28), P(o.hatCol ?? "#ff9a10"), [0, 1.2, 0.05], head); }
  if (o.hat === "crown") { const gm = GOLD(); mk(new THREE.CylinderGeometry(0.6, 0.6, 0.36, 8, 1, true), gm, [0, 1.42, 0], head);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mk(new THREE.ConeGeometry(0.12, 0.32, 4), gm, [0.58 * Math.sin(a), 1.74, 0.58 * Math.cos(a)], head); } }
  if (o.shades) { const m = o.shades === "gold" ? GOLD() : P("#111", 0.15); const dark = P("#141414", 0.1);
    mk(box(1.34, 0.12, 0.1), m, [0, 0.98, 0.66], head);
    for (const s of [-1, 1]) { mk(box(0.5, 0.34, 0.08), m, [s * 0.32, 0.82, 0.67], head); mk(box(0.4, 0.26, 0.06), dark, [s * 0.32, 0.82, 0.71], head); }
    face.map = faceTex("smirk"); }
  if (o.chain) { const gm = GOLD(); const t = mk(new THREE.TorusGeometry(0.62, 0.09, 8, 32), gm, [0, 3.55, 0.48], body); t.rotation.x = 0.35;
    mk(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 20).rotateX(Math.PI / 2), gm, [0, 2.92, 0.62], body); }
  root.u = { lA, rA, lL, rL, body, head, face, expr: o.shades ? "smirk" : "smile", hand };
  return root;
};
export const setFace = (a: Av, e: Expr) => { if (a.u.expr === e) return; a.u.expr = e; a.u.face.map = faceTex(e); a.u.face.needsUpdate = true; };

/** pose by name; ph = seconds-ish phase. Resets every joint first. */
export type Pose = "idle" | "walk" | "run" | "point" | "laugh" | "jump" | "flail" | "sit" | "wave" | "cheer" | "build" | "drink" | "fall" | "dance";
export const pose = (a: Av, p: Pose, ph: number, k = 1) => {
  const { lA, rA, lL, rL, body, head } = a.u; const s = Math.sin;
  lA.rotation.set(0, 0, 0); rA.rotation.set(0, 0, 0); lL.rotation.set(0, 0, 0); rL.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
  const sw = (amp: number, sp: number) => { const v = amp * s(ph * sp); lA.rotation.x = v; rA.rotation.x = -v; lL.rotation.x = -v; rL.rotation.x = v; };
  switch (p) {
    case "idle": lA.rotation.z = -0.06; rA.rotation.z = 0.06; body.position.y = 0.03 * s(ph * 3); head.rotation.y = 0.15 * s(ph * 1.3); break;
    case "walk": sw(0.7, 9); body.position.y = 0.08 * Math.abs(s(ph * 9)); break;
    case "run": sw(1.1, 14); body.rotation.x = 0.15; body.position.y = 0.18 * Math.abs(s(ph * 14)); break;
    case "point": rA.rotation.x = -1.55 + 0.08 * s(ph * 10); rA.rotation.z = 0.05; lA.rotation.z = -0.4; lA.rotation.x = -0.5; body.rotation.x = -0.12 - 0.08 * Math.abs(s(ph * 10)); body.position.y = 0.15 * Math.abs(s(ph * 10)); head.rotation.x = -0.15; break;
    case "laugh": body.rotation.x = -0.25 - 0.15 * Math.abs(s(ph * 12)); body.position.y = 0.2 * Math.abs(s(ph * 12)); lA.rotation.x = -0.6; rA.rotation.x = -0.6; lA.rotation.z = 0.5; rA.rotation.z = -0.5; head.rotation.x = -0.3; break;
    case "jump": lA.rotation.z = -2.6; rA.rotation.z = 2.6; lL.rotation.x = -0.6; rL.rotation.x = 0.3; break;
    case "flail": lA.rotation.z = -2.2 - 0.8 * s(ph * 20); rA.rotation.z = 2.2 + 0.8 * s(ph * 20 + 1); lL.rotation.x = 0.8 * s(ph * 18); rL.rotation.x = -0.8 * s(ph * 18); break;
    case "sit": lL.rotation.x = -1.57; rL.rotation.x = -1.57; body.position.y = -2 + 1.0; lA.rotation.x = -0.4; rA.rotation.x = -0.4; break;
    case "wave": rA.rotation.z = 2.5 + 0.45 * s(ph * 12); lA.rotation.z = -0.1; head.rotation.z = 0.1 * s(ph * 6); break;
    case "cheer": lA.rotation.z = -2.8; rA.rotation.z = 2.8; body.position.y = 0.6 * Math.abs(s(ph * 8)); break;
    case "build": rA.rotation.x = -1.2 - 0.9 * Math.abs(s(ph * 10)); lA.rotation.x = -0.9; body.rotation.x = 0.1; break;
    case "drink": rA.rotation.x = -2.2; rA.rotation.z = -0.5; head.rotation.x = -0.35; break;
    case "fall": lA.rotation.z = -2.8; rA.rotation.z = 2.8; lL.rotation.x = 0.5; rL.rotation.x = -0.5; body.rotation.x = 0.4 * s(ph * 6); break;
    case "dance": lA.rotation.z = -1.5 - 1.0 * s(ph * 10); rA.rotation.z = 1.5 - 1.0 * s(ph * 10); body.rotation.y = 0.5 * s(ph * 5); body.position.y = 0.3 * Math.abs(s(ph * 10)); break;
  }
  if (k < 1) { /* reserved */ }
};

// ---------------- cast ----------------
export const NOOB: AvO = { head: "#f5cd30", torso: "#1a6fd0", legs: "#4bb04b", arms: "#f5cd30" };
export const RICH: AvO = { head: "#f5cd30", torso: "#151520", arms: "#151520", legs: "#151520", shades: "gold", chain: true, shirt: "#f4f4f4", tie: "#d81e2a", hair: "#f2c81e" };
const SH = ["#e8362a", "#2a8af0", "#f08a10", "#9a4ae0", "#18b8a8", "#ff4aa0", "#40c040", "#ffd21e"];
const PA = ["#2a2a3a", "#3a5ad0", "#6a4a2a", "#1e1e1e", "#4a4a5a"];
const HAIR = ["#2a1a0a", "#6a3a1a", "#f0c040", "#d0402a", "#1a1a1a"];
export const PLAYER = (i: number, o: Partial<AvO> = {}): AvO => ({ head: "#f5cd30", torso: SH[i % SH.length], arms: i % 3 === 0 ? SH[i % SH.length] : "#f5cd30", legs: PA[i % PA.length],
  hair: i % 4 === 3 ? undefined : HAIR[i % HAIR.length], hat: i % 4 === 3 ? "cap" : "none", hatCol: SH[(i + 3) % SH.length], ...o });

// ---------------- world ----------------
export class RbxStage extends HRStage {
  cams: { t: number; a: O; b?: O }[] = []; shakes: [number, number][] = []; end = 1000;
  constructor() {
    super({ skyTop: "#2a8ef0", skyHor: "#bfe8ff", sun: [40, 70, 30], shadow: 140, sunI: 2.6 });
    this.hemi.color.set("#e8f4ff"); this.hemi.groundColor.set("#8aa06a"); this.hemi.intensity = 1.35; this.base.hemi = 1.35;
    this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.camera.far = 300;
    // blocky clouds
    for (let i = 0; i < 16; i++) { const g = new THREE.Group(); const a = (i / 16) * Math.PI * 2 + hash(i), R = 160 + 80 * hash(i + 9);
      g.position.set(R * Math.cos(a), 45 + 30 * hash(i + 3), R * Math.sin(a));
      for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(box(14 + 10 * hash(i * 7 + j), 5 + 3 * hash(j + i), 10 + 6 * hash(i + j * 3)), P("#ffffff", 0.9, 0.35)); m.position.set((j - 1.5) * 8, 2 * hash(i + j), 3 * hash(j * 5 + i)); g.add(m); }
      g.lookAt(0, g.position.y, 0); this.scene.add(g); }
  }
  /** camera at frame f: piecewise shots with a slow push, plus decaying shakes */
  cam(f: number): Cam {
    const S = this.cams; let i = 0; while (i < S.length - 1 && f >= S[i + 1].t) i++;
    const q = S[i], t1 = i + 1 < S.length ? S[i + 1].t : this.end, u = cl((f - q.t) / Math.max(1, t1 - q.t));
    const c = camOf(q.b ? mixO(q.a, q.b, E(u, 0, 1) * 0.6 + u * 0.4) : q.a);
    let sx = 0, sy = 0;
    for (const [t, amp] of this.shakes) { if (f < t || f > t + 14) continue; const k = amp * Math.pow(1 - (f - t) / 14, 2); sx += k * Math.sin(f * 2.7 + t); sy += k * Math.cos(f * 3.3 + t * 0.7); }
    return { pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + sx * 0.6, c.look[1] + sy * 0.6, c.look[2]], fov: c.fov };
  }
}
/** a shot: look point, distance, elevation, azimuth (deg; 90 = camera on +z looking -z), fov, and push factor */
export const shot = (t: number, c: V3, d: number, el: number, az: number, fov = 40, push = 0.88, daz = 0): { t: number; a: O; b: O } =>
  ({ t, a: { c, d, el, az, fov }, b: { c, d: d * push, el, az: az + daz, fov } });
