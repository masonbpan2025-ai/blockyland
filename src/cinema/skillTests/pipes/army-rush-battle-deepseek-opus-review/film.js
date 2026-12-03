// The Hammer and Anvil (冲阵) · army-rush-battle · pipe deepseek-opus-review.
// The whole film of film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md: 46 shots, 1,620 frames, 54.0 s at 30 fps.
// One battle played forward once (cineArmyBattle through ./plan.js), its copies behind, the few of every shot as full cast
// figures acting the plan's beats, the closed skills' kits: the sword fight's blows, the horse kit's mounts and falls, the
// archery kit's bows, the body acting's poses and falls, the film's own faces under the natural look.
import * as T from 'three';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../../../claudeStage.js';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig, createLookProbe } from '../../../cineLook.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createEpicSound } from '../../../epicSound.js';
import { wavBase64 } from '../../../claudeSound.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import * as AB from '../../../cineArmyBattle.js';
import * as CA from '../../../cineArmy.js';
import * as G from '../../../cineGait.js';
import * as CS from '../../../cineShots.js';
import * as C from '../../../cineCamera.js';
import * as SW from '../../../cineSwordFight.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { watchLayers } from '../../../../outfitLayers.js';
import { CUT, T as TIMES, STORY, FPS, WINDOW } from './story.js';
import { GY, DURATION, UNITS, PLANS, makeBattle, BAND, FIVE, mark, lensAt, bearing, RIDE, HIDDEN } from './plan.js';
import { buildCast, setPose, CUR } from './cast.js';
import { buildField, snowfall } from './field.js';
import { makeCams } from './cams.js';

const F = 1 / FPS, D2R = Math.PI / 180;
const V = (x, y, z) => new T.Vector3(x, y, z);
const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

// ------------------------------------------------------------------ the field and its light
const stage = await createStage({ seed: 7127, chunks: 8, cine: true });
const SUN = [.19, .38, .90];
const BASE = { sun: SUN, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xa8c0dc, hemiGround: 0x8a8e96, hemiI: .95,
  top: 0x3f6a9a, horizon: 0xc4d2e0, glow: 0xffd8b0, fog: 0xb8c6d4, exposure: 1.0, hills: 0x7e8c9c, focus: [0, GY, 20] };
buildField(stage);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -210, 0, 1, 16, 0x7a8898, 2], [210, 0, 1, 0, 13, 0x8492a2, 4], [-210, 0, 1, 0, 15, 0x788696, 6], [0, 210, 0, -1, 14, 0x8090a0, 8],
]), { groundAt: () => GY });
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });
const snow = snowfall(stage.scene, { count: 1400 });

// ------------------------------------------------------------------ the battle and the cast
const battle = makeBattle();
const cast = await buildCast(stage.scene);
const { by, people, horses, mounts, archers } = cast;
const D = await createDirector({ story: STORY, stage, cast: people, audioDir: null });
setPose((fig, q) => { const r = A.resolve(fig, q, q); D.act(fig, r, CUR.t, r.q); });

// ------------------------------------------------------------------ the copies (the soft band behind every shot)
const copyArmies = [];
const COPY = {};
{
  const face = { faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] };
  const footQi = (id, n, weapon = 'sword', shield = true) => CA.createModelArmy(stage.scene, { n, kind: 'foot', figure: () => cast.copies.qiFoot, weapon, ...face });
  const footRd = (id, n) => CA.createModelArmy(stage.scene, { n, kind: 'foot', figure: () => cast.copies.rdFoot, weapon: 'sword', ...face });
  const horseQi = (id, n) => CA.createModelArmy(stage.scene, { n, kind: 'horse', rider: true, figure: () => cast.copies.qiRider,
    horses: [0, 1, 2, 3].map(k => () => R.createRideHorse({ name: `${id}h${k}`, coat: ['gray', 'chestnut', 'creamy', 'brown'][k], size: 1.42 })), ...face });
  const horseRd = (id, n) => CA.createModelArmy(stage.scene, { n, kind: 'horse', rider: true, figure: () => cast.copies.rdRider,
    horses: [0, 1, 2].map(k => () => R.createRideHorse({ name: `${id}h${k}`, coat: ['chestnut', 'brown', 'darkbrown'][k], size: 1.22 })), ...face });
  COPY.qiInf1 = footQi('qiInf1', 60); COPY.qiInf2 = footQi('qiInf2', 60); COPY.qiInf3 = footQi('qiInf3', 60);
  COPY.qiArch1 = footQi('qiArch1', 16, 'bow', false); COPY.qiArch2 = footQi('qiArch2', 16, 'bow', false);
  COPY.qiSkirm = footQi('qiSkirm', 5);
  COPY.rdInf1 = footRd('rdInf1', 72); COPY.rdInf2 = footRd('rdInf2', 72); COPY.rdInf3 = footRd('rdInf3', 72); COPY.rdSkirm = footRd('rdSkirm', 5);
  COPY.qiCav1 = horseQi('qiCav1', 10); COPY.qiCav2 = horseQi('qiCav2', 10); COPY.qiChamp = horseQi('qiChamp', 1); COPY.qiChase = horseQi('qiChase', 3);
  COPY.rdCav = horseRd('rdCav', 12); COPY.rdChamp = horseRd('rdChamp', 1);
  copyArmies.push(...Object.values(COPY));
}
const footUnits = UNITS.filter(u => u.kind === 'foot');
const horseUnits = UNITS.filter(u => u.kind === 'horse');
function drawCopies(s, t) {
  for (const u of footUnits) {
    const list = battle.list(u.id, s).map((st, i) => ({ ...AB.copyPose(st, { i, t: s }), y: GY, key: st.id, face: st.expr }));
    COPY[u.id].draw(list);
  }
  for (const u of horseUnits) {
    const list = battle.list(u.id, s).map((st, i) => ({ ...AB.copyPose(st, { i, t: s }), y: GY, key: st.id, face: st.expr, gallop: st.kind === 'horse' ? Math.min(1, (st.speed ?? 0) / 12) : 0 }));
    COPY[u.id].draw(list);
  }
}

// ------------------------------------------------------------------ the riders' own paths
const P = {};
for (const [k, keys] of Object.entries(RIDE)) {
  const h = horses[k] ?? (k.startsWith('QR') ? horses.QR1 : k.startsWith('RR') ? horses.RR1 : k === 'RVH' ? horses.RV : horses.QC);
  P[k] = R.ridePath(keys, { groundAt: () => GY, horse: h, size: h.size });
}
for (const n of ['QR1', 'QR2', 'QR3', 'QR4', 'QR5']) if (RIDE[n]) P[n] = R.ridePath(RIDE[n], { groundAt: () => GY, horse: horses[n], size: 1.42 });
for (const n of ['HA1', 'HA2', 'HA3']) if (RIDE[n]) P[n] = R.ridePath(RIDE[n], { groundAt: () => GY, horse: horses[n], size: 1.42 });
P.QRW = R.ridePath(RIDE.QRW, { groundAt: () => GY, horse: horses.QR1, size: 1.42 });
P.QRX = R.ridePath(RIDE.QRX, { groundAt: () => GY, horse: horses.QR2, size: 1.42 });
P.QR3P = R.ridePath(RIDE.QR3P, { groundAt: () => GY, horse: horses.QR3, size: 1.42 });
P.QR4P = R.ridePath(RIDE.QR4P, { groundAt: () => GY, horse: horses.QR4, size: 1.42 });
// the clash's three lanes: the base lane moved north 1.9 m a lane
const lanePath = (base, off, n) => R.ridePath(base.map(([t_, x, z]) => [t_, x, z + off]), { groundAt: () => GY, horse: horses[n], size: 1.42 });
P.QA = lanePath(RIDE.QA, 0, 'QR1'); P.QB = lanePath(RIDE.QA, 1.9, 'QR2'); P.QC3 = lanePath(RIDE.QA, 4.1, 'QR3');
P.RA = lanePath(RIDE.RA, 0, 'RR1'); P.RB = lanePath(RIDE.RA, 1.9, 'RR2');
// Haldor's ride (the plan's keys): stands, two steps on the order, off screen, and onto the field to end
P.HALDOR = R.ridePath([[0, -27.5, 0], [5.15, -27.5, 0], [5.70, -26.7, 0], [8.9, -29.5, 13], [15.0, -17, 13], [31.0, -17, 13],
  [34.2, -3, 13], [48.0, -3, 13], [51.87, 10.5, 13], [54.0, 10.5, 13]], { groundAt: () => GY, horse: horses.HALDOR });
P.RF10 = G.route([[49, 44.5, 84], [52.4, 54.5, 94]], { leg: .75 });
P.RF11 = G.route([[49, 46, 84], [52.4, 56, 94]], { leg: .75 });
P.RF13 = G.route([[49, 47.5, 84], [52.4, 57.5, 94]], { leg: .75 });
// the runner routes of the foot
const routeQi = (x, z, yaw) => G.route([[0, x, z], [54, x, z]], { leg: .75 });
const runRoute = (from, to, t0, t1) => G.route([[t0, from[0], from[1]], [t1, to[0], to[1]]], { leg: .75 });

// ------------------------------------------------------------------ the few: poses, bands and beats
const idleOf = (fig, seed) => A.idle(seed, { base: A.POSES.heroStand, carry: fig.props?.shield ? 'L' : 'R' });
const IDLE = {}; people.forEach((f, i) => { IDLE[f.name] = idleOf(f, 3 + i * 7); });
const Y_EAST = AB.yawOf(1, 0), Y_WEST = AB.yawOf(-1, 0), Y_ANVIL = AB.yawOf(1, .08);
// every static pose is solved once: an IK reach is a search, and a frame that runs one per figure is a crawl
const PC = new Map();
const cachedPose = (k, fig, fn) => { const key = k + fig.name; let v = PC.get(key); if (!v) { v = fn(fig); PC.set(key, v); } return v; };
const poseUp = fig => cachedPose('up', fig, f => A.reach(f, A.POSES.heroStand, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }));
const poseLevel = fig => cachedPose('level', fig, f => A.pointArm(f, A.POSES.heroStand, [1, 0, .04]));
const poseLow = fig => cachedPose('low', fig, f => A.reach(f, A.POSES.heroStand, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }));
const poseBoard = fig => cachedPose('board', fig, f => A.reach(f, A.POSES.heroStand, { side: 'L', toward: [.02, .5, .9], extend: .82, blade: null }));
const poseRest = fig => cachedPose('rest', fig, f => A.reach(f, A.POSES.heroStand, { side: 'R', toward: [.35, -.7, .1], extend: .8, blade: 'arm' }));
const cockUp = fig => cachedPose('cockup', fig, f => A.cockArm(f, A.POSES.heroStand, [0, .2, -1]));
const cockAxe = fig => cachedPose('cockaxe', fig, f => A.cockArm(f, A.POSES.heroStand, [0, .4, -1]));
const cockShield = fig => cachedPose('cockshield', fig, f => A.cockArm(f, A.POSES.shieldBrace, [0, .2, -1]));
const guardOf = fig => cachedPose('guard', fig, f => A.carryArm(f, A.POSES.heroStand, 'guard'));
const axeUp = fig => cachedPose('axeup', fig, f => A.reach(f, A.POSES.heroStand, { side: 'R', toward: [.25, 1, .1], extend: 1, blade: 'arm' }));
const pointTo = (fig, dir) => cachedPose('pt' + dir.join(','), fig, f => A.pointArm(f, A.POSES.heroStand, dir));
const boardHigh = fig => cachedPose('boardhigh', fig, f => A.reach(f, A.POSES.heroStand, { side: 'L', toward: [.0, .55, 1], extend: .85, blade: null }));
const peekArm = fig => cachedPose('peek', fig, f => A.reach(f, A.POSES.heroStand, { side: 'R', toward: [.5, 2, .2], extend: .7, blade: null }));
const cockHaldor = fig => cachedPose('cockhaldor', fig, f => A.cockArm(f, A.POSES.heroStand, [.1, -.2, -1]));
const braceUp = fig => cachedPose('braceup', fig, f => A.reach(f, A.POSES.shieldBrace, { side: 'L', toward: [.1, .25, .9], extend: .9, blade: null }));
const ACT = new Map();
function actOf(fig, beats, base) {
  const key = fig.name + '|' + beats.map(b => b.at.toFixed(3)).join(',') + '|' + (base === undefined ? 'i' : 'b');
  if (!ACT.has(key)) ACT.set(key, A.act(fig, { base: base ?? IDLE[fig.name] ?? A.POSES.heroStand, beats }));
  return ACT.get(key);
}
function standFig(fig, x, z, yaw, poseFn, t, extra = {}) {
  const r = A.resolve(fig, { x, z, yaw, y: GY, ...extra }, typeof poseFn === 'function' ? poseFn(t) : poseFn);
  D.act(fig, r, t, r.q);
}
/** The five of a band: their marks on the lens's band, each his own idle and his own beats. */
function band(name, list, t, poseOf) {
  const B = BAND[name] ?? BAND.order, mk = mark(B.M, B.beta);
  for (const [who, s, d] of list) {
    const fig = by[who]; if (!fig) continue;
    const [x, z] = mk(s, d);
    const p = poseOf(who, fig, x, z, t); if (!p) continue;
    standFig(fig, x, z, p.yaw ?? Y_EAST, p.pose, t);
  }
}
const faceBand = (name, t) => { const B = BAND[name] ?? BAND.order; return mark(B.M, B.beta); };

// ------------------------------------------------------------------ the shots' staging
const PIECES = {};
const CAM_EVENTS = [];

// Act I
PIECES.plan = () => {};
PIECES.haldorFace = (s, t) => { mountRide('HALDOR', P.HALDOR, s, { hands: 'left', extra: pick(armAct(by.HALDOR, [{ at: 0, wind: poseLow(by.HALDOR), hit: poseLow(by.HALDOR), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) }); };
PIECES.order = (s, t) => {
  const haldorArm = armAct(by.HALDOR, [{ at: 4.37, wind: cockHaldor(by.HALDOR), hit: poseUp(by.HALDOR), hold: 22, settle: 4, then: poseUp(by.HALDOR) },
    { at: 5.27, wind: poseUp(by.HALDOR), hit: poseLevel(by.HALDOR), hold: 999, settle: 0 }]);
  mountRide('HALDOR', P.HALDOR, s, { hands: 'left', extra: pick(haldorArm(s), ['armR', 'elbowR', 'wristR']) });
  const beats = {
    QF1: [{ at: 4.70, wind: poseRest(by.QF1), hit: poseUp(by.QF1), hold: 999, settle: 0 }],
    QF2: [{ at: 4.87, wind: cockShield(by.QF2), hit: poseUp(by.QF2), hold: 999, settle: 0 }],
    QF3: [{ at: 4.57, wind: poseRest(by.QF3), hit: poseUp(by.QF3), hold: 999, settle: 0 }],
    QF4: [{ at: 5.07, wind: poseRest(by.QF4), hit: poseUp(by.QF4), hold: 30, settle: 14, then: poseRest(by.QF4) }],
  };
  band('order', FIVE.order.filter(([w]) => w !== 'HALDOR'), t, (who, fig, x, z) => ({ yaw: Y_EAST, pose: actOf(fig, beats[who]) }));
};
PIECES.chief = (s, t) => {
  const chiefAxe = axeUp(by.CHIEF);
  const beats = {
    CHIEF: [{ at: 6.40, wind: cockAxe(by.CHIEF), hit: chiefAxe, hold: 14, settle: 8, then: guardOf(by.CHIEF) }],
    RF1: [{ at: 6.25, wind: poseRest(by.RF1), hit: poseBoard(by.RF1), hold: 999, settle: 0 }],
    RF2: [{ at: 6.13, wind: poseRest(by.RF2), hit: poseBoard(by.RF2), hold: 999, settle: 0 }],
    RF3: [{ at: 6.32, wind: poseRest(by.RF3), hit: poseBoard(by.RF3), hold: 999, settle: 0 }],
    RF4: [{ at: 6.47, wind: poseRest(by.RF4), hit: poseBoard(by.RF4), hold: 999, settle: 0 }],
  };
  band('chief', FIVE.chief, t, (who, fig) => ({ yaw: Y_WEST, pose: actOf(fig, beats[who]) }));
};
PIECES.stepOff = (s, t) => {
  const B = BAND.anvil, mk = mark(B.M, B.beta), group = A.groupRun(5, 71);
  FIVE.anvil.forEach(([who, sm, d], i) => {
    const fig = by[who]; const t0 = TIMES.stepOff + i * .18;
    const u = Math.min(1, Math.max(0, (s - t0) / .9));
    const [x0, z0] = mk(sm, d), x = x0 + 2.1 * u;
    const route = runRoute([x0, z0], [x0 + 2.1, z0], t0, t0 + .9);
    const w = route(s); const pose = A.runStyle(w, { carry: 'shield', who: group[i], weight: 1 });
    D.act(fig, { ...w, x, z: z0, y: GY, yaw: Y_EAST }, t, { ...pose, y: GY });
  });
};
PIECES.archersReady = (s, t) => { archerBand(s, t, false); };
PIECES.firstVolley = (s, t) => { archerBand(s, t, true); };
PIECES.anvilMarch = (s, t) => {
  const group = A.groupRun(5, 72);
  FIVE.anvil.forEach(([who, sm, d], i) => {
    const fig = by[who]; const B = BAND.anvilMarch, mk = mark(B.M, B.beta);
    const u = Math.min(1, Math.max(0, (s - TIMES.anvilMarch - i * .04) / 1.4));
    const [x0, z0] = mk(sm, d);
    const route = runRoute([x0 - 2.1, z0], [x0 + 2.4, z0], TIMES.anvilMarch, TIMES.anvilMarch + 1.4);
    const w = route(s); const pose = A.runStyle(w, { carry: 'shield', who: group[i], weight: 1 });
    D.act(fig, { ...w, y: GY, yaw: Y_EAST }, t, { ...pose, y: GY });
  });
};
PIECES.volleySky = () => {};
PIECES.volleyLands = (s, t) => {
  const marks = faceBand('volleyLands', t);
  const boards = { RF5: 14.1, RF6: 14.17, RF7: 13.5, RF8: 13.57, RF9: 13.53 };
  FIVE.volleyLands.forEach(([who, sm, d], i) => {
    const fig = by[who], [x, z] = marks(sm, d);
    if (who === 'RF5') {
      const fall = A.collapse(fig, { at: 14.40, kind: 'fold', from: poseBoard(fig), mark: { x, z, yaw: Y_WEST }, ground: GY, dir: [.6, -.8] });
      standFig(fig, x, z, Y_WEST, fall, t);
      return;
    }
    const beats = [{ at: boards[who] ?? 13.6, wind: poseRest(fig), hit: poseBoard(fig), hold: 999, settle: 0 },
      ...(who === 'RF8' ? [{ at: 14.60, wind: poseBoard(fig), hit: poseBoard(fig), hold: 999, settle: 0 }] : [])];
    standFig(fig, x, z, Y_WEST, actOf(fig, beats), t);
  });
};
PIECES.peek = (s, t) => {
  const B = BAND.peek, mk = mark(B.M, B.beta);
  const [x7, z7] = mk(0, 0), [x6, z6] = mk(1.25, .15);
  const crouch = A.collapse ? null : null;
  const rf7 = A.act(by.RF7, { base: IDLE.RF7, beats: [{ at: 15.57, wind: poseBoard(by.RF7), hit: peekArm(by.RF7), hold: 999, settle: 0 }] });
  standFig(by.RF7, x7, z7, Y_WEST, t => ({ ...A.POSES.crouchReady, ...pick(rf7(t), ['armL', 'elbowL', 'wristL', 'armR', 'elbowR', 'wristR']) }), t);
  const rf6 = A.act(by.RF6, { base: IDLE.RF6, beats: [{ at: 15.63, wind: poseRest(by.RF6), hit: poseBoard(by.RF6), hold: 999, settle: 0 }] });
  standFig(by.RF6, x6, z6, Y_WEST, rf6, t);
};
PIECES.champOut = (s, t) => { mountRide('QC', P.QC, s, { hands: 'left', extra: pick(qcArm(s), ['armR', 'elbowR', 'wristR']) }); };
PIECES.champsClose = (s, t) => { mountRide('QC', P.QC, s, { hands: 'left', extra: pick(qcArm(s), ['armR', 'elbowR', 'wristR']) }); mountRide('RC', P.RC, s, { hands: 'left', extra: pick(rcArm(s), ['armR', 'elbowR', 'wristR']) }); };
PIECES.champFace = (s, t) => { mountRide('RC', P.RC, s, { hands: 'none', extra: { ...pick(rcArm(s), ['armR', 'elbowR', 'wristR']), ...boardUpArm(by.RC, s, 18.37) } }); };
PIECES.champPass = (s, t) => { mountRide('QC', P.QC, s, { hands: 'left', extra: pick(qcArm(s), ['armR', 'elbowR', 'wristR']) }); mountRide('RC', P.RC, s, { hands: 'none', extra: { ...pick(rcArm(s), ['armR', 'elbowR', 'wristR']), ...boardUpArm(by.RC, s, 17.5) } }); };
PIECES.champFall = (s, t) => {
  const p = P.RC.at(t + .1);
  const fall = A.collapse(by.RC, { at: 19.37, kind: 'back', from: A.POSES.recoil, mark: { x: p.x, z: p.z, yaw: p.yaw }, ground: GY, dir: [0, 0] });
  standFig(by.RC, p.x, p.z, p.yaw, fall, t);
  horses.RC.visible = true; horses.RC.pose(P.RC.at(s));
};
PIECES.hammerCharge = (s, t) => { for (const n of ['QR1', 'QR2', 'QR3', 'QR4', 'QR5']) mountRide(n, P[n], s, { hands: 'left', extra: pick(qrArm[n](s), ['armR', 'elbowR', 'wristR']) }); };
PIECES.cavClose = () => {};
PIECES.cavClash = (s, t) => {
  mountRide('QR1', P.QA, s, { hands: 'left', extra: pick(cutArm(by.QR1, s, 23.20, 'diagonal'), ['armR', 'elbowR', 'wristR']) });
  mountRide('QR2', P.QB, s, { hands: 'left', extra: pick(cutArm(by.QR2, s, 23.57, 'level'), ['armR', 'elbowR', 'wristR']) });
  mountRide('QR3', P.QC3, s, { hands: 'left', extra: pick(armAct(by.QR3, [{ at: 22.9, wind: poseRest(by.QR3), hit: pointTo(by.QR3, [1, 0, 0]), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  const rr1 = P.RA.at(s), rr2 = P.RB.at(s);
  if (s < 23.30) { mountRide('RR1', P.RA, s, { hands: 'left', extra: pick(armAct(by.RR1, [{ at: 22.9, wind: poseRest(by.RR1), hit: pointTo(by.RR1, [-1, 0, 0]), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
    } else { const fall = A.collapse(by.RR1, { at: 23.33, kind: 'side', from: A.POSES.recoil, mark: { x: rr1.x, z: rr1.z, yaw: rr1.yaw }, ground: GY, dir: [.4, -.9] }); standFig(by.RR1, rr1.x, rr1.z, rr1.yaw, fall, t); }
  mountRide('RR2', P.RB, s, { hands: 'left', extra: pick(cutArm(by.RR2, s, 23.57, 'diagonal'), ['armR', 'elbowR', 'wristR']) });
  if (s >= 23.60) { const q2 = P.QB.at(s); const fall = A.collapse(by.QR2, { at: 23.64, kind: 'side', from: A.POSES.recoil, mark: { x: q2.x, z: q2.z, yaw: q2.yaw }, ground: GY, dir: [.3, -.9] }); standFig(by.QR2, q2.x, q2.z, q2.yaw, fall, t); }
};
PIECES.raiderBreak = (s, t) => { for (const n of ['HA1', 'HA2', 'HA3']) mountRide(n, P[n], s, { hands: 'knot', extra: pick(haArm[n](s), ['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL']) }); };
PIECES.chaseDraw = (s, t) => {
  mountRide('HA2', P.HA2, s, { hands: 'knot', extra: { armL: [.75, -.2], elbowL: .9 } });
  archerOnHorse('HA1', P.HA1, s, t, { release: 25.867, aim: [10, GY + 1.2, 74] });
};
PIECES.chaseHit = (s, t) => {
  const p = P.RV.at(s);
  if (s < 26.267) mountRide('RV', P.RV, s, { hands: 'left', extra: pick(armAct(by.RV, [{ at: 26.1, wind: poseRest(by.RV), hit: poseRest(by.RV), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  else { horses.RV.visible = false; const fall = A.collapse(by.RV, { at: 26.30, kind: 'side', from: A.POSES.recoil, mark: { x: p.x, z: p.z, yaw: p.yaw }, ground: GY, dir: [.5, .2] }); standFig(by.RV, p.x, p.z, p.yaw, fall, t); }
  mountRide('RR3', P.RR3, s, { hands: 'left', extra: R.duckKeys(Math.min(1, Math.max(0, (s - 26.267) / .3)), -1) });
};
PIECES.chaseDown = (s, t) => { const p = P.RV.at(26.9); const fall = A.collapse(by.RV, { at: 26.30, kind: 'side', from: A.POSES.recoil, mark: { x: p.x, z: p.z, yaw: p.yaw }, ground: GY, dir: [.5, .2] }); standFig(by.RV, p.x, p.z, p.yaw, fall, t); horses.RV.visible = true; horses.RV.pose(P.RVH.at(s)); };
// Act III
PIECES.archersOrder = (s, t) => { archerBand(s, t, false, true); };
PIECES.volley2Lands = (s, t) => {
  const marks = faceBand('volley2', t);
  FIVE.volley2.forEach(([who, sm, d], i) => {
    const fig = by[who], [x, z] = marks(sm, d);
    if (who === 'RF12') { const fall = A.collapse(fig, { at: 31.13, kind: 'knees', from: poseBoard(fig), mark: { x, z, yaw: Y_WEST }, ground: GY, dir: [.2, -.8] }); standFig(fig, x, z, Y_WEST, fall, t); return; }
    const up = 29.6 + [.3, .6, .2, .1, .4][i];
    standFig(fig, x, z, Y_WEST, actOf(fig, [{ at: up, wind: poseRest(fig), hit: poseBoard(fig), hold: 999, settle: 0 }]), t);
  });
};
PIECES.footCharge = () => {};
PIECES.footMeet = (s, t) => {
  const pairs = [['D1q', 'D1r', -1.6], ['D4q', 'D4r', -8.0]];
  for (const [qn, rn, x0] of pairs) {
    const q = by[qn], r = by[rn];
    const qr = runRoute([x0, 47.4], [x0 + 3.0, 47.4], 33.1, 33.75), rr = runRoute([x0 + 6.2, 47.2], [x0 + 3.2, 47.2], 33.1, 33.75);
    const wq = qr(s), wr = rr(s);
    D.act(q, { ...wq, y: GY, yaw: AB.yawOf(1, 0) }, t, { ...A.runStyle(wq, { carry: 'shield', weight: 1 }), y: GY });
    D.act(r, { ...wr, y: GY, yaw: AB.yawOf(-1, 0) }, t, { ...A.runStyle(wr, { carry: 'weapon' }), y: GY });
  }
  const d3 = runRoute([-6.6, 51.6], [1.6, 51.3], 33.62, 33.9); const w = d3(s);
  D.act(by.D3q, { ...w, y: GY }, t, { ...A.runStyle(w, { carry: 'weapon' }), y: GY });
};
// the duels: a pair stood at its act's place, a cut and its answer, the blade or the body taking it
const DUEL = {
  D1: { mid: [-0.76, 46.9], line: [1, 0], qi: 'D1q', r: 'D1r', at: 34.5 },
  D2: { mid: [10.06, 40.04], line: [1, 0], qi: 'D2q', r: 'D2r', at: 35.57 },
  D3: { mid: [4.72, 42.46], line: [1, 0], qi: 'D3q', r: 'D3r', at: 38.63 },
};
const KITS = {};
for (const f of [...people.filter(f => /^D\d/.test(f.name))]) KITS[f.name] = SW.swordKit(f, { hand: f.name.endsWith('r') ? 'L' : 'R', shield: f.name.endsWith('q') });
for (const n of ['QC', 'QR1', 'QR2', 'QR3', 'RR1', 'RR2']) KITS[n] = SW.swordKit(by[n], { hand: 'R' });
function duelPair(id, { from = 0, blows = [] } = {}) {
  const D_ = DUEL[id], a = by[D_.qi], b = by[D_.r];
  const A_ = [D_.mid[0] - .95, D_.mid[1]], B_ = [D_.mid[0] + .95, D_.mid[1]];
  const ka = KITS[D_.qi], kb = KITS[D_.r];
  const aBeats = blows.filter(x => x.by === 'a').map(x => { const cut = ka.cut(x.plane); return { at: x.t, wind: cut.wind, hit: cut.hit, through: cut.through ?? cut.hit, follow: 4, hold: x.hold ?? 2, settle: 10, then: ka.guard }; });
  const bBeats = blows.filter(x => x.by === 'b').map(x => { const cut = kb.cut(x.plane); return { at: x.t, wind: cut.wind, hit: cut.hit, through: cut.through ?? cut.hit, follow: 4, hold: x.hold ?? 2, settle: 10, then: kb.guard }; });
  const aFall = blows.find(x => x.down);
  const aAct = A.act(a, { base: ka.guard, beats: aBeats }), bAct = A.act(b, { base: kb.guard, beats: bBeats });
  return (s, t) => {
    const yawA = AB.yawOf(1, 0), yawB = AB.yawOf(-1, 0);
    standFig(a, A_[0], A_[1], yawA, aAct, t);
    if (aFall && s >= aFall.down) { const fall = A.collapse(b, { at: aFall.down, kind: 'fold', from: kb.guard, mark: { x: B_[0], z: B_[1], yaw: yawB }, ground: GY }); standFig(b, B_[0], B_[1], yawB, fall, t); }
    else if (aFall && s >= aFall.down - .4) { standFig(b, B_[0], B_[1], yawB, A.act(b, { base: kb.guard, beats: [{ at: aFall.down - .25, wind: kb.guard, hit: kb.takes.recoil ?? A.POSES.recoil, hold: 999, settle: 0 }] }), t); }
    else standFig(b, B_[0], B_[1], yawB, bAct, t);
  };
}
const FIGHT = {
  circle: duelPair('D1', { blows: [{ t: 34.5, by: 'a', plane: 'diagonal', hold: 4 }] }),
  f1a: duelPair('D1', { blows: [{ t: 34.6, by: 'a', plane: 'diagonal' }, { t: 34.9, by: 'b', plane: 'level' }] }),
  f1b: duelPair('D1', { blows: [{ t: 35.2, by: 'a', plane: 'level' }, { t: 35.43, by: 'a', plane: 'backhand' }] }),
  f2a: duelPair('D2', { blows: [{ t: 35.75, by: 'a', plane: 'diagonal' }] }),
  f2b: duelPair('D2', { blows: [{ t: 36.4, by: 'a', plane: 'level' }] }),
  f2c: duelPair('D2', { blows: [{ t: 37.0, by: 'a', plane: 'low' }] }),
  f2d: duelPair('D2', { blows: [{ t: 37.5, by: 'a', plane: 'level' }] }),
  f2e: duelPair('D2', { blows: [{ t: 38.0, by: 'a', plane: 'level' }] }),
  f3a: duelPair('D3', { blows: [{ t: 38.75, by: 'a', plane: 'level' }] }),
  f3b: duelPair('D3', { blows: [{ t: 39.25, by: 'a', plane: 'diagonal' }] }),
  f3c: duelPair('D3', { blows: [{ t: 39.47, by: 'a', plane: 'diagonal', down: 39.50 }] }),
};
// Act IV
PIECES.turner = (s, t) => {
  const B = BAND.turner, mk = mark(B.M, B.beta);
  FIVE.turner.forEach(([who, sm, d], i) => {
    const fig = by[who], [x, z] = mk(sm, d);
    const startYaw = AB.yawOf(...bearing(285)), endYaw = AB.yawOf(...bearing(135));
    let yaw = startYaw;
    if (who === 'TURNER') yaw = startYaw + ((endYaw - startYaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * ease((s - 40.6) / .53);
    else if (who === 'RF2') yaw = startYaw + ((endYaw - startYaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * ease((s - 41.0) / .6) * .8;
    else if (who === 'RF3') yaw = startYaw + ((endYaw - startYaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * ease((s - 41.13) / .6) * .7;
    const beats = who === 'TURNER' ? [{ at: 41.2, wind: poseRest(fig), hit: poseBoard(fig), hold: 999, settle: 0 }] : [];
    standFig(fig, x, z, yaw, actOf(fig, beats), t);
  });
};
PIECES.wheel = () => {};
PIECES.saddleCut = (s, t) => {
  mountRide('QR1', P.QRW, s, { hands: 'left', extra: pick(cutArm(by.QR1, s, 43.63, 'overhead'), ['armR', 'elbowR', 'wristR']) });
  const turn = A.collapse(by.TURNER, { at: 43.67, kind: 'fold', from: poseBoard(by.TURNER), mark: { x: 7.0, z: 30.0, yaw: Y_WEST }, ground: GY });
  standFig(by.TURNER, 7.0, 30.0, Y_WEST, turn, t);
  for (const [who, x, z] of [['RF2', 9.0, 29.2], ['RF1', 5.8, 29.6], ['RF3', 10.3, 27.6]]) { standFig(by[who], x, z, Y_WEST, actOf(by[who], []), t); }
};
PIECES.bowl = (s, t) => {
  mountRide('QR2', P.QRX, s, { hands: 'left', extra: pick(armAct(by.QR2, [{ at: 44.6, wind: poseRest(by.QR2), hit: poseRest(by.QR2), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  const x = 8.4, z = 23.7;
  const throwDown = A.collapse(by.BW, { at: 44.73, kind: 'side', from: A.POSES.shieldCrush, mark: { x, z, yaw: AB.yawOf(...bearing(292)) }, ground: GY, dir: [.8, -.5] });
  standFig(by.BW, x, z, AB.yawOf(...bearing(292)), throwDown, t);
  standFig(by.RF6, x + 1.4, z + .6, Y_WEST, actOf(by.RF6, []), t);
  standFig(by.RF7, x - 1.5, z + .4, Y_WEST, actOf(by.RF7, []), t);
};
PIECES.pullUp = (s, t) => {
  mountRide('QR3', P.QR3P, s, { hands: 'left', extra: pick(armAct(by.QR3, [{ at: 45.6, wind: poseRest(by.QR3), hit: poseUp(by.QR3), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  mountRide('QR4', P.QR4P, s, { hands: 'left', extra: pick(armAct(by.QR4, [{ at: 45.6, wind: poseRest(by.QR4), hit: pointTo(by.QR4, [1, 0, 0]), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  const x = 16.5, z = 15.4;
  standFig(by.RF6, x, z, Y_WEST, actOf(by.RF6, []), t);
  standFig(by.RF7, x - 3.9, z + 1.0, Y_WEST, actOf(by.RF7, []), t);
};
PIECES.rout = () => {};
PIECES.lastOfRout = (s, t) => {
  for (const who of ['RF10', 'RF11', 'RF13']) {
    const w = P[who](s);
    D.act(by[who], { ...w, y: GY }, t, { ...A.runStyle(w, { carry: 'weapon', heavy: .2 }), y: GY });
  }
  mountRide('QR2', P.QR2, s, { hands: 'left', extra: pick(armAct(by.QR2, [{ at: 49, wind: poseRest(by.QR2), hit: pointTo(by.QR2, [1, 0, 0]), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
  mountRide('QR5', P.QR5, s, { hands: 'left', extra: pick(armAct(by.QR5, [{ at: 49, wind: poseRest(by.QR5), hit: pointTo(by.QR5, [1, 0, 0]), hold: 999, settle: 0 }])(s), ['armR', 'elbowR', 'wristR']) });
};
PIECES.haldorEnd = (s, t) => {
  const arm = armAct(by.HALDOR, [{ at: 51.4, wind: poseUp(by.HALDOR), hit: poseUp(by.HALDOR), hold: 999, settle: 0 }, { at: 52.4, wind: poseUp(by.HALDOR), hit: poseLow(by.HALDOR), hold: 999, settle: 0 }]);
  mountRide('HALDOR', P.HALDOR, s, { hands: 'left', extra: pick(arm(s), ['armR', 'elbowR', 'wristR']) });
  const B = BAND.end, mk = mark(B.M, B.beta);
  FIVE.end.forEach(([who, sm, d], i) => {
    if (who === 'HALDOR') return;
    const fig = by[who], [x, z] = mk(sm, d);
    const route = runRoute([x - 4 - i, z + 2], [x, z], 51.4, 51.4 + (.55 + i * .3)); const w = route(s);
    if (w.moving) D.act(fig, { ...w, y: GY, yaw: Y_EAST }, t, { ...A.runStyle(w, { carry: 'weapon' }), y: GY });
    else standFig(fig, x, z, Y_EAST, actOf(fig, [{ at: 52.2 + i * .15, wind: poseRest(fig), hit: i % 2 ? poseUp(fig) : poseBoard(fig), hold: 999, settle: 0 }]), t);
  });
};

// ------------------------------------------------------------------ the few's small helpers
function mountRide(name, path, s, o = {}) {
  const m = mounts[name]; if (!m || !path) return;
  const st = path.at(s);
  m.ride(st, { hands: o.hands ?? 'left', style: o.style, extra: o.extra ?? {}, path });
}
const ARMBEAT = new Map();
function armAct(fig, beats) {
  const key = fig.name + JSON.stringify(beats.map(b => [b.at, b.wind && b.wind.name, b.hit && b.hit.name, b.then && b.then.name]));
  if (!ARMBEAT.has(key)) ARMBEAT.set(key, A.act(fig, { base: A.POSES.heroStand, beats }));
  return ARMBEAT.get(key);
}
function qcArm(s) { return armAct(by.QC, [{ at: 15.9, wind: poseRest(by.QC), hit: poseRest(by.QC), hold: 999, settle: 0 }, { at: 16.83, wind: poseRest(by.QC), hit: A.POSES.shoulderArms, hold: 999, settle: 0 }, { at: 19.10, wind: A.POSES.shoulderArms, hit: pointTo(by.QC, [1, 0, 0]), hold: 999, settle: 0 }])(s); }
function rcArm(s) { return armAct(by.RC, [{ at: 17.1, wind: poseRest(by.RC), hit: poseRest(by.RC), hold: 999, settle: 0 }])(s); }
function qrArmBeats() { return [{ at: 20.7, wind: poseRest(by.QR1), hit: poseRest(by.QR1), hold: 999, settle: 0 }]; }
const qrArm = Object.fromEntries(['QR1', 'QR2', 'QR3', 'QR4', 'QR5'].map(n => [n, s => armAct(by[n], [{ at: 20.7, wind: poseRest(by[n]), hit: n === 'QR5' ? pointTo(by[n], [1, 0, 0]) : poseRest(by[n]), hold: 999, settle: 0 }])(s)]));
const haArm = Object.fromEntries(['HA1', 'HA2', 'HA3'].map(n => [n, s => armAct(by[n], [{ at: 24.4, wind: poseRest(by[n]), hit: poseRest(by[n]), hold: 999, settle: 0 }])(s)]));
function cutArm(fig, s, at, plane) { const cut = KITS[fig.name]?.cut(plane) ?? null; if (!cut) return poseRest(fig); return armAct(fig, [{ at, wind: cut.wind, hit: cut.hit, through: cut.through, hold: 4, follow: 4, settle: 8, then: poseRest(fig) }])(s); }
function boardUpArm(fig, s, at) { const up = braceUp(fig); const p = armAct(fig, [{ at, wind: poseRest(fig), hit: { ...A.POSES.ready, ...up }, hold: 999, settle: 0 }])(s); return pick(p, ['armL', 'elbowL', 'wristL']); }
function archerBody(fig, x, z, yaw) { return { x, z, yaw, lean: 0, y: GY, ...pick(A.POSES.heroStand, ['hips', 'tilt', 'twist', 'spine']) }; }
function archerBand(s, t, loosing, second = false) {
  const B = BAND[second ? 'archers2' : (loosing ? 'volley' : 'archers')] ?? BAND.archers;
  const mk = mark(B.M, B.beta), list = FIVE[second ? 'archers2' : 'archers'];
  const rel = second ? { AR1: 28.37, AR2: 28.53, AR3: 28.67, AR4: 28.50 } : { AR1: 10.80, AR2: 10.60, AR3: 10.70, AR4: 10.90 };
  const sky = second ? [30, GY + 14, 20] : [40, GY + 14, 24];
  list.forEach(([who, sm, d], i) => {
    const fig = by[who], [x, z] = mk(sm, d);
    if (who === 'CAP') {
      const at = second ? 28.167 : 10.40;
      const beats = second ? [{ at, wind: poseUp(fig), hit: pointTo(fig, [1, 0, .05]), hold: 999, settle: 0 }] : [{ at, wind: cockAxe(fig), hit: pointTo(fig, [1, -.1, .1]), hold: 20, settle: 8, then: poseRest(fig) }];
      standFig(fig, x, z, Y_EAST, actOf(fig, beats), t);
      return;
    }
    const seq = archers[who];
    if (!seq) { standFig(fig, x, z, 110 * D2R, IDLE[who], t); return; }
    let sh = SEQS[who + (second ? 'b' : 'a')];
    if (!sh) { sh = SEQS[who + (second ? 'b' : 'a')] = seq.shots([{ release: rel[who], target: sky, speed: 50, time: .55, then: 'lower', clear: .3 }]); }
    const body = { ...archerBody(fig, x, z, 110 * D2R), crouch: (who === 'AR1' || who === 'AR3') ? .55 : 0, base: 'heroStand' };
    sh.at(s, body);
  });
}
const SEQS = {};

// ------------------------------------------------------------------ the horse-archer's shot
const HA_LEG = [];   // a staged arrow from the saddle: from, to, release, hit
function archerOnHorse(name, path, s, t, { release, aim }) {
  const st = path.at(s);
  horses[name].visible = true; horses[name].pose(st);
  const q = mounts[name].keys(st, { hands: 'knot' });
  const api = archers[name], u = s - release;
  const body = { ...q };
  const draw = Math.min(1, Math.max(0, (s - (release - .5)) / .42));
  const ctl = u < 0
    ? { aim: V(...aim).sub(V(st.x, GY + 1.4, st.z)).normalize(), look: V(...aim), raise: 1, draw, mesh: HA_NOCK.m, arrow: u > -.55 ? 'string' : 'hand' }
    : { aim: V(...aim).sub(V(st.x, GY + 1.4, st.z)).normalize(), look: V(...aim), raise: 1, draw: 0, after: u };
  HA_NOCK.m.visible = u < 0;
  api.apply(body, ctl);
  if (u >= 0) { // the arrow it loosed: solved once, from the bow to the raider's chest
    let leg = HA_LEG.find(x => x.name === name);
    if (!leg) { leg = { name, t0: release, T: .4, from: [st.x, GY + 1.55, st.z], to: [aim[0], aim[1], aim[2]] }; HA_LEG.push(leg); }
    const p = AB.arrowAt({ t0: leg.t0, T: leg.T, from: leg.from, to: leg.to }, s);
    if (p) { AR.placeArrow(HA_ARROW.m, V(...p.p), V(...p.d)); HA_ARROW.m.visible = true; }
  }
}
const HA_SEQ = {};

// ------------------------------------------------------------------ the arrows in the sky and the landing legs
const ARROW_POOL = [];
const HA_ARROW = { m: AR.makeWarArrow(), st: AR.makeArrowStreak() };
const HA_NOCK = { m: AR.makeWarArrow() };
stage.scene.add(HA_ARROW.m, HA_ARROW.st, HA_NOCK.m); HA_ARROW.m.visible = HA_ARROW.st.visible = HA_NOCK.m.visible = false;
const arrowTemplates = [];
for (let i = 0; i < 40; i++) { const m = AR.makeWarArrow(); const st = AR.makeArrowStreak(); stage.scene.add(m, st); m.visible = st.visible = false; ARROW_POOL.push({ m, st }); }
function drawBattleArrows(t, shotId) {
  for (const a of ARROW_POOL) a.m.visible = a.st.visible = false;
  const show = new Set(['volleySky', 'volleyLands', 'volley2Lands']);
  if (!show.has(shotId)) return;
  const win = WINDOW[shotId], list = battle.arrows.filter(a => a.t0 <= win[1] + 1 && a.hitAt >= win[0] - .2 && (a.t0 > 0));
  let k = 0;
  for (const a of list) {
    if (k >= ARROW_POOL.length) break;
    const p = AB.arrowAt(a, t); if (!p) continue;
    const o = ARROW_POOL[k++];
    AR.placeArrow(o.m, V(...p.p), V(...p.d)); o.m.visible = true;
    if (p.flying) { const len = 1.4; o.st.visible = true; o.st.position.copy(V(...p.p)).addScaledVector(V(...p.d), -len / 2); o.st.quaternion.setFromUnitVectors(V(0, 0, 1), V(...p.d)); o.st.scale.set(1, 1, len); }
  }
}

// ------------------------------------------------------------------ faces: one script for every figure the lens reads
const FACES = { cast: Object.fromEntries(people.map(f => [f.name, f])), lines: [], duration: DURATION, cuts: CUT.map(s => s.at),
  opening: Object.fromEntries(people.map(f => [f.name, f.name === 'CHIEF' ? 'contempt' : 'calm'])), beats: [] };
{
  const B = (t, who, emotion, o = {}) => FACES.beats.push({ t, who, emotion, ...o });
  const first = (shot, who, emotion, o = {}) => B(TIMES[shot], who, emotion, { snap: true, ...o });
  first('haldorFace', 'HALDOR', 'calm', { look: V(12, GY + 1.6, -22) }); B(3.10, 'HALDOR', 'calm', { look: V(12, GY + 1.6, 22) }); B(3.33, 'HALDOR', 'resolve');
  for (const [n, t] of [['QF1', 4.55], ['QF2', 4.85], ['QF3', 4.50], ['QF4', 5.05]]) B(t, n, 'shout');
  first('order', 'HALDOR', 'resolve'); B(4.10, 'HALDOR', 'fury'); B(4.30, 'HALDOR', 'shout'); B(4.85, 'HALDOR', 'fury'); B(5.15, 'HALDOR', 'shout', { look: V(12, GY + 1.6, 0) });
  for (const n of ['QF1', 'QF2', 'QF3', 'QF4']) first('order', n, 'resolve', { look: 'HALDOR' });
  first('chief', 'CHIEF', 'contempt'); B(6.03, 'CHIEF', 'fury'); B(6.33, 'CHIEF', 'shout'); B(6.95, 'CHIEF', 'fury');
  for (const n of ['RF1', 'RF2', 'RF3', 'RF4']) first('chief', n, n === 'RF1' ? 'doubt' : 'resolve', { look: 'CHIEF' });
  for (const n of ['QF5', 'QF6', 'QF7', 'QF8', 'QF9']) first('stepOff', n, n === 'QF5' ? 'resolve' : n === 'QF6' ? 'fury' : n === 'QF9' ? 'doubt' : 'notice');
  first('archersReady', 'CAP', 'notice'); B(8.67, 'CAP', 'fury'); B(8.82, 'CAP', 'shout');
  for (const n of ['AR1', 'AR2', 'AR3', 'AR4']) first('archersReady', n, n === 'AR2' ? 'fury' : n === 'AR4' ? 'doubt' : 'notice');
  first('firstVolley', 'CAP', 'fury'); B(10.30, 'CAP', 'shout'); B(10.85, 'CAP', 'notice', { look: V(40, GY + 14, 24) });
  for (const n of ['AR1', 'AR2', 'AR3', 'AR4']) first('firstVolley', n, 'fury');
  first('anvilMarch', 'QF6', 'resolve'); B(11.65, 'QF6', 'shout'); first('anvilMarch', 'QF8', 'resolve'); B(12.07, 'QF8', 'notice'); first('anvilMarch', 'QF9', 'fury');
  first('volleyLands', 'RF5', 'fear', { look: V(-20, GY + 10, 30) }); B(14.10, 'RF5', 'notice'); B(14.40, 'RF5', 'surprise', { blink: false }); B(14.47, 'RF5', 'pain'); B(14.95, 'RF5', 'asleep');
  first('volleyLands', 'RF6', 'fear'); B(14.47, 'RF6', 'alarm', { look: 'RF5' }); first('volleyLands', 'RF7', 'resolve'); B(14.20, 'RF7', 'fury'); B(14.55, 'RF7', 'shout');
  first('volleyLands', 'RF8', 'alarm'); B(14.50, 'RF8', 'fear'); first('volleyLands', 'RF9', 'fury'); B(14.30, 'RF9', 'resolve');
  first('peek', 'RF7', 'fear'); B(15.57, 'RF7', 'notice'); B(15.77, 'RF7', 'fury'); first('peek', 'RF6', 'fear', { look: 'RF5' }); B(15.63, 'RF6', 'resolve');
  first('champOut', 'QC', 'resolve'); B(16.50, 'QC', 'fury'); B(16.95, 'QC', 'shout');
  first('champsClose', 'QC', 'fury'); B(17.60, 'QC', 'shout');
  first('champFace', 'RC', 'fury', { look: 'QC' }); B(18.60, 'RC', 'resolve'); B(18.90, 'RC', 'alarm');
  first('champPass', 'RC', 'alarm'); B(19.36, 'RC', 'surprise'); B(19.45, 'RC', 'pain'); first('champPass', 'QC', 'shout');
  first('champFall', 'RC', 'pain'); B(20.45, 'RC', 'asleep');
  for (const n of ['QR1', 'QR2', 'QR3', 'QR4', 'QR5']) first('hammerCharge', n, n === 'QR3' ? 'resolve' : 'fury');
  first('cavClash', 'QR1', 'fury'); B(23.10, 'QR1', 'shout'); B(23.40, 'QR1', 'fury'); first('cavClash', 'RR1', 'fury', { look: 'QR1' }); B(23.23, 'RR1', 'surprise'); B(23.30, 'RR1', 'pain');
  first('cavClash', 'RR2', 'fury'); B(23.47, 'RR2', 'shout'); first('cavClash', 'QR2', 'resolve'); B(23.45, 'QR2', 'alarm'); B(23.60, 'QR2', 'pain'); first('cavClash', 'QR3', 'shout');
  first('raiderBreak', 'HA1', 'resolve'); B(24.87, 'HA1', 'fury'); first('raiderBreak', 'HA2', 'notice'); B(24.8, 'HA2', 'fury'); first('raiderBreak', 'HA3', 'fury'); B(24.67, 'HA3', 'shout');
  first('chaseDraw', 'HA1', 'fury'); B(25.93, 'HA1', 'notice'); first('chaseDraw', 'HA2', 'fury');
  first('chaseHit', 'RV', 'fear'); B(26.30, 'RV', 'surprise', { blink: false }); B(26.37, 'RV', 'pain'); first('chaseHit', 'RR3', 'fear'); B(26.40, 'RR3', 'alarm');
  first('chaseDown', 'RV', 'pain'); B(27.45, 'RV', 'asleep');
  first('archersOrder', 'CAP', 'fury'); B(28.13, 'CAP', 'shout'); B(28.60, 'CAP', 'notice'); B(29.10, 'CAP', 'fury'); B(29.25, 'CAP', 'shout');
  for (const n of ['AR1', 'AR2', 'AR3', 'AR4']) first('archersOrder', n, 'fury');
  first('volley2Lands', 'RF10', 'fear'); B(31.20, 'RF10', 'alarm'); first('volley2Lands', 'RF11', 'alarm'); B(31.23, 'RF11', 'fear', { look: 'RF12' });
  first('volley2Lands', 'RF12', 'fury'); B(30.55, 'RF12', 'shout', { look: 'RF11' }); B(31.13, 'RF12', 'surprise', { blink: false }); B(31.20, 'RF12', 'pain'); B(31.55, 'RF12', 'asleep');
  first('volley2Lands', 'RF13', 'resolve'); B(31.20, 'RF13', 'fury'); first('volley2Lands', 'RF14', 'notice'); B(30.40, 'RF14', 'fury'); B(31.27, 'RF14', 'shout');
  first('footMeet', 'D1q', 'fury'); B(33.33, 'D1q', 'shout'); first('footMeet', 'D1r', 'fury'); B(33.40, 'D1r', 'shout'); first('footMeet', 'D3q', 'fury');
  first('circle', 'D1q', 'resolve'); first('circle', 'D1r', 'fury');
  for (const [sh, qi, rd] of [['f1a', 'D1q', 'D1r'], ['f1b', 'D1q', 'D1r'], ['f2a', 'D2q', 'D2r'], ['f2b', 'D2q', 'D2r'], ['f2c', 'D2q', 'D2r'],
    ['f2d', 'D2q', 'D2r'], ['f2e', 'D2q', 'D2r'], ['f3a', 'D3q', 'D3r'], ['f3b', 'D3q', 'D3r'], ['f3c', 'D3q', 'D3r']]) { first(sh, qi, 'fury'); first(sh, rd, sh === 'f3c' ? 'fear' : 'fury'); }
  B(39.50, 'D3r', 'pain', { blink: false }); B(39.95, 'D3r', 'asleep');
  first('turner', 'TURNER', 'resolve'); B(40.60, 'TURNER', 'notice', { look: V(25, GY + 2.5, 45) }); B(40.80, 'TURNER', 'alarm'); B(41.20, 'TURNER', 'fear');
  first('turner', 'RF2', 'fury'); B(41.00, 'RF2', 'alarm'); first('turner', 'RF3', 'notice'); B(41.13, 'RF3', 'surprise'); first('turner', 'RF4', 'shout');
  first('saddleCut', 'QR1', 'fury'); B(43.50, 'QR1', 'shout'); first('saddleCut', 'TURNER', 'fear', { look: 'QR1' }); B(43.67, 'TURNER', 'surprise', { blink: false }); B(43.73, 'TURNER', 'pain'); B(44.25, 'TURNER', 'asleep');
  first('saddleCut', 'RF2', 'resolve'); B(43.75, 'RF2', 'alarm'); B(44.10, 'RF2', 'fear'); first('saddleCut', 'RF1', 'fury'); B(43.85, 'RF1', 'fear');
  first('bowl', 'BW', 'alarm'); B(44.77, 'BW', 'pain'); B(45.30, 'BW', 'asleep'); first('bowl', 'RF6', 'fear'); first('bowl', 'RF7', 'resolve'); B(44.80, 'RF7', 'alarm'); first('bowl', 'QR2', 'fury');
  first('pullUp', 'QR3', 'fury'); B(46.45, 'QR3', 'shout'); first('pullUp', 'QR4', 'fury'); first('pullUp', 'RF6', 'fear'); B(46.37, 'RF6', 'alarm'); first('pullUp', 'RF7', 'fear');
  first('lastOfRout', 'RF10', 'fear'); B(49.80, 'RF10', 'alarm'); B(50.35, 'RF10', 'fear'); first('lastOfRout', 'RF11', 'alarm'); B(49.32, 'RF11', 'fear'); B(50.60, 'RF11', 'surprise'); first('lastOfRout', 'RF13', 'fear'); B(50.80, 'RF13', 'alarm');
  first('haldorEnd', 'HALDOR', 'fury', { look: V(40, GY + 1.6, 70) }); B(52.07, 'HALDOR', 'resolve'); B(52.40, 'HALDOR', 'resolve', { look: V(30, GY + 1.6, -20) }); B(53.00, 'HALDOR', 'calm');
  first('haldorEnd', 'QF1', 'fury'); B(52.20, 'QF1', 'joy'); first('haldorEnd', 'QF2', 'groggy'); B(53.10, 'QF2', 'smile'); first('haldorEnd', 'QF3', 'notice', { look: 'HALDOR' }); B(52.60, 'QF3', 'smile'); first('haldorEnd', 'QF4', 'resolve'); B(52.75, 'QF4', 'joy');
}
const script = (await import('../../../cineFaceAct.js')).faceScript(FACES);
function faces(t) { for (const a of people) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .45, cheat: null }); }

// ------------------------------------------------------------------ the clocks: a hit-stop that catches up, the one slow motion
const IMPACTS = [
  { t: 19.333, stop: 3 / FPS, res: 'block', on: 'board', weight: 3, at: V(9, GY + 1.2, 53.8) },
  { t: 23.20, stop: 3 / FPS, res: 'hit', weight: 3, at: V(9, GY + 1.4, 68) },
  { t: 26.267, stop: 3 / FPS, res: 'hit', weight: 3, at: V(10, GY + 1.3, 76) },
  { t: 43.63, stop: 3 / FPS, res: 'hit', weight: 3, at: V(8, GY + 1.5, 29) },
  { t: 44.73, stop: 3 / FPS, res: 'hit', weight: 3, at: V(8.4, GY + 1.4, 23.7) },
];
const hitWarp = C.hitStop(IMPACTS, { catchUp: .12 });
const slowWarp = CS.slowMo({ from: TIMES.f3c, to: TIMES.f3c + 15 / FPS, rate: 1 / 5, rate1: 1 / 5, out: 0 });
const WARP = t => hitWarp(slowWarp(t));

// ------------------------------------------------------------------ the shots, their lenses and their looks
const subjectOf = id => {
  const s = { plan: null, haldorFace: 'HALDOR', order: 'HALDOR', chief: 'CHIEF', stepOff: 'QF7', archersReady: 'CAP', firstVolley: 'CAP', anvilMarch: 'QF7',
    volleyLands: 'RF7', peek: 'RF7', champOut: 'QC', champsClose: 'QC', champFace: 'RC', champPass: 'RC', champFall: 'RC', hammerCharge: 'QR5', cavClash: 'QR1',
    raiderBreak: 'HA1', chaseDraw: 'HA1', chaseHit: 'RV', chaseDown: 'RV', archersOrder: 'CAP', volley2Lands: 'RF12', footMeet: 'D1q', circle: 'D1q',
    f1a: 'D1q', f1b: 'D1q', f2a: 'D2q', f2b: 'D2q', f2c: 'D2q', f2d: 'D2q', f2e: 'D2q', f3a: 'D3q', f3b: 'D3q', f3c: 'D3q', turner: 'TURNER', saddleCut: 'TURNER',
    bowl: 'BW', pullUp: 'QR3', lastOfRout: 'RF10', haldorEnd: 'HALDOR' }[id];
  return s ? by[s] : V(0, GY + 2, 20);
};
const cams = makeCams({ by, mounts, horses, paths: P });
const LOOKS = {};
for (const s of CUT) LOOKS[s.id] = { name: 'natural', time: 'dusk', sun: SUN, subject: subjectOf(s.id), side: 'face' };
LOOKS.volleySky = { name: 'natural', time: 'dusk', sun: SUN, subject: V(-4, GY + 8, 24) };
LOOKS.plan = { name: 'natural', time: 'dusk', sun: SUN, subject: V(-8, GY + 2, 20) };
LOOKS.cavClose = { name: 'natural', time: 'dusk', sun: SUN, subject: V(2.7, GY + 2, 60) };
LOOKS.footCharge = { name: 'natural', time: 'dusk', sun: SUN, subject: V(-1, GY + 2, 0) };
LOOKS.wheel = { name: 'natural', time: 'dusk', sun: SUN, subject: V(21, GY + 1, 35) };
LOOKS.rout = { name: 'natural', time: 'dusk', sun: SUN, subject: V(12, GY + 1, 58) };
const safeCam = (cam, id) => (t, k) => { try { return cam(t, k); } catch (e) { noteErr(e); return { pos: V(-8, GY + 30, 20), look: V(-8, GY, 20), fov: 46, roll: 0 }; } };
const shots = rig.shots(CUT.map(s => ({ at: s.at, scene: s.id, name: s.name, cam: safeCam(cams[s.id], s.id), look: LOOKS[s.id] })));

// ------------------------------------------------------------------ the directors
const ERRORS = [];
function noteErr(e) { const m = String(e?.stack ?? e); if (ERRORS.includes(m)) return; ERRORS.push(m); console.warn('[the hammer and anvil]', m); }
const DIRECTORS = {};
for (const s of CUT) {
  DIRECTORS[s.id] = t => {
    CUR.t = t;
    const sc = WARP(t), id = s.id;
    // one bad pose must not cost the whole film its frames: a staging fault is recorded (and read in the delivery) and the
    // shot keeps playing with what was staged before it
    try { drawCopies(sc, t); } catch (e) { noteErr(e); }
    try { drawBattleArrows(t, id); } catch (e) { noteErr(e); }
    try { PIECES[id]?.(sc, t); } catch (e) { noteErr(e); }
    try { FIGHT[id]?.(sc, t); } catch (e) { noteErr(e); }
    try { snow.update(t, stage.camera); } catch (e) { noteErr(e); }
    try { settle(); } catch (e) { noteErr(e); }
    try { faces(t); } catch (e) { noteErr(e); }
  };
}
function settle() { for (const a of people) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
function reset(t) { for (const h of Object.values(horses)) h.visible = false; for (const a of ARROW_POOL) { a.m.visible = false; a.st.visible = false; } HA_ARROW.m.visible = HA_ARROW.st.visible = HA_NOCK.m.visible = false; }

// ------------------------------------------------------------------ sound
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * DURATION), SR), E = createEpicSound(ctx, { seed: 77 });
  E.wind(0, DURATION, { gain: .035 });
  E.strings(0, TIMES.archersReady, ['D3', 'A3', 'F4'], { gain: .025 }); E.strings(TIMES.archersReady, TIMES.footMeet - TIMES.archersReady, ['C3', 'G3', 'Eb4'], { gain: .03, trem: .2 }); E.strings(TIMES.footMeet, DURATION - TIMES.footMeet, ['D3', 'A3', 'F4'], { gain: .035, trem: .2 });
  // hooves: the full mounts' own footfalls, and the copies'
  for (const [name, path] of Object.entries(P)) { const h = horses[name]; if (!h) continue; for (const f of path.footfalls(0, DURATION)) if (Number.isFinite(f.t)) E.steps(f.t, f.t + .001, { rate: 1000, gain: f.gait === 'gallop' ? .12 : .06 }); }
  E.gallop(TIMES.champOut, TIMES.champFall + .4, { rate: 2.5, gain: .22, riders: 4 });
  E.gallop(TIMES.hammerCharge, TIMES.cavClash + 1.2, { rate: 2.6, gain: .26, riders: 8 });
  E.gallop(TIMES.cavClash + 1.2, TIMES.chaseDown, { rate: 2.7, gain: .2, riders: 6 });
  E.gallop(TIMES.wheel, TIMES.rout + 2, { rate: 2.5, gain: .26, riders: 8 });
  // every arrow of the battle
  for (const a of battle.arrows) { E.bowRelease(a.t0, { gain: .18 }); E.arrowHit(a.hitAt, a.into === 'body' ? 'armor' : 'earth', { gain: .3 }); }
  // every blow of the battle
  for (const b of battle.blows) { if (b.t > DURATION) continue; E.swish(b.t - .08, { gain: .08, len: .12 }); if (b.on === 'board' || b.on === 'blade') E.arrowHit(b.t, 'wood', { gain: .12 }); else E.grunt(b.t, { gain: .07, pitch: .8, vowel: 'o', len: .2 }); }
  for (const d of battle.downs) if (d.t < DURATION) E.bodyFall(d.t + (d.frames ?? 10) / FPS, { gain: .18 });
  // the orders, the blows the film comes close to, the falls
  E.grunt(4.37, { gain: .2, pitch: .9, vowel: 'a', len: .5 });
  E.grunt(6.40, { gain: .2, pitch: .7, vowel: 'o', len: .55 });
  for (const i of IMPACTS) { E.swish(i.t - .06, { gain: .2, len: .12 }); E.arrowHit(i.t, 'armor', { gain: .45 }); E.warDrum(i.t, { gain: .3, pitch: .7 }); }
  E.bodyFall(19.45, { gain: .5 }); E.bodyFall(23.4, { gain: .4 }); E.bodyFall(26.4, { gain: .4 }); E.bodyFall(43.8, { gain: .4 }); E.bodyFall(44.9, { gain: .35 });
  E.bowRelease(10.60, { gain: .24 }); E.bowRelease(10.70, { gain: .24 }); E.bowRelease(10.80, { gain: .24 }); E.bowRelease(10.90, { gain: .24 });
  E.bowRelease(25.867, { gain: .26 }); E.bowRelease(28.37, { gain: .2 }); E.bowRelease(28.67, { gain: .2 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ------------------------------------------------------------------ the film
const compacted = compactCast([...people, ...Object.values(horses)], { rig, skipHidden: true });
await D.mount({ shots, directors: DIRECTORS, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ what the checks and the delivery read
window.pilot.cast = people;
window.pilot.crowd = () => [];
window.pilot.THREE = T; window.pilot.debug = { stage, cast: [...people, ...Object.values(horses)], rig, battle, horses };
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? DURATION }));
window.pilot.faceScript = script;
window.pilot.fps = FPS;
window.pilot.battleReport = () => ({ men: battle.N, downs: battle.downs.length, arrows: battle.arrows.length, pairs: battle.pairs.length, blows: battle.blows.length, hidden: HIDDEN.length });
window.pilot.checkArmy = (o = {}) => AB.auditArmy(battle, { from: 0, to: DURATION, ...o });
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: people, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => IMPACTS.map(i => ({ ...i }));
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, figures: people.filter(a => a.visible).length, horses: Object.values(horses).filter(a => a.visible).length }; info.autoReset = auto; return r; };
window.pilot.checkBlows = (o = {}) => SW.auditBlows({ render: t => window.pilot.renderFrame(t), blows: IMPACTS.map(i => ({ ...i, by: by.QR1, to: by.TURNER, kind: 'cut', on: 'body' })).slice(0, 1), fighters: [], fps: FPS, swords: true, ...o });
window.pilot.focusOf = () => people.map(f => ({ name: f.name, visible: f.visible }));
window.__trialReport = { film: STORY.id, shots: shots.length, duration: DURATION, battle: { men: battle.N, downs: battle.downs.length, arrows: battle.arrows.length }, errors: ERRORS };
