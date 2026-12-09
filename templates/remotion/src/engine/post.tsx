// The finishing pass on every frame, on the GPU. This is most of what makes a blocky scene look like the big channels
// instead of a cheap game:
//  1. ambient occlusion (GTAO): soft contact shadows where blocks meet, under feet, in corners and under roofs
//  2. a gentle bloom on bright skies, lamps and windows
//  3. filmic tone curve (ACES) with the right exposure
//  4. grade: saturation, contrast, warm highlights, a soft vignette, and an optional lens blur on the far background
import { useFrame, useThree } from '@react-three/fiber';
import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export type PostOpts = { ao?: number; aoRadius?: number; bloom?: number; sat?: number; contrast?: number; warm?: number; vignette?: number; exposure?: number; blur?: number; focus?: number };
export const POST: Required<Omit<PostOpts, 'focus'>> = { ao: 1, aoRadius: 0.55, bloom: 0.25, sat: 1.28, contrast: 1.1, warm: 0.3, vignette: 0.22, exposure: 0.95, blur: 0 };

const Grade = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, sat: { value: 1 }, contrast: { value: 1 }, warm: { value: 0 }, vignette: { value: 0 },
    res: { value: new THREE.Vector2(1, 1) }, blur: { value: 0 }, focus: { value: 8 }, near: { value: 0.1 }, far: { value: 400 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float sat; uniform float contrast; uniform float warm; uniform float vignette;
    uniform vec2 res; uniform float blur; uniform float focus; uniform float near; uniform float far; varying vec2 vUv;
    float lin(float d){ float z = d * 2. - 1.; return (2. * near * far) / (far + near - z * (far - near)); }
    void main(){
      vec3 col = texture2D(tDiffuse, vUv).rgb;
      if (blur > 0.) {                 // background lens blur: things far behind the focus go soft
        float z = lin(texture2D(tDepth, vUv).x);
        float c = clamp((z - focus * 1.25) / max(z, .001), 0., 1.) * blur * res.y * .006;
        if (c > .5) { vec3 s = col; float n = 1.;
          for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996; float r = sqrt(float(i) + .5) / sqrt(24.);
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r * c / res; float zs = lin(texture2D(tDepth, uv).x);
            if (zs > focus * 1.1) { s += texture2D(tDiffuse, uv).rgb; n += 1.; } }
          col = s / n; }
      }
      float l = dot(col, vec3(.299, .587, .114));
      col = mix(vec3(l), col, sat);
      col = (col - .5) * contrast + .5;
      col += warm * (vec3(.045, .018, -.03) * smoothstep(.4, 1., l) + vec3(-.015, 0., .03) * (1. - smoothstep(0., .4, l)));
      vec2 v = vUv - .5; v.x *= res.x / res.y;
      col *= 1. - vignette * smoothstep(.4, 1., length(v) * 1.2);
      gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
    }`,
};

export const Post: React.FC<PostOpts> = (p) => {
  const { gl, scene, camera, size } = useThree();
  const pr = gl.getPixelRatio(), W = Math.round(size.width * pr), H = Math.round(size.height * pr);
  const o = { ...POST, ...p };
  const C = useMemo(() => {
    const dt = new THREE.DepthTexture(W, H); dt.type = THREE.UnsignedIntType;
    const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: dt });
    const composer = new EffectComposer(gl, rt);
    composer.setPixelRatio(1); composer.setSize(W, H);
    const render = new RenderPass(scene, camera);
    const ao = new GTAOPass(scene, camera, W, H);
    ao.output = GTAOPass.OUTPUT.Default;
    const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.5, 1.6);
    const out = new OutputPass();
    const grade = new ShaderPass(Grade);
    composer.addPass(render); composer.addPass(ao); composer.addPass(bloom); composer.addPass(out); composer.addPass(grade);
    return { composer, ao, bloom, grade, dt, render };
  }, [W, H, gl, scene, camera]);
  useLayoutEffect(() => () => { C.composer.dispose(); }, [C]);
  useFrame(() => {
    const k = W / 1080;
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = o.exposure;
    C.ao.enabled = o.ao > 0;
    C.ao.blendIntensity = o.ao;
    C.ao.updateGtaoMaterial({ radius: o.aoRadius, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    C.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6 * k, radiusExponent: 1, rings: 2, samples: 16 });
    C.bloom.strength = o.bloom; C.bloom.enabled = o.bloom > 0;
    const u = C.grade.uniforms as any, cam = camera as THREE.PerspectiveCamera;
    u.sat.value = o.sat; u.contrast.value = o.contrast; u.warm.value = o.warm; u.vignette.value = o.vignette; u.res.value.set(W, H);
    u.blur.value = o.blur; u.focus.value = p.focus ?? 8; u.near.value = cam.near; u.far.value = cam.far; u.tDepth.value = C.dt;
    C.composer.render();
  }, 1);
  return null;
};
