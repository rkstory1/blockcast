// glow.tsx: a person who glows (the light rules: smiles, kindness, magic). Made in the first independent test run.
// <Glow at={[x, groundY, z]} k={glowUp(t, cue(5, 'smiled'), 0, 1)} t={t} />  k: 0 none, 1 a person, 5 a thousand watts.
// The halo is an additive sprite that hides itself from the ambient occlusion pass (which draws it as a black card).
// Keep the light at the body, never in front of the face (it washes the face to white); k above 2 plus post bloom
// above 0.5 blows the whole frame out.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { drawn, paint, rnd } from './assets';
import { V3 } from './stage';
import { kf } from './time';

const glowTex = () => drawn('glow-halo', 256, 256, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.55)'); g.addColorStop(0.65, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
export const Glow: React.FC<{ at: V3; k: number; s?: number; color?: string; t: number; light?: number }> = ({ at, k, s = 1, color = '#ffd76a', t, light = 1 }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }), [color]);
  const spark = useMemo(() => paint('#fff6cc', 0.3, { emissive: color, ei: 2.2 }), [color]);
  if (k <= 0.001) return null;
  mat.opacity = Math.min(0.38, 0.25 * k); mat.color.set(color).multiplyScalar(0.8 + Math.min(k, 2) * 0.2);
  const H = 1.72 * s, R = H * (0.62 + 0.18 * Math.min(k, 5)) * (1 + 0.03 * Math.sin(t * 5));
  const sp = rnd(Math.round(at[0] * 10 + at[2] * 7 + 50));
  return <group position={[at[0], at[1] + H * 0.52, at[2]]}>
    <sprite material={mat} scale={[R * 1.5, R * 2.0, 1]} onBeforeRender={(_r: any, _s: any, _c: any, g: any, m: any) => g.setDrawRange(0, m === mat ? Infinity : 0)} onAfterRender={(_r: any, _s: any, _c: any, g: any) => g.setDrawRange(0, Infinity)} />
    {light > 0 && <pointLight intensity={3 * Math.min(k, 1.5) * k * light} distance={3 + k * 4} decay={2} color={color} position={[0, 0, 0]} />}
    {Array.from({ length: Math.round(4 + k * 3) }, (_, i) => {
      const a = sp() * 6.28 + t * (0.8 + sp()), r = H * (0.45 + sp() * 0.35), y = ((sp() * 2 + t * 0.4) % 2) - 1;
      return <mesh key={i} position={[Math.cos(a) * r, y * H * 0.55, Math.sin(a) * r]} material={spark}><sphereGeometry args={[0.025 + 0.01 * Math.min(k, 3), 8, 6]} /></mesh>;
    })}
  </group>;
};
export const glowUp = (t: number, at: number, from: number, to: number, d = 0.4) => kf(t, [[0, from], [at, to]], d);
