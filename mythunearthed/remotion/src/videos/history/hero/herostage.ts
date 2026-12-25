// "Minus thirty tonight" - the first 10.9 s of the lean-to Short as a directed cut: 7 shots, one action per line.
import * as THREE from "three";
import { HRStage, Cam, V3, E, cl, hash, hump, lerp } from "../hrkit";
import { Trapper, Pose, Tgt, Tube, qB, qE, v } from "./rig";
import { HeroPost, RimToon, Streaks, aurora, bough, boughGeo, ground, gy, snowMat, spruce, spruceGeos, stemGeo } from "./look";

export const HERO_FRAMES = 327;
export const C = { fall: 44, sleep: 81, idea: 128, pile: 141, dive: 165, wind: 192, gust: 205, poles: 254 };
const HIT = 60, SLAM = [150, 162], LAND = 177, POLE_HIT = [267, 280, 292, 304, 316], POLE_X = [-1.0, -0.5, 0.0, 0.5, 1.0];
const TR = { y: 0.9, z: 0.4, r: 0.165 }, BUTT = -1.3, PL = 2.65;
const PHI = Math.atan2(TR.y + TR.r + 0.05, TR.z - BUTT);
const w = (x: number, y: number, z: number): Tgt => ({ s: "w", v: [x, y, z] }), c = (x: number, y: number, z: number): Tgt => ({ s: "c", v: [x, y, z] }), p = (x: number, y: number, z: number): Tgt => ({ s: "p", v: [x, y, z] });
const mixT = (a: Tgt, b: Tgt, u: number): Tgt => ({ s: b.s, v: [lerp(a.v[0], b.v[0], u), lerp(a.v[1], b.v[1], u), lerp(a.v[2], b.v[2], u)] });
const out = (x: number) => 1 - (1 - cl(x)) ** 3, inn = (x: number) => cl(x) ** 2.2;
const back = (x: number) => { const t = cl(x) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const damp = (f: number, t0: number, fr = 0.9, k = 0.16) => (f < t0 ? 0 : Math.exp(-(f - t0) * k) * Math.cos((f - t0) * fr));
const BZ = -0.15;

export class HeroStage extends HRStage {
  toon = new RimToon(3.2); post = new HeroPost(); T = new Trapper(); focus = 3; near = new Streaks(70, 0.55); snow = new Streaks(900); au = aurora();
  trees: THREE.Group[] = []; bed: { o: THREE.Group; p: V3; r: V3; t0: number }[] = []; bundle = new THREE.Group(); fly: THREE.Group[] = []; mound: THREE.Mesh[] = []; ribbons: Tube[] = []; trunk = new THREE.Group(); poles: THREE.Mesh[] = [];
  fill = new THREE.DirectionalLight("#ffe6c8", 1.0); rim = new THREE.DirectionalLight("#8fb8ff", 1.2);
  constructor() {
    super({ skyTop: "#030a24", skyHor: "#21508c", sun: [5, 9, -6], shadow: 11, sunI: 2.5 });
    const R = this.root, S = this.scene; this.sun.color.set("#c4d8ff"); this.hemi.color.set("#5f86d8"); this.hemi.groundColor.set("#5a70a8"); this.base.hemi = 1.0; this.sun.shadow.radius = 3; this.sun.shadow.normalBias = 0.055; S.add(this.fill, this.fill.target, this.rim, this.rim.target); S.add(this.au);
    const sm = snowMat(); R.add(ground(sm));
    const G = [1, 2, 3].map((i) => spruceGeos(i * 31)); const put = (x: number, z: number, h: number, i: number) => { const t = spruce(G[i % 3], x, z, h, i % 2 === 0); R.add(t); this.trees.push(t); };
    ([[-3.1, -4.2, 4.6], [3.4, -5.0, 5.4], [-5.2, -6.6, 6.2], [1.4, -8.2, 5.4], [5.8, -7.6, 6.6], [-1.4, -9.8, 6.4], [-7.8, -4, 5.6], [7.6, -3.6, 5.2]] as V3[]).forEach(([x, z, h], i) => put(x, z, h, i));
    for (let i = 0; i < 46; i++) { const a = lerp(-2.95, -0.2, hash(i * 3.7)), r = 13 + 26 * hash(i * 5.3); put(r * Math.cos(a), r * Math.sin(a), 6 + 5 * hash(i), i); }
    for (let i = 0; i < 16; i++) { const a = lerp(2.75, 3.75, (i * 0.618) % 1), r = 7 + 17 * hash(i * 8.3); put(r * Math.cos(a), r * Math.sin(a), 5 + 4 * hash(i * 2), i); } const basic = (col: string) => new THREE.MeshBasicMaterial({ color: col, fog: false }), sky = (m: THREE.Mesh) => { m.userData.toon = true; S.add(m); return m; };
    for (let i = 0; i < 150; i++) { const a = lerp(-3.0, -0.1, hash(i * 1.1)), e = 0.12 + 0.95 * hash(i * 2.3), r = 900; const m = sky(new THREE.Mesh(new THREE.SphereGeometry(1.0 + 1.7 * hash(i * 9.1) ** 3, 6, 5), basic("#e8f0ff"))); m.position.set(r * Math.cos(a) * Math.cos(e), r * Math.sin(e), r * Math.sin(a) * Math.cos(e)); }
    { const m = sky(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 24), basic("#fff6e0"))); m.position.set(300, 500, -800); (m.material as THREE.MeshBasicMaterial).color.multiplyScalar(1.5); }
    // boughs: the bed (laid in two slams), the armful he carries, the ones the wind tears off
    const bg = [0, 1, 2, 3].map((i) => boughGeo(i * 13 + 5)), st = stemGeo(); for (let i = 0; i < 30; i++) { const lay = i % 3, x = -0.98 + (1.96 * ((i * 0.618) % 1)), front = i % 2 === 0; const o = bough(bg[i % 4], st, i); o.rotation.order = "YXZ"; o.scale.setScalar(0.78 + 0.2 * hash(i)); R.add(o);
      this.bed.push({ o, p: [x, 0.05 + 0.055 * lay, BZ + (front ? -0.22 : 0.26) + 0.12 * (hash(i * 3) - 0.5)], r: [-Math.PI / 2 + 0.06, (front ? Math.PI : 0) + 0.9 * (hash(i * 7) - 0.5) + (x > 0 ? 0.3 : -0.3) * (front ? 1 : -1), 0], t0: SLAM[i < 15 ? 0 : 1] }); }
    for (let i = 0; i < 7; i++) { const o = bough(bg[i % 4], st, i); o.rotation.order = "YXZ"; o.position.set(-0.45, 0.02 * i, 0.03 * (i % 3)); o.rotation.set(0.5 * (hash(i) - 0.5), 0, -Math.PI / 2 + 0.7 * (hash(i * 3) - 0.5)); this.bundle.add(o); } R.add(this.bundle);
    for (let i = 0; i < 6; i++) { const o = bough(bg[i % 4], st, i); o.scale.setScalar(0.62); R.add(o); this.fly.push(o); }
    for (let i = 0; i < 17; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), sm); m.userData.toon = true; m.castShadow = m.receiveShadow = true; R.add(m); this.mound.push(m); }
    for (let i = 0; i < 7; i++) { const t = new Tube(new THREE.MeshBasicMaterial({ color: i % 3 ? "#9fdcff" : "#ffffff", transparent: true, opacity: 0.9, depthWrite: false }), 34, 8); t.mesh.userData.toon = true; t.mesh.castShadow = false; R.add(t.mesh); this.ribbons.push(t); }
    // the fallen tree and the poles
    const bark = new THREE.MeshStandardMaterial({ color: "#6b4630" }), cut = new THREE.MeshStandardMaterial({ color: "#d9a86c" }), add = (g: THREE.BufferGeometry, m: THREE.Material, q: V3, r: V3 = [0, 0, 0]) => { const k = new THREE.Mesh(g, m); k.position.set(...q); k.rotation.set(...r); k.castShadow = k.receiveShadow = true; this.trunk.add(k); return k; };
    { const g = new THREE.CylinderGeometry(TR.r, TR.r * 1.2, 5.2, 22, 14), a = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = a.getY(i), th = Math.atan2(z, x), k = 1 + 0.05 * Math.sin(th * 7 + y * 1.3) + 0.03 * Math.sin(y * 5 + th * 2); a.setX(i, x * k); a.setZ(i, z * k); } g.computeVertexNormals(); add(g, bark, [-1.05, 0, 0], [0, 0, Math.PI / 2]); }
    add(new THREE.CylinderGeometry(TR.r * 0.8, TR.r * 0.8, 0.03, 20), cut, [1.56, 0, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.02, 0.05, 0.4 + 0.25 * hash(i), 8).translate(0, 0.28, 0), bark, [-2.9 + 0.72 * i, 0.08, 0.1], [0.9 + 0.5 * hash(i * 3), 0, 0.5 * (hash(i * 5) - 0.5)]);
    for (let i = 0; i < 11; i++) { const m = add(new THREE.SphereGeometry(1, 18, 12), sm, [-3.05 + 0.44 * i, TR.r * 0.86, -0.02]); m.scale.set(0.34 + 0.06 * hash(i), 0.09 + 0.045 * hash(i * 3), 0.19); m.userData.toon = true; }
    for (const [x, h] of [[-1.75, 0.95], [1.22, 0.62]]) { const m = add(new THREE.DodecahedronGeometry(0.62, 1), new THREE.MeshStandardMaterial({ color: "#5b6f94" }), [x, -TR.y + 0.3, 0.02]); m.scale.set(0.75, h, 0.8); const s = add(new THREE.SphereGeometry(0.72, 20, 14), sm, [x, -TR.y - 0.12, 0.25]); s.scale.set(1.2, 0.75, 0.9); s.userData.toon = true; }
    this.trunk.position.set(0, TR.y, TR.z); R.add(this.trunk);
    const pg = new THREE.CylinderGeometry(0.034, 0.055, PL, 12, 8).translate(0, PL / 2, 0); { const a = pg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setX(i, a.getX(i) + 0.03 * Math.sin(y * 2.2)); } pg.computeVertexNormals(); }
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: i % 2 ? "#a8703f" : "#94602f" })); m.castShadow = m.receiveShadow = true; R.add(m); this.poles.push(m); }
    R.add(this.T.root, this.snow.m, this.near.m); this.toon.apply(S);
  }

  /** pole i: angle from the ground, eased down onto the trunk with a bounce */
  phi(i: number, f: number) { const t1 = POLE_HIT[i], u = inn((f - (t1 - 8)) / 8), b = f >= t1 ? 0.075 * Math.abs(Math.sin((f - t1) * 0.75)) * Math.exp(-(f - t1) * 0.4) : 0; return lerp(1.5, PHI, u) + b; }

  hero(f: number): { P: Pose; cold: number; blue: number; scarf: V3 } {
    const sh = (a: number) => a * Math.sin(f * 2.4), g0 = 0.85; const J = (t: Tgt, a = 0.012): Tgt => ({ s: t.s, v: [t.v[0] + a * Math.sin(f * 2.7), t.v[1] + a * Math.sin(f * 3.1 + 1), t.v[2]] });
    if (f < C.fall) { const lean = 0.05 + 0.05 * Math.sin(f * 0.16), st = Math.sin(f * 0.42), y = gy(0, 0); return { cold: lerp(0.55, 0.85, f / 44), blue: 0.06, scarf: [0.75, 0.05 + 0.12 * Math.sin(f * 0.4), 0.18],
      P: { p: [sh(0.008), y + g0 - 0.03 + 0.012 * Math.abs(st), 0], q: qE(0.03, 0.12, -lean), chest: [0.13, 0.05, sh(0.014)], head: [-0.05 + sh(0.012), 0.12 + 0.1 * Math.sin(f * 0.11), 0.06 + sh(0.03)], hL: J(c(0.12, 0.17, 0.29)), hR: J(c(-0.12, 0.25, 0.31)), fL: w(-0.17, y + 0.12 + 0.07 * Math.max(0, st), 0.02), fR: w(0.17, y + 0.12 + 0.07 * Math.max(0, -st), 0.02), flat: true,
        face: { lid: f > 26 && f < 30 ? 0.1 : 1.02, brow: 1.1, mouth: "grit", open: 1 + 0.12 * Math.sin(f * 2.2), look: [0.15 * Math.sin(f * 0.13), 0] } } }; }
    if (f < C.pile) {   // topples sideways into the snow, curls up, freezes; then the eyes snap open
      const th = (Math.PI / 2) * inn((f - C.fall - 2) / (HIT - C.fall - 2)), cu = E(f, HIT - 1, HIT + 13), wake = f >= C.idea ? 1 : 0, x0 = -0.62, y = gy(0.2, 0), bo = 0.05 * Math.max(0, damp(f, HIT, 0.7, 0.3)) * (f > HIT ? 1 : 0);
      const slp = E(f, 88, 116) * (1 - wake), jolt = wake * hump(f, C.idea, C.idea + 9), trem = (1 - slp) * (f > HIT ? 1 : 0.6);
      return { cold: lerp(0.85, 1, cu), blue: wake ? 0.45 * (1 - E(f, 128, 134)) : E(f, 84, 122), scarf: f < HIT ? [-0.4, 0.75, 0.1] : [-0.55, -0.12, 0.3],
        P: { p: [x0 + 0.8 * Math.sin(th), y + lerp(g0 - 0.03, 0.24, Math.sin(th) ** 3) * (th < 1.5 ? 1 : 1) + bo + 0.05 * jolt, 0.0], q: qB([Math.sin(th), Math.cos(th) + 0.02, 0], [0, 0.12 * cu, 1]), chest: [0.35 * cu + 0.02 * trem * Math.sin(f * 2.5), 0, 0.1 * cu + 0.12 * jolt], head: [0.12 * cu - 0.25 * jolt, 0, 0.42 * cu + 0.12 * jolt + 0.02 * trem * Math.sin(f * 2.9)],
          hL: J(mixT(c(-0.5, 0.35 + 0.1 * Math.sin(f), 0.2), c(0.02, 0.2, 0.33), cu), 0.012 * trem), hR: J(mixT(c(0.55, 0.45, 0.15), c(-0.06, 0.32, 0.33), cu), 0.012 * trem), fL: mixT(p(-0.16, -0.7, 0.1 * Math.sin(f * 0.5)), p(-0.1, -0.42, 0.33), cu), fR: mixT(p(0.18, -0.7, -0.1 * Math.sin(f * 0.5)), p(0.12, -0.36, 0.38), cu), flat: false,
          face: wake ? { lid: 1.2, brow: 1.5, mouth: "o", open: 1.25, look: [0, 0.15] } : { lid: f < HIT ? 1.1 : lerp(0.62, 0.0, slp) + (f > 96 && f < 103 ? 0.22 : 0), brow: f < HIT ? 1.3 : lerp(0.7, 0.2, slp), mouth: f < HIT ? "o" : slp > 0.6 ? "calm" : "grit" } } }; }
    if (f < C.dive) {   // two armfuls of boughs slammed down
      const k = f < SLAM[0] + 4 ? 0 : 1, a = k ? SLAM[0] + 4 : C.pile - 4, b = SLAM[k], up = E(f, a, b - 4), dn = inn((f - (b - 4)) / 4), h = lerp(lerp(0.9, 1.84, up), 0.42, dn), z = lerp(lerp(-0.45, -0.92, up), -0.32, dn), y = gy(0, -0.95), lean = lerp(-0.18 * up, 0.62, dn), x = 0.18 * (k ? 1 : -1);
      return { cold: 0.35, blue: 0, scarf: [0.3 * Math.sin(f * 0.5), 0.35 - 0.7 * up + 0.5 * dn, 0.35], P: { p: [x, y + g0 - 0.05 - 0.16 * dn + 0.1 * up * (1 - dn), -0.98], q: qE(lean * 0.5, 0, 0), chest: [lean * 0.7, 0, 0], head: [-lean * 0.75, 0, 0.06], hL: w(x - 0.24, h, z), hR: w(x + 0.24, h, z), fL: w(x - 0.24, y + 0.12, -0.92), fR: w(x + 0.24, y + 0.12, -1.02), flat: true, squash: 0.06 * Math.max(0, damp(f, b, 0.8, 0.35)), face: { lid: dn > 0.5 ? 0.6 : 1.05, brow: dn > 0.5 ? -0.8 : 0.4, mouth: dn > 0.5 ? "grit" : "grin", look: [0, -0.5] } } }; }
    if (f < C.wind) {   // leap, flop on his back, hands behind the head
      const u = cl((f - C.dive) / (LAND - C.dive)), y = 0.02, x = lerp(-1.05, -0.38, u), hgt = lerp(0.95, 0.42, u) + 0.5 * u * (1 - u), tilt = E(f, C.dive, LAND - 1), s = f >= LAND ? 1 : 0, b = s * damp(f, LAND, 0.75, 0.2), rel = E(f, LAND + 2, LAND + 11), ang = lerp(0.35, Math.PI / 2 - 0.22, tilt);
      return { cold: 0.2, blue: 0, scarf: s ? [0.1, -0.3, 0.55] : [-0.75, 0.25, 0.1], P: { p: [x, y + hgt + 0.09 * b, BZ - 0.02], q: qB([Math.sin(ang), Math.cos(ang), 0], [-0.25 * (1 - tilt), 1 * tilt, lerp(1, 0.55, tilt)]), chest: [0.16 * s, 0, 0], head: [0.16, lerp(0.0, 0.45, rel), -0.2 * rel],
        hL: mixT(c(-0.5, 0.55, 0.1), c(-0.3, 0.66, -0.12), rel), hR: mixT(c(0.5, 0.6, 0.1), c(0.32, 0.64, -0.12), rel), fL: mixT(p(-0.25, -0.6, 0.25), p(-0.1, -0.52, 0.26), rel), fR: mixT(p(0.25, -0.68, -0.05), p(-0.06, -0.62 + 0.03 * Math.sin(f * 0.6), 0.36), rel), flat: false, squash: 0.12 * Math.max(0, b),
        face: s ? { lid: 0.78, brow: 0.7, mouth: "grin", look: [0, 0] } : { lid: 1.15, brow: 1.1, mouth: "grin" } } }; }
    if (f < C.poles) {   // sits up; the gust nearly takes him off the bed
      const g = E(f, C.gust - 2, C.gust + 6), k = g * (0.8 + 0.2 * Math.sin(f * 0.55)), j = Math.sin(f * 1.9) * 0.022 * g, y = 0.42, sl = 0.16 * E(f, C.gust, C.poles);
      return { cold: lerp(0.15, 0.6, E(f, C.gust, C.poles)), blue: 0.25 * E(f, 214, 246), scarf: [lerp(0.1, 1.05, g), lerp(-0.5, 0.18 + 0.1 * Math.sin(f * 0.8), g), 0.25 * (1 - g) + 0.12], P: { p: [-0.1 + sl, y, BZ + 0.05], q: qB([0.3 * k + j, 1, 0], [0.1, 0.05, 1]), chest: [0.1 + 0.28 * g, 0.1 * g, -0.16 * k + j], head: [0.12 * g, lerp(0.05, -0.32, g), -0.12 * k + j * 1.5],
        hL: mixT(p(-0.22, 0.1, 0.42), w(-0.62 + sl * 0.3, 0.26, 0.2), g), hR: mixT(p(0.2, 0.1, 0.42), J(c(-0.06, 0.27, 0.32)), g), fL: w(-0.32 + sl, 0.24, 0.5), fR: w(0.12 + sl, 0.24, 0.52), flat: true, face: g > 0.5 ? { lid: 0.5 + 0.1 * Math.sin(f * 0.8), brow: -1.1, mouth: "grit", open: 1.1, look: [-0.4, 0] } : { lid: f > C.wind + 6 ? 1.1 : 0.7, brow: f > C.wind + 6 ? 1.1 : 0.4, mouth: f > C.wind + 6 ? "o" : "smile", look: [-0.7 * E(f, C.wind + 5, C.wind + 8), 0] } } }; }
    // poles: tips each one over onto the fallen tree
    let i = 0; while (i < 4 && f > POLE_HIT[i] + 2) i++; const done = f > POLE_HIT[4] + 2, t1 = POLE_HIT[i], u = inn((f - (t1 - 8)) / 8), px = i ? POLE_X[i - 1] : POLE_X[0] - 0.1, mv = i ? E(f, POLE_HIT[i - 1] + 2, t1 - 6) : 1, hx = lerp(px, POLE_X[i], mv) - 0.27, ph = this.phi(i, f), z = lerp(-1.38, -0.98, u), y = gy(hx, z);
    const on = (d: number, o: number): Tgt => { const X = lerp(px + 0.12, POLE_X[i], mv); return w(X + o, 0.02 + d * Math.sin(ph), BUTT + d * Math.cos(ph) - 0.05); }; const st = Math.sin((f - 254) * 0.9) * (1 - Math.abs(2 * mv - 1)) * (i ? 1 : 0);
    if (done) { const k = back((f - POLE_HIT[4] - 2) / 7); return { cold: 0.25, blue: 0, scarf: [-0.25, 0.12, -0.6], P: { p: [POLE_X[4] - 0.27 + 0.05 * k, y + g0 - 0.02, -0.98], q: qE(0, 0.3 + 0.45 * k, 0), chest: [-0.08 * k, 0, 0], head: [-0.02, 0.1, 0.08 * k], hL: mixT(on(1.3, 0), p(-0.34, 0.08, 0.1), cl(k)), hR: mixT(on(1.05, 0), p(0.34, 0.08, 0.1), cl(k)), fL: w(POLE_X[4] - 0.36, y + 0.12, -0.9), fR: w(POLE_X[4] - 0.06, y + 0.12, -1.12), flat: true, face: { lid: 0.85, brow: 0.7, mouth: "grin" } } }; }
    return { cold: 0.3, blue: 0, scarf: [0.55 - 0.3 * u, 0.1 + 0.3 * u, 0.1 - 0.4 * u], P: { p: [hx, y + g0 - 0.03 - 0.1 * u, z], q: qE(0.1 + 0.16 * u, 0.3, 0), chest: [0.12 + 0.3 * u, 0.1, 0], head: [-0.2 - 0.22 * u, 0.4, 0], hL: on(1.34, 0.02), hR: on(1.08, 0.05), fL: w(hx - 0.16, y + 0.12 + 0.1 * Math.max(0, st), z + 0.18 * u + 0.02), fR: w(hx + 0.16, y + 0.12 + 0.1 * Math.max(0, -st), z - 0.18 * u), flat: true, face: u > 0.25 ? { lid: 0.6, brow: -0.9, mouth: "grit", look: [-0.1, 0] } : { lid: 1, brow: 0.3, mouth: "grin", look: [-0.3, 0.3] } } };
  }

  camAt(f: number): Cam & { focus: number } {
    const mk = (a: V3, la: V3, b: V3, lb: V3, u: number, fov: number, shake = 0): Cam & { focus: number } => { const pos: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], look: V3 = [lerp(la[0], lb[0], u), lerp(la[1], lb[1], u), lerp(la[2], lb[2], u)]; const h = 0.006;
      look[1] += shake + h * Math.sin(f * 0.21); look[0] += h * Math.sin(f * 0.17) + shake * 0.6; pos[1] = Math.max(pos[1], gy(pos[0], pos[2]) + 0.16); return { pos, look, fov, focus: v(pos).distanceTo(v(look)) }; };
    if (f < C.fall) return mk([0.75, 1.02, 3.3], [0.02, 1.24, 0], [0.42, 1.16, 2.5], [0.02, 1.33, 0], out(f / 40), 40);
    if (f < C.sleep) return mk([-0.4, 0.75, 4.7], [-0.52, 0.93, 0], [0.6, 0.5, 4.2], [0.42, 0.36, 0], E(f, C.fall + 2, HIT + 1), 42, 0.07 * damp(f, HIT, 1.4, 0.22));
    if (f < C.pile) return mk([0.62, 0.95, 3.5], [0.5, 0.2, 0], [0.72, 0.8, 2.75], [0.74, 0.27, 0], f < C.idea ? E(f, C.sleep - 10, C.idea) : 1 + 0.12 * out((f - C.idea) / 5), 40, 0.03 * damp(f, C.idea, 1.5, 0.3));
    if (f < C.dive) return mk([0.75, 1.0, 3.7], [0, 0.84, -0.5], [0.6, 0.95, 3.35], [0, 0.8, -0.5], (f - C.pile) / 24, 44, 0.05 * (damp(f, SLAM[0], 1.5, 0.35) + damp(f, SLAM[1], 1.5, 0.35)));
    if (f < C.wind) return mk([0.75, 1.25, 4.3], [-0.12, 0.62, -0.1], [0.55, 1.15, 3.3], [-0.06, 0.42, -0.1], E(f, C.dive + 4, C.wind - 4), 44, 0.06 * damp(f, LAND, 1.4, 0.25));
    if (f < C.poles) { const g = E(f, C.gust - 2, C.gust + 4), k = 0.016 * g; const m = mk([-0.55, 0.62, 3.5], [0.02, 0.66, -0.1], [-0.35, 0.56, 2.75], [0.12, 0.72, -0.1], E(f, C.wind, C.poles), 42); m.look = [m.look[0] + k * Math.sin(f * 1.7), m.look[1] + k * Math.sin(f * 2.3), m.look[2]]; return m; }
    return mk([4.7, 1.55, 0.75], [-0.4, 0.86, -0.62], [4.7, 3.0, 1.75], [0.05, 0.74, -0.62], E(f, C.poles - 12, HERO_FRAMES + 14), 43, 0.028 * POLE_HIT.reduce((a, t) => a + damp(f, t, 1.6, 0.4), 0));
  }

  pose(f: number): Cam {
    this.reset(); const cam = this.camAt(f); this.focus = cam.focus; const H = this.hero(f); this.T.set(H.P, { cold: H.cold, blue: H.blue, f, scarf: H.scarf });
    const [lx, , lz] = cam.look, away = new THREE.Vector3(cam.pos[0] - lx, 0, cam.pos[2] - lz).normalize(); this.sun.position.set(lx + 5.5, 8, lz - 5); this.sun.target.position.set(lx, 0.3, lz); this.fill.position.set(lx + away.x * 4 - 3, 3.2, lz + away.z * 4); this.fill.target.position.set(lx, 0.6, lz); this.rim.position.set(lx - 5, 4, lz - 4); this.rim.target.position.set(lx, 0.6, lz); this.root.updateMatrixWorld();
    this.fill.intensity = f >= C.sleep && f < C.idea ? lerp(1.7, 0.9, E(f, 84, 122)) : 1.9;
    const wind = f < C.fall ? 0.5 : f < C.wind ? 0.22 : f < C.poles ? lerp(0.15, 1, E(f, C.gust - 5, C.gust + 4)) : 0.3; this.trees.forEach((t, i) => { t.rotation.z = -wind * (0.13 + 0.035 * Math.sin(f * 0.35 + i * 1.7)); t.rotation.x = 0.02 * wind * Math.sin(f * 0.5 + i); });
    // falling / driving snow
    const big = f >= C.wind && f < C.poles; const vel: V3 = [lerp(0.02, 0.42, wind), lerp(-0.035, -0.05, wind), 0.02]; this.snow.set(f, f >= C.poles ? [lx - 1.6, 2.2, lz - 1.4] : [lx, 2.2, lz - 2.7], [4.2, 3, 4], vel, 0.0075, big ? 900 : f < C.fall ? 620 : 420, big ? 0.8 : 1); this.near.set(f, [lerp(lx, cam.pos[0], 0.55), lerp(cam.look[1], cam.pos[1], 0.55), lerp(lz, cam.pos[2], 0.55)], [1.6, 1.8, 0.5], [vel[0] * 0.8, vel[1], 0], 0.0045, big ? 34 : f < C.fall ? 22 : 12, 0.35);
    // bough bed: scattered where the armful hits, springs under his weight, lifts in the gust
    const gust = big ? E(f, C.gust - 3, C.gust + 5) : 0; this.bed.forEach((b, i) => { const vis = f >= b.t0 && f < C.poles + 200, a = f - b.t0; b.o.visible = vis; if (!vis) return; const u = back(a / 7), jump = 0.32 * hump(f, b.t0, b.t0 + 8) * (0.4 + 0.8 * hash(i * 5)), sq = f >= LAND && f < C.wind ? damp(f, LAND, 0.8, 0.2) : 0; const edge = Math.abs(b.p[0]) / 0.98;
      b.o.position.set(lerp(b.p[0] * 0.4, b.p[0], u), b.p[1] + jump + 0.07 * Math.abs(sq) * edge, lerp(BZ, b.p[2], u)); b.o.rotation.set(b.r[0] + 0.5 * hump(f, b.t0, b.t0 + 9) * (hash(i) - 0.3) + 0.35 * sq * edge + gust * (0.1 + 0.14 * Math.sin(f * 1.1 + i * 2.1)), lerp(b.r[1] * 0.5, b.r[1], u), 0.4 * gust * Math.sin(f * 1.3 + i) * edge * 0.5); });
    { const P = H.P, s = f < SLAM[0] ? 0 : f >= SLAM[0] + 4 && f < SLAM[1] ? 1 : -1; this.bundle.visible = f >= C.pile && f < C.dive && s >= 0; if (this.bundle.visible) { const a = P.hL.v, b = P.hR.v; this.bundle.position.set((a[0] + b[0]) / 2, a[1] - 0.05 + 0.33 * cl((a[1] - 0.9) / 0.9), a[2] + 0.08); this.bundle.rotation.set(P.chest[0] * 0.8, 0, 0.05 * Math.sin(f)); } }
    this.fly.forEach((o, i) => { const t0 = C.gust + 1 + i * 7, a = f - t0; o.visible = big && a >= 0 && a < 22; if (!o.visible) return; o.position.set(-0.9 + 0.35 * (i % 3) + 0.17 * a, 0.3 + 0.055 * a + 0.16 * Math.sin(a * 0.4 + i), 0.15 + 0.03 * a * (i % 2 ? 1 : -0.6)); o.rotation.set(a * 0.33 + i, a * 0.21, a * 0.4); });
    // snow burying him while he freezes
    this.mound.forEach((m, i) => { const vis = f >= C.fall && f < C.pile; m.visible = vis; if (!vis) return; const g = E(f, C.sleep - 2 + (i % 5) * 4, C.idea - 6 + (i % 3) * 2), shed = f >= C.idea ? 1 - E(f, C.idea, C.idea + 5) : 1; let q: V3, s: V3;
      if (i < 9) { const u = i / 8, x = lerp(-0.42, 0.72, u); q = [x, lerp(0.4, 0.5, Math.sin(u * 3)) - 0.1 * (1 - g), -0.02 + 0.05 * (i % 2)]; s = [0.17, 0.085 * g * shed, 0.17]; } else { const u = (i - 9) / 7, x = lerp(-0.6, 1.45, u); q = [x, gy(x, 0.5) - 0.02, 0.36 + 0.05 * (i % 2)]; s = [0.55, 0.02 + (0.075 + 0.03 * hash(i)) * g, 0.26]; if (f < HIT) s = [0.001, 0.001, 0.001]; } m.position.set(...q); m.scale.set(Math.max(1e-3, s[0]), Math.max(1e-3, s[1]), Math.max(1e-3, s[2])); if (i < 9 && g * shed < 0.02) m.visible = false; });
    const burst = (t0: number, at: V3, k: number, size: number, sp: number, rise = 0.6) => { if (f >= t0 && f < t0 + 22) { this.puffs.column(f, { at, t0, t1: t0 + 2, k: k * 8, life: 20, rise, spread: sp, size: [0.05 * size, 0.4 * size], col: "#dfeaff", op: 0.42, seed: t0 }); for (let i = 0; i < k * 2; i++) { const a = f - t0, an = hash(i * 3.1 + t0) * Math.PI * 2, sp2 = (0.03 + 0.05 * hash(i * 7.7)) * sp, y = at[1] + (0.05 + 0.075 * hash(i * 1.9)) * a * rise * 1.4 - 0.0058 * a * a; if (y > 0) this.puffs.put([at[0] + Math.cos(an) * sp2 * a, y, at[2] + Math.sin(an) * sp2 * a * 0.7], 0.028 * (0.4 + 1.1 * hash(i)), "#ffffff", 1 - a / 22); } } };
    burst(HIT, [0.35, 0.12, 0.1], 26, 1.1, 1.7, 0.75); burst(C.idea, [0.7, 0.45, 0.1], 18, 0.6, 1.1, 0.7); SLAM.forEach((t, i) => burst(t, [0.18 * (i ? 1 : -1), 0.12, BZ + 0.2], 16, 0.8, 1.5, 0.5)); burst(LAND, [0.1, 0.12, BZ + 0.2], 18, 0.9, 1.8, 0.6);
    POLE_HIT.forEach((t, i) => burst(t, [POLE_X[i], TR.y + TR.r + 0.08, TR.z], 14, 0.65, 0.9, 0.35));
    // breath
    const hd = this.T.head.localToWorld(v([0, -0.12, 0.34])), br = this.T.head.localToWorld(v([0, -0.14, 1.0])).sub(hd); const breathe = (t0: number, op: number) => { if (f >= t0 && f < t0 + 26) this.puffs.column(f, { at: [hd.x, hd.y, hd.z], t0, t1: t0 + 7, k: 26, life: 24, rise: 0.1 + br.y * 0.35, spread: 0.13, size: [0.035, 0.24], col: "#eaf4ff", op, seed: t0, drift: [br.x * 0.6 + wind * 0.8, 0, br.z * 0.55] }); };
    [2, 20, 36, 74, 92].forEach((t, i) => breathe(t, [0.4, 0.4, 0.4, 0.4, 0.25][i])); [129, 180, 232, 268, 292, 319].forEach((t) => breathe(t, 0.3));
    // the wind itself: ribbons that run through him
    this.ribbons.forEach((t, i) => { const T0 = C.gust - 3 + i * 5, per = 24, on = big && f >= T0; t.mesh.visible = on; if (!on) return; const a = ((f - T0) % per) / per, n = Math.floor((f - T0) / per), y = 0.38 + 0.17 * ((i * 3 + n) % 7), z = 0.35 - 0.16 * ((i + n) % 5), hx = lerp(-3.2, 4.4, a); (t.mesh.material as THREE.MeshBasicMaterial).opacity = 0.85 * Math.sin(Math.PI * cl(a * 1.1));
      t.set((u) => new THREE.Vector3(hx - 2.0 * (1 - u), y + 0.1 * Math.sin(u * 7 + i * 2 - f * 0.3) + 0.07 * a, z + 0.1 * Math.cos(u * 6 + i)), (u) => 0.03 * Math.sin(Math.PI * cl(u * 0.98 + 0.01)) ** 0.7 + 0.001); });
    // fallen tree + poles
    const sh6 = f >= C.poles; this.trunk.visible = sh6; this.trunk.position.y = TR.y - 0.03 * POLE_HIT.reduce((a, t) => a + Math.max(0, damp(f, t, 1.0, 0.35)), 0); this.poles.forEach((m, i) => { const t1 = POLE_HIT[i], from = i ? POLE_HIT[i - 1] + 2 : C.poles; m.visible = sh6 && f >= from; if (!m.visible) return; const mv = i ? E(f, from, t1 - 6) : 1, ph = this.phi(i, f); m.position.set(lerp((i ? POLE_X[i - 1] : 0) + 0.12, POLE_X[i], mv), 0.02 + 0.1 * (1 - mv), BUTT); m.rotation.set(Math.PI / 2 - ph, 0, 0); });
    if (sh6) this.bed.forEach((b) => (b.o.visible = true));
    // post
    this.post.frost = f < C.fall ? 0.15 : f < C.sleep ? 0.12 : f < C.idea ? lerp(0.15, 0.95, E(f, C.sleep, C.idea - 4)) : f < C.pile ? 1 - out((f - C.idea) / 5) : big ? 0.25 * gust : 0; this.post.cold = f >= C.sleep && f < C.idea ? 0.75 * E(f, 86, 124) : 0; this.post.flash = f >= C.idea && f < C.idea + 4 ? 0.14 * (1 - (f - C.idea) / 4) : 0;
    (this.au.material as THREE.ShaderMaterial).uniforms.t.value = f * 0.02; this.finish(); return cam;
  }
  render(r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) { this.post.render(r, this.scene, cam, this.focus); }
}
