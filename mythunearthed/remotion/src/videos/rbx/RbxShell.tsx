// rbx channel shell: one WebGL canvas (plastic look: room-environment reflections), 1-2 word big centred captions, keywords yellow.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadFont, textStyle, outline, FONT } from "../history/HRShell";
import { Word, E } from "../history/hrkit";
import { RbxStage } from "./rbxkit";

/** 1-2 word chunks; break after punctuation */
// no-voice captions: phrases of up to 4 words / 20 characters, broken at punctuation, each held until the next one starts
export const phrases = (W: Word[]) => {
  const out: { w: string[]; s: number; e: number }[] = []; let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ w: cur.map((x) => x.w), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  W.forEach((w, i) => { cur.push(w); const nx = W[i + 1], len = cur.map((x) => x.w).join(" ").length;
    if (!nx || nx.sent !== w.sent || /[,.!?]$/.test(w.w) || cur.length >= 4 || len + 1 + nx.w.length > 20) push(); });
  push(); for (let i = 0; i < out.length - 1; i++) out[i].e = Math.max(out[i].e, out[i + 1].s - 0.03); return out;
};
export const chunks = (W: Word[]) => {
  const out: { w: string[]; s: number; e: number }[] = []; let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ w: cur.map((x) => x.w), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  W.forEach((w, i) => { cur.push(w); const nx = W[i + 1];
    const shortPair = cur.length === 1 && nx && nx.sent === w.sent && !/[,.!?]$/.test(w.w) && (w.w.length + nx.w.length <= 11);
    if (!shortPair || /[,.!?]$/.test(w.w) || !nx || nx.sent !== w.sent) push(); });
  push();
  for (let i = 0; i < out.length - 1; i++) out[i].e = Math.max(out[i].e, Math.min(out[i + 1].s - 0.02, out[i].e + 0.4));
  return out;
};

type P = { make: () => RbxStage; words: Word[]; keys: string[]; capTop?: number; v2?: boolean; nv?: boolean; fmul?: number; children?: React.ReactNode };
export const RbxShell: React.FC<P> = ({ make, words, keys, capTop = 0.64, v2 = false, nv = false, fmul = 1, children }) => {
  const f = useCurrentFrame() * fmul; const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [h0] = useState(() => delayRender("RbxShell init"));
  const st = useRef<{ r: THREE.WebGLRenderer; s: RbxStage; cam: THREE.PerspectiveCamera } | null>(null);
  const [ready, setReady] = useState(false); const done0 = useRef(false);
  const caps = useMemo(() => (nv ? phrases(words) : v2 ? words.map((w) => ({ w: [w.w], s: w.s, e: w.e })) : chunks(words)), [words, v2, nv]);
  useEffect(() => {
    let live = true;
    loadFont().then(() => {
      if (!live || !ref.current) return;
      const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(width, height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.localClippingEnabled = true;
      const s = make(); const pm = new THREE.PMREMGenerator(r); s.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.scene.environmentIntensity = 0.45;
      s.scene.fog = new THREE.Fog("#bfe8ff", 140, 420);
      st.current = { r, s, cam: new THREE.PerspectiveCamera(40, width / height, 0.3, 3000) }; setReady(true);
    });
    return () => { live = false; st.current?.r.dispose(); st.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const S = st.current; if (!S || !ready) return;
    const c = S.s.pose(f); S.cam.fov = c.fov ?? 40; S.cam.position.set(...c.pos); S.cam.lookAt(...c.look); S.cam.updateProjectionMatrix();
    S.s.setView(height, S.cam.fov); S.r.render(S.s.scene, S.cam);
    if (!done0.current) { done0.current = true; continueRender(h0); }
  }, [f, ready, height]);
  const t = f / 30, cap = caps.find((c) => t >= c.s - 0.04 && t < c.e + 0.04);
  const isKey = (w: string) => keys.includes(w.replace(/[.,!?:;'"]+$/, "").replace(/'s$/, "").toLowerCase());
  const pop = cap ? 0.72 + 0.28 * E(t, cap.s - 0.04, cap.s + 0.08) + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - cap.s) / 0.2))) : 1;
  const size = cap ? (nv ? Math.min(128, 1900 / Math.max(6, cap.w.join(" ").length)) : Math.min(135, 1500 / Math.max(6, cap.w.join(" ").length))) : 150;
  // "In this town..." trend styling: a hook banner over the rule sentence, and a quick white pop on every sentence cut
  const s0e = words.filter((w) => w.sent === 0).slice(-1)[0]?.e ?? 3;
  const bannerK = (1 - E(t, s0e + 0.1, s0e + 0.35));
  const cutT = words.filter((w, i) => i > 0 && w.sent !== words[i - 1].sent).map((w) => w.s - 0.05);
  const since = Math.min(...cutT.map((c) => (t >= c ? t - c : 99)));
  const flash = since < 0.12 ? 0.35 * (1 - since / 0.12) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#bfe8ff" }}>
      <canvas ref={ref} width={width} height={height} style={{ width, height, position: "absolute", inset: 0 }} />
      {children}
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} /> : null}
      {bannerK > 0.01 && (!v2 || nv) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.1, display: "flex", justifyContent: "center", opacity: bannerK, transform: `scale(${0.85 + 0.15 * bannerK})` }}>
          <div style={{ ...textStyle(92), fontFamily: `${FONT}, Arial Black, sans-serif`, color: "#111", background: "#ffe01e", padding: "10px 34px", borderRadius: 18, border: "6px solid #111", boxShadow: "0 10px 0 #111", textTransform: "uppercase", textShadow: "none", transform: "rotate(-2deg)" }}>In this town...</div>
        </div>
      ) : null}
      {cap && v2 && !nv ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: height * 0.6, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: 78, color: isKey(cap.w[0]) ? "#ffe01e" : "#ffffff", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", textShadow: "0 3px 6px rgba(0,0,0,0.6)", letterSpacing: 0.5 }}>{cap.w[0].replace(/[.,!?;:]+$/, "")}</div>
        </div>
      ) : cap ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: height * capTop, display: "flex", justifyContent: "center" }}>
          <div style={{ ...textStyle(size), fontFamily: `${FONT}, Arial Black, sans-serif`, textShadow: `${outline(size * 0.075)}, 0 ${size * 0.08}px 0 #000, 0 ${size * 0.12}px ${size * 0.2}px rgba(0,0,0,0.45)`, transform: `scale(${pop}) rotate(${(cap.s * 7) % 2 > 1 ? -2 : 2}deg)`, textTransform: "uppercase", letterSpacing: 2 }}>
            {cap.w.map((w, i) => <span key={i} style={{ color: isKey(w) ? "#ffe01e" : "#ffffff" }}>{(i ? " " : "") + w}</span>)}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
