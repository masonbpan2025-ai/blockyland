// The cinematic renderer: an accumulation renderer plus a post-process stack, for films rendered offline.
//
// A film frame does not have to be drawn in 16 ms: render-film.mjs waits for it. So instead of faking soft shadows,
// depth of field and motion blur with screen-space tricks, each frame is the average of N ordinary renders, each one
// moved a little (cineLens.js): the sub-pixel jitter anti-aliases, the lens position blurs out of focus, the moment
// inside the shutter blurs motion, and the point on the sun's disc softens shadows. Every render also gets ambient
// occlusion (GTAO, from its depth), whose noise the average then smooths away.
//
// Light shafts: sunlight scattered by the air toward the camera, marched along each pixel's view ray through the sun's
// shadow map, so the air in a shadow stays dark and the air in the sun glows, most when looking toward the sun (a
// Henyey–Greenstein phase). Shafts appear wherever the shadows cut the light: through leaves, a doorway, a cave mouth.
//
// After the average: bloom on the HDR picture, then exposure, ACES tone mapping (the same curve the films used
// before), sRGB, a little chromatic aberration and film grain. With N = 1 it is a real-time preview of the same look.
//
//   const cine = createCineRenderer({ renderer, scene, camera, sun, width, height, samples: 16 });
//   cine.render(dt => { poseEverythingAt(t + dt); return { focus, fstop }; }, { seed: t });
import * as T from 'three';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { samplePlan, apertureRadius, shearProjection } from './cineLens.js';

const quadVertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

// One render, with its ambient occlusion, added into the accumulator at weight 1/N. Pixels the lens blurs by more than
// the gaps between N lens samples are pre-blurred by about that gap, so a strong blur reads as a blur, not as N copies.
const accumulateFragment = `
uniform sampler2D tColor; uniform sampler2D tAO; uniform sampler2D tDepth;
uniform float debugAO, weight, aoIntensity, near, far, focus, blurScale, fillScale, angle, farBlur;
uniform int taps;
uniform vec2 texel;
varying vec2 vUv;
float viewDepth(float d) { float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
void main() {
  vec3 c = texture2D(tColor, vUv).rgb;
  float depth = viewDepth(texture2D(tDepth, vUv).x);
  float fill = blurScale * abs(1.0 / depth - 1.0 / focus) * fillScale; // radius in pixels
  // settings.farBlur (0 unless a look says otherwise): pixels of extra blur on what is far behind the focus, so a
  // background can go soft without the lens opening so wide that the subject's own nose and ears go soft with it
  fill += farBlur * smoothstep(focus * 1.6, focus * 3.2, depth);
  if (fill > 0.6) {
    fill = min(fill, 24.0 + farBlur);
    float nTap = float(taps); // settings.lensTaps (8): more of them when one render must carry the whole blur (Theater's Cinema preset)
    vec3 sum = c;
    for (int k = 0; k < 32; k++) {
      if (k >= taps) break;
      float a = angle + float(k) * 2.39996; // golden angle spiral
      float r = fill * sqrt((float(k) + 0.5) / nTap);
      sum += texture2D(tColor, vUv + vec2(cos(a), sin(a)) * r * texel).rgb;
    }
    c = sum / (nTap + 1.0);
  }
  float ao = texture2D(tAO, vUv).r;
  c *= mix(1.0, ao, aoIntensity);
  if (debugAO > 0.5) c = vec3(ao * 0.4);
  gl_FragColor = vec4(c * weight, 1.0);
}`;

// In-scattered sunlight along the view ray, added to the picture (HDR, linear).
const shaftsFragment = `
uniform sampler2D tDepth; uniform highp sampler2DShadow tShadow;
uniform mat4 invProj, camWorld, shadowMatrix;
uniform vec3 camPos, sunDir, sunColor;
uniform float density, g, maxDist, minDist, seed, hasShadow;
uniform int shaftSteps;
varying vec2 vUv;
float shaftHash(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
void main() {
  float d = texture2D(tDepth, vUv).x;
  vec4 view = invProj * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); view /= view.w;
  vec3 ray = (camWorld * view).xyz - camPos;
  // minDist (settings.shaftStart, 0 by default): air nearer than this is left clear, so a look can keep the haze
  // behind its subject (a look's air, cineLook.js)
  float len = length(ray); vec3 dir = ray / len; len = min(len, maxDist) - minDist;
  if (len <= 0.0) { gl_FragColor = vec4(0.0); return; }
  float c = dot(dir, sunDir), phase = (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * c, 1.5));
  int steps = clamp(shaftSteps, 4, 40);
  float dt = len / float(steps), jitter = shaftHash(gl_FragCoord.xy + seed), sum = 0.0;
  for (int i = 0; i < 40; i++) {
    if (i >= steps) break;
    float s = minDist + (float(i) + jitter) * dt;
    vec4 sc = shadowMatrix * vec4(camPos + dir * s, 1.0); sc.xyz /= sc.w;
    float lit = 1.0;
    if (hasShadow > 0.5 && all(greaterThan(sc.xyz, vec3(0.0))) && all(lessThan(sc.xyz, vec3(1.0)))) lit = texture(tShadow, vec3(sc.xy, sc.z - 0.0015));
    sum += lit * exp(-density * (s - minDist));
  }
  gl_FragColor = vec4(sunColor * phase * density * sum * dt, 1.0);
}`;

// Exposure, ACES (three.js's fit, so a film keeps its colours), sRGB, aberration and grain.
const finishFragment = `
uniform sampler2D tAcc; uniform float exposure, grain, aberration, seed, saturation, contrast;
uniform vec3 lift, gain;
uniform vec2 resolution;
varying vec2 vUv;
vec3 cineFit(vec3 v) { vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 cineAces(vec3 color) {
  const mat3 inM = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 outM = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  color *= exposure / 0.6; color = inM * color; color = cineFit(color); color = outM * color; return clamp(color, 0.0, 1.0);
}
vec3 cineSrgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float cineHash(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
void main() {
  vec2 d = vUv - 0.5;
  vec2 shift = d * dot(d, d) * aberration;
  vec3 c = vec3(texture2D(tAcc, vUv + shift).r, texture2D(tAcc, vUv).g, texture2D(tAcc, vUv - shift).b);
  c = cineSrgb(cineAces(c));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  c = (c - 0.5) * contrast + 0.5;
  c = c * gain + lift * (1.0 - c); // the grade (settings.lift / settings.gain, cineLook.js): lift tints the shadows, gain the lights; 0 and 1 change nothing
  // grain: strongest in the mid-tones, like film, and a new pattern every frame
  float n = cineHash(gl_FragCoord.xy + seed * 61.7) + cineHash(gl_FragCoord.xy * 1.37 - seed * 13.1) - 1.0;
  c += n * grain * (1.0 - abs(l - 0.5) * 1.4);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

function fullscreen(fragmentShader, uniforms, blending = T.NoBlending) {
  const material = new T.ShaderMaterial({ vertexShader: quadVertex, fragmentShader, uniforms, blending, depthTest: false, depthWrite: false });
  if (blending === T.CustomBlending) Object.assign(material, { blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material); mesh.frustumCulled = false;
  const scene = new T.Scene(); scene.add(mesh);
  // never auto-clear: the accumulator is drawn into N times and must keep what it holds
  return { material, uniforms, draw(renderer, target) { const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(target); renderer.render(scene, ortho); renderer.autoClear = auto; } };
}
const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/**
 * options: { renderer, scene, camera, sun?, width, height, samples = 16, shutter = .5 (of a frame: a 180° shutter),
 *   fps = 24, sunAngle = .012 (radians: the sun's apparent radius, widened for softer shadows),
 *   ao: { intensity, radius }, bloom: { strength, radius, threshold }, grain, aberration, saturation, contrast,
 *   shafts: { strength = 1 (0: none), density = .005 (per block), g = .6 (forward scattering), maxDistance = 60,
 *             start = 0 (blocks from the lens where the lit air begins) } }
 */
export function createCineRenderer(options) {
  const { renderer, scene, camera, sun, width, height } = options;
  const settings = {
    samples: options.samples ?? 16, shutter: options.shutter ?? .5, fps: options.fps ?? 24, sunAngle: options.sunAngle ?? .012,
    aoIntensity: options.ao?.intensity ?? .85, grain: options.grain ?? .022, aberration: options.aberration ?? .006,
    saturation: options.saturation ?? 1.04, contrast: options.contrast ?? 1.03, fstop: options.fstop ?? 0, lensScale: options.lensScale ?? 1,
    shafts: options.shafts?.strength ?? 1, shaftDensity: options.shafts?.density ?? .005, shaftG: options.shafts?.g ?? .6, shaftDistance: options.shafts?.maxDistance ?? 60,
    shaftSteps: options.shaftSteps ?? options.shafts?.steps ?? 40, shaftStart: options.shafts?.start ?? 0,
  };
  Object.assign(settings, options.overrides);
  // The canvas is the output frame: the accumulation replaces the old 2× supersampling.
  renderer.setPixelRatio(1); renderer.setSize(width, height, false);
  // Shader materials that drew display colours straight to the canvas (the sky dome) switch to linear output, since
  // their colour now goes through tone mapping like everything else.
  scene.traverse(o => { if (o.material?.uniforms?.linearOut) o.material.uniforms.linearOut.value = 1; });

  const hdr = { type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.LinearSRGBColorSpace };
  const depthTexture = new T.DepthTexture(width, height); depthTexture.type = T.FloatType;
  const sceneRT = new T.WebGLRenderTarget(width, height, { ...hdr, depthTexture, samples: settings.samples > 1 ? 0 : 4 });
  const floatBlend = renderer.extensions.has('EXT_float_blend') && renderer.extensions.has('EXT_color_buffer_float');
  const accRT = new T.WebGLRenderTarget(width, height, { ...hdr, type: floatBlend ? T.FloatType : T.HalfFloatType, depthBuffer: false });

  // AO at half resolution, from the render's own depth (normals rebuilt from depth: no second scene pass). The pass is
  // built with its own G-buffer first and then pointed at ours: given a depth texture up front, three r186 fails.
  const gtao = new GTAOPass(scene, camera, Math.round(width / 2), Math.round(height / 2), undefined, {
    radius: options.ao?.radius ?? .6, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 12, screenSpaceRadius: false,
  });
  gtao.setGBuffer(depthTexture);
  gtao.output = GTAOPass.OUTPUT.Off;
  const bloom = new UnrealBloomPass(new T.Vector2(width, height), options.bloom?.strength ?? .32, options.bloom?.radius ?? .55, options.bloom?.threshold ?? .95);

  const acc = fullscreen(accumulateFragment, {
    tColor: { value: sceneRT.texture }, tAO: { value: gtao.pdRenderTarget.texture }, tDepth: { value: depthTexture },
    debugAO: { value: 0 }, weight: { value: 1 }, aoIntensity: { value: settings.aoIntensity }, near: { value: camera.near }, far: { value: camera.far },
    focus: { value: 10 }, blurScale: { value: 0 }, fillScale: { value: 0 }, farBlur: { value: 0 }, taps: { value: 8 }, angle: { value: 0 }, texel: { value: new T.Vector2(1 / width, 1 / height) },
  }, T.CustomBlending);
  const finish = fullscreen(finishFragment, {
    tAcc: { value: accRT.texture }, exposure: { value: 1 }, grain: { value: settings.grain }, aberration: { value: settings.aberration }, seed: { value: 0 },
    saturation: { value: settings.saturation }, contrast: { value: settings.contrast }, resolution: { value: new T.Vector2(width, height) },
    lift: { value: new T.Vector3(0, 0, 0) }, gain: { value: new T.Vector3(1, 1, 1) },
  });

  const shafts = fullscreen(shaftsFragment, {
    tDepth: { value: depthTexture }, tShadow: { value: null }, invProj: { value: new T.Matrix4() }, camWorld: { value: new T.Matrix4() }, shadowMatrix: { value: new T.Matrix4() },
    camPos: { value: new T.Vector3() }, sunDir: { value: new T.Vector3() }, sunColor: { value: new T.Color() },
    density: { value: .005 }, g: { value: .6 }, maxDist: { value: 60 }, minDist: { value: 0 }, seed: { value: 0 }, hasShadow: { value: 0 },
    shaftSteps: { value: settings.shaftSteps },
  }, T.CustomBlending);
  /** The air's glow, from the render just drawn (its depth, camera and shadow map), added once into the frame. */
  function drawShafts(seed) {
    const u = shafts.uniforms, map = sun.shadow?.map?.depthTexture ?? null;
    u.tShadow.value = map; u.hasShadow.value = map && sun.castShadow ? 1 : 0;
    u.invProj.value.copy(camera.projectionMatrixInverse); u.camWorld.value.copy(camera.matrixWorld); u.camPos.value.setFromMatrixPosition(camera.matrixWorld);
    u.shadowMatrix.value.copy(sun.shadow.matrix); u.sunDir.value.subVectors(sun.position, sun.target.position).normalize();
    u.sunColor.value.copy(sun.color).multiplyScalar(sun.intensity * settings.shafts);
    u.density.value = settings.shaftDensity; u.g.value = settings.shaftG; u.maxDist.value = settings.shaftDistance; u.minDist.value = Math.max(0, settings.shaftStart ?? 0); u.seed.value = seed % 61;
    u.shaftSteps.value = Math.round(settings.shaftSteps ?? 40);
    shafts.draw(renderer, accRT);
  }

  const right = new T.Vector3(), up = new T.Vector3(), sunOffset = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), sunHome = new T.Vector3();
  let plan = samplePlan(settings.samples), planSize = settings.samples;

  /**
   * poseAt(dt) poses the whole scene and the camera at the frame's time + dt seconds, and may return
   * { focus (world units from the camera), fstop }. Draws the finished frame onto the renderer's canvas.
   */
  function render(poseAt, { seed = 0 } = {}) {
    if (planSize !== settings.samples) { plan = samplePlan(settings.samples); planSize = settings.samples; }
    const n = plan.length, shutterSeconds = settings.shutter / settings.fps;
    const clearColor = renderer.getClearColor(new T.Color()), clearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false); renderer.setClearColor(clearColor, clearAlpha);
    for (let i = 0; i < n; i++) {
      const s = plan[i];
      const lens = poseAt(n > 1 ? s.time * shutterSeconds : 0) ?? {};
      camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
      const fstop = lens.fstop ?? settings.fstop, focus = Math.max(.2, lens.focus ?? 10);
      const dofRadius = apertureRadius(camera.fov, fstop) * settings.lensScale;
      const radius = n > 1 ? dofRadius : 0;
      // the lens: move the camera across the aperture and shear the frustum so the focus plane stays put
      right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
      const dx = s.lens[0] * radius, dy = s.lens[1] * radius;
      camera.position.addScaledVector(right, dx).addScaledVector(up, dy); camera.updateMatrixWorld(true);
      shearProjection(camera.projectionMatrix.elements, dx, dy, focus, n > 1 ? s.px * 2 / width : 0, n > 1 ? s.py * 2 / height : 0);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      // the sun: a point on its disc
      const jitterSun = sun && n > 1 && settings.sunAngle > 0;
      if (jitterSun) {
        sunHome.copy(sun.position); sunOffset.subVectors(sun.position, sun.target.position); const len = sunOffset.length(); sunOffset.divideScalar(len);
        e1.set(0, 1, 0).cross(sunOffset); if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0); e1.normalize(); e2.crossVectors(sunOffset, e1);
        sunOffset.addScaledVector(e1, s.sun[0] * settings.sunAngle).addScaledVector(e2, s.sun[1] * settings.sunAngle).normalize();
        sun.position.copy(sun.target.position).addScaledVector(sunOffset, len); sun.updateMatrixWorld();
      }
      renderer.setRenderTarget(sceneRT); renderer.clear(); renderer.render(scene, camera);
      if (jitterSun) sun.position.copy(sunHome); // a film that sets its sun once must not see it wander
      const useAO = settings.aoIntensity > .001 || (settings.debugAO ?? 0) > .5;
      if (useAO) gtao.render(renderer, null, sceneRT);
      acc.uniforms.weight.value = 1 / n; acc.uniforms.aoIntensity.value = useAO ? settings.aoIntensity : 0; acc.uniforms.debugAO.value = settings.debugAO ?? 0; acc.uniforms.near.value = camera.near; acc.uniforms.far.value = camera.far;
      acc.uniforms.focus.value = focus; acc.uniforms.blurScale.value = dofRadius * camera.projectionMatrix.elements[5] * height;
      // settings.lensFill (0.5 unless a film or a look says otherwise): how far each render is blurred toward its
      // neighbours across the lens; nearer 1 the copies of a busy background (leaves) melt into one soft blur
      acc.uniforms.fillScale.value = n > 1 ? (settings.lensFill ?? .5) / Math.sqrt(n) : (dofRadius > 0 ? .45 : 0); acc.uniforms.angle.value = i * 1.618;
      acc.uniforms.farBlur.value = dofRadius > 0 ? (settings.farBlur ?? 0) * height / 1080 : 0; acc.uniforms.taps.value = n > 1 ? 8 : Math.min(32, Math.max(8, Math.round(settings.lensTaps ?? 8)));
      acc.draw(renderer, accRT);
      if (i === n - 1 && sun && settings.shafts > 0) drawShafts(seed);
    }
    camera.updateProjectionMatrix();
    bloom.render(renderer, null, accRT, 0, false);
    for (const k of ['grain', 'aberration', 'saturation', 'contrast']) finish.uniforms[k].value = settings[k];
    finish.uniforms.lift.value.fromArray(settings.lift ?? [0, 0, 0]); finish.uniforms.gain.value.fromArray(settings.gain ?? [1, 1, 1]);
    finish.uniforms.exposure.value = renderer.toneMappingExposure; finish.uniforms.seed.value = seed % 97;
    finish.draw(renderer, null);
  }

  return { render, settings, bloom, gtao };
}
