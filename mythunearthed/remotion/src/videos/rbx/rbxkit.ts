// Blocky-avatar kit for the "rbx" channel (21.12.2026). ORIGINAL generic R6-style avatars (block torso/limbs, cylinder head
// with a simple printed face), studded baseplate, plastic materials, blocky clouds. No logos, names, UI or official assets.
import * as THREE from "three";
import { HRStage } from "../history/hrkit";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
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
export type Expr = "smile" | "grin" | "shock" | "sad" | "smirk" | "laugh" | "angry" | "talkA" | "talkB" | "grit" | "happy" | "worried" | "bored";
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
export const setFace = (a: Av, e: Expr) => { if (a.u.expr === e) return; a.u.expr = e; a.u.face.map = FACE_STYLE.v3 ? faceTex3(e) : (a.u as { v2?: boolean }).v2 ? faceTex2(e) : faceTex(e); a.u.face.needsUpdate = true; };

/** pose by name; ph = seconds-ish phase. Resets every joint first. */
export type Pose = "idle" | "walk" | "run" | "point" | "laugh" | "jump" | "flail" | "sit" | "wave" | "cheer" | "build" | "drink" | "fall" | "dance" | "dig" | "throw" | "clap" | "hold" | "give" | "dive" | "cross" | "pickup" | "stretch" | "pushup" | "slide" | "beg" | "shake" | "hammer" | "cling";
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
    case "dig": { const c = s(ph * 7), d = Math.max(0, c); body.rotation.x = 0.35 + 0.25 * d; rA.rotation.x = -0.6 - 1.2 * (1 - d); lA.rotation.x = -0.4 - 1.0 * (1 - d); rA.rotation.z = 0.15; lA.rotation.z = -0.15; head.rotation.x = 0.25; lL.rotation.x = -0.25; rL.rotation.x = 0.15; break; }
    case "throw": { const u = (ph * 1.2) % 1, w = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45; rA.rotation.x = -3.0 * w + 0.4 * (1 - w); body.rotation.x = -0.25 * w + 0.2 * (1 - w); lA.rotation.x = -1.0; lL.rotation.x = -0.4 * (1 - w); break; }
    case "clap": { const k2 = Math.abs(s(ph * 10)); lA.rotation.set(-1.4, 0, -0.55 * k2); rA.rotation.set(-1.4, 0, 0.55 * k2); head.rotation.x = -0.1; break; }
    case "hold": rA.rotation.z = 3.0 + 0.05 * s(ph * 4); lA.rotation.z = -0.25; body.rotation.x = -0.12; head.rotation.x = -0.25; body.position.y = 0.05 * s(ph * 4); break;
    case "give": rA.rotation.x = -1.45; rA.rotation.z = 0.12; body.rotation.x = 0.1; head.rotation.x = 0.1; lA.rotation.z = -0.1; break;
    case "dive": body.rotation.x = 1.35; lA.rotation.x = -3.0; rA.rotation.x = -3.0; lL.rotation.x = 0.2; rL.rotation.x = -0.2; break;
    case "cross": lA.rotation.set(-1.3, 0, 0.9); rA.rotation.set(-1.3, 0, -0.9); body.rotation.x = -0.08; head.rotation.y = 0.2 * s(ph * 1.5); break;
    case "pickup": { const u = Math.min(1, (ph % 3) / 1.2); body.rotation.x = 1.0 * (1 - u); rA.rotation.x = -0.8 * (1 - u); rA.rotation.z = 3.0 * u; lA.rotation.x = -0.6 * (1 - u); break; }
    case "stretch": { const k2 = s(ph * 2.2); lA.rotation.z = -2.9; rA.rotation.z = 2.9; body.rotation.z = 0.35 * k2; head.rotation.z = 0.15 * k2; break; }
    case "pushup": { const k2 = Math.abs(s(ph * 4)); body.rotation.x = 1.4; body.position.y = 0.9 + 0.5 * k2; body.position.z = -1.2; lA.rotation.x = -1.45 - 0.5 * (1 - k2); rA.rotation.x = -1.45 - 0.5 * (1 - k2); lL.rotation.x = 0; rL.rotation.x = 0; break; }
    case "slide": body.rotation.x = -1.15; body.position.y = -1.2; lL.rotation.x = -0.4; rL.rotation.x = -0.1; lA.rotation.z = -1.4; rA.rotation.x = -2.6; head.rotation.x = 0.6; break;
    case "beg": lA.rotation.set(-1.3, 0, 0.35); rA.rotation.set(-1.3, 0, -0.35); body.rotation.x = 0.12; head.rotation.x = -0.15; body.position.y = 0.06 * Math.abs(s(ph * 5)); break;
    case "shake": lA.rotation.z = -0.5; rA.rotation.z = 0.5; head.rotation.y = 0.5 * s(ph * 12); break;
    case "hammer": { const k2 = Math.max(0, s(ph * 9)); rA.rotation.x = -2.6 + 1.8 * k2; lA.rotation.x = -0.9; body.rotation.x = 0.1; break; }
    case "cling": lA.rotation.set(-2.7, 0, 0.3); rA.rotation.set(-2.7, 0, -0.3); lL.rotation.x = -0.5; rL.rotation.x = 0.2; body.rotation.z = 0.12 * s(ph * 18); break;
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
  cams: { t: number; a: O; b?: O }[] = []; shakes: [number, number][] = []; end = 1000; blockClouds: THREE.Object3D[] = [];
  constructor() {
    super({ skyTop: "#2a8ef0", skyHor: "#bfe8ff", sun: [40, 70, 30], shadow: 140, sunI: 2.6 });
    this.hemi.color.set("#e8f4ff"); this.hemi.groundColor.set("#8aa06a"); this.hemi.intensity = 1.35; this.base.hemi = 1.35;
    this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.camera.far = 300;
    // blocky clouds
    for (let i = 0; i < 16; i++) { const g = new THREE.Group(); const a = (i / 16) * Math.PI * 2 + hash(i), R = 160 + 80 * hash(i + 9);
      g.position.set(R * Math.cos(a), 45 + 30 * hash(i + 3), R * Math.sin(a));
      for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(box(14 + 10 * hash(i * 7 + j), 5 + 3 * hash(j + i), 10 + 6 * hash(i + j * 3)), P("#ffffff", 0.9, 0.35)); m.position.set((j - 1.5) * 8, 2 * hash(i + j), 3 * hash(j * 5 + i)); g.add(m); }
      g.lookAt(0, g.position.y, 0); this.scene.add(g); this.blockClouds.push(g); }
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

// ================= v2 look (22.12.2026): modern game-avatar style after the owner's reference reels =================
// natural skin tones, rounded plastic parts, big white eyes with pupils + brows, layered hair meshes, printed shirt graphics,
// soft painted clouds, grass ground texture. Still original: no logos, names or official assets.
export const SKIN = ["#f1c7a0", "#e0ac84", "#c68a5e", "#9a6440", "#6e4429", "#f6d8bc"];
const face2Cache = new Map<string, THREE.Texture>();
export const FACE_STYLE = { v3: false };
// v3 faces (HUSS-style reference): solid dark oval eyes with one highlight, thick filled brows, simple bold mouths; drawn as filled shapes
const face3Cache = new Map<string, THREE.Texture>();
export const faceTex3 = (e: Expr) => { let t = face3Cache.get(e); if (t) return t;
  const c = document.createElement("canvas"); c.width = 512; c.height = 300; const g = c.getContext("2d")!; const cx = 256, ey = 112, K = "#1b1512";
  const eye = (x: number, rx = 17, ry = 27, dy = 0) => { g.fillStyle = K; g.beginPath(); g.ellipse(x, ey + dy, rx, ry, 0, 0, 7); g.fill(); if (ry > 8) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x - rx * 0.3, ey + dy - ry * 0.4, Math.max(3, rx * 0.32), 0, 7); g.fill(); } };
  const shut = (x: number, up = 1) => { g.strokeStyle = K; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 22, ey + 6 * up); g.quadraticCurveTo(x, ey - 18 * up, x + 22, ey + 6 * up); g.stroke(); };
  const brow = (x: number, inner: number, outer: number, y = ey - 52) => { const s = Math.sign(x - cx); g.fillStyle = K; g.beginPath();
    g.moveTo(x - s * 30, y + inner); g.lineTo(x + s * 30, y + outer); g.lineTo(x + s * 30, y + outer + 12); g.lineTo(x - s * 30, y + inner + 13); g.closePath(); g.fill(); };
  const mouth = (pts: number[][], fill = false) => { g.strokeStyle = K; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); if (fill) { g.closePath(); g.fillStyle = "#5a1a18"; g.fill(); } g.stroke(); };
  const L = cx - 62, R = cx + 62;
  switch (e) {
    case "laugh": case "happy": shut(L); shut(R); brow(L, -6, 2); brow(R, -6, 2); mouth([[cx - 50, 176], [cx, 236], [cx + 50, 176], [cx, 182], [cx - 50, 176]], true); break;
    case "grin": eye(L); eye(R); brow(L, -2, 2); brow(R, -2, 2); mouth([[cx - 54, 172], [cx, 226], [cx + 54, 172], [cx, 178], [cx - 54, 172]], true); break;
    case "talkA": eye(L); eye(R); brow(L, 0, 0); brow(R, 0, 0); mouth([[cx - 26, 182], [cx, 222], [cx + 26, 182], [cx, 176], [cx - 26, 182]], true); break;
    case "talkB": eye(L); eye(R); brow(L, -3, 1); brow(R, -3, 1); mouth([[cx - 34, 184], [cx, 204], [cx + 34, 184], [cx, 180], [cx - 34, 184]], true); break;
    case "shock": eye(L, 12, 15); eye(R, 12, 15); brow(L, -22, -14, ey - 64); brow(R, -22, -14, ey - 64); g.fillStyle = "#5a1a18"; g.strokeStyle = K; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, 200, 22, 30, 0, 0, 7); g.fill(); g.stroke(); break;
    case "worried": eye(L, 15, 22); eye(R, 15, 22); brow(L, -16, 6); brow(R, -16, 6); mouth([[cx - 36, 196], [cx - 12, 184], [cx, 192], [cx + 12, 200], [cx + 36, 188]]); break;
    case "sad": eye(L, 16, 22, 4); eye(R, 16, 22, 4); brow(L, -14, 8); brow(R, -14, 8); mouth([[cx - 40, 202], [cx, 178], [cx + 40, 202]]); break;
    case "angry": eye(L, 17, 20, 4); eye(R, 17, 20, 4); brow(L, 18, -6, ey - 46); brow(R, 18, -6, ey - 46); mouth([[cx - 40, 196], [cx, 186], [cx + 40, 196]]); break;
    case "grit": shut(L, -0.6); shut(R, -0.6); brow(L, 22, -8, ey - 44); brow(R, 22, -8, ey - 44); g.fillStyle = "#fff"; g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.roundRect(cx - 46, 170, 92, 40, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 46, 190); g.lineTo(cx + 46, 190); for (const x of [-23, 0, 23]) { g.moveTo(cx + x, 170); g.lineTo(cx + x, 210); } g.stroke(); break;
    case "smirk": eye(L, 17, 16, 6); eye(R, 17, 22); brow(L, 4, 4); brow(R, -12, -4, ey - 58); mouth([[cx - 36, 190], [cx + 10, 198], [cx + 46, 172]]); break;
    case "bored": eye(L, 17, 12, 8); eye(R, 17, 12, 8); g.fillStyle = K; g.fillRect(L - 26, ey - 4, 52, 10); g.fillRect(R - 26, ey - 4, 52, 10); mouth([[cx - 30, 192], [cx, 192], [cx + 30, 192]]); break;
    default: eye(L); eye(R); brow(L, -2, 2); brow(R, -2, 2); mouth([[cx - 42, 178], [cx, 206], [cx + 42, 178]]);
  }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; face3Cache.set(e, t); return t; };
export const faceTex2 = (e: Expr) => { let t = face2Cache.get(e); if (t) return t;
  const c = document.createElement("canvas"); c.width = 512; c.height = 300; const g = c.getContext("2d")!; const cx = 256, ey = 104;
  g.lineCap = "round"; g.lineJoin = "round";
  const eye = (x: number, sq = 1, look = 0) => { g.fillStyle = "#fff"; g.strokeStyle = "#1a1210"; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey, 38, 44 * sq, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3a2414"; g.beginPath(); g.ellipse(x + look, ey + 4, 21, 26 * Math.min(1, sq + 0.1), 0, 0, 7); g.fill(); g.fillStyle = "#0a0604"; g.beginPath(); g.ellipse(x + look, ey + 4, 9, 12 * sq, 0, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + look - 6, ey - 6, 6, 0, 7); g.fill(); };
  const brow = (x: number, tilt: number, y = ey - 52) => { g.strokeStyle = "#2a1a10"; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 26, y + tilt); g.quadraticCurveTo(x, y - 8, x + 26, y - tilt); g.stroke(); };
  if (e === "laugh") { g.strokeStyle = "#1a1210"; g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 64 - 22, ey + 6); g.quadraticCurveTo(cx + s * 64, ey - 22, cx + s * 64 + 22, ey + 6); g.stroke(); } }
  else if (e === "shock") { eye(cx - 64, 1.15); eye(cx + 64, 1.15); }
  else if (e === "smirk") { eye(cx - 64, 0.6, 6); eye(cx + 64, 0.6, 6); }
  else if (e === "sad") { eye(cx - 64, 0.9, 0); eye(cx + 64, 0.9, 0); }
  else if (e === "angry") { eye(cx - 64, 0.75); eye(cx + 64, 0.75); }
  else { eye(cx - 64); eye(cx + 64); }
  if (e === "angry") { brow(cx - 64, -14, ey - 44); brow(cx + 64, 14, ey - 44); } else if (e === "sad") { brow(cx - 64, 12); brow(cx + 64, -12); } else if (e === "shock") { brow(cx - 64, 0, ey - 62); brow(cx + 64, 0, ey - 62); } else if (e === "smirk") { brow(cx - 64, -4); brow(cx + 64, 8, ey - 58); } else { brow(cx - 64, 2); brow(cx + 64, -2); }
  g.strokeStyle = "#1a1210"; g.lineWidth = 9;
  const open = (w: number, h: number, y: number) => { g.fillStyle = "#4a1a14"; g.beginPath(); g.moveTo(cx - w, y); g.quadraticCurveTo(cx, y + 2 * h, cx + w, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.fillRect(cx - w * 0.7, y + 2, w * 1.4, 12); g.fillStyle = "#e86a6a"; g.beginPath(); g.ellipse(cx, y + h * 0.95, w * 0.45, h * 0.35, 0, 0, 7); g.fill(); };
  if (e === "smile") { g.beginPath(); g.moveTo(cx - 46, 172); g.quadraticCurveTo(cx, 206, cx + 46, 172); g.stroke(); }
  if (e === "grin" || e === "laugh") open(60, 34, 168);
  if (e === "shock") { g.fillStyle = "#4a1a14"; g.beginPath(); g.ellipse(cx, 196, 22, 28, 0, 0, 7); g.fill(); g.stroke(); }
  if (e === "smirk") { g.beginPath(); g.moveTo(cx - 40, 186); g.quadraticCurveTo(cx + 10, 196, cx + 50, 170); g.stroke(); }
  if (e === "sad") { g.beginPath(); g.moveTo(cx - 40, 196); g.quadraticCurveTo(cx, 176, cx + 40, 196); g.stroke(); }
  if (e === "angry") { g.beginPath(); g.moveTo(cx - 40, 192); g.lineTo(cx + 40, 186); g.stroke(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; face2Cache.set(e, t); return t; };
export const rbox = (w: number, h: number, d: number, r = 0.12) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const P2 = (c: string, r = 0.42) => { const k = "v2" + c + r; let m = matCache.get(k); if (m) return m; m = new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.4 }) as unknown as THREE.MeshStandardMaterial; matCache.set(k, m); return m; };
export type HairS = "spiky" | "bowl" | "bun" | "long" | "short" | "none";
export type Av2O = { skin: string; shirt: string; pants: string; shoes?: string; hair?: HairS; hairCol?: string; print?: "star" | "stripe" | "pocket" | "none"; printCol?: string; sleeves?: boolean; beard?: string; glasses?: boolean; hat?: "top" | "hard" | "cap" | "none"; hatCol?: string };
const printTex = (base: string, kind: string, col: string) => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  if (kind === "star") { g.fillStyle = col; g.beginPath(); g.arc(128, 132, 70, 0, 7); g.fill(); g.fillStyle = "#ffd21e"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 52; g.lineTo(128 + r * Math.cos(a), 134 + r * Math.sin(a)); } g.fill(); }
  if (kind === "stripe") { g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(0, 40 + i * 56, 256, 22); }
  if (kind === "pocket") { g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 5; g.strokeRect(150, 70, 60, 56); g.fillStyle = col; g.fillRect(120, 0, 16, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const avatar2 = (o: Av2O): Av => {
  const root = new THREE.Group() as Av, body = new THREE.Group(); root.add(body);
  const skin = P2(o.skin, 0.5), shirt = P2(o.shirt, 0.55), pants = P2(o.pants, 0.6);
  const front = new THREE.MeshPhysicalMaterial({ map: printTex(o.shirt, o.print ?? "none", o.printCol ?? "#1a3a8a"), roughness: 0.55, clearcoat: 0.3 });
  const tor = mk(rbox(2, 2, 1, 0.14), [shirt, shirt, shirt, shirt, front, shirt] as unknown as THREE.Material, [0, 3, 0], body); void tor;
  const limb = (x: number, y: number, m: THREE.Material, top: THREE.Material | null) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g);
    mk(rbox(0.98, 2, 0.98, 0.14), m, [0, -1 + (y > 3 ? 0.2 : 0), 0], g); if (top) mk(rbox(1.02, 0.85, 1.02, 0.12), top, [0, -0.25 + 0.2, 0], g); return g; };
  const lA = limb(-1.5, 3.8, skin, o.sleeves === false ? null : shirt), rA = limb(1.5, 3.8, skin, o.sleeves === false ? null : shirt);
  const lL = limb(-0.5, 2, pants, null), rL = limb(0.5, 2, pants, null);
  if (o.shoes) for (const L of [lL, rL]) mk(rbox(1.02, 0.4, 1.06, 0.1), P2(o.shoes, 0.5), [0, -1.8, 0.02], L);
  const hand = new THREE.Group(); hand.position.set(0, -1.9, 0); rA.add(hand);
  const head = new THREE.Group(); head.position.set(0, 4, 0); body.add(head);
  mk(rbox(0.5, 0.3, 0.5, 0.08), skin, [0, 0.08, 0], head);
  mk(rbox(1.28, 1.22, 1.22, 0.36), skin, [0, 0.72, 0], head);
  const face = new THREE.MeshStandardMaterial({ map: faceTex2("smile"), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.74), face); fm.position.set(0, 0.7, 0.615); fm.renderOrder = 2; head.add(fm);
  const hc = P2(o.hairCol ?? "#5a3218", 0.55);
  const hs = o.hair ?? "short";
  if (hs !== "none") { mk(rbox(1.4, 0.42, 1.36, 0.16), hc, [0, 1.36, -0.03], head); mk(rbox(1.4, 0.95, 0.42, 0.14), hc, [0, 0.98, -0.5], head); for (const sx of [-1, 1]) mk(rbox(0.16, 0.6, 1.0, 0.06), hc, [sx * 0.68, 1.05, -0.14], head); }
  if (hs === "spiky") for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = 0.35 + 0.2 * (i % 2); const sp = mk(new THREE.ConeGeometry(0.24, 0.7, 5), hc, [rr * Math.cos(a), 1.62, rr * Math.sin(a) * 0.9 - 0.05], head); sp.rotation.set(Math.sin(a) * -0.55 - 0.25, 0, Math.cos(a) * 0.55); }
  if (hs === "spiky" || hs === "short") mk(rbox(1.42, 0.28, 0.4, 0.1), hc, [0, 1.25, 0.5], head).rotation.x = -0.25;
  if (hs === "bowl") mk(rbox(1.46, 0.34, 0.5, 0.12), hc, [0, 1.2, 0.48], head);
  if (hs === "bun") { mk(new THREE.SphereGeometry(0.42, 16, 12), hc, [0, 1.72, -0.25], head); mk(rbox(1.44, 0.3, 0.44, 0.12), hc, [0, 1.3, 0.46], head); }
  if (hs === "long") { mk(rbox(1.46, 1.6, 0.4, 0.14), hc, [0, 0.62, -0.55], head); for (const sx of [-1, 1]) mk(rbox(0.22, 1.3, 0.9, 0.08), hc, [sx * 0.7, 0.62, -0.1], head); mk(rbox(1.44, 0.3, 0.44, 0.12), hc, [0, 1.3, 0.46], head); }
  if (o.beard) { mk(rbox(1.3, 0.55, 0.3, 0.12), P2(o.beard, 0.7), [0, 0.32, 0.56], head); }
  if (o.glasses) { const gm = P2("#222", 0.3); for (const sx of [-1, 1]) { const r = mk(new THREE.TorusGeometry(0.17, 0.035, 8, 20), gm, [sx * 0.28, 0.78, 0.66], head); void r; } mk(rbox(0.2, 0.04, 0.04, 0.01), gm, [0, 0.8, 0.66], head); }
  if (o.hat === "top") { mk(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 28), P2("#141414", 0.35), [0, 1.95, 0], head); mk(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 28), P2("#141414", 0.35), [0, 1.38, 0], head); mk(new THREE.CylinderGeometry(0.63, 0.63, 0.2, 28), P2("#c8242a"), [0, 1.5, 0], head); }
  if (o.hat === "hard") { mk(new THREE.SphereGeometry(0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), P2(o.hatCol ?? "#ffb21e", 0.35), [0, 1.3, 0], head); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 28), P2(o.hatCol ?? "#ffb21e", 0.35), [0, 1.32, 0.05], head); }
  if (o.hat === "cap") { mk(new THREE.SphereGeometry(0.72, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), P2(o.hatCol ?? "#d02a2a", 0.4), [0, 1.3, 0], head); mk(rbox(1.0, 0.08, 0.7, 0.03), P2(o.hatCol ?? "#d02a2a", 0.4), [0, 1.33, 0.85], head); }
  root.u = { lA, rA, lL, rL, body, head, face, expr: "smile", hand }; (root.u as { v2?: boolean }).v2 = true;
  return root;
};
const HAIRS: HairS[] = ["spiky", "short", "bowl", "bun", "long", "short"];
const SH2 = ["#2a7ae0", "#e8402a", "#f0a020", "#8a4ad8", "#20b0a0", "#ff5aa0", "#3aa83a", "#f4f4f4", "#ffd21e"];
const PA2 = ["#26324a", "#3a5ad0", "#5a3a22", "#1e1e22", "#6a6a74", "#2a5a2a"];
const HC2 = ["#3a2010", "#6a3a1a", "#d8a040", "#1a1a1a", "#a8501e", "#e8e0d0"];
export const PLAYER2 = (i: number, o: Partial<Av2O> = {}): Av2O => ({ skin: SKIN[(i * 7) % SKIN.length], shirt: SH2[i % SH2.length], pants: PA2[(i * 3) % PA2.length], shoes: i % 2 ? "#f4f4f4" : "#2a1a10",
  hair: HAIRS[i % HAIRS.length], hairCol: HC2[(i * 5) % HC2.length], print: (["star", "stripe", "pocket", "none"] as const)[i % 4], printCol: SH2[(i + 4) % SH2.length], ...o });
/** grass ground with blades/patches instead of studs */
export const grassMat = (rep: number) => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#6cc44a"; g.fillRect(0, 0, 256, 256); let s = 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${40 + 40 * r()},${120 + 60 * r()},${30 + 20 * r()},0.25)`; g.beginPath(); g.arc(r() * 256, r() * 256, 10 + 30 * r(), 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { const x = r() * 256, y = r() * 256, l = 3 + 6 * r(); g.strokeStyle = r() > 0.5 ? "rgba(150,220,90,0.55)" : "rgba(40,110,30,0.45)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 16;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
/** soft painted cumulus sprites */
export const softClouds = (scene: THREE.Object3D, n = 22) => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  for (let i = 0; i < 26; i++) { const x = 90 + 330 * Math.random(), y = 120 + 60 * (Math.random() - 0.3), R = 40 + 50 * Math.random(); const gr = g.createRadialGradient(x, y - R * 0.3, R * 0.1, x, y, R);
    gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(245,248,255,0.8)"); gr.addColorStop(1, "rgba(220,232,250,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false, transparent: true });
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(m); const a = (i / n) * Math.PI * 2 + hash(i) * 0.4, R = 260 + 120 * hash(i + 2); sp.position.set(R * Math.cos(a), 70 + 70 * hash(i + 5), R * Math.sin(a)); const k = 120 + 90 * hash(i + 7); sp.scale.set(k, k * 0.5, 1); scene.add(sp); } };
