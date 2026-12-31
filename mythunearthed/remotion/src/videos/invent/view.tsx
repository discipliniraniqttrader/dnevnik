// view.tsx: shared canvas for the "How You Invented" clips. A stage gives pose(f); this draws it with light, soft shadows and the post pass.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadFont } from "../history/HRShell";
import { Post } from "../rbx/shadow/post";
import { V3 } from "./tex";
export type Out = { pos: V3; look: V3; fov?: number; roll?: number; focus?: number; dof?: number; flash?: number; dark?: number; ao?: number; wb?: [number, number]; shake?: number };
export interface Stage { scene: THREE.Scene; pose(f: number): Out }
export const frameOf = (cf: number) => { const p = getInputProps().pick as number[] | undefined; return p ? p[cf] ?? 0 : cf; };
export const View: React.FC<{ make: () => Stage; env?: number }> = ({ make, env = 0.35 }) => { const cf = useCurrentFrame(), f = frameOf(cf), { width, height } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null), [h0] = useState(() => delayRender("stage", { timeoutInMilliseconds: 115000 })), st = useRef<{ r: THREE.WebGLRenderer; s: Stage; cam: THREE.PerspectiveCamera; p: Post } | null>(null), [ready, setReady] = useState(false), done = useRef(false);
  useEffect(() => { let live = true; loadFont().then(() => { if (!live || !ref.current) return; const r = new THREE.WebGLRenderer({ canvas: document.createElement("canvas"), antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.localClippingEnabled = true; r.setSize(width, height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; const s = make(), pm = new THREE.PMREMGenerator(r); s.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.scene.environmentIntensity = env; st.current = { r, s, cam: new THREE.PerspectiveCamera(40, width / height, 0.12, 900), p: new Post() }; setReady(true); }); return () => { live = false; st.current?.r.dispose(); st.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { const q = st.current; if (!q || !ready) return; const o = q.s.pose(f), k = o.shake ?? 0, c = q.cam; c.fov = o.fov ?? 40; c.position.set(o.pos[0] + k * Math.sin(f * 2.9), o.pos[1] + k * Math.sin(f * 3.7 + 1), o.pos[2] + k * 0.5 * Math.sin(f * 2.3 + 2)); c.up.set(Math.sin(o.roll ?? 0), Math.cos(o.roll ?? 0), 0); c.lookAt(...o.look); c.updateProjectionMatrix(); c.updateMatrixWorld(); const fo = o.focus ?? new THREE.Vector3(...o.pos).distanceTo(new THREE.Vector3(...o.look)); q.p.render(q.r, q.s.scene, c, { focus: fo, dof: o.dof ?? 0.7, flash: o.flash, dark: o.dark, ao: o.ao ?? 0.55, wb: o.wb }); const g = ref.current?.getContext("2d", { willReadFrequently: true }); if (g) g.drawImage(q.r.domElement, 0, 0); if (!done.current) { done.current = true; continueRender(h0); } }, [f, ready, h0]);
  return <AbsoluteFill style={{ background: "#0a0820" }}><canvas ref={ref} width={width} height={height} style={{ width, height, position: "absolute", inset: 0 }} /><div style={{ position: "absolute", inset: 0, opacity: 0.004, background: cf % 2 ? "#000" : "#010101" }} /></AbsoluteFill>; };
