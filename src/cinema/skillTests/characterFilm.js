// Skill test for film/guides/CHARACTER.md: one rigged figure with a painted, acting face tries on three costumes at a
// village tailor's screen, and moves in each the way the guide asks:
//   - Act I, the traveller: sets off from a standstill, walks the road (two steps a second, arms against the legs),
//     slows into a stop, looks at the screen with the eyes and head first, walks round the screen
//   - Act II, the soldier: bursts out at a run (lean, pumping arms, ~4 m/s), stops, turns on the spot with small steps,
//     runs back
//   - Act III, the lord: a stately walk, half turns on the spot to show the cape, a profile, a wave, a bow
// Every costume is cut flush with the body on purpose (characterOutfits.js); outfitLayers.js watchLayers settles the
// layers every frame, so nothing may flicker. window.pilot.layerReport() tests every frame of the film for it.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { CHARACTER_STORY as story } from './characterStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease, lerp } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { part } from '../ironFigure.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { route, timed } from '../cineGait.js';
import { watchLayers, layerConflicts, partName, DEPTH_STEP } from '../../outfitLayers.js';
import { createFlickerProbe, orbitViews } from '../cineFlicker.js';
import { buildOutfits } from './characterOutfits.js';
import { stillness } from '../cineStory.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';

const { person, worn, pixels } = CAST_KIT;
const PI = Math.PI;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ------------------------------------------------------------------ set: a village green with a tailor's screen
const GY = 3;
const stage = await createStage({ seed: 77, chunks: 4, cine: true });
const { scene, put, fill } = stage;
for (let x = -40; x <= 40; x++) for (let z = -30; z <= 30; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const road = z >= 0 && z <= 2 && Math.abs(x) <= 34;
  put(x, 2, z, road ? (rand(x, z, 3) < .3 ? B.GRAVEL : B.COBBLESTONE) : B.GRASS);
  fill(x, 3, z, x, 14, z, B.AIR);
  // flowers only well away from the walking line and from every camera (z 0..10 is kept clear)
  if (!road && (z < -5 || z > 11) && rand(x, z, 5) < .05) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
// the tailor's screen: oak posts at x 1 and 5, a wool cloth 3 high between them, its back to the green
for (let y = GY; y < GY + 3; y++) {
  put(1, y, -2, B.OAK_LOG); put(5, y, -2, B.OAK_LOG);
  for (let x = 2; x <= 4; x++) put(x, y, -2, y === GY + 2 ? B.RED_WOOL : B.WHITE_WOOL);
}
put(6, GY, -2, B.BARREL); put(7, GY, -2, B.BARREL); put(6, GY, -1, B.HAY_BLOCK);
// cottages behind the green (z -14..-10): oak plank walls on log corners, spruce roofs
function cottage(x0, z0, w = 6, d = 5, h = 4) {
  for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) for (let y = GY; y < GY + h; y++) {
    const edgeX = x === x0 || x === x0 + w - 1, edgeZ = z === z0 || z === z0 + d - 1;
    if (!edgeX && !edgeZ) continue;
    const corner = edgeX && edgeZ, window = !corner && y === GY + 2 && ((x - x0) % 3 === 1 || (z - z0) % 3 === 1);
    put(x, y, z, corner ? B.OAK_LOG : window ? B.GLASS ?? B.OAK_PLANKS : B.OAK_PLANKS);
  }
  for (let i = 0; i <= Math.ceil(d / 2); i++) for (let x = x0 - 1; x <= x0 + w; x++) {
    put(x, GY + h + i, z0 - 1 + i, B.SPRUCE_PLANKS); put(x, GY + h + i, z0 + d - i, B.SPRUCE_PLANKS);
  }
  put(x0 + Math.floor(w / 2), GY, z0 + d - 1, 0); put(x0 + Math.floor(w / 2), GY + 1, z0 + d - 1, 0);
}
cottage(-17, -15); cottage(-6, -16, 7, 6); cottage(9, -15);
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
tree(-24, -7); tree(20, -8, 6); tree(-30, 14); tree(28, 16, 6);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -170, 0, 1, 16, 0x5f8a4a, 2], [170, 0, 1, 0, 14, 0x6a9050, 4], [-170, 0, 1, 0, 14, 0x648c4c, 6], [0, 170, 0, -1, 16, 0x5a8448, 8],
]), { groundAt: () => GY });

const DAY = {
  sun: [-.42, .8, .44], sunColor: 0xfff1da, sunI: 3.1, hemiSky: 0x9cc4ef, hemiGround: 0x6a8a4a, hemiI: 1.4,
  top: 0x4f86d0, horizon: 0xc4dcf0, glow: 0xfff0c8, fog: 0xc8dcef, exposure: 1.0, hills: 0x5f8a4a, focus: [0, 3, 0],
};
const light = () => applyLook(stage, DAY);

// ------------------------------------------------------------------ the figure: Kai, a young villager
const kai = person({
  name: 'kai',
  skin: '#d9a47c',
  robe: '#3c5478',
  front: g => { worn('#3c5478', 2, .08)(g); g.r(.4, 0, .2, .16, '#d9a47c'); g.r(.44, .16, .12, .3, '#2e4262'); CAST_KIT.belt('#4a2c18', '#b4b8be', .82)(g); },
  skirt: false,
  legs: '#4a3a2c',
  boot: '#2a1c12',
  sleeve: '#33496a',
  cuff: '#d9a47c',
  hair: '#3a2414',
  face: { iris: '#3a5a8a', brow: '#2a1a0e', hair: ['#3a2414', 5], lip: '#a86a52' },
});
const ermine = c => g => { pixels(c, 10, 4, .05, 3)(g); for (let i = 0; i < 9; i++) g.r(((i * 37) % 97) / 97 * .9 + .03, ((i * 53) % 89) / 89 * .7 + .1, .045, .14, '#151515'); };
const OUT = buildOutfits(kai, part, { paint: (c, s) => ({ all: worn(c, s, .12) }), trim: c => ({ all: ermine(c) }) });
const cast = [kai];
for (const a of cast) scene.add(a);

// ------------------------------------------------------------------ the routes (cineGait.js: the path drives the body)
const SCREEN = v(3.5, GY + 1.6, -1.5);
// Act I: walk 7.8 m from a standstill, stop, look at the screen, walk round its left post to stand behind it
const H = [2.4, -3.0];
const K1 = [[0, -8.0, 1.4], [5.6, -0.2, 1.4], ...timed(6.4, 10.4, [[-0.2, 1.4], [0.3, -2.7], H])];
// Act II: run out round the post and down the road, stop, turn on the spot, run back behind the screen
const K2 = [...timed(10.8, 14.4, [H, [0.0, -2.6], [-1.6, 0.8], [-10.5, 1.6]]), [14.42, -10.5, 1.6, { yaw: -PI / 2 }],
  ...timed(15.2, 18.8, [[-10.5, 1.6], [-1.6, 0.9], [0.0, -2.6], H])];
// Act III: a stately walk out to the front of the screen, facing the green; half turns to show the cape; a profile
const K3 = [...timed(19.2, 23.7, [H, [0.1, -2.7], [-0.2, 0.6]], { yaw: PI }),
  [24.6, -0.2, 0.6, { yaw: 0.02 }], [26.0, -0.2, 0.6, { yaw: PI }], [27.2, -0.2, 0.6, { yaw: -PI / 2 }], [28.4, -0.2, 0.6, { yaw: PI }]];
const R1 = route(K1, { leg: kai }), R2 = route(K2, { leg: kai }), R3 = route(K3, { leg: kai });
const SWAP1 = 10.6, ACT2 = 10.75, SWAP2 = 19.0, ACT3 = 19.1, WAVE0 = 29.0, WAVE1 = 30.4, BOW0 = 30.5, BOW1 = 31.9;
const routeAt = t => (t < ACT2 ? R1 : t < ACT3 ? R2 : R3);
const outfitAt = t => (t < SWAP1 ? 'traveler' : t < SWAP2 ? 'soldier' : 'lord');
const where = t => routeAt(t)(t);

const D = await createDirector({ story, stage, cast, audioDir: null });
D.expressions('kai', [[0, 'calm'], [4.6, 'curious'], [6.6, 'hopeful'], [10.75, 'determined'], [14.2, 'stern'], [15.1, 'fierce'],
  [18.6, 'calm'], [19.1, 'proud'], [24.4, 'knowing'], [28.8, 'joy'], [30.5, 'warm']]);

/** The head turned toward a world point, within the neck's reach, eased in and out over [t0, t1]. */
function lookAt(w, p, t, t0, t1) {
  const k = smooth(t0, t0 + .35, t) * (1 - smooth(t1 - .35, t1, t));
  const yawTo = Math.atan2(-(p.x - w.x), -(p.z - w.z));
  return { headYaw: clamp(wrap(yawTo - w.yaw), -1.1, 1.1) * k, headPitch: -.06 * k };
}

function directAll(t) {
  const w = where(t);
  OUT.show(outfitAt(t));
  let q = {};
  if (t < ACT2) {
    // eyes and head go to the screen as he slows, before the body turns toward it
    if (t > 4.4 && t < 7.4) q = lookAt(w, SCREEN, t, 4.4, 7.4);
  } else if (t < ACT3) {
    // the runner looks ahead down the road; on the stop he glances back the way he came
    if (t > 14.2 && t < 15.3) q = { headYaw: .35 * Math.sin((t - 14.2) / 1.1 * PI) };
  } else {
    if (t > 21.6 && t < 23.9) q = lookAt(w, v(-1.5, GY + 1.6, 8), t, 21.6, 23.9);
    // the wave: the right arm up, the forearm swinging from the elbow; the head tipped toward the green
    if (t >= WAVE0 && t < WAVE1) {
      const k = smooth(WAVE0, WAVE0 + .3, t) * (1 - smooth(WAVE1 - .3, WAVE1, t));
      q = { armR: [2.55 * k, (.28 + .3 * Math.sin((t - WAVE0) * 9)) * k], elbowR: .45 * k, headRoll: -.08 * k, twist: -.08 * k, lean: .02 };
    }
    // the bow: the right hand to the chest, the body folding from the hips, the head going down last
    if (t >= BOW0 && t < BOW1) {
      const k = smooth(BOW0, BOW0 + .5, t) * (1 - smooth(BOW1 - .4, BOW1, t));
      const kh = smooth(BOW0 + .2, BOW0 + .7, t) * (1 - smooth(BOW1 - .5, BOW1, t));
      q = { lean: .5 * k, armR: [.95 * k, -.32 * k], elbowR: 1.5 * k, armL: [-.25 * k, .12 * k], headPitch: .3 * kh };
    }
  }
  D.act(kai, w, t, q);
  kai.updateMatrixWorld(true);
  // the layers are settled after the body is posed and before it is drawn (CHARACTER.md "When to run it")
  watchLayers(kai);
}

// ------------------------------------------------------------------ shots
const at = (t, dy = 1.2) => { const w = where(t); return v(w.x, GY + dy, w.z); };
const shots = [
  { at: 0.0, scene: 'green', name: 'Kai sets off',
    cam: (t, k) => ({ pos: v(-3.6 + .8 * k, GY + 1.75, 8.6), look: at(t, 1.1), fov: 42 }) },
  { at: 2.6, scene: 'green', name: 'Walking: side track',
    cam: t => { const p = at(t); return { pos: v(p.x + .3, GY + 1.2, 6.0), look: v(p.x + .3, GY + 1.0, 1.4), fov: 36 }; } },
  // from the screen's side of the road: his face as he slows and turns his head to the screen
  { at: 4.8, scene: 'green', name: 'The hood and bracers',
    cam: (t, k) => { const p = at(Math.min(t, 5.6), 1.55); return { pos: v(2.7 - .2 * k, GY + 1.7, .2), look: p, fov: 30, lens: { fstop: 2.8 } }; } },
  { at: 6.6, scene: 'green', name: 'Round the screen',
    cam: (t, k) => ({ pos: v(-1.0, GY + 2.0, 7.8 - .4 * k), look: v(lerp(0, 1.6, ease(k)), GY + 1.2, lerp(.4, -1.6, ease(k))), fov: 44 }) },
  { at: 10.6, scene: 'green', name: 'The soldier runs out',
    cam: t => ({ pos: v(-4.4, GY + .95, 4.2), look: new T.Vector3().lerpVectors(v(-.4, GY + 1.1, -1.6), at(t, 1.1), smooth(10.9, 11.9, t)), fov: 44 }) },
  // ahead of the runner and to the side: his front three-quarters
  { at: 12.4, scene: 'green', name: 'Running: tracking',
    cam: t => { const p = at(t); return { pos: v(p.x - 4.4, GY + 1.2, 5.4), look: v(p.x - .6, GY + 1.1, 1.5), fov: 38 }; } },
  { at: 14.0, scene: 'green', name: 'Stop and turn',
    cam: () => ({ pos: v(-8.0, GY + .85, 5.0), look: v(-10.3, GY + .95, 1.6), fov: 46 }) },
  { at: 15.5, scene: 'green', name: 'Running back',
    cam: t => { const p = at(t); return { pos: v(p.x + 6.4, GY + 1.5, 3.2), look: v(p.x, GY + 1.2, 1.5), fov: 36 }; } },
  { at: 17.4, scene: 'green', name: 'Behind the screen again',
    cam: (t, k) => ({ pos: v(-1.0, GY + 2.0, 7.8), look: v(lerp(-1.2, 1.6, ease(k)), GY + 1.2, lerp(1.2, -1.6, ease(k))), fov: 44 }) },
  { at: 19.7, scene: 'green', name: 'The lord steps out',
    cam: (t, k) => ({ pos: v(1.2, GY + 1.5, 5.2 - .3 * k), look: new T.Vector3().lerpVectors(v(.6, GY + 1.3, -1.8), at(t, 1.3), smooth(20.2, 21.0, t)), fov: 42 }) },
  { at: 21.8, scene: 'green', name: 'A stately walk',
    cam: t => { const p = at(Math.min(t, 23.7), 1.7); return { pos: v(p.x - 1.7, GY + 1.75, p.z + 2.8), look: p, fov: 34, lens: { fstop: 2.8 } }; } },
  { at: 23.9, scene: 'green', name: 'Turning: the cape',
    cam: (t, k) => ({ pos: v(.9 - .3 * k, GY + 1.45, 4.8), look: v(-.2, GY + 1.2, .6), fov: 38 }) },
  { at: 27.0, scene: 'green', name: 'Profile: collar and crown',
    cam: (t, k) => ({ pos: v(.9 - .2 * k, GY + 1.9, 2.7), look: v(-.2, GY + 1.85, .6), fov: 30, lens: { fstop: 2.6 } }) },
  { at: 28.9, scene: 'green', name: 'The wave',
    cam: (t, k) => ({ pos: v(1.6, GY + 1.55, 4.3 - .2 * k), look: v(-.2, GY + 1.45, .6), fov: 38 }) },
  { at: 30.4, scene: 'green', name: 'The bow',
    cam: (t, k) => ({ pos: v(-1.6 + .3 * k, GY + 1.05, 5.1), look: v(-.2, GY + 1.05, .6), fov: 40 }) },
];

// ------------------------------------------------------------------ sound: a footfall on every step the gait takes
function footfalls() {
  const out = [];
  for (const [r, t0, t1, kind] of [[R1, 0, ACT2, 'walk'], [R2, ACT2, ACT3, 'run'], [R3, ACT3, story.duration, 'walk']]) {
    let prev = r(t0).phase;
    for (let t = t0 + 1 / 240; t < t1; t += 1 / 240) {
      const w = r(t);
      if (Math.floor(w.phase / PI) !== Math.floor(prev / PI) && (w.stride > .05 || w.moving)) out.push({ t, kind: w.run > .5 ? 'run' : kind === 'run' && w.speed > 1.8 ? 'run' : 'walk', armour: t >= SWAP1 && t < SWAP2, road: Math.abs(w.z - 1.5) < 1.5 });
      prev = w.phase;
    }
  }
  return out;
}
async function soundtrack() {
  const sr = 48000, len = Math.ceil(story.duration * sr);
  const ctx = new OfflineAudioContext(2, len, sr);
  const E = createEpicSound(ctx, { reverbSec: 1.1 });
  for (const f of footfalls()) {
    const gain = f.kind === 'run' ? .16 : .09;
    E.steps(f.t, f.t + .001, { rate: 1000, gain: f.road ? gain : gain * .6 });
    if (f.armour) E.mail(f.t + .01, { gain: f.kind === 'run' ? .09 : .05 });
  }
  E.strings(0, 11, ['D3', 'A3', 'F#4'], { gain: .026 });
  E.strings(11, 8.4, ['B2', 'F#3', 'D4'], { gain: .03, trem: .2 });
  E.strings(19.4, 13.1, ['G3', 'D4', 'B4'], { gain: .03 });
  for (const [t, n] of [[1.2, 'A4'], [2.4, 'F#4'], [3.6, 'D5'], [6.8, 'E5'], [8.2, 'D5'], [20.2, 'B4'], [21.6, 'D5'], [23.0, 'G5'], [29.7, 'B5'], [31.2, 'G5']]) E.flute(t, n, .9, { gain: .03 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

await D.mount({ shots, directors: { green: directAll }, reset: () => {}, light, grade: () => 'none', soundtrack, wavBase64 });

window.pilot.cast = cast;
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: tt => window.pilot.renderFrame(tt), cast, camera: stage.camera, ...o });
/** Every frame of the film (or of [from, to]): any pair of layers left flush on Kai after the frame is posed. */
window.pilot.layerReport = ({ from = 0, to = story.duration, step = 1 / story.fps } = {}) => {
  const found = [];
  for (let t = from; t <= to; t += step) {
    window.pilot.renderFrame(t);
    for (const k of layerConflicts(kai)) found.push({ t: +t.toFixed(3), outfit: outfitAt(t), a: partName(k.a), b: partName(k.b), gap: k.gap });
  }
  return found;
};
/** The gait the routes give, against CHARACTER.md's numbers: speed, steps a second, run or walk, facing vs travel. */
window.pilot.gaitReport = () => {
  const out = [];
  for (const [name, r, t0, t1] of [['walk', R1, .8, 5.0], ['walk round', R1, 7.0, 9.8], ['run out', R2, 11.8, 13.8], ['run back', R2, 15.8, 18.2], ['lord walk', R3, 20.0, 23.2]]) {
    const a = r(t0), b = r(t1), dist = Math.hypot(b.x - a.x, b.z - a.z);
    let off = 0; for (let t = t0; t < t1; t += .1) { const p = r(t), n = r(t + .1), dir = Math.atan2(-(n.x - p.x), -(n.z - p.z)); if (Math.hypot(n.x - p.x, n.z - p.z) > .02) off = Math.max(off, Math.abs(wrap(dir - p.yaw))); }
    out.push({ name, speed: +(dist / (t1 - t0)).toFixed(2), stepsPerSecond: +(Math.abs(b.phase - a.phase) / PI / (t1 - t0)).toFixed(2), run: +r((t0 + t1) / 2).run.toFixed(2), maxFacingOffDeg: Math.round(off * 180 / PI) });
  }
  return out;
};
window.pilot.footfalls = footfalls;

/** Flicker in pixels (cineFlicker.js): the film's camera at each time, and close orbit views round Kai at grazing
 *  angles. Returns [{ t, view, a, b, pixels }]. depth: { factor, units } tries another depth step. */
const FLICKER = createFlickerProbe({ renderer: stage.renderer });
window.pilot.flicker = ({ times = [2, 6, 12, 16, 22, 26, 28, 30], orbit = true, depth, minPixels = 10, size } = {}) => {
  const keep = { ...DEPTH_STEP }; if (depth) Object.assign(DEPTH_STEP, depth);
  const out = [];
  try {
    for (const t of times) {
      window.pilot.renderFrame(t);
      const cams = [stage.camera, ...(orbit ? orbitViews(kai, { camera: stage.camera }) : [])];
      for (const p of FLICKER([kai], cams, { minPixels, size })) out.push({ t, outfit: outfitAt(t), ...p });
    }
  } finally { Object.assign(DEPTH_STEP, keep); }
  return out;
};
