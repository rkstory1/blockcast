// Real surfaces and skies: CC0 pictures from Poly Haven (fetched once by `./py fetch.py kit` into ~/.blockcast/assets,
// linked into remotion/public/assets). Every load holds the render (delayRender) until the picture is in memory,
// so no frame is ever drawn with a missing texture.
import { useSyncExternalStore } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

// A finished load does not free the frame at once: it bumps `version`, the World re-renders, the 3D frame is drawn
// again with the new picture (stage.tsx Reloader), and only then is the frame let go. Otherwise the still is taken
// before the texture shows (black ground, no sky).
let version = 0; const subs = new Set<() => void>(); const pending: number[] = [];
const loaded = (h: number) => { pending.push(h); version++; if (subs.size) subs.forEach((f) => f()); else flushPending(); };
export const flushPending = () => { while (pending.length) continueRender(pending.pop()!); };
export const useAssetVersion = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => version);
const imgs = new Map<string, THREE.Texture>();
const loadTex = (url: string, srgb: boolean) => {
  let t = imgs.get(url);
  if (t) return t;
  const h = delayRender(`texture ${url}`, { timeoutInMilliseconds: 60000 });
  t = new THREE.TextureLoader().load(url, () => loaded(h), undefined, () => { console.error('missing texture', url); loaded(h); });
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  imgs.set(url, t); return t;
};
// a cloned kit texture warns once per frame until its image arrives (harmless, it is drawn once loaded): keep the logs readable
if (typeof window !== 'undefined' && !(window as any).__bcWarn) { (window as any).__bcWarn = 1; const w = console.warn.bind(console);
  console.warn = (...a: any[]) => { if (String(a[0]).includes('marked for update but no image data')) return; w(...a); }; }
const rep = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.repeat.set(rx, ry); return c; };

export type Surf = { tint?: string; rough?: number; normal?: number; metal?: number; emissive?: string; ei?: number };
const mats = new Map<string, THREE.MeshStandardMaterial>();
/** A real surface from the kit: surf('red_brick_03', 4, 2, { tint: '#ffd' }). Repeat = how many times it tiles. */
export const surf = (name: string, rx = 1, ry = 1, o: Surf = {}) => {
  const k = `${name}|${rx}|${ry}|${JSON.stringify(o)}`;
  let m = mats.get(k); if (m) return m;
  const base = `assets/tex/${name}/`;
  m = new THREE.MeshStandardMaterial({
    map: rep(loadTex(staticFile(base + 'diff.jpg'), true), rx, ry),
    normalMap: rep(loadTex(staticFile(base + 'nor.jpg'), false), rx, ry),
    roughnessMap: rep(loadTex(staticFile(base + 'rough.jpg'), false), rx, ry),
    color: new THREE.Color(o.tint || '#ffffff'), roughness: o.rough ?? 1, metalness: o.metal ?? 0,
  });
  m.normalScale.set(o.normal ?? 0.8, o.normal ?? 0.8);
  if (o.emissive) { m.emissive.set(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  mats.set(k, m); return m;
};
/** A plain painted surface (plastic, paint, fabric colour), soft and a little shiny like a toy. */
const plains = new Map<string, THREE.MeshStandardMaterial>();
export const paint = (color: string, rough = 0.62, o: { emissive?: string; ei?: number; metal?: number; opacity?: number } = {}) => {
  const k = `${color}|${rough}|${JSON.stringify(o)}`;
  let m = plains.get(k); if (m) return m;
  m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: o.metal ?? 0 });
  if (o.emissive) { m.emissive.set(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (o.opacity !== undefined) { m.transparent = true; m.opacity = o.opacity; }
  plains.set(k, m); return m;
};

// ---- skies: equirectangular HDR pictures; the light and the background both come from them ----
const hdrs = new Map<string, THREE.DataTexture>();
export const hdr = (name: string) => {
  let t = hdrs.get(name); if (t) return t;
  const h = delayRender(`sky ${name}`, { timeoutInMilliseconds: 90000 });
  t = new HDRLoader().load(staticFile(`assets/hdri/${name}.hdr`), () => loaded(h), undefined, () => { console.error('missing sky', name); loaded(h); });
  t.mapping = THREE.EquirectangularReflectionMapping;
  hdrs.set(name, t); return t;
};
const pm = new WeakMap<THREE.WebGLRenderer, Map<string, THREE.Texture>>();
/** the sky turned into soft light for every surface (computed once per sky) */
export const envMap = (gl: THREE.WebGLRenderer, name: string) => {
  let m = pm.get(gl); if (!m) { m = new Map(); pm.set(gl, m); }
  let e = m.get(name); if (e) return e;
  const src = hdr(name); if (!src.image || !(src.image as any).data) return null;    // still loading: no env this frame (render is held anyway)
  const g = new THREE.PMREMGenerator(gl); e = g.fromEquirectangular(src).texture; g.dispose();
  m.set(name, e); return e;
};

// ---- canvas pictures drawn in code (signs, faces, clothes); cached by key ----
const canv = new Map<string, THREE.CanvasTexture>();
export const drawn = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
  let t = canv.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h);
  t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  canv.set(key, t); return t;
};
/** small seeded random numbers, so every frame draws the same picture */
export const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
