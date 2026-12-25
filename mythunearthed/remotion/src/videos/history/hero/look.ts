// Look for the hero cut: moonlit snow with drifts and glints, layered spruces, aurora, streaking snow, and one post pass
// (depth of field, bloom, grade, vignette, frost creeping in from the frame edge).
import * as THREE from "three";
import { Toon } from "../toonkit";
import { V3, cl, hash, lerp } from "../hrkit";
import { M4, merge } from "./rig";

const sm = (x: number) => x * x * (3 - 2 * x);
export const noise = (x: number, y: number, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), w = sm(y - j), h = (a: number, b: number) => hash(a * 1.37 + b * 57.31 + s * 13.7); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), w); };
/** snow surface height */
export const gy = (x: number, z: number) => { const r = Math.hypot(x, z), k = cl((r - 1.6) / 3); const wx = x * 0.32 + z * 0.12, wz = z * 0.55 - x * 0.1;
  return k * (0.75 * (noise(wx, wz, 1) - 0.45) + 0.22 * (noise(wx * 2.7, wz * 2.7, 2) - 0.5)) + 0.035 * (noise(x * 1.3, z * 2.1, 3) - 0.5) + Math.max(0, r - 20) ** 1.35 * 0.055 * (0.4 + noise(x * 0.05, z * 0.05, 5)); };

/** Toon + a cool fresnel rim so figures separate from the night */
export class RimToon extends Toon {
  constructor(w: number, public rim = "#9fc4ff", public amt = 0.55) { super(w); }
  conv(m: THREE.Material): THREE.Material { const had = this.byMat.has(m), t = super.conv(m); if (had || !(t instanceof THREE.MeshToonMaterial)) return t;
    const c = new THREE.Color(this.rim), k = m.userData.rim ?? this.amt; t.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `
      { vec3 vd = normalize(vViewPosition); float fr = 1.0 - clamp(dot(normal, vd), 0.0, 1.0); float up = 0.5 + 0.5 * normal.y; outgoingLight += vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)}) * smoothstep(0.62, 0.7, fr) * smoothstep(0.35, 0.7, up) * ${(k as number).toFixed(2)}; }
      #include <opaque_fragment>`); }; t.customProgramCacheKey = () => "rim" + k; return t; }
}

export const snowMat = () => { const m = new THREE.MeshLambertMaterial({ color: "#dfe9ff" }); m.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
    varying vec3 vW; float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`).replace("#include <opaque_fragment>", `
    { float L = dot(outgoingLight, vec3(0.33)); outgoingLight = mix(outgoingLight * vec3(0.62, 0.78, 1.18), outgoingLight * vec3(1.06, 1.02, 0.98), smoothstep(0.10, 0.5, L));   // blue shadows, clean lights
      vec2 q = vW.xz * 34.0; vec2 id = floor(q); float g = h21(id); vec2 d = fract(q) - 0.5; float tw = step(0.965, g) * smoothstep(0.32, 0.05, length(d)) * (0.35 + 0.65 * h21(id + floor(cameraPosition.xz * 14.0)));
      outgoingLight += vec3(0.8, 0.92, 1.0) * tw * smoothstep(0.08, 0.4, L) * 1.6 * smoothstep(16.0, 3.0, distance(vW, cameraPosition)); }
    #include <opaque_fragment>`); }; return m; };

export const ground = (m: THREE.Material) => { const n = 190, R = 90, g = new THREE.PlaneGeometry(2, 2, n, n); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position") as THREE.BufferAttribute;
  const w = (t: number) => Math.sign(t) * (Math.abs(t) * 9 + Math.abs(t) ** 4 * (R - 9)); for (let i = 0; i < p.count; i++) { const x = w(p.getX(i)), z = w(p.getZ(i)); p.setXYZ(i, x, gy(x, z), z); }
  g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.userData.toon = true; return q; };

/** spruce: drooping scalloped skirts, snow lying on each one */
const skirtGeo = (r: number, h: number, seed: number, snow: boolean) => { const N = 18, P: number[] = [], ix: number[] = []; const R = 4;
  for (let j = 0; j <= R; j++) for (let i = 0; i < N; i++) { const u = j / R, a = ((i + 0.5 * hash(seed + i)) / N) * Math.PI * 2, jag = i % 2 ? 1 : 0.74 + 0.14 * hash(seed + i * 3); let rr = r * u * lerp(1, jag, u) * (snow ? 0.9 : 1), y = h * (1 - u) ** 0.85 - 0.16 * h * u * u * (i % 2 ? 1 : 0.2); if (snow) { y += 0.05 + 0.03 * r; if (u > 0.95) y -= 0.05 * r; } P.push(rr * Math.cos(a), y, rr * Math.sin(a)); }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); ix.push(a, b, a + N, b, b + N, a + N); }
  if (!snow) { const c = P.length / 3; P.push(0, h * 0.18, 0); for (let i = 0; i < N; i++) ix.push(R * N + i, R * N + ((i + 1) % N), c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const std = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
export const spruceMats = [std("#1c5a48"), std("#17493f"), std("#e6f0ff"), std("#4a3226")];
export const spruceGeos = (seed: number) => { const L = 7, a: [THREE.BufferGeometry, THREE.Matrix4][] = [], b: [THREE.BufferGeometry, THREE.Matrix4][] = [];
  for (let k = 0; k < L; k++) { const u = k / (L - 1), r = lerp(0.3, 0.055, u ** 0.85), h = lerp(0.24, 0.17, u), y = lerp(0.1, 0.83, u), m = M4([0.012 * (hash(seed + k) - 0.5), y, 0], [1, 1, 1], [0, k * 1.1 + seed, 0]); a.push([skirtGeo(r, h, seed + k * 17, false), m]); b.push([skirtGeo(r * 0.8, h * 0.8, seed + k * 17, true), M4([0, y + h * 0.17, 0], [1, 1, 1], [0, k * 1.1 + seed, 0])]); }
  return { green: merge(a), snow: merge(b) }; };
export const spruce = (G: { green: THREE.BufferGeometry; snow: THREE.BufferGeometry }, x: number, z: number, h: number, dark: boolean) => { const g = new THREE.Group(); g.position.set(x, gy(x, z) - 0.05, z); g.scale.set(h * 1.05, h, h * 1.05); g.rotation.order = "ZXY"; g.userData.ry = hash(x * 3.1 + z) * 6;
  const inner = new THREE.Group(); inner.rotation.y = g.userData.ry; g.add(inner); const add = (q: THREE.BufferGeometry, m: THREE.Material) => { const k = new THREE.Mesh(q, m); k.castShadow = true; k.receiveShadow = true; inner.add(k); return k; };
  add(G.green, spruceMats[dark ? 1 : 0]); add(G.snow, spruceMats[2]).userData.noInk = true; add(new THREE.CylinderGeometry(0.018, 0.026, 0.2, 7).translate(0, 0.08, 0), spruceMats[3]); return g; };

/** a real spruce bough: stem with flat tapering side twigs */
export const boughMats = [std("#2f8a5a"), std("#226c4c"), std("#6a4428")];
export const boughGeo = (seed: number) => { const t: [THREE.BufferGeometry, THREE.Matrix4][] = [], c = (l: number, w: number) => new THREE.ConeGeometry(w, l, 5).translate(0, l / 2, 0).scale(1, 1, 0.42);
  for (let i = 0; i < 9; i++) { const u = i / 8, y = 0.14 + 0.8 * u, l = lerp(0.34, 0.12, u ** 1.2) * (0.9 + 0.2 * hash(seed + i)); for (const s of [-1, 1]) { const a = -s * (1.0 - 0.25 * u), bx = s * 0.01; t.push([c(l, 0.05), M4([bx, y, 0], [1, 1, 1], [0.12 * (hash(seed + i * 5 + s) - 0.3), 0, a])]);
      for (let k = 1; k < 4; k++) { const d = l * k * 0.24, px = bx - Math.sin(a) * d, py = y + Math.cos(a) * d; for (const q of [-1, 1]) t.push([c(l * 0.34, 0.026), M4([px, py, 0], [1, 1, 1], [0, 0, a + q * 0.75])]); } } }
  t.push([c(0.2, 0.05), M4([0, 0.9, 0])]); const g = merge(t); const p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) - 0.35 * x * x - 0.1 * y * y); } return g; };
boughMats[2].userData.rim = 0;
export const stemGeo = () => new THREE.CylinderGeometry(0.01, 0.02, 0.86, 7).translate(0, 0.5, 0);
export const bough = (g: THREE.BufferGeometry, st: THREE.BufferGeometry, i: number) => { const o = new THREE.Group(); const a = new THREE.Mesh(g, boughMats[i % 2]), b = new THREE.Mesh(st, boughMats[2]); a.userData.inkW = 0.7; for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; o.add(m); } return o; };

/** aurora curtain */
export const aurora = () => { const g = new THREE.PlaneGeometry(1, 1, 120, 1), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, a = lerp(-2.6, -0.5, u), R = 420 + 60 * Math.sin(u * 13); p.setXYZ(i, R * Math.cos(a), p.getY(i) > 0 ? 330 : 55 + 28 * Math.sin(u * 9 + 1), R * Math.sin(a)); }
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 q; uniform float t; float n(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(fract(sin(i*127.1)*43758.5), fract(sin((i+1.0)*127.1)*43758.5), f); }
      void main(){ float x = q.x * 60.0 + t; float ray = 0.45 + 0.55 * n(x * 1.3) * n(x * 0.37 + 4.0) + 0.35 * n(x * 4.0); float y = q.y; float body = smoothstep(0.0, 0.06, y) * pow(1.0 - y, 2.2); float ed = smoothstep(0.0, 0.12, q.x) * smoothstep(1.0, 0.8, q.x) * (0.35 + 0.65 * n(q.x * 7.0 + t * 0.12));
        vec3 c = mix(vec3(0.10, 0.95, 0.55), vec3(0.35, 0.25, 0.95), smoothstep(0.12, 0.7, y)); gl_FragColor = vec4(c * ray * body * ed * 0.75, 1.0); }` });
  const o = new THREE.Mesh(g, m); o.userData.toon = true; o.frustumCulled = false; return o; };

/** motion-blurred snow: thin streaks stretched along the wind */
export class Streaks { m: THREE.InstancedMesh; d = new THREE.Object3D(); constructor(public n: number, op = 0.85) { this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: "#eaf4ff", transparent: true, opacity: op, depthWrite: false, fog: false }), n); this.m.userData.toon = true; this.m.frustumCulled = false; }
  /** box centred at c with half-size b; vel in m/frame */
  set(f: number, c: V3, b: V3, vel: V3, size: number, count: number, stretch = 1) { const V = new THREE.Vector3(...vel), L = V.length() * stretch, up = new THREE.Vector3(0, 1, 0); V.normalize(); const wr = (x: number, h: number) => ((((x + h) % (2 * h)) + 2 * h) % (2 * h)) - h; this.m.count = count;
    for (let i = 0; i < count; i++) { const k = 0.7 + 0.6 * hash(i * 3.3), s = size * (0.5 + hash(i * 7.7)); this.d.position.set(c[0] + wr(2 * b[0] * hash(i * 1.1) + vel[0] * k * f, b[0]), c[1] + wr(2 * b[1] * hash(i * 2.3) + vel[1] * k * f + 0.06 * Math.sin(f * 0.15 + i), b[1]), c[2] + wr(2 * b[2] * hash(i * 5.9) + vel[2] * k * f, b[2])); this.d.quaternion.setFromUnitVectors(up, V); this.d.scale.set(s, s + L * 0.5 * k, s); this.d.updateMatrix(); this.m.setMatrixAt(i, this.d.matrix); } this.m.instanceMatrix.needsUpdate = true; } }

export class HeroPost {
  rt?: THREE.WebGLRenderTarget; br: THREE.WebGLRenderTarget[] = []; q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); sc = new THREE.Scene(); oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); down!: THREE.ShaderMaterial; blur!: THREE.ShaderMaterial; fin!: THREE.ShaderMaterial;
  frost = 0; cold = 0; flash = 0; blurK = 0.0035;
  constructor() { this.q.frustumCulled = false; this.sc.add(this.q); const vs = "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    this.down = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: "uniform sampler2D t; varying vec2 vU; void main(){ vec3 c = min(texture2D(t, vU).rgb, vec3(6.0)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.95, 1.9, l), 1.0); }" });
    this.blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs, fragmentShader: "uniform sampler2D t; uniform vec2 d; varying vec2 vU; void main(){ vec3 a = vec3(0.0); float w = 0.0; for (int i = -10; i <= 10; i++) { float x = float(i); float g = exp(-x * x / 40.0); a += texture2D(t, vU + d * x).rgb * g; w += g; } gl_FragColor = vec4(a / w, 1.0); }" });
    this.fin = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, tD: { value: null }, tB: { value: null }, near: { value: 0.3 }, far: { value: 3000 }, focus: { value: 4 }, px: { value: new THREE.Vector2() }, maxR: { value: 6 }, frost: { value: 0 }, cold: { value: 0 }, flash: { value: 0 } }, vertexShader: vs,
      fragmentShader: `uniform sampler2D tC, tD, tB; uniform float near, far, focus, maxR, frost, cold, flash; uniform vec2 px; varying vec2 vU;
        float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
        float coc(vec2 u){ float z = lin(texture2D(tD, u).r); float c = (z - focus) / z; return clamp((c > 0.0 ? max(0.0, c - 0.12) * 0.9 : max(0.0, -c - 0.12) * 0.9), 0.0, 1.0) * maxR; }
        float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        vec2 vor(vec2 p){ vec2 g = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)); vec2 r = o + vec2(h(g + o), h(g + o + 7.7)) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(sqrt(a), sqrt(b)); }
        void main(){ vec2 uv = vU; vec2 c2 = (uv - 0.5) * vec2(1.0, 1.0);
          float edge = max(abs(c2.x) * 2.0, abs(c2.y) * 2.0); vec2 fp = uv * vec2(1.0, 1.7778); float cr = 0.0, am = 1.0; vec2 q = fp * 11.0 + 0.35 * vec2(sin(fp.y * 41.0) + sin(fp.x * 23.0 + fp.y * 17.0), sin(fp.x * 37.0) + sin(fp.y * 29.0 - fp.x * 13.0)); for (int i = 0; i < 3; i++) { vec2 vv = vor(q); cr += am * (1.0 - smoothstep(0.0, 0.32, vv.y - vv.x)); q = q * 2.1 + 3.1; am *= 0.6; }
          float fr = frost * smoothstep(1.12 - 0.55 * frost, 1.25, edge + 0.22 * length(c2) + 0.10 * cr); uv += (cr - 0.8) * 0.006 * fr * normalize(c2 + 1e-4);
          float c0 = coc(uv); vec3 acc = texture2D(tC, uv).rgb; float w = 1.0;
          for (int i = 0; i < 28; i++) { float fi = float(i) + 0.5, a = fi * 2.39996, r = sqrt(fi / 28.0); vec2 o = vec2(cos(a), sin(a)) * r; float R = maxR; vec2 u = uv + o * R * px; float ci = coc(u); float wi = smoothstep(r * R - 1.0, r * R + 1.0, min(ci, c0 + 2.0)); acc += min(texture2D(tC, u).rgb, vec3(4.0)) * wi; w += wi; }
          vec3 col = acc / w + texture2D(tB, uv).rgb * 0.55;
          col = mix(col, vec3(0.62, 0.82, 1.05) * (0.62 + 0.28 * cr), clamp(fr * (0.5 + 0.4 * cr), 0.0, 0.88));
          float l = dot(col, vec3(0.3, 0.59, 0.11)); col = mix(col, l * vec3(0.62, 0.86, 1.22), cold * 0.6);
          col *= 1.0 - 0.42 * smoothstep(0.35, 0.95, length((vU - vec2(0.5, 0.55)) * vec2(0.95, 1.05)) * 1.35);
          col *= mix(vec3(1.0), vec3(0.60, 0.68, 0.86), 0.85 * smoothstep(0.46, 0.24, vU.y));   // deeper foreground, so the captions read
          col += flash; gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11))), gl_FragColor.rgb, 1.14);
          #include <colorspace_fragment>
        }` }); }
  render(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, focus: number) { const sz = r.getDrawingBufferSize(new THREE.Vector2());
    if (!this.rt || this.rt.width !== sz.x) { const dt = new THREE.DepthTexture(sz.x, sz.y); dt.type = THREE.UnsignedIntType; this.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: dt, samples: 4 }); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.br = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(sz.x / 4), Math.ceil(sz.y / 4), o)); }
    r.setRenderTarget(this.rt); r.render(scene, cam); const pass = (m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget | null) => { this.q.material = m; r.setRenderTarget(t); r.render(this.sc, this.oc); }; const [a, b] = this.br;
    this.down.uniforms.t.value = this.rt.texture; pass(this.down, a); for (const k of [1, 2.2]) { this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(k / a.width, 0); pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, k / a.height); pass(this.blur, a); }
    const u = this.fin.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.tB.value = a.texture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = focus; u.px.value.set(1 / sz.x, 1 / sz.y); u.maxR.value = this.blurK * sz.y; u.frost.value = this.frost; u.cold.value = this.cold; u.flash.value = this.flash; pass(this.fin, null); }
}
