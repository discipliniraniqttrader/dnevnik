// Toon/cel look for the HR stages (21.12.2026, "Segment Zero" reference): every lit material becomes a MeshToonMaterial with a
// 3-step ramp (the original material stays the one the stage animates; its colour/emissive/opacity are synced each frame), and
// every solid mesh gets a black inverted-hull ink outline. Plus canvas helpers: ink hatching, rivets, painted caustics, clouds.
import * as THREE from "three";

let RAMP: THREE.DataTexture | null = null;
export const ramp = () => { if (RAMP) return RAMP; const d = new Uint8Array([60, 60, 60, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  RAMP = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter; RAMP.needsUpdate = true; return RAMP; };

const inkMats = new Map<number, THREE.MeshBasicMaterial>();
const inkMat = (w: number) => { const k = Math.round(w * 1000); let m = inkMats.get(k); if (m) return m;
  m = new THREE.MeshBasicMaterial({ color: "#0a0606", side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <fog_vertex>", `#include <fog_vertex>
      { vec3 nv = normalize(normalMatrix * normal); vec4 nc = projectionMatrix * vec4(nv, 0.0); vec2 d = nc.xy; float l = length(d); if (l > 1e-5) d /= l;
        gl_Position.xy += d * vec2(${(2 * w / 1080).toFixed(6)}, ${(2 * w / 1920).toFixed(6)}) * gl_Position.w; gl_Position.z += 0.0004 * gl_Position.w; }`); };
  m.customProgramCacheKey = () => "ink" + k; inkMats.set(k, m); return m; };

type Pair = { src: THREE.Material; dst: THREE.Material };
export class Toon {
  pairs: Pair[] = []; byMat = new Map<THREE.Material, THREE.Material>();
  constructor(public width = 3.5) {}
  conv(m: THREE.Material): THREE.Material {
    const hit = this.byMat.get(m); if (hit) return hit;
    if (!(m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshLambertMaterial || m instanceof THREE.MeshPhongMaterial)) { this.byMat.set(m, m); return m; }
    const s = m as THREE.MeshStandardMaterial;
    const t = new THREE.MeshToonMaterial({ color: s.color, map: s.map, emissive: s.emissive, emissiveMap: s.emissiveMap, emissiveIntensity: s.emissiveIntensity, transparent: s.transparent, opacity: s.opacity,
      side: s.side, vertexColors: s.vertexColors, gradientMap: ramp(), clippingPlanes: s.clippingPlanes ?? undefined, depthWrite: s.depthWrite, alphaMap: s.alphaMap });
    t.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `
      { float lo = dot(outgoingLight, vec3(0.299, 0.587, 0.114)), ba = max(1e-3, dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))); float sh2 = 1.0 - smoothstep(0.32, 0.42, lo / ba);
        outgoingLight *= mix(vec3(1.0), vec3(0.80, 0.78, 0.90), sh2); }  // flat cool shadow tint (the screen-space hatch read as moire on phones)
      #include <opaque_fragment>`); };
    t.color = s.color; t.emissive = s.emissive; // shared colour objects: animating the source animates the toon
    this.pairs.push({ src: m, dst: t }); this.byMat.set(m, t); return t;
  }
  /** convert any new meshes under root; call every frame (cheap once converted) */
  apply(root: THREE.Object3D) {
    root.traverse((o) => {
      const me = o as THREE.Mesh; if (!me.isMesh || me.userData.toon) return; me.userData.toon = true;
      if (me.userData.ink) return;
      const mats = Array.isArray(me.material) ? me.material : [me.material]; const out = mats.map((x) => this.conv(x)); me.material = Array.isArray(me.material) ? out : out[0];
      const m0 = mats[0] as THREE.MeshStandardMaterial; if (me.userData.noInk || m0.transparent || (m0 as unknown as { wireframe?: boolean }).wireframe || !me.geometry.getAttribute("normal")) return;
      me.geometry.computeBoundingSphere(); const r = me.geometry.boundingSphere?.radius ?? 1; if (r > 60) return;
      const w = this.width * (me.userData.inkW ?? 1);
      const ink = (me as THREE.InstancedMesh).isInstancedMesh ? new THREE.InstancedMesh(me.geometry, inkMat(w), (me as THREE.InstancedMesh).count) : new THREE.Mesh(me.geometry, inkMat(w));
      if ((ink as THREE.InstancedMesh).isInstancedMesh) { (ink as THREE.InstancedMesh).instanceMatrix = (me as THREE.InstancedMesh).instanceMatrix; (ink as THREE.InstancedMesh).count = (me as THREE.InstancedMesh).count; }
      ink.userData.ink = true; ink.userData.toon = true; ink.castShadow = false; ink.receiveShadow = false; ink.frustumCulled = me.frustumCulled; me.add(ink);
    });
    for (const p of this.pairs) { const s = p.src as THREE.MeshStandardMaterial, d = p.dst as THREE.MeshToonMaterial; d.emissiveIntensity = s.emissiveIntensity; d.opacity = s.opacity; d.visible = s.visible; }
  }
}

// ---------------- canvas helpers ----------------
/** draw short ink hatch strokes + scratches over a canvas (used on top of a base fill) */
export const hatch = (g: CanvasRenderingContext2D, W: number, H: number, seed: number, dens = 1, col = "rgba(16,8,4,0.85)") => {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.strokeStyle = col; g.lineCap = "round";
  for (let i = 0; i < 220 * dens; i++) { const x = r() * W, y = r() * H, a = -0.7 + 0.25 * (r() - 0.5), n = 2 + Math.floor(r() * 4), L = 8 + 18 * r(); g.lineWidth = 1.8 + 1.8 * r();
    for (let j = 0; j < n; j++) { const ox = x + j * 4 * Math.cos(a + 1.57), oy = y + j * 4 * Math.sin(a + 1.57); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + L * Math.cos(a), oy + L * Math.sin(a)); g.stroke(); } }
  for (let i = 0; i < 40 * dens; i++) { const x = r() * W, y = r() * H; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20 * (r() - 0.5), y + 20 * (r() - 0.5), x + 40 * (r() - 0.5), y + 30 * (r() - 0.5)); g.stroke(); }
};
export const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
/** painted caustic network: bright wobbly cells over a base colour */
export const causticTex = (base: string, line: string, seed = 1) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); let s = seed * 7 + 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const P: [number, number][] = []; for (let i = 0; i < 30; i++) P.push([r() * 256, r() * 256]);
  const im = g.getImageData(0, 0, 256, 256), lc = new THREE.Color(line);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let d1 = 1e9, d2 = 1e9; for (const [px, py] of P) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const d = Math.hypot(x - px - ox, y - py - oy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const e = d2 - d1, k = Math.max(0, 1 - e / 4) * 0.85, q = (y * 256 + x) * 4; im.data[q] += (lc.r * 255 - im.data[q]) * k; im.data[q + 1] += (lc.g * 255 - im.data[q + 1]) * k; im.data[q + 2] += (lc.b * 255 - im.data[q + 2]) * k; }
  g.putImageData(im, 0, 0); });
/** a painted cloud: soft white lobes with a blue-grey shaded belly and an ink edge */
export const cloudTex = (seed = 1) => canvasTex(512, 256, (g) => {
  let s = seed * 13 + 5; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const L: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) L.push([80 + 350 * r(), 130 + 40 * (r() - 0.5) - 30 * Math.sin((i / 8) * Math.PI), 40 + 50 * r()]);
  g.fillStyle = "#2a3a5a"; for (const [x, y, rr] of L) { g.beginPath(); g.arc(x, y, rr + 4, 0, 7); g.fill(); }
  g.fillStyle = "#b8d4f0"; for (const [x, y, rr] of L) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.fillStyle = "#ffffff"; for (const [x, y, rr] of L) { g.beginPath(); g.arc(x - rr * 0.12, y - rr * 0.18, rr * 0.82, 0, 7); g.fill(); } });
