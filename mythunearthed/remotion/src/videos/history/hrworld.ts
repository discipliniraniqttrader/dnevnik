// History Reloaded world helpers (rebuilt 13.12.2026): procedural canvas textures and world-scaled blocks.
import * as THREE from "three";
import { hash } from "./hrkit";

type RGB = [number, number, number];
const cache = new Map<string, unknown>();
const memo = <T>(k: string, make: () => T): T => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k) as T; };
const canvas = (n: number) => { const c = document.createElement("canvas"); c.width = n; c.height = n; return c; };
const tex = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
};
const rgb = (c: RGB, k: number) => `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)})`;

/** smooth value noise on a canvas: base colour rgb, brightness swing amp */
export const noiseTex = (seed: number, c: RGB, amp: number) => memo(`n${seed}${c}${amp}`, () => {
  const N = 256, cv = canvas(N), g = cv.getContext("2d")!, img = g.createImageData(N, N);
  const G = 16, grid = (i: number, j: number, o: number) => hash(seed * 31 + ((i % G) + G) % G * 57 + (((j % G) + G) % G) * 113 + o);
  const v = (x: number, y: number, s: number, o: number) => {
    const fx = (x / N) * s, fy = (y / N) * s, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, w = fy - j;
    const sm = (t: number) => t * t * (3 - 2 * t), a = grid(i, j, o), b = grid(i + 1, j, o), cc = grid(i, j + 1, o), d = grid(i + 1, j + 1, o);
    return (a + (b - a) * sm(u)) * (1 - sm(w)) + (cc + (d - cc) * sm(u)) * sm(w);
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const n = 0.5 * v(x, y, 4, 0) + 0.3 * v(x, y, 8, 1) + 0.2 * v(x, y, 16, 2), r = hash(x * 7.3 + y * 13.1 + seed) - 0.5;
    const k = 1 + amp * (n - 0.5) * 1.6 + amp * 0.25 * r, o = (y * N + x) * 4;
    img.data[o] = Math.min(255, c[0] * k); img.data[o + 1] = Math.min(255, c[1] * k); img.data[o + 2] = Math.min(255, c[2] * k); img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); return tex(cv);
});

/** running-bond masonry: n = rough block count per tile row-length; returns colour map + bump map */
export const masonry = (seed: number, c: RGB, n: number) => memo(`m${seed}${c}${n}`, () => {
  const N = 512, cv = canvas(N), bm = canvas(N), g = cv.getContext("2d")!, b = bm.getContext("2d")!;
  const rows = Math.max(4, Math.round(Math.sqrt(n) * 1.6)), cols = Math.max(2, Math.round(n / rows) + 1), rh = N / rows, cw = N / cols, m = Math.max(2, N / 160);
  g.fillStyle = rgb(c, 0.62); g.fillRect(0, 0, N, N); b.fillStyle = "#202020"; b.fillRect(0, 0, N, N);
  for (let r = 0; r < rows; r++) for (let i = -1; i < cols + 1; i++) {
    const x = i * cw + (r % 2 ? cw / 2 : 0), h = hash(seed + r * 91 + i * 17), k = 0.86 + 0.24 * h;
    g.fillStyle = rgb(c, k); g.fillRect(x + m, r * rh + m, cw - 2 * m, rh - 2 * m);
    b.fillStyle = `rgb(${190 + 40 * h | 0},${190 + 40 * h | 0},${190 + 40 * h | 0})`; b.fillRect(x + m, r * rh + m, cw - 2 * m, rh - 2 * m);
    for (let s = 0; s < 30; s++) { const sx = x + m + hash(seed + r * 7 + i * 3 + s) * (cw - 2 * m), sy = r * rh + m + hash(seed + r * 11 + i * 5 + s * 2) * (rh - 2 * m); g.fillStyle = rgb(c, k * (0.88 + 0.2 * hash(s + i + r))); g.fillRect(sx, sy, 3, 3); }
  }
  return { map: tex(cv), bump: tex(bm, false) };
});

/** wood planks with grain (use as map, tint with material colour) */
export const woodTex = () => memo("wood", () => {
  const N = 256, cv = canvas(N), g = cv.getContext("2d")!; g.fillStyle = "#c8c0b8"; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) { const y = hash(i * 3.3) * N, k = 150 + 80 * hash(i * 7.7); g.strokeStyle = `rgba(${k | 0},${(k * 0.92) | 0},${(k * 0.86) | 0},0.7)`; g.lineWidth = 1 + 2 * hash(i); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= N; x += 16) g.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); g.stroke(); }
  g.fillStyle = "rgba(60,40,30,0.5)"; for (let y = 0; y < N; y += 64) g.fillRect(0, y, N, 2);
  return tex(cv);
});

/** layered soil for cut faces */
export const soilTex = () => memo("soil", () => {
  const N = 256, cv = canvas(N), g = cv.getContext("2d")!;
  const bands: RGB[] = [[122, 92, 62], [140, 106, 72], [112, 84, 58], [150, 118, 82]];
  for (let y = 0; y < N; y += 32) { g.fillStyle = rgb(bands[(y / 32) % 4], 1); g.fillRect(0, y, N, 32); }
  for (let i = 0; i < 700; i++) { const h = hash(i * 1.7); g.fillStyle = h > 0.8 ? "rgba(200,190,170,0.8)" : `rgba(${60 + 60 * h | 0},${45 + 40 * h | 0},${30 + 30 * h | 0},0.6)`; const s = 1 + 4 * hash(i * 2.9); g.fillRect(hash(i * 5.1) * N, hash(i * 9.7) * N, s, s * 0.7); }
  return tex(cv);
});

/** an axis-aligned box from corner a to corner b; UVs in world metres / scale so textures tile at a constant size */
export const block = (m: THREE.Material, a: [number, number, number], b: [number, number, number], scale = 2.2) => {
  const sx = Math.abs(b[0] - a[0]), sy = Math.abs(b[1] - a[1]), sz = Math.abs(b[2] - a[2]);
  const g = new THREE.BoxGeometry(Math.max(sx, 1e-3), Math.max(sy, 1e-3), Math.max(sz, 1e-3));
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z (4 verts each); face u/v spans
  const span: [number, number][] = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, (uv.getX(i) * span[f][0]) / scale, (uv.getY(i) * span[f][1]) / scale); }
  uv.needsUpdate = true;
  const o = new THREE.Mesh(g, m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.castShadow = true; o.receiveShadow = true; return o;
};

/** twisted rope: diagonal strands (tint with the material colour; repeat along the rope) */
export const ropeTex = () => memo("rope", () => {
  const N = 128, cv = canvas(N), g = cv.getContext("2d")!; g.fillStyle = "#d8d0c0"; g.fillRect(0, 0, N, N);
  for (let i = -4; i < 8; i++) { g.strokeStyle = i % 2 ? "rgba(90,70,50,0.75)" : "rgba(255,250,235,0.6)"; g.lineWidth = 9; g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 + N * 0.6, N); g.stroke(); }
  return tex(cv);
});
