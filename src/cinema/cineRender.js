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
// One render a frame (Theater Mode's presets) cannot average anything, so what the average gave is drawn another way,
// each opted into with a setting:
//   settings.lensGather  the depth of field as a gather blur at half size, in two passes (GATHER below), instead of the
//                        fill's eight taps. ON BY DEFAULT, for the export's sixteen renders too (2026-12-09): with the
//                        eight taps a close-up's background in a rendered video was sixteen offset copies of itself, a
//                        grid with streaks ("like tainted glass", the user on Broken Blocks episode 1, clip 4 at 0:06),
//                        where Theater Mode drew it smooth. Measured on that frame: the same sharp subject, a smooth
//                        background, no slower (2.3 s a frame against 2.7). A film may still ask for the old fill with
//                        cine: { lensGather: false } (or ?cine.lensGather=0).
//   settings.grainMax    the most film grain a frame may carry (a look's grain is made for a 1080p video)
//   settings.shadowFit   read by the look rig (cineLook.js): the key's shadow map fitted to the shot
//   softShadowKernel()   the shadow filter: sixteen taps on a fixed disc where a light's shadow.radius is negative
//   cine.still(...)      the same frame drawn again with the export's renders, a few at a time (a paused frame)
//
//   const cine = createCineRenderer({ renderer, scene, camera, sun, width, height, samples: 16 });
//   cine.render(dt => { poseEverythingAt(t + dt); return { focus, fstop }; }, { seed: t });
import * as T from 'three';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { samplePlan, apertureRadius, shearProjection } from './cineLens.js';
import { bloomThreshold, bloomStrength, medianOf, passedOf } from './cineBloom.js';

const quadVertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

// One render, with its ambient occlusion, added into the accumulator at weight 1/N. Pixels the lens blurs by more than
// the gaps between N lens samples are pre-blurred by about that gap, so a strong blur reads as a blur, not as N copies.
const accumulateFragment = `
uniform sampler2D tColor; uniform sampler2D tAO; uniform sampler2D tDepth;
uniform float debugAO, weight, aoIntensity, near, far, focus, blurScale, fillScale, angle, farBlur;
uniform vec2 blurRange;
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
  fill += farBlur * smoothstep(blurRange.x, blurRange.y, depth);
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

// The depth of field of a frame drawn with one render or a few (settings.lensGather). The per-render fill above is 8-32
// taps on a spiral over a radius of up to 37 pixels: one of sixteen renders can be that coarse, the only one cannot (the
// background came out as 28 copies of itself, "like look through a semi transparent glass": the user, 2026-11-26).
// Here the picture is taken to half size with each pixel's blur radius beside it (GATHER_PRE), blurred there twice
// (GATHER_BLUR: a disc of up to 32 taps, then a disc 0.3 as wide of up to 16 that fills the gaps between the first's
// taps: 512 taps in effect, each a bilinear read; 48 and 24, and 64 and 32, measured no smoother), and laid back over the sharp picture where a pixel is out of focus
// (GATHER_MIX). A tap counts only if its own blur reaches the pixel and it lies on the pixel's side of the focus: the
// sharp subject is not smeared outward into the background, and the background is not pulled over the subject. What is
// in front of the focus is blurred inside its own outline only (its outline stays firm, as it did).
const GATHER_COC = `
uniform sampler2D tDepth;
uniform float near, far, focus, blurScale, fillScale, farBlur;
uniform vec2 blurRange;
float viewDepth(float d) { float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
// the radius in pixels a pixel is blurred by (the fill's own amount), negative in front of the focus
float cocAt(vec2 uv) {
  float depth = viewDepth(texture2D(tDepth, uv).x);
  float fill = blurScale * abs(1.0 / depth - 1.0 / focus) * fillScale + farBlur * smoothstep(blurRange.x, blurRange.y, depth);
  return min(fill, 24.0 + farBlur) * (depth < focus ? -1.0 : 1.0);
}`;
// Half size: the four pixels under each one, weighted toward the blurred ones (a pixel on the subject's outline becomes
// background, in the background's colour) and away from a single burning pixel (an ember would sparkle); the lit air is
// added here, before the blur, so its ray-march noise is blurred with the background it lies in.
const GATHER_PRE = `
uniform sampler2D tColor; uniform sampler2D tShaft; uniform float shaftK; uniform vec2 texel;
${GATHER_COC}
varying vec2 vUv;
void main() {
  vec3 sum = vec3(0.0); float wsum = 0.0, coc = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + (vec2(float(i - (i / 2) * 2), float(i / 2)) - 0.5) * texel;
    vec3 c = texture2D(tColor, uv).rgb + texture2D(tShaft, uv).rgb * shaftK;
    float k = cocAt(uv), w = max(abs(k), 0.25) / (1.0 + 0.5 * max(c.r, max(c.g, c.b)));
    sum += c * w; wsum += w;
    if (abs(k) > abs(coc)) coc = k;
  }
  gl_FragColor = vec4(sum / wsum, coc);
}`;
const GATHER_BLUR = `
uniform sampler2D tHalf; uniform vec2 texelH; uniform float scale, phase; uniform int taps;
varying vec2 vUv;
void main() {
  vec4 c0 = texture2D(tHalf, vUv);
  float r = abs(c0.a) * scale;                               // this pixel's blur radius, in pixels of the full picture
  if (r < 0.5) { gl_FragColor = c0; return; }
  float side = c0.a < 0.0 ? -1.0 : 1.0, n = clamp(4.0 + r * r * 0.5, 6.0, float(taps)); // a small blur needs few taps
  vec3 sum = c0.rgb; float wsum = 1.0;
  for (int k = 0; k < 64; k++) {
    if (float(k) >= n) break;
    float d = r * sqrt((float(k) + 0.5) / n), a = float(k) * 2.39996323 + phase;
    vec4 s = texture2D(tHalf, vUv + vec2(cos(a), sin(a)) * (d * 0.5) * texelH);
    float w = clamp((abs(s.a) - d) * 0.5 + 1.0, 0.0, 1.0) * step(0.0, s.a * side);
    sum += s.rgb * w; wsum += w;
  }
  gl_FragColor = vec4(sum / wsum, c0.a);
}`;
// The sharp picture with the blurred one laid over what is out of focus, its ambient occlusion, added into the
// accumulator. An out-of-focus pixel beside a sharp one may be the subject's anti-aliased edge (the multisample resolve
// mixed the subject into it): blurred whole, the outline would be left in steps; left sharp, a ring of sharp background
// one pixel wide would run round the subject (the first build did that: specks along a helmet's outline). So the share
// of it that is the subject is found from its colour (where it lies between the sharp neighbour and the background two
// pixels the other way) and kept, and the rest is the blur. Of the four half-size pixels round a pixel only those
// blurred on its side of the focus are read (a sharp one holds the subject's own colour: a fringe along its outline).
const GATHER_MIX = `
uniform sampler2D tColor; uniform sampler2D tShaft; uniform sampler2D tDof; uniform sampler2D tAO;
uniform float shaftK, weight, aoIntensity, debugAO; uniform vec2 texel, texelH;
${GATHER_COC}
varying vec2 vUv;
void main() {
  vec3 raw = texture2D(tColor, vUv).rgb, c = raw + texture2D(tShaft, vUv).rgb * shaftK;
  float k = cocAt(vUv), blur = abs(k), a = 0.0;
  if (blur > 0.6) {
    float kr = abs(cocAt(vUv + vec2(texel.x, 0.0))), kl = abs(cocAt(vUv - vec2(texel.x, 0.0))), ku = abs(cocAt(vUv + vec2(0.0, texel.y))), kd = abs(cocAt(vUv - vec2(0.0, texel.y)));
    float m = min(min(kr, kl), min(ku, kd));
    vec2 p = vUv / texelH - 0.5, f = fract(p), base = (floor(p) + 0.5) * texelH;
    float side = k < 0.0 ? -1.0 : 1.0, ws = 0.0;
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 o = vec2(float(i - (i / 2) * 2), float(i / 2));
      vec4 s = texture2D(tDof, base + o * texelH);
      float w = mix(1.0 - f.x, f.x, o.x) * mix(1.0 - f.y, f.y, o.y) * smoothstep(0.0, 0.6, s.a * side);
      sum += s.rgb * w; ws += w;
    }
    a = smoothstep(0.6, 2.0, blur) * smoothstep(0.0, 0.05, ws);
    c = mix(c, sum / max(ws, 1e-5), a);
    if (m < 0.6) {
      vec2 toSharp = m == kr ? vec2(texel.x, 0.0) : m == kl ? vec2(-texel.x, 0.0) : m == ku ? vec2(0.0, texel.y) : vec2(0.0, -texel.y);
      vec3 subj = texture2D(tColor, vUv + toSharp).rgb, bgnd = texture2D(tColor, vUv - 2.0 * toSharp).rgb, span = subj - bgnd;
      float cover = abs(cocAt(vUv - 2.0 * toSharp)) < 0.6 ? 1.0 : clamp(dot(raw - bgnd, span) / max(dot(span, span), 1e-4), 0.0, 1.0);
      c = mix(c, cover < 1.0 ? subj : raw, cover);
    }
  }
  float ao = texture2D(tAO, vUv).r;
  c *= mix(1.0, ao, aoIntensity * (1.0 - 0.75 * a)); // occlusion is drawn from the sharp depth: what is blurred keeps a quarter of it
  if (debugAO > 0.5) c = vec3(ao * 0.4);
  gl_FragColor = vec4(c * weight, 1.0);
}`;

/**
 * The shadow filter for a frame drawn with one render: three's own (r186) reads five taps on a disc that is turned by
 * a noise value at every pixel, which sixteen renders with the sun moved average away and one render shows as a
 * dither pattern along every shadow edge. After this call a light whose shadow.radius is NEGATIVE is filtered with
 * sixteen taps on a fixed disc of that radius (in shadow texels) instead: a smooth edge, the same on every frame. A
 * light with a positive radius is filtered as before, so nothing changes until a radius is made negative (the look
 * rig does it under settings.shadowFit). Call it before the first frame is drawn (programs compiled earlier keep the
 * old filter); Theater Mode does. Returns false when three's shader no longer has the lines it replaces.
 */
export function softShadowKernel() {
  const chunk = T.ShaderChunk.shadowmap_pars_fragment;
  if (chunk.includes('cineK')) return true;
  const stock = /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \) \* radius, shadowCoord\.z \) \) \+[\s\S]*?\) \* 0\.2;/;
  const found = chunk.match(stock);
  if (!found) { console.warn('cineRender softShadowKernel: three.js has changed its shadow filter; shadows keep its own'); return false; }
  T.ShaderChunk.shadowmap_pars_fragment = chunk.replace(stock, () => `if ( shadowRadius < 0.0 ) {
					shadow = 0.0;
					for ( int cineK = 0; cineK < 16; cineK ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( cineK, 16, 0.0 ) * radius, shadowCoord.z ) );
					shadow *= 0.0625;
				} else {
					${found[0]}
				}`);
  return true;
}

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

// The frame's luminance in blocks (cineBloom.js): each output pixel is the mean of 8x8 taps of its block of the accumulated HDR frame,
// a spark clamped at 16, read back as a median to set the bloom's threshold.
const lumaBlocksFragment = `
uniform sampler2D tAcc; uniform vec2 blockPx;
void main() {
  vec2 o = floor(gl_FragCoord.xy) * blockPx; float sum = 0.0;
  for (int j = 0; j < 8; j++) for (int i = 0; i < 8; i++) {
    vec3 c = texelFetch(tAcc, ivec2(o + (vec2(float(i), float(j)) + 0.5) * blockPx / 8.0), 0).rgb;
    sum += min(dot(c, vec3(0.2126, 0.7152, 0.0722)), 16.0);
  }
  gl_FragColor = vec4(sum / 64.0, 0.0, 0.0, 1.0);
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
    lensGather: options.lensGather ?? true, // the depth of field as the gather blur in every render (above)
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
    blurRange: { value: new T.Vector2() },
  }, T.CustomBlending);
  const finish = fullscreen(finishFragment, {
    tAcc: { value: accRT.texture }, exposure: { value: 1 }, grain: { value: settings.grain }, aberration: { value: settings.aberration }, seed: { value: 0 },
    saturation: { value: settings.saturation }, contrast: { value: settings.contrast }, resolution: { value: new T.Vector2(width, height) },
    lift: { value: new T.Vector3(0, 0, 0) }, gain: { value: new T.Vector3(1, 1, 1) },
  });

  // the bloom's threshold follows the frame (cineBloom.js): a small float target of block lumas, read back once a frame
  const BX = 48, BY = 27, canMeasure = renderer.extensions.has('EXT_color_buffer_float') && settings.bloomAdaptive !== 0;
  const lumaRT = canMeasure ? new T.WebGLRenderTarget(BX, BY, { type: T.FloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }) : null;
  const lumaBlocks = canMeasure ? fullscreen(lumaBlocksFragment, { tAcc: { value: accRT.texture }, blockPx: { value: new T.Vector2(width / BX, height / BY) } }) : null;
  const lumaBuf = new Float32Array(BX * BY * 4);
  /** The block luminances of the accumulated frame (HDR, before exposure); none where the GPU cannot read a float target. */
  function frameBlocks() {
    if (!lumaRT) return [];
    lumaBlocks.draw(renderer, lumaRT); renderer.readRenderTargetPixels(lumaRT, 0, 0, BX, BY, lumaBuf);
    return Array.from({ length: BX * BY }, (_, i) => lumaBuf[i * 4]);
  }
  const shafts = fullscreen(shaftsFragment, {
    tDepth: { value: depthTexture }, tShadow: { value: null }, invProj: { value: new T.Matrix4() }, camWorld: { value: new T.Matrix4() }, shadowMatrix: { value: new T.Matrix4() },
    camPos: { value: new T.Vector3() }, sunDir: { value: new T.Vector3() }, sunColor: { value: new T.Color() },
    density: { value: .005 }, g: { value: .6 }, maxDist: { value: 60 }, minDist: { value: 0 }, seed: { value: 0 }, hasShadow: { value: 0 },
    shaftSteps: { value: settings.shaftSteps },
  }, T.CustomBlending);
  /** The air's glow, from the render just drawn (its depth, camera and shadow map), added once into the frame. */
  function drawShafts(seed, target = accRT) {
    const u = shafts.uniforms, map = sun.shadow?.map?.depthTexture ?? null;
    u.tShadow.value = map; u.hasShadow.value = map && sun.castShadow ? 1 : 0;
    u.invProj.value.copy(camera.projectionMatrixInverse); u.camWorld.value.copy(camera.matrixWorld); u.camPos.value.setFromMatrixPosition(camera.matrixWorld);
    u.shadowMatrix.value.copy(sun.shadow.matrix); u.sunDir.value.subVectors(sun.position, sun.target.position).normalize();
    u.sunColor.value.copy(sun.color).multiplyScalar(sun.intensity * settings.shafts);
    u.density.value = settings.shaftDensity; u.g.value = settings.shaftG; u.maxDist.value = settings.shaftDistance; u.minDist.value = Math.max(0, settings.shaftStart ?? 0); u.seed.value = seed % 61;
    u.shaftSteps.value = Math.round(settings.shaftSteps ?? 40);
    shafts.draw(renderer, target);
  }

  // The gather blur's passes and targets (settings.lensGather), made the first time a frame asks for them.
  let G = null;
  function gatherPasses() {
    if (G) return G;
    const hw = Math.ceil(width / 2), hh = Math.ceil(height / 2), half = () => new T.WebGLRenderTarget(hw, hh, { ...hdr, depthBuffer: false });
    const coc = { tDepth: { value: depthTexture }, near: { value: camera.near }, far: { value: camera.far }, focus: { value: 10 }, blurScale: { value: 0 }, fillScale: { value: 0 }, farBlur: { value: 0 }, blurRange: { value: new T.Vector2() } };
    const shaftRT = new T.WebGLRenderTarget(width, height, { ...hdr, depthBuffer: false }), shaftK = { value: 0 }, texel = { value: new T.Vector2(1 / width, 1 / height) }, texelH = { value: new T.Vector2(1 / hw, 1 / hh) };
    G = {
      coc, shaftRT, shaftK, a: half(), b: half(),
      pre: fullscreen(GATHER_PRE, { ...coc, tColor: { value: sceneRT.texture }, tShaft: { value: shaftRT.texture }, shaftK, texel }),
      blur: fullscreen(GATHER_BLUR, { tHalf: { value: null }, texelH, scale: { value: 1 }, phase: { value: 0 }, taps: { value: 48 } }),
      mix: fullscreen(GATHER_MIX, { ...coc, tColor: { value: sceneRT.texture }, tShaft: { value: shaftRT.texture }, tDof: { value: null }, tAO: { value: gtao.pdRenderTarget.texture }, shaftK, weight: { value: 1 }, aoIntensity: { value: 0 }, debugAO: { value: 0 }, texel, texelH }, T.CustomBlending),
    };
    return G;
  }

  const right = new T.Vector3(), up = new T.Vector3(), sunOffset = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), sunHome = new T.Vector3();
  let plan = samplePlan(settings.samples), planSize = settings.samples;

  function clearTarget(target) {
    const clearColor = renderer.getClearColor(new T.Color()), clearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false); renderer.setClearColor(clearColor, clearAlpha);
  }
  /** Render i of the plan, added into the accumulator. gather: the depth of field as the gather blur (settings.lensGather). */
  function drawSample(plan, i, poseAt, seed, gather, lensOnly = false) {
    const n = plan.length, shutterSeconds = settings.shutter / settings.fps;
    {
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
      const useAO = !lensOnly && (settings.aoIntensity > .001 || (settings.debugAO ?? 0) > .5);
      if (useAO) gtao.render(renderer, null, sceneRT);
      acc.uniforms.weight.value = 1 / n; acc.uniforms.aoIntensity.value = useAO ? settings.aoIntensity : 0; acc.uniforms.debugAO.value = settings.debugAO ?? 0; acc.uniforms.near.value = camera.near; acc.uniforms.far.value = camera.far;
      acc.uniforms.focus.value = focus; acc.uniforms.blurScale.value = dofRadius * camera.projectionMatrix.elements[5] * height;
      // settings.lensFill (0.5 unless a film or a look says otherwise): how far each render is blurred toward its
      // neighbours across the lens; nearer 1 the copies of a busy background (leaves) melt into one soft blur
      acc.uniforms.fillScale.value = n > 1 ? (settings.lensFill ?? .5) / Math.sqrt(n) : (dofRadius > 0 ? .45 : 0); acc.uniforms.angle.value = i * 1.618;
      acc.uniforms.farBlur.value = dofRadius > 0 ? (lens.backgroundBlur?.radius ?? settings.farBlur ?? 0) * height / 1080 : 0;
      acc.uniforms.blurRange.value.set(lens.backgroundBlur?.start ?? focus * 1.6, lens.backgroundBlur?.end ?? focus * 3.2);
      acc.uniforms.taps.value = n > 1 ? 8 : Math.min(32, Math.max(8, Math.round(settings.lensTaps ?? 8)));
      const air = !lensOnly && i === n - 1 && sun && settings.shafts > 0;
      if (gather && dofRadius > 0) {
        // the same amounts as the fill, drawn as the gather blur; the lit air goes in before the blur
        const g = gatherPasses(), u = g.coc, taps = settings.gatherTaps ?? [32, 16];
        u.near.value = camera.near; u.far.value = camera.far; u.focus.value = focus; u.blurScale.value = acc.uniforms.blurScale.value; u.fillScale.value = acc.uniforms.fillScale.value; u.farBlur.value = acc.uniforms.farBlur.value;
        u.blurRange.value.copy(acc.uniforms.blurRange.value);
        clearTarget(g.shaftRT); if (air) drawShafts(seed, g.shaftRT);
        g.shaftK.value = air ? n : 0; // the air is drawn once a frame, with the last render: it is weighed in with that render's 1/n
        g.pre.draw(renderer, g.a);
        const b = g.blur.uniforms;
        b.tHalf.value = g.a.texture; b.scale.value = 1; b.phase.value = i * 1.618; b.taps.value = Math.min(64, Math.max(8, taps[0])); g.blur.draw(renderer, g.b);
        b.tHalf.value = g.b.texture; b.scale.value = .3; b.phase.value = 1.1 + i * 1.618; b.taps.value = Math.min(64, Math.max(6, taps[1])); g.blur.draw(renderer, g.a);
        const m = g.mix.uniforms;
        m.tDof.value = g.a.texture; m.weight.value = 1 / n; m.aoIntensity.value = acc.uniforms.aoIntensity.value; m.debugAO.value = acc.uniforms.debugAO.value;
        g.mix.draw(renderer, accRT);
        return;
      }
      acc.draw(renderer, accRT);
      if (air) drawShafts(seed);
    }
  }
  /** Bloom, exposure, tone mapping, the grade and grain: the accumulated frame onto the renderer's canvas. */
  function present(seed, lensOnly = false) {
    if (!lensOnly) {   // (the threshold relative to the frame's median and the glow's energy capped: cineBloom.js; the look's own are put back after)
      const own = bloom.threshold, ownStrength = bloom.strength, blocks = frameBlocks(); settings.frameMedian = medianOf(blocks);
      bloom.threshold = bloomThreshold(own, settings.frameMedian); settings.bloomPassed = passedOf(blocks, bloom.threshold); bloom.strength = bloomStrength(ownStrength, settings.bloomPassed, settings.frameMedian);
      try { bloom.render(renderer, null, accRT, 0, false); } finally { bloom.threshold = own; bloom.strength = ownStrength; }
    }
    for (const k of ['grain', 'aberration', 'saturation', 'contrast']) finish.uniforms[k].value = settings[k];
    if (lensOnly) {
      finish.uniforms.grain.value = finish.uniforms.aberration.value = 0;
      finish.uniforms.saturation.value = finish.uniforms.contrast.value = 1;
    } else if (settings.grainMax !== undefined) finish.uniforms.grain.value = Math.min(settings.grain, settings.grainMax);
    finish.uniforms.lift.value.fromArray(settings.lift ?? [0, 0, 0]); finish.uniforms.gain.value.fromArray(settings.gain ?? [1, 1, 1]);
    finish.uniforms.exposure.value = renderer.toneMappingExposure; finish.uniforms.seed.value = seed % 97;
    finish.draw(renderer, null);
  }

  /**
   * poseAt(dt) poses the whole scene and the camera at the frame's time + dt seconds, and may return
   * { focus (world units from the camera), fstop }. Draws the finished frame onto the renderer's canvas.
   */
  function render(poseAt, { seed = 0, lensOnly = false } = {}) {
    const samples = lensOnly ? 1 : settings.samples;
    if (planSize !== samples) { plan = samplePlan(samples); planSize = samples; }
    const n = plan.length;
    clearTarget(accRT);
    for (let i = 0; i < n; i++) drawSample(plan, i, poseAt, seed, lensOnly || !!settings.lensGather, lensOnly);
    camera.updateProjectionMatrix();
    present(seed, lensOnly);
  }

  /**
   * The same frame as render() would draw it with `samples` renders (16: the export's), a few renders at a time, so a
   * page stays live while a paused frame is refined (Theater Mode): const s = cine.still(poseAt, { seed });
   * each s.step(count) draws up to `count` more renders and returns true once the frame is finished and on the canvas
   * (until then the canvas keeps what it showed). The export's own depth of field unless gather: true, which blurs each
   * render with the gather blur instead of the fill's eight taps (a smoother background than the export's own).
   * Nothing else may be drawn with this renderer between two steps: start again instead.
   */
  function still(poseAt, { seed = 0, samples = 16, gather = false } = {}) {
    const stillPlan = samplePlan(samples); let i = 0, shown = false;
    clearTarget(accRT);
    return {
      samples: stillPlan.length, get drawn() { return i; }, get done() { return shown; },
      step(count = 1) {
        for (; count > 0 && i < stillPlan.length; count--, i++) drawSample(stillPlan, i, poseAt, seed, gather);
        camera.updateProjectionMatrix();
        if (i >= stillPlan.length && !shown) { present(seed); shown = true; }
        return shown;
      },
    };
  }

  return { render, still, settings, bloom, gtao };
}
