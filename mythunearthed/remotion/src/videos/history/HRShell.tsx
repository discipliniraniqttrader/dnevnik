// History Reloaded shell (rebuilt 13.12.2026): one WebGL canvas driven by an HRStage, word-timed captions, top tags and stamps.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { HRStage, Label, Word, autoCaps, cl, E } from "./hrkit";

export const SAFE = 80;
export const FONT = "HRFredoka";
let fontP: Promise<void> | null = null;
export const loadFont = () => (fontP ??= new FontFace(FONT, `url(${staticFile("fonts/fredoka-latin-700-normal.woff2")})`, { weight: "700" })
  .load().then((ff) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff); }).catch(() => undefined));

export const outline = (w: number, c = "#000") => { const s: string[] = []; for (let a = 0; a < 16; a++) s.push(`${(w * Math.cos((a * Math.PI) / 8)).toFixed(1)}px ${(w * Math.sin((a * Math.PI) / 8)).toFixed(1)}px 0 ${c}`); return s.join(","); };
export const textStyle = (size: number, col = "#ffffff"): React.CSSProperties => ({
  fontFamily: `${FONT}, Arial Black, sans-serif`, fontWeight: 700, fontSize: size, color: col, lineHeight: 1.05, textAlign: "center",
  textShadow: `${outline(Math.max(4, size * 0.09))}, 0 ${size * 0.12}px ${size * 0.2}px rgba(0,0,0,0.5)`, letterSpacing: 1,
});

/** reel captions: one short phrase per chunk (a sentence, or halves of a long one), natural case */
export const reelCaps = (W: Word[], maxW = Infinity) => {
  const out: { w: string[]; s: number; e: number }[] = [];
  const sents = [...new Set(W.map((w) => w.sent))];
  sents.forEach((i) => {
    const ws = W.filter((w) => w.sent === i); let parts: Word[][] = [ws];
    if (ws.length > 5) { let k = ws.findIndex((w, j) => j >= 2 && j < ws.length - 2 && /,$/.test(w.w)); k = k < 0 ? Math.ceil(ws.length / 2) - 1 : k; parts = [ws.slice(0, k + 1), ws.slice(k + 1)]; }
    const cut = (p: Word[]): Word[][] => { if (p.length <= maxW) return [p]; let k = p.findIndex((w, j) => j >= 2 && j < p.length - 2 && /,$/.test(w.w)); if (k < 0 || k + 1 > maxW) k = Math.min(maxW, Math.ceil(p.length / 2)) - 1; return [...cut(p.slice(0, k + 1)), ...cut(p.slice(k + 1))]; };
    parts = parts.flatMap(cut);
    parts.forEach((p) => out.push({ w: p.map((w) => w.w), s: p[0].s, e: p[p.length - 1].e }));
  });
  for (let i = 0; i < out.length - 1; i++) out[i].e = Math.max(out[i].e, Math.min(out[i + 1].s - 0.03, out[i].e + 0.35));
  return out;
};

type ShellP = { make: () => HRStage; words: Word[]; fog?: string; fogNear?: number; fogFar?: number; capTop?: number; labelSize?: number; reelKeys?: string[]; capMax?: number; children?: React.ReactNode; toon?: boolean; mark?: string };
export const HRShell: React.FC<ShellP> = ({ make, words, fog, fogNear = 60, fogFar = 400, capTop = 0.61, labelSize = 66, reelKeys, capMax, children, toon, mark }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null), lref = useRef<HTMLCanvasElement>(null);
  const [h0] = useState(() => delayRender("HRShell init"));
  const st = useRef<{ r: THREE.WebGLRenderer; s: HRStage; cam: THREE.PerspectiveCamera } | null>(null);
  const [ready, setReady] = useState(false); const done0 = useRef(false);
  const caps = useMemo(() => autoCaps(words), [words]);
  const rcaps = useMemo(() => (reelKeys ? reelCaps(words, capMax) : []), [words, reelKeys, capMax]);

  useEffect(() => {
    let live = true;
    loadFont().then(() => {
      if (!live || !ref.current) return;
      const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(width, height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
      const s = make(); if (fog) s.scene.fog = new THREE.Fog(fog, fogNear, fogFar);
      st.current = { r, s, cam: new THREE.PerspectiveCamera(36, width / height, 0.3, 3000) };
      setReady(true);
    });
    return () => { live = false; st.current?.r.dispose(); st.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const S = st.current; if (!S || !ready) return;
    const c = S.s.pose(f);
    S.cam.fov = c.fov ?? 36; S.cam.position.set(...c.pos); S.cam.lookAt(...c.look); S.cam.updateProjectionMatrix();
    S.s.setView(height, S.cam.fov);
    const own = (S.s as unknown as { render?: (r: THREE.WebGLRenderer, c: THREE.PerspectiveCamera) => void }).render;   // a stage may run its own passes (DoF)
    if (own) own.call(S.s, S.r, S.cam); else S.r.render(S.s.scene, S.cam);
    if (lref.current) drawLabels(lref.current, S.s.labels, S.cam, width, height, capTop, labelSize);
    if (!done0.current) { done0.current = true; continueRender(h0); }
  }, [f, ready, height]);

  const t = f / 30, cap = reelKeys ? undefined : caps.find((c) => t >= c.s - 0.05 && t < c.e + 0.05);
  const rc = rcaps.find((c) => t >= c.s - 0.05 && t < c.e + 0.05);
  const isKey = (w: string) => !!reelKeys && reelKeys.includes(w.replace(/[.,!?:;]+$/, "").toLowerCase());
  const pop = cap ? 0.85 + 0.15 * E(t, cap.s - 0.05, cap.s + 0.08) : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: fog ?? "#000" }}>
      <canvas ref={ref} width={width} height={height} style={{ width, height, position: "absolute", inset: 0 }} />
      <canvas ref={lref} width={width} height={height} style={{ width, height, position: "absolute", inset: 0 }} />
      {children}
      {mark ? <div style={{ position: "absolute", right: 44, top: height * 0.085, fontFamily: `${FONT}, Arial Black, sans-serif`, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: "rgba(255,255,255,0.78)", textShadow: "0 1px 3px rgba(0,0,0,0.35)" }}>{"\u29B8 " + mark}</div> : null}
      {cap ? (
        <div style={{ position: "absolute", left: SAFE, right: SAFE, top: height * capTop, display: "flex", justifyContent: "center" }}>
          <div style={{ ...textStyle(104), transform: `scale(${pop})` }}>{cap.t}</div>
        </div>
      ) : null}
      {rc ? (
        <div style={{ position: "absolute", left: SAFE, right: SAFE, top: height * capTop, display: "flex", justifyContent: "center", opacity: E(t, rc.s - 0.05, rc.s + 0.05) }}>
          <div style={toon ? { ...textStyle(58), textShadow: `${outline(2.5, "#b02a5a")}, 0 0 14px rgba(230,70,130,0.75), 0 3px 6px rgba(0,0,0,0.35)`, letterSpacing: 0.3 } : { ...textStyle(64), textShadow: `${outline(5)}, 0 4px 10px rgba(0,0,0,0.35)`, letterSpacing: 0.5 }}>
            {rc.w.map((w, i) => <span key={i} style={{ color: toon ? "#ffffff" : isKey(w) ? "#ffd21e" : "#ffffff" }}>{(i ? " " : "") + w}</span>)}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** machine part labels: a dot on the part, a leader line, a rounded pill in the part colour with outlined white text */
const drawLabels = (cv: HTMLCanvasElement, L: Label[], cam: THREE.PerspectiveCamera, W: number, H: number, capTop = 0.61, lsz = 66) => {
  const g = cv.getContext("2d"); if (!g) return; g.clearRect(0, 0, W, H);
  const v = new THREE.Vector3();
  L.filter((l) => l.a > 0.01).forEach((l) => {
    v.set(...l.p).project(cam); if (v.z > 1) return;
    const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H; if (x < 20 || x > W - 20 || y < 20 || y > H - 20) return;
    const a = cl(l.a), pop = 0.7 + 0.3 * E(a, 0, 1) + 0.12 * Math.sin(Math.PI * cl(a * 1.4));
    const [ox, oy] = l.off ?? [0, -190], size = lsz * pop;
    g.globalAlpha = Math.min(1, a * 2);
    if (l.t === "@x") { drawX(g, x + (l.off?.[0] ?? 0), y + (l.off?.[1] ?? -120), lsz * 1.5 * pop, x, y); return; }
    if (l.t === "@hand") { drawHand(g, x + (l.off?.[0] ?? 0), y + (l.off?.[1] ?? -120), lsz * 1.6 * pop, l.col, x, y); return; }
    g.font = `700 ${size}px ${FONT}, Arial Black, sans-serif`; const tw = g.measureText(l.t).width, pw = tw + size * 0.9, ph = size * 1.3;
    let px = x + ox, py = y + oy; px = Math.min(W - SAFE - pw / 2, Math.max(SAFE + pw / 2, px)); py = Math.min(H - 200 - ph, Math.max(330 + ph / 2, py));
    const c0 = capTop - 0.04, c1 = capTop + 0.1; if (py + ph / 2 > H * c0 && py - ph / 2 < H * c1) py = py < H * (c0 + c1) / 2 ? H * c0 - ph / 2 : H * c1 + ph / 2;   // keep clear of the captions
    g.lineCap = "round"; g.strokeStyle = "#000"; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
    g.strokeStyle = l.col; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
    g.fillStyle = "#000"; g.beginPath(); g.arc(x, y, 17 * lsz / 66, 0, Math.PI * 2); g.fill(); g.fillStyle = l.col; g.beginPath(); g.arc(x, y, 11 * lsz / 66, 0, Math.PI * 2); g.fill();
    const r = ph / 2, x0 = px - pw / 2, y0 = py - ph / 2;
    g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + pw, y0, x0 + pw, y0 + ph, r); g.arcTo(x0 + pw, y0 + ph, x0, y0 + ph, r); g.arcTo(x0, y0 + ph, x0, y0, r); g.arcTo(x0, y0, x0 + pw, y0, r); g.closePath();
    g.fillStyle = l.col; g.fill(); g.lineWidth = 8; g.strokeStyle = "#000"; g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.2; g.strokeStyle = "#000"; g.strokeText(l.t, px, py + size * 0.04); g.fillStyle = "#fff"; g.fillText(l.t, px, py + size * 0.04);
  });
  g.globalAlpha = 1;
};

/** a round icon badge with a white open hand (e.g. "the rope burns their hands"), with a leader to the point */
/** a failed attempt: a red disc with a white X, on a short leader line */
const drawX = (g: CanvasRenderingContext2D, px: number, py: number, d: number, x: number, y: number) => {
  if (d <= 1) return;
  g.lineCap = "round"; g.strokeStyle = "#000"; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
  g.strokeStyle = "#e8362a"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
  g.fillStyle = "#000"; g.beginPath(); g.arc(px, py, d / 2 + 6, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e8362a"; g.beginPath(); g.arc(px, py, d / 2, 0, Math.PI * 2); g.fill();
  const u = d * 0.22; g.strokeStyle = "#fff"; g.lineWidth = d * 0.14;
  g.beginPath(); g.moveTo(px - u, py - u); g.lineTo(px + u, py + u); g.moveTo(px + u, py - u); g.lineTo(px - u, py + u); g.stroke();
};
const drawHand = (g: CanvasRenderingContext2D, px: number, py: number, d: number, col: string, x: number, y: number) => {
  g.lineCap = "round"; g.strokeStyle = "#000"; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
  g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
  g.fillStyle = "#000"; g.beginPath(); g.arc(px, py, d / 2 + 5, 0, Math.PI * 2); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(px, py, d / 2, 0, Math.PI * 2); g.fill();
  const u = d / 10; g.fillStyle = "#fff";
  const rr = (cx: number, cy: number, w: number, h: number) => { g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); };
  rr(px, py + 1.2 * u, 4.4 * u, 4.2 * u);                                                   // palm
  [-1.6, -0.55, 0.55, 1.6].forEach((dx, i) => { const h = [3.2, 3.9, 3.8, 3.0][i]; g.beginPath(); g.roundRect(px + dx * u - 0.5 * u, py - 0.6 * u - h * u, u, h * u + u, 0.5 * u); g.fill(); });
  g.save(); g.translate(px - 2.2 * u, py + 0.8 * u); g.rotate(-0.8); g.beginPath(); g.roundRect(-0.5 * u, -2.8 * u, u, 3 * u, 0.5 * u); g.fill(); g.restore();
};

type TagP = { f: number; a: number; b: number; text: string; col?: string; size?: number; stamp?: boolean };
/** a top banner (hook line / place-and-date / name stamp); a === 0 means fully shown from frame 0 */
export const TopTag: React.FC<TagP> = ({ f, a, b, text, col = "#ffffff", size = 72, stamp }) => {
  if (f < a || f >= b) return null;
  const k = a === 0 ? 1 : E(f, a, a + 6), out = 1 - E(f, b - 5, b);
  const sc = stamp ? 1 + 0.25 * (1 - E(f, a, a + 7)) : 0.9 + 0.1 * k;
  return (
    <div style={{ position: "absolute", left: SAFE, right: SAFE, top: 250, display: "flex", justifyContent: "center", opacity: Math.min(k, out) }}>
      <div style={{ ...textStyle(size, col), transform: `scale(${sc}) rotate(${stamp ? -3 : 0}deg)` }}>{text}</div>
    </div>
  );
};

type Stamp = { a: number; b: number; text: string; col: string; size?: number; top?: number };
/** reaction stamps: pop in at 1.2x, tilt -4 deg, fit inside the safe width */
export const Stamps: React.FC<{ f: number; list: Stamp[] }> = ({ f, list }) => (
  <>
    {list.filter((s) => f >= s.a && f < s.b).map((s, i) => {
      const size = Math.min(s.size ?? 150, ((1080 - 2 * SAFE) / Math.max(1, s.text.length)) * 1.6);
      const pop = 1.2 - 0.2 * E(f, s.a, s.a + 6), op = cl((f - s.a) / 3) * (1 - E(f, s.b - 4, s.b));
      return (
        <div key={i} style={{ position: "absolute", left: SAFE, right: SAFE, top: s.top ?? 480, display: "flex", justifyContent: "center", opacity: op }}>
          <div style={{ ...textStyle(size, s.col), transform: `scale(${pop}) rotate(-4deg)` }}>{s.text}</div>
        </div>
      );
    })}
  </>
);
