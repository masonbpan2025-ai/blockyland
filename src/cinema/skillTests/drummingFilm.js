// The drumming skill test (film/guides/DRUMMING.md; film/guides/tests/DRUMMING/STORY.md): a corps of four war drums
// before a host, a covered great drum in its middle and a warden behind it. Four acts and a before/after
// (drummingStory.js has the cut list, the beats and the labels). Everything a drummer does is src/cinema/cineDrum.js,
// through the performance and the lenses of drummingMoves.js (which film/guides/tests/DRUMMING/study.mjs also plays, on
// box figures, without a browser).
// This file is the set (a field, the camp behind), the cast (drummingCast.js: acting faces, surfaced figures), the host
// (instanced copies of two surfaced soldiers, standing in ranks by cineCrowdShots.standing), the faces (cineFaceAct.js
// faceScript, the drummers' beats from cineDrum.drumFace), the light (`natural`, a clear morning), the sound (every
// drum's strikes placed by cineDrum.playDrums from the list the arms are keyed by) and what a check needs.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { DRUMMING_STORY as story, AT, BEATS, CUES, tiredAt } from './drummingStory.js';
import { createDrumMoves, ROW } from './drummingMoves.js';
import { buildDrumCast, buildHostTemplates } from './drummingCast.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { shoulderCaps } from '../ironFigure.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { faceScript } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { createModelArmy } from '../cineArmy.js';
import * as AB from '../cineArmyBattle.js';
import * as CS from '../cineCrowdShots.js';
import * as SF from '../cineFigureSurface.js';
import * as DR from '../cineDrum.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ------------------------------------------------------------------ set: a field, the host's camp behind it
const GY = 3;
const stage = await createStage({ seed: 7411, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const dirt = B.COARSE_DIRT ?? B.DIRT;
// nothing stands where the corps, the host or a lens is: x -16..16, z -14..15
const open = (x, z) => x > -17 && x < 17 && z > -15 && z < 16;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const trodden = Math.abs(z - 1) < 2.2 && Math.abs(x) < 7 && rand(x, z, 9) < .55;      // the ground round the drums, worn
  put(x, 2, z, trodden || rand(x, z, 2) < .05 ? dirt : B.GRASS);
  fill(x, 3, z, x, 18, z, B.AIR);
}
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 46; z++) if (!open(x, z) && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-30, 22, 6], [-24, 30, 5], [-36, 8, 6], [-40, -6, 5], [31, 24, 6], [26, 32, 5], [38, 10, 6], [41, -8, 5], [-28, -24, 6], [27, -26, 5], [-14, 36, 6], [12, 38, 5], [0, 42, 6], [-42, 30, 5], [43, 31, 6], [-20, -34, 5], [18, -36, 6]]) tree(x, z, h);
// the camp, behind the host: tents of the game's wool, banners on poles
function tent(x0, z0, c = B.WHITE_WOOL, roof = B.CYAN_WOOL ?? B.BLUE_WOOL) {
  for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? roof : c);
}
for (const [x, z] of [[-15, 21], [-7, 24], [3, 23], [11, 21], [-22, 18], [18, 18]]) tent(x, z);
for (const [x, z] of [[-11, 18], [9, 18], [-1, 20]]) { for (let y = GY; y < GY + 8; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + 5; y < GY + 8; y++) { put(x + 1, y, z, B.CYAN_WOOL ?? B.BLUE_WOOL); put(x + 2, y, z, y === GY + 6 ? (B.YELLOW_WOOL ?? B.WHITE_WOOL) : (B.CYAN_WOOL ?? B.BLUE_WOOL)); } }
meshWorld(stage, { surfaces: { pbr: true } });
const groundAt = () => GY;
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f8a7a, 2], [175, 0, 1, 0, 14, 0x7a9282, 4], [-175, 0, 1, 0, 14, 0x74907e, 6], [0, 175, 0, -1, 16, 0x6a8878, 8],
]), { groundAt });
const SUN = [.5, .62, -.6];   // a morning sun in front of the corps and to its right, 38 degrees up: on every face that looks at the lens
const BASE = { sun: SUN, sunColor: 0xfff0d8, sunI: 3.2, hemiSky: 0xa8c8f0, hemiGround: 0x8a9468, hemiI: 1.0, top: 0x5a8ad0, horizon: 0xd8e8f0, glow: 0xfff2d0, fog: 0xd0e0ea, exposure: 1.0, hills: 0x6f8a7a, focus: [0, 3, 1] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ cast
const people = buildDrumCast(), corps = [people.oswin, people.hetta, people.dunn, people.rook], lord = people.aldous, cast = [...corps, lord];
for (const a of cast) { shoulderCaps(a); scene.add(a); }
const D = await createDirector({ story, stage, cast, audioDir: null });
const M = createDrumMoves({ corps, lord }, { GY, pose: (fig, w, t, q) => D.act(fig, w, t, q) });
for (const o of [...M.drums, M.great, M.cover, M.mallet]) scene.add(o);

// ------------------------------------------------------------------ the host: instanced copies of two surfaced soldiers, in ranks behind the warden
const templates = await buildHostTemplates();
const host = SF.createSurfacedArmy(scene, createModelArmy, { n: 96, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: [], weapon: 'sword' });
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
const UNITS = [-9.6, 0, 9.6].map((x, k) => AB.makeUnit({ id: 'host' + k, side: 'ally', rows: 4, cols: 7, anchor: [x, 5.4 + .5 * Math.abs(k - 1)], facing: [0, -1], spacing: 1.3, rowGap: 1.5, jitter: .13, seed: 41 + k, knots: noKnots }));
function drawHost(t) {
  // they stand in their ranks, each his own weight and look about; when the drums answer the swords come up, each in his own time
  const list = UNITS.flatMap(u => CS.standing(u, t, { y: GY })).map(f => {
    const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), on = smooth(AT.answer + .9 + 1.6 * h, AT.answer + 1.5 + 1.6 * h, t);
    if (on > 0) { f.brandish = on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h) + h * 9))); f.expr = 'fierce'; }
    return f;
  });
  host.army.draw(list); for (const m of host.meshes) m.visible = true;
  return list;
}

// ------------------------------------------------------------------ faces: the drummers' from their own strikes, the warden's from what he sees
const AHEAD = v(0, GY + 1.7, -40), names = cast.map(a => a.name), SKIN = DR.drumHead(M.great).C.clone();
const more = [-.12, 0, .06, .12];
const beats = [
  ...corps.flatMap((a, i) => DR.drumFace(a.name, M.sound[i].strikes, { tired: t => tiredAt(t, more[i]), look: AHEAD })),
  // the corps looks to the warden when he tears the cloth away, and to the front again when they answer
  ...corps.flatMap((a, i) => [{ t: CUES.pull + .5 + .12 * i, who: a.name, emotion: 'notice', look: 'aldous' }, { t: BEATS.alone[0] + .15 + .1 * i, who: a.name, emotion: 'surprise', look: 'aldous' }, { t: BEATS.alone[2] + .2, who: a.name, emotion: 'resolve', look: AHEAD }]),
  { t: 0, who: 'aldous', emotion: 'calm', look: 'hetta' },
  { t: AT.march + .2, who: 'aldous', emotion: 'resolve', look: AHEAD },
  { t: CUES.order + .15, who: 'aldous', emotion: 'shout', look: AHEAD, snap: true }, { t: CUES.order + 1.2, who: 'aldous', emotion: 'resolve', look: AHEAD },
  { t: AT.second + 1.6, who: 'aldous', emotion: 'doubt', look: 'dunn' }, { t: AT.third + 1.4, who: 'aldous', emotion: 'alarm', look: 'oswin' },
  { t: AT.doubt + .1, who: 'aldous', emotion: 'doubt', look: 'hetta' }, { t: AT.doubt + .75, who: 'aldous', emotion: 'fury', look: SKIN },
  { t: CUES.pull, who: 'aldous', emotion: 'fury', look: SKIN }, { t: CUES.take + .9, who: 'aldous', emotion: 'resolve', look: AHEAD },
  ...M.lordStrikes.filter(s => s.t < AT.answer).flatMap(s => [{ t: s.t - .12, who: 'aldous', emotion: 'shout', look: AHEAD, snap: true }, { t: s.t + .3, who: 'aldous', emotion: 'fury', look: AHEAD }]),
  { t: AT.answer + .4, who: 'aldous', emotion: 'resolve', look: AHEAD }, { t: AT.end - .85, who: 'aldous', emotion: 'shout', look: AHEAD, snap: true },
].sort((a, b) => a.t - b.t);
const script = faceScript({ cast: Object.fromEntries(cast.map(a => [a.name, a])), lines: [], duration: story.duration, opening: { oswin: 'calm', hetta: 'resolve', dunn: 'calm', rook: 'calm', aldous: 'calm' }, cuts: M.cuts, beats });

function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
function reset() {}
let HOST = [];
const play = t => {
  M.all(t);
  for (const a of cast) a.updateMatrixWorld(true);
  script.apply(t, names, { headShare: .45 });
  HOST = drawHost(t);
  settle();
};

// ------------------------------------------------------------------ shots: the moves' lenses, lit by `natural` (one clear morning)
// the lens: sharp on the few each shot is about, the host behind them soft (cineCrowdShots.fewSharp; CAMERA_SHOTS section 21)
const shots = rig.shots(M.shots.map(({ subject, few, soft, cam, ...s }) => ({ ...s, cam: (t, k) => CS.fewSharp(cam(t, k), few, { behind: 3.6, soft }), look: { name: 'natural', subject, time: 'day', sun: { dir: SUN }, fill: { intensity: .9 } } })));
const directors = Object.fromEntries(Object.keys(M.direct).map(scene_ => [scene_, play]));

// ------------------------------------------------------------------ sound: every stick on its drum, at the time its arm is keyed by
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 47 });
  E.wind(0, story.duration, { gain: .03 });
  E.murmur(AT.march, AT.first - AT.march, { gain: .035 });                                // the host behind the corps
  for (const s of M.sound) {
    DR.playDrums(E, s.strikes, { gain: s.gain, pitch: s.pitch, p: s.p });
    if (s.great) for (const x of s.strikes) E.explosionBass(x.t, { gain: .2 * x.power, len: .5 });     // the great drum is felt
  }
  // the before: the sticks' own clatter is not there (they land on nothing); a stick's tick on every good stroke of the solo
  for (const x of M.lists[1].filter(x => x.t < AT.march)) E.noise(x.t, .012, { f0: 2600, type: 'bandpass', q: 1.4, gain: .05 * x.power, r: .03, p: -ROW[1] / 7 });
  // the order: the warden's shout
  E.grunt(CUES.order + .25, { gain: .2, pitch: .8, vowel: 'a', len: .5 }); E.swish(CUES.order + .1, { gain: .08, len: .16 });
  // the third drum: breath after it; a stick that knocks the rim
  for (const [i, t] of [[0, AT.third + 2.9], [3, AT.third + 3.05], [1, AT.doubt + .3], [2, AT.doubt + .7], [3, AT.doubt + 1.1], [0, AT.rip + .2]]) { E.noise(t, .34, { f0: 900, f1: 500, type: 'bandpass', q: .7, gain: .05, a: .1, r: .2, p: -ROW[i] / 7 }); E.noise(t + .5, .3, { f0: 700, type: 'bandpass', q: .7, gain: .035, a: .12, r: .16, p: -ROW[i] / 7 }); }
  // the cloth torn off, landing; the mallet taken off the skin
  E.swish(M.pull.marks.grab, { gain: .22, len: .3, pitch: .6 }); E.noise(M.pull.marks.down, .1, { f0: 300, type: 'lowpass', gain: .12, r: .16, p: -.3 });
  E.noise(M.times.take.grab, .03, { f0: 500, type: 'lowpass', gain: .1, r: .08 });
  for (const t of BEATS.alone) { E.swish(t - .13, { gain: .12, len: .13, pitch: .8 }); E.grunt(t - .03, { gain: .1, pitch: .78, vowel: 'a', len: .22 }); }
  // the answer: the host's voice comes up under the drums
  E.roar(AT.answer + 1.2, AT.end - AT.answer - 1.4, { gain: .16, voices: 16, pitch: .9 });
  E.grunt(AT.end - .75, { gain: .16, pitch: .8, vowel: 'a', len: .5 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks and the critic
window.pilot.cast = cast;
window.pilot.crowd = () => HOST; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: M, script, host }; window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.times = { ...M.times, pull: M.pull.marks, beats: BEATS, at: AT };
/**
 * The drums of the film as it plays (film/scripts/check-film-drums.mjs; cineDrum.js auditDrumming): every stick on the
 * skin on the frame of its sound, in its fist, a whip and a rebound, an arm that is not swung from the shoulder, a body
 * that plays, nobody in step with another. `before: true` reads the "before" stretch instead (it must be named).
 * Also: a lens that films a drummer from behind (CAMERA: the corps is filmed from the front).
 */
window.pilot.checkDrums = async ({ before = false } = {}) => {
  const found = M.check({ before, posed: t => { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); } });
  if (!before) for (const s of shots) {
    const t = s.at + .2; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const p of M.players) { const m = p.mark, c = stage.camera.position, dot = -Math.sin(m.yaw) * (c.x - m.x) + -Math.cos(m.yaw) * (c.z - m.z); if (dot < 0) found.push({ kind: 'from-behind', who: p.name, hand: null, t: s.at, value: dot, text: `${p.name} is filmed from behind in "${s.name}"` }); }
  }
  return found;
};
