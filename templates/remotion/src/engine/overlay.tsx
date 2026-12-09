// On top of the 3D: the captions in the format's style (a small white line, then the key word big, in capitals and
// one bright colour, both with a thick black outline), pop-up numbers like "-1 INCH", and the speech placards that
// float over a character's head ("I ALREADY ATE!").
import { useThree } from '@react-three/fiber';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { signTex } from './block';
import { clamp, easeOut, FPS, V3 } from './stage';

const { fontFamily } = loadFont('normal', { weights: ['800', '900'], subsets: ['latin'] });
export const FONT = fontFamily;
export const ACCENTS = ['#ffd21f', '#c04dff', '#5dff6b', '#ff3b3b', '#38e1ff', '#ff5ccf', '#ff9a1f', '#ffffff'];

export type Chunk = { small: string; big: string; s: number; e: number; color: string };
/** Words to caption chunks: up to `max` words, broken after punctuation; the last word of each chunk is the big one.
 *  A word written in the script as *WORD* (see timeline) is always a big one. */
export const chunks = (words: { w: string; t?: string; s: number; e: number; big?: boolean }[], max = 3): Chunk[] => {
  const out: Chunk[] = []; let cur: typeof words = []; let ci = 0;
  const flush = () => {
    if (!cur.length) return;
    const txt = cur.map((w) => (w.t || w.w));
    const big = txt.pop()!.replace(/[,.;:!?]+$/, (m) => (m.includes('?') ? '?' : m.includes('!') ? '!' : ''));
    out.push({ small: txt.join(' ').replace(/[,;:]$/, ''), big: big.toUpperCase(), s: cur[0].s, e: cur[cur.length - 1].e, color: ACCENTS[(ci++ * 5) % ACCENTS.length] });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const t = w.t || w.w;
    if (cur.length >= max || /[,.;:!?"]$/.test(t) || w.big) flush();
  }
  flush();
  for (let i = 0; i < out.length - 1; i++) out[i].e = Math.max(out[i].e, out[i + 1].s - 0.01);
  return out;
};

const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #0c0c0c`, paintOrder: 'stroke fill' as const, textShadow: `0 ${px * 0.5}px ${px * 0.3}px rgba(0,0,0,.45)` });
export const Captions: React.FC<{ list: Chunk[]; y?: number; size?: number }> = ({ list, y = 0.6, size = 92 }) => {
  const t = useCurrentFrame() / FPS;
  const c = list.find((x) => t >= x.s - 0.03 && t < x.e + 0.08);
  if (!c) return null;
  const k = clamp((t - c.s) / 0.12), sc = interpolate(easeOut(k), [0, 1], [0.7, 1]);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, transform: `translateY(-50%) scale(${sc})`, textAlign: 'center', fontFamily: FONT, lineHeight: 1.02 }}>
      {c.small && <div style={{ fontSize: size * 0.62, fontWeight: 800, color: '#fff', ...stroke(size * 0.12) }}>{c.small}</div>}
      <div style={{ fontSize: c.big.length > 10 ? size * 0.82 : size, fontWeight: 900, color: c.color, letterSpacing: 1, ...stroke(size * 0.15) }}>{c.big}</div>
    </div>
  </AbsoluteFill>;
};

/** a big pop-up label in screen space: "-1 INCH", "+3 FEET", "SHRUNK!" (x, y: 0..1 of the frame) */
export const Pop: React.FC<{ text: string; at: number; until?: number; x?: number; y?: number; color?: string; size?: number; rot?: number }> =
  ({ text, at, until = at + 1.2, x = 0.5, y = 0.3, color = '#ff2a2a', size = 150, rot = -6 }) => {
  const t = useCurrentFrame() / FPS;
  if (t < at || t > until) return null;
  const k = clamp((t - at) / 0.22), out = clamp((until - t) / 0.15);
  const sc = easeOut(k) * (1 + 0.25 * Math.sin(k * Math.PI)) * out;
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap',
      WebkitTextStroke: `${size * 0.09}px #fff`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.06}px 0 #7a0c0c, 0 ${size * 0.1}px ${size * 0.08}px rgba(0,0,0,.5)` }}>{text}</div>
  </AbsoluteFill>;
};

/** a speech placard floating over a character in the 3D world, always facing the camera, popping in on `at` */
export const Placard: React.FC<{ text: string; p: V3; t: number; at: number; until?: number; w?: number; tilt?: number }> = ({ text, p, t, at, until = 1e9, w = 1.1, tilt = -4 }) => {
  const { camera } = useThree();
  if (t < at || t > until) return null;
  const k = clamp((t - at) / 0.2), sc = easeOut(k) * (1 + 0.2 * Math.sin(k * Math.PI));
  const q = new THREE.Quaternion().copy(camera.quaternion);
  return <group position={p} quaternion={q} scale={sc}>
    <group rotation={[0, 0, (tilt * Math.PI) / 180]}>
      <mesh><planeGeometry args={[w, w / 2]} /><meshBasicMaterial map={signTex(text)} toneMapped={false} /></mesh>
    </group>
  </group>;
};
