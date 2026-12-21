// rbx "The floor turned to lava and only one player was ready" (21.12.2026). Hook: the floor already lava under jumping players.
// Morning flashback: the chair guy stacks a tower of chairs, everyone laughs. Noon: the floor glows, players jump on tables, lamps,
// each other, fall in one by one (an "oof" bounce), tables and lamps melt; the chair guy sits on top, opens a drink, waves goodbye.
import * as THREE from "three";
import words from "../../../data/rbx_lava_floor_words.json";
import { sents } from "../history/buildkit";
import { Word } from "../history/hrkit";
import { RbxStage, avatar, pose, setFace, P, box, mk, studTex, studMat, lavaTex, shot, PLAYER, Av, E, cl, lerp, hash, V3, Cam, Pose, Expr } from "./rbxkit";

export const LFW = words.words as Word[];
export const LF_FRAMES = Math.ceil(words.duration * 30);
const { s, sw } = sents(LFW, LF_FRAMES);
export const LF_KEYS = ["town", "everyone", "noon", "floor", "lava", "dies", "except", "one", "chairs", "laughed", "tower", "really", "twelve", "o'clock", "glowing", "jump", "tables", "lamps", "fall", "melt", "forty", "wobbly", "drink", "goodbye", "waves"];
const mkT = () => ({ lava2: sw(0, "lava"), s1: s(1), stack: sw(1, "stacking"), s2: s(2), tower: s(3), really: s(4), clock: s(5), glow: s(6), jump: s(7), lamps: sw(7, "lamps"), other: sw(7, "each"),
  fall: s(8), tmelt: s(9), lmelt: s(10), fin: s(11), guy: sw(11, "guy"), drink: sw(11, "opens"), wave: sw(11, "waves"), end: LF_FRAMES });

const NCH = 40, CH_H = 1.3, TOWER: V3 = [-14, 0, -8];
const TABLES: V3[] = [[2, 0, -2], [12, 0, 4], [-3, 0, 7], [8, 0, -11]], LAMPS: V3[] = [[17, 0, -5], [-4, 0, -17], [5, 0, 11]];
// where each player stands at noon: [x, y, z] and how they fall
const SPOTS: V3[] = [[1, 3.9, -2.5], [3.4, 3.9, -1.4], [12, 3.9, 4], [-3, 3.9, 7], [17, 8.3, -5], [-4, 8.3, -17], [8, 3.9, -11], [8, 9.1, -11]];

export class LavaStage extends RbxStage {
  T = mkT(); floorM!: THREE.MeshStandardMaterial; lavaM!: THREE.MeshStandardMaterial; lava!: THREE.Mesh; chairs: THREE.Group[] = []; tables: THREE.Group[] = []; lamps: THREE.Group[] = [];
  players: Av[] = []; guy: Av; can!: THREE.Mesh; hands: { h: THREE.Mesh; m: THREE.Mesh } = {} as never; lavaL = new THREE.PointLight("#ff7a1a", 0, 80, 1.1);
  constructor() {
    super(); const T = this.T; this.end = LF_FRAMES; const R = this.root;
    mk(box(400, 1, 400), studMat("#8a9aa8", [200, 200]), [0, -0.6, 0], R).receiveShadow = true;
    this.floorM = new THREE.MeshStandardMaterial({ map: studTex("#e8e8ee", [24, 24]), roughness: 0.4 }); const fl = mk(box(48, 0.6, 48), this.floorM, [2, -0.3, 0], R); fl.receiveShadow = true;
    const lt = lavaTex(); lt.repeat.set(5, 5);
    this.lavaM = new THREE.MeshStandardMaterial({ map: lt, emissive: "#ff5a00", emissiveMap: lt, emissiveIntensity: 0.6, roughness: 0.6, transparent: true });
    this.lava = new THREE.Mesh(new THREE.PlaneGeometry(48, 48).rotateX(-Math.PI / 2), this.lavaM); this.lava.position.set(2, 0.04, 0); R.add(this.lava);
    for (const [x, z, w, d] of [[2, -24, 48, 1], [2, 24, 48, 1], [-22, 0, 1, 48], [26, 0, 1, 48]]) mk(box(w, 2, d), P("#3a7ae0"), [x, 1, z], R);   // arena rim
    this.lavaL.position.set(2, 3, 0); this.scene.add(this.lavaL);
    // the clock: a round sign on a tall post at the back
    const ck = new THREE.Group(); ck.position.set(10, 0, -23); R.add(ck); mk(box(1, 18, 1), P("#555"), [0, 9, 0], ck);
    mk(new THREE.CylinderGeometry(5, 5, 0.8, 48).rotateX(Math.PI / 2), P("#d8342a"), [0, 20, 0], ck); mk(new THREE.CylinderGeometry(4.4, 4.4, 0.9, 48).rotateX(Math.PI / 2), P("#ffffff", 0.3), [0, 20, 0.05], ck);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; mk(box(i % 3 ? 0.3 : 0.5, i % 3 ? 0.7 : 1.1, 0.2), P("#111"), [3.7 * Math.sin(a), 20 + 3.7 * Math.cos(a), 0.55], ck).rotation.z = -a; }
    const hand = (len: number, w: number) => { const g = new THREE.Mesh(box(w, len, 0.2), P("#111")); g.geometry.translate(0, len / 2, 0); g.position.set(0, 20, 0.7); ck.add(g); return g; };
    this.hands = { h: hand(2.4, 0.5), m: hand(3.4, 0.32) };
    // tables, lamps
    TABLES.forEach((p, i) => { const g = new THREE.Group(); g.position.set(...p); R.add(g); const c = ["#b0602a", "#d8342a", "#2a9a5a", "#8a4ad0"][i];
      mk(box(6, 0.5, 4), P(c), [0, 3.4, 0], g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(box(0.5, 3.2, 0.5), P("#5a3a1e"), [sx * 2.5, 1.6, sz * 1.5], g); this.tables.push(g); });
    LAMPS.forEach((p) => { const g = new THREE.Group(); g.position.set(...p); R.add(g); mk(new THREE.CylinderGeometry(1.2, 1.4, 0.4, 20), P("#333"), [0, 0.2, 0], g); mk(new THREE.CylinderGeometry(0.2, 0.2, 7, 12), P("#ddd", 0.2), [0, 3.7, 0], g);
      mk(new THREE.CylinderGeometry(1.0, 2.0, 1.6, 20), P("#ffe07a", 0.4, 0.5), [0, 7.4, 0], g); this.lamps.push(g); });
    // the chair tower
    for (let i = 0; i < NCH; i++) { const g = new THREE.Group(); R.add(g); const c = ["#ff8a10", "#2a8af0", "#e8362a", "#40c040", "#ffd21e"][i % 5];
      mk(box(2.4, 0.3, 2.4), P(c), [0, 0.95, 0], g); mk(box(2.4, 1.6, 0.3), P(c), [0, 1.9, -1.05], g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(box(0.25, 0.85, 0.25), P("#444"), [sx * 1.05, 0.42, sz * 1.05], g); this.chairs.push(g); }
    // cast
    for (let i = 0; i < 8; i++) { const a = avatar(PLAYER(i + 1, i === 2 ? { head: "#f5cd30", torso: "#1a6fd0", legs: "#4bb04b", arms: "#f5cd30", hair: undefined, hat: "none" } : {})); R.add(a); this.players.push(a); }
    this.guy = avatar({ head: "#f5cd30", torso: "#ff7a10", arms: "#f5cd30", legs: "#2a3a6a", hat: "hard", hatCol: "#ffd21e" }); R.add(this.guy);
    this.can = mk(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16), P("#e8362a", 0.25), [0, -0.1, 0.25], this.guy.u.hand);
    const top = NCH * CH_H;
    this.cams = [
      shot(0, [4, 4, 0], 34, 20, 70, 46, 0.85),                    // hook: glowing lava, players jumping on tables
      shot(T.lava2, [1, 3, -2], 16, 12, 110, 44, 0.85),             // close: a player on a table over lava
      shot(T.s1, [-14, 20, -8], 44, 8, 60, 46, 0.9),               // morning: the chair guy stacking
      shot(T.stack, [-14, 14, -8], 22, -10, 30, 46, 0.86),          // the tower grows (low angle)
      shot(T.s2, [-2, 4, 0.5], 26, 24, -30, 44, 0.85),                 // everyone laughs at him
      shot(T.tower, [-14, 26, -8], 52, 4, 80, 48, 0.9),             // a tower of chairs?
      shot(T.really, [-3, 4.5, 1], 13, 6, -45, 42, 0.85),           // Really? (a face)
      shot(T.clock, [10, 20, -23], 15, 2, 90, 44, 0.85),            // twelve o'clock
      shot(T.glow, [2, 1, 0], 34, 30, 60, 48, 0.88),                // the floor starts glowing
      shot(T.jump, [2, 4, -2], 20, 14, 80, 46, 0.85),               // players jump on tables
      shot(T.lamps, [17, 7, -5], 16, 8, 120, 44, 0.85),             // on lamps
      shot(T.other, [8, 6, -11], 16, 6, 70, 44, 0.85),              // on each other
      shot(T.fall, [5, 3, -1], 32, 26, 90, 46, 0.88),               // one by one they fall
      shot(T.tmelt, [6, 2, 0], 24, 16, 60, 46, 0.85),               // the tables melt
      shot(T.lmelt, [8, 3, 2], 28, 12, 110, 46, 0.85),              // the lamps melt
      shot(T.fin, [-14, top * 0.5, -8], 80, 4, 75, 50, 0.92),       // the wobbly tower of forty chairs
      shot(T.guy, [-14, top + 2, -8], 19, 10, 80, 44, 0.85),        // he sits down
      shot(T.drink, [-14, top + 3.5, -8], 9, 4, 100, 42, 0.85),     // opens a drink
      shot(T.wave, [-14, top + 1, -8], 22, 30, 85, 48, 1.4),        // waves goodbye, pull back
    ];
    const fallF = (i: number) => T.fall + 4 + i * 6;
    this.shakes = [[T.clock + 12, 0.5], [T.glow + 8, 0.6], ...SPOTS.map((_, i) => [fallF(i) + 10, 0.45] as [number, number]), [T.tmelt + 6, 0.4], [T.lmelt + 6, 0.4]];
  }
  lavaK(f: number) { const T = this.T; return f < T.s1 ? 1 : E(f, T.glow, T.glow + 30); }
  pose(f: number): Cam {
    this.reset(); const T = this.T, t = f / 30, lk = this.lavaK(f);
    const morning = f >= T.s1 && f < T.clock;
    this.skyMat.uniforms.top.value.copy(this.sky0.top).lerp(new THREE.Color("#6a3a7a"), 0.5 * lk); this.skyMat.uniforms.hor.value.copy(this.sky0.hor).lerp(new THREE.Color("#ffb070"), 0.6 * lk);
    if (morning) this.skyMat.uniforms.hor.value.lerp(new THREE.Color("#ffe0b0"), 0.4);
    this.lava.visible = lk > 0.01; this.lavaM.opacity = cl(lk * 1.2); this.lavaM.emissiveIntensity = 0.55 + 0.15 * Math.sin(t * 4); (this.lavaM.map as THREE.Texture).offset.set(t * 0.02, t * 0.013);
    this.floorM.emissive.set("#ff3a00"); this.floorM.emissiveIntensity = 0.8 * E(f, T.glow - 4, T.glow + 16) * (f >= T.s1 ? 1 : 0);
    this.lavaL.intensity = 250 * lk;
    // clock hands: morning ~9:00, sweeping to 12 on "twelve o'clock"
    const ck = f < T.s1 ? 1 : E(f, T.clock - 10, T.clock + 12); const hrs = lerp(9.2, 12, ck);
    this.hands.h.rotation.z = -(hrs / 12) * Math.PI * 2; this.hands.m.rotation.z = -((hrs % 1) * Math.PI * 2) - ck * 0;
    // tower: chairs appear during "stacking", the whole tower wobbles
    const n = f < T.s1 ? NCH : Math.round(lerp(12, NCH, E(f, T.s1, T.s2 + 20)));
    const wob = 0.5 + 0.5 * E(f, T.fin, T.fin + 10);
    this.chairs.forEach((c, i) => { c.visible = i < n; const k = i / NCH; c.position.set(TOWER[0] + wob * 1.6 * k * k * Math.sin(t * 2.2) + 0.15 * Math.sin(i * 1.7), i * CH_H, TOWER[2] + wob * 0.8 * k * k * Math.sin(t * 1.7 + 1));
      c.rotation.set(0.04 * Math.sin(i * 2.3), 0.3 * Math.sin(i * 1.3), wob * 0.05 * k * Math.sin(t * 2.2 + 0.4)); });
    const topC = this.chairs[Math.max(0, n - 1)], topY = n * CH_H;
    // the chair guy
    const g = this.guy; g.rotation.set(0, 0, 0); g.position.set(topC.position.x, topY, topC.position.z);
    let gp: Pose = "build", ge: Expr = "grin";
    if (f < T.s1 || f >= T.fin) { g.position.set(topC.position.x, topY - 1.0, topC.position.z + 0.2); gp = f >= T.wave || f < T.s1 ? "wave" : f >= T.drink ? "drink" : f >= T.guy ? "sit" : "idle"; ge = f >= T.wave || f < T.s1 ? "grin" : "smirk";
      if (f >= T.fin && f < T.guy) { g.position.y = topY; gp = "idle"; } }
    else if (f >= T.s2) { gp = "idle"; ge = "smile"; if (f >= T.clock) { gp = "sit"; g.position.y = topY - 1.0; ge = "smirk"; } }
    pose(g, gp, t); setFace(g, ge); g.rotation.y = f >= T.wave ? 0.25 : f >= T.guy ? 0.3 : 0.6; if (gp === "sit") { g.u.lA.rotation.x = -0.4; }
    if (gp === "wave") { g.u.rA.rotation.x = 0; } this.can.visible = f >= T.drink || f < T.s1;
    if (gp === "wave" && (f >= T.wave || f < T.s1)) { pose(g, "sit", t); g.u.lA.rotation.x = -2.0; g.u.lA.rotation.z = -0.3; g.u.rA.rotation.z = 2.5 + 0.45 * Math.sin(t * 12); setFace(g, "grin"); }
    // tables / lamps melt
    const tm = E(f, T.tmelt, T.tmelt + 20), lm = E(f, T.lmelt, T.lmelt + 20);
    this.tables.forEach((tb, i) => { const k = f < T.s1 ? 0 : cl(tm * 1.3 - i * 0.1); tb.scale.set(1 + 0.3 * k, Math.max(0.01, 1 - k), 1 + 0.3 * k); tb.visible = k < 0.98; if (k > 0 && k < 1) this.glowP.put([tb.position.x, 0.5, tb.position.z], 2.5, "#ffb030", 0.8); });
    this.lamps.forEach((lp, i) => { const k = f < T.s1 ? 0 : cl(lm * 1.3 - i * 0.12); lp.scale.set(1 + 0.4 * k, Math.max(0.01, 1 - k), 1 + 0.4 * k); lp.rotation.z = 0.5 * k * (i % 2 ? 1 : -1); lp.visible = k < 0.98; });
    // players
    const fallF = (i: number) => T.fall + 4 + i * 6;
    this.players.forEach((a, i) => { a.rotation.set(0, 0, 0); a.scale.setScalar(1); a.visible = true;
      const sp = SPOTS[i];
      if (morning) { // laughing at the tower
        const x = -6 + (i % 4) * 2.8, z = -1 + Math.floor(i / 4) * 3.2; a.position.set(x, 0, z); a.rotation.y = Math.atan2(TOWER[0] - x, TOWER[2] - z);
        const lp: Pose = f < T.s2 ? (i % 2 ? "walk" : "idle") : i % 2 ? "point" : "laugh"; pose(a, lp, t + i * 0.37); setFace(a, f < T.s2 ? "smile" : f >= T.really && i === 2 ? "smirk" : "laugh");
        if (f < T.s2) a.position.x += Math.sin(t + i) * 0.5; return; }
      if (f >= T.clock && f < T.jump) { // noon: panic on the floor, then jump up
        const x = -6 + (i % 4) * 2.8, z = -1 + Math.floor(i / 4) * 3.2; const u = E(f, T.glow + 6, T.jump);
        a.position.set(lerp(x, sp[0], u), lerp(0, sp[1], u) + 4 * Math.sin(Math.PI * u), lerp(z, sp[2], u)); a.rotation.y = 0.6 * i; pose(a, u > 0 ? "jump" : "idle", t); setFace(a, "shock"); return; }
      // on their spot, hopping (hook + noon) until their fall
      const ff = f < T.s1 ? 1e9 : fallF(i);
      if (f < ff) { const hop = Math.abs(Math.sin(t * 5 + i * 1.3)) * (i === 7 ? 0.3 : 1.1); a.position.set(sp[0], sp[1] + hop, sp[2]); a.rotation.y = 0.5 * Math.sin(i * 2) + (i === 7 ? 0 : 0);
        pose(a, hop > 0.4 ? "jump" : "flail", t + i); setFace(a, "shock"); return; }
      // the fall: drop, "oof" bounce on the lava, sink
      const u = (f - ff) / 30, y0 = sp[1], tl = Math.sqrt((2 * y0) / 40) + 0.08;
      let y: number; if (u < tl) y = y0 + 3 * u - 20 * u * u; else { const v = u - tl; y = v < 0.4 ? 2.2 * Math.sin((Math.PI * v) / 0.4) : -6 * (v - 0.4) * (v - 0.4) * 8; }
      a.position.set(sp[0] + 2 * u, Math.max(-6, y), sp[2]); a.rotation.set(u * 3, 0, u * 2); pose(a, "fall", t + i); setFace(a, "shock");
      a.visible = y > -5.5;
      if (u >= tl && u < tl + 0.4) this.impact(f, "o" + i, Math.round(ff + tl * 30), [sp[0] + 2 * tl, 0.3, sp[2]], "#ff8a20", 1.6);
    });
    this.finish();
    return this.cam(f);
  }
}
