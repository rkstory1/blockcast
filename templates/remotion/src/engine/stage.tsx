// The stage: the 3D canvas, the sky and its light (a real HDR sky from the kit), the sun with soft shadows, a fill
// light from the camera so faces are never dark, the camera moves, and the finishing pass.
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import React, { useLayoutEffect, useMemo } from 'react';
import { useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { envMap, flushPending, hdr, useAssetVersion } from './assets';
import { Post, PostOpts } from './post';

export const FPS = 30;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);           // in-out cubic
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export type V3 = [number, number, number];
const lv = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const rad = (d: number) => (d * Math.PI) / 180;

// ---- moods: the sky picture, the sun and how bright everything is. Light follows the story. ----
export type Mood = {
  sky: string;            // HDR sky from the kit (assets/hdri/<sky>.hdr): its picture is the background and its light fills every surface
  skyI: number;           // how much light the sky gives
  bgI?: number;           // how bright the sky picture looks behind (1 = as is)
  skyRot?: number;        // turn the sky (degrees) so the bright side is where you want it
  sun: string; sunI: number; sunPos: V3;   // the sun: colour, strength, direction (from the focus point)
  fill: number;           // soft light from the camera onto faces
  fog?: string; fogNear?: number; fogFar?: number;
  bg?: string;            // a plain colour instead of the sky picture (indoors at night)
  post?: Partial<PostOpts>;
};
export const MOODS: Record<string, Mood> = {
  day:     { sky: 'kloofendal_48d_partly_cloudy_puresky', skyI: 0.55, sun: '#ffe9cc', sunI: 2.9, sunPos: [16, 22, 18], fill: 0.3, skyRot: 240, fog: '#bcd6f5', fogNear: 60, fogFar: 260 },
  golden:  { sky: 'belfast_sunset_puresky', skyI: 0.85, sun: '#ffb46e', sunI: 2.8, sunPos: [24, 12, 12], fill: 0.5, fog: '#e8b08a', fogNear: 50, fogFar: 220, post: { warm: 0.45 } },
  dusk:    { sky: 'qwantani_dusk_2_puresky', skyI: 0.8, sun: '#ff9d6a', sunI: 1.8, sunPos: [20, 8, -10], fill: 0.55, fog: '#7c6c9a', fogNear: 40, fogFar: 200 },
  night:   { sky: 'rogland_clear_night', skyI: 1.6, bgI: 1.4, sun: '#9fb8ff', sunI: 0.9, sunPos: [-12, 24, 10], fill: 0.45, fog: '#152040', fogNear: 30, fogFar: 160, post: { bloom: 0.45, exposure: 1.05 } },
  inside:  { sky: 'lythwood_room', skyI: 0.9, sun: '#ffd9a8', sunI: 1.6, sunPos: [6, 10, 8], fill: 0.6, bg: '#e9d8c4' },
  insideNight: { sky: 'lythwood_room', skyI: 0.35, sun: '#ffb877', sunI: 1.4, sunPos: [3, 6, 4], fill: 0.4, bg: '#1b1a26', post: { bloom: 0.5, warm: 0.4 } },
};

// draws the 3D frame again once new pictures have arrived, then lets the frame go (see assets.ts)
const Reloader: React.FC<{ v: number }> = ({ v }) => {
  const { advance } = useThree();
  useLayoutEffect(() => { if (v) advance(performance.now()); requestAnimationFrame(() => flushPending()); }, [v, advance]);
  return null;
};

const Light: React.FC<{ m: Mood; focus: V3; camPos: V3; v: number }> = ({ m, focus, camPos, v }) => {
  const { scene, gl } = useThree();
  const sky = hdr(m.sky);
  const env = envMap(gl, m.sky);
  useLayoutEffect(() => {
    scene.environment = env; scene.environmentIntensity = m.skyI;
    const r = new THREE.Euler(0, rad(m.skyRot || 0), 0);
    scene.environmentRotation = r; scene.backgroundRotation = r;
    const ready = !!(sky.image && (sky.image as any).data);
    scene.background = m.bg ? new THREE.Color(m.bg) : ready ? sky : null; scene.backgroundIntensity = m.bgI ?? 1;
    scene.fog = m.fog ? new THREE.Fog(m.fog, m.fogNear ?? 60, m.fogFar ?? 250) : null;
  }, [scene, sky, env, m, v]);
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0002; l.shadow.normalBias = 0.025; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = c.bottom = -16; c.right = c.top = 16; c.near = 0.5; c.far = 120; return l;
  }, []);
  sun.color.set(m.sun); sun.intensity = m.sunI;
  sun.position.set(focus[0] + m.sunPos[0], focus[1] + m.sunPos[1], focus[2] + m.sunPos[2]); sun.target.position.set(...focus); sun.target.updateMatrixWorld();
  const fill = useMemo(() => new THREE.DirectionalLight(), []);
  fill.color.set('#fff6ec'); fill.intensity = m.fill;
  fill.position.set(camPos[0], camPos[1] + 1.5, camPos[2]); fill.target.position.set(...focus); fill.target.updateMatrixWorld();
  return <><primitive object={sun} /><primitive object={sun.target} /><primitive object={fill} /><primitive object={fill.target} /></>;
};

// ---- camera: keyframes [time s, position, target, fov]; glides ease in and out, and it always drifts a little --
export type CamKey = [number, V3, V3, number?];
/** Frame a shot like a camera operator: look at `at` (a point on the subject, e.g. a head at y 1.6), show `h` metres
 *  of height (1.0 = a face, 1.8 = waist up, 2.6 = full body, 5 = a group, 12+ = wide), from `yaw` degrees around
 *  (0 = from +z, 90 = from +x), `pitch` degrees above (negative = looking up at them). The subject sits a little above
 *  the centre so the caption fits under the face. */
export const shot = (at: V3, h: number, yaw = 0, pitch = 6, fov = 40): { p: V3; tg: V3; fov: number } => {
  const d = h / 2 / Math.tan((fov * Math.PI) / 360), y = rad(yaw), pi = rad(pitch);
  const tg: V3 = [at[0], at[1] - h * 0.1, at[2]];
  return { p: [tg[0] + d * Math.sin(y) * Math.cos(pi), tg[1] + d * Math.sin(pi), tg[2] + d * Math.cos(y) * Math.cos(pi)], tg, fov };
};
export const key = (t: number, s: { p: V3; tg: V3; fov: number }): CamKey => [t, s.p, s.tg, s.fov];
export const camAt = (keys: CamKey[], t: number, glide = 0.8) => {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const k = keys[i], n = keys[i + 1];
  let p = k[1], tg = k[2], fov = k[3] ?? 40;
  if (n) { const s = n[0] - glide, u = ease(clamp((t - s) / glide)); p = lv(k[1], n[1], u); tg = lv(k[2], n[2], u); fov = lerp(k[3] ?? 40, n[3] ?? 40, u); }
  return { p, tg, fov };
};
const Cam: React.FC<{ p: V3; tg: V3; fov: number; drift: number; push: number; shake: number }> = ({ p, tg, fov, drift, push, shake }) => {
  const { camera, size } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  const dir = new THREE.Vector3(tg[0] - p[0], tg[1] - p[1], tg[2] - p[2]).normalize();
  const k = Math.min(drift, 4) * push;    // slow push-in over the shot (the big channels never hold a camera still)
  const sh = shake > 0 ? [Math.sin(drift * 47) * shake, Math.sin(drift * 39 + 1) * shake] : [0, 0];
  c.position.set(p[0] + dir.x * k + Math.sin(drift * 0.7) * 0.02, p[1] + dir.y * k + sh[1], p[2] + dir.z * k + sh[0]);
  c.fov = fov; c.aspect = size.width / size.height; c.near = 0.05; c.far = 600;
  c.lookAt(tg[0] + sh[0] * 0.5, tg[1] + sh[1] * 0.5, tg[2]); c.updateProjectionMatrix();
  return null;
};

/** One shot's world: the content with the mood, the light, the camera and the finishing pass.
 *  push = metres the camera creeps forward per second (0.08 default), shake = a short camera shake (0.03 strong). */
export const World: React.FC<{ mood: Mood; cam: { p: V3; tg: V3; fov: number }; t: number; t0?: number; post?: Partial<PostOpts>; push?: number; shake?: number; children: React.ReactNode }> =
  ({ mood, cam, t, t0, post, push = 0.08, shake = 0, children }) => {
  const { width, height } = useVideoConfig();
  const v = useAssetVersion();
  const focus = Math.hypot(cam.p[0] - cam.tg[0], cam.p[1] - cam.tg[1], cam.p[2] - cam.tg[2]);
  return <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFShadowMap }} gl={{ antialias: false, preserveDrawingBuffer: true }}
    camera={{ fov: cam.fov, position: cam.p }} style={{ position: 'absolute', inset: 0 }}
    onCreated={({ gl }) => { gl.outputColorSpace = THREE.SRGBColorSpace; }}>
    <Cam p={cam.p} tg={cam.tg} fov={cam.fov} drift={t - (t0 ?? t)} push={push} shake={shake} />
    <Light m={mood} focus={cam.tg} camPos={cam.p} v={v} />
    <Reloader v={v} />
    {children}
    <Post focus={focus} {...mood.post} {...post} />
  </ThreeCanvas>;
};
