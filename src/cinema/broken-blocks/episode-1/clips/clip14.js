import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { gaitFor, legOf, route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { LANES, makeSets } from './clip14/sets.js';
import { END, E, FPS, FRAMES, LINES, S, SHOTS } from './clip14/timeline.js';
import { MIX, SOUND } from './clip14/sound.js';

export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX, SOUND };

const { stage, scene, at, light } = await makeSets();
const { PI } = Math;
const { lerp, smoothstep } = T.MathUtils;
const p = (...xyz) => new T.Vector3(...at(...xyz));
const ease = (a, b, t) => smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
const G = at(0, 4, 0)[1];
const fig = (id, name = id) => K.makeFigure(id, null, { name });
const [mordrek, maren, ilian, vex, walker, cultist] = await Promise.all([
  fig('mordrek'), fig('maren'), fig('princeIlian', 'ilian'), fig('vexAhl', 'vex'), fig('endWalker'), fig('witherCultist'),
]);
const cast = [mordrek, maren, ilian, vex];
K.robeWalking(mordrek); K.robeWalking(maren); // (long robe and bell skirt: robeWalk, guideline 16)
const story = { id: 'broken-blocks-1-clip14', title: '黑曜石之门', englishTitle: 'The Obsidian Door',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 28,
  duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
function hold(actor, pos, yaw, t, pose = {}) {
  const [x, y, z] = at(...pos);
  return director.still(actor, x, z, yaw, t, { y, ...pose });
}
function walk(actor, x, z, yaw, phase, stride, t, pose = {}) {
  const [wx, , wz] = at(x, 4, z);
  return director.act(actor, { x: wx, z: wz, yaw, phase, stride }, t, { y: G, ...pose });
}

for (const actor of [mordrek, maren, ilian]) {
  for (const object of Object.values(actor.props)) {
    if (object?.parent === actor.handR || object?.parent === actor.handL) object.visible = false;
  }
}

const actors = { mordrek, maren, ilian, vex };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { mordrek: 'resolve', maren: 'grief', ilian: 'doubt', vex: 'calm' },
  beats: [
    { who: 'mordrek', t: E.OATH_END + .15, emotion: 'resolve', amount: .8 },
    { who: 'maren', t: E.FILL + 1.2, emotion: 'alarm', amount: .55 },
    { who: 'ilian', t: E.FILL + 1.5, emotion: 'alarm', amount: .5 },
    { who: 'mordrek', t: E.VOID + 3.5, emotion: 'fear', amount: .55 },
    { who: 'maren', t: E.RISE - .2, emotion: 'fear', amount: .8 },
    { who: 'ilian', t: E.RISE + 1.2, emotion: 'grief', amount: .7 },
    { who: 'mordrek', t: E.RISE + 2.2, emotion: 'grief', amount: .5 },
  ],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, emotion: l.face === 'mordrek' ? 'fury' : 'resolve', amount: l.face === 'mordrek' ? .85 : .8 })),
});
function applyFaces(t, names) {
  for (const n of names) actors[n].updateMatrixWorld(true);
  face.apply(t, names, { headShare: .20 });
}

// Every move over the ground is walked on a route (cineGait.js: guideline 2): the feet keep pace, a turn on the spot is stepped.
// Arms: none move unless the story names them (guideline 17, B-34); the one named move is VII.3 "strikes flint and steel" (Mordrek's right hand, by IK).
const W = (x, z) => { const [wx, , wz] = at(x, 4, z); return [wx, wz]; };
const keysOf = list => list.map(([t, x, z, o]) => [t, ...W(x, z), ...(o ? [o] : [])]);
const M0 = [-83.5, 106.0], M1 = [-83.5, 108.75], M2 = [-89.5, 107.6];
const goM = route(keysOf([[0, ...M0, { yaw: PI }], [E.TURN, ...M0, { yaw: -.5 * PI }], [E.WALK, ...M0, { yaw: PI }], [E.WALK + 1, ...M0], [22.9, ...M1],
  [E.LEAVE, ...M1], [E.LEAVE + 3.1, ...M2], [E.LEAVE + 4, ...M2, { yaw: PI }]]), { leg: mordrek, turnTime: .8 });
function mordrekAct(t) {
  const swear = pulse(E.OATH + .3, E.OATH + 1, E.OATH_END - .8, E.OATH_END, t);
  const strike = ease(E.KNEEL, E.KNEEL + .6, t) * (1 - ease(E.LEAVE, E.LEAVE + .5, t));
  const bob = pulse(E.STRIKE1 - .08, E.STRIKE1 + .02, E.STRIKE1 + .05, E.STRIKE1 + .22, t) + pulse(E.STRIKE2 - .08, E.STRIKE2 + .02, E.STRIKE2 + .05, E.STRIKE2 + .22, t);
  director.act(mordrek, goM(t), t, { y: G, lean: .05 + .06 * swear + .34 * strike, crouch: .18 * strike,
    headPitch: t < E.TURN ? .06 : t < E.WALK ? -.04 : .04 + .22 * strike,
    ...(strike > .02 ? { ikR: p(-83.35, 5.42 + .05 * bob, 109.75), poleR: [.6, -.7, .1] } : {}) });
  applyFaces(t, ['mordrek']);
}

// Maren and Ilian: sit by the brazier; at VII.5 she rises, and they step to each other, turn and step back, walked (B-37)
const MA = [-85.7, 98.0], IL = [-85.7, 99.5], STAND = [-87.0, 99.3], R = E.RISE;
const goMa = route(keysOf([[0, ...MA, { yaw: 1.5 * PI }], [R + .9, ...MA], [R + 2.1, ...STAND, { yaw: PI }], [R + 3.2, ...STAND, { back: true }],
  [R + 4.6, STAND[0], STAND[1] - .8], [R + 5.0, STAND[0], STAND[1] - .8]]), { leg: maren, turnTime: .9 });
const goIl = route(keysOf([[0, ...IL, { yaw: 1.5 * PI }], [R + 1.4, ...IL, { yaw: PI }], [R + 3.2, ...IL, { back: true }],
  [R + 4.6, IL[0], IL[1] - .8], [R + 5.0, IL[0], IL[1] - .8]]), { leg: ilian, turnTime: .9 });
function campAct(t) {
  const up = ease(R, R + .9, t), upI = ease(R + .5, R + 1.4, t), alarm = ease(E.FILL + 1, E.FILL + 1.8, t);
  director.act(maren, goMa(t), t, { y: G, sitFloor: 1 - up, headPitch: t < R ? .24 - .12 * alarm : -.04 });
  director.act(ilian, goIl(t), t, { y: G, sitFloor: 1 - upI, headPitch: t < E.FILL ? .2 : -.02, ...(t >= E.FILL + 1.5 ? { look: mordrek, lookAmt: .8 } : {}) });
  applyFaces(t, ['maren', 'ilian']);
}

// Vex-Ahl: steps out, looks east, speaks
const goV = route(keysOf([[E.VEX_OUT, -83.5, 111.5, { yaw: 0 }], [E.VOID - .5, -83.5, 107.2, { yaw: -.5 * PI }], [END, -83.5, 107.2]]), { leg: vex, turnTime: .8 });
const Z111 = W(-83.5, 111.5)[1];
function vexAct(t) {
  vex.visible = t >= E.VEX_OUT;
  if (!vex.visible) return;
  const w = goV(t), localZ = 111.5 + (w.z - Z111);
  director.act(vex, w, t, { y: G + ease(107.7, 109.0, localZ), headPitch: -.02, lean: .02 });
  applyFaces(t, ['vex']);
}

// the host: End-Walkers and cultists out of the Door, down a lane, and east
const EW = createSurfacedArmy(scene, createModelArmy, { n: 24, figures: [() => walker], faceSets: EXPRESSIONS, weapon: null }).army;
const CU = createSurfacedArmy(scene, createModelArmy, { n: 12, figures: [() => cultist], faceSets: EXPRESSIONS, weapon: null }).army;
const SPEED = 2.6, TOP = 111.5;
const GAIT = { walker: gaitFor(SPEED, legOf(walker)), cultist: gaitFor(SPEED, legOf(cultist)) };
function hostItems(t) {
  const walkers = [], cultists = [];
  for (let lane = 0; lane < 2; lane++) for (let i = 0; i < 16; i++) {
    const s = SPEED * (t - (E.OUT + i * .6 + lane * .3));
    if (s <= 0) continue;
    const { x: x0, z: zk } = LANES[lane], first = TOP - zk;
    const turnK = ease(first - .5, first + .6, s);
    const x = s < first ? x0 : x0 + s - first, z = s < first ? TOP - s : zk;
    if (x > -48) continue;
    const [wx, , wz] = at(x, 4, z);
    const kind = i < 4 || i % 2 === 0 ? 'walker' : 'cultist', gait = GAIT[kind];
    const item = { key: lane * 16 + i, x: wx, y: G + ease(108.4, 109.0, z), z: wz, yaw: lerp(0, -.5 * PI, turnK), phase: s / gait.step * PI, stride: gait.stride, expr: 'stern' };
    (kind === 'walker' ? walkers : cultists).push(item);
  }
  return { walkers: walkers.map((w, k) => ({ ...w, key: k })), cultists: cultists.map((w, k) => ({ ...w, key: k })) };
}
function host(t) { const { walkers, cultists } = hostItems(t); EW.draw(walkers); CU.draw(cultists); }

function scene14(t) { mordrekAct(t); campAct(t); vexAct(t); host(t); }
const views = {
  campDusk: [[-79.5, 6.8, 94.0], [-85.0, 5.5, 99.2], 48, [-80.3, 6.4, 95.2], [-85.0, 5.5, 99.2], 46],
  brazierPair: [[-80.8, 5.7, 100.6], [-85.2, 5.2, 98.9], 42, [-81.6, 5.6, 100.9], [-85.3, 5.2, 98.9], 40],
  mordrekStares: [[-83.0, 5.4, 101.4], [-83.5, 6.9, 110.5], 52, [-83.2, 5.4, 102.6], [-83.5, 6.8, 110.5], 50],
  oathFace: [[-79.9, 5.7, 104.6], [-83.5, 5.55, 106.0], 40, [-80.1, 5.7, 104.8], [-83.5, 5.55, 106.0], 38],
  oathWide: [[-88.5, 5.9, 103.4], [-80.5, 5.8, 106.2], 52, [-89.3, 5.8, 103.2], [-80.5, 5.8, 106.2], 50],
  toDoor: [[-79.5, 5.7, 105.4], [-83.5, 5.7, 107.4], 44, [-80.3, 5.7, 107.0], [-83.5, 5.7, 108.9], 42],
  flint: [[-81.0, 5.5, 106.8], [-83.5, 5.4, 109.4], 34, [-79.8, 7.4, 104.8], [-83.5, 7.5, 110.4], 46],
  doorFull: [[-80.0, 7.2, 93.0], [-83.5, 9.0, 110.5], 56, [-81.0, 7.0, 95.5], [-83.5, 9.2, 110.5], 54],
  walkersOut: [[-77.5, 5.2, 104.2], [-83.0, 6.8, 108.8], 54, [-78.5, 5.4, 103.2], [-83.0, 6.4, 108.0], 52],
  vexAhl: [[-79.0, 5.9, 106.7], [-83.4, 6.9, 107.2], 40, [-79.6, 6.0, 106.7], [-83.4, 6.9, 107.2], 38],
  stream: [[-90, 7.5, 100.5], [-72, 6.0, 106.5], 62, [-89, 7.2, 100.8], [-70, 6.0, 106.5], 60],
  mareRises: [[-82.5, 6.2, 95.2], [-86.0, 5.7, 98.9], 42, [-82.9, 6.1, 95.5], [-86.2, 5.7, 98.9], 40],
  noTurn: [[-88.6, 5.9, 103.6], [-89.4, 5.8, 107.6], 38, [-88.7, 5.9, 103.7], [-89.4, 5.8, 107.6], 38],
};
const shots = SHOTS.map((shot, i) => {
  const [pos, look, fov, endPos, endLook, endFov] = views[shot.name];
  const path = Camera.flight([{ t: shot.at, pos: at(...pos), look: at(...look), fov },
    { t: SHOTS[i + 1]?.at ?? END, pos: at(...endPos), look: at(...endLook), fov: endFov }]);
  return { ...shot, cam(t) { const c = path(t); return Camera.deepLens(c, c.pos.distanceTo(c.look), 8); } };
});
compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 114, ...MIX, ...opts });
await director.mount({
  shots, light, directors: { ash: scene14 }, soundtrack, wavBase64,
  reset() { vex.visible = false; EW.hide(); CU.hide(); },
});
const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'SHORT_GRASS', 'WATER', 'DEAD_BUSH'].map(name => BLOCKS[name]).filter(Boolean));
async function checkSolids({ from = 0, to = END, step = .1, times } = {}) {
  const findings = [], list = times ?? Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
  const test = (name, x, y, z, heights, t) => {
    for (const h of heights) {
      const at3 = [x, y + h, z].map(Math.floor), id = stage.world.getVoxel(...at3);
      if (id && !passable.has(id)) {
        const through = 'block ' + id + ' [' + at3.join(', ') + ']';
        const last = findings.findLast(f => f.what === name && f.through === through);
        if (last && t - last.to < step * 1.5) last.to = t; else findings.push({ what: name, through, from: t, to: t });
        break;
      }
    }
  };
  for (const t of list) {
    window.pilot.renderFrame(t);
    for (const actor of cast) if (actor.visible) test(actor.name, actor.position.x, actor.position.y, actor.position.z, [.18, .48, .76].map(h => h * actor.height * actor.scale.y), t);
    const { walkers, cultists } = hostItems(t);
    for (const w of [...walkers, ...cultists]) test('host ' + w.key, w.x, w.y, w.z, [.3, 1.0, 1.9], t);
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), checkSolids, times: E, shotsList: SHOTS, debug: { stage } });
