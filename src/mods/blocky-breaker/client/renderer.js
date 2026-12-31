// Draws the scene on a canvas of the mod's own, with a glow on what shines. Separate from the base game's renderer, so
// nothing there has to be saved and put back.

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createBreakerScene } from './scene.js';

export function createBreakerRenderer(canvas, { calm = false, margin } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const picture = createBreakerScene({ calm });
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(480, 270), 0.5, 0.45, 1.05);
  composer.addPass(new RenderPass(picture.scene, picture.camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // With no graphics chip the glow costs too much.
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');

  let shown = '';
  function fit() {
    const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight), ratio = software ? 1 : Math.min(globalThis.devicePixelRatio || 1, 1.5);
    const key = `${width}x${height}@${ratio}`;
    if (key === shown) return;
    shown = key;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
    picture.resize(width, height, margin?.(width));
  }
  fit();

  return {
    picture, fit,
    render() { if (software) renderer.render(picture.scene, picture.camera); else composer.render(); },
    dispose() {
      picture.dispose();
      for (const pass of composer.passes) pass.dispose?.();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
