// Short.tsx: the castle-gate clip. One caption at a time, no second title.
import React, { useMemo } from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, outline } from "../../history/HRShell";
import { E } from "../tex";
import { View, frameOf } from "../view";
import { GateStage, TOTAL, WORDS } from "./stage";
export const GATE_TOTAL = TOTAL;
type Cap = { w: string[]; s: number; e: number };
const caps = (): Cap[] => { const o: Cap[] = []; let c: typeof WORDS = []; const push = () => { if (c.length) o.push({ w: c.map((x) => x.w), s: c[0].s, e: c[c.length - 1].e }); c = []; }; WORDS.forEach((w, i) => { c.push(w); const n = WORDS[i + 1], L = c.map((x) => x.w).join(" ").length; if (!n || n.sent !== w.sent || /[,.!?]$/.test(w.w) || c.length >= 3 || L + n.w.length > 14) push(); }); push(); for (let i = 0; i < o.length - 1; i++) o[i].e = Math.max(o[i].e, Math.min(o[i + 1].s - 0.02, o[i].e + 0.7)); return o; };
const KEY = new Set("raiders running minute gate rope second burn iron ram holes shoot smash both back front cage roof farmer hay cart ropes stands linlithgow castle 1313 check".split(" "));
export const GateShort: React.FC = () => { const f = frameOf(useCurrentFrame()), { height } = useVideoConfig(), clean = !!getInputProps().clean, cs = useMemo(caps, []), t = f / 30, c = clean ? undefined : cs.find((q) => t >= q.s - 0.04 && t < q.e + 0.02), z = 92, pop = c ? 0.84 + 0.16 * E(t, c.s - 0.04, c.s + 0.07) : 1;
  return <AbsoluteFill><View make={() => new GateStage()} />{c ? <div style={{ position: "absolute", left: 30, right: 30, top: height * 0.665, textAlign: "center", transform: `scale(${pop})`, fontFamily: `${FONT}, Arial Black, sans-serif`, fontWeight: 900, fontSize: z, lineHeight: 1.08, textShadow: `${outline(z * 0.085)}, 0 7px 0 #0d0a18` }}>{c.w.map((w, i) => <span key={i} style={{ color: KEY.has(w.toLowerCase().replace(/[^a-z0-9]/g, "")) ? "#ffd62e" : "#fff" }}>{(i ? " " : "") + w.replace(/[.,]+(?="?$)/, "")}</span>)}</div> : null}</AbsoluteFill>; };
