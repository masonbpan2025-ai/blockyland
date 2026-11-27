// The look of a shot: light and colour as named, reusable looks (film/guides/CINEMATIC_LOOK.md).
//
// A look is a colour idea, not a time of day: a KEY light of one temperature, a FILL of the opposite one so no shadow is
// black, a RIM from behind the subject's shoulder that edges every figure off the background, a sky graded from zenith
// to horizon with a glow where the light comes from, haze that takes distant ground into the sky's colour, air that
// glows toward a light behind the figures, an exposure, bloom for what glows, a grade, and a lens that keeps the
// subject sharp and the background soft.
//
// The lights are placed for the SHOT: every angle is measured round the subject from the camera's side (0° at the
// camera, 90° to its side, 180° straight behind the subject), so the rim stays behind the figures' shoulders and the
// fill stays near the lens whatever the camera does, as a film crew relights each set-up. A scene that must keep its sun in one
// place in the world passes `keyDir`.
//
//   const rig = createLookRig(stage);                       // once, after addSkyAndHorizon
//   softenMetals(cast);                                     // once: polished metal burns white under a rim
//   const shots = rig.shots([{ at: 0, scene: 'hill', name: 'Close', cam, look: { name: 'goldenHour', subject: hero } }, ...]);
//   await D.mount({ shots, light: () => {}, ... });         // the rig lights every shot that names a look
//
// A shot's `look` is a look's name, a look object (LOOKS.x, or mixLooks(a, b, k)), or { name | look, subject, size,
// side (-1 the key from the lens's left, 1 from its right, 'face' from the side the subject's face is turned to),
// rimSide (-1 / 1: the side of the lens the rim and its edge go to: the side plane of the head the lens sees; by default
// the side away from the key), keyDir, ...overrides }. `subject` is an actor, several, a point, or a function of t giving one of those.
// A shot without a look is left to the film's own light() as before.
//
// It needs two things of the director (claudeDirector.js): stage.onFrame(t, shot, cam), called once the frame is posed
// and the camera placed, and stage.cineRenderer, the cinematic renderer whose bloom, grade, lit air and sun softness a
// look sets. Without the cinematic renderer (?cine=off, Theater Mode's Fast preset) a look still sets its lights, sky,
// haze and exposure; the lit air, bloom, the grade and depth of field are the renderer's and are not drawn.
// ?look=off on the page, or the L key, turns every look off (the film's own light() then lights every shot).
import * as T from 'three';
import { focalLengthMm } from './cineLens.js';
import { frameStats, acutance, rimStats, offShare, judgeLook, LOOK_LIMITS } from './cineLookMetrics.js';

const DEG = Math.PI / 180;

/**
 * The looks. Colours are '#rrggbb'. Angles in degrees round the subject from the camera (az: 0 at the camera, 180
 * behind the subject; el: above the horizon). The key is the light that casts the shadows (the stage's sun); it goes
 * on the `side` the shot asks for (camera-left by default), the fill near the lens on the other side, the rim behind
 * on the side away from the key.
 *   key    { color, intensity, az, el, soft, from }   soft: the light's apparent radius in radians (softer shadow
 *                                               edges); from: how many blocks away the key's shadows begin (70; the
 *                                               backlit looks say 26: a fire behind the figures, not a sun behind the
 *                                               mountains, so only what stands near throws a shadow at the lens)
 *   fill   { color, intensity, az, el }         no shadows; what the key's shadows are filled with: weak (about a
 *                                               tenth of the key), or every plane of a figure is at one brightness
 *   bounce { color, intensity, az, el }         optional third lamp, no shadows: the warm light off the ground beside
 *                                               the lens that lights a face when the key is behind (a blue fill alone
 *                                               on skin is grey)
 *   rim    { color, intensity, az, el, edge, plane, band }   no shadows, a weak lamp (0.4: a lamp lights whole planes); edge (0.45; with the key behind, key.edge, on both outlines): the strength of the band the figures' shader draws along the outline, band blocks wide on screen (0.045: 9% of a head); plane (0.5): how much of the old whole-plane term is left as the fill of a head's side. Added by the
 *                                               figures' shader (lookShade); az 110-125: behind the plane of the subject, so it never
 *                                               lights a face turned to the lens, and near enough to the side that it
 *                                               lights the side of a head, a shoulder and an arm seen three-quarter
 *   ambient { sky, ground, intensity }          the hemisphere light: the colour of everything the lights miss
 *   sky    { zenith, mid, horizon, glow, anti, glowWide, clouds, cloud, disc }   glow: toward the key; anti: away from
 *                                               it; disc: the sun's own disc and halo (1; 0 for a fire, a night, cloud)
 *   haze   { color, start, reach, hills, from } start: where haze begins, in subject distances (from: in blocks from the
 *                                               lens instead, for a subject that walks away); reach: blocks to full
 *   air    { strength, density, g, reach }      the lit air (the renderer's light shafts): the key's light scattered
 *                                               toward the lens by haze, from the subject outward, brightest looking
 *                                               toward the key (g: how forward) and cut by the key's shadows; density
 *                                               per block; reach: how many blocks of air glow. strength 0: none
 *   exposure, bloom { strength, radius, threshold }, grade { saturation, contrast, lift [r,g,b], gain [r,g,b], grain }
 *   blur   { close, medium, wide, smooth, far } background blur in pixels of a 1080-high frame, for the lens; smooth
 *                                               (0.95): how far the renderer melts its lens samples together; far: extra
 *                                               blur in pixels on what is well behind the focus (close shots; 0.4 of
 *                                               it in mediums), so the lens need not open until the nose is soft
 *   env    how strongly metals and glossy blocks reflect the look's sky (0.15; 0: no environment map)
 *   key.ramp   how steeply a figure's planes fall from light to shade along the key (1.1 in a close shot, 1 otherwise, 0 with the key behind); it only darkens
 *   key.shade  how far the shade side goes toward the fill's colour (0.8)
 *   key.face   the key's strength on the plane of a figure's head that the lens sees, as a share of key.intensity (0.56): the figures' shader holds it there (a gain of 0.6-1.6 on each figure's own light, times 0.7-1.35 for the tone of its skin: key.tone, skinTone) whatever angle a shot turns the key to and however a head is turned, so a face is exposed alike under a side key and a key near the lens, and two faces in one shot alike; 0: off
 *   haze.close where haze begins in a close shot, in subject distances (the far ground's own colours come through the blur)
 *   practical  for a look that has one: the lamp of its scene, for rig.practical({ ...look.practical, at })
 *   specCap    the brightest a mirror highlight on a figure may be (0.55 of white, linear: 0.72 on screen; the reference's lit metal edges are 0.56-0.74): metal keeps its shine and cannot burn
 *   figure     for a look whose figures stand against a light: the most a figure may be of the brightness round it
 *   boxClouds  true keeps the stage's block clouds (the look's sky paints its own streaks of cloud, so they are hidden)
 *   night, backlit  true when faces are judged as dark ones: a night, or figures against a light (cineLookMetrics.js judgeLook)
 */
export const LOOKS = {
  // A clear day with nothing to say: use it when the story asks for plain daylight, and as the base to vary from.
  neutral: {
    name: 'neutral', ref: null,
    key: { color: '#ffe6c6', intensity: 3.6, az: 62, el: 38, soft: .03, shade: .45 },
    fill: { color: '#b4c8f8', intensity: .4, az: 20, el: 12 },
    bounce: { color: '#f0d8c0', intensity: .15, az: 14, el: -10 },
    rim: { color: '#fff6e6', intensity: .4, az: 116, el: 36, edge: .45 },
    ambient: { sky: '#a8c8f0', ground: '#8a9468', intensity: .5 },
    sky: { zenith: '#3f84e0', mid: '#78b0f0', horizon: '#d4e6f6', glow: '#fff0c8', anti: '#a8ccf4', glowWide: .1, clouds: .36, cloud: '#ffffff' },
    haze: { color: '#bcd4f0', start: 2.5, reach: 120, hills: .5 },
    air: { strength: .5, density: .004, g: .6, reach: 60 },
    exposure: 1.08, env: .15, bloom: { strength: .24, radius: .55, threshold: 1.05 },
    grade: { saturation: 1.08, contrast: 1.04, lift: [0, 0, 0], gain: [1, 1, 1], grain: .012 },
    blur: { close: 52, medium: 12, wide: 3, far: 20 },
  },
  // Low sun: a warm key from well to the side, a weak blue fill, blue in the shade, a pale gold edge. The hero look
  // (reference shots 7, 11, 16).
  goldenHour: {
    name: 'goldenHour', ref: 'shots 7, 11',
    key: { color: '#ffb875', intensity: 3.9, az: 68, el: 30, soft: .05 },
    fill: { color: '#8fa4ff', intensity: .4, az: 20, el: 12 },
    rim: { color: '#ffd9a0', intensity: .4, az: 116, el: 36, edge: .45 },
    ambient: { sky: '#9fb0ff', ground: '#c09868', intensity: .4 },
    sky: { zenith: '#5f80e0', mid: '#8e9ee8', horizon: '#f8d4b4', glow: '#ffb060', anti: '#9aa2ea', glowWide: .5, clouds: .42, cloud: '#ffe8d8' },
    haze: { color: '#c4bcec', start: 2, close: 4.5, reach: 75, hills: .7 },
    air: { strength: .5, density: .006, g: .6, reach: 70 },
    exposure: 1.02, env: .15, bloom: { strength: .3, radius: .6, threshold: 1.0 },
    grade: { saturation: 1.15, contrast: 1.06, lift: [.012, .012, .035], gain: [1, 1, 1], grain: .012 },
    blur: { close: 52, medium: 15, wide: 4, far: 20 },
  },
  // After sunset: soft pink light on the faces, violet in the shadows, a red-orange edge (a fire, the last sun), a pastel
  // pink and lavender sky. For tender, uneasy or magical scenes (reference shots 1, 2, 15, 17).
  pinkDusk: {
    name: 'pinkDusk', ref: 'shots 1, 17',
    key: { color: '#ffbcae', intensity: 3.3, az: 62, el: 30, soft: .05 },
    fill: { color: '#a8a0ff', intensity: .4, az: 20, el: 10 },
    rim: { color: '#ff5a36', intensity: .4, az: 116, el: 36, edge: .6 },
    ambient: { sky: '#c8b8ff', ground: '#9a6a88', intensity: .45 },
    sky: { zenith: '#c8a4e0', mid: '#c0a0e8', horizon: '#f0b0d8', glow: '#ff8aa8', anti: '#8e96e2', glowWide: .55, clouds: .5, cloud: '#f6d0ea' },
    haze: { color: '#a8b4ee', start: 2, reach: 60, hills: .7 },
    air: { strength: .5, density: .008, g: .6, reach: 60 },
    exposure: 1.06, env: .15, bloom: { strength: .36, radius: .62, threshold: .95 },
    grade: { saturation: 1.12, contrast: 1.06, lift: [.03, .005, .045], gain: [1.02, .98, 1.02], grain: .012 },
    blur: { close: 40, medium: 16, wide: 4, far: 14 },
  },
  // The light is behind them: a fire, an explosion, a burning sky. Figures are mid-tone shapes edged in gold in air that
  // glows gold toward the fire and stays teal away from it; the shadows run toward the lens; the faces are lit by the
  // fire's warm bounce from low beside the lens (a blue fill on skin is grey). For arrivals and threats (reference shot 9).
  backlitFire: {
    name: 'backlitFire', ref: 'shot 9', backlit: true, figure: .85,
    key: { color: '#ffa228', intensity: 5.0, az: 152, el: 8, soft: .04, from: 26, edge: .8 },
    fill: { color: '#98a8ee', intensity: .45, az: 24, el: 14 },
    bounce: { color: '#f2c4a0', intensity: .9, az: 14, el: -10 },
    rim: { color: '#ffb860', intensity: .2, az: 122, el: 36 },
    ambient: { sky: '#7fb8c8', ground: '#6a6e7c', intensity: .45 },
    sky: { zenith: '#1f7092', mid: '#2f94b4', horizon: '#e8c070', glow: '#ffa020', anti: '#1f90b8', glowWide: .45, clouds: .5, cloud: '#f0d8a0', disc: .3 },
    haze: { color: '#3396b4', start: 1.2, reach: 70, hills: .6 },
    air: { strength: .6, density: .008, g: .7, reach: 70 },
    exposure: .9, env: .15, bloom: { strength: .42, radius: .7, threshold: .92 },
    grade: { saturation: 1.1, contrast: 1.04, lift: [.02, .02, .03], gain: [1.02, 1, .97], grain: .012 },
    blur: { close: 40, medium: 14, wide: 4, far: 12 },
  },
  // Night: a dark blue sky (more green than red in every colour: the pipeline carries a blue toward violet) that the
  // far ground fades into, figures that are near-silhouettes, a warm light low behind them that throws hard long
  // shadows at the lens and edges them, a weak blue fill and a weak warm bounce so a face is dark skin and not blue. The
  // bright thing of a night is the mist round its lamps, and the figures stand in front of it: `practical` is that lamp
  // (rig.practical({ ...LOOKS.blueNight.practical, at })), placed behind the rank and not beside it (reference shot 10).
  blueNight: {
    name: 'blueNight', ref: 'shot 10', night: true, figure: .35,
    key: { color: '#ffa060', intensity: 3.4, az: 158, el: 9, soft: .02, from: 26, edge: .55 },
    fill: { color: '#9db0ff', intensity: .45, az: 26, el: 24 },
    bounce: { color: '#e8a084', intensity: .7, az: 14, el: -10 },
    rim: { color: '#a8b8ff', intensity: .2, az: 122, el: 34 },
    ambient: { sky: '#34508c', ground: '#46588c', intensity: .5 },
    sky: { zenith: '#050b1a', mid: '#12264e', horizon: '#28407a', glow: '#4a6cc0', anti: '#182a54', glowWide: .2, clouds: .42, cloud: '#1c2c54', disc: 0 },
    haze: { color: '#263c72', start: 1, reach: 26, hills: 1 },
    air: { strength: 0, density: .012, g: .6, reach: 60 },
    practical: { color: '#ffb48a', intensity: 22, distance: 18, halo: 6, haloStrength: .6, haloColor: '#8fa4f4' },
    exposure: .74, env: .1, bloom: { strength: .5, radius: .8, threshold: .86 },
    grade: { saturation: 1.1, contrast: 1.05, lift: [.004, .01, .03], gain: [1, 1, 1.02], grain: .014 },
    blur: { close: 40, medium: 14, wide: 4, far: 12 },
  },
  // No sun: a thick blue-grey fog that takes everything beyond the fighters; a soft rose light from behind and to one
  // side that warms the air on its side of the frame and edges the figures, which stand dark against the fog; a weak
  // grazing fill. The sky is the fog. For battles, marches and dread (reference shots 24, 13).
  overcastBattle: {
    name: 'overcastBattle', ref: 'shot 24', backlit: true, figure: .35,
    key: { color: '#f4b4c4', intensity: 2.4, az: 128, el: 24, soft: .1, from: 26, edge: .5 },
    fill: { color: '#c4c8e4', intensity: .5, az: 26, el: 8 },
    bounce: { color: '#e8c0b0', intensity: .5, az: 14, el: -8 },
    rim: { color: '#ff9ab8', intensity: .2, az: 116, el: 36 },
    ambient: { sky: '#8e9cc0', ground: '#5c4a52', intensity: .45 },
    sky: { zenith: '#3e4a60', mid: '#465268', horizon: '#4e5a70', glow: '#c04878', anti: '#3a4658', glowWide: .9, clouds: .6, cloud: '#4a566c', disc: 0 },
    haze: { color: '#48546c', start: 1.1, reach: 16, hills: 1 },
    air: { strength: .7, density: .02, g: .45, reach: 40 },
    exposure: .95, env: .1, bloom: { strength: .22, radius: .5, threshold: 1.0 },
    grade: { saturation: 1.06, contrast: 1.08, lift: [.045, .036, .065], gain: [1.02, .99, 1], grain: .014 },
    blur: { close: 40, medium: 14, wide: 5, far: 12 },
  },
};

// Dusk with smoke close behind two figures, lit magenta by a fire between them: pinkDusk for a close two-shot (reference
// shot 1). Its fill and shade are blue, not violet, so the frame keeps a second temperature.
LOOKS.duskSmoke = withLook(LOOKS.pinkDusk, {
  name: 'duskSmoke', ref: 'shot 1', exposure: 1.05,
  key: { shade: .9 }, fill: { color: '#8fa8ff', intensity: .5 }, rim: { color: '#ff4a30', edge: .6 },
  haze: { color: '#6a4c8a', start: 1.25, reach: 26 }, air: { strength: 1.2, density: .03, g: .6, reach: 30 },
  sky: { zenith: '#4a4a88', mid: '#74486f', horizon: '#8a4a74', anti: '#4a4a88' }, blur: { close: 24, far: 12 },
});

const isColour = v => typeof v === 'string' && v[0] === '#';
const mixValue = (a, b, k) => {
  if (b === undefined) return a; if (a === undefined) return b;
  if (isColour(a) && isColour(b)) return '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixValue(v, b[i], k));
  if (a && b && typeof a === 'object' && typeof b === 'object') return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(n => [n, mixValue(a[n], b[n], k)]));
  return k < .5 ? a : b;
};
/** A look part of the way from one to another (k 0..1): a sunset going to night inside a shot, a fire flaring up. */
export const mixLooks = (a, b, k) => mixValue(a, b, Math.min(1, Math.max(0, k)));
/** A look with some of its values changed: withLook(LOOKS.goldenHour, { rim: { intensity: 6 }, exposure: 1.2 }). */
export function withLook(look, changes) {
  const merge = (a, b) => (b && typeof b === 'object' && !Array.isArray(b) && a && typeof a === 'object') ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(n => [n, n in b ? merge(a[n], b[n]) : a[n]])) : (b === undefined ? a : b);
  return merge(look, changes);
}

/**
 * Where a light stands, as the unit vector from the subject toward it: `az` degrees round the subject from the
 * camera's direction (0: at the camera; 90: to the camera's `side`, +1 right, -1 left; 180: behind the subject) and
 * `el` degrees above the horizon. camera and subject are [x, y, z].
 */
export function lightDirection(camera, subject, az, el, side = 1) {
  let bx = camera[0] - subject[0], bz = camera[2] - subject[2];
  const n = Math.hypot(bx, bz); if (n < 1e-6) { bx = 0; bz = 1; } else { bx /= n; bz /= n; } // toward the camera, level
  const rx = bz, rz = -bx;                                           // the camera's right, level
  const a = az * DEG, e = el * DEG, hx = bx * Math.cos(a) + rx * side * Math.sin(a), hz = bz * Math.cos(a) + rz * side * Math.sin(a);
  return [hx * Math.cos(e), Math.sin(e), hz * Math.cos(e)];
}

/** How a shot frames its subject, from how much height the frame shows at the subject: close (a face and shoulders,
 *  under 1.7 blocks), medium (a figure, under 5), wide. */
export function shotSize(fovDeg, distance) {
  const tall = 2 * distance * Math.tan(fovDeg * DEG / 2);
  return tall < 1.7 ? 'close' : tall < 5 ? 'medium' : 'wide';
}

/**
 * The lens for a shot under a look: focused on the subject, with the f-number that blurs the far background by the
 * look's `blur[size]` pixels (on a 1080-high frame). From the renderer's optics (cineLens.js): the blur of a point at
 * infinity is focal / fstop / 2000 · p11 · 1080 / focus pixels. A film lens could not open this far on a medium shot;
 * the renderer can, and the reference's backgrounds are that soft.
 */
export function lookLens(look, fovDeg, distance, size = shotSize(fovDeg, distance)) {
  const blur = look.blur?.[size] ?? 0;
  if (!blur) return { fstop: 0, size };
  const p11 = 1 / Math.tan(fovDeg * DEG / 2);
  return { fstop: +(focalLengthMm(fovDeg) * p11 * 1080 / (2000 * blur * Math.max(.3, distance))).toFixed(2), size };
}

// The sky: three colours from zenith to horizon, a wide glow on the key's side and a tight one at the light itself, a
// second colour on the side away from it, and streaks of cloud that take the glow. Its colours are a look's '#rrggbb'
// as THREE.Color holds them (linear), so what is written is what is seen: three's own chunks tone-map and encode it when
// it is drawn to the screen (Theater Mode's Fast preset), and leave it linear when it is drawn into the cinematic
// renderer's picture, which is tone-mapped later with everything else. (Raising a colour to 2.2 here as well, as a
// sky that held display values would, crushed a dark sky to black: the "dark shape over the hills" of round 1.)
const SKY_VERTEX = 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.0); }';
const SKY_FRAGMENT = `
uniform float glowWide, clouds, drift, disc;
uniform vec3 zenith, mid, horizon, glow, anti, cloud, sunDir;
varying vec3 vDir;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(horizon, mid, smoothstep(0.0, 0.2, h));
  c = mix(c, zenith, smoothstep(0.14, 0.72, h));
  c = mix(c, horizon * .82, smoothstep(0.0, -0.12, h));
  vec2 hs = normalize(sunDir.xz + vec2(1e-5)), hd = normalize(d.xz + vec2(1e-5));
  float toward = dot(hd, hs) * .5 + .5, low = 1.0 - smoothstep(0.0, 0.55, abs(h));
  c = mix(c, anti, (1.0 - toward) * (1.0 - toward) * low * .65);
  float s = max(dot(d, normalize(sunDir)), 0.);
  c += glow * (pow(toward, 5.0) * low * glowWide + (pow(s, 14.0) * .45 + pow(s, 400.0) * 1.1) * disc);
  // cloud streaks: noise on the plane overhead, stretched along x, thinning to nothing at the horizon and the zenith
  vec2 p = d.xz / (abs(h) + .16);
  float n = fbm(vec2(p.x * .55 + drift, p.y * 1.9));
  float k = smoothstep(1.0 - clouds, 1.0 - clouds + .28, n) * smoothstep(0.015, 0.14, h) * (1.0 - smoothstep(.55, .95, h));
  vec3 lit = mix(cloud, glow + cloud * .35, pow(toward, 2.0) * .7);
  c = mix(c, lit, k * .8);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * Metal that keeps its colour under a rim. A polished metal (roughness 0.26-0.35, as crowns, helmets and pauldrons are
 * built) answers a light behind it with a mirror highlight many times white: the helmet's top clips, blooms and
 * flares. No figure of the reference has a burnt pixel; its armour takes the rim as a paler tone of its own colour.
 * This raises the roughness of every standard material of the figures to at least `roughness` and caps their
 * metalness, once: softenMetals(cast). The material's first values are kept in userData.lookSoft.
 */
export function softenMetals(roots, { roughness = .5, metalness = .6 } = {}) {
  for (const root of [].concat(roots)) root.traverse(o => {
    for (const m of [].concat(o.material ?? [])) if (m?.isMeshStandardMaterial && !m.userData.lookSoft) {
      m.userData.lookSoft = [m.roughness, m.metalness]; m.roughness = Math.max(m.roughness, roughness); m.metalness = Math.min(m.metalness, metalness);
    }
  });
}

// How figures answer a look, added to their standard materials (rig.prepare; the rig does it for every figure of the
// scene the first time it sees it, so no film has to remember a call):
//   a ramp       each figure falls from light to shade along the key, across its own middle, so one flat plane (a
//                cheek, a chest) is not one tone and a head's parts fall off together. It only darkens: the side
//                toward the key keeps the key's own exposure (a ramp that also lifted the lit side put a lit cheek at
//                142-201 of 255 where the reference holds 112-131, and burnt the eye whites beside it). It is taken in
//                two parts, across the lens and toward it: the part across the lens is what shades the plane that
//                faces the lens from its key side to its far side, whatever angle the key stands at (with one ramp
//                along the key, a key swung toward the lens put both cheeks past the ramp's end: 1.00 between them)
//   a gain       each figure's own exposure: the key's strength on the plane of its head that the lens sees is held at
//                key.face of the key (0.56), within 0.6-1.6, whatever angle the key stands at and however the head is
//                turned, so a face is exposed alike under a side key and a key near the lens, and two faces in one
//                shot alike; and it answers the tone of the figure's own skin (skinTone), so a pale face and a dark
//                one both sit near the reference's cheek. Figures only: the set keeps the key as the look writes it
//   an edge      the rim as a band along the outline: on every part (a box: a head, a helmet, a pauldron, an arm) the
//                strip beside an edge of its box whose next face looks away from the lens (so the edge is on the
//                outline) and toward the edge light, lookBandW blocks wide on screen (0.045: 9% of a head). A rim lamp,
//                or a weight that is constant over a side plane, lights the whole side of a block head (round 02:
//                40% of a helmet red, dark hair khaki, armour's shade side as bright as its lit side); what is left of
//                that plane term (lookPlaneK) is the fill of a head's side, a few hundredths
//   a cap        a mirror highlight is compressed toward specCap, so polished metal keeps its shine and cannot burn
// With no look on, the uniforms are neutral and the material draws as it always did.
const SHADE_VERT = `uniform vec2 lookKeyXZ;
uniform vec2 lookRimXZ;
uniform vec2 lookLensXZ;
uniform vec3 lookCenters[12];
uniform float lookGains[12];
uniform float lookGainDef;
uniform int lookCount;
attribute vec3 lookBox;
attribute vec3 lookHalf;
varying float vLookRamp;
varying float vLookDepth;
varying float vLookGain;
varying float vLookEdge;
varying float vLookTop;
varying vec4 vLookBox;
varying vec3 vLookAx;
varying vec3 vLookAy;
varying vec3 vLookAz;
`;
const SHADE_VERT_MAIN = `
	{
	vec3 lookWp = (modelMatrix * vec4(transformed, 1.0)).xyz;
	vec2 lookP = lookWp.xz, lookOff = lookP - modelMatrix[3].xz;
	float lookBest = 1.44;
	vLookTop = 0.0;
	vLookGain = lookGainDef;
	for (int i = 0; i < 12; i++) { if (i >= lookCount) break; vec2 o = lookP - lookCenters[i].xz; float d2 = dot(o, o); if (d2 < lookBest) { lookBest = d2; lookOff = o; vLookTop = lookWp.y - lookCenters[i].y; vLookGain = lookGains[i]; } }
	float lookToLens = dot(lookOff, lookLensXZ);
	vLookRamp = dot(lookOff - lookLensXZ * lookToLens, lookKeyXZ);
	vLookDepth = lookToLens * dot(lookLensXZ, lookKeyXZ);
	vLookEdge = dot(lookOff, lookRimXZ);
	mat3 lookM = mat3(modelViewMatrix);
	#ifdef USE_INSTANCING
	lookM = lookM * mat3(instanceMatrix);
	#endif
	#ifdef USE_SKINNING
	lookM = lookM * mat3(skinMatrix);
	#endif
	vec3 lookS = max(vec3(length(lookM[0]), length(lookM[1]), length(lookM[2])), vec3(1e-6));
	vLookAx = lookM[0] / lookS.x; vLookAy = lookM[1] / lookS.y; vLookAz = lookM[2] / lookS.z;
	vec3 lookH = lookHalf * lookS;
	vLookBox = vec4(lookBox, min(lookH.x, min(lookH.y, lookH.z)));
	}`;
// lookEdgeOf: the band beside one pair of the box's edges. q: where the fragment is along that axis of its box (-1..1);
// axis: the axis in view space; the face beyond the nearer edge has the normal axis * sign(q). The band is drawn when
// that face looks away from the lens (the edge is on the part's outline), toward the edge light (or, with the light
// behind, on both outlines but not on undersides), within lookBandW blocks of the edge as the lens sees it (1.6 pixels at least, so a figure
// small in a wide shot keeps its edge). gate: side edges on the rim's half of the figure, top edges on head and shoulders.
const SHADE_FRAG = `uniform vec3 lookRimColor;
uniform vec3 lookRimDirV;
uniform vec3 lookUpV;
uniform float lookRimK;
uniform float lookPlaneK;
uniform float lookBandW;
uniform float lookRampG;
uniform float lookSpecCap;
uniform vec3 lookShadeTint;
uniform float lookEdgeBoth;
varying float vLookRamp;
varying float vLookDepth;
varying float vLookGain;
varying float vLookEdge;
varying float vLookTop;
varying vec4 vLookBox;
varying vec3 vLookAx;
varying vec3 vLookAy;
varying vec3 vLookAz;
float lookEdgeOf(float q, vec3 axis, vec3 v, float px, float e) {
	vec3 n = axis * sign(q);
	float dist = (1.0 - abs(q)) / max(length(vec2(dFdx(q), dFdy(q))), 1e-6) * px;
	float outline = 1.0 - smoothstep(-0.12, 0.02, dot(n, v));
	float lit = max(smoothstep(-0.05, 0.45, dot(n, lookRimDirV)), 0.7 * lookEdgeBoth * smoothstep(-0.35, 0.0, dot(n, lookUpV)));
	float gate = mix(smoothstep(0.02, 0.16, e), smoothstep(-0.4, -0.15, vLookTop), clamp(dot(n, lookUpV), 0.0, 1.0));
	float w = max(lookBandW, 1.6 * px);
	return outline * lit * gate * (1.0 - smoothstep(w * 0.4, w, dist));
}
`;
const SHADE_EDGE = `{
	vec3 lookV = normalize(vViewPosition);
	float lookNV = clamp(dot(normal, lookV), 0.0, 1.0);
	float lookE = mix(vLookEdge, abs(vLookEdge), lookEdgeBoth);
	float lookPlane = smoothstep(mix(0.08, 0.16, lookEdgeBoth), 0.32, lookE) * (0.15 + 0.85 * pow(1.0 - lookNV, 2.0)) * max(0.5 + 0.5 * dot(normal, lookRimDirV), 0.6 * lookEdgeBoth);
	float lookTan = vViewPosition.x / vViewPosition.z;
	float lookPx = max(length(vec2(dFdx(lookTan), dFdy(lookTan))), 1e-7) * abs(vViewPosition.z);
	float lookBand = max(lookEdgeOf(vLookBox.x, vLookAx, lookV, lookPx, lookE), max(lookEdgeOf(vLookBox.y, vLookAy, lookV, lookPx, lookE), lookEdgeOf(vLookBox.z, vLookAz, lookV, lookPx, lookE))) * smoothstep(0.006, 0.02, vLookBox.w);
	float lookW = lookBand + lookPlaneK * lookPlane;
	outgoingLight += lookRimColor * (lookRimK * lookW) * (0.2 + 0.8 * diffuseColor.rgb);
	}
	#include <opaque_fragment>`;
/**
 * Where each vertex of a part is in the part's own box, for the edge band (lookShade): two attributes on the geometry,
 * lookBox (-1..1 on each axis of its bounding box) and lookHalf (half the box's size). The rig adds them to every mesh
 * of a figure it prepares; a geometry without them gets no band (the attributes read as zero).
 */
export function lookBox(geometry) {
  const pos = geometry?.attributes?.position; if (!pos || geometry.attributes.lookBox) return false;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const b = geometry.boundingBox, mid = b.getCenter(new T.Vector3()), half = b.getSize(new T.Vector3()).multiplyScalar(.5);
  const q = new Float32Array(pos.count * 3), h = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    q[i * 3] = half.x > 1e-6 ? (pos.getX(i) - mid.x) / half.x : 0; q[i * 3 + 1] = half.y > 1e-6 ? (pos.getY(i) - mid.y) / half.y : 0; q[i * 3 + 2] = half.z > 1e-6 ? (pos.getZ(i) - mid.z) / half.z : 0;
    h[i * 3] = half.x; h[i * 3 + 1] = half.y; h[i * 3 + 2] = half.z;
  }
  geometry.setAttribute('lookBox', new T.BufferAttribute(q, 3)); geometry.setAttribute('lookHalf', new T.BufferAttribute(h, 3));
  return true;
}
/**
 * The edge band's weight as the shader computes it, for one axis of a part's box (the model the unit tests hold):
 *   q         where the point is along the axis, -1..1
 *   toLens    the cosine between the face beyond the nearer edge and the direction to the lens (negative: it looks away)
 *   toLight   the cosine between that face and the direction to the edge light
 *   onScreen  how many blocks of screen one unit of q covers at this point (half the part's width seen square on)
 *   band      the band's width in blocks (0.045)
 */
export function edgeBand({ q, toLens, toLight, onScreen = .25, band = .045, both = 0 }) {
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const dist = (1 - Math.abs(q)) * onScreen;
  return (1 - ss(-.12, .02, toLens)) * Math.max(ss(-.05, .45, toLight), .7 * both) * (1 - ss(band * .4, band, dist));
}
const skinTones = new WeakMap();
/**
 * The tone of a head's skin: the mean linear luminance (0..1) of the paint on the head that is skin (a hue of 0-32
 * degrees or over 345, saturation 0.2-0.75, at least 0.55 bright), read from the pictures and plain colours of every
 * material on it, once. null when there is none (a helmet that closes the face, a head that is not a person's).
 * Pale skin is about 0.4, a ruddy one 0.2; a dark skin gives no reading (it cannot be told from brown hair), and no
 * change. The rig's gain for a figure answers it (key.tone).
 */
export function skinTone(head) {
  if (!head?.traverse) return null;
  if (skinTones.has(head)) return skinTones.get(head);
  let sum = 0, n = 0; const c = new T.Color();
  const texel = (r, g, b, w) => {
    const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (mx < 140 || !d) return; // brown hair and leather are skin's hue, and darker
    const sat = d / mx; if (sat < .2 || sat > .75) return;
    const h = ((mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360; if (h > 32 && h < 345) return;
    c.setRGB(r / 255, g / 255, b / 255, T.SRGBColorSpace); sum += (.2126 * c.r + .7152 * c.g + .0722 * c.b) * w; n += w;
  };
  head.traverse(o => {
    for (const m of [].concat(o.material ?? [])) {
      if (!m?.isMeshStandardMaterial) continue;
      const img = m.map?.image;
      if (img && typeof document !== 'undefined') {
        try {
          const w = Math.min(32, img.width || 0), h = Math.min(32, img.height || 0); if (!w || !h) continue;
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
          g.drawImage(img, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data;
          for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) texel(px[i], px[i + 1], px[i + 2], 1);
        } catch { /* a picture that cannot be read says nothing */ }
      } else if (!m.map && m.color) { c.copy(m.color); const hex = c.getHex(T.SRGBColorSpace); texel(hex >> 16, hex >> 8 & 255, hex & 255, 32); }
    }
  });
  const tone = n >= 48 ? sum / n : null; skinTones.set(head, tone);
  return tone;
}
export function lookShade(m, uniforms) {
  if (!m?.isMeshStandardMaterial || m.userData.lookShade) return false;
  m.userData.lookShade = true;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (shader, renderer) => {
    before?.call(m, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = SHADE_VERT + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + SHADE_VERT_MAIN);
    shader.fragmentShader = SHADE_FRAG + shader.fragmentShader
      .replace('vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;', 'vec3 totalDiffuse = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * vLookGain * exp(lookRampG * (clamp(vLookRamp, -1.0, 0.15) - 0.15 + clamp(vLookDepth, -1.0, 0.0))) * mix(vec3(1.0), lookShadeTint, clamp(-vLookRamp, 0.0, 1.0) * step(0.001, lookRampG));')
      .replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;', 'vec3 totalSpecular = reflectedLight.directSpecular * (lookSpecCap / (lookSpecCap + dot(reflectedLight.directSpecular, vec3(0.2126, 0.7152, 0.0722)))) + reflectedLight.indirectSpecular;')
      .replace('#include <opaque_fragment>', SHADE_EDGE);
  };
  m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|cineLook3';
  m.needsUpdate = true;
  return true;
}

/** ?look=off on any film page turns every look off, so the same film shows what the looks add (a before and after);
 *  check-film-look.mjs --query=look=off measures it that way. */
function lookSwitch() { try { const q = new URLSearchParams(globalThis.location?.search ?? '').get('look'); return q !== 'off' && q !== '0'; } catch { return true; } }

const pointOf = (p, out) => p.isVector3 ? out.copy(p) : p.isObject3D ? p.getWorldPosition(out) : out.set(p[0], p[1], p[2]);

/**
 * The rig: two more lights (fill, rim) beside the stage's sun and hemisphere, and a sky of its own. One per stage.
 *   rig.apply(look, { camera, subject, side, keyDir, size, t })   light the stage for this camera and subject now
 *   rig.off()                 give the stage back as it was (the film's own light() then applies as before)
 *   rig.shots(shots)          the shots, each with a `look` given the look's lens (unless the shot sets its own)
 *   rig.frame(t, shot, cam)   what stage.onFrame calls; createLookRig installs it
 *   rig.practical({ at, color, intensity, distance, size, glow, halo })   a lamp or a fire: a glowing box, its light, its halo
 *   rig.prepare(objects)      give objects the look's shading (lookShade); done by the rig for every figure it sees
 *   rig.current               { look, name, subject: Vector3, actors: [], size, on } of the last frame
 *   rig.enabled               false: no shot is lit by its look (the page query ?look=off sets it, the L key flips
 *                             it): the film's own light() must then light every shot, so a film can be seen with and
 *                             without its looks
 */
export function createLookRig(stage, { install = true, enabled = lookSwitch() } = {}) {
  const { scene, sun, hemi, renderer } = stage;
  // the fill and the rim are lamps near the subject, not suns: their light falls off with the square of the distance, so
  // they shape the figures and leave the far ground to the key, the sky and the haze (a fill that is a second sun lights
  // the cliffs behind as much as the faces, and the subject no longer stands off them)
  const fill = new T.SpotLight(0xffffff, 0, 0, 1.05, 1, 2), rim = new T.SpotLight(0xffffff, 0, 0, 1.05, 1, 2), bounce = new T.SpotLight(0xffffff, 0, 0, 1.05, 1, 2);
  fill.name = 'look-fill'; rim.name = 'look-rim'; bounce.name = 'look-bounce';
  scene.add(fill, fill.target, rim, rim.target, bounce, bounce.target);
  const U = n => ({ value: n });
  // the figures' shader (lookShade): one set of uniforms for every figure of the stage, neutral until a look is on
  const SU = { lookRimColor: U(new T.Color(0, 0, 0)), lookRimDirV: U(new T.Vector3(0, 0, 1)), lookUpV: U(new T.Vector3(0, 1, 0)), lookLensXZ: U(new T.Vector2(0, 1)), lookGains: U(new Array(12).fill(1)), lookGainDef: U(1), lookPlaneK: U(.5), lookBandW: U(.045), lookRimK: U(0), lookRampG: U(0), lookSpecCap: U(1e6), lookKeyXZ: U(new T.Vector2(0, 0)), lookRimXZ: U(new T.Vector2(0, 0)), lookShadeTint: U(new T.Color(1, 1, 1)), lookEdgeBoth: U(0), lookCenters: U(Array.from({ length: 12 }, () => new T.Vector3())), lookCount: U(0) };
  const figures = []; // the figures of the scene, for the ramp: each vertex falls off across the figure it is nearest to
  const prepared = new WeakSet(), mute = { rim: false, model: false }, faceSides = new WeakMap(), figQ = Array.from({ length: 12 }, () => new T.Quaternion()), figTone = new Array(12).fill(null);
  /** Give figures the look's shading (lookShade). The rig calls it for every figure it sees; call it yourself for
   *  anything that is not a figure with a head (an instanced army's template, a prop that must take the edge). */
  function prepare(roots) {
    for (const root of [].concat(roots)) { if (!root?.traverse) continue; prepared.add(root); root.traverse(o => { for (const m of [].concat(o.material ?? [])) lookShade(m, SU); if (o.isMesh && o.geometry?.attributes) lookBox(o.geometry); }); }
    return rigApi;
  }
  const sky = new T.Mesh(new T.SphereGeometry(480, 48, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT,
    uniforms: { linearOut: U(stage.sky?.material.uniforms.linearOut.value ?? 0), glowWide: U(.3), clouds: U(.4), drift: U(0), disc: U(1), zenith: U(new T.Color()), mid: U(new T.Color()), horizon: U(new T.Color()), glow: U(new T.Color()), anti: U(new T.Color()), cloud: U(new T.Color()), sunDir: U(new T.Vector3(0, .3, -1)) },
  }));
  sky.name = 'look-sky'; sky.frustumCulled = false; sky.renderOrder = -1; sky.visible = false; scene.add(sky);

  // what the stage was, to give back: the hills' colours, the clouds' material, the renderer's settings
  const hillMats = []; stage.mountains?.traverse(o => { if (o.material && !hillMats.includes(o.material)) hillMats.push(o.material); });
  const hillBase = hillMats.map(m => m.color.clone());
  const cloudMat = stage.clouds?.children[0]?.children[0]?.material ?? null, cloudBase = cloudMat && { color: cloudMat.color.clone(), emissive: cloudMat.emissive.clone() };
  let cineBase = null; const exposureBase = renderer.toneMappingExposure;
  const cineState = () => {
    const c = stage.cineRenderer; if (!c) return null;
    cineBase ??= { strength: c.bloom.strength, radius: c.bloom.radius, threshold: c.bloom.threshold, saturation: c.settings.saturation, contrast: c.settings.contrast, sunAngle: c.settings.sunAngle, lift: [...(c.settings.lift ?? [0, 0, 0])], gain: [...(c.settings.gain ?? [1, 1, 1])], grain: c.settings.grain, lensFill: c.settings.lensFill, lensTaps: c.settings.lensTaps, farBlur: c.settings.farBlur, shafts: c.settings.shafts, shaftDensity: c.settings.shaftDensity, shaftG: c.settings.shaftG, shaftDistance: c.settings.shaftDistance, shaftStart: c.settings.shaftStart ?? 0 };
    return c;
  };

  // The key must reach the subject. A low sun is easily hidden by a tree or a ridge, and the face is then lit by the
  // fill alone (blue faces at golden hour). The ray from the subject toward the key is walked through the world's
  // blocks; when it is blocked the key is raised or swung a little until it is clear. The answer is kept per shot, so
  // the light does not jump inside one. stage.lookPass(id) may say which blocks let light through (plants).
  const TRIES = [[0, 0], [0, 6], [0, 12], [-14, 8], [14, 8], [0, 20], [-22, 16], [22, 16], [0, 30], [0, 42]];
  const BACK_TRIES = [[0, 0], [0, 5], [0, 10], [0, 16], [0, 24], [0, 34]]; // a backlight stays behind: it is only raised
  const cleared = new WeakMap();
  function blocked(sub, d, reach = 44) {
    const w = stage.world; if (!w?.getVoxel) return false;
    for (let k = 1.2; k < reach; k += .5) { const id = w.getVoxel(Math.floor(sub[0] + d[0] * k), Math.floor(sub[1] + d[1] * k), Math.floor(sub[2] + d[2] * k)); if (id && !stage.lookPass?.(id)) return true; }
    return false;
  }
  function keyDirection(look, cam, sub, side, memo) {
    const back = look.key.az >= 120, tries = back ? BACK_TRIES : TRIES, reach = Math.min(44, look.key.from ?? 70);
    let i = memo ? cleared.get(memo)?.[look.name] : undefined;
    if (i === undefined) {
      i = tries.findIndex(([da, de]) => !blocked(sub, lightDirection(cam, sub, look.key.az + da, look.key.el + de, side), reach));
      if (i < 0) i = back ? 0 : tries.length - 1; // nothing clears it: a backlight keeps its place (what stands in it is the picture)
      if (memo) cleared.set(memo, { ...cleared.get(memo), [look.name]: i });
    }
    current.keyNudge = tries[i];
    return lightDirection(cam, sub, look.key.az + tries[i][0], look.key.el + tries[i][1], side);
  }
  // What metal reflects: the look's sky as an environment map, so helmets, blades and crowns carry the sky's colours
  // instead of rendering black (a metal has almost no diffuse colour: with nothing to reflect it is a hole).
  let pmrem = null; const envs = new Map(), envBase = { map: scene.environment ?? null, intensity: scene.environmentIntensity ?? 1 };
  function envFor(look) {
    const name = look.name ?? 'custom';
    if (!envs.has(name)) {
      pmrem ??= new T.PMREMGenerator(renderer);
      const mat = sky.material.clone(), u = mat.uniforms;
      for (const n of ['zenith', 'mid', 'horizon', 'glow', 'anti', 'cloud']) u[n].value.set(look.sky[n]);
      u.glowWide.value = look.sky.glowWide * .5; u.clouds.value = 0; u.disc.value = 0; u.sunDir.value.set(0, .25, -1).normalize();
      const env = new T.Scene(); env.add(new T.Mesh(sky.geometry, mat));
      envs.set(name, pmrem.fromScene(env, .04, 1, 1000).texture); mat.dispose();
    }
    return envs.get(name);
  }

  const S = new T.Vector3(), C = new T.Vector3(), tmp = new T.Color(), tmp2 = new T.Color(), P = new T.Vector3(), RV = new T.Vector3();
  const current = { on: false, look: null, name: null, subject: new T.Vector3(), actors: [], size: 'medium', side: -1 };
  const place = (light, dir, dist = 60) => { light.position.set(S.x + dir[0] * dist, S.y + dir[1] * dist, S.z + dir[2] * dist); light.target.position.copy(S); light.target.updateMatrixWorld(); };
  /** A lamp `away` blocks from the subject giving it the light a sun of that intensity would: candela = E · d². */
  const lamp = (light, dir, spec, away) => { place(light, dir, away); light.color.set(spec.color); light.intensity = spec.intensity * away * away; };

  function apply(look, { camera = stage.camera, subject, side = -1, rimSide = -side, keyDir, size, t = 0, memo, local = true } = {}) {
    if (typeof look === 'string') { if (!LOOKS[look]) throw new Error(`cineLook: no look named "${look}" (${Object.keys(LOOKS).join(', ')})`); look = LOOKS[look]; }
    pointOf(camera.isObject3D ? camera.position : camera, C);
    if (subject) pointOf(subject, S); else S.copy(C).add(camera.getWorldDirection ? camera.getWorldDirection(P).multiplyScalar(6) : P.set(0, 0, -6));
    const cam = C.toArray(), sub = S.toArray(), dist = C.distanceTo(S);
    // the key: the stage's sun, the one light with shadows
    // mute.model: the probe's flat frame (one light from the lens, no ramp, no fill): what the paint alone looks like
    const kd = mute.model ? lightDirection(cam, sub, 0, 25, 1) : keyDir ? (keyDir.isVector3 ? keyDir.clone().normalize().toArray() : new T.Vector3(...keyDir).normalize().toArray()) : keyDirection(look, cam, sub, side, memo);
    place(sun, kd, look.key.from ?? 70); sun.color.set(look.key.color); sun.intensity = look.key.intensity;
    // Each figure's exposure. What lights a face is the key's strength times the cosine between the key and the plane of
    // the head the lens sees. A look's own key stands 62-68 degrees to the side (that plane gets 0.3-0.4 of it); a shot
    // that turns the key toward the lens for a box nose or for two faces lights it twice as hard (a lit cheek at 170-200
    // of 255; the reference: 112-131 under three lights), and of two faces the one turned to the key is far the
    // brighter. So each figure's diffuse light is scaled until that plane gets key.face of the key (figures only).
    {
      // ...and each figure's own skin: at one light a pale cheek read 0.60 on screen and a ruddy one 0.37 (the
      // reference's cheeks: 0.44-0.51). The gain goes three quarters of the way (in light) from the figure's skin tone
      // to a middle one (0.27), within 0.7-1.35, so a pale face is not burnt and a dark one not lost, and each keeps
      // its own tone. key.tone: 0 switches it off.
      const want = look.key.face ?? .56, front = look.key.az < 120 && !mute.model && want !== 0;
      const gainFor = (cos, tone) => !front ? 1 : Math.min(1.6, Math.max(.6, want / Math.max(.05, cos))) * (tone && look.key.tone !== 0 ? Math.min(1.35, Math.max(.7, (.27 / tone) ** .75)) : 1);
      const ln = lightDirection(cam, sub, 0, 0, 1), G = SU.lookGains.value;
      SU.lookGainDef.value = gainFor(kd[0] * ln[0] + kd[1] * ln[1] + kd[2] * ln[2]);
      for (let i = 0; i < 12; i++) {
        if (i >= SU.lookCount.value) { G[i] = SU.lookGainDef.value; continue; }
        const c = SU.lookCenters.value[i]; let bx = cam[0] - c.x, bz = cam[2] - c.z; const n = Math.hypot(bx, bz) || 1; bx /= n; bz /= n;
        let num = 0, den = 0; // the head's four upright planes, each by how much of it the lens sees
        for (const [ax, az] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { P.set(ax, 0, az).applyQuaternion(figQ[i]); const seen = Math.max(0, P.x * bx + P.z * bz) ** 2; num += seen * Math.max(0, P.x * kd[0] + P.y * kd[1] + P.z * kd[2]); den += seen; }
        G[i] = gainFor(den > 1e-6 ? num / den : 1, figTone[i]);
      }
    }
    // the fill: near the lens, on the other side from the key; the rim: behind the subject, away from the key
    // local (default): lamps a little farther from the subject than the lens is, so a group is lit evenly and the light
    // is down to a tenth some 20 blocks behind it; local: false for a crowd across a field (as far as a sun)
    const away = local ? Math.max(9, dist * 1.25) : 400;
    const rd = lightDirection(cam, sub, look.rim.az, look.rim.el, rimSide);
    lamp(fill, lightDirection(cam, sub, look.fill.az, look.fill.el, -side), look.fill, away);
    lamp(rim, rd, look.rim, away); if (mute.rim) rim.intensity = 0; // mute.rim: the probe draws the frame without the rim to measure what the rim adds
    // the bounce: the warm light off the ground, low beside the lens on the key's side (a face under a backlight)
    if (look.bounce) lamp(bounce, lightDirection(cam, sub, look.bounce.az, look.bounce.el, side), look.bounce, away); else bounce.intensity = 0;
    if (mute.model) fill.intensity = rim.intensity = bounce.intensity = 0;
    // the figures' shader: the edge in the rim's colour, the ramp along the key, the cap on mirror highlights
    const backlit = look.key.az >= 120, ed = backlit ? kd : rd; // with the key behind, the key is the edge the shader adds
    RV.set(ed[0], ed[1], ed[2]); if (camera.matrixWorldInverse) RV.transformDirection(camera.matrixWorldInverse);
    SU.lookRimDirV.value.copy(RV); SU.lookRimColor.value.set(backlit ? look.key.color : look.rim.color);
    // the band's strength is the look's own (rim.edge; key.edge with the key behind), not the lamp's: a lamp lights planes
    SU.lookRimK.value = mute.rim || mute.model ? 0 : backlit ? (look.key.edge ?? 1.2) : look.rim.intensity > 0 ? (look.rim.edge ?? .45) : 0;
    SU.lookPlaneK.value = (backlit ? look.key.plane : look.rim.plane) ?? .5; SU.lookBandW.value = look.rim.band ?? .045;
    RV.set(0, 1, 0); if (camera.matrixWorldInverse) RV.transformDirection(camera.matrixWorldInverse); SU.lookUpV.value.copy(RV);
    { const ln = lightDirection(cam, sub, 0, 0, 1); SU.lookLensXZ.value.set(ln[0], ln[2]); } // toward the lens, level: the ramp is taken across the lens and toward it
    { // the edge grows toward the edge light, level; a light from behind edges both outlines, so it grows to both sides of the lens
      const xd = backlit ? lightDirection(cam, sub, 90, 0, 1) : ed, n = Math.hypot(xd[0], xd[2]) || 1;
      SU.lookRimXZ.value.set(xd[0] / n, xd[2] / n); SU.lookEdgeBoth.value = backlit ? 1 : 0;
      // the shade side of a figure goes toward the fill's colour (its hue at full value, 80% of the way)
      const tint = SU.lookShadeTint.value.set(look.fill.color), top = Math.max(tint.r, tint.g, tint.b, 1e-3), k = look.key.shade ?? .8;
      tint.setRGB(1 + (tint.r / top - 1) * k, 1 + (tint.g / top - 1) * k, 1 + (tint.b / top - 1) * k);
    }
    SU.lookRampG.value = mute.model ? 0 : look.key.ramp ?? (look.key.az >= 120 ? 0 : (size ?? shotSize(camera.fov ?? 40, dist)) === 'close' ? 1.1 : 1); SU.lookSpecCap.value = look.specCap ?? .55;
    { const n = Math.hypot(kd[0], kd[2]) || 1; SU.lookKeyXZ.value.set(kd[0] / n / .3, kd[2] / n / .3); } // the ramp runs its whole range over 0.3 blocks either side of a part's middle
    hemi.color.set(look.ambient.sky); hemi.groundColor.set(look.ambient.ground); hemi.intensity = look.ambient.intensity;
    // the sky, its glow on the key's side
    const u = sky.material.uniforms, k = look.sky;
    for (const n of ['zenith', 'mid', 'horizon', 'glow', 'anti', 'cloud']) u[n].value.set(k[n]);
    u.glowWide.value = k.glowWide; u.clouds.value = k.clouds; u.disc.value = k.disc ?? 1; u.drift.value = t * .004; u.sunDir.value.set(kd[0], Math.max(.02, kd[1]), kd[2]).normalize();
    sky.visible = true; if (stage.sky) stage.sky.visible = false;
    // haze: from just beyond the subject, in the colour of the sky near the horizon
    scene.fog.color.set(look.haze.color);
    const sizeNow = size ?? shotSize(camera.fov ?? 40, dist);
    scene.fog.near = look.haze.from ?? Math.max(2, dist * (sizeNow === 'close' ? look.haze.close ?? look.haze.start : look.haze.start)); scene.fog.far = scene.fog.near + look.haze.reach;
    tmp.set(look.haze.color);
    // drawn straight to the screen (Theater Mode's Fast preset, ?cine=off) there is no lit air: a backlit look would lose
    // its warm half, so the haze itself takes some of the key's colour there
    current.direct = (u.linearOut?.value ?? 0) < .5;
    // (a fire: up to 0.6 of the way; a fog with no sun in it, whose key is a weak coloured light: a seventh at most, at
    // the haze's own brightness, or the fog turns the key's colour: violet fog came out pink and a third brighter)
    if (current.direct && look.key.az >= 120 && (look.air?.strength ?? 0) > .3) {
      const weak = (look.sky.disc ?? 1) === 0 && look.key.intensity < 3, was = .2126 * tmp.r + .7152 * tmp.g + .0722 * tmp.b;
      tmp.lerp(tmp2.set(look.key.color), Math.min(weak ? .15 : .6, look.air.strength * .7));
      if (weak) tmp.multiplyScalar(was / Math.max(1e-4, .2126 * tmp.r + .7152 * tmp.g + .0722 * tmp.b));
      scene.fog.color.copy(tmp);
    }
    hillMats.forEach((m, i) => { m.color.copy(hillBase[i]).lerp(tmp, Math.min(1, look.haze.hills + (m.userData.far ? .18 : 0))); });
    if (cloudMat) { cloudMat.color.set(k.cloud); cloudMat.emissive.copy(tmp2.set(k.cloud)).multiplyScalar(.7); }
    renderer.toneMappingExposure = look.exposure;
    if (look.env !== 0) { scene.environment = envFor(look); scene.environmentIntensity = look.env ?? .15; }
    if (stage.clouds) stage.clouds.visible = !!look.boxClouds; // the look's sky has its own clouds
    const c = cineState();
    if (c) {
      Object.assign(c.bloom, look.bloom);
      c.settings.saturation = look.grade.saturation; c.settings.contrast = look.grade.contrast; c.settings.lift = look.grade.lift; c.settings.gain = look.grade.gain;
      c.settings.sunAngle = look.key.soft ?? cineBase.sunAngle; c.settings.grain = look.grade.grain ?? cineBase.grain;
      c.settings.lensFill = look.blur?.smooth ?? .95; // a busy background (leaves, blossom) blurs to one soft tone, not to copies of itself
      // one render must carry the whole blur in Theater Mode's Cinema preset: more taps there; and what is far behind
      // the focus gets extra blur, so the lens need not open until the subject's own nose is soft
      const sz = size ?? shotSize(camera.fov ?? 40, dist);
      c.settings.lensTaps = 28; c.settings.farBlur = (look.blur?.far ?? 0) * (sz === 'close' ? 1 : sz === 'medium' ? .4 : 0);
      // the lit air: from the subject outward (the air between the lens and the subject stays clear, as the haze does)
      const air = look.air;
      c.settings.shafts = air?.strength ?? 0; c.settings.shaftDensity = air?.density ?? .005; c.settings.shaftG = air?.g ?? .6;
      c.settings.shaftStart = air?.from ?? dist * (air?.start ?? .9); c.settings.shaftDistance = c.settings.shaftStart + (air?.reach ?? 60);
    }
    Object.assign(current, { on: true, look, name: look.name ?? 'custom', size: sizeNow, side, distance: dist });
    current.subject.copy(S);
    return current;
  }

  function off() {
    if (!current.on) return;
    fill.intensity = 0; rim.intensity = 0; bounce.intensity = 0; sky.visible = false; if (stage.sky) stage.sky.visible = true;
    SU.lookRimK.value = 0; SU.lookRampG.value = 0; SU.lookSpecCap.value = 1e6; SU.lookGains.value.fill(1); SU.lookGainDef.value = 1; // the figures draw as they always did
    renderer.toneMappingExposure = exposureBase; scene.environment = envBase.map; scene.environmentIntensity = envBase.intensity;
    hillMats.forEach((m, i) => m.color.copy(hillBase[i]));
    if (cloudMat) { cloudMat.color.copy(cloudBase.color); cloudMat.emissive.copy(cloudBase.emissive); }
    const c = stage.cineRenderer;
    if (c && cineBase) { c.bloom.strength = cineBase.strength; c.bloom.radius = cineBase.radius; c.bloom.threshold = cineBase.threshold; Object.assign(c.settings, { saturation: cineBase.saturation, contrast: cineBase.contrast, sunAngle: cineBase.sunAngle, lift: cineBase.lift, gain: cineBase.gain, grain: cineBase.grain, lensFill: cineBase.lensFill, lensTaps: cineBase.lensTaps, farBlur: cineBase.farBlur, shafts: cineBase.shafts, shaftDensity: cineBase.shaftDensity, shaftG: cineBase.shaftG, shaftDistance: cineBase.shaftDistance, shaftStart: cineBase.shaftStart }); }
    if (stage.clouds) stage.clouds.visible = true;
    current.on = false; current.look = null; current.name = null;
  }

  /** A shot's look as { look, subject, size, side, keyDir }: its name, an object, or { name | look, ...options, ...changes }. */
  function specOf(shot, t) {
    let s = typeof shot.look === 'function' ? shot.look(t) : shot.look;
    if (!s || s.off) return null;
    if (typeof s === 'string') s = { name: s };
    if (s.key && s.fill) s = { look: s };
    const { name, look: given, subject, size, side, rimSide, keyDir, local, ...changes } = s;
    let look = given ?? LOOKS[name];
    if (!look) throw new Error(`cineLook: shot "${shot.name}" asks for an unknown look "${name}"`);
    if (Object.keys(changes).length) look = withLook(look, changes);
    return { look, subject: typeof subject === 'function' ? subject(t) : subject, size, side, rimSide, keyDir, local };
  }
  const HEAD = new T.Vector3();
  /** The point a subject is lit and focused at: an actor's head, the middle of several heads, a point. */
  function subjectPoint(subject, out) {
    const list = (Array.isArray(subject) && subject[0]?.isObject3D ? subject : [subject]).filter(Boolean);
    if (!list.length) return null;
    out.set(0, 0, 0);
    for (const a of list) {
      if (a.isObject3D) { (a.head ?? a).getWorldPosition(HEAD); if (a.head) HEAD.y += .3 * (a.scale?.x ?? 1); } else pointOf(a, HEAD);
      out.add(HEAD);
    }
    return out.divideScalar(list.length);
  }
  const SP = new T.Vector3(), FQ = new T.Quaternion(), FF = new T.Vector3(), FH = new T.Vector3();
  /** Where the lens focuses for one figure: its face (the front of the head at eye height), not the middle of the
   *  head: a lens open enough to soften a background leaves a nose 0.45 blocks nearer than the head's middle soft. */
  function facePoint(subject, out) {
    const a = Array.isArray(subject) ? (subject.length === 1 ? subject[0] : null) : subject;
    if (!a?.isObject3D || !a.head) return null;
    const k = a.scale?.x ?? 1; a.head.getWorldPosition(out); a.head.getWorldQuaternion(FQ);
    return out.add(FF.set(0, .3 * k, -.26 * k).applyQuaternion(FQ));
  }
  /** side: 'face': the key goes to the side of the lens the subject's face is turned to (+1 right, -1 left), so the
   *  face is lit and the rim falls on the side of the head the lens sees. A face square to the lens gets -1. (frame()
   *  turns it round for a backlit look, whose key is behind the subject: there the key edges the side the lens sees.) */
  function faceSide(actor, camera) {
    const head = actor?.head; if (!head) return -1;
    head.getWorldQuaternion(FQ); head.getWorldPosition(FH); FF.set(0, 0, -1).applyQuaternion(FQ);
    const bx = camera.position.x - FH.x, bz = camera.position.z - FH.z, n = Math.hypot(bx, bz) || 1; // toward the lens, level
    const across = (FF.x * bz - FF.z * bx) / n;                                                       // the face's turn toward the lens's right
    return across > .12 ? 1 : -1;
  }
  /** The same for several faces: the side of the one turned furthest from the lens (it is the face that needs the key). */
  function faceTurn(actor, camera) {
    const head = actor?.head; if (!head) return 0;
    head.getWorldQuaternion(FQ); head.getWorldPosition(FH); FF.set(0, 0, -1).applyQuaternion(FQ);
    const bx = camera.position.x - FH.x, bz = camera.position.z - FH.z, n = Math.hypot(bx, bz) || 1;
    return (FF.x * bz - FF.z * bx) / n;
  }
  function frame(t, shot, cam) {
    figures.length = 0;
    for (const o of scene.children) if (o.head) { if (!prepared.has(o)) prepare(o); if (o.visible) figures.push(o); } // figures (anything with a head)
    if (figures.length > 12) { const c = stage.camera.position; figures.sort((p, q) => p.position.distanceToSquared(c) - q.position.distanceToSquared(c)); figures.length = 12; }
    figures.forEach((o, i) => { o.head.getWorldPosition(SU.lookCenters.value[i]); o.head.getWorldQuaternion(figQ[i]); figTone[i] = skinTone(o.head); }); SU.lookCount.value = figures.length;
    const spec = rigApi.enabled && shot ? specOf(shot, t) : null;
    if (!spec) { off(); current.actors = []; if (cam?.look && cam?.pos) { current.distance = cam.pos.distanceTo(cam.look); current.size = shotSize(cam.fov ?? 40, current.distance); } return; }
    const at = subjectPoint(spec.subject, SP) ?? cam?.look ?? null;
    current.actors = (Array.isArray(spec.subject) ? spec.subject : [spec.subject]).filter(a => a?.isObject3D);
    for (const a of current.actors) if (!prepared.has(a)) prepare(a);
    // in a backlit look the key is itself the strong edge: it goes to the side of the head the lens sees, the rim to the far one
    // side: 'face' is read once a shot (the first frame of it the rig lights) and kept: a head that turns inside a shot
    // must not swing the key across the lens. With several faces it is the one turned furthest from the lens.
    let side = spec.side ?? -1;
    if (spec.side === 'face') {
      const memo = shot.lookOf ?? shot; let fs = faceSides.get(memo);
      if (fs === undefined) {
        const far = current.actors.reduce((p, a) => Math.abs(faceTurn(a, stage.camera)) > Math.abs(faceTurn(p, stage.camera)) ? a : p, current.actors[0]);
        fs = faceSide(far, stage.camera); faceSides.set(memo, fs);
      }
      side = fs * (spec.look.key.az >= 120 ? -1 : 1);
    }
    apply(spec.look, { camera: stage.camera, subject: at, side, rimSide: spec.rimSide ?? -side, keyDir: spec.keyDir, size: spec.size, t, memo: shot.lookOf ?? shot, local: spec.local !== false });
  }
  /** Each shot that names a look gets the look's lens (focused on the subject, the background blurred by the look's
   *  amount for the shot's size), unless the shot or its camera sets a lens of its own. */
  function shots(list) {
    return list.map(shot => {
      if (!shot.look || shot.lens) return shot;
      const cam = shot.cam, F = new T.Vector3();
      return {
        ...shot, lookOf: shot,
        cam: (t, k) => {
          const c = cam(t, k); if (c.lens) return c;
          const spec = rigApi.enabled ? specOf(shot, t) : null; if (!spec) return c;
          const focus = (facePoint(spec.subject, F) ?? subjectPoint(spec.subject, F))?.clone() ?? c.look.clone(), d = focus.distanceTo(c.pos);
          return { ...c, lens: { fstop: lookLens(spec.look, c.fov, d, spec.size).fstop, focus } };
        },
      };
    });
  }

  /** A lamp, a brazier, a window: a box brighter than white (it blooms) and a point light of its colour. Returns
   *  { group, light, glow, set(level) } (level 0..1 dims both: a fire flickers with set(.8 + .2 * noise(t))). */
  function practical({ at = [0, 0, 0], color = '#ffb060', intensity = 6, distance = 14, size = [.3, .3, .3], glow = 3, unlit = '#2c2a30', halo = 0, haloStrength = .5, haloColor = color, parent = scene } = {}) {
    const group = new T.Group(); group.position.set(...at); parent.add(group);
    const base = new T.Color(color), lit = base.clone().multiplyScalar(glow), dark = unlit ? new T.Color(unlit) : null, mat = new T.MeshBasicMaterial({ color: lit.clone() });
    const box = new T.Mesh(new T.BoxGeometry(...size), mat); group.add(box);
    const light = new T.PointLight(base, intensity, distance, 2); group.add(light);
    // halo (blocks): the lamp's glow in the air round it, a soft disc that faces the lens and adds haloColor (the lamp's
    // colour unless given: mist lit by a warm lamp in blue air is pale blue) (the
    // renderer's lit air follows the key only; a lamp in mist has a halo some 3-4 blocks wide)
    let disc = null;
    if (halo > 0 && typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      // a core at the lamp and a wide shoulder: the mist round a lamp is brightest over a third of its width, not at a point
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,255,255,.6)'); gr.addColorStop(.4, 'rgba(255,255,255,.36)'); gr.addColorStop(.7, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      disc = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), color: new T.Color(haloColor).multiplyScalar(haloStrength), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      disc.scale.setScalar(halo * 2); disc.renderOrder = 2; group.add(disc);
    }
    // unlit: the colour of the lamp when it is out (null: nothing to see when out, as for a fire)
    return { group, light, glow: box, halo: disc, set(level) { light.intensity = intensity * level; box.visible = level > .001 || !!dark; mat.color.copy(dark ?? lit).lerp(lit, Math.min(1, level)); if (disc) { disc.visible = level > .001; disc.material.opacity = Math.min(1, level); } } };
  }

  const rigApi = { apply, off, frame, shots, practical, prepare, current, fill, rim, bounce, sky, mute, shade: SU, LOOKS, enabled };
  if (install) {
    const before = stage.onFrame; stage.onFrame = (t, shot, cam) => { before?.(t, shot, cam); frame(t, shot, cam); };
    // L on a film page or a Theater bundle: every look off, and on again, at the moment on screen (a before and after
    // of any shot). The film's own light() lights the shots while they are off.
    globalThis.addEventListener?.('keydown', e => {
      if ((e.key !== 'l' && e.key !== 'L') || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(e.target?.tagName ?? '')) return;
      rigApi.enabled = !rigApi.enabled;
      const th = globalThis.pilot?.theater; try { if (th) th.renderFrame(th.getMetrics().position); } catch { /* the next frame shows it */ }
    });
  }
  return rigApi;
}

/**
 * Measure the frame the page has just drawn (film/scripts/check-film-look.mjs calls it through window.pilot.lookProbe).
 *   createLookProbe({ stage, rig, cast, render: t => pilot.renderFrame(t) })(t, { subject })
 *     -> { frame, face, behind, subject, around, rim, sharp, size, night, problems }
 * It draws the frame with `render` (film grain off for the measurement); without `render`, call it after the frame is drawn. The picture is read from the WebGL canvas (before the page's overlays); the
 * subject's pixels come from two depth renders (the subject alone, then everything): where the two agree, the subject
 * is what the lens sees. The face is the square of the head that faces the lens; `behind` is the ring round it that is
 * not subject; `around` the band just outside the whole subject.
 */
export function createLookProbe({ stage, rig, cast = [], render }) {
  const { renderer, scene, camera } = stage;
  const MW = 480, MH = 270;
  const rtA = new T.WebGLRenderTarget(MW, MH), rtB = new T.WebGLRenderTarget(MW, MH);
  const depthMat = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  const a = new Uint8Array(MW * MH * 4), b = new Uint8Array(MW * MH * 4);
  const V = new T.Vector3(), Q = new T.Quaternion(), F = new T.Vector3();

  function depthPass(target, buf) {
    const keep = { over: scene.overrideMaterial, bg: scene.background, fog: scene.fog, rt: renderer.getRenderTarget(), clear: renderer.getClearColor(new T.Color()), alpha: renderer.getClearAlpha(), tone: renderer.toneMapping };
    scene.overrideMaterial = depthMat; scene.background = null; scene.fog = null; renderer.toneMapping = T.NoToneMapping;
    renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, MW, MH, buf);
    scene.overrideMaterial = keep.over; scene.background = keep.bg; scene.fog = keep.fog; renderer.toneMapping = keep.tone;
    renderer.setRenderTarget(keep.rt); renderer.setClearColor(keep.clear, keep.alpha);
  }

  return function probe(t, { subject } = {}) {
    // with `render` the probe draws the frame itself, without film grain: grain is the sharpest thing in a dark, soft
    // background and would hide the depth of field from the measurement (the reference's frames have none)
    const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, sx = W / MW, sy = H / MH;
    const draw = () => { if (render) { const c = stage.cineRenderer, grain = c?.settings.grain; if (c) c.settings.grain = 0; try { render(t); } finally { if (c) c.settings.grain = grain; } } };
    /** The frame on the canvas, top row first, and the same at the mask's size (box average). */
    const grab = () => {
      const raw = new Uint8Array(W * H * 4);
      renderer.setRenderTarget(null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, raw);
      const px = new Uint8Array(W * H * 4);
      for (let y = 0; y < H; y++) px.set(raw.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      const small = new Uint8Array(MW * MH * 4);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        let r = 0, g = 0, bl = 0, n = 0;
        for (let v = Math.floor(y * sy); v < Math.floor((y + 1) * sy); v++) for (let u = Math.floor(x * sx); u < Math.floor((x + 1) * sx); u++) { const i = (v * W + u) * 4; r += px[i]; g += px[i + 1]; bl += px[i + 2]; n++; }
        const o = (y * MW + x) * 4; small[o] = r / n; small[o + 1] = g / n; small[o + 2] = bl / n; small[o + 3] = 255;
      }
      return { px, small };
    };
    // The rim as light: the same frame drawn first without the rim (its lamp and the edge it adds to the figures), so
    // what the rim adds on the subject's outline can be measured. A frame with no rim light adds nothing, whatever
    // its figures are painted like (measuring an edge against the body beside it scored flat light higher than a look).
    let unrimmed = null, flat = null;
    if (render && rig?.mute && rig.enabled !== false) { rig.mute.rim = true; try { draw(); unrimmed = grab().small; } finally { rig.mute.rim = false; } }
    // The face's paint: the same frame under one flat light from the lens (close shots: the cheeks are judged there).
    // Two rectangles either side of a nose compare a white beard with bare skin; the paint is divided out with this.
    if (unrimmed && rig.current.on && rig.current.size === 'close') { rig.mute.model = true; try { draw(); flat = grab().small; } finally { rig.mute.model = false; } }
    draw();
    const { px, small } = grab();
    const L = rig?.current.look;
    const out = { t, look: rig?.current.name ?? null, size: rig?.current.size ?? 'medium', night: !!L?.night, backlit: !!L?.backlit, figureMax: L?.figure ?? null, frame: frameStats(px, W, H, { step: 3 }) };
    const actors = (subject ? [].concat(subject) : rig?.current.actors?.length ? rig.current.actors : cast).filter(o => o?.isObject3D && o.visible);
    if (!actors.length) { out.problems = judgeLook(out); return out; }

    // the subject's pixels
    const shown = scene.children.map(c => c.visible), keepOn = new Set();
    for (const act of actors) for (let o = act; o; o = o.parent) keepOn.add(o);
    scene.children.forEach(c => { if (!keepOn.has(c)) c.visible = false; });
    depthPass(rtA, a);
    scene.children.forEach((c, i) => { c.visible = shown[i]; });
    depthPass(rtB, b);
    const mask = new Uint8Array(MW * MH); let count = 0;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { // render targets read bottom row first
      const i = ((MH - 1 - y) * MW + x) * 4;
      if ((a[i] | a[i + 1] | a[i + 2] | a[i + 3]) && a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) { mask[y * MW + x] = 1; count++; }
    }
    out.subjectShare = +(count / (MW * MH)).toFixed(4);
    if (count < 40) { out.problems = judgeLook(out); return out; }
    out.subject = frameStats(small, MW, MH, { mask });
    // the band just outside the subject (6 mask pixels)
    const near = new Uint8Array(MW * MH), R = 6;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!mask[y * MW + x]) {
      search: for (let dy = -R; dy <= R; dy += 2) for (let dx = -R; dx <= R; dx += 2) { const u = x + dx, v = y + dy; if (u >= 0 && v >= 0 && u < MW && v < MH && mask[v * MW + u]) { near[y * MW + x] = 1; break search; } }
    }
    out.around = frameStats(small, MW, MH, { mask: near });
    out.subjectOff = offShare(small, MW, MH, { mask }, out.around);
    out.rim = rimStats(small, MW, MH, mask, { band: 3, upper: .6 });
    let headHalf = 0;

    // the face that looks most at the lens
    camera.updateMatrixWorld(); let best = null;
    for (const act of actors) {
      const head = act.head; if (!head) continue;
      head.getWorldPosition(V); head.getWorldQuaternion(Q);
      const s = act.scale?.x ?? 1; V.y += .3 * s;
      const toCam = F.copy(camera.position).sub(V), dist = toCam.length(); toCam.divideScalar(dist);
      const facing = new T.Vector3(0, 0, -1).applyQuaternion(Q).dot(toCam);
      const ndc = V.clone().project(camera); if (ndc.z > 1 || Math.abs(ndc.x) > 1.05 || Math.abs(ndc.y) > 1.05) continue;
      const half = .25 * s * camera.projectionMatrix.elements[5] / dist * MH / 2; // half a head's width in mask pixels
      if (facing > .3 && (!best || facing * half > best.score)) best = { score: facing * half, cx: (ndc.x * .5 + .5) * MW, cy: (1 - (ndc.y * .5 + .5)) * MH, half, who: act.name };
    }
    if (best && best.half >= 3) {
      const { cx, cy, half } = best, rect = { x: cx - half * .8, y: cy - half * .75, w: half * 1.6, h: half * 1.6 };
      out.face = { ...frameStats(small, MW, MH, { rect, mask }), who: best.who, px: Math.round(half * 2 * sx) };
      headHalf = half;
      // the two cheeks of that face: the same plane, left and right of the nose, below the eyes
      const cheek = (x0, buf = small) => frameStats(buf, MW, MH, { rect: { x: x0, y: cy - half * .15, w: half * .6, h: half * .7 }, mask });
      const cl = cheek(cx - half * .78), cr = cheek(cx + half * .18);
      if (cl.n > 8 && cr.n > 8) {
        // lit: the brighter cheek. paint: the two cheeks under flat light (1: the same paint). ratio: lit to shade with
        // the paint divided out when there is a flat frame
        let k = cl.mean / Math.max(.01, cr.mean), paint = null;
        if (flat) { const fl = cheek(cx - half * .78, flat), fr = cheek(cx + half * .18, flat); if (fl.mean > .02 && fr.mean > .02) { paint = fl.mean / fr.mean; k /= paint; } }
        out.cheeks = { left: cl.mean, right: cr.mean, lit: Math.max(cl.mean, cr.mean), ratio: +Math.max(k, 1 / k).toFixed(2), ...(paint ? { paint: +paint.toFixed(2) } : {}) };
      }
      const ring = new Uint8Array(MW * MH);
      for (let y = Math.max(0, Math.floor(cy - half * 2.6)); y < Math.min(MH, cy + half * 2.2); y++) for (let x = Math.max(0, Math.floor(cx - half * 2.8)); x < Math.min(MW, cx + half * 2.8); x++) if (!mask[y * MW + x] && (Math.abs(x - cx) > half * 1.1 || Math.abs(y - cy) > half * 1.1)) ring[y * MW + x] = 1;
      out.behind = frameStats(small, MW, MH, { mask: ring });
    }
    // what the rim adds: inside the subject's outline, over its upper 60%, in a band 8% of a head wide (the reference's
    // rim is a band of 8-9% of the head; 3 mask pixels at least)
    if (unrimmed) {
      const band = Math.max(3, Math.min(12, Math.round(headHalf * .16))), add = [];
      let top = MH, bottom = 0; for (let i = 0; i < mask.length; i++) if (mask[i]) { const y = Math.floor(i / MW); if (y < top) top = y; if (y > bottom) bottom = y; }
      const yMax = top + (bottom - top) * .6, lum = (p, i) => (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]) / 255;
      // spread: of what the rim adds on the outline, how much is still there 15% of a head (6 mask pixels at least)
      // further in. A band on the outline: under a third. A rim that lights the whole plane: all of it (round 02: a
      // helmet side red over 40% of the head scored better than an edge)
      // (measured when a head is 160 px or more wide at 1920: smaller, the band is thinner than a pixel of this mask)
      const inward = Math.round(headHalf * .3), wideEnough = headHalf >= 20; let onEdge = 0, inside = 0, pairs = 0;
      for (let y = top; y <= yMax; y++) for (let x = 0; x < MW; x++) {
        const i = y * MW + x; if (!mask[i]) continue;
        let edge = null;
        for (const [dx, dy] of [[band, 0], [-band, 0], [0, -band], [band, -band], [-band, -band]]) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= MW || !mask[v * MW + u]) { edge = [dx, dy]; break; } }
        if (!edge) continue;
        const gain = lum(small, i * 4) - lum(unrimmed, i * 4); add.push(gain);
        if (gain < .05 || !wideEnough) continue;
        const n = Math.hypot(edge[0], edge[1]), u = Math.round(x - edge[0] / n * inward), v = Math.round(y - edge[1] / n * inward);
        if (u < 0 || v < 0 || u >= MW || v >= MH || !mask[v * MW + u]) continue; // the part is thinner than that: nothing to flood
        onEdge += gain; inside += Math.max(0, lum(small, (v * MW + u) * 4) - lum(unrimmed, (v * MW + u) * 4)); pairs++;
      }
      add.sort((p, q) => p - q);
      if (add.length >= 8) out.rimLight = { gain: +add[Math.floor(add.length * .9)].toFixed(3), share: +(add.filter(v => v >= .05).length / add.length).toFixed(3), n: add.length, band, ...(pairs >= 8 ? { spread: +(inside / onEdge).toFixed(2), pairs } : {}) };
    } else if (rig && render) out.rimLight = { gain: 0, share: 0, n: 0 }; // a shot the rig does not light has no rim light of the rig's
    else out.rimEdge = out.rim.gain;                                      // no rig: the outline against the body beside it
    // depth of field: the subject's acutance against that of what is far behind it. "Far" comes from the depth of the
    // second render (three's RGBA packing: the first three bytes are the depth buffer's value, most significant first):
    // more than 2.2 subject distances away, so a second figure standing near the subject is not called background.
    const near_ = camera.near, far_ = camera.far, depthAt = i => ((b[i] | b[i + 1] | b[i + 2] | b[i + 3]) ? near_ * far_ / (far_ - (b[i] * 65536 + b[i + 1] * 256 + b[i + 2]) / 16777216 * (far_ - near_)) : Infinity);
    const depths = []; for (let y = 0; y < MH; y += 2) for (let x = 0; x < MW; x += 2) if (mask[y * MW + x]) depths.push(depthAt(((MH - 1 - y) * MW + x) * 4));
    depths.sort((p, q) => p - q); const dSub = depths[depths.length >> 1] ?? 0, want = rig?.current.distance;
    const trust = dSub > 0 && (!want || Math.abs(dSub - want) / want < .6); // the packing is as expected
    let top = MH, bottom = 0; for (let i = 0; i < mask.length; i++) if (mask[i]) { const y = Math.floor(i / MW); if (y < top) top = y; if (y > bottom) bottom = y; }
    const upper = top + (bottom - top) * .6, subj = new Uint8Array(W * H), bg = new Uint8Array(W * H); let nBg = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const mx = Math.min(MW - 1, Math.floor(x / sx)), my = Math.min(MH - 1, Math.floor(y / sy)), i = my * MW + mx;
      if (mask[i]) { if (my <= upper) subj[y * W + x] = 1; continue; }
      if (near[i]) continue;
      if (trust ? depthAt(((MH - 1 - my) * MW + mx) * 4) > Math.max(dSub * 2.2, dSub + 6) : true) { bg[y * W + x] = 1; nBg++; }
    }
    out.subjectDistance = +dSub.toFixed(2); out.depthTrusted = trust;
    // sharpness at a third of 1920 pixels: a texture's pixels survive it, the one-pixel noise of a few lens samples does not
    const cell = Math.max(1, Math.round(W / 640));
    if (nBg > W * H * .03) out.sharp = { subject: acutance(px, W, H, { mask: subj, cell }), background: acutance(px, W, H, { mask: bg, cell }) };
    out.problems = judgeLook(out);
    return out;
  };
}

export { LOOK_LIMITS, judgeLook };
