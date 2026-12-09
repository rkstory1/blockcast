// The blocky people. Six rounded blocks (head, torso, two arms, two legs) like a classic block avatar, with a drawn face
// that changes with the story (expression, talking mouth, blinks), clothes drawn in code with a fabric grain, and hair
// built from blocks. All our own design: no game assets.
// Size: an adult is about 1.72 m tall (scale 1). Kids: scale 0.8. A "shrunk" dad: scale 0.35.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { drawn, paint, rnd } from './assets';
import { rad, V3 } from './stage';

export const STUD = 0.33;            // one block unit in metres: an adult (5.2 units) is 1.72 m

// ---- looks ----------------------------------------------------------------------------------------------------------
export type Hair = 'none' | 'short' | 'spiky' | 'swoop' | 'messy' | 'bob' | 'long' | 'pony' | 'bun' | 'curly' | 'cap' | 'balding';
export type Top = 'tee' | 'hoodie' | 'jacket' | 'shirt' | 'suit' | 'sweater' | 'overalls' | 'dress' | 'tank' | 'apron';
export type Pattern = 'plain' | 'stripes' | 'plaid' | 'knit' | 'dots';
export type Look = {
  skin: string; hair: Hair; hairColor?: string; top: Top; topColor: string; pattern?: Pattern; pattern2?: string; inner?: string;
  pants: string; shoes?: string; sleeve?: number;   // sleeve 1 = long, 0.45 = t-shirt, 0 = none
  eyes?: 'dot' | 'big' | 'lash'; glasses?: boolean; beard?: 'none' | 'stubble' | 'moustache' | 'full'; blush?: boolean; freckles?: boolean; brows?: string;
  hat?: string;            // cap colour when hair = 'cap'
  logo?: string;           // one or two letters or an emoji-free mark on the chest
};
export const SKIN = { peach: '#f2c9a5', tan: '#d9a274', brown: '#9a6440', dark: '#6b4228', pale: '#f7dcc4', classic: '#f5cd30' };

// ---- face ---------------------------------------------------------------------------------------------------------
export type Expr = 'neutral' | 'smile' | 'grin' | 'happy' | 'sad' | 'cry' | 'angry' | 'shock' | 'scared' | 'smirk' | 'worried' | 'sleepy' | 'love' | 'proud' | 'think' | 'evil' | 'sob';
export type Face = { e?: Expr; talk?: number; blink?: number; look?: number; tears?: number };

const drawFace = (c: CanvasRenderingContext2D, W: number, look: Look, f: Required<Face>) => {
  const s = W / 512, ink = '#1b1412';
  c.clearRect(0, 0, W, W); c.save(); c.scale(s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const e = f.e, ey = 222, ex = 92;
  const big = look.eyes === 'big', lash = look.eyes === 'lash';
  // cheeks
  if (look.blush || e === 'love' || e === 'happy') { c.fillStyle = 'rgba(240,110,120,.45)'; for (const x of [256 - 140, 256 + 140]) { c.beginPath(); c.ellipse(x, 300, 46, 26, 0, 0, 7); c.fill(); } }
  if (look.freckles) { c.fillStyle = 'rgba(150,80,50,.55)'; const r = rnd(7); for (let i = 0; i < 14; i++) { const x = (i % 2 ? 256 + 95 : 256 - 140) + r() * 50, y = 268 + r() * 34; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } }
  // eyes
  const closed = f.blink > 0.5 || e === 'sleepy' || e === 'happy';
  for (const side of [-1, 1]) {
    const x = 256 + side * ex, px = f.look * 10;
    if (e === 'cry' || e === 'sob') {               // squeezed shut, wobbly
      c.strokeStyle = ink; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 30, ey - 6); c.quadraticCurveTo(x, ey + 18, x + 30, ey - 6); c.stroke();
    } else if (closed) {
      c.strokeStyle = ink; c.lineWidth = 13; c.beginPath();
      if (e === 'happy') { c.moveTo(x - 30, ey + 10); c.quadraticCurveTo(x, ey - 26, x + 30, ey + 10); } else { c.moveTo(x - 30, ey); c.quadraticCurveTo(x, ey + 14, x + 30, ey); }
      c.stroke();
    } else if (e === 'love') {
      c.fillStyle = '#e8384f'; c.beginPath(); c.moveTo(x, ey + 26); c.bezierCurveTo(x - 50, ey - 4, x - 22, ey - 44, x, ey - 16); c.bezierCurveTo(x + 22, ey - 44, x + 50, ey - 4, x, ey + 26); c.fill();
    } else if (big || e === 'shock' || e === 'scared') {
      const r = e === 'shock' || e === 'scared' ? 46 : 38;
      c.fillStyle = '#fff'; c.strokeStyle = ink; c.lineWidth = 9; c.beginPath(); c.ellipse(x, ey, r * 0.86, r, 0, 0, 7); c.fill(); c.stroke();
      const pr = e === 'shock' || e === 'scared' ? 11 : 19;
      c.fillStyle = ink; c.beginPath(); c.ellipse(x + px, ey + 4, pr, pr * 1.15, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + px - pr * 0.35, ey - pr * 0.3, pr * 0.33, 0, 7); c.fill();
    } else {                                         // the classic: tall dark ovals with a white glint
      c.fillStyle = ink; c.beginPath(); c.ellipse(x + px, ey, 17, 27, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + px - 5, ey - 10, 6.5, 0, 7); c.fill();
    }
    if (lash && !closed && e !== 'cry') { c.strokeStyle = ink; c.lineWidth = 7; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + side * 14 + k * 9, ey - 30); c.lineTo(x + side * 26 + k * 12, ey - 46); c.stroke(); } }
  }
  // brows
  c.strokeStyle = look.brows || ink; c.lineWidth = 13;
  const brow = (dx: number, dy: number, tilt: number) => { for (const side of [-1, 1]) { const x = 256 + side * ex; c.beginPath(); c.moveTo(x - 30, ey - 58 + dy - side * tilt); c.quadraticCurveTo(x, ey - 70 + dy, x + 30, ey - 58 + dy + side * tilt); c.stroke(); } };
  if (e === 'angry' || e === 'evil') brow(0, 6, -16);
  else if (e === 'sad' || e === 'worried' || e === 'cry' || e === 'scared' || e === 'sob') brow(0, -2, 14);
  else if (e === 'shock') brow(0, -18, 0);
  else if (e === 'think' || e === 'smirk') { c.beginPath(); c.moveTo(256 - ex - 30, ey - 64); c.quadraticCurveTo(256 - ex, ey - 82, 256 - ex + 30, ey - 64); c.stroke(); c.beginPath(); c.moveTo(256 + ex - 30, ey - 52); c.lineTo(256 + ex + 30, ey - 56); c.stroke(); }
  else brow(0, 0, 0);
  // tears
  if (e === 'cry' || e === 'sob' || f.tears > 0) {
    c.fillStyle = 'rgba(120,190,255,.95)';
    for (const side of [-1, 1]) { const x = 256 + side * (ex + 6); c.beginPath(); c.moveTo(x - 14, ey + 18); c.quadraticCurveTo(x, ey + 140, x + 14, ey + 18); c.fill(); }
  }
  // beard and moustache
  if (look.beard === 'stubble' || look.beard === 'full') { c.fillStyle = look.beard === 'full' ? (look.hairColor || '#3b2414') : 'rgba(60,40,30,.28)'; c.beginPath(); c.moveTo(110, 300); c.quadraticCurveTo(256, look.beard === 'full' ? 520 : 470, 402, 300); c.lineTo(402, 512); c.lineTo(110, 512); c.fill(); }
  // mouth
  const t = f.talk, my = 352;
  c.strokeStyle = ink; c.fillStyle = '#5a1a1e'; c.lineWidth = 12;
  const open = (w: number, h: number, up = 0) => {
    c.beginPath(); c.moveTo(256 - w, my - up); c.quadraticCurveTo(256, my - up - h * 0.25, 256 + w, my - up); c.quadraticCurveTo(256 + w * 0.8, my + h, 256, my + h); c.quadraticCurveTo(256 - w * 0.8, my + h, 256 - w, my - up); c.closePath();
    c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(256 - w, my - up - h, w * 2, h * 0.55 + up); c.fillStyle = '#e46a74'; c.beginPath(); c.ellipse(256, my + h * 0.95, w * 0.55, h * 0.38, 0, 0, 7); c.fill(); c.restore();
    c.stroke();
  };
  if (t > 0.08) open(34 + t * 18, 18 + t * 46, 0);
  else if (e === 'grin' || e === 'happy' || e === 'evil') { open(70, 42, 4); }
  else if (e === 'shock' || e === 'scared') { c.beginPath(); c.ellipse(256, my + 18, 28, 40, 0, 0, 7); c.fill(); c.stroke(); }
  else if (e === 'sob') open(52, 54, -10);
  else if (e === 'sad' || e === 'cry' || e === 'worried') { c.beginPath(); c.moveTo(256 - 46, my + 22); c.quadraticCurveTo(256, my - 18, 256 + 46, my + 22); c.stroke(); }
  else if (e === 'angry') { c.beginPath(); c.moveTo(256 - 44, my + 12); c.quadraticCurveTo(256, my - 4, 256 + 44, my + 12); c.stroke(); }
  else if (e === 'smirk') { c.beginPath(); c.moveTo(256 - 40, my + 8); c.quadraticCurveTo(256 + 10, my + 22, 256 + 54, my - 12); c.stroke(); }
  else if (e === 'neutral' || e === 'sleepy' || e === 'think') { c.beginPath(); c.moveTo(256 - 34, my + 8); c.lineTo(256 + 34, my + 8); c.stroke(); }
  else { c.beginPath(); c.moveTo(256 - 58, my - 4); c.quadraticCurveTo(256, my + 52, 256 + 58, my - 4); c.stroke(); }   // smile, proud, love
  if (look.beard === 'moustache' || look.beard === 'full') { c.fillStyle = look.hairColor || '#3b2414'; c.beginPath(); c.moveTo(256, my - 30); c.quadraticCurveTo(256 - 70, my - 44, 256 - 82, my - 6); c.quadraticCurveTo(256 - 40, my - 22, 256, my - 14); c.quadraticCurveTo(256 + 40, my - 22, 256 + 82, my - 6); c.quadraticCurveTo(256 + 70, my - 44, 256, my - 30); c.fill(); }
  c.restore();
};
const faceTex = (look: Look, f: Face) => {
  const q: Required<Face> = { e: f.e || 'smile', talk: Math.round((f.talk || 0) * 4) / 4, blink: f.blink && f.blink > 0.5 ? 1 : 0, look: Math.round((f.look || 0) * 4) / 4, tears: f.tears ? 1 : 0 };
  const k = `face|${look.eyes}|${look.beard}|${look.blush}|${look.freckles}|${look.hairColor}|${look.brows}|${q.e}|${q.talk}|${q.blink}|${q.look}|${q.tears}`;
  return drawn(k, 512, 512, (c, w) => drawFace(c, w, look, q));
};

// ---- clothes and hair textures -------------------------------------------------------------------------------------
const shade = (hex: string, k: number) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const fabric = (color: string, pattern: Pattern = 'plain', c2?: string) => drawn(`fab|${color}|${pattern}|${c2}`, 256, 256, (c, w, h) => {
  c.fillStyle = color; c.fillRect(0, 0, w, h);
  const r = rnd(3);
  if (pattern === 'stripes') { c.fillStyle = c2 || shade(color, 0.6); for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 28); }
  if (pattern === 'plaid') { c.globalAlpha = 0.45; c.fillStyle = c2 || shade(color, 0.55); for (let x = 0; x < w; x += 64) { c.fillRect(x, 0, 22, h); c.fillRect(0, x, w, 22); } c.globalAlpha = 0.25; c.fillStyle = '#fff'; for (let x = 40; x < w; x += 64) { c.fillRect(x, 0, 4, h); c.fillRect(0, x, w, 4); } c.globalAlpha = 1; }
  if (pattern === 'dots') { c.fillStyle = c2 || '#fff'; for (let y = 16; y < h; y += 42) for (let x = (y / 42) % 2 ? 16 : 37; x < w; x += 42) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } }
  if (pattern === 'knit') { c.strokeStyle = shade(color, 0.82); c.lineWidth = 3; for (let x = 0; x < w; x += 12) for (let y = 0; y < h; y += 14) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 10); c.lineTo(x + 12, y); c.stroke(); } }
  for (let i = 0; i < 2600; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; c.fillRect(r() * w, r() * h, 2, 2); }   // fabric grain
  c.strokeStyle = 'rgba(0,0,0,.05)'; c.lineWidth = 1; for (let y = 0; y < h; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
});
const denim = (color: string) => drawn(`den|${color}`, 256, 256, (c, w, h) => {
  c.fillStyle = color; c.fillRect(0, 0, w, h); const r = rnd(5);
  for (let i = 0; i < 260; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; c.lineWidth = 1.5; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 14); c.stroke(); }
  for (let i = 0; i < 1800; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; c.fillRect(r() * w, r() * h, 2, 2); }
});
const hairTex = (color: string) => drawn(`hair|${color}`, 256, 256, (c, w, h) => {
  c.fillStyle = color; c.fillRect(0, 0, w, h); const r = rnd(11);
  for (let i = 0; i < 420; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; c.lineWidth = 1 + r() * 2.5; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (r() - 0.5) * 30, h / 2, x + (r() - 0.5) * 20, h); c.stroke(); }
});
// chest details drawn on the front of the torso: collars, zips, pockets, buttons, ties, a logo
const chest = (look: Look) => drawn(`chest|${look.top}|${look.topColor}|${look.inner}|${look.logo}|${look.skin}`, 512, 512, (c, w, h) => {
  c.clearRect(0, 0, w, h); const dk = shade(look.topColor, 0.7), inner = look.inner || '#f2f2f2';
  c.lineCap = 'round';
  if (look.top === 'tee' || look.top === 'tank' || look.top === 'sweater' || look.top === 'dress') { c.fillStyle = look.skin; c.beginPath(); c.ellipse(256, -10, 86, look.top === 'tank' ? 110 : 70, 0, 0, 7); c.fill(); c.strokeStyle = dk; c.lineWidth = 12; c.beginPath(); c.ellipse(256, -10, 92, look.top === 'tank' ? 116 : 76, 0, 0, Math.PI); c.stroke(); }
  if (look.top === 'hoodie') {
    c.fillStyle = dk; c.beginPath(); c.moveTo(150, 0); c.quadraticCurveTo(256, 150, 362, 0); c.lineTo(330, 0); c.quadraticCurveTo(256, 100, 182, 0); c.fill();
    c.strokeStyle = '#eee'; c.lineWidth = 9; for (const x of [222, 290]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x + (x < 256 ? -6 : 6), 190); c.stroke(); }
    c.fillStyle = shade(look.topColor, 0.86); c.strokeStyle = dk; c.lineWidth = 6; c.beginPath(); c.moveTo(130, 330); c.lineTo(382, 330); c.lineTo(420, 470); c.lineTo(92, 470); c.closePath(); c.fill(); c.stroke();
  }
  if (look.top === 'jacket' || look.top === 'suit') {
    c.fillStyle = inner; c.beginPath(); c.moveTo(196, 0); c.lineTo(316, 0); c.lineTo(286, 512); c.lineTo(226, 512); c.fill();
    if (look.top === 'suit') { c.fillStyle = '#b3242c'; c.beginPath(); c.moveTo(256, 40); c.lineTo(280, 80); c.lineTo(268, 300); c.lineTo(256, 330); c.lineTo(244, 300); c.lineTo(232, 80); c.fill(); }
    c.strokeStyle = dk; c.lineWidth = 10; c.beginPath(); c.moveTo(196, 0); c.lineTo(160, 160); c.lineTo(226, 300); c.stroke(); c.beginPath(); c.moveTo(316, 0); c.lineTo(352, 160); c.lineTo(286, 300); c.stroke();
    c.fillStyle = dk; c.fillRect(70, 360, 90, 10); c.fillRect(352, 360, 90, 10);
  }
  if (look.top === 'shirt') { c.fillStyle = shade(look.topColor, 1.15); c.beginPath(); c.moveTo(170, 0); c.lineTo(256, 70); c.lineTo(342, 0); c.fill(); c.fillStyle = '#f5f5f5'; for (let y = 110; y < 500; y += 80) { c.beginPath(); c.arc(256, y, 10, 0, 7); c.fill(); } c.strokeStyle = dk; c.lineWidth = 5; c.beginPath(); c.moveTo(256, 70); c.lineTo(256, 512); c.stroke(); }
  if (look.top === 'overalls') { c.fillStyle = look.pants; c.fillRect(130, 200, 252, 312); c.fillRect(130, 0, 34, 220); c.fillRect(348, 0, 34, 220); c.fillStyle = '#e8c44a'; for (const x of [147, 365]) { c.beginPath(); c.arc(x, 212, 12, 0, 7); c.fill(); } }
  if (look.top === 'apron') { c.fillStyle = '#f4f1ea'; c.fillRect(140, 120, 232, 392); c.strokeStyle = '#f4f1ea'; c.lineWidth = 14; c.beginPath(); c.moveTo(150, 130); c.lineTo(200, 0); c.moveTo(362, 130); c.lineTo(312, 0); c.stroke(); }
  if (look.logo) { c.fillStyle = 'rgba(255,255,255,.92)'; c.font = '900 150px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(look.logo, 256, 250); }
});

// ---- geometry (shared) -------------------------------------------------------------------------------------------
const geoms = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.07) => { const k = `${w}|${h}|${d}|${r}`; let g = geoms.get(k); if (!g) { g = new RoundedBoxGeometry(w, h, d, 3, r); geoms.set(k, g); } return g; };
const sph = (r: number) => { const k = `s${r}`; let g = geoms.get(k); if (!g) { g = new THREE.SphereGeometry(r, 20, 14); geoms.set(k, g); } return g; };
const plane = () => { let g = geoms.get('plane'); if (!g) { g = new THREE.PlaneGeometry(1, 1); geoms.set('plane', g); } return g; };

const mats = new Map<string, THREE.Material>();
const mat = (k: string, make: () => THREE.Material) => { let m = mats.get(k); if (!m) { m = make(); mats.set(k, m); } return m; };
const cloth = (color: string, p?: Pattern, c2?: string) => mat(`cl|${color}|${p}|${c2}`, () => new THREE.MeshStandardMaterial({ map: fabric(color, p, c2), roughness: 0.82 }));
const skinM = (c: string) => mat(`sk|${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
const hairM = (c: string) => mat(`hr|${c}`, () => new THREE.MeshStandardMaterial({ map: hairTex(c), roughness: 0.5 }));
const decal = (t: THREE.Texture) => mat(`dc|${t.id}`, () => new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.02, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));

const B: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3 }> = ({ g, m, p = [0, 0, 0], r, s }) =>
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow receiveShadow />;

// hair built from blocks around the head (head is 1.2 wide, 1.15 tall, 1.15 deep, centred on 0)
const HairBlocks: React.FC<{ look: Look }> = ({ look }) => {
  const h = look.hair, m = hairM(look.hairColor || '#4a2e1c');
  if (h === 'none') return null;
  const top = <B g={rbox(1.3, 0.42, 1.27, 0.16)} m={m} p={[0, 0.48, -0.02]} />;
  const back = (low = 0.0) => <B g={rbox(1.3, 0.9 - low, 0.3, 0.12)} m={m} p={[0, 0.16 + low / 2, -0.55]} />;
  const fringe = <B g={rbox(1.18, 0.2, 0.16, 0.07)} m={m} p={[0, 0.42, 0.56]} />;
  const sides = (down: number) => <><B g={rbox(0.16, 0.6 + down, 1.1, 0.07)} m={m} p={[0.64, 0.2 - down / 2, -0.03]} /><B g={rbox(0.16, 0.6 + down, 1.1, 0.07)} m={m} p={[-0.64, 0.2 - down / 2, -0.03]} /></>;
  switch (h) {
    case 'short': return <>{top}{back(0.25)}{fringe}<B g={rbox(0.12, 0.4, 0.9, 0.05)} m={m} p={[0.62, 0.3, -0.12]} /><B g={rbox(0.12, 0.4, 0.9, 0.05)} m={m} p={[-0.62, 0.3, -0.12]} /></>;
    case 'balding': return <>{back(0.4)}<B g={rbox(0.12, 0.35, 0.8, 0.05)} m={m} p={[0.63, 0.12, -0.15]} /><B g={rbox(0.12, 0.35, 0.8, 0.05)} m={m} p={[-0.63, 0.12, -0.15]} /></>;
    case 'spiky': return <>{top}{back(0.25)}{[-0.42, -0.14, 0.14, 0.42].map((x, i) => <B key={i} g={rbox(0.3, 0.42, 0.3, 0.06)} m={m} p={[x, 0.78, 0.15 - (i % 2) * 0.3]} r={[rad(-18 + (i % 2) * 30), 0, rad(-x * 30)]} />)}<B g={rbox(0.9, 0.22, 0.2, 0.07)} m={m} p={[0.1, 0.48, 0.58]} r={[0, 0, rad(-10)]} /></>;
    case 'swoop': return <>{top}{back(0.25)}<B g={rbox(1.0, 0.34, 0.24, 0.1)} m={m} p={[0.12, 0.55, 0.55]} r={[rad(-20), 0, rad(-12)]} /><B g={rbox(0.12, 0.4, 0.9, 0.05)} m={m} p={[0.62, 0.3, -0.12]} /><B g={rbox(0.12, 0.4, 0.9, 0.05)} m={m} p={[-0.62, 0.3, -0.12]} /></>;
    case 'messy': return <>{top}{back(0.2)}{[[-0.4, 0.74, 0.3], [0, 0.8, 0.0], [0.38, 0.74, 0.3], [-0.2, 0.7, -0.4], [0.3, 0.68, -0.4], [0.0, 0.62, 0.52]].map((p, i) => <B key={i} g={sph(0.3)} m={m} p={p as V3} />)}{sides(-0.15)}</>;
    case 'bob': return <>{top}{back(-0.15)}{fringe}{sides(0.35)}</>;
    case 'long': return <>{top}{fringe}{sides(0.75)}<B g={rbox(1.32, 1.9, 0.3, 0.12)} m={m} p={[0, -0.32, -0.55]} /></>;
    case 'pony': return <>{top}{back(0.2)}{fringe}<B g={rbox(0.36, 1.1, 0.34, 0.15)} m={m} p={[0, -0.25, -0.82]} r={[rad(14), 0, 0]} /><B g={sph(0.17)} m={skinM('#e0384a')} p={[0, 0.3, -0.73]} /></>;
    case 'bun': return <>{top}{back(0.2)}{fringe}<B g={sph(0.36)} m={m} p={[0, 0.82, -0.25]} /></>;
    case 'curly': return <>{[[-0.45, 0.55, 0.2], [0, 0.66, 0.25], [0.45, 0.55, 0.2], [-0.55, 0.45, -0.3], [0, 0.6, -0.3], [0.55, 0.45, -0.3], [-0.6, 0.0, -0.4], [0.6, 0.0, -0.4], [0, 0.2, -0.62], [-0.3, 0.55, 0.52], [0.3, 0.55, 0.52]].map((p, i) => <B key={i} g={sph(0.36)} m={m} p={p as V3} />)}</>;
    case 'cap': { const cm = skinM(look.hat || '#c8323a'); return <>{back(0.35)}<B g={rbox(1.3, 0.44, 1.28, 0.2)} m={cm} p={[0, 0.5, -0.02]} /><B g={rbox(1.0, 0.07, 0.55, 0.03)} m={cm} p={[0, 0.34, 0.78]} /></>; }
  }
  return null;
};

// ---- poses ----------------------------------------------------------------------------------------------------------
/** Joint angles in degrees. Arms: [forward swing, outward spread]. Legs: forward swing. head: [turn, nod down, tilt].
 *  lean: whole body forward. y: lift in metres (jumps, bobs). sit: bends the legs forward 90. */
export type Pose = { la?: [number, number]; ra?: [number, number]; ll?: number; rl?: number; head?: [number, number, number]; lean?: number; y?: number; sit?: boolean; bend?: number };
export const POSE = {
  stand: (t = 0, seed = 0): Pose => ({ la: [3 + Math.sin(t * 1.3 + seed) * 2, 5], ra: [3 + Math.sin(t * 1.3 + seed + 1) * 2, 5], head: [Math.sin(t * 0.6 + seed) * 4, Math.sin(t * 0.9 + seed) * 2, 0], y: Math.sin(t * 2.6 + seed) * 0.004 }),
  walk: (t: number, sp = 1): Pose => { const s = Math.sin(t * 7.5 * sp); return { la: [-s * 32, 4], ra: [s * 32, 4], ll: s * 34, rl: -s * 34, y: Math.abs(Math.cos(t * 7.5 * sp)) * 0.035, head: [0, 0, s * 2] }; },
  run: (t: number, sp = 1): Pose => { const s = Math.sin(t * 11 * sp); return { la: [-s * 62, 8], ra: [s * 62, 8], ll: s * 58, rl: -s * 58, y: Math.abs(Math.cos(t * 11 * sp)) * 0.08, lean: 10 }; },
  wave: (t: number): Pose => ({ la: [4, 5], ra: [168, 18 + Math.sin(t * 10) * 18], head: [0, -4, 6] }),
  point: (side: 'l' | 'r' = 'r'): Pose => side === 'r' ? { la: [4, 5], ra: [88, 2] } : { ra: [4, 5], la: [88, 2] },
  cheer: (t: number): Pose => ({ la: [165, 22 + Math.sin(t * 12) * 8], ra: [165, 22 + Math.sin(t * 12 + 2) * 8], y: Math.abs(Math.sin(t * 6)) * 0.12, head: [0, -8, 0] }),
  shrug: (): Pose => ({ la: [22, 38], ra: [22, 38], head: [0, 0, 10] }),
  hug: (): Pose => ({ la: [82, -12], ra: [82, -12], head: [0, 6, 0], lean: 6 }),
  facepalm: (): Pose => ({ la: [4, 5], ra: [138, -28], head: [0, 18, 0], lean: 4 }),
  cry: (): Pose => ({ la: [128, -30], ra: [128, -30], head: [0, 20, 0], lean: 8 }),
  hold: (): Pose => ({ la: [4, 5], ra: [70, 4] }),
  carry: (): Pose => ({ la: [72, -4], ra: [72, -4] }),
  shock: (): Pose => ({ la: [38, 42], ra: [38, 42], lean: -8, head: [0, -6, 0] }),
  angry: (t = 0): Pose => ({ la: [18, 26], ra: [18, 26], lean: 8, head: [0, 4, 0], y: Math.abs(Math.sin(t * 14)) * 0.01 }),
  think: (): Pose => ({ la: [36, -16], ra: [126, -30], head: [12, -4, 8] }),
  sad: (t = 0): Pose => ({ la: [2, 2], ra: [2, 2], head: [0, 16, 0], lean: 5, y: Math.sin(t * 1.5) * 0.004 }),
  sit: (t = 0): Pose => ({ ...POSE.stand(t), ll: 90, rl: 90, sit: true }),
  talk: (t: number, seed = 0): Pose => ({ la: [6, 6], ra: [32 + Math.sin(t * 3.4 + seed) * 14, 10 + Math.sin(t * 2.1 + seed) * 6], head: [Math.sin(t * 1.7 + seed) * 7, Math.sin(t * 3 + seed) * 3, 0] }),
  armsOut: (): Pose => ({ la: [10, 70], ra: [10, 70] }),
  hipsHands: (): Pose => ({ la: [-8, 35], ra: [-8, 35] }),
  kneel: (): Pose => ({ ll: 90, rl: -10, y: -0.3, lean: 6 }),
};
const L = (a = 0, b = 0, k = 0) => a + (b - a) * k;
/** blend two poses: k 0 = a, 1 = b */
export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const ar = (x?: [number, number], y?: [number, number]): [number, number] => [L(x?.[0] ?? 3, y?.[0] ?? 3, k), L(x?.[1] ?? 5, y?.[1] ?? 5, k)];
  const hd = (x?: [number, number, number], y?: [number, number, number]): [number, number, number] => [L(x?.[0], y?.[0], k), L(x?.[1], y?.[1], k), L(x?.[2], y?.[2], k)];
  return { la: ar(a.la, b.la), ra: ar(a.ra, b.ra), ll: L(a.ll, b.ll, k), rl: L(a.rl, b.rl, k), head: hd(a.head, b.head), lean: L(a.lean, b.lean, k), y: L(a.y, b.y, k), sit: k < 0.5 ? a.sit : b.sit };
};
/** add a second pose on top (a breath on top of a gesture) */
export const add = (a: Pose, b: Pose): Pose => ({ ...a, ...b, head: [((a.head?.[0] ?? 0) + (b.head?.[0] ?? 0)), ((a.head?.[1] ?? 0) + (b.head?.[1] ?? 0)), ((a.head?.[2] ?? 0) + (b.head?.[2] ?? 0))], y: (a.y ?? 0) + (b.y ?? 0) });

// ---- the person -------------------------------------------------------------------------------------------------------
/** at: feet position. turn: degrees (0 = faces +z, toward the default camera). scale: 1 adult, 0.8 kid.
 *  hold: anything in the right hand (built at the hand, pointing forward). */
export const Block: React.FC<{ look: Look; pose?: Pose; face?: Face; at: V3; turn?: number; scale?: number; hold?: React.ReactNode; holdL?: React.ReactNode }> =
  ({ look, pose = {}, face = {}, at, turn = 0, scale = 1, hold, holdL }) => {
  const u = STUD * scale;
  const shirt = cloth(look.topColor, look.pattern, look.pattern2);
  const pants = useMemo(() => mat(`pn|${look.pants}`, () => new THREE.MeshStandardMaterial({ map: denim(look.pants), roughness: 0.85 })), [look.pants]);
  const shoe = skinM(look.shoes || '#2a2626'), sk = skinM(look.skin);
  const sl = look.top === 'tank' ? 0 : look.sleeve ?? 1;
  const la = pose.la ?? [3, 5], ra = pose.ra ?? [3, 5], hd = pose.head ?? [0, 0, 0];
  const legY = 2, sit = pose.sit;
  const arm = (side: number, a: [number, number], held?: React.ReactNode) => (
    <group position={[side * 1.5, 3.75, 0]} rotation={[-rad(a[0]), 0, side * rad(a[1])]}>
      {sl > 0 && <B g={rbox(0.98, 2 * sl, 1, 0.07)} m={shirt} p={[0, 0.25 - sl, 0]} />}
      {sl < 1 && <B g={rbox(0.96, 2 * (1 - sl), 0.96, 0.07)} m={sk} p={[0, 0.25 - 2 * sl - (1 - sl), 0]} />}
      {held && <group position={[0, -1.7, 0.1]} rotation={[rad(90), 0, 0]}>{held}</group>}
    </group>);
  const leg = (side: number, a: number) => (
    <group position={[side * 0.5, legY, 0]} rotation={[rad(a), 0, 0]}>
      <B g={rbox(0.98, 1.72, 1, 0.07)} m={pants} p={[0, -0.86, 0]} />
      <B g={rbox(1.0, 0.3, 1.06, 0.08)} m={shoe} p={[0, -1.86, 0.03]} />
    </group>);
  const isDress = look.top === 'dress';
  return <group position={[at[0], at[1] + (pose.y ?? 0) - (sit ? 0.33 * scale * 1.25 : 0), at[2]]} rotation={[0, rad(turn), 0]} scale={u}>
    <group rotation={[rad(pose.lean ?? 0), 0, 0]} position={[0, 0, 0]}>
      {leg(-1, -(pose.rl ?? 0))}{leg(1, -(pose.ll ?? 0))}
      {isDress && <B g={rbox(2.3, 1.3, 1.3, 0.12)} m={shirt} p={[0, 1.4, 0]} />}
      <B g={rbox(2, 2, 1, 0.08)} m={shirt} p={[0, 3, 0]} />
      <mesh geometry={plane()} material={decal(chest(look))} position={[0, 3, 0.505]} scale={[1.96, 1.96, 1]} />
      {arm(-1, ra, hold)}{arm(1, la, holdL)}
      <group position={[0, 4.02, 0]} rotation={[rad(hd[1]), rad(hd[0]), rad(hd[2])]}>
        <group position={[0, 0.6, 0]}>
          <B g={rbox(1.2, 1.15, 1.15, 0.3)} m={sk} />
          <mesh geometry={plane()} material={decal(faceTex(look, face))} position={[0, -0.04, 0.578]} scale={[1.06, 1.06, 1]} />
          {look.glasses && <group position={[0, 0.02, 0.62]}>{[-0.27, 0.27].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.17, 0.03, 8, 4]} /><meshStandardMaterial color="#1d1d22" roughness={0.4} /></mesh>)}<mesh position={[0, 0.02, 0]}><boxGeometry args={[0.2, 0.04, 0.04]} /><meshStandardMaterial color="#1d1d22" /></mesh></group>}
          <HairBlocks look={look} />
        </group>
      </group>
    </group>
  </group>;
};

// ---- things people hold ---------------------------------------------------------------------------------------------
/** a placard / speech sign held up or floating: white card, bold black words (the big channels' "I ALREADY ATE!") */
export const signTex = (text: string, bg = '#fbf8f1', fg = '#151515') => drawn(`sign|${text}|${bg}|${fg}`, 1024, 512, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a2a'; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = text.split('\n'); let fs = 190; c.font = `900 ${fs}px "Arial Black", Arial`;
  while (lines.some((l) => c.measureText(l).width > w - 90) || lines.length * fs * 1.05 > h - 70) { fs -= 6; c.font = `900 ${fs}px "Arial Black", Arial`; }
  lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.05));
});
