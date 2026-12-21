import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS, BLOCK_DEFS } from '../../../../blocks.js';
import { createBoatModel } from '../../../../boatModel.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { texBox } from '../../../claudeStage.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as Camera from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';
import { declareHeld } from '../../../cineHeld.js';
import { createMount, createRideBeast, createRideHorse, getOn, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import { tuskerAxeArm } from '../brokenDressGemini4.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { BOAT_Z, GATE_X, WOLF_X, YAN_SIGNAL, makeSets } from './clip10/sets.js';
import { E, FPS, FRAMES, LINES, SHOTS } from './clip10/timeline.js';
import { MIX, SOUND } from './clip10/sound.js';

export { E, FPS, LINES, SHOTS, SOUND, MIX };

const { stage, scene, at, light, ledger, pages } = await makeSets();
const V = (...xyz) => new T.Vector3(...xyz), p = (realm, ...xyz) => V(...at(realm, ...xyz));
const { PI } = Math, { lerp } = T.MathUtils;
const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));
const EAST = -PI / 2, SOUTH = PI;
const fig = (id, n, name = id) => K.makeFigure(id, n, { name });
const [vira, florin, aaron, george, tusker] = await Promise.all([
  fig('vira'), fig('florinNight', null, 'florin'), fig('aaron'), fig('george'), fig('tusker'),
]);
const groups = await Promise.all([
  Promise.all([0, 1].map(i => fig('bogAssassin', i, 'assassin' + i))),
  Promise.all([0, 1, 2].map(i => fig('bogBoatman', i, 'boatman' + i))),
  Promise.all([0, 1].map(i => fig('yanScout', i, 'scout' + i))),
  Promise.all([0, 1].map(i => fig('jinWarden', i, 'warden' + i))),
  Promise.all([0, 1].map(i => fig('piglinBrute', i, 'guard' + i))),
]);
const [assassins, boatmen, scouts, wardens, piglins] = groups;
const cast = [vira, florin, aaron, george, tusker, ...groups.flat()];
for (const a of [...wardens, ...piglins]) {
  if (a.props.axe) declareHeld(a.props.axe, { kind: 'axe' });
}
for (const a of [...boatmen, aaron, ...scouts]) {
  for (const prop of Object.values(a.props)) if (prop?.parent === a.handL || prop?.parent === a.handR) prop.visible = false;
}
const story = { id: 'broken-blocks-1-clip10', title: '诸侯惊起', englishTitle: 'The Realms Wake',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 22.1,
  duration: SHOTS.end, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const hold = (actor, realm, xyz, yaw, t, pose = {}) => {
  const [x, y, z] = at(realm, ...xyz);
  return director.still(actor, x, z, yaw, t, { y, ...pose });
};
const routeOf = (actor, realm, keys) => route(keys.map(([t, x, z, opts]) => {
  const [wx, , wz] = at(realm, x, 0, z); return [t, wx, wz, opts];
}), { leg: actor });
const mesh = (parent, dims, at, color) => texBox(parent, dims, at, new T.MeshStandardMaterial({ color, roughness: .82 }));

for (const bootPiece of florin.shinL.children) if (bootPiece.isMesh) bootPiece.visible = false;
const bare = new T.Group(); florin.shinL.add(bare);
const sole = -(florin.legLen ?? .75) * (1 - (florin.legJoint ?? .5));
mesh(bare, [.245, .11, .258], [0, sole + .058, -.019], 0xd8a381);
mesh(bare, [.245, .045, .261], [0, sole + .023, -.027], 0xcfa07d);
const sashPotion = vira.props.potion.clone(true);
vira.hips.add(sashPotion);
sashPotion.position.set(.28, .19, -.16);
sashPotion.rotation.set(.12, .09, -.24);
vira.props.potion.visible = false;
for (const a of assassins) {
  a.props.daggerL.visible = false;
  const scabbard = new T.Group(); scabbard.rotation.z = -.18; scabbard.position.set(-.26, .14, -.065); a.hips.add(scabbard);
  mesh(scabbard, [.13, .48, .12], [0, -.20, 0], 0x473326);
  mesh(scabbard, [.14, .055, .12], [0, .045, 0], 0x786d56);
  const tucked = a.props.daggerR.clone(true); scabbard.add(tucked);
  tucked.position.set(0, -.02, 0); tucked.rotation.set(0, 0, PI);
  a.userData.tuckedDagger = tucked;
}
const face = faceScript({ cast: { vira, florin, aaron, george, tusker }, duration: SHOTS.end, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { vira: 'calm', florin: 'alarm', aaron: 'resolve', george: 'resolve', tusker: 'fury' },
  beats: [
    { who: 'vira', t: .16, emotion: 'notice', amount: .55, look: () => p('chu', -63.5, 25, 39.5) },
    { who: 'vira', t: 5.64, emotion: 'resolve', amount: .68, look: () => p('chu', -76.6, 7.5, 44) },
    { who: 'florin', t: E.BELL, emotion: 'alarm', amount: .92, look: () => p('qi', 97, 6.4, 78.2) },
    { who: 'florin', t: E.SHOE, emotion: 'alarm', amount: .86, look: () => p('qi', 88.52, 4.31, 76.07) },
    { who: 'aaron', t: 12.55, emotion: 'notice', amount: .6, look: () => p('yan', ...YAN_SIGNAL) },
    { who: 'aaron', t: E.LEAP, emotion: 'resolve', amount: .85 },
    { who: 'george', t: 17.72, emotion: 'resolve', amount: .75, look: tusker },
    { who: 'tusker', t: E.TUSKER, emotion: 'fury', amount: .87, look: george },
  ],
  lines: LINES.map(l => ({ ...l, emotion: l.face === 'tusker' ? 'fury' : l.face === 'florin' ? 'alarm' : 'speaking', amount: .8 })),
});
const acted = (...actors) => actors.forEach(a => { if (a.visible) a.updateMatrixWorld(true); });

const boats = BOAT_Z.map(() => {
  const b = createBoatModel('mangrove_boat');
  b.group.scale.set(1.12, 1, 1.80); b.group.rotation.y = EAST;
  scene.add(b.group); return b;
});
const frogs = [0, 1].map(i => createRideBeast({ kind: 'frog', name: 'boardingFrog' + i, size: 2.4 }));
for (const frog of frogs) scene.add(frog);
const boatX = (t, i) => -73.08 + 2.28 * smooth(E.BOATS + .09 * i, E.BOATS + 2.38 + .08 * i, t);
function chu(t) {
  const snap = pulse(5.65, E.SNAP - .04, E.SNAP + .08, 6.48, t);
  const turned = smooth(6.15, 6.63, t);
  hold(vira, 'chu', [-79.90 - .18 * turned, 6, 41.85 + .16 * turned], EAST + .34 * turned, t, {
    headYaw: .21 * (1 - smooth(.8, 1.6, t)), armR: [.32 + 1.21 * snap, .25 + .23 * snap],
    elbowR: .68 + .52 * snap, wristR: [0, 0, .30 * snap],
  });
  boats.forEach((b, i) => {
    b.group.visible = true; b.group.position.set(...at('chu', boatX(t, i), 3.86 + .032 * Math.sin(t * 3.6 + i), BOAT_Z[i]));
    b.group.rotation.z = .042 * Math.sin(t * 3.25 + i);
    const oar = .37 * Math.sin((t - E.BOATS) * 6.2 + i * .17) * smooth(E.BOATS, E.BOATS + .44, t);
    b.leftOar.rotation.y = oar; b.rightOar.rotation.y = -oar;
    hold(boatmen[i], 'chu', [boatX(t, i) + .55, 3.95, BOAT_Z[i]], EAST, t, {
      sit: true, seat: 4.28, armL: [.8 - oar, -.42], armR: [.8 - oar, .42], elbowL: .64, elbowR: .64,
    });
  });
  frogs.forEach((frog, i) => {
    const j = i + 1, from = E.FROGS + .09 * i, land = from + .79;
    const u = T.MathUtils.clamp((t - from) / (land - from), 0, 1);
    const phase = t < from - .24 ? 'sit' : t < from ? 'crouch' : t < land ? 'air' : t < land + .20 ? 'land' : 'sit';
    const [x, , z] = at('chu', lerp(-75.34, boatX(t, j) - .63, u), 0, BOAT_Z[j]);
    const G = lerp(6, 4.19, u);
    frog.pose({ x, z, G, yaw: EAST, headDown: .54, hop: { x, z, yaw: EAST, y: 1.18 * Math.sin(PI * u), phase,
      k: phase === 'air' ? u : phase === 'crouch' ? smooth(from - .24, from, t) : smooth(land, land + .2, t) } });
  });
  assassins.forEach((a, i) => {
    const from = E.DAGGERS + .16 * i, slide = smooth(from, from + .56, t);
    hold(a, 'chu', [-77.27 - i * .91, 6, 44.56 + .75 * i], EAST + .27, t, {
      headPitch: .1, armR: [.84 - .58 * slide, .18 - .48 * slide], elbowR: 1.08 - .51 * slide,
      armL: [.34 + .17 * (1 - slide), -.34], elbowL: .79,
    });
    a.props.daggerR.visible = slide < .92; a.userData.tuckedDagger.visible = slide >= .92;
  });
  acted(vira); face.apply(t, ['vira'], { headShare: .25 });
}

const florinPath = routeOf(florin, 'qi', [
  [6.62, 89.82, 80.1], [7.66, 91.8, 80.32], [8.15, 92.98, 78.43], [8.85, 92.98, 78.43],
  [9.46, 93.13, 78.95], [10.09, 90.31, 78.48], [10.50, 88.52, 78.10],
]);
const flee = routeOf(florin, 'qi', [[11.84, 88.52, 78.10], [12.50, 84.9, 78.21]]);
function qi(t) {
  if (t < 10.49) {
    const mark = florinPath(t), hop = t < E.BELL ? .24 * Math.max(0, Math.sin((t - 6.63) * 12.9)) : 0;
    const reaches = pulse(9.19, E.LEDGER + .14, E.LEDGER + .32, 10.13, t);
    director.act(florin, mark, t, { y: 4 + hop, lean: .18 - hop * .55, headPitch: .10,
      armR: [.52 + .47 * reaches, .24], elbowR: .66, armL: [.48, -.22], elbowL: .67 });
  } else if (t < 11.88) {
    const peer = pulse(10.48, 10.79, 11.50, 11.88, t);
    hold(florin, 'qi', [88.52, 4, 78.55 - .23 * peer], 0, t, {
      crouch: .48 * peer, kneel: .73 * peer, lean: .86 * peer, headPitch: -.28 * peer,
      armL: [.74, -.25], armR: [.76, .25], elbowL: .63, elbowR: .58,
    });
  } else {
    const mark = flee(t);
    director.act(florin, mark, t, { y: 4, lean: .24, headYaw: .10, armL: [.67, -.18], elbowL: 1.06 });
  }
  const grab = E.LEDGER + .25;
  if (t < grab) {
    ledger.position.set(...at('qi', 93.79, 4.95, 78.45)); ledger.rotation.set(0, 0, 0);
  } else {
    const u = smooth(grab, grab + .51, t);
    ledger.position.copy(p('qi', 93.79, 4.95, 78.45)).lerp(p('qi', 93.46, 4.09, 79.82), u);
    ledger.position.y += .29 * Math.sin(PI * u);
    ledger.rotation.set(.17 * u, -.54 * u, .11 * u);
  }
  pages.forEach((paper, i) => {
    const start = grab + .035 * i, u = smooth(start, start + .63 + i * .07, t);
    paper.visible = t >= start;
    paper.position.copy(p('qi', 93.77, 5.03, 78.45)).lerp(p('qi', 93.34 - .39 * i, 4.022 + .009 * i, 79.85 + .19 * i), u);
    paper.position.y += (.38 + .035 * i) * Math.sin(PI * u);
    paper.rotation.set(lerp(.1, -PI / 2, u), i * .62 * u, Math.sin(PI * u) * (i + 1) * .67);
  });
  acted(florin); face.apply(t, ['florin'], { headShare: .29 });
}

const ridePose = a => keys => { a.visible = true; poseFigure(a, { stride: 0, phase: 0, ...keys }); };
function mounted(track, t, options = {}) {
  const mountTime = track.on ? Math.max(t, track.on.from) : t;
  const state = track.path.at(t), on = track.on?.(mountTime);
  if (on) {
    track.beast.pose(track.on.horse(state, mountTime));
    // Tusker steadies himself with his left hand as he climbs.
    track.rig.put(track.rider === tusker ? { ...on, ikR: undefined, ...tuskerAxeArm() } : on);
    track.on.finish(on);
    return;
  }
  track.rig.ride(state, { path: track.path, ...options });
}
function way(realm, keys) {
  return keys.map(([t, x, z, opts]) => {
    const [wx, , wz] = at(realm, x, 0, z); return [t, wx, wz, opts];
  });
}
const wolfTracks = [aaron, ...scouts].map((rider, i) => {
  const beast = createRideBeast({ kind: 'wolf', name: 'yanWolf' + i, size: i ? 1.8 : 2.4, collar: '#4a5a6a' });
  K.clearWolfSnout(beast); // (2026-12-11, flicker fix: the snout's underside lay in the head's)
  scene.add(beast);
  const x = WOLF_X[i], start = E.LEAP - .34 + .09 * i, landZ = -55.75;
  const [, , edge] = at('yan', x, 0, -60.32), [, , landing] = at('yan', x, 0, landZ);
  const groundAt = (_, z) => {
    if (z <= edge) return 12;
    const u = T.MathUtils.clamp((z - edge) / (landing - edge), 0, 1);
    return 12 + 4.2 * u - 8.45 * u * u;
  };
  const path = ridePath(way('yan', [[12.5, x, -61.58, { stop: true }], [start, x, -61.58, { stop: true }],
    [E.SNOW_HIT + .08 * i, x, landZ], [16.13 + .05 * i, x, -52.8]]), { horse: beast, groundAt, yaw0: SOUTH });
  const on = getOn(beast, rider, path, { at: E.WOLF_MOUNT + .095 * i, from: 12.50 + .05 * i,
    quick: true, step: .48, groundAt, back: .68, out: .13 });
  const step = on.spot(on.at);
  mesh(scene, [.68, .48, 1.03], [step.x, 12.24, step.z], 0x8fa9be);
  return { beast, rider, path, on, rig: createMount(beast, rider, ridePose(rider)) };
});
function yan(t) {
  wolfTracks.forEach((track, i) => {
    mounted(track, t, { hands: 'reins', steady: .82,
      extra: { headYaw: i ? 0 : .37 * (1 - smooth(12.74, 13.80, t)), headPitch: -.03 } });
  });
  acted(aaron); face.apply(t, ['aaron'], { headShare: .27 });
}

const horse = createRideHorse({ name: 'georgeWhite', coat: 'white', size: 1.68 });
const hoglin = createRideBeast({ kind: 'hoglin', name: 'tuskerHoglin', size: 1.25 });
scene.add(horse, hoglin);
const jinTracks = [horse, hoglin].map((beast, i) => {
  const rider = i ? tusker : george, x = GATE_X[i], z = -70.17 + .06 * i;
  const path = ridePath(way('jin', [[15.92, x, z, { stop: true }], [E.RACE + .09 * i, x, z, { stop: true }],
    [22.83, x, -65.25 - .19 * i], [E.END + .65, x + (i ? .21 : -.18), -57.5 + .16 * i]]),
  { horse: beast, groundAt: () => 4, yaw0: SOUTH });
  const on = i ? getOn(beast, rider, path, { at: E.HOGLIN_MOUNT, from: 15.93, quick: true, step: .66,
    groundAt: () => 4, back: .87, out: .32 }) : null;
  if (on) {
    const spot = on.spot(on.at);
    mesh(scene, [.88, .66, 1.27], [spot.x, 4.33, spot.z], 0x676168);
  }
  return { beast, rider, path, on, rig: createMount(beast, rider, ridePose(rider)) };
});
const runners = [...wardens, ...piglins].map((a, i) => routeOf(a, 'jin', [
  [19.3, [6.85, 7.7, 12.72, 13.77][i], -73.14 - .28 * i],
  [21.67 + .11 * i, [8.14, 9.30, 10.90, 12.08][i], -70.93 - .32 * (i % 2)],
  [E.END + .26, [8.33, 9.51, 10.83, 12.04][i], -64.85 - .49 * (i % 2)],
]));
function jin(t) {
  const turn = pulse(17.65, 18.03, 18.80, 19.28, t);
  const challenge = pulse(19.31, 20.01, 20.98, 21.52, t);
  mounted(jinTracks[0], t, { hands: 'left', steady: .74, extra: { headYaw: -.39 * turn, armR: [.37 + .26 * turn, .32], elbowR: .68 } });
  mounted(jinTracks[1], t, { hands: 'none', steady: .76, extra: { headYaw: .40 * challenge,
    ...tuskerAxeArm(challenge), armL: [.36, -.27], elbowL: .73 } });
  [...wardens, ...piglins].forEach((a, i) => {
    if (t >= 20.99) director.act(a, runners[i](t), t, { y: 4, lean: .17 });
    else hold(a, 'jin', [[6.85, 7.7, 12.72, 13.77][i], 4, -73.14 - .28 * i], SOUTH, t, { headYaw: .16 * (i < 2 ? 1 : -1) });
  });
  acted(george, tusker); face.apply(t, ['george', 'tusker'], { headShare: .23 });
}

const views = {
  mangroves: [[-83.18, 10.65, 46.98], [-71.2, 8.68, 42.09], 60, [-82.91, 10.48, 46.73], [-71.02, 8.82, 42.09], 59],
  vira: [[-77.47, 8.07, 43.51], [-79.82, 7.85, 41.96], 42, [-77.58, 8.09, 43.40], [-79.81, 7.86, 41.97], 41],
  boats: [[-68.55, 6.8, 48.75], [-72.91, 4.23, 41.9], 54, [-68.84, 6.64, 48.43], [-72.36, 4.26, 41.74], 52],
  frogs: [[-69.15, 8.08, 47.05], [-73.34, 5.62, 44.58], 57, [-69.08, 7.90, 46.89], [-72.51, 5.31, 44.60], 55],
  daggers: [[-74.20, 7.09, 47.01], [-77.47, 6.99, 45.07], 37, [-74.48, 7.14, 46.79], [-77.50, 6.95, 45.09], 36],
  move: [[-77.42, 8.25, 43.32], [-79.92, 7.82, 41.91], 40, [-77.15, 8.29, 43.54], [-79.99, 7.85, 41.98], 41],
  villa: [[88.18, 6.17, 77.12], [91.12, 4.96, 79.64], 48, [88.38, 6.16, 77.27], [91.81, 4.99, 79.49], 45],
  harbourBell: [[110.44, 7.18, 79.6], [106.45, 6.25, 76.75], 42, [110.23, 7.11, 79.43], [106.45, 6.23, 76.70], 40],
  ledger: [[90.63, 6.41, 81.90], [92.82, 5.05, 79.05], 51, [90.28, 6.38, 81.65], [91.75, 5.00, 78.78], 50],
  underBed: [[91.42, 5.34, 79.63], [88.52, 4.94, 77.75], 48, [91.23, 5.24, 79.49], [88.52, 4.95, 77.78], 46],
  runsOut: [[82.13, 5.05, 79.38], [87.83, 4.74, 78.21], 53, [81.50, 5.04, 79.42], [85.42, 4.76, 78.21], 52],
  beaconSouthwest: [[105.15, 15.70, -64.12], [89.8, 15.6, -46.66], 56, [104.63, 15.69, -63.99], [88.09, 15.42, -45.9], 55],
  mountWolves: [[97.99, 14.93, -56.96], [100.53, 13.27, -61.37], 46, [97.64, 15.03, -57.68], [100.62, 13.62, -61.35], 47],
  snowLeap: [[97.48, 10.60, -51.92], [100.77, 13.22, -60.14], 53, [96.30, 9.84, -49.77], [100.18, 10.78, -55.97], 53],
  hoglinMount: [[15.81, 7.55, -68.70], [10.78, 5.63, -70.03], 57, [15.56, 7.51, -68.62], [10.90, 5.64, -70.05], 56],
  george: [[10.09, 7.44, -67.58], [8.93, 7.02, -70.22], 51, [10.02, 7.46, -67.72], [8.94, 7.07, -70.21], 50],
  tusker: [[10.49, 7.22, -67.39], [11.64, 6.46, -70.11], 49, [10.52, 7.21, -67.51], [11.64, 6.49, -70.10], 48],
  gateRace: [[10.64, 6.01, -62.23], [10.30, 5.61, -68.96], 50, [10.61, 5.89, -55.23], [10.24, 5.46, -62.05], 51],
};
const shots = SHOTS.map((shot, i) => {
  const [p0, l0, f0, p1, l1, f1] = views[shot.name];
  const end = SHOTS[i + 1]?.at ?? SHOTS.end;
  const path = Camera.flight([{ t: shot.at, pos: at(shot.scene, ...p0), look: at(shot.scene, ...l0), fov: f0 },
    { t: end, pos: at(shot.scene, ...p1), look: at(shot.scene, ...l1), fov: f1 }]);
  return { ...shot, cam(t) { const cam = path(t); return Camera.deepLens(cam, cam.pos.distanceTo(cam.look), 8); } };
});
// The pajamas replace the robe's material list. Drop the unused robe groups
// that the renderer already skips so the visible fabric fits the compact atlas.
florin.traverse(mesh => {
  if (!mesh.isMesh || !Array.isArray(mesh.material)) return;
  const groups = mesh.geometry.groups.filter(g => mesh.material[g.materialIndex]);
  if (groups.length === mesh.geometry.groups.length) return;
  const geometry = mesh.geometry.clone();
  geometry.clearGroups();
  for (const { start, count, materialIndex } of groups) geometry.addGroup(start, count, materialIndex);
  mesh.geometry = geometry;
});
compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 110, ...MIX, ...opts });
await director.mount({ shots, directors: { chu, qi, yan, jin }, light, soundtrack, wavBase64,
  reset() {
    for (const b of boats) b.group.visible = false;
    for (const a of [horse, hoglin, ...frogs, ...wolfTracks.map(w => w.beast)]) a.visible = false;
    for (const page of pages) page.visible = false;
  },
});

async function checkSolids({ from = 0, to = SHOTS.end, step = .1 } = {}) {
  const findings = [];
  for (let t = from; t <= to + 1e-6; t += step) {
    window.pilot.renderFrame(t);
    for (const actor of cast.filter(a => a.visible)) {
      const { x, y, z } = actor.position;
      for (const h of [.26, .76, 1.15]) {
        const xyz = [x, y + h, z].map(Math.floor);
        const id = stage.world.getVoxel(...xyz), block = BLOCK_DEFS[id];
        if (!id || block?.solid === false || block?.plant || id === BLOCKS.WATER || id === BLOCKS.LAVA) continue;
        const through = 'block [' + xyz.join(', ') + ']';
        const last = findings.findLast(f => f.what === actor.name && f.through === through);
        if (last && t - last.to < step * 1.5) last.to = t;
        else findings.push({ what: actor.name, through, from: t, to: t });
        break;
      }
    }
    if (Math.round(t / step) % 10 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}

Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), debug: { stage }, checkSolids });
