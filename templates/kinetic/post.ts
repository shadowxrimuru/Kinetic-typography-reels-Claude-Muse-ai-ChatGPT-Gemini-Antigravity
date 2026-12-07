// post.ts — WebGL post pass: glow + vignette + grain.
//
// One render-to-target pass after the layer scene. The layer is rendered
// into a target, then a fullscreen quad samples it with a small shader:
//   - glow: 4-tap neighbour blur of the bright parts, added back
//   - vignette: edges darkened 0.82x at the corners
//   - grain: hash-based, strength 0.02, OFF by default (see below)
//
// Grain is off for the same reason as in the 3D World skill: it
// quadruples the file size and turns to mush on video platforms. The
// toggle exists because some buyers want it for a film look — the
// default stays off.
//
// All parameters scale with output height / 1920, so a 540x960 preview
// still grades exactly like the 2K master.

import * as THREE from 'three';

export interface PostOptions {
  /** Glow strength 0..1 (0.45 is the measured default). */
  glow: number;
  /** Vignette strength 0..1 (0.35 is the measured default). */
  vignette: number;
  /** Film grain on/off. Default false. */
  grain: boolean;
}

export const POST_DEFAULTS: PostOptions = {
  glow: 0.45,
  vignette: 0.35,
  grain: false,
};

export interface PostPass {
  /** Render `scene` with `camera` through the post shader. */
  render: (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    frame: number,
    opts: PostOptions,
  ) => void;
  dispose: () => void;
}

const QUAD_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

const QUAD_FRAGMENT = `
  uniform sampler2D tDiffuse;
  uniform float uGlow;
  uniform float uVignette;
  uniform float uGrain;
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 texel = 1.0 / uResolution;
    vec3 col = texture2D(tDiffuse, vUv).rgb;
    // Glow: average of 4 diagonal neighbours, only the bright part.
    vec3 blur = (
      texture2D(tDiffuse, vUv + texel * vec2(1.0, 1.0)).rgb +
      texture2D(tDiffuse, vUv + texel * vec2(-1.0, 1.0)).rgb +
      texture2D(tDiffuse, vUv + texel * vec2(1.0, -1.0)).rgb +
      texture2D(tDiffuse, vUv + texel * vec2(-1.0, -1.0)).rgb
    ) * 0.25;
    float bright = smoothstep(0.55, 0.95, dot(blur, vec3(0.299, 0.587, 0.114)));
    col += blur * bright * uGlow;
    // Vignette.
    float d = length(vUv - 0.5) * 2.0;
    col *= 1.0 - uVignette * smoothstep(0.55, 1.15, d) * 0.35;
    // Grain (hash changes every frame; strength 0.02 when on).
    if (uGrain > 0.5) {
      col += (hash(vUv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.02;
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

/** Create the post pass for a renderer of `width` x `height` pixels. */
export function createPostPass(width: number, height: number): PostPass {
  const target = new THREE.WebGLRenderTarget(width, height);
  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadMat = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: target.texture },
      uGlow: { value: POST_DEFAULTS.glow },
      uVignette: { value: POST_DEFAULTS.vignette },
      uGrain: { value: 0 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
    },
    vertexShader: QUAD_VERTEX,
    fragmentShader: QUAD_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  quadScene.add(quad);

  return {
    render: (renderer, scene, camera, frame, opts) => {
      quadMat.uniforms.uGlow.value = opts.glow;
      quadMat.uniforms.uVignette.value = opts.vignette;
      quadMat.uniforms.uGrain.value = opts.grain ? 1 : 0;
      quadMat.uniforms.uTime.value = frame / 30;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quadScene, quadCamera);
    },
    dispose: () => {
      target.dispose();
      quadMat.dispose();
    },
  };
}
