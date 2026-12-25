// The cut is authored against ref_words.json. When a real voice arrives, every sentence (and its middle words) is mapped onto the new timing.
import ref from "./ref_words.json"; import live from "../../../../data/hr_lean_to_words.json"; import { Word } from "../hrkit";
const R = ref.words as Word[], L = live.words as Word[]; const A: [number, number][] = [];
const same = R.length === L.length; const S = [...new Set(R.map((x) => x.sent))];
S.forEach((s) => { const r = R.filter((x) => x.sent === s), l = L.filter((x) => x.sent === s); if (!l.length) return; A.push([l[0].s * 30, r[0].s * 30]); if (same && r.length > 3) { const k = Math.floor(r.length / 2); A.push([l[k].s * 30, r[k].s * 30]); } });
A.push([live.duration * 30, ref.duration * 30]);
export const TOTAL = Math.ceil(live.duration * 30);
const map = (x: number, i: 0 | 1) => { const o = 1 - i; let k = 0; while (k < A.length - 2 && x >= A[k + 1][i]) k++; const a = A[k], b = A[k + 1]; return a[o] + ((x - a[i]) * (b[o] - a[o])) / Math.max(1e-6, b[i] - a[i]); };
/** live frame -> reference frame, and back */
export const toRef = (f: number) => map(f, 0), toLive = (f: number) => map(f, 1);
