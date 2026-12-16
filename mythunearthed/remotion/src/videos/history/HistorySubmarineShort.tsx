// History Reloaded "Submarine vs destroyer" (16.12.2026): STYLE TEST, 2D flat cinematic side cross-section in SVG (no three.js).
// A duel: the destroyer on the surface hunts the sub below. Bold flat silhouettes, a navy gradient getting darker with depth, white
// sonar rings, black depth-charge barrels with white shock flashes + screen shake, a depth meter, an interior inset in red alarm
// light (creak, pipe burst, SILENCE, air gauge), visible fails (red X + sting), the decoy (oil, wood, jacket), the destroyer turns
// and leaves, the sub surfaces right behind it: NOW YOU'RE THE HUNTER. Captions: the reel caption style of HRShell.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import words from "../../../data/hr_submarine_words.json";
import { Word, clock, cl, E } from "./hrkit";
import { SAFE, loadFont, outline, reelCaps, textStyle } from "./HRShell";

export const SBW = words.words as Word[];
export const SB_FRAMES = Math.ceil(words.duration * 30);
export const HR_SUBMARINE_TOTAL = SB_FRAMES;
const { S } = clock(SBW);
const NS = Math.max(...SBW.map((w) => w.sent)) + 1;
const s = (i: number) => (i < NS ? S(i) : SB_FRAMES);
export const T = {
  open: 0, q: s(2), hunt: s(1), ping: s(2), found: s(3), charges: s(4), dive: s(5), creak: s(6), deeper: s(7), pipe: s(8), still: s(9),
  engines: s(10), silence: s(11), moves: s(12), talks: s(13), air: s(14), decoy: s(15), sank: s(16), stops: s(17), turns: s(18), leaves: s(19),
  wait: s(20), up: s(21), behind: s(22), hunter: s(23), end: SB_FRAMES,
};
export const SB_CUTS = () => [T.wait];
export const SB_FAILS = () => [T.found + 4, T.creak + 8, T.pipe + 4, T.still + 14];
export const SB_KEYS = ["submarine", "destroyer", "hunting", "ping", "found", "depth", "charges", "deeper", "hull", "creak", "deeper.", "pipe", "bursts",
  "still", "engines", "silence", "moves", "talks", "air", "oil", "wood", "jacket", "sank", "stops", "turns", "leaves", "hour", "up", "behind", "hunter"];

// ---------------- helpers ----------------
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const win = (f: number, a: number, b: number, fd = 6) => E(f, a, a + fd) * (1 - E(f, b - fd, b));
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const M_PER = 8;                                   // world units per metre of depth

// ---------------- the story in numbers (world: surface y = 0, +y down, units ~ 1/8 m) ----------------
const shipX = (f: number) => {
  const run = 40 + 0.4 * Math.min(f, T.stops);
  return f < T.leaves ? run : run - 3.2 * (f - T.leaves);
};
const shipDir = (f: number) => (f < T.turns ? 1 : f < T.turns + 18 ? Math.cos((Math.PI * (f - T.turns)) / 18) : -1);   // scaleX: 1 right, -1 left
const subFinalX = () => shipX(T.behind) + 900;
const subX = (f: number) => {
  const drift = 0.4 * Math.min(f, T.engines);
  return f < T.wait ? drift : lerp(0.4 * T.engines, f < T.behind ? subFinalX() : shipX(f) + 900, ss((f - T.wait) / (T.behind + 10 - T.wait)));
};
const subY = (f: number) => {
  let y = 400;
  y = lerp(y, 960, ss((f - T.dive) / (T.creak - T.dive)));
  y = lerp(y, 1600, ss((f - T.deeper) / (T.pipe - T.deeper)));
  y = lerp(y, 22, ss((f - T.up) / (T.behind + 12 - T.up)));
  return y;
};
const subDir = (f: number) => (f < T.wait + 10 ? 1 : f < T.wait + 34 ? Math.cos((Math.PI * (f - T.wait - 10)) / 24) : -1);
const subTilt = (f: number) => { const v = subY(f + 1) - subY(f - 1); return cl(v * 1.4, -16, 16) * Math.sign(subDir(f) || 1); };
const enginesOn = (f: number) => f < T.engines || f >= T.up;

// depth charges: [drop frame, detonation frame, x offset from the stern, detonation depth]
const CH = (): [number, number, number, number][] => [
  [T.charges + 2, T.dive + 14, -10, 330], [T.charges + 10, T.dive + 34, 40, 520], [T.charges + 18, T.creak + 8, 110, 880], [T.charges + 26, T.deeper + 16, 170, 1180],
];
const blasts = () => CH().map(([, te, dx, y]) => ({ t: te, x: shipX(te) - 280 + dx, y }));
// sonar pings from the destroyer's hull
const pings = () => { const L: { t: number; big: boolean }[] = [{ t: -30, big: false }, { t: 14, big: false }, { t: T.ping, big: true }];
  for (let t = T.ping + 44; t < T.engines; t += 44) L.push({ t, big: false }); L.push({ t: T.still, big: true });
  for (let t = T.still + 50; t < T.stops; t += 50) L.push({ t, big: false }); return L; };

// ---------------- camera ----------------
type Cam = { x: number; y: number; z: number };
const camKeys = (): [number, Cam][] => [
  [0, { x: 60, y: 210, z: 1.15 }], [T.charges, { x: 60, y: 230, z: 1.1 }],
  [T.dive + 6, { x: 80, y: 420, z: 1.0 }], [T.creak, { x: 150, y: 760, z: 0.95 }],
  [T.deeper + 4, { x: 170, y: 1000, z: 0.78 }], [T.pipe, { x: 190, y: 1283, z: 0.62 }], [T.still + 30, { x: 200, y: 1250, z: 0.62 }],
  [T.engines + 10, { x: 190, y: 1480, z: 1.05 }], [T.air + 20, { x: 190, y: 1480, z: 1.1 }],
  [T.decoy + 10, { x: 200, y: 1250, z: 0.8 }], [T.sank - 4, { x: 260, y: 400, z: 0.8 }], [T.sank + 16, { x: 320, y: 40, z: 1.2 }],
  [T.stops + 10, { x: 330, y: 60, z: 1.05 }], [T.leaves + 20, { x: 220, y: 60, z: 1.0 }],
  [T.wait, { x: 190, y: 1480, z: 1.1 }], [T.up, { x: 220, y: 1450, z: 1.05 }], [T.behind - 6, { x: 380, y: 300, z: 0.9 }],
  [T.behind + 14, { x: 260, y: 10, z: 0.95 }], [T.end, { x: 260, y: 0, z: 1.05 }],
];
const CUTS = new Set([T.wait]);
const camAt = (f: number): Cam => { const c0 = camBase(f);
  return { x: c0.x + 22 * Math.sin(f * 0.013) + 10 * Math.sin(f * 0.031), y: c0.y + 14 * Math.sin(f * 0.017 + 1), z: c0.z * (1 + 0.025 * Math.sin(f * 0.009)) };
};
const camBase = (f: number): Cam => {
  const K = camKeys(); let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const [a, A] = K[i], [b, B] = K[i + 1]; if (CUTS.has(b) && f >= b) return B; if (CUTS.has(b)) return A;
  const k = ss((f - a) / Math.max(1, b - a)); const c = { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) };
  const tk = ss((f - T.behind + 20) / 30); return tk > 0 ? { x: lerp(c.x, shipX(f) + 430, tk), y: lerp(c.y, -40, tk), z: lerp(c.z, 0.66, tk) } : c;
};
const shake = (f: number) => { let a = 0; for (const b of blasts()) { const d = f - b.t; if (d >= 0 && d < 22) a += (b.y > 800 ? 40 : 26) * Math.exp(-d / 5); }
  return [a * Math.sin(f * 2.1), a * Math.cos(f * 2.9)]; };

// ---------------- shapes ----------------
const Destroyer: React.FC<{ glow?: number }> = () => (
  <g>
    {/* hull, deck, superstructure, funnels, mast, guns: one dark silhouette with a lighter top edge */}
    <path d="M-330,-8 L330,-8 L300,46 L-280,46 Z" fill="#2a313c" />
    <path d="M-330,-8 L330,-8 L326,0 L-326,0 Z" fill="#46505e" />
    <rect x={-120} y={-70} width={170} height={62} rx={6} fill="#2a313c" />
    <rect x={-60} y={-118} width={84} height={50} rx={6} fill="#2a313c" />
    <rect x={-48} y={-110} width={60} height={12} rx={3} fill="#9fb6cf" opacity={0.55} />
    <rect x={70} y={-92} width={34} height={86} rx={8} fill="#232931" /><rect x={120} y={-80} width={30} height={74} rx={8} fill="#232931" />
    <rect x={-16} y={-200} width={8} height={90} fill="#232931" /><rect x={-46} y={-172} width={68} height={6} fill="#232931" />
    <rect x={200} y={-34} width={60} height={26} rx={8} fill="#2a313c" /><rect x={250} y={-28} width={56} height={8} fill="#2a313c" />
    <rect x={-250} y={-34} width={60} height={26} rx={8} fill="#2a313c" /><rect x={-302} y={-28} width={56} height={8} fill="#2a313c" />
    <rect x={-300} y={-22} width={40} height={14} fill="#1b2027" />
    {[-240, -180].map((x) => <rect key={x} x={x} y={-24} width={22} height={16} rx={4} fill="#111" />)}
  </g>
);
const Sub: React.FC<{ flash: number; prop: number; crack: number }> = ({ flash, prop, crack }) => (
  <g>
    {flash > 0.01 ? <rect x={-250} y={-48} width={500} height={96} rx={48} fill="none" stroke="#ffffff" strokeWidth={14} opacity={flash} /> : null}
    <rect x={-236} y={-38} width={472} height={76} rx={38} fill="#8fb6d8" opacity={0.55} /><path d="M-64,-30 L-44,-90 L64,-90 L84,-30 Z" fill="#8fb6d8" opacity={0.55} />
    <rect x={-232} y={-34} width={464} height={68} rx={34} fill="#14181e" />
    <path d="M-60,-34 L-40,-86 L60,-86 L80,-34 Z" fill="#14181e" />
    <rect x={8} y={-128} width={7} height={44} fill="#14181e" /><rect x={-20} y={-112} width={6} height={28} fill="#14181e" />
    <rect x={-232} y={-34} width={464} height={10} rx={5} fill="#3c4756" opacity={0.85} />
    <path d="M-232,0 L-262,-26 L-262,26 Z" fill="#14181e" />
    <g transform={`translate(-270 0) scale(1 ${Math.cos(prop)})`}><rect x={-6} y={-24} width={12} height={48} rx={5} fill="#3a3f48" /></g>
    {[...Array(6)].map((_, i) => <circle key={i} cx={-160 + i * 60} cy={6} r={7} fill="#2c3440" />)}
    {crack > 0.01 ? <path d="M-150,-30 L-128,-8 L-146,6 L-118,22 L-130,34" stroke="#ffffff" strokeWidth={6} fill="none" strokeLinejoin="round" strokeDasharray={140} strokeDashoffset={140 * (1 - crack)} /> : null}
  </g>
);
const XMark: React.FC<{ x: number; y: number; k: number; tx: number; ty: number }> = ({ x, y, k, tx, ty }) => k <= 0.01 ? null : (
  <g opacity={k >= 0.3 ? 1 : k / 0.3}>
    <line x1={tx} y1={ty} x2={x} y2={y} stroke="#000" strokeWidth={12} strokeLinecap="round" /><line x1={tx} y1={ty} x2={x} y2={y} stroke="#e8362a" strokeWidth={6} strokeLinecap="round" />
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k + 0.15 * Math.sin(Math.PI * cl(k * 1.4))})`}>
      <circle r={56} fill="#000" /><circle r={50} fill="#e8362a" />
      <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    </g>
  </g>
);
const Pill: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; col: string; a: number; size?: number }> = ({ x, y, tx, ty, text, col, a, size = 46 }) => {
  if (a <= 0.01) return null; const w = text.length * size * 0.62 + size * 0.9, h = size * 1.3; x = Math.min(1050 - w / 2, Math.max(200 + w / 2, x));
  return (
    <g opacity={Math.min(1, a * 2)}>
      <line x1={tx} y1={ty} x2={x} y2={y} stroke="#000" strokeWidth={12} strokeLinecap="round" /><line x1={tx} y1={ty} x2={x} y2={y} stroke={col} strokeWidth={6} strokeLinecap="round" />
      <circle cx={tx} cy={ty} r={12} fill="#000" /><circle cx={tx} cy={ty} r={7} fill={col} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={col} stroke="#000" strokeWidth={7} />
      <text x={x} y={y + size * 0.36} textAnchor="middle" fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={size} fill="#fff" stroke="#000" strokeWidth={size * 0.16} paintOrder="stroke">{text}</text>
    </g>
  );
};

// ---------------- the inset: the sub's interior ----------------
const Inset: React.FC<{ f: number }> = ({ f }) => {
  const show = win(f, T.creak - 2, T.decoy + 16, 8) + win(f, T.wait + 6, T.up + 20, 8); if (show <= 0.01) return null;
  const W = 470, H = 400, X0 = 560, Y0 = 420;
  const silent = f >= T.silence && f < T.decoy + 16, alarm = silent ? 0.35 : 0.65 + 0.35 * Math.abs(Math.sin(f * 0.18));
  const creak = win(f, T.creak, T.pipe + 10, 4), burst = f >= T.pipe ? win(f, T.pipe, T.silence, 3) : 0;
  const jit = silent ? 0 : (creak + burst) * 6 * Math.sin(f * 2.7);
  const air = lerp(0.72, 0.12, E(f, T.air, T.air + 50)), ang = -120 + 240 * air;
  const pipeY = 70;
  const crew = [70, 160, 250, 330].map((x, i) => {
    const sway = silent ? 0 : Math.sin(f * 0.21 + i) * 4, lean = burst > 0.3 && i < 2 ? -8 : 0;
    return (
      <g key={i} transform={`translate(${x + sway} ${H - 40}) rotate(${lean})`}>
        <rect x={-22} y={-150} width={44} height={110} rx={18} fill="#160709" /><rect x={-20} y={-44} width={16} height={44} rx={6} fill="#160709" /><rect x={4} y={-44} width={16} height={44} rx={6} fill="#160709" />
        <circle cx={0} cy={-176} r={24} fill="#160709" />{i === 2 ? <rect x={-30} y={-206} width={60} height={14} rx={6} fill="#160709" /> : null}
      </g>
    );
  });
  return (
    <g transform={`translate(${X0 + jit} ${Y0}) scale(${0.85 + 0.15 * show})`} opacity={show}>
      <defs>
        <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgb(${Math.round(150 + 90 * alarm)},${Math.round(30 + 20 * alarm)},34)`} /><stop offset="1" stopColor="#3a0608" /></linearGradient>
        <clipPath id="inclip"><rect x={0} y={0} width={W} height={H} rx={34} /></clipPath>
      </defs>
      <rect x={-10} y={-10} width={W + 20} height={H + 20} rx={42} fill="#000" />
      <g clipPath="url(#inclip)">
        <rect x={0} y={0} width={W} height={H} fill="url(#red)" />
        {/* the curved hull wall (ribs) */}
        {[60, 170, 280, 390].map((x) => <path key={x} d={`M${x},0 Q${x - 18},${H / 2} ${x},${H}`} stroke="#5a0d10" strokeWidth={10} fill="none" />)}
        <rect x={0} y={H - 40} width={W} height={40} fill="#240406" />
        {/* the alarm lamp */}
        <circle cx={W - 40} cy={34} r={16} fill={silent ? "#7a1a1a" : `rgba(255,${Math.round(60 + 80 * alarm)},60,1)`} />
        {/* pipe along the ceiling with a joint */}
        <rect x={0} y={pipeY - 12} width={W} height={24} rx={10} fill="#6d6466" /><rect x={196} y={pipeY - 20} width={26} height={40} rx={6} fill="#4b4446" />
        {burst > 0.01 ? [...Array(18)].map((_, i) => { const a = -0.3 + (i / 17) * (Math.PI + 0.6), r = 30 + ((f * 9 + i * 23) % 120);
          return <circle key={i} cx={209 + r * Math.cos(a)} cy={pipeY + 14 + r * Math.sin(a) * 0.9} r={6 + 4 * hash(i)} fill="#dff3ff" opacity={burst * (1 - r / 160)} />; }) : null}
        {burst > 0.01 ? <path d={`M200,${pipeY + 10} L170,${H - 40} L250,${H - 40} L218,${pipeY + 10} Z`} fill="#dff3ff" opacity={0.35 * burst} /> : null}
        {/* creak: bent lines on the hull */}
        {creak > 0.01 ? [[110, 120], [330, 150], [400, 260]].map(([x, y], i) => (
          <path key={i} d={`M${x - 40},${y} q20,${-14 - 6 * Math.sin(f * 0.8 + i)} 40,0 t40,0`} stroke="#ffd2c8" strokeWidth={7} fill="none" strokeLinecap="round" opacity={creak} />)) : null}
        {crew}
        {/* the air gauge */}
        <g transform={`translate(${W - 84} ${H - 150}) scale(1.35)`}>
          <circle r={50} fill="#f2ece4" stroke="#000" strokeWidth={6} />
          <path d={`M${50 * Math.cos((-210 * Math.PI) / 180) * 0.82},${50 * Math.sin((-210 * Math.PI) / 180) * 0.82} A41,41 0 0 1 ${41 * Math.cos((-150 * Math.PI) / 180)},${41 * Math.sin((-150 * Math.PI) / 180)}`} stroke="#e8362a" strokeWidth={10} fill="none" />
          <line x1={0} y1={0} x2={38 * Math.sin((ang * Math.PI) / 180)} y2={-38 * Math.cos((ang * Math.PI) / 180)} stroke="#111" strokeWidth={6} strokeLinecap="round" />
          <circle r={7} fill="#111" />
          <text y={78} textAnchor="middle" fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={30} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">AIR</text>
        </g>
        {silent ? <text x={W / 2 - 40} y={150} textAnchor="middle" fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={64} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke" opacity={E(f, T.silence, T.silence + 8)}>SILENCE</text> : null}
        {f >= T.wait && f < T.up + 20 ? <text x={W / 2 - 40} y={150} textAnchor="middle" fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={58} fill="#ffd21e" stroke="#000" strokeWidth={10} paintOrder="stroke">+1 HOUR</text> : null}
      </g>
      <rect x={0} y={0} width={W} height={H} rx={34} fill="none" stroke="#fff" strokeWidth={6} />
    </g>
  );
};

// ---------------- the composition ----------------
export const HistorySubmarineShort: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const [h0] = useState(() => delayRender("font")); useEffect(() => { loadFont().then(() => continueRender(h0)); }, [h0]);
  const rcaps = useMemo(() => reelCaps(SBW), []);
  const t = f / 30, rc = rcaps.find((c) => t >= c.s - 0.05 && t < c.e + 0.05);
  const isKey = (w: string) => SB_KEYS.includes(w.replace(/[.,!?:;]+$/, "").toLowerCase());

  const cam = camAt(f), [sx, sy] = shake(f);
  const W2S = (x: number, y: number): [number, number] => [width / 2 + (x - cam.x) * cam.z + sx, height / 2 + (y - cam.y) * cam.z + sy];
  const shX = shipX(f), suX = subX(f), suY = subY(f);
  // sonar rings and their hits on the sub
  const P = pings().filter((p) => f >= p.t && f < T.stops + 60 && p.t < T.stops);
  let flash = 0;
  const rings = P.map((p, i) => { const r = (f - p.t) * (p.big ? 30 : 26), op = (p.big ? 1 : 0.7) * cl(1 - r / 2300); if (op <= 0) return null;
    const d = Math.hypot(suX - shX, suY - 40); if (Math.abs(r - d) < 60) flash = Math.max(flash, (p.big ? 1 : 0.6) * (1 - Math.abs(r - d) / 60));
    return <circle key={i} cx={shX} cy={40} r={r} fill="none" stroke="#ffffff" strokeWidth={(p.big ? 12 : 6)} opacity={op} />; });
  // charges + blasts
  const barrels = CH().map(([td, te, dx, y], i) => { if (f < td || f >= te) return null; const x0 = shipX(td) - 280 + dx, k = (f - td) / (te - td);
    const yy = lerp(-10, y, k < 0.08 ? k * k * 12 : k), rot = (f - td) * 6 + i * 40;
    return <g key={i} transform={`translate(${x0 + 14 * Math.sin(f * 0.15 + i)} ${yy}) rotate(${rot})`}><rect x={-26} y={-34} width={52} height={68} rx={12} fill="#0b0d10" stroke="#3b4250" strokeWidth={4} /><rect x={-26} y={-8} width={52} height={8} fill="#3b4250" /></g>; });
  const booms = blasts().map((b, i) => { const d = f - b.t; if (d < 0 || d > 40) return null; const k = d / 40;
    return <g key={i}><circle cx={b.x} cy={b.y} r={90 + 420 * Math.sqrt(k)} fill="#ffffff" opacity={Math.max(0, 1 - 1.5 * k)} /><circle cx={b.x} cy={b.y} r={60 + 160 * Math.sqrt(k)} fill="#fffbe0" opacity={Math.max(0, 1 - 2.2 * k)} /><circle cx={b.x} cy={b.y} r={60 + 520 * k} fill="none" stroke="#ffffff" strokeWidth={14 * (1 - k)} opacity={1 - k} />
      {[...Array(10)].map((_, j) => <circle key={j} cx={b.x + (hash(j + i * 10) - 0.5) * 160} cy={b.y - d * (3 + 3 * hash(j * 3 + i))} r={8 + 10 * hash(j + 7)} fill="none" stroke="#cfe8ff" strokeWidth={4} opacity={1 - k} />)}</g>; });
  // decoy debris: oil, wood, jacket rise and float
  const dk = (f - T.decoy - 10) / (T.sank - T.decoy - 10);
  const deb = f >= T.decoy + 10 && f < T.wait ? [0, 1, 2, 3, 4].map((i) => {
    const x = subX(T.decoy) + 60 - i * 50 + 18 * Math.sin(f * 0.07 + i), y = Math.max(4 + 4 * Math.sin(f * 0.12 + i), lerp(1580, 0, ss(dk * (1.1 - i * 0.04))));
    if (i === 0) { const spread = ss((f - T.sank + 6) / 50); return y < 10 ? <g key={i}><ellipse cx={x} cy={8} rx={90 + 520 * spread} ry={16 + 6 * spread} fill="#050505" /><ellipse cx={x - 40} cy={4} rx={40 + 260 * spread} ry={4} fill="#6a5a8a" opacity={0.5} /></g> : <ellipse key={i} cx={x} cy={y} rx={70} ry={42} fill="#050505" />; }
    if (i === 4) return <path key={i} transform={`translate(${x + 140} ${y - 10}) rotate(${10 * Math.sin(f * 0.1)}) scale(1.9)`} d="M-40,-30 L-16,-38 L0,-26 L16,-38 L40,-30 L50,10 L30,10 L30,34 L-30,34 L-30,10 L-50,10 Z" fill="#7a5a2e" stroke="#2b1f10" strokeWidth={5} />;
    return <g key={i} transform={`rotate(${(i * 23) % 40 - 20} ${x} ${y})`}><rect x={x - 30 * i - 60} y={y - 18} width={170 + 40 * (i % 2)} height={36} rx={8} fill="#a06a36" stroke="#3a2412" strokeWidth={6} /><line x1={x - 30 * i - 40} y1={y} x2={x - 30 * i + 90} y2={y} stroke="#6b4220" strokeWidth={4} /></g>;
  }) : null;
  // the X marks
  const [x0, x1, x2, x3] = SB_FAILS(), [sxs, sys] = W2S(suX, suY);
  const xk = (t0: number) => (f >= t0 && f < t0 + 40 ? cl((f - t0 + 1) / 3) * (1 - E(f, t0 + 32, t0 + 40)) : 0);
  const surfaceWave = (x0: number, x1: number) => { let d = `M${x0},0`; for (let x = x0; x <= x1; x += 40) d += ` L${x},${6 * Math.sin(x * 0.02 + f * 0.12)}`; return d; };
  const decoyLabels = f >= T.sank - 20 && f < T.stops;

  return (
    <AbsoluteFill style={{ backgroundColor: "#071426" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="2200"><stop offset="0" stopColor="#1f74b0" /><stop offset="0.45" stopColor="#0d3a66" /><stop offset="1" stopColor="#030b18" /></linearGradient>
          <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="-1600" x2="0" y2="0"><stop offset="0" stopColor="#5d8fc8" /><stop offset="1" stopColor="#d9ebf7" /></linearGradient>
        </defs>
        <g transform={`translate(${width / 2 + sx} ${height / 2 + sy}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <rect x={-4000} y={-2400} width={8000} height={2400} fill="url(#sky)" />
          <rect x={-4000} y={0} width={8000} height={3600} fill="url(#sea)" />
          {/* light shafts */}
          {[-900, -300, 400, 1100].map((x, i) => <path key={i} d={`M${x},0 L${x + 160},0 L${x + 520},1500 L${x + 260},1500 Z`} fill="#ffffff" opacity={0.05} />)}
          {rings}
          {/* the destroyer */}
          <g transform={`translate(${shX} ${2 * Math.sin(f * 0.1)}) scale(${shipDir(f)} 1)`}><Destroyer /></g>
          {f < T.stops || f >= T.leaves ? <path d={`M${shX - 330 * shipDir(f)},10 l${-120 * shipDir(f)},-8 l0,16 Z`} fill="#ffffff" opacity={0.7} /> : null}
          {barrels}{booms}
          {/* the sub */}
          <g transform={`translate(${suX} ${suY}) rotate(${subTilt(f)}) scale(${subDir(f)} 1)`}><Sub flash={flash} prop={enginesOn(f) ? f * 0.8 : 0.3} crack={E(f, T.creak + 8, T.creak + 16)} /></g>
          {enginesOn(f) ? [...Array(6)].map((_, i) => { const k = ((f * 0.05 + i / 6) % 1); return <circle key={i} cx={suX - subDir(f) * (290 + 160 * k)} cy={suY + 10 * Math.sin(i * 2 + f * 0.2) - 30 * k} r={6 + 8 * k} fill="none" stroke="#bfe0ff" strokeWidth={3} opacity={0.8 * (1 - k)} />; }) : null}
          {f >= T.up && f < T.behind + 20 ? [...Array(14)].map((_, i) => { const k = ((f * 0.04 + i / 14) % 1); return <circle key={i} cx={suX + (hash(i) - 0.5) * 420} cy={suY - 40 - 300 * k} r={5 + 9 * hash(i + 3)} fill="none" stroke="#dff3ff" strokeWidth={3} opacity={0.8 * (1 - k)} />; }) : null}
          {deb}
          <path d={surfaceWave(-4000, 4000)} stroke="#e8f6ff" strokeWidth={8} fill="none" />
        </g>
        <defs><radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs>
        <rect width={width} height={height} fill="url(#vig)" />
        {blasts().map((b, i) => { const d = f - b.t; return d >= 0 && d < 8 ? <rect key={i} width={width} height={height} fill="#fff" opacity={0.55 * (1 - d / 8)} /> : null; })}
        {/* HUD: depth meter */}
        <g transform="translate(64 430)" opacity={1 - E(f, T.behind - 4, T.behind + 8)}>
          <rect x={-14} y={-24} width={124} height={900} rx={22} fill="#000" opacity={0.45} />
          {[0, 50, 100, 150, 200, 250].map((m) => <g key={m}><line x1={0} y1={m * 3.4} x2={28} y2={m * 3.4} stroke="#fff" strokeWidth={5} />
            <text x={36} y={m * 3.4 + 11} fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={30} fill="#fff">{m}</text></g>)}
          {(() => { const m = Math.max(0, suY / M_PER), y = Math.min(850, m * 3.4);
            return <g transform={`translate(0 ${y})`}><path d="M-6,0 L-30,-16 L-30,16 Z" fill="#ffd21e" stroke="#000" strokeWidth={4} />
              <rect x={-34} y={-70} width={150} height={52} rx={14} fill="#ffd21e" stroke="#000" strokeWidth={5} />
              <text x={41} y={-32} textAnchor="middle" fontFamily="HRFredoka, Arial Black, sans-serif" fontWeight={700} fontSize={36} fill="#000">{`${Math.round(m / 5) * 5} m`}</text></g>; })()}
        </g>
        {/* world labels */}
        {(() => { const [ax, ay] = W2S(suX, suY - 40), [bx, by] = W2S(shX, -120);
          return <>
            <Pill x={ax + 150} y={ay - 210} tx={ax} ty={ay} text="YOU" col="#2fae4a" a={win(f, 6, T.ping - 2)} />
            <Pill x={bx - 120} y={by - 170} tx={bx} ty={by} text="DESTROYER" col="#e8362a" a={win(f, T.hunt, T.charges - 4)} />
            <Pill x={ax + 60} y={ay + 230} tx={ax} ty={ay + 60} text="ENGINES OFF" col="#3a7ae0" a={win(f, T.engines + 4, T.silence + 10)} />
          </>; })()}
        {(() => { const b = CH()[1]; if (f < T.charges + 6 || f >= T.dive + 10) return null; const [px, py] = W2S(shipX(b[0]) - 280 + b[2], lerp(-10, b[3], (f - b[0]) / (b[1] - b[0])));
          return <Pill x={px - 60} y={py + 230} tx={px} ty={py} text="DEPTH CHARGES" col="#3b4250" a={win(f, T.charges + 6, T.dive + 10)} />; })()}
        {decoyLabels ? (() => { const base = subX(T.decoy); const [ox, oy] = W2S(base + 60, 6), [wx, wy] = W2S(base - 70, 4), [jx, jy] = W2S(base - 100 + 100, 4);
          return <><Pill x={ox + 140} y={oy - 230} tx={ox} ty={oy} text="OIL" col="#222" a={win(f, T.sank - 16, T.stops)} /><Pill x={wx - 60} y={wy + 200} tx={wx} ty={wy} text="WOOD" col="#a06a36" a={win(f, T.sank - 10, T.stops)} />
            <Pill x={jx - 210} y={jy - 160} tx={jx} ty={jy} text="JACKET" col="#7a5a2e" a={win(f, T.sank - 4, T.stops)} /></>; })() : null}
        {/* fails */}
        <XMark x={sxs + 170} y={sys - 200} tx={sxs} ty={sys} k={xk(x0)} />
        <XMark x={sxs - 170} y={sys - 210} tx={sxs - 40} ty={sys - 60} k={xk(x1)} />
        <XMark x={560 + 209 * 0.98} y={420 + 70 + 150} tx={560 + 209} ty={420 + 80} k={xk(x2)} />
        <XMark x={sxs + 170} y={sys - 200} tx={sxs} ty={sys} k={xk(x3)} />
        <Inset f={f} />
        {/* the hunter: a periscope ring on the destroyer */}
        {f >= T.hunter - 10 ? (() => { const [cx, cy] = W2S(shX, -40), k = E(f, T.hunter - 10, T.hunter + 6);
          return <g opacity={k}><circle cx={cx} cy={cy} r={260 - 60 * k} fill="none" stroke="#e8362a" strokeWidth={10} /><line x1={cx - 300} y1={cy} x2={cx + 300} y2={cy} stroke="#e8362a" strokeWidth={6} /><line x1={cx} y1={cy - 300} x2={cx} y2={cy + 300} stroke="#e8362a" strokeWidth={6} /></g>; })() : null}
      </svg>
      {/* top tags */}
      {f >= T.hunter ? (
        <div style={{ position: "absolute", left: SAFE, right: SAFE, top: 250, display: "flex", justifyContent: "center", opacity: E(f, T.hunter, T.hunter + 6) }}>
          <div style={{ ...textStyle(96, "#ffd21e"), whiteSpace: "pre-line", transform: `scale(${1 + 0.25 * (1 - E(f, T.hunter, T.hunter + 7))}) rotate(-3deg)` }}>{"NOW YOU'RE\nTHE HUNTER"}</div>
        </div>
      ) : null}
      {rc ? (
        <div style={{ position: "absolute", left: SAFE, right: SAFE, top: height * 0.76, display: "flex", justifyContent: "center", opacity: E(t, rc.s - 0.05, rc.s + 0.05) }}>
          <div style={{ ...textStyle(64), textShadow: `${outline(5)}, 0 4px 10px rgba(0,0,0,0.35)`, letterSpacing: 0.5 }}>
            {rc.w.map((w, i) => <span key={i} style={{ color: isKey(w) ? "#ffd21e" : "#ffffff" }}>{(i ? " " : "") + w}</span>)}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
