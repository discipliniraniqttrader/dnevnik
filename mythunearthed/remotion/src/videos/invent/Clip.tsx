// Clip.tsx: picture plus one caption at a time, shared by the "How You Invented" clips
import React, { useMemo } from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, outline } from "../history/HRShell";
import type { Word } from "../rbx/stagekit";
import { E } from "./tex";
import { Stage, View, frameOf } from "./view";
type Cap = { w: string[]; s: number; e: number };
const caps = (W: Word[]): Cap[] => { const o: Cap[] = []; let c: Word[] = []; const push = () => { if (c.length) o.push({ w: c.map((x) => x.w), s: c[0].s, e: c[c.length - 1].e }); c = []; }; W.forEach((w, i) => { c.push(w); const n = W[i + 1], L = c.map((x) => x.w).join(" ").length; if (!n || n.sent !== w.sent || /[,.!?]$/.test(w.w) || c.length >= 3 || L + n.w.length > 14) push(); }); push(); for (let i = 0; i < o.length - 1; i++) o[i].e = Math.max(o[i].e, Math.min(o[i + 1].s - 0.02, o[i].e + 0.7)); return o; };
export const Clip: React.FC<{ make: () => Stage; words: Word[]; keys: string[] }> = ({ make, words, keys }) => { const f = frameOf(useCurrentFrame()), { height } = useVideoConfig(), clean = !!getInputProps().clean, cs = useMemo(() => caps(words), [words]), K = useMemo(() => new Set(keys), [keys]), t = f / 30, c = clean ? undefined : cs.find((q) => t >= q.s - 0.04 && t < q.e + 0.02), z = 92, pop = c ? 0.84 + 0.16 * E(t, c.s - 0.04, c.s + 0.07) : 1;
  return <AbsoluteFill><View make={make} />{c ? <div style={{ position: "absolute", left: 30, right: 30, top: height * 0.665, textAlign: "center", transform: `scale(${pop})`, fontFamily: `${FONT}, Arial Black, sans-serif`, fontWeight: 900, fontSize: z, lineHeight: 1.08, textShadow: `${outline(z * 0.085)}, 0 7px 0 #0d0a18` }}>{c.w.map((w, i) => <span key={i} style={{ color: K.has(w.toLowerCase().replace(/[^\p{L}0-9]/gu, "")) ? "#ffd62e" : "#fff" }}>{(i ? " " : "") + w.replace(/[.,]+(?="?$)/, "")}</span>)}</div> : null}</AbsoluteFill>; };
