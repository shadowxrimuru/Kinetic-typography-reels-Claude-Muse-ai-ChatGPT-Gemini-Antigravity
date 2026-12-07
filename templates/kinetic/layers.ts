// layers.ts — WebGL background layers (own style, written from scratch).
//
// Three layers, one per mood. A segment picks exactly one layer
// (segments.json); the layer changes only at a segment boundary, and the
// text transition masks the cut, so there is no WebGL crossfade to keep
// in sync — the code stays deterministic and GPU-light.
//
//   dust — warm amber dust drifting upward (hook / action: energy, grit)
//   silk — slow indigo-teal ribbon waves (setting / explanation: calm)
//   ring — a rotating glass ring with a fresnel rim (snap / closing: focus)
//
// Every layer is a pure function of the frame number: update(frame)
// sets uniforms from `frame` only, never from wall-clock time, so a
// still at frame N matches the video at frame N exactly. If WebGL is
// unavailable the composition falls back to `layerBackground` (a CSS
// gradient) — see Kinetic.tsx `flat` mode and the preview path.
//
// The shaders are small on purpose: one vertex + one fragment shader per
// layer, no external assets, no environment map. A machine without a GPU
// renders them through SwiftShader; the stills script probes that first.

import * as THREE from 'three';

export type LayerKind = 'dust' | 'silk' | 'ring';

export interface LayerHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (frame: number) => void;
  dispose: () => void;
}

/** CSS fallback background when WebGL is unavailable (flat/preview mode). */
export function layerBackground(kind: LayerKind): string {
  switch (kind) {
    case 'dust':
      return 'linear-gradient(178deg, #1a1206 0%, #2e1f0a 55%, #120b04 100%)';
    case 'silk':
      return 'linear-gradient(178deg, #0a1030 0%, #0e2a3d 55%, #05070f 100%)';
    case 'ring':
      return 'linear-gradient(178deg, #0c0a1e 0%, #1c1440 55%, #070510 100%)';
  }
}

const DUST_COUNT = 900;

function createDust(): LayerHandle {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1080 / 1920, 0.1, 60);
  camera.position.set(0, 0, 9);
  camera.lookAt(0, 0, 0);

  // Deterministic pseudo-random positions (seeded, not Math.random —
  // the layer must look identical on every render).
  const pos = new Float32Array(DUST_COUNT * 3);
  const seed = new Float32Array(DUST_COUNT);
  let s = 1234567;
  const rand = (): number => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < DUST_COUNT; i += 1) {
    pos[i * 3] = (rand() - 0.5) * 22;
    pos[i * 3 + 1] = (rand() - 0.5) * 34;
    pos[i * 3 + 2] = (rand() - 0.5) * 10 - 4;
    seed[i] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      varying float vGlow;
      void main() {
        vec3 p = position;
        // Slow upward drift, speed varies per particle; wrap in a 34 m band.
        p.y = mod(p.y + uTime * (0.25 + aSeed * 0.55) + 17.0, 34.0) - 17.0;
        p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.35;
        vGlow = 0.45 + 0.55 * aSeed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (26.0 * (0.5 + aSeed)) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vGlow;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d) * vGlow * 0.85;
        gl_FragColor = vec4(1.0, 0.78, 0.42, a);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  return {
    scene,
    camera,
    update: (frame: number) => {
      mat.uniforms.uTime.value = frame / 30;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function createSilk(): LayerHandle {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1080 / 1920, 0.1, 60);
  camera.position.set(0, 0, 9);
  camera.lookAt(0, 0, 0);

  const geo = new THREE.PlaneGeometry(26, 40, 48, 72);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w1 = sin(p.x * 0.45 + uTime * 0.55) * 1.15;
        float w2 = sin((p.x + p.y) * 0.28 - uTime * 0.38) * 0.85;
        p.z += w1 + w2;
        vWave = (w1 + w2) * 0.5 + 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vec3 deep = vec3(0.04, 0.06, 0.19);
        vec3 teal = vec3(0.05, 0.32, 0.42);
        vec3 crest = vec3(0.49, 0.89, 1.00);
        float band = smoothstep(0.45, 0.75, vUv.y + 0.18 * sin(uTime * 0.4 + vUv.x * 6.0));
        vec3 col = mix(deep, teal, band);
        col = mix(col, crest, smoothstep(1.55, 2.05, vWave) * 0.55);
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -0.32;
  scene.add(mesh);

  return {
    scene,
    camera,
    update: (frame: number) => {
      mat.uniforms.uTime.value = frame / 30;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function createRing(): LayerHandle {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1080 / 1920, 0.1, 60);
  camera.position.set(0, 0, 9);
  camera.lookAt(0, 0, 0);

  // Soft radial glow behind the ring (a plain dark-violet disc).
  const glowGeo = new THREE.PlaneGeometry(20, 20);
  const glowMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.0, d);
        gl_FragColor = vec4(0.16, 0.10, 0.34, a * 0.9);
      }`,
    transparent: true,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.z = -3;
  scene.add(glow);

  const geo = new THREE.TorusGeometry(3.4, 0.55, 24, 96);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
        vec3 amber = vec3(1.0, 0.78, 0.32);
        vec3 cyan = vec3(0.45, 0.86, 1.0);
        float mixAmt = 0.5 + 0.5 * sin(uTime * 0.5);
        vec3 rim = mix(amber, cyan, mixAmt);
        vec3 col = vec3(0.05, 0.04, 0.10) + rim * fres * 1.6;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const ring = new THREE.Mesh(geo, mat);
  scene.add(ring);

  return {
    scene,
    camera,
    update: (frame: number) => {
      const t = frame / 30;
      mat.uniforms.uTime.value = t;
      ring.rotation.x = 0.5 + Math.sin(t * 0.22) * 0.25;
      ring.rotation.y = t * 0.35;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
    },
  };
}

/** Build one layer. The caller owns the handle and must call dispose(). */
export function createLayer(kind: LayerKind): LayerHandle {
  switch (kind) {
    case 'dust':
      return createDust();
    case 'silk':
      return createSilk();
    case 'ring':
      return createRing();
  }
}
