// The shader's own GLSL. Every name of ours starts with `op`, so it can live inside the game's patched materials.
//
// Published techniques used here, written afresh: soft shadows from a cubic B-spline in four hardware-filtered reads
// (Sigg and Hadwiger, "Fast Third-Order Texture Filtering", GPU Gems 2); GGX highlights (Walter et al. 2007) with
// Schlick's Fresnel; edge smoothing after Timothy Lottes's FXAA; a highlight roll-off after Khronos's PBR Neutral tone
// mapper, chosen because it leaves colours below it exactly as they are; screen-space reflections by marching the depth
// buffer (McGuire and Mara 2014); parallax occlusion mapping (Tatarchuk 2006).
import { LAMP_RANGE } from './voxelLight.js';

/** The colours of the hour and the sky in any direction: the one source of the sky, the haze and every reflection. */
export const SKY = /* glsl */`
uniform vec3 opZenith, opHorizon, opGlow, opSun, opDirect, opLight, opEye;
uniform float opTime, opWet, opRain, opDay;
vec3 opSky(vec3 d) {
  float up = max(d.y, 0.0), s = max(dot(d, opSun), 0.0), s2 = s * s, s4 = s2 * s2, s16 = s4 * s4 * s4 * s4;
  vec3 c = mix(opZenith, opHorizon, exp2(-up * 5.2));
  return c + opGlow * ((s2 * 0.10 + s4 * 0.34) * exp2(-up * 5.0) + s16 * 0.36 + s16 * s16 * s16 * s16 * 0.55);
}
`;

/** Clouds as one drifting layer: how thick at a point of it. */
export const CLOUDS = /* glsl */`
uniform sampler2D opNoise;
uniform vec4 opCloud; // the drift, how thick the noise must be to show, the height of the layer
float opCloudAt(vec2 p) {
  return texture2D(opNoise, p).r * 0.62 + texture2D(opNoise, p * 3.3 + 0.37).g * 0.26 + (texture2D(opNoise, p * 0.29 + 0.11).r - 0.5) * 0.55 + 0.06;
}
float opCloudShade(vec3 p) {
  vec2 at = (p.xz + opLight.xz / max(opLight.y, 0.12) * (opCloud.w - p.y)) * 0.0019 + opCloud.xy;
  float d = texture2D(opNoise, at).r * 0.62 + (texture2D(opNoise, at * 0.29 + 0.11).r - 0.5) * 0.55 + 0.19;
  return 1.0 - 0.46 * smoothstep(opCloud.z + 0.02, opCloud.z + 0.20, d);
}
`;

/** The sun's shadow, smooth at any distance: a cubic filter in four reads, with no noise to crawl. */
export const SHADOW = /* glsl */`
uniform mat4 opShadowMatrix;
uniform vec3 opShadowTexel; // one texel of the map: in the map, in blocks; the softness
// slope: how the depth of the surface itself runs across the map, so that every one of the 16 texels is compared with
// the surface where that texel lies. Without it a thin thing (a layer of snow) loses its shadow or gets a sawtooth.
float opSpline(highp sampler2DShadow map, vec3 at, vec2 slope) {
  float size = 1.0 / opShadowTexel.x;
  vec2 u = at.xy * size - 0.5, i = floor(u), f = u - i, g = 1.0 - f;
  vec2 w0 = g * g * g / 6.0, w3 = f * f * f / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3, p = (i + w1 / a - 0.5) * opShadowTexel.x, q = (i + w3 / b + 1.5) * opShadowTexel.x;
  vec2 zp = (p - at.xy) * slope, zq = (q - at.xy) * slope;
  return (texture(map, vec3(p.x, p.y, at.z + zp.x + zp.y)) * a.x + texture(map, vec3(q.x, p.y, at.z + zq.x + zp.y)) * b.x) * a.y
       + (texture(map, vec3(p.x, q.y, at.z + zp.x + zq.y)) * a.x + texture(map, vec3(q.x, q.y, at.z + zq.x + zq.y)) * b.x) * b.y;
}
// far: what to answer past the edge of the map
float opShadowAt(highp sampler2DShadow map, vec3 p, vec3 n, float slant, float far) {
  #ifdef OP_LEAF
    vec2 slope = vec2(0.0); float off = 1.3 + 2.6 * slant; // a leaf's normal is not its face's: pushed off instead
  #else
    vec3 X = vec3(opShadowMatrix[0].x, opShadowMatrix[1].x, opShadowMatrix[2].x), Y = vec3(opShadowMatrix[0].y, opShadowMatrix[1].y, opShadowMatrix[2].y), Z = vec3(opShadowMatrix[0].z, opShadowMatrix[1].z, opShadowMatrix[2].z);
    float k = length(Z) / length(X), nz = dot(n, Z); vec2 slope = -vec2(dot(n, X), dot(n, Y)) / (abs(nz) < 1e-9 ? 1e-9 : nz) * k * k; float steep = length(slope) / k; slope *= min(1.0, 6.0 / max(steep, 1e-4)); float off = 0.45 + 0.5 * slant;
  #endif
  vec3 at = (opShadowMatrix * vec4(p + n * opShadowTexel.y * off, 1.0)).xyz;
  vec2 e = abs(at.xy - 0.5) * 2.0; float edge = smoothstep(0.88, 0.99, max(e.x, e.y));
  if (edge >= 1.0 || at.z >= 1.0) return far;
  at.z -= 0.00008 + (abs(slope.x) + abs(slope.y)) * opShadowTexel.x * 0.55;
  return mix(opSpline(map, at, slope), far, edge);
}
`;

/** The light worked out in blocks (voxelLight.js). */
export const VOLUME = /* glsl */`
uniform highp sampler3D opSkyVol, opLampVol, opLampDir;
uniform vec4 opVol; // the square's corner, 1 / its side, and whether it holds any lamp
vec3 opVolAt(vec3 p) { return vec3((p.xz - opVol.xy) * opVol.z, p.y / 64.0); }
float opVolIn(vec3 w) { vec2 e = abs(w.xy - 0.5); return 1.0 - smoothstep(0.42, 0.485, max(e.x, e.y)); }
`;

/** Looks along a mirrored ray in a copy of the picture (WebGL 2: its depth is read as it is). x, y: where; z: how sure. */
const TRACE = /* glsl */`
uniform highp sampler2D opDepth;
uniform vec2 opNearFar;
uniform mat4 opMirrorMatrix; // the eye the copy was made from
float opAway(vec2 uv) { float z = textureLod(opDepth, uv, 0.0).r; return opNearFar.x * opNearFar.y / (opNearFar.y - z * (opNearFar.y - opNearFar.x)); }
// The place in the picture that a mirrored ray meets, and how surely. Behind something nearer (a wader's legs) the ray is followed just past
// its edge, where the same wall is seen; z is -1 where it stays hidden: what is there is not known, but it is not open sky.
// A little past the picture's left or right side the picture's last column is taken: the same wall goes on there, more likely than sky.
vec3 opTrace(vec3 from, vec3 way, float go, int steps) {
  float before = 0.0, side = 0.0, past = 0.0; bool hidden = false;
  for (int i = 0; i < steps; i++) {
    vec4 c = opMirrorMatrix * vec4(from + way * go, 1.0); vec2 s = c.xy / c.w * 0.5 + 0.5; s.x += side; past = abs(s.x - 0.5) - 0.5; if (c.w < 0.1 || past > 0.2 || s.y < 0.0 || s.y > 1.0) return vec3(0.0, 0.0, hidden ? -1.0 : 0.0);
    s.x = clamp(s.x, 0.003, 0.997); float gap = c.w - opAway(s), thick = (go - before) * 1.6 + 0.4; hidden = gap > thick;
    if (hidden) for (int k = 1; k <= 8; k++) {
      float d = 0.03 * float((k + 1) / 2) * (k % 2 == 1 ? 1.0 : -1.0); vec2 q = vec2(s.x + d, s.y); if (q.x < 0.0 || q.x > 1.0) continue;
      float g = c.w - opAway(q); if (g <= thick) { side += d; s = q; gap = g; hidden = false; break; }
    }
    if (gap > 0.0 && !hidden) {
      float lo = before, hi = go; for (int k = 0; k < 4; k++) { float m = (lo + hi) * 0.5; c = opMirrorMatrix * vec4(from + way * m, 1.0); s = c.xy / c.w * 0.5 + 0.5; s.x = clamp(s.x + side, 0.003, 0.997); if (c.w > opAway(s)) hi = m; else lo = m; }
      return vec3(s, smoothstep(0.0, 0.10, s.y) * smoothstep(0.0, 0.04, 1.0 - s.y) * (1.0 - smoothstep(0.08, 0.2, past)));
    }
    before = go; go = go * 1.34 + 0.30;
  }
  return vec3(0.0, 0.0, hidden ? -1.0 : 0.0);
}
`;

const RIPPLE = /* glsl */`
// Rings of raindrops: two grids of drops, each cell's drop in its own time. Returns the slope of the surface.
vec2 opRings(vec2 p, float t) {
  vec2 sum = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = p * (k == 0 ? 1.7 : 2.6) + float(k) * 7.3, c = floor(q); vec3 h = fract(sin(vec3(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)), dot(c, vec2(419.2, 371.9)))) * 43758.5453);
    vec2 d = q - c - 0.3 - 0.4 * h.xy; float r = length(d), age = fract(t * 0.9 + h.z), ring = r - age * 0.42;
    sum += d / max(r, 0.02) * sin(clamp(ring * 34.0, -3.14159, 3.14159)) * (1.0 - age) * smoothstep(0.5, 0.3, r);
  }
  return sum;
}
`;

/** Into the terrain's vertex shader. */
export const TERRAIN_VERTEX_HEAD = 'varying vec3 vOpP;\nvarying vec3 vOpN;\n';
export const WORLD_VERTEX = /* glsl */`
{
  vec4 opW = vec4(transformed, 1.0); vec3 opNw = objectNormal;
  #ifdef USE_BATCHING
    opW = batchingMatrix * opW; opNw = mat3(batchingMatrix) * opNw;
  #endif
  #ifdef USE_INSTANCING
    opW = instanceMatrix * opW; opNw = mat3(instanceMatrix) * opNw;
  #endif
  vOpP = (modelMatrix * opW).xyz; vOpN = mat3(modelMatrix) * opNw;
}
`;

/** Into the terrain's fragment shader, before main. The switches are defines (see materials.js). */
export const TERRAIN_HEAD = /* glsl */`
varying vec3 vOpP;
varying vec3 vOpN;
uniform vec3 opUp, opSide, opDown, opLeast;
uniform highp sampler2D opStuff;
uniform float opRelief, opEmit;
uniform highp vec2 opParallax; // how deep, in blocks, and how far off it stops
float opSunk = 0.0, opSelf = 1.0;
${SKY}${CLOUDS}${SHADOW}${VOLUME}${RIPPLE}
#ifdef OP_MIRROR
uniform sampler2D opCopy;
uniform float opCopied;
${TRACE}
#endif
#ifdef USE_MAP
float opGrey(vec2 uv, vec2 lo, vec2 hi) { return dot(textureLod(map, clamp(uv, lo, hi), 1.0).rgb, vec3(0.30, 0.55, 0.15)); }
#endif
`;

/** Marches the pack's height along the view, so its stones stand out of the wall. Goes in at the page's marker. */
export const PACK_PARALLAX = /* glsl */`
#ifdef OP_PARALLAX
if (!packSprite) {
  vec3 opTo = opEye - vOpP; float opFar = length(opTo); vec3 opV = opTo / opFar;
  float opNv = abs(dot(opV, N)), opFade = 1.0 - smoothstep(opParallax.y * 0.55, opParallax.y, opFar);
  if (opFade > 0.0) {
    vec2 opWay = -vec2(dot(opV, packT), dot(opV, packB)) / max(opNv, 0.34) * opParallax.x * opFade; // held at a slant: a step stays near one texel, so no stripes
    float opSteps = floor(mix(float(OP_PARALLAX), float(OP_PARALLAX) * 0.5, opNv)), opD = 1.0 / opSteps, opAt = 0.0, opH = packHeightAt(packSt), opBefore = opH;
    vec2 opSt = packSt;
    for (int i = 0; i < OP_PARALLAX; i++) {
      if (opAt >= 1.0 - opH || float(i) >= opSteps) break;
      opBefore = opH; opAt += opD; opSt = packSt + opWay * opAt; opH = packHeightAt(opSt);
    }
    float opOver = opAt - (1.0 - opH), opUnder = (1.0 - opBefore) - (opAt - opD), opBack = opAt > 0.0 ? opOver / max(opOver + opUnder, 1e-4) : 0.0;
    float opHit = opAt - opD * clamp(opBack, 0.0, 1.0);
    if (opAt > 0.0) { float lo = opAt - opD, hi = opAt; for (int i = 0; i < 2; i++) { if (opHit >= 1.0 - packHeightAt(packSt + opWay * opHit)) hi = opHit; else lo = opHit; opHit = (lo + hi) * 0.5; } }
    packSt += opWay * opHit;
    opSunk = 1.0 - packHeightAt(packSt);
    #ifdef OP_PACK_SHADE
      // Does a higher stone stand between this point and the sun?
      float opNl = dot(opLight, N);
      if (opNl > 0.02 && opSunk > 0.03) {
        vec2 opSunWay = vec2(dot(opLight, packT), dot(opLight, packB)) / max(opNl, 0.18) * opParallax.x * opSunk; float opHide = 0.0;
        for (int i = 1; i <= OP_PACK_SHADE; i++) { float f = float(i) / float(OP_PACK_SHADE); opHide = max(opHide, (packHeightAt(packSt + opSunWay * f) - (1.0 - opSunk) - opSunk * f) * (1.25 - f)); }
        opSelf = mix(1.0, 1.0 - smoothstep(0.015, 0.16, opHide), opFade);
      }
    #endif
  }
}
#endif
`;

/** The light on a face of the world. Takes diffuseColor and leaves outgoingLight. */
export const TERRAIN_LIGHT = /* glsl */`
vec3 outgoingLight;
{
  vec3 opV = opEye - vOpP; float opFar = length(opV); opV /= opFar;
  vec3 opN0 = normalize(vOpN);
  #ifndef OP_LEAF
    if (!gl_FrontFacing) opN0 = -opN0;
  #endif
  vec3 opN = opN0, opAlbedo = diffuseColor.rgb;
  #ifdef USE_BLOCK_PACK
    vec4 opKind = texelFetch(opStuff, ivec2(vPackUv * blockAtlasGrid), 0); // (its tile read inside the face: packMaterial.js)
  #else
    vec4 opKind = texelFetch(opStuff, ivec2(vMapUv * blockAtlasGrid), 0);
  #endif
  float opSmooth = opKind.r, opMirror = opKind.g, opMetal = opKind.b, opCrack = 1.0, opSunSelf = 1.0;
  bool opPacked = false;
  #ifdef USE_BLOCK_PACK
    if (packHit) {
      opPacked = true; opCrack = packAO; opSunSelf = opSelf;
      if (!packSprite) opN = gl_FrontFacing ? packNormal : -packNormal;
      opSmooth = packSmooth; opMirror = packMetal > 0.5 ? 0.6 : packF0; opMetal = packMetal;
    }
  #endif
  if (vSnowExposure > 0.0) opAlbedo *= opN0.y > 0.5 ? vec3(0.93) : vec3(1.75, 1.55, 1.33);
  #ifdef OP_RELIEF
  // The game's own pictures have no relief: their light and dark is read as high and low, near enough to see it.
  if (!opPacked && vFlame < 0.5) {
    vec2 opDx = dFdx(vMapUv) * blockAtlasSize, opDy = dFdy(vMapUv) * blockAtlasSize; float opWide = max(length(opDx), length(opDy)), opNear = opRelief * (1.0 - smoothstep(0.25, 0.72, opWide * blockAtlasSize.x / (blockAtlasGrid * 64.0) * 0.5 + opWide * 0.5));
    if (opNear > 0.0) {
      vec2 opTile = floor(vMapUv * blockAtlasGrid), opTexel = 1.0 / blockAtlasSize, opLo = opTile / blockAtlasGrid + opTexel, opHi = (opTile + 1.0) / blockAtlasGrid - opTexel;
      float opC = opGrey(vMapUv, opLo, opHi); vec2 opSlope = vec2(opGrey(vMapUv + vec2(opTexel.x * 1.5, 0.0), opLo, opHi) - opC, opGrey(vMapUv + vec2(0.0, opTexel.y * 1.5), opLo, opHi) - opC);
      vec3 opPx = dFdx(vOpP), opPy = dFdy(vOpP); float opDet = opDx.x * opDy.y - opDx.y * opDy.x;
      if (abs(opDet) > 1e-10) {
        vec3 opTu = (opPx * opDy.y - opPy * opDx.y) * sign(opDet), opTv = (opPy * opDx.x - opPx * opDy.x) * sign(opDet);
        opSlope = clamp(opSlope * opNear * 2.7, -0.6, 0.6);
        opN = normalize(opN - normalize(opTu + 1e-9) * opSlope.x - normalize(opTv + 1e-9) * opSlope.y);
      }
    }
  }
  #endif

  // How much sky, and how open the corner is.
  float opSeen = 1.0, opCorner = 1.0, opIn = 0.0; vec2 opToSky = vec2(0.0); vec3 opLampLight = vec3(0.0), opLampTo = vec3(0.0); float opLampOne = 0.0;
  #ifdef OP_VOLUME
  {
    #ifdef OP_LEAF
      vec3 opW = opVolAt(vOpP + opN0 * 0.3 + opV * 0.2);
    #else
      vec3 opW = opVolAt(vOpP + opN0 * 0.5);
    #endif
    opIn = opVolIn(opW);
    if (opIn > 0.0) {
      vec4 opS = texture(opSkyVol, opW); float opAir = max(opS.a, 0.05);
      opSeen = opS.r / opAir; opSeen = mix(1.0, opSeen * opSeen, opIn); opToSky = (opS.gb / opAir * 2.0 - 1.0) * opIn;
      opCorner = mix(1.0, mix(0.42, 1.0, smoothstep(0.12, 0.98, opS.a)), opIn);
      if (opVol.w > 0.5) {
        vec3 opB = texture(opLampVol, opW).rgb / opAir; opLampLight = opB * opB * (${LAMP_RANGE.toFixed(1)} * opIn);
        if (opLampLight.r + opLampLight.g + opLampLight.b > 0.003) { opLampTo = texture(opLampDir, opW).xyz * 2.0 - 1.0; opLampOne = min(length(opLampTo), 1.0); opLampTo /= max(opLampOne, 1e-3); } else opLampLight = vec3(0.0);
      }
    }
  }
  #endif

  // Rain: it darkens what soaks it up, and lies in puddles on what is flat and open to the sky.
  float opPuddle = 0.0;
  #ifdef OP_WET
  if (opWet > 0.002) {
    float opOpen = opWet * smoothstep(0.55, 0.9, opSeen) * (opN0.y > 0.5 ? 1.0 : 0.45), opSoak = opOpen * (1.0 - opMetal) * (1.0 - opSmooth * 0.7);
    #ifndef OP_LEAF
      if (opN0.y > 0.5) { float opHolds = 0.3 + 0.7 * smoothstep(0.07, 0.20, opKind.r), opPool = texture2D(opNoise, vOpP.xz * 0.021).g * 0.7 + texture2D(opNoise, vOpP.xz * 0.09).a * 0.3; opPuddle = opOpen * opHolds * smoothstep(0.50, 0.575, opPool + (1.0 - opCrack) * 0.25);
        opN = normalize(mix(opN, opN0, opPuddle * 0.97));
        if (opPuddle > 0.05 && opRain > 0.05 && opFar < 26.0) { vec2 opRing = opRings(vOpP.xz, opTime) * 0.16 * opPuddle * opRain * (1.0 - opFar / 26.0); opN = normalize(opN + vec3(opRing.x, 0.0, opRing.y)); } }
    #endif
    opAlbedo *= mix(1.0, 0.58, opSoak) * (1.0 - 0.40 * opPuddle); opSmooth = mix(opSmooth, max(opSmooth, opKind.r < 0.12 && !opPacked ? 0.42 : 0.66), opOpen); opSmooth = mix(opSmooth, 0.985, opPuddle); opMirror = mix(opMirror, max(opMirror, 0.045), opOpen);
  }
  #endif

  // The sun, or by night the moon.
  float opNl0 = dot(opN0, opLight), opNl = dot(opN, opLight), opLit = 0.0;
  #ifdef OP_LEAF
    const bool opFaces = true;
  #else
    bool opFaces = opNl0 > 0.0;
  #endif
  if (opFaces) {
    float opPast = smoothstep(0.34, 0.66, opSeen);
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      opLit = opShadowAt(directionalShadowMap[0], vOpP, opN0, 1.0 - max(opNl0, 0.0), opPast);
    #else
      opLit = opPast;
    #endif
    #ifdef OP_CLOUDSHADE
      if (opLit > 0.0) opLit *= opCloudShade(vOpP);
    #endif
    /*op_lit*/
  }
  #ifdef OP_LEAF
    // A leaf is thin: the sun behind it comes through, yellower than the light it throws back.
    float opThrough = max(dot(-opV, opLight), 0.0); opThrough = opThrough * opThrough * opThrough;
    vec3 opSunny = opDirect * opLit * (0.34 + 0.42 * max(opNl, 0.0)) + opDirect * opLit * vec3(0.95, 1.10, 0.42) * (0.10 + 0.95 * opThrough);
    #ifdef OP_GLASS
      if (opKind.a < 0.75) opSunny = opDirect * (opLit * 0.55 * max(opNl, 0.0)); // glass is not a leaf: it does not glow
    #endif
  #else
    vec3 opSunny = opDirect * (opLit * opSunSelf * max(opNl, 0.0) * smoothstep(0.0, 0.07, opNl0));
  #endif

  // The shade: blue from above, the horizon from the side, the lit ground from below; and none of it where no sky is seen.
  vec3 opAmb = (opSide * (1.0 - abs(opN.y)) + opUp * max(opN.y, 0.0) + opDown * max(-opN.y, 0.0)) * opSeen;
  opAmb *= max(0.15, 1.0 + 0.75 * dot(opN.xz, opToSky));
  #ifdef OP_LEAF
    opAmb = (opUp * 0.55 + opSide * 0.40) * opSeen; opCorner = mix(0.62, 1.0, opCorner);
  #endif
  opAmb = (opAmb + opLeast) * (opCorner * opCrack);
  #ifdef OP_LEAF
    vec3 opLamp = opLampLight * 0.8;
  #else
    vec3 opLamp = opLampLight * (mix(0.60, clamp(dot(opN, opLampTo) * 0.85 + 0.27, 0.0, 1.2), opLampOne) * mix(1.0, opCorner * opCrack, 0.75));
  #endif
  opLamp *= 1.0 - 0.92 * min(vBlockEmission, 1.0); // a lamp does not light itself
  outgoingLight = opAlbedo * (1.0 - opMetal * 0.60) * (opSunny + opAmb + opLamp);
  /*op_lamps*/

  // Polished, metal or wet: the sky, the sun and the lamps in it.
  #ifdef OP_GLOSS
  if (opSmooth > 0.27 || opMirror > 0.05) {
    vec3 opR = reflect(-opV, opN); float opNv = max(dot(opN, opV), 0.0), opRough = 1.0 - opSmooth; opRough = max(opRough * opRough, 0.0025);
    float opF = 1.0 - opNv; opF = (opPuddle > 0.0 ? pow(opF, 5.0 - 1.9 * opPuddle) : opF * opF * opF * opF * opF) * (opSmooth * opSmooth);
    vec3 opF0 = mix(vec3(opMirror), opAlbedo, opMetal), opFr = opF0 + (max(vec3(opSmooth), opF0) - opF0) * opF;
    vec3 opEnv = mix(opSky(vec3(opR.x, abs(opR.y), opR.z)), opDown * 1.4 + opUp * 0.25, smoothstep(0.02, -0.22, opR.y)) * smoothstep(0.05, 0.75, opSeen);
    opEnv = mix(opEnv, opAmb * 1.6, clamp(opRough * 1.5, 0.0, 1.0)) + opLampLight * 0.35;
    if (opLampOne > 0.05) opEnv += opLampLight * (pow(max(dot(opR, opLampTo), 0.0), 2.0 + 90.0 * opSmooth * opSmooth) * opLampOne * (1.0 + 5.0 * opSmooth));
    #ifdef OP_MIRROR
      // A floor that shines shows what stands on it, looked for in the last picture drawn.
      if (opCopied > 0.5 && opN0.y > 0.5 && opSmooth > 0.5 && opFar < 70.0) {
        vec3 opM = reflect(-opV, normalize(mix(opN0, opN, 0.35))); opM.y = max(opM.y, 0.02); vec3 opHit = opTrace(vOpP + opN0 * 0.02, opM, 0.30 + opFar * 0.02, OP_MIRROR);
        if (opHit.z > 0.0) opEnv = mix(opEnv, texture2D(opCopy, opHit.xy).rgb, opHit.z * smoothstep(0.50, 0.85, opSmooth) * smoothstep(70.0, 45.0, opFar));
      }
    #endif
    // (gold under a blue sky stays gold: a metal takes the light of what it mirrors and a quarter of its hue; the whole hue made it olive)
    opEnv = mix(opEnv, vec3(dot(opEnv, vec3(0.2126, 0.7152, 0.0722))), 0.75 * opMetal);
    float opHide = opCorner * opCrack * mix(0.55, 1.0, opSmooth);
    outgoingLight += opEnv * opFr * opHide;
    if (opLit > 0.0 && opNl > 0.0) {
      vec3 opH = normalize(opV + opLight); float opNh = max(dot(opN, opH), 0.0), opA2 = opRough * opRough, opD = opNh * opNh * (opA2 - 1.0) + 1.0;
      outgoingLight += opDirect * opFr * (opLit * opSunSelf * opNl * min(opA2 / (opD * opD) * 0.25 / max(0.35, opNv + opNl), 7.0));
    }
  }
  #endif

  // What glows: bright where its picture is bright, so a torch's stick stays wood.
  float opBright = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
  outgoingLight += diffuseColor.rgb * (vBlockEmission * opEmit * (0.35 + 1.9 * opBright * opBright)) + totalEmissiveRadiance * opEmit * 1.4;
  if (vFlame > 0.5) outgoingLight = diffuseColor.rgb * (1.5 + 1.6 * opBright) * opEmit;
  /*op_far*/
}
`;

/** For the game's other lit materials (creatures, items, carts): the same sky and lamps in place of the flat fill. */
export const FIGURE_VERTEX_HEAD = 'varying vec3 vOpP;\nuniform mat4 opCameraWorld;\n';
export const FIGURE_VERTEX = '\nvOpP = (opCameraWorld * mvPosition).xyz;\n';
export const FIGURE_HEAD = `varying vec3 vOpP;\n${VOLUME}`;
export const FIGURE_LIGHT = /* glsl */`
{
  vec3 opW = opVolAt(vOpP); float opIn = opVolIn(opW);
  if (opIn > 0.0) {
    vec4 opS = texture(opSkyVol, opW); float opAir = max(opS.a, 0.08), opSeen = opS.r / opAir;
    irradiance *= mix(1.0, max(opSeen * opSeen, 0.03) * mix(0.7, 1.0, opS.a), opIn);
    if (opVol.w > 0.5) { vec3 opB = texture(opLampVol, opW).rgb / opAir, opTo = texture(opLampDir, opW).xyz * 2.0 - 1.0; float opOne = min(length(opTo), 1.0); vec3 opFace = (vec4(normal, 0.0) * viewMatrix).xyz;
      irradiance += opB * opB * (${(LAMP_RANGE * Math.PI).toFixed(3)} * opIn) * mix(0.62, clamp(dot(opFace, opTo / max(opOne, 1e-3)) * 0.8 + 0.3, 0.0, 1.2), opOne); }
  }
}
`;

/** The sky, drawn after the world so that only what shows of it costs anything. */
export const SKY_VERTEX = /* glsl */`
varying vec3 vRay; uniform mat4 opRays;
void main() { vRay = (opRays * vec4(position.xy, 1.0, 1.0)).xyz; gl_Position = vec4(position.xy, 1.0, 1.0); }
`;
export const SKY_FRAGMENT = /* glsl */`
varying vec3 vRay;
${SKY}${CLOUDS}
vec3 hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
void main() {
  vec3 d = normalize(vRay), c = opSky(d); float s = max(dot(d, opSun), 0.0), clear = 1.0 - opRain;
  // The stars and the moon.
  if (opDay < 0.98 && d.y > -0.02) {
    float dark = (1.0 - opDay) * clear * smoothstep(0.0, 0.22, d.y);
    vec3 q = d * 150.0, cell = floor(q), h = hash3(cell); float star = step(0.985, h.x) * smoothstep(0.34, 0.05, length(q - cell - 0.3 - 0.4 * h));
    c += mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.68), h.y) * star * dark * (0.15 + 0.75 * h.z * h.z);
    vec3 m = -opSun; float md = dot(d, m);
    if (md > 0.985) {
      vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), m)), u = cross(m, r); vec2 p = vec2(dot(d, r), dot(d, u)) / 0.034; float rr = dot(p, p), e = fwidth(rr) + 0.01;
      float sea = texture2D(opNoise, p * 0.11 + 0.31).r * 0.65 + texture2D(opNoise, p * 0.33 + 0.7).g * 0.35;
      c = mix(c, vec3(0.80, 0.84, 0.92) * (0.42 + 0.75 * smoothstep(0.30, 0.62, sea)) * (0.55 + 0.45 * sqrt(max(0.0, 1.0 - rr))) * 1.15, (1.0 - smoothstep(1.0 - e, 1.0 + e, rr)) * clear * smoothstep(-0.03, 0.03, m.y));
      c += vec3(0.10, 0.13, 0.20) * exp(-sqrt(rr) * 0.75) * dark;
    }
  }
  float disc = smoothstep(0.99925, 0.99945, s) * clear * smoothstep(-0.04, 0.0, opSun.y); vec3 sunColour = opDirect + opGlow * 1.2;
  if (d.y > 0.012) {
    vec3 lit = opDirect * 0.54 + opHorizon * mix(0.42, 1.15, opRain) + opGlow * 0.10, grey = mix(opZenith, opHorizon, 0.62) * mix(0.80, 0.66, opRain) + opDirect * 0.045;
    float s4 = s * s * s * s, s32 = s4 * s4; s32 *= s32 * s32 * s32; vec3 rim = (opGlow * 0.55 + opDirect * 0.25) * (s4 * 0.25 + s32) * clear;
    float base = max(opCloud.w - opEye.y, 40.0), fade = smoothstep(0.012, 0.15, d.y) * mix(0.96, 0.98, opRain); vec2 way = d.xz / d.y;
    #ifdef OP_PUFF
      // A layer with a flat floor and heaped tops, walked through in a few steps: each cloud hides the next and shades itself.
      // Only the soft shapes are walked, blurred to the length of a step, or the steps would show as slices; the fine edge is
      // read once for the whole way. There is no random start either, so there is no grain in it to crawl.
      float deep = 36.0 * min(1.0, d.y * 2.6), left = 1.0; vec3 sum = vec3(0.0); vec2 at = opEye.xz * 0.0019 + opCloud.xy;
      float large = (texture2D(opNoise, (at + way * base * 0.0019) * 0.29 + 0.11).r - 0.5) * 0.55 + 0.06; vec2 sunward = opLight.xz / (abs(opLight.y) + 0.35) * 0.016;
      vec2 mid = at + way * (base + deep * 0.3) * 0.0019, foot = fwidth(mid) * 256.0; float soft = max(log2(max(length(way) * deep / float(OP_PUFF) * 0.0019 * 256.0, 1.0)) + 0.9, log2(max(max(foot.x, foot.y), 1.0)));
      large += (texture2D(opNoise, mid).r - textureLod(opNoise, mid, soft).r) * 0.80 + texture2D(opNoise, mid * 3.3 + 0.37).g * 0.26;
      for (int i = 0; i < OP_PUFF; i++) {
        float h = (float(i) + 0.5) / float(OP_PUFF); vec2 p = at + way * (base + deep * h) * 0.0019;
        float low = textureLod(opNoise, p, soft).r * 0.72 - 0.045, n = low + large, over = n - opCloud.z - h * h * 0.17;
        if (over > 0.0) {
          float above = over * (1.15 - h);
          #ifdef OP_PUFF_LIT
            above = max(above * 0.6, above + (textureLod(opNoise, p + sunward, soft).r * 0.72 - 0.045 - low) * 1.3);
          #endif
          float a = 1.0 - exp(-over * 46.0 / float(OP_PUFF)), open = exp(-above * 7.5);
          sum += left * a * (mix(grey, lit, clamp(open * (0.50 + 0.62 * h), 0.0, 1.0)) + rim * exp(-over * 16.0)); left *= 1.0 - a;
        }
      }
      if (left < 0.999) { float a = (1.0 - left) * fade; c = mix(c, sum / (1.0 - left), a); disc *= 1.0 - smoothstep(0.0, 0.45, a); }
    #else
      vec2 p = (opEye.xz + way * base) * 0.0019 + opCloud.xy;
      float n = opCloudAt(p), thick = smoothstep(opCloud.z, opCloud.z + 0.34, n), cover = smoothstep(opCloud.z, opCloud.z + 0.13, n);
      if (cover > 0.001) {
        // Towards the light it thins or thickens: one more look that way tells the lit edge from the grey belly.
        float ahead = opCloudAt(p + opLight.xz * 0.030 / max(abs(opLight.y) + 0.35, 0.4)), dim = clamp(thick * 0.62 + (ahead - n) * 2.6 + 0.10, 0.0, 1.0);
        float a = cover * fade; c = mix(c, mix(lit, grey, dim) + rim * (1.0 - thick), a); disc *= 1.0 - smoothstep(0.0, 0.45, a);
      }
    #endif
  }
  c += sunColour * disc * 9.0;
  // The sky is one long gradient in a small-float target: half a step of noise hides the steps.
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  gl_FragColor = vec4(max(c * (1.0 + grain * 0.022), vec3(0.0)), 1.0);
}
`;

/** Water: the game's vertex shader, with this surface. */
export const WATER_FRAGMENT = /* glsl */`
varying vec2 vFlow;
varying vec3 vWorldPos, vWorldNormal, vTint;
varying float vDepth;
uniform float uTime, uIsUnderwater, uRefraction;
uniform sampler2D tRefraction;
uniform vec2 uResolution;
uniform vec3 uAbsorption;
uniform sampler2D opWaves;
uniform vec3 opUp, opSide, opForward, opWaterFog;
#include <common>
#include <fog_pars_fragment>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
${SKY}${CLOUDS}${SHADOW}${VOLUME}${RIPPLE}${TRACE}
void main() {
  vec3 toEye = opEye - vWorldPos; float dist = length(toEye); vec3 V = toEye / dist; float ahead = max(dot(-V, opForward), 0.02) * dist;
  vec3 n0 = normalize(vWorldNormal); bool top = abs(n0.y) > 0.5, under = uIsUnderwater > 0.5; float t = uTime;
  // Three sheets of the wave picture drifting over each other; far off its mipmaps flatten it, so the distance is calm.
  vec2 p = top ? vWorldPos.xz - vFlow * t * 0.6 : vec2(vWorldPos.x + vWorldPos.z, vWorldPos.y + t * 1.4);
  vec2 slope = (texture2D(opWaves, p * 0.047 + vec2(0.013, 0.009) * t).rg - 0.5) * 0.62 + (texture2D(opWaves, vec2(p.y, -p.x) * 0.117 + vec2(-0.021, 0.017) * t).rg - 0.5) * 0.52 + (texture2D(opWaves, p * 0.31 + vec2(0.05, -0.043) * t).rg - 0.5) * 0.30;
  slope *= mix(0.46, 0.62, opRain) * (0.35 + 0.65 * min(1.0, vDepth * 0.7)) / (1.0 + dist * 0.012);
  #ifdef OP_WET
    if (opRain > 0.01 && top && dist < 40.0) slope += opRings(p, t) * 0.12 * opRain * (1.0 - dist / 40.0);
  #endif
  vec3 N = top ? normalize(vec3(-slope.x, 1.0, -slope.y)) : normalize(n0 + vec3(slope.x, 0.0, slope.y) * 0.5);
  if (top && under) N.y = -N.y;
  float nv = clamp(dot(N, V), 0.02, 1.0);

  float seen = 1.0; vec3 lamp = vec3(0.0), lampTo = vec3(0.0, 1.0, 0.0); float lampOne = 0.0;
  #ifdef OP_VOLUME
    vec3 w = opVolAt(vWorldPos + n0 * 0.5); float in_ = opVolIn(w);
    if (in_ > 0.0) { vec4 a = texture(opSkyVol, w); float air = max(a.a, 0.05); seen = a.r / air; seen = mix(1.0, seen * seen, in_);
      if (opVol.w > 0.5) { lamp = texture(opLampVol, w).rgb / air; lamp *= lamp * (${LAMP_RANGE.toFixed(1)} * in_); lampTo = texture(opLampDir, w).xyz * 2.0 - 1.0; lampOne = min(length(lampTo), 1.0); lampTo /= max(lampOne, 1e-3); } }
  #endif
  float lit = smoothstep(0.34, 0.66, seen);
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    lit = opShadowAt(directionalShadowMap[0], vWorldPos, vec3(0.0, 1.0, 0.0), 0.4, lit);
  #endif
  #ifdef OP_CLOUDSHADE
    lit *= opCloudShade(vWorldPos);
  #endif

  // What lies behind, bent by the waves, and how much water the eye looks through to see it.
  vec2 uv = gl_FragCoord.xy / uResolution; float through = max(opAway(uv) - ahead, 0.0);
  vec2 bend = slope * (under ? 0.10 : 0.075) * min(1.0, through * 0.6 + 0.1) / (1.0 + dist * 0.045), at = clamp(uv + bend, vec2(0.002), vec2(0.998));
  float past = opAway(at) - ahead; if (past < 0.0) { at = uv; past = through; }
  vec3 behind = texture2D(tRefraction, at).rgb; float path = past / ahead * dist;
  vec3 tint = vTint / max(max(vTint.r, vTint.g), max(vTint.b, 0.05));
  vec3 light = opUp * seen + opDirect * (lit * 0.42 * max(opLight.y, 0.0)) + lamp * 0.35;
  vec3 colour;
  if (under) {
    // From below: the world above through a round window, and past its edge the water mirrored.
    float sin2 = 1.777 * (1.0 - nv * nv), mirror = smoothstep(0.80, 1.02, sin2);
    vec3 window = behind * vec3(0.72, 0.92, 1.0) + opDirect * lit * pow(max(dot(-V, opLight), 0.0), 60.0) * 1.2;
    colour = mix(window, opWaterFog * (1.15 + 1.6 * max(0.0, slope.x + slope.y)), top ? mirror : 0.4);
  } else {
    vec3 keep = exp(-uAbsorption * vec3(1.05, 1.0, 0.95) * min(path, 40.0)); vec3 floorAt = opEye - V * (dist + path);
    #ifdef OP_CAUSTICS
      if (top && lit > 0.02 && path < 14.0) {
        float deep = max(vWorldPos.y - floorAt.y, 0.0); vec2 q = (floorAt.xz + opLight.xz / max(opLight.y, 0.25) * deep) * 0.115;
        float a = texture2D(opNoise, q + vec2(0.012, 0.008) * t).b, b = texture2D(opNoise, q * 1.21 - vec2(0.010, 0.013) * t + 0.4).b;
        behind *= 1.0 + min(a, b) * 3.4 * lit * exp(-deep * 0.22) * smoothstep(0.05, 0.5, deep) * min(1.0, opDirect.g);
      }
    #endif
    vec3 body = behind * keep + tint * vec3(0.030, 0.140, 0.235) * light * (1.0 - keep);
    // What it mirrors: the sky it sees, and with OP_SSR whatever of the shore is in the picture.
    vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.015; R = normalize(R); vec3 sky = opSky(R);
    #ifdef OP_SKYCLOUDS
      { vec2 q = (opEye.xz + R.xz / max(R.y, 0.06) * 110.0) * 0.0019 + opCloud.xy; float n = texture2D(opNoise, q).r * 0.62 + (texture2D(opNoise, q * 0.29 + 0.11).r - 0.5) * 0.55 + 0.19;
        sky = mix(sky, opDirect * 0.30 + opHorizon * 0.50, smoothstep(opCloud.z, opCloud.z + 0.2, n) * smoothstep(0.03, 0.25, R.y) * 0.75); }
    #endif
    vec3 mirrored = mix(opWaterFog * 0.4, sky, smoothstep(0.02, 0.45, seen)) + lamp * 0.10;
    #ifdef OP_SSR
    if (top) {
      vec3 r = reflect(-V, normalize(vec3(-slope.x * 0.45, 1.0, -slope.y * 0.45))); r.y = max(r.y, 0.02); vec3 hit = opTrace(vWorldPos, r, 0.35 + dist * 0.02, OP_SSR);
      if (hit.z > 0.0) mirrored = mix(mirrored, texture2D(tRefraction, hit.xy).rgb, hit.z);
      if (hit.z < 0.0) mirrored = mix(mirrored, body, 0.85);
    }
    #endif
    float f = 1.0 - nv; f = 0.022 + 0.978 * f * f * f * f * f; f *= mix(0.94, 0.80, smoothstep(20.0, 90.0, dist));
    colour = mix(body, mirrored, f * smoothstep(0.0, 0.10, path + (top ? 0.0 : 1.0)));
    // The sun on the waves: small and bright near by, a broad soft path far off.
    if (top) { float wide = mix(900.0, 160.0, smoothstep(4.0, 70.0, dist)), spot = pow(max(dot(normalize(reflect(-V, N)), opLight), 0.0), wide);
      colour += (opDirect + opGlow * (0.35 * smoothstep(0.0, 0.045, opSun.y))) * (spot * lit * min(4.5, wide * 0.006 + 0.5) * smoothstep(-0.01, 0.05, opLight.y));
      if (lampOne > 0.05) colour += lamp * pow(max(dot(reflect(-V, N), lampTo), 0.0), 60.0) * lampOne * 1.6; }
  }
  gl_FragColor = vec4(max(colour, vec3(0.0)), 1.0);
}
`;

const QUAD_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export { QUAD_VERTEX };
export const RAY_VERTEX = 'varying vec2 vUv; varying vec3 vRay; uniform mat4 opRays; void main() { vUv = uv; vRay = (opRays * vec4(position.xy, 1.0, 1.0)).xyz; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Light in the air, at a quarter of the size: the sun between the trees, the glow round a lamp, shafts under water. */
export const AIR_FRAGMENT = /* glsl */`
varying vec2 vUv; varying vec3 vRay;
uniform highp sampler2D sceneDepth;
uniform highp sampler2DShadow opSunMap;
uniform vec2 opNearFar;
uniform vec4 opAir; // how much the sunlit air shows, how much the lamplit air shows, how far to look, 1 under water
uniform float opSurface, opHasMap;
${SKY}${SHADOW}${VOLUME}
uniform sampler2D opNoise;
void main() {
  float z = texture2D(sceneDepth, vUv).r, away = opNearFar.x * opNearFar.y / (opNearFar.y - z * (opNearFar.y - opNearFar.x)), len = length(vRay), reach = min(away * len, opAir.z); vec3 d = vRay / len;
  // A 4 x 4 pattern of starts, which the 4 x 4 filter in the composite averages away exactly.
  ivec2 c = ivec2(gl_FragCoord.xy) & 3; int k = (((c.x ^ c.y) & 1) << 3) | ((c.y & 1) << 2) | (((c.x ^ c.y) & 2)) | ((c.y & 2) >> 1); float start = (float(k) + 0.5) / 16.0;
  float s = max(dot(d, opLight), 0.0), forward = 0.07 + 0.30 * s * s * s + 0.9 * pow(s, 14.0), sun = 0.0; vec3 lamp = vec3(0.0);
  float stepLen = reach / float(OP_AIR);
  for (int i = 0; i < OP_AIR; i++) {
    float t = (float(i) + start) * stepLen; vec3 p = opEye + d * t;
    if (opAir.x > 0.0) {
      float lit = 1.0; vec3 m = (opShadowMatrix * vec4(p, 1.0)).xyz; vec2 e = abs(m.xy - 0.5);
      if (opHasMap > 0.5 && max(e.x, e.y) < 0.495 && m.z < 1.0) lit = texture(opSunMap, vec3(m.xy, m.z - 0.0004));
      if (opAir.w > 0.5) { if (p.y < opSurface) { vec2 q = (p.xz + opLight.xz / max(opLight.y, 0.3) * (opSurface - p.y)) * 0.05; lit *= smoothstep(0.52, 0.78, texture2D(opNoise, q + opTime * 0.006).g) * 2.4 * exp(-t * 0.055); } else lit = 0.0; }
      else lit *= exp(-max(p.y - 24.0, 0.0) * 0.045);
      sun += lit;
    }
    #ifdef OP_LAMPAIR
      if (opVol.w > 0.5) { vec3 w = opVolAt(p); vec3 b = texture(opLampVol, w).rgb; lamp += b * b * b * opVolIn(w); }
    #endif
  }
  gl_FragColor = vec4(min((opDirect + opGlow * (0.4 * smoothstep(0.0, 0.045, opSun.y))) * (sun * stepLen * opAir.x * forward) + lamp * (stepLen * opAir.y), vec3(4.0)), 1.0);
}
`;

/** The 4 x 4 average that takes the pattern of starts away: read at the corners between pixels, sixteen in four reads. */
export const CALM_FRAGMENT = /* glsl */`
varying vec2 vUv; uniform sampler2D from; uniform vec2 texel;
void main() { vec2 p = vUv - texel * 0.5; gl_FragColor = vec4((texture2D(from, p + texel).rgb + texture2D(from, p - texel).rgb + texture2D(from, p + vec2(texel.x, -texel.y)).rgb + texture2D(from, p + vec2(-texel.x, texel.y)).rgb) * 0.25, 1.0); }
`;

/** Glow: the picture halved again and again, then built back up. */
export const DOWN_FRAGMENT = /* glsl */`
varying vec2 vUv; uniform sampler2D from; uniform vec2 texel; uniform float first, opExposure;
vec3 tap(vec2 p) { vec3 c = texture2D(from, p).rgb; if (first < 0.5) return c; c *= opExposure; float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.85, 2.4, l) + 0.035; return c / (1.0 + 0.12 * l); }
void main() { gl_FragColor = vec4((tap(vUv + texel) + tap(vUv - texel) + tap(vUv + vec2(texel.x, -texel.y)) + tap(vUv + vec2(-texel.x, texel.y))) * 0.25, 1.0); }
`;
export const UP_FRAGMENT = /* glsl */`
varying vec2 vUv; uniform sampler2D from; uniform vec2 texel; uniform float amount;
void main() { vec3 c = texture2D(from, vUv).rgb * 2.0; c += texture2D(from, vUv + texel).rgb + texture2D(from, vUv - texel).rgb + texture2D(from, vUv + vec2(texel.x, -texel.y)).rgb + texture2D(from, vUv + vec2(-texel.x, texel.y)).rgb; gl_FragColor = vec4(c / 6.0 * amount, 1.0); }
`;

/** The world, the air between, the glow, and the eye. */
export const COMPOSITE_FRAGMENT = /* glsl */`
varying vec2 vUv; varying vec3 vRay;
uniform sampler2D sceneColor, air, glow;
uniform highp sampler2D sceneDepth;
uniform vec2 opNearFar, airTexel;
uniform vec4 opFog;      // thickness, how fast it thins with height, where the world starts to end, where it has ended
uniform vec3 opFogFlat;  // the fog's colour where there is no sky
uniform vec4 opUnder;    // 1 under water, the surface's height
uniform vec3 opWaterFog, opWaterTake;
uniform float opExposure, opOutdoor, opSaturation;
${SKY}
uniform sampler2D opNoise;
vec3 opFilm(vec3 c) {
  // Colours up to three quarters pass as they are; above that the light rolls off, and goes white only as it blazes.
  float top = max(c.r, max(c.g, c.b)); const float start = 0.74; if (top < start) return c;
  float room = 1.0 - start, to = 1.0 - room * room / (top + room - start); c *= to / top;
  return mix(c, vec3(to), 1.0 - 1.0 / (0.16 * (top - to) + 1.0));
}
void main() {
  vec3 c = texture2D(sceneColor, vUv).rgb; float z = texture2D(sceneDepth, vUv).r, len = length(vRay), dist = opNearFar.x * opNearFar.y / (opNearFar.y - z * (opNearFar.y - opNearFar.x)) * len; vec3 d = vRay / len;
  bool solid = z < 0.99999;
  if (opUnder.x > 0.5) {
    if (solid) {
      vec3 p = opEye + d * dist; float deep = opUnder.y - p.y;
      if (deep > 0.05) { vec2 q = (p.xz + opLight.xz / max(opLight.y, 0.25) * deep) * 0.115; float a = texture2D(opNoise, q + vec2(0.012, 0.008) * opTime).b, b = texture2D(opNoise, q * 1.21 - vec2(0.010, 0.013) * opTime + 0.4).b; c *= 1.0 + min(a, b) * 2.6 * exp(-deep * 0.10) * min(1.0, opDirect.g) * smoothstep(0.0, 0.2, opLight.y); }
    }
    vec3 keep = exp(-opWaterTake * min(dist, 80.0)); c = c * keep + opWaterFog * (1.0 - keep) * (0.75 + 0.5 * max(d.y, 0.0));
  } else {
    if (solid) {
      // Haze, thicker low down, in the colour of the sky it stands before; then the end of the world, faded into the same.
      float h = d.y * opFog.y, column = abs(h * dist) > 0.001 ? (1.0 - exp(-h * dist)) / h : dist;
      float haze = 1.0 - exp(-opFog.x * exp(-max(opEye.y - 22.0, 0.0) * opFog.y) * column), end = smoothstep(mix(opFog.z, opFog.w, 0.28), opFog.w, dist);
      vec3 far = opOutdoor > 0.5 ? opSky(normalize(vec3(d.x, max(d.y, 0.0) + 0.02, d.z))) : opFogFlat;
      c = mix(c, far, max(clamp(haze, 0.0, 0.85), end));
    }
  }
  #ifdef OP_AIRLIGHT
    c += texture2D(air, vUv + airTexel * 0.5).rgb;
  #endif
  c *= opExposure;
  #ifdef OP_GLOW
    c += texture2D(glow, vUv).rgb * 0.17;
  #endif
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(grey), c, opSaturation), vec3(0.0));
  // A little of film's contrast: the shade a touch deeper, never to black.
  c = c * (c + 0.050) / (c + 0.068);
  c = opFilm(c); vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.16;
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  #ifdef OP_LAST
    c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  #endif
  gl_FragColor = vec4(c, dot(c, vec3(0.299, 0.587, 0.114)));
}
`;

/** Smooths the steps of slanted edges, and sharpens a picture drawn below the screen's size. The brightness is in alpha. */
export const EDGE_FRAGMENT = /* glsl */`
varying vec2 vUv; uniform sampler2D from; uniform vec2 texel; uniform float sharpen;
float lum(vec2 p) { return textureLod(from, p, 0.0).a; }
void main() {
  vec4 m = textureLod(from, vUv, 0.0); float M = m.a, n = lum(vUv + vec2(0.0, texel.y)), s = lum(vUv - vec2(0.0, texel.y)), e = lum(vUv + vec2(texel.x, 0.0)), w = lum(vUv - vec2(texel.x, 0.0));
  float hi = max(M, max(max(n, s), max(e, w))), lo = min(M, min(min(n, s), min(e, w))), range = hi - lo; vec3 c = m.rgb;
  if (range > max(0.035, hi * 0.10)) {
    float ne = lum(vUv + texel), sw = lum(vUv - texel), nw = lum(vUv + vec2(-texel.x, texel.y)), se = lum(vUv + vec2(texel.x, -texel.y));
    bool flat_ = abs(n + s - 2.0 * M) * 2.0 + abs(ne + se - 2.0 * e) + abs(nw + sw - 2.0 * w) >= abs(e + w - 2.0 * M) * 2.0 + abs(ne + nw - 2.0 * n) + abs(se + sw - 2.0 * s);
    float a = flat_ ? s : w, b = flat_ ? n : e, ga = abs(a - M), gb = abs(b - M); vec2 across = flat_ ? vec2(0.0, texel.y) : vec2(texel.x, 0.0), along = flat_ ? vec2(texel.x, 0.0) : vec2(0.0, texel.y);
    float mid = 0.5 * (M + (ga > gb ? a : b)), big = max(ga, gb) * 0.25; if (ga > gb) across = -across;
    vec2 q = vUv + across * 0.5, p1 = q, p2 = q; float d1 = 0.0, d2 = 0.0, l1 = 0.0, l2 = 0.0; bool end1 = false, end2 = false;
    for (int i = 0; i < 7; i++) {
      float go = i < 2 ? 1.0 : i < 4 ? 2.0 : i < 5 ? 3.0 : 6.0;
      if (!end1) { d1 += go; l1 = lum(q - along * d1) - mid; end1 = abs(l1) >= big; }
      if (!end2) { d2 += go; l2 = lum(q + along * d2) - mid; end2 = abs(l2) >= big; }
      if (end1 && end2) break;
    }
    float near = min(d1, d2), l = d1 < d2 ? l1 : l2, shift = ((l < 0.0) != (M - mid < 0.0)) ? 0.5 - near / (d1 + d2) : 0.0;
    float blur = clamp(abs(((n + s + e + w) * 2.0 + ne + nw + se + sw) / 12.0 - M) / range, 0.0, 1.0); blur = blur * blur * (3.0 - 2.0 * blur); blur = blur * blur * 0.55;
    c = textureLod(from, vUv + across * max(shift, blur), 0.0).rgb;
  } else if (sharpen > 0.0) {
    vec3 around = textureLod(from, vUv + vec2(texel.x, texel.y) * 0.5, 0.0).rgb + textureLod(from, vUv - vec2(texel.x, texel.y) * 0.5, 0.0).rgb + textureLod(from, vUv + vec2(texel.x, -texel.y) * 0.5, 0.0).rgb + textureLod(from, vUv + vec2(-texel.x, texel.y) * 0.5, 0.0).rgb;
    c = clamp(c + (c - around * 0.25) * sharpen, 0.0, 1.0);
  }
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`;
