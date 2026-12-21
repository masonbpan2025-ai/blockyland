import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCK_DEFS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { texBox } from '../../../claudeStage.js';
import { torch } from '../../../brokenCastGemini4.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { poseFigure } from '../../../ironFigure.js';
import * as Camera from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';
import { createRideBeast, ridePath } from '../../../cineRide.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { APPROACH, ARRIVAL, DOOR, PEAK, buildSets, floorAt } from './clip09/sets.js';
import { E, FPS, FRAMES, LINES, SHOTS } from './clip09/timeline.js';
import { SOUND, MIX } from './clip09/sound.js';

export { E, FPS, LINES, SHOTS, SOUND, MIX };

const { stage, scene, q, light, torchLight, lanternLight } = await buildSets();
const V = (...p) => new T.Vector3(...p), Q = (...p) => V(...q(...p));
const { PI } = Math, { lerp } = T.MathUtils;
const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));
const yawFor = (x, z, a, b) => Math.atan2(x - a, z - b);
const [herald, pell, ignis, sentry, handlerA, handlerB] = await Promise.all([
  K.makeFigure('herald'), K.makeFigure('pell'), K.makeFigure('ignis'),
  ...[5, 7, 8].map((n, i) => K.makeFigure('qinCrossbow', n, { name: ['sentry', 'handlerA', 'handlerB'][i] })),
]);
const helpers = [sentry, handlerA, handlerB];
const fronts = await Promise.all([21, 22, 23, 24, 25, 26, 27].map(n => K.makeFigure('qinCrossbow', n, { name: `legion${n}` })));
const cast = [herald, pell, ignis, ...helpers, ...fronts];
for (const a of helpers) for (const [key, prop] of Object.entries(a.props)) if (/crossbow/i.test(key)) prop.visible = false;

function box(parent, size, at, color) {
  return texBox(parent, size, at, new T.MeshStandardMaterial({ color, roughness: .86 }));
}
const messengerTorch = torch(herald.handR);
herald.props.torch = messengerTorch;
const pellTorch = pell.props.torch;
for (const p of [messengerTorch, pellTorch]) if (p.userData.light) p.userData.light.intensity = 0;
const sealed = new T.Group(); herald.handL.add(sealed);
box(sealed, [.28, .32, .065], [0, .12, -.04], 0xe3cf9e);
box(sealed, [.16, .046, .086], [0, .11, -.055], 0x9e3c2c);
box(sealed, [.096, .098, .046], [0, .105, -.107], 0xb43829);
const letter = new T.Group(); pell.handL.add(letter);
box(letter, [.29, .30, .05], [0, .15, -.01], 0xd6bd8b);
const page = box(letter, [.34, .38, .025], [0, .22, -.05], 0xe5d1a5);
for (const [y, w] of [[.11, .18], [.17, .22], [.23, .16], [.29, .2]]) box(page, [w, .016, .012], [-.015, y - .19, -.014], 0x5c3a2b);
const wax = box(letter, [.096, .098, .04], [0, .115, -.037], 0xb43829);
box(pell.head, [.61, .16, .61], [0, .63, 0], 0xafaaa4);
box(pell.head, [.49, .25, .46], [.01, .80, .02], 0x4d596e);
box(pell.head, [.27, .18, .30], [.11, .89, .15], 0x4d596e);
box(pell.head, [.12, .12, .12], [.17, .88, .31], 0xc8c6bf);
box(sentry.handR, [.075, .40, .075], [0, .12, 0], 0x674931);
box(sentry.handR, [.23, .12, .12], [0, .32, 0], 0x85828c);

const story = { id: 'broken-blocks-1-clip09', title: '烽火戏诸侯', englishTitle: 'The False Flame',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: SHOTS.end,
  fps: FPS, posterTime: 21.9, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: Pell's torch lay 3 cm or more in the iron at 14.13 and 16.77 s: what a figure holds is turned out of it, common.js keepHeldClear)
const hold = (actor, x, y, z, yaw, t, options = {}) => director.still(actor, x, z, yaw, t, { y, ...options });
const stayQin = (actor, x, y, z, yaw, t, options) => hold(actor, ...q(x, y, z), yaw, t, options);
const march = route(APPROACH, { leg: herald, accel: .28 });
const HUT_PELL = [-74.76, 33, -79.19], HUT_HERALD = [ARRIVAL[0], 33, ARRIVAL[1]];
const doorYaw = yawFor(...ARRIVAL, DOOR[0], DOOR[2]);
const startFloor = floorAt(stage, APPROACH[0][1], APPROACH[0][2]);
const steps = [];
let lastFloor = startFloor;
for (let f = 1; f <= Math.ceil(5.65 * 120); f++) {
  const t = f / 120, mark = march(t), y = floorAt(stage, mark.x, mark.z);
  if (y === lastFloor) continue;
  steps.push({ t, height: y - lastFloor }); lastFloor = y;
}
function climbHeight(t) {
  return steps.reduce((y, { t: at, height }) => y + height * (height > 0 ? smooth(at - .25, at, t) : smooth(at, at + .23, t)), startFloor);
}
const torchTop = new T.Vector3(), lanternTop = new T.Vector3();
const targetFire = V(PEAK[0] + .47, PEAK[1] - .40, PEAK[2] + .27);
const handoff = V(-74.33, 34.05, -79.98);
const valley = V(-55, 22, -111);

const faces = faceScript({ cast: { herald, pell, ignis }, duration: SHOTS.end, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { herald: 'pain', pell: 'groggy', ignis: 'resolve' },
  beats: [
    { who: 'herald', t: 5.66, emotion: 'pain', amount: .8, look: pell },
    { who: 'pell', t: 6.48, emotion: 'notice', amount: .90, look: herald },
    { who: 'pell', t: 8.02, emotion: 'joy', amount: .94, look: herald },
    { who: 'pell', t: E.WAIT, emotion: 'doubt', amount: .76, look: () => valley },
    { who: 'pell', t: 12.13, emotion: 'doubt', amount: .90, look: herald },
    { who: 'herald', t: E.SHRUG, emotion: 'doubt', amount: .50, look: pell },
    { who: 'pell', t: 14.03, emotion: 'resolve', amount: .82, look: () => targetFire },
    { who: 'pell', t: E.IGNITE + .48, emotion: 'joy', amount: .98, look: () => V(PEAK[0], PEAK[1] + 4, PEAK[2]) },
    { who: 'ignis', t: 23.50, emotion: 'notice', amount: .90, look: () => Q(-80, 13.2, -7.2) },
    { who: 'ignis', t: E.RALLY, emotion: 'fury', amount: .78 },
  ],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, emotion: l.face === 'pell' ? 'speaking' : 'resolve', amount: .72 })),
});

function summit(t) {
  const approach = march(t);
  if (t < 5.64) {
    const stumble = pulse(1.24, 1.41, 1.49, 1.88, t);
    const stop = smooth(5.42, 5.73, t);
    const yaw = approach.yaw + Math.atan2(Math.sin(doorYaw - approach.yaw), Math.cos(doorYaw - approach.yaw)) * stop;
    director.act(herald, { ...approach, yaw }, t, { y: climbHeight(t), lean: .21 + .12 * stumble,
      headPitch: .07 + .10 * stumble, armR: [.41, .24], elbowR: .79, armL: [.41, -.20], elbowL: .78 });
  } else if (t < 14.10) {
    const knock = pulse(5.67, E.KNOCK, 5.98, 6.14, t);
    const gives = pulse(6.33, 6.48, 6.63, 6.92, t);
    const shrug = pulse(E.SHRUG - .13, E.SHRUG + .24, E.SHRUG + .53, 14.08, t);
    const giveTorch = pulse(13.78, E.PASS_TORCH, 14.05, 14.12, t);
    const settle = smooth(5.64, E.KNOCK, t);
    hold(herald, ...HUT_HERALD, doorYaw, t, {
      lean: .18 * (1 - shrug), armR: [.36 + .47 * knock + .27 * giveTorch, .17 + .44 * shrug],
      armL: [.28 + .53 * gives, -.20 - .41 * shrug], elbowR: .77, elbowL: .79,
      headRoll: -.11 * shrug, headPitch: .08 - .12 * shrug,
      ...(gives > .5 ? { ikL: handoff } : {}), ...(giveTorch > .5 ? { ikR: handoff } : {}),
      y: lerp(climbHeight(5.64), HUT_HERALD[1], settle),
    });
  }
  const opening = smooth(6.02, 6.44, t);
  if (t >= 5.98 && t < 14.10) {
    const wait = pulse(10.89, 11.41, 11.64, 12.00, t);
    const wonder = pulse(8.29, 8.71, 9.35, 10.42, t);
    const read = pulse(6.45, 6.82, 9.1, 10.88, t);
    const takeTorch = pulse(13.79, E.PASS_TORCH, 14.06, 14.12, t);
    hold(pell, HUT_PELL[0] + .18 * opening, HUT_PELL[1], HUT_PELL[2] - .27 * opening,
      lerp(-.57, -.97, wait), t, { headPitch: .19 * read - .13 * wonder,
        headYaw: .32 * wait, lean: .10 * read, armR: [.38 + .33 * read + .52 * wonder, .22], elbowR: .81,
        armL: [.36 + .45 * read, -.17 - .1 * wonder], elbowL: .9,
        ...(t >= 6.41 && t <= 6.71 ? { ikL: handoff } : {}), ...(takeTorch > .5 ? { ikR: handoff } : {}) });
  } else if (t >= 14.10 && t < 17.42) {
    const dip = pulse(14.48, E.IGNITE, 15.49, 16.12, t);
    hold(pell, -79.85, 44, -81.07, PI * .43, t, { lean: .12 + .24 * dip, headPitch: .13 - .24 * smooth(15.22, 16.34, t),
      armR: [.6, .22], elbowR: .81, ...(dip > .02 ? { ikR: targetFire.clone().add(V(.25 - .1 * dip, -.37, .24)), poleR: [.18, -.9, 0] } : {}),
      armL: [.30, -.15], elbowL: .53 });
  }
  sealed.visible = t < 6.56;
  letter.visible = t >= 6.56 && t < 14.10;
  wax.visible = t < E.OPEN_SEAL;
  page.scale.y = lerp(.15, 1, smooth(E.OPEN_SEAL, E.OPEN_SEAL + .29, t));
  pell.props.lantern.visible = t < 6.52;
  messengerTorch.visible = t < E.PASS_TORCH;
  pellTorch.visible = t >= E.PASS_TORCH;
  const torchProp = t < E.PASS_TORCH ? messengerTorch : pellTorch;
  const torchOwner = t < E.PASS_TORCH ? herald : pell;
  for (const person of [herald, pell]) if (person.visible) person.updateMatrixWorld(true);
  faces.apply(t, ['herald', 'pell'], { headShare: .25 });
  torchLight.position.copy(torchProp.localToWorld(torchTop.set(0, .64, 0)));
  torchLight.intensity = torchOwner.visible ? 6.8 + .8 * Math.sin(t * 26) : 0;
  lanternLight.position.copy(t < 6.52 ? pell.props.lantern.localToWorld(lanternTop.set(0, .12, 0)) : lanternTop.set(-74.25, 33.25, -79.21));
  lanternLight.intensity = t >= 6.0 && t < 14.1 ? 5.2 : 0;
}

const ROWS = 8, COLS = 13;
const formation = Array.from({ length: ROWS * COLS }, (_, i) => ({
  row: Math.floor(i / COLS), col: i % COLS,
  from: 24.9 + .035 * (i % COLS) + .063 * Math.floor(i / COLS),
}));
const featured = new Map(fronts.map((actor, i) => [i + 3, actor]));
const templates = await Promise.all([20, 21, 22].map(k => K.makeFigure('qinCrossbow', k, { faces: false, name: `qinTemplate${k}` })));
const carries = templates.map(figure => {
  poseFigure(figure, {});
  const { x, y, z } = figure.armR.rotation;
  const carry = { armR: x, armRy: y, armRz: z, elbowR: figure.foreR.rotation.x };
  figure.armR.rotation.set(0, 0, 0); figure.foreR.rotation.set(0, 0, 0); figure.updateMatrixWorld(true);
  return carry;
});
const stern = { ...EXPRESSIONS.stern, browTilt: 1.0, browY: .55, eyeOpen: .5, smile: -.08, mouthOpen: 0 };
const { army: ranks } = createSurfacedArmy(scene, createModelArmy, {
  n: formation.length - featured.size, figures: templates.map(figure => () => figure),
  faceSets: { ...EXPRESSIONS, stern }, expressions: [], weapon: null,
});
const ravagers = ['leadRavager', 'secondRavager'].map(name => createRideBeast({ kind: 'ravager', name, size: 1 }));
const beastsAt = [-85.55, -82.16];
const beastPaths = ravagers.map((beast, i) => {
  scene.add(beast);
  const [x, , z] = q(beastsAt[i], 4, -3.3 - .66 * i);
  return ridePath([[25.42 + .17 * i, x, z], [28.93, x, z + 5.30]], { horse: beast, groundAt: () => 4 });
});
const leashes = ravagers.map(() => {
  const geom = new T.BufferGeometry(); geom.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3));
  const line = new T.Line(geom, new T.LineBasicMaterial({ color: 0x96704e }));
  line.frustumCulled = false; scene.add(line); return line;
});
const groupMoves = [handlerA, handlerB].map((actor, i) => {
  const [x, , z] = q(beastsAt[i] + (i ? 1.32 : -1.32), 4, -1.10 - .66 * i);
  return route([[25.42 + .17 * i, x, z], [28.93, x, z + 5.3]], { leg: actor, accel: .4 });
});

function troops(t) {
  const list = [];
  for (const [i, { row, col, from }] of formation.entries()) {
    const approach = smooth(from, from + 1.19, t), charge = Math.sin(PI * approach);
    const x = -80.05 - row * 1.16 - (1 - approach) * (1.2 + row * .19);
    const z = 3.8 + col * 1.12, gait = Math.sin((t - from) * 16) * charge;
    const shout = pulse(E.ROAR - .07, E.ROAR + .19, E.ROAR + .67, E.END + .1, t);
    const a = featured.get(i);
    if (a) {
      stayQin(a, x, 4 + Math.abs(gait) * .025, z, -PI / 2, t, { legL: .62 * gait, legR: -.62 * gait,
        lean: .15 * charge, headPitch: -.12 * shout, armL: [.58 * shout, -.19], elbowL: .43 });
      if (t >= E.ROAR) a.face?.set({ mouthOpen: .38 + 1.1 * shout, browY: -.3 });
    } else {
      const [wx, y, wz] = q(x, 4, z), template = i % templates.length;
      const carry = carries[template], raise = .13 * shout;
      list.push({ key: `legion:${i}`, x: wx, y, z: wz, yaw: -PI / 2, template,
        stride: .57 * charge, phase: (t - from) * 16, expr: shout > .4 ? 'fierce' : 'stern',
        ...carry, armR: carry.armR + raise, elbowR: carry.elbowR - raise, armL: .22 - .32 * gait + .58 * shout,
        elbowL: .28 + .16 * charge, headPitch: -.12 * shout });
    }
  }
  ranks.draw(list);
}

function fortress(t) {
  if (t < 24.30) {
    const up = smooth(23.43, 24.03, t);
    stayQin(ignis, -84.31, 10, -5.62, lerp(.04, -.42, up), t, { crouch: .14 * (1 - up), lean: .22 * (1 - up),
      headPitch: lerp(.30, -.19, up), headYaw: -.37 * up, armL: [.58 - .31 * up, -.12], elbowL: .7 });
  } else if (t < 25.33) {
    const swing = pulse(24.31, E.ALARM, 24.44, 24.57, t) + pulse(24.73, E.ALARM + .49, 24.94, 25.1, t);
    stayQin(sentry, -90.06, 4, .12, .13, t, { armR: [lerp(1.15, .49, swing), .17], elbowR: .72, lean: .26 * swing });
  } else {
    troops(t);
    if (t >= 26.8 && t < 28.24) ravagers.forEach((beast, i) => {
      const state = beastPaths[i].at(t), snort = pulse(E.SNORT + .51 * i - .13, E.SNORT + .51 * i, E.SNORT + .51 * i + .13, E.SNORT + .51 * i + .31, t);
      beast.visible = true; beast.pose({ ...state, headDown: .28 * snort, headYaw: (i ? -.17 : .16) * snort });
      const handler = [handlerA, handlerB][i];
      director.act(handler, { ...groupMoves[i](t), yaw: PI }, t, { y: 4, armL: [.36, -.29], elbowL: .75 });
      beast.updateMatrixWorld(true); handler.updateMatrixWorld(true);
      const grip = handler.handL.getWorldPosition(V()), muzzle = beast.head.localToWorld(V(0, -.04, -.28));
      const middle = grip.clone().lerp(muzzle, .5); middle.y -= .12;
      const attr = leashes[i].geometry.attributes.position;
      [grip, middle, muzzle].forEach(({ x, y, z }, j) => attr.setXYZ(j, x, y, z)); attr.needsUpdate = true;
      leashes[i].visible = true;
    });
    if (t >= 28.20) {
      const order = pulse(28.16, 28.75, 29.45, 30.36, t);
      stayQin(ignis, -77.85, 4, 8.25, PI / 2 + .64, t, { lean: .13 * order, armL: [.36 + 1.07 * order, -.24 - .51 * order], elbowL: .57 });
    }
  }
  if (ignis.visible) { ignis.updateMatrixWorld(true); faces.apply(t, ['ignis'], { headShare: .26 }); }
}

const views = {
  door: [[-71.69, 35.80, -83.12], [-74.25, 34.16, -79.68], 44, [-71.86, 35.72, -82.97], [-74.38, 34.16, -79.70], 42],
  seal: [[-75.94, 34.84, -82.36], [-74.29, 34.12, -79.71], 33, [-75.82, 34.79, -82.24], [-74.35, 34.19, -79.68], 32],
  pell: [[-75.85, 35.00, -81.88], [-74.54, 34.57, -79.52], 35, [-75.73, 34.99, -81.77], [-74.55, 34.59, -79.52], 35],
  emptyRoad: [[-62.3, 47.5, -83.60], [-51.5, 24.6, -119], 41, [-61.72, 47.58, -84.13], [-51.75, 24.6, -120], 40],
  shrug: [[-72.04, 34.98, -79.22], [-74.42, 34.43, -79.99], 43, [-72.15, 34.94, -79.30], [-74.43, 34.46, -79.99], 41],
  torch: [[-81.30, 46.45, -77.44], [-80.44, 45.19, -81.26], 45, [-81.33, 46.43, -77.62], [-80.55, 45.29, -81.29], 43],
  fire: [[-80.95, 46.65, -77.71], [-80.45, 45.74, -81.39], 42, [-80.86, 46.70, -78.00], [-80.45, 45.77, -81.38], 41],
  pillar: [[-59.3, 43.8, -58.4], [-81.5, 50.3, -81.5], 50, [-60.25, 45.5, -60.3], [-81.5, 53.7, -81.5], 50],
  relays: [[-68, 59.5, -56], [-45, 33, -146], 53, [-74, 60.1, -58], [-25, 34.5, -155], 53],
  chain: [[-135, 91, -33], [-76, 32, -107], 66, [-151, 104, -26], [-66, 37, -125], 66],
  warRoom: [[-82.02, 12.10, -8.72], [-84.30, 11.24, -5.96], 47, [-82.31, 12.18, -8.65], [-84.23, 11.49, -5.86], 47],
  alarm: [[-88.48, 6.0, 1.64], [-90.06, 5.35, -.56], 43, [-88.74, 5.94, 1.55], [-90.06, 5.40, -.55], 41],
  legion: [[-73.90, 9.4, 13.36], [-84.12, 5.18, 9.41], 55, [-74.69, 8.95, 12.94], [-84.27, 5.29, 9.48], 53],
  ravagers: [[-79.48, 6.81, 2.85], [-84.70, 5.24, -.27], 51, [-79.57, 6.73, 2.57], [-84.50, 5.27, 1.07], 50],
  rally: [[-79.57, 6.16, 10.84], [-77.90, 5.65, 8.21], 51, [-79.53, 6.14, 10.69], [-77.86, 5.69, 8.22], 50],
  roar: [[-77.21, 6.84, 12.52], [-83.97, 5.55, 9.80], 49, [-77.42, 6.68, 12.38], [-84.03, 5.49, 9.76], 49],
};

const overheadClimb = Camera.flight([
  { t: 0, pos: [-54.9, 53.6, -59.5], look: [-65.0, 29.8, -69.3], fov: 42 },
  { t: 2.52, pos: [-56.6, 53.7, -65.5], look: [-69.1, 31.5, -73.5], fov: 41 },
  { t: 4.14, pos: [-58.1, 52.2, -76.3], look: [-71.2, 32.6, -80.7], fov: 41 },
  { t: SHOTS[1].at, pos: [-63.2, 50.2, -83.7], look: [-73.1, 33.0, -80.7], fov: 40 },
]);
const camera = (shot, i) => {
  if (shot.name === 'climb') return { ...shot, cam(t) {
    const c = overheadClimb(t);
    return Camera.deepLens(c, c.pos.distanceTo(c.look), 10);
  } };
  const [p0, l0, f0, p1, l1, f1] = views[shot.name], point = shot.scene === 'qin' ? Q : V;
  const end = SHOTS[i + 1]?.at ?? SHOTS.end;
  const flight = Camera.flight([{ t: shot.at, pos: point(...p0).toArray(), look: point(...l0).toArray(), fov: f0 },
    { t: end, pos: point(...p1).toArray(), look: point(...l1).toArray(), fov: f1 }]);
  return { ...shot, cam(t) { const c = flight(t); return Camera.deepLens(c, c.pos.distanceTo(c.look), 7); } };
};

const cuts = SHOTS.map(camera);
compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 109, ...MIX, ...opts });
K.glareGuard(stage, { seal: { exposure: 0.4, bloom: { strength: .2, threshold: 3 } }, pell: { exposure: 0.55, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: Pell's and the herald's faces washed white by the firelight and its bloom; common.js glareGuard)
await director.mount({ shots: cuts, directors: { peak: summit, qin: fortress }, light, soundtrack, wavBase64,
  reset() {
    torchLight.intensity = lanternLight.intensity = 0;
    ranks.hide(); ravagers.forEach(a => { a.visible = false; }); leashes.forEach(l => { l.visible = false; });
  },
  overlay(ink, t) { K.chapterCard(ink, t, { at: 0, len: 1.31, fade: .3,
    en: 'V · The False Flame', zh: '五 · 烽火戏诸侯', band: [.065, .25] }); },
});

async function checkSolids({ from = 0, to = SHOTS.end, step = .1 } = {}) {
  const findings = [];
  for (let t = from; t <= to + 1e-6; t += step) {
    window.pilot.renderFrame(t);
    for (const a of cast.filter(a => a.visible)) {
      const { x, y, z } = a.position;
      for (const height of [.24, .66, 1.12]) {
        const coords = [x, y + height, z].map(Math.floor);
        const block = BLOCK_DEFS[stage.world.getVoxel(...coords)];
        if (!block?.solid) continue;
        const through = `block [${coords.join(', ')}]`;
        const last = findings.findLast(f => f.what === a.name && f.through === through);
        if (last && t - last.to < 1.5 * step) last.to = t;
        else findings.push({ what: a.name, through, from: t, to: t });
        break;
      }
    }
    if (Math.round(t / step) % 10 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}

Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), debug: { stage }, checkSolids });
