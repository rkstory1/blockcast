// The town: ground, streets, houses, a school, trees, lamps and fences outside; rooms, furniture and food inside.
// Real surfaces (grass, asphalt, brick, wood, plaster, roof tiles) come from the kit; the rest is painted in code.
// Sizes are real metres, so a 1.72 m adult fits through a 2.1 m door. Every piece casts and takes shadows.
import React from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { drawn, paint, rnd, surf } from './assets';
import { signTex } from './block';
import { rad, V3 } from './stage';

const geoms = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r = 0.03) => { const k = `${w}|${h}|${d}|${r}`; let g = geoms.get(k); if (!g) { g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); geoms.set(k, g); } return g; };
/** a box: size, position (centre), material, rotation degrees */
export const Box: React.FC<{ s: V3; p: V3; m: THREE.Material; r?: V3; round?: number; noShadow?: boolean }> = ({ s, p, m, r, round = 0.02, noShadow }) =>
  <mesh geometry={rb(s[0], s[1], s[2], Math.min(round, Math.min(...s) / 2.2))} material={m} position={p} rotation={r ? [rad(r[0]), rad(r[1]), rad(r[2])] : undefined} castShadow={!noShadow} receiveShadow />;
export const Cyl: React.FC<{ r: number; h: number; p: V3; m: THREE.Material; r2?: number; rot?: V3; seg?: number }> = ({ r, h, p, m, r2, rot, seg = 24 }) =>
  <mesh position={p} rotation={rot ? [rad(rot[0]), rad(rot[1]), rad(rot[2])] : undefined} material={m} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>;
export const Ball: React.FC<{ r: number; p: V3; m: THREE.Material; s?: V3 }> = ({ r, p, m, s }) =>
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 24, 16]} /></mesh>;

const G = (p: V3 = [0, 0, 0], ry = 0) => ({ position: p, rotation: [0, rad(ry), 0] as [number, number, number] });

// ---- ground ------------------------------------------------------------------------------------------------------
export const Grass: React.FC<{ size?: number; at?: V3 }> = ({ size = 160, at = [0, 0, 0] }) =>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={at} receiveShadow material={surf('leafy_grass', size / 4, size / 4, { tint: '#b8f070', normal: 0.5 })}><planeGeometry args={[size, size]} /></mesh>;
/** a street along x (length L) with sidewalks and kerbs on both sides; z = its centre line */
export const Street: React.FC<{ z?: number; L?: number; w?: number; x?: number }> = ({ z = 0, L = 120, w = 7, x = 0 }) => <group position={[x, 0, z]}>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow material={surf('asphalt_02', L / 5, w / 5, { tint: '#b4b7c0', normal: 0.4 })}><planeGeometry args={[L, w]} /></mesh>
  {Array.from({ length: Math.floor(L / 4) }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-L / 2 + 2 + i * 4, 0.016, 0]} material={paint('#f3d24b', 0.7)} receiveShadow><planeGeometry args={[1.8, 0.14]} /></mesh>)}
  {[-1, 1].map((sd) => <group key={sd}>
    <Box s={[L, 0.16, 2.4]} p={[0, 0.08, sd * (w / 2 + 1.2)]} m={surf('concrete_floor_02', L / 3, 1, { tint: '#d8d4cc' })} round={0.02} />
    <Box s={[L, 0.18, 0.24]} p={[0, 0.09, sd * (w / 2 - 0.02)]} m={paint('#c9c4bb', 0.8)} />   {/* kerb: never on the sidewalk's edge (z-fighting flicker) */}
  </group>)}
</group>;
export const Path: React.FC<{ from: V3; to: V3; w?: number }> = ({ from, to, w = 1.3 }) => {
  const dx = to[0] - from[0], dz = to[2] - from[2], L = Math.hypot(dx, dz);
  return <mesh rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]} position={[(from[0] + to[0]) / 2, 0.02, (from[2] + to[2]) / 2]} receiveShadow material={surf('rectangular_paving', L / 1.5, w / 1.5, { tint: '#e0d6c8' })}><planeGeometry args={[L, w]} /></mesh>;
};

/** painted lap siding: bright boards with a soft shadow line under each (the cheerful suburb look) */
const sidings = new Map<string, THREE.Material>();
const siding = (color: string, w: number, H: number) => {
  const k = `${color}|${w}|${H}`; if (sidings.has(k)) return sidings.get(k)!;
  const t = drawn(`siding|${color}`, 256, 256, (c, W, Hh) => {
    c.fillStyle = color; c.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += 32) { const g = c.createLinearGradient(0, y, 0, y + 32); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; c.fillRect(0, y, W, 32); }
  }).clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, H / 2.4); t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); sidings.set(k, m); return m;
};
// ---- a house: siding walls, white trim, windows, a door, a pitched tile roof, a chimney ----
const glass = (night = false) => paint(night ? '#ffcf7a' : '#3e5f86', 0.08, night ? { emissive: '#ffb84d', ei: 1.4 } : { metal: 0.2 });
export const Window: React.FC<{ p: V3; w?: number; h?: number; night?: boolean; ry?: number; frame?: string }> = ({ p, w = 1.1, h = 1.2, night, ry = 0, frame = '#fbfaf6' }) => {
  const f = paint(frame, 0.5);
  return <group {...G(p, ry)}>
    <Box s={[w, h, 0.06]} p={[0, 0, 0]} m={glass(night)} round={0} />
    <Box s={[w + 0.16, 0.1, 0.14]} p={[0, h / 2, 0.04]} m={f} /><Box s={[w + 0.24, 0.12, 0.22]} p={[0, -h / 2, 0.07]} m={f} />
    <Box s={[0.1, h, 0.14]} p={[-w / 2, 0, 0.04]} m={f} /><Box s={[0.1, h, 0.14]} p={[w / 2, 0, 0.04]} m={f} />
    <Box s={[0.05, h, 0.1]} p={[0, 0, 0.04]} m={f} /><Box s={[w, 0.05, 0.1]} p={[0, 0, 0.04]} m={f} />
  </group>;
};
export const Door: React.FC<{ p: V3; color?: string; ry?: number; open?: number }> = ({ p, color = '#7a3b2e', ry = 0, open = 0 }) => <group {...G(p, ry)}>
  <Box s={[1.16, 2.24, 0.12]} p={[0, 1.12, -0.02]} m={paint('#2a1d18', 0.9)} round={0} />
  <group position={[-0.5, 0, 0.02]} rotation={[0, -rad(open), 0]}>
    <Box s={[1.0, 2.1, 0.08]} p={[0.5, 1.05, 0]} m={paint(color, 0.55)} />
    <Box s={[0.7, 0.7, 0.02]} p={[0.5, 1.5, 0.05]} m={paint(new THREE.Color(color).multiplyScalar(0.85).getStyle(), 0.6)} />
    <Ball r={0.05} p={[0.88, 1.05, 0.08]} m={paint('#d9b24c', 0.3, { metal: 0.8 })} />
  </group>
  <Box s={[1.4, 0.12, 0.14]} p={[0, 2.26, 0.04]} m={paint('#fbfaf6', 0.5)} />
</group>;
export const House: React.FC<{ at: V3; ry?: number; w?: number; d?: number; floors?: number; color?: string; roof?: string; door?: string; night?: boolean; brick?: boolean }> =
  ({ at, ry = 0, w = 8, d = 7, floors = 2, color = '#b8d0e6', roof = '#7a4a3a', door = '#8a3a2e', night, brick }) => {
  const H = floors * 2.9, wall = brick ? surf('red_brick_03', w / 2.2, H / 2.2, { tint: '#e8c8b8' }) : siding(color, w, H);
  const trim = paint('#fbfaf6', 0.5), rise = d * 0.36, slope = Math.hypot(d / 2 + 0.5, rise);
  const roofM = surf('roof_tiles_14', w / 2, slope / 2, { tint: roof });
  return <group {...G(at, ry)}>
    <Box s={[w, H, d]} p={[0, H / 2, 0]} m={wall} round={0} />
    <Box s={[w + 0.1, 0.3, d + 0.1]} p={[0, 0.15, 0]} m={paint('#8f8a82', 0.9)} round={0} />
    {[-1, 1].map((sd) => <Box key={sd} s={[0.16, H, 0.16]} p={[sd * w / 2, H / 2, d / 2]} m={trim} round={0} />)}
    {/* gable ends */}
    <mesh position={[0, H, 0]} castShadow receiveShadow material={wall}>
      <extrudeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]), { depth: w, bevelEnabled: false }]} />
    </mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[0, H + rise / 2 - 0.05, sd * (d / 4 + 0.12)]} rotation={[sd * Math.atan2(rise, d / 2 + 0.5), 0, 0]} castShadow receiveShadow material={roofM}>
      <boxGeometry args={[w + 0.8, 0.14, slope]} /></mesh>)}
    <Box s={[0.9, 2.2, 0.9]} p={[w * 0.28, H + rise * 0.7, -d * 0.12]} m={surf('red_brick_03', 1, 2, { tint: '#d8b0a0' })} round={0} />
    {/* front: windows and the door */}
    {Array.from({ length: floors }, (_, f) => [-w * 0.3, w * 0.3].map((x, i) => (f === 0 && i === 0) ? null : <Window key={`${f}${i}`} p={[x, 1.6 + f * 2.9, d / 2 + 0.03]} night={night} />))}
    {Array.from({ length: floors - 1 }, (_, f) => <Window key={`m${f}`} p={[0, 1.6 + (f + 1) * 2.9, d / 2 + 0.03]} night={night} />)}
    <Door p={[-w * 0.3, 0.3, d / 2 + 0.02]} color={door} />
    <Box s={[1.8, 0.3, 1.0]} p={[-w * 0.3, 0.15, d / 2 + 0.5]} m={surf('concrete_floor_02', 1, 1, { tint: '#d0cbc2' })} />
    <Box s={[2.0, 0.12, 1.4]} p={[-w * 0.3, 2.85, d / 2 + 0.6]} m={trim} />
  </group>;
};
export const School: React.FC<{ at: V3; ry?: number; night?: boolean; name?: string }> = ({ at, ry = 0, night, name = 'SCHOOL' }) => {
  const w = 22, H = 7.6, d = 10, brick = surf('red_brick_03', w / 2, H / 2, { tint: '#f0c8b0' }), trim = paint('#f4efe6', 0.5);
  return <group {...G(at, ry)}>
    <Box s={[w, H, d]} p={[0, H / 2, 0]} m={brick} round={0} />
    <Box s={[w + 0.5, 0.6, d + 0.5]} p={[0, H + 0.3, 0]} m={trim} round={0} />
    <Box s={[7, 10, d + 0.4]} p={[0, 5, 0.2]} m={brick} round={0} />
    <Box s={[7.5, 0.6, d + 0.8]} p={[0, 10.3, 0.2]} m={trim} round={0} />
    <mesh position={[0, 8.4, d / 2 + 0.42]} material={new THREE.MeshStandardMaterial({ map: signTex(name, '#1f3d78', '#ffffff'), roughness: 0.5 })}><planeGeometry args={[5.4, 1.35]} /></mesh>
    <group position={[0, 6.3, d / 2 + 0.44]}><Cyl r={0.7} h={0.12} p={[0, 0, 0]} rot={[90, 0, 0]} m={paint('#fdfcf7', 0.4)} /><Box s={[0.06, 0.5, 0.04]} p={[0, 0.2, 0.08]} m={paint('#111', 0.5)} /><Box s={[0.38, 0.06, 0.04]} p={[0.16, 0, 0.08]} m={paint('#111', 0.5)} /></group>
    {[-8.5, -5.5, 5.5, 8.5].flatMap((x) => [1.9, 5.0].map((y) => <Window key={`${x}${y}`} p={[x, y, d / 2 + 0.03]} w={1.9} h={1.8} night={night} />))}
    <Door p={[-0.65, 0.05, d / 2 + 0.24]} color="#2e5c9a" /><Door p={[0.65, 0.05, d / 2 + 0.24]} color="#2e5c9a" />
    <Box s={[5, 0.2, 2.4]} p={[0, 0.1, d / 2 + 1.2]} m={surf('concrete_floor_02', 2, 1, { tint: '#d6d0c6' })} />
    <Cyl r={0.05} h={7} p={[-9, 3.5, d / 2 + 3]} m={paint('#d8d8d8', 0.3, { metal: 0.7 })} />
    <mesh position={[-8.35, 6.4, d / 2 + 3]} material={new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.7 })}><planeGeometry args={[1.3, 0.8]} /></mesh>
  </group>;
};
const flagTex = () => drawn('flag', 256, 160, (c, w, h) => { const cols = ['#2f6fd6', '#f4f4f4', '#f2c230']; for (let i = 0; i < 3; i++) { c.fillStyle = cols[i]; c.fillRect(0, (i * h) / 3, w, h / 3 + 1); } c.fillStyle = '#fff'; c.beginPath(); c.arc(w * 0.25, h * 0.5, 18, 0, 7); c.fill(); });

// ---- nature and street things ----------------------------------------------------------------------------------------
const leafTex = (c1: string) => drawn(`leaf|${c1}`, 256, 256, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); const r = rnd(2); for (let i = 0; i < 900; i++) { const k = 0.65 + r() * 0.6; c.fillStyle = '#' + new THREE.Color(c1).multiplyScalar(k).getHexString(); c.beginPath(); c.ellipse(r() * w, r() * h, 4 + r() * 6, 2 + r() * 3, r() * 3, 0, 7); c.fill(); } });
const leafM = (c: string) => { const m = new THREE.MeshStandardMaterial({ map: leafTex(c), roughness: 0.85 }); return m; };
const leafCache = new Map<string, THREE.Material>();
const leaves = (c: string) => { let m = leafCache.get(c); if (!m) { m = leafM(c); leafCache.set(c, m); } return m; };
export const Tree: React.FC<{ at: V3; s?: number; color?: string; seed?: number; pink?: boolean }> = ({ at, s = 1, color = '#4f9a3a', seed = 1, pink }) => {
  const r = rnd(seed), m = leaves(pink ? '#f29ab8' : color), bark = paint('#6b4a32', 0.9);
  const blobs = Array.from({ length: 7 }, () => [(r() - 0.5) * 2.6, 4.2 + r() * 1.8, (r() - 0.5) * 2.6, 1.3 + r() * 0.7]);
  return <group position={at} scale={s}>
    <Cyl r={0.26} r2={0.18} h={4.4} p={[0, 2.2, 0]} m={bark} />
    {blobs.map(([x, y, z, rr], i) => <mesh key={i} position={[x, y, z]} material={m} castShadow receiveShadow><icosahedronGeometry args={[rr, 1]} /></mesh>)}
  </group>;
};
export const Bush: React.FC<{ at: V3; s?: number; color?: string; flowers?: string }> = ({ at, s = 1, color = '#3f8a35', flowers }) => {
  const m = leaves(color);
  return <group position={at} scale={s}>
    {[[-0.4, 0.4, 0, 0.55], [0.35, 0.45, 0.05, 0.6], [0, 0.6, -0.2, 0.55]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} material={m} castShadow receiveShadow><icosahedronGeometry args={[r, 1]} /></mesh>)}
    {flowers && [[-0.5, 0.75, 0.35], [0.3, 0.9, 0.4], [0.1, 1.0, 0.1], [0.6, 0.6, 0.3]].map((p, i) => <Ball key={i} r={0.07} p={p as V3} m={paint(flowers, 0.5)} />)}
  </group>;
};
export const Lamp: React.FC<{ at: V3; on?: boolean }> = ({ at, on }) => <group position={at}>
  <Cyl r={0.08} h={4.2} p={[0, 2.1, 0]} m={paint('#2c2f36', 0.4, { metal: 0.6 })} />
  <Box s={[0.5, 0.35, 0.5]} p={[0, 4.3, 0]} m={paint(on ? '#fff1c8' : '#e9e4d6', 0.3, on ? { emissive: '#ffd27a', ei: 2.4 } : {})} />
  <Box s={[0.66, 0.1, 0.66]} p={[0, 4.52, 0]} m={paint('#2c2f36', 0.4)} />
  {on && <pointLight position={[0, 3.9, 0]} intensity={18} distance={12} decay={2} color="#ffcf80" />}
</group>;
export const Fence: React.FC<{ from: V3; to: V3; color?: string }> = ({ from, to, color = '#fbfaf6' }) => {
  const dx = to[0] - from[0], dz = to[2] - from[2], L = Math.hypot(dx, dz), n = Math.max(2, Math.round(L / 0.3)), a = Math.atan2(dz, dx), m = paint(color, 0.6);
  return <group position={from} rotation={[0, -a, 0]}>
    {Array.from({ length: n }, (_, i) => <Box key={i} s={[0.1, 1.0, 0.05]} p={[(i / (n - 1)) * L, 0.5, 0]} m={m} round={0.02} />)}
    <Box s={[L, 0.08, 0.05]} p={[L / 2, 0.75, -0.05]} m={m} /><Box s={[L, 0.08, 0.05]} p={[L / 2, 0.3, -0.05]} m={m} />
  </group>;
};
export const Mailbox: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => <group {...G(at, ry)}><Cyl r={0.05} h={1.1} p={[0, 0.55, 0]} m={paint('#5a4030', 0.8)} /><Box s={[0.32, 0.32, 0.55]} p={[0, 1.2, 0]} m={paint('#2f6fd6', 0.4)} round={0.12} /><Box s={[0.04, 0.2, 0.08]} p={[0.18, 1.32, 0.1]} m={paint('#e23b3b', 0.5)} /></group>;
export const Car: React.FC<{ at: V3; ry?: number; color?: string }> = ({ at, ry = 0, color = '#d63b3b' }) => {
  const b = paint(color, 0.25, { metal: 0.4 }), tire = paint('#1a1a1a', 0.8), gl = glass();
  return <group {...G(at, ry)}>
    <Box s={[4.2, 0.9, 1.9]} p={[0, 0.75, 0]} m={b} round={0.25} />
    <Box s={[2.4, 0.8, 1.7]} p={[-0.2, 1.5, 0]} m={b} round={0.25} />
    <Box s={[2.2, 0.6, 1.74]} p={[-0.2, 1.55, 0]} m={gl} round={0.15} />
    {[[-1.35, 0.95], [1.35, 0.95], [-1.35, -0.95], [1.35, -0.95]].map(([x, z], i) => <Cyl key={i} r={0.42} h={0.32} p={[x, 0.42, z]} rot={[90, 0, 0]} m={tire} />)}
    <Box s={[0.08, 0.2, 0.4]} p={[2.1, 0.85, 0.6]} m={paint('#fff7d0', 0.2, { emissive: '#fff2b0', ei: 0.6 })} /><Box s={[0.08, 0.2, 0.4]} p={[2.1, 0.85, -0.6]} m={paint('#fff7d0', 0.2, { emissive: '#fff2b0', ei: 0.6 })} />
  </group>;
};

// ---- inside: a room with a floor, walls with windows, skirting, a ceiling light ------------------------------------
/** A room from x -w/2..w/2, z -d/2..d/2, open toward +z (the camera). wall: a colour; floor: 'wood' | 'tiles' | 'carpet'. */
export const Room: React.FC<{ w?: number; d?: number; h?: number; wall?: string; floor?: 'wood' | 'tiles' | 'carpet'; night?: boolean; windows?: number[]; sideWindows?: boolean; open?: boolean; paper?: string }> =
  ({ w = 8, d = 7, h = 3, wall = '#e9d7b9', floor = 'wood', night, windows = [-1.8, 1.8], sideWindows, paper }) => {
  const fm = floor === 'tiles' ? surf('floor_tiles_06', w / 1.2, d / 1.2, { tint: '#f3efe6' }) : floor === 'carpet' ? surf('dirty_carpet', w / 2, d / 2, { tint: '#b9a2d6' }) : surf('laminate_floor_02', w / 2.5, d / 2.5, { tint: '#f0d8b8' });
  const wm = paper ? new THREE.MeshStandardMaterial({ map: wallpaper(wall, paper), roughness: 0.9 }) : surf('painted_plaster_wall', w / 3, h / 3, { tint: wall, normal: 0.3 });
  const skirt = paint('#fbfaf6', 0.5);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={fm}><planeGeometry args={[w, d]} /></mesh>
    <Box s={[w, h, 0.2]} p={[0, h / 2, -d / 2 - 0.1]} m={wm} round={0} />
    <Box s={[0.2, h, d]} p={[-w / 2 - 0.1, h / 2, 0]} m={wm} round={0} />
    <Box s={[0.2, h, d]} p={[w / 2 + 0.1, h / 2, 0]} m={wm} round={0} />
    <Box s={[w, 0.2, d]} p={[0, h + 0.1, 0]} m={paint('#f7f3ea', 0.9)} round={0} noShadow />
    <Box s={[w, 0.14, 0.04]} p={[0, 0.07, -d / 2 + 0.02]} m={skirt} /><Box s={[0.04, 0.14, d]} p={[-w / 2 + 0.02, 0.07, 0]} m={skirt} /><Box s={[0.04, 0.14, d]} p={[w / 2 - 0.02, 0.07, 0]} m={skirt} />
    {windows.map((x) => <Window key={x} p={[x, 1.6, -d / 2 + 0.02]} w={1.4} h={1.3} night={night} />)}
    {sideWindows && <Window p={[-w / 2 + 0.02, 1.6, 0]} w={1.6} h={1.3} ry={90} night={night} />}
    <pointLight position={[0, h - 0.3, 0]} intensity={night ? 10 : 6} distance={12} decay={2} color="#ffe2b4" />
    <Cyl r={0.35} r2={0.2} h={0.18} p={[0, h - 0.1, 0]} m={paint('#fff4dc', 0.4, { emissive: '#ffe0a8', ei: night ? 1.5 : 0.6 })} />
  </group>;
};
const wallpaper = (base: string, ink: string) => drawn(`wp|${base}|${ink}`, 512, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.globalAlpha = 0.35;
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 0 : 32; x < w; x += 64) { c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 8, 4, a, 0, 7); } c.fill(); }
  c.globalAlpha = 1;
});
const wood = (tint: string) => surf('laminate_floor_02', 1, 1, { tint });
export const Table: React.FC<{ at: V3; w?: number; d?: number; h?: number; cloth?: string; ry?: number }> = ({ at, w = 1.8, d = 1.0, h = 0.78, cloth, ry = 0 }) => <group {...G(at, ry)}>
  <Box s={[w, 0.08, d]} p={[0, h, 0]} m={wood('#c48a5a')} round={0.02} />
  {cloth && <Box s={[w + 0.1, 0.02, d + 0.1]} p={[0, h + 0.05, 0]} m={new THREE.MeshStandardMaterial({ map: fabric2(cloth), roughness: 0.9 })} round={0} />}
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} s={[0.08, h, 0.08]} p={[a * (w / 2 - 0.1), h / 2, b * (d / 2 - 0.1)]} m={wood('#a8724a')} />)}
</group>;
const fabric2 = (c1: string) => drawn(`check|${c1}`, 256, 256, (c, w, h) => { c.fillStyle = '#f6f1e6'; c.fillRect(0, 0, w, h); c.fillStyle = c1; c.globalAlpha = 0.55; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 16, h); c.fillRect(0, i * 32, w, 16); } c.globalAlpha = 1; });
export const Chair: React.FC<{ at: V3; ry?: number; color?: string }> = ({ at, ry = 0, color = '#b07850' }) => <group {...G(at, ry)}>
  <Box s={[0.5, 0.06, 0.5]} p={[0, 0.47, 0]} m={wood(color)} />
  <Box s={[0.5, 0.6, 0.06]} p={[0, 0.8, -0.22]} m={wood(color)} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} s={[0.05, 0.47, 0.05]} p={[a * 0.21, 0.235, b * 0.21]} m={wood(color)} />)}
</group>;
export const Plate: React.FC<{ at: V3; food?: 'chicken' | 'none' | 'peas' }> = ({ at, food = 'none' }) => <group position={at}>
  <Cyl r={0.17} r2={0.15} h={0.025} p={[0, 0.012, 0]} m={paint('#fbfbf7', 0.25)} seg={32} />
  {food === 'chicken' && <group position={[0, 0.06, 0]} rotation={[0, 0.6, 0]}>
    <Ball r={0.07} p={[0.03, 0, 0]} s={[1.3, 0.8, 1]} m={paint('#c9742e', 0.45)} />
    <Cyl r={0.018} h={0.12} p={[-0.08, 0.0, 0]} rot={[0, 0, 90]} m={paint('#f3e9d6', 0.5)} />
    <Ball r={0.025} p={[-0.145, 0, 0]} m={paint('#f3e9d6', 0.5)} />
  </group>}
  {food === 'peas' && [0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} r={0.016} p={[Math.cos(i) * 0.06, 0.03, Math.sin(i) * 0.06]} m={paint('#7ac043', 0.5)} />)}
</group>;
export const Fridge: React.FC<{ at: V3; ry?: number; open?: number; empty?: boolean }> = ({ at, ry = 0, open = 0, empty = true }) => {
  const m = paint('#eef1f3', 0.25, { metal: 0.2 });
  return <group {...G(at, ry)}>
    <Box s={[0.9, 1.9, 0.75]} p={[0, 0.95, 0]} m={m} round={0.05} />
    <Box s={[0.82, 1.8, 0.02]} p={[0, 0.95, 0.37]} m={paint('#e8f2ff', 0.6, { emissive: '#eaf4ff', ei: open > 0 ? 0.9 : 0 })} round={0} />
    {open > 0 && [0.5, 0.95, 1.4].map((y) => <Box key={y} s={[0.78, 0.02, 0.6]} p={[0, y, 0.05]} m={paint('#d8e8f0', 0.2, { opacity: 0.8 })} round={0} />)}
    {open > 0 && <pointLight position={[0, 1.2, 0.3]} intensity={3} distance={3} color="#eaf4ff" />}
    <group position={[0.45, 0, 0.38]} rotation={[0, rad(open), 0]}>
      <Box s={[0.9, 1.9, 0.07]} p={[-0.45, 0.95, 0]} m={m} round={0.04} />
      <Box s={[0.04, 0.5, 0.05]} p={[-0.82, 1.2, 0.05]} m={paint('#9aa0a8', 0.3, { metal: 0.8 })} />
    </group>
    {!empty && <Ball r={0.1} p={[0, 0.6, 0]} m={paint('#e23b3b', 0.4)} />}
  </group>;
};
export const Counter: React.FC<{ at: V3; w?: number; ry?: number }> = ({ at, w = 3, ry = 0 }) => <group {...G(at, ry)}>
  <Box s={[w, 0.9, 0.65]} p={[0, 0.45, 0]} m={paint('#7aa8c8', 0.5)} />
  <Box s={[w + 0.06, 0.06, 0.7]} p={[0, 0.93, 0]} m={paint('#f2efe8', 0.3)} />
  {Array.from({ length: Math.floor(w / 0.6) }, (_, i) => <Box key={i} s={[0.02, 0.3, 0.02]} p={[-w / 2 + 0.3 + i * 0.6, 0.75, 0.34]} m={paint('#c8ccd2', 0.3, { metal: 0.8 })} />)}
</group>;
export const Couch: React.FC<{ at: V3; ry?: number; color?: string }> = ({ at, ry = 0, color = '#c25a4a' }) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  return <group {...G(at, ry)}>
    <Box s={[2.2, 0.45, 0.95]} p={[0, 0.3, 0]} m={m} round={0.1} />
    <Box s={[2.2, 0.8, 0.25]} p={[0, 0.7, -0.38]} m={m} round={0.1} />
    <Box s={[0.25, 0.6, 0.95]} p={[-1.1, 0.55, 0]} m={m} round={0.1} /><Box s={[0.25, 0.6, 0.95]} p={[1.1, 0.55, 0]} m={m} round={0.1} />
    <Box s={[0.95, 0.16, 0.75]} p={[-0.5, 0.58, 0.07]} m={m} round={0.07} /><Box s={[0.95, 0.16, 0.75]} p={[0.5, 0.58, 0.07]} m={m} round={0.07} />
  </group>;
};
export const Desk: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => <group {...G(at, ry)}>
  <Box s={[1.0, 0.06, 0.6]} p={[0, 0.72, 0]} m={wood('#e0b07a')} />
  <Box s={[0.9, 0.4, 0.04]} p={[0, 0.48, -0.26]} m={paint('#4a7ac8', 0.5)} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} r={0.02} h={0.72} p={[a * 0.44, 0.36, b * 0.25]} m={paint('#7a7f88', 0.3, { metal: 0.7 })} />)}
</group>;
export const Board: React.FC<{ at: V3; text?: string; w?: number; h?: number; ry?: number }> = ({ at, text = '', w = 4, h = 1.6, ry = 0 }) => <group {...G(at, ry)}>
  <Box s={[w + 0.2, h + 0.2, 0.06]} p={[0, 0, 0]} m={wood('#a8724a')} />
  <mesh position={[0, 0, 0.035]} material={new THREE.MeshStandardMaterial({ map: chalk(text), roughness: 0.95 })}><planeGeometry args={[w, h]} /></mesh>
</group>;
const chalk = (text: string) => drawn(`chalk|${text}`, 1024, 410, (c, w, h) => { c.fillStyle = '#2e4a3a'; c.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(r() * w, r() * h, 30, 3); } c.fillStyle = 'rgba(245,245,235,.92)'; c.font = '700 64px "Comic Sans MS", "Chalkboard", sans-serif'; c.textAlign = 'center'; text.split('\n').forEach((l, i, a) => c.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 76 + 20)); });
export const Clock: React.FC<{ at: V3; t?: number; ry?: number }> = ({ at, t = 0, ry = 0 }) => <group {...G(at, ry)}>
  <Cyl r={0.28} h={0.06} p={[0, 0, 0]} rot={[90, 0, 0]} m={paint('#fdfcf7', 0.4)} seg={32} />
  <mesh position={[0, 0, -0.005]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.03, 8, 32]} /><meshStandardMaterial color="#c4402f" /></mesh>
  <group rotation={[0, 0, -t * 0.4]} position={[0, 0, 0.04]}><Box s={[0.02, 0.2, 0.01]} p={[0, 0.09, 0]} m={paint('#111', 0.5)} /></group>
  <group rotation={[0, 0, -t * 4]} position={[0, 0, 0.045]}><Box s={[0.012, 0.25, 0.01]} p={[0, 0.11, 0]} m={paint('#111', 0.5)} /></group>
</group>;
export const Frame: React.FC<{ at: V3; w?: number; h?: number; color?: string; ry?: number; seed?: number }> = ({ at, w = 0.6, h = 0.45, color = '#6a8fd0', ry = 0, seed = 1 }) => <group {...G(at, ry)}>
  <Box s={[w + 0.08, h + 0.08, 0.04]} p={[0, 0, 0]} m={paint('#3a2a1e', 0.6)} />
  <mesh position={[0, 0, 0.022]} material={new THREE.MeshStandardMaterial({ map: art(color, seed), roughness: 0.7 })}><planeGeometry args={[w, h]} /></mesh>
</group>;
const art = (c1: string, seed: number) => drawn(`art|${c1}|${seed}`, 256, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, '#f6e2b8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#4f8a3a'; c.beginPath(); c.moveTo(0, h); c.quadraticCurveTo(w * 0.4, h * (0.4 + seed * 0.05), w, h * 0.7); c.lineTo(w, h); c.fill(); c.fillStyle = '#fff1a8'; c.beginPath(); c.arc(w * 0.75, h * 0.3, 18, 0, 7); c.fill(); });
export const Rug: React.FC<{ at: V3; w?: number; d?: number; color?: string }> = ({ at, w = 3, d = 2, color = '#c44a4a' }) =>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[at[0], 0.008, at[2]]} receiveShadow material={new THREE.MeshStandardMaterial({ map: rugTex(color), roughness: 1 })}><planeGeometry args={[w, d]} /></mesh>;
const rugTex = (c1: string) => drawn(`rug|${c1}`, 512, 340, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.strokeStyle = '#f3e3c0'; c.lineWidth = 14; c.strokeRect(24, 24, w - 48, h - 48); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 8; c.strokeRect(50, 50, w - 100, h - 100); });
export const Bed: React.FC<{ at: V3; ry?: number; color?: string }> = ({ at, ry = 0, color = '#5a86d0' }) => <group {...G(at, ry)}>
  <Box s={[1.2, 0.4, 2.1]} p={[0, 0.2, 0]} m={wood('#b88458')} />
  <Box s={[1.15, 0.22, 2.0]} p={[0, 0.5, 0]} m={paint('#f6f3ec', 0.9)} round={0.08} />
  <Box s={[1.18, 0.12, 1.4]} p={[0, 0.64, 0.3]} m={paint(color, 0.9)} round={0.05} />
  <Box s={[0.8, 0.16, 0.4]} p={[0, 0.7, -0.75]} m={paint('#ffffff', 0.9)} round={0.07} />
  <Box s={[1.2, 0.9, 0.08]} p={[0, 0.65, -1.05]} m={wood('#a8724a')} />
</group>;
export const Swing: React.FC<{ at: V3; t?: number; swing?: number; ry?: number }> = ({ at, t = 0, swing = 0, ry = 0 }) => {
  const a = Math.sin(t * 2.4) * swing, pole = paint('#e0512f', 0.4, { metal: 0.3 });
  return <group {...G(at, ry)}>
    {[-1.6, 1.6].map((x) => <group key={x}><Cyl r={0.06} h={2.9} p={[x, 1.38, 0.6]} rot={[-22, 0, 0]} m={pole} /><Cyl r={0.06} h={2.9} p={[x, 1.38, -0.6]} rot={[22, 0, 0]} m={pole} /></group>)}
    <Cyl r={0.06} h={3.4} p={[0, 2.68, 0]} rot={[0, 0, 90]} m={pole} />
    <group position={[0, 2.68, 0]} rotation={[rad(a), 0, 0]}>
      <Cyl r={0.012} h={2.1} p={[-0.25, -1.05, 0]} m={paint('#333', 0.5)} /><Cyl r={0.012} h={2.1} p={[0.25, -1.05, 0]} m={paint('#333', 0.5)} />
      <Box s={[0.6, 0.05, 0.25]} p={[0, -2.1, 0]} m={paint('#2a2a2a', 0.6)} />
    </group>
  </group>;
};
/** a sign on a post or a wall: any text, drawn sharp */
export const Sign: React.FC<{ at: V3; text: string; w?: number; h?: number; ry?: number; post?: boolean; bg?: string; fg?: string }> = ({ at, text, w = 1.2, h = 0.6, ry = 0, post, bg, fg }) => <group {...G(at, ry)}>
  {post && <Cyl r={0.04} h={at[1]} p={[0, -at[1] / 2, -0.03]} m={paint('#8a8f98', 0.3, { metal: 0.7 })} />}
  <Box s={[w + 0.04, h + 0.04, 0.03]} p={[0, 0, -0.02]} m={paint('#2a2a2a', 0.5)} round={0} />
  <mesh material={new THREE.MeshStandardMaterial({ map: signTex(text, bg, fg), roughness: 0.6 })}><planeGeometry args={[w, h]} /></mesh>
</group>;
/** a podium for speeches, with a star */
export const Podium: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => <group {...G(at, ry)}>
  <Box s={[1.0, 1.15, 0.6]} p={[0, 0.575, 0]} m={paint('#2148a8', 0.4)} />
  <Box s={[1.1, 0.06, 0.7]} p={[0, 1.18, 0]} m={wood('#c48a5a')} />
  <mesh position={[0, 0.7, 0.305]} material={new THREE.MeshStandardMaterial({ map: star(), transparent: true, roughness: 0.4 })}><planeGeometry args={[0.6, 0.6]} /></mesh>
</group>;
const star = () => drawn('star', 256, 256, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.fill(); c.fillStyle = '#d63b3b'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 40 : 95, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); });
export const Bunting: React.FC<{ from: V3; to: V3; n?: number }> = ({ from, to, n = 12 }) => {
  const cols = ['#e2403a', '#f2c230', '#3a7ae0', '#3fae5a', '#f2f2f2'];
  return <group>{Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, x = from[0] + (to[0] - from[0]) * k, z = from[2] + (to[2] - from[2]) * k, y = from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 0.4;
    return <mesh key={i} position={[x, y, z]} rotation={[0, 0, Math.PI]} material={paint(cols[i % 5], 0.6)} castShadow><coneGeometry args={[0.16, 0.34, 3]} /></mesh>; })}</group>;
};
