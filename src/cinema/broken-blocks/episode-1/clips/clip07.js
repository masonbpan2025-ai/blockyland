import '../../../cineCanvas.js';

import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import * as A from '../../../cineActing.js';
import { route } from '../../../cineGait.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSound } from './clip07Sound.js';
import { makeProps } from './clip07/props.js';
import { makeCameras } from './clip07/cameras.js';
import { CUT, E as editEvents, FPS, jesterFallAt, LINES, performanceTime, PERFORMANCE as E, PERFORMANCE_SHOTS as S_, S_ as editShots, SHOTS } from './clip07/timeline.js';

export { CUT, editEvents as E, LINES, editShots as S_, SHOTS };

const duration = SHOTS.end;
const story = {
  id: 'broken-blocks-1-clip07', title: '不笑的妃子', englishTitle: 'The Consort Who Never Laughed',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  duration, fps: FPS, posterTime: 16.05, lines: LINES, labels: [],
};
const world = await K.buildWorld({ gameLand: true, places: ['citadel'] });
const { stage, layout } = world;
const { scene } = stage;
const place = (x, y, z) => K.placeAt('citadel', z === undefined ? [x, y] : [x, y, z], layout);
const target = (x, y, z) => new T.Vector3(...place(x, y, z));
const PI = Math.PI;
const { lerp, clamp } = T.MathUtils;
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
const lookYaw = (dx, dz) => Math.atan2(-dx, -dz);
const prop = await makeProps(world, place);
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)
stage.camera.far = 700;
stage.camera.updateProjectionMatrix();
stage.groundPlane.material.color.set(0x5d7a3e);

const figures = [
  ['emperor', 'emperor'], ['selene', 'consort'], ['maren', 'maren'], ['ilian', 'princeIlian'],
  ['valen', 'princeValen'], ['bram', 'bram'], ['jester', 'jester'], ['cA', 'courtier', 1], ['cB', 'courtier', 3],
];
const castByName = Object.fromEntries(await Promise.all(figures.map(async ([name, id, k = null]) => [name, await K.makeFigure(id, k, { name })])));
const cast = Object.values(castByName);
const { emperor, selene, maren, ilian, valen, bram, jester, cA, cB } = castByName;
K.robeWalking(selene); K.robeWalking(maren); // (their bell skirts walk with robeWalk: guideline 16)
const seleneSkirt = selene.getObjectByName('bellSkirt');
valen.baseScale *= .78; // Prince Valen in the story is still a small child.
for (const [key, piece] of Object.entries(bram.props)) if (/shield|sword|weapon|blade/i.test(key)) piece.visible = false;
const headpiece = fig => fig.head.children.find(o => o.isGroup && Math.abs(o.position.y - .625) < .01);
const marenCirclet = headpiece(maren);
const diadem = headpiece(selene);
if (!marenCirclet || !diadem) throw new Error('Clip 7 needs Maren’s circlet and Selene’s diadem from the cast.');
// Keep both worn copies in their own figure's compact rig. The matching scene prop covers the hand-off.
const inheritedCirclet = marenCirclet.clone(true);
selene.head.add(inheritedCirclet);
const circlet = marenCirclet.clone(true);
scene.add(circlet);
const keepMovable = o => o.traverse(piece => { if (piece.isMesh) piece.userData.compact = false; });
const sceptre = emperor.props.sceptre;
const sceptreRest = { pos: sceptre.position.clone(), rot: sceptre.quaternion.clone(), parent: sceptre.parent };
keepMovable(sceptre);

const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
let frameClock = 0;
const hold = (fig, t, x, y, z, yaw, q = {}) => {
  const [px, pz] = place(x, z);
  director.still(fig, px, pz, yaw, frameClock, { y, ...q });
};
const walk = (fig, t, w, q = {}) => director.act(fig, w, frameClock, { y: 4, ...q });
const acted = (fig, t, x, y, z, yaw, pose, q = {}) => {
  const [px, pz] = place(x, z);
  const mark = A.resolve(fig, { x: px, y, z: pz, yaw }, pose);
  director.act(fig, mark, frameClock, { ...mark.q, ...q });
};
const pRoute = (fig, times, options = {}) => route(times.map(([t, x, z, opts]) => [t, ...place(x, z), opts]), { leg: fig, ...options });
const preWalk = pRoute(maren, [[6.1, 28.7, 8.4, { yaw: 0 }], [6.7, 28.7, 7.57], [8.7, 28.7, 7.57, { yaw: PI }]], { accel: .18, turnTime: .35 });
const hallMaren = pRoute(maren, [[E.WALK, 28.7, 7.57], [10.5, 28.7, 9.11], [21.3, 28.7, 20.45]], { accel: .22 });
const hallIlian = pRoute(ilian, [[E.WALK, 29.65, 8.6], [10.5, 29.65, 9.31], [21.3, 29.65, 20.65]], { accel: .22 });
const gatePath = (fig, x) => [
  pRoute(fig, [[E.GATE_WALK - .7, x, 68.8], [21.35, x, 74.05]], { accel: .18 }),
  pRoute(fig, [[20.55, x, 76.02], [24.1, x, 82.0]], { accel: .18 }),
];
const gateMaren = gatePath(maren, 28.72), gateIlian = gatePath(ilian, 29.67);
const crownOnHead = new T.Vector3();
const crownStep = place(28.56, 5.025, 6.62);

function coupleFrame(t, shot) {
  const opening = t < E.WALK;
  const gateShot = shot.scene === 'gate';
  const leave = shot.id === 'gateCloses' ? 1 : 0;
  const m = gateShot ? gateMaren[leave](t) : (opening ? preWalk(t) : hallMaren(t));
  const [ix, iz] = place(29.65, 8.6);
  const i = gateShot ? gateIlian[leave](t) : (opening ? { x: ix, z: iz, yaw: -PI * ease(8.7, E.WALK, t), stride: 0 } : hallIlian(t));
  if (t < 6.1) m.yaw = 0;
  const initial = pulse(E.FIRST_MOVEMENT - .18, E.FIRST_MOVEMENT + .12, 1.64, 2.22, t);
  const takingCrown = !gateShot && t >= E.CIRCLET_LIFT - .48 && t < E.CIRCLET_RING + .12;
  const bend = pulse(6.65, 7.34, 7.53, 8.15, t);
  const handY = 4.76 + Math.abs(Math.sin((m.phase ?? 0) * .5)) * .013;
  const handPoint = [lerp(m.x, i.x, .51), handY, lerp(m.z, i.z, .51) - (opening ? .12 : -.06)];
  const feetCanMeet = gateShot || m.z >= i.z - .58;
  const hand = feetCanMeet ? ease(E.HAND - .17, E.HAND + .22, t) : 0;
  const walkingHandM = opening ? 'R' : 'L';
  const walkingHandI = opening ? 'L' : 'R';
  const lookingBack = pulse(13.18, 13.72, 14.15, 14.72, t);
  const marenPose = {
    kneel: .66 * bend, lean: .35 * bend, headPitch: .04 + .25 * bend, headYaw: 0,
    ...(!takingCrown && hand > .5 ? { [`ik${walkingHandM}`]: handPoint } : {}),
  };
  const ilianPose = {
    twist: -.51 * lookingBack, headYaw: -1.11 * lookingBack + .26 * initial,
    headPitch: -.09 * lookingBack - .18 * initial + (gateShot ? .03 * Math.sin((i.phase ?? 0) * 2) : 0),
    armR: [.29 * initial, .11 + .15 * initial], elbowR: .24 + .72 * initial,
    ...(hand > .24 ? { [`ik${walkingHandI}`]: handPoint } : {}),
  };
  walk(maren, t, m, marenPose);
  walk(ilian, t, i, ilianPose);

  if (takingCrown) {
    marenCirclet.getWorldPosition(crownOnHead);
    const lift = ease(E.CIRCLET_LIFT, 5.76, t);
    const clearFace = ease(5.76, 6.32, t);
    const lower = ease(6.32, E.CIRCLET_RING, t);
    const cx = lerp(crownOnHead.x, crownStep[0], lower);
    const cy = lerp(crownOnHead.y + .21 * lift, crownStep[1], lower);
    const cz = lerp(crownOnHead.z - .58 * clearFace, crownStep[2], lower);
    const reach = pulse(E.CIRCLET_LIFT - .48, E.CIRCLET_LIFT, 6.23, 6.91, t);
    const palm = .075 * ease(E.CIRCLET_RING, E.CIRCLET_RING + .12, t);
    walk(maren, t, m, { ...marenPose,
      ikL: [cx - .26 - palm, cy + .065 + palm, cz], ikR: [cx + .26 + palm, cy + .065 + palm, cz],
      liftL: .22 * reach, liftR: .22 * reach, poleL: [-.9, -.45, .12], poleR: [.9, -.45, .12],
    });
    circlet.position.set(cx, cy, cz);
    circlet.rotation.set(0, 0, 0);
  }
}

const rest = { armL: [.02, -.16], elbowL: .24 };
const gesture = A.act(emperor, {
  base: { ...rest, headPitch: -.06 },
  beats: [
    { at: E.DISMISS, hit: { ...rest, armL: [.7, -.32], elbowL: 1.19, wristL: -.51 }, anticipation: 5, hold: 3, settle: 13 },
  ],
  fps: FPS,
});

const hallCrowd = [];
for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
  const [x, z] = place(25.43 + i * 1.14 + .12 * (row % 2), 11.35 + row * 2.35 + .13 * (i % 2));
  hallCrowd.push({ key: `court${row}${i}`, x, z, yaw: .11 * (i - 3) / 3, y: 4, tall: 1, template: i % 2, phase: 0, stride: 0 });
}
const gardenCrowd = [];
for (const [x, z] of [[51, 3.3], [50.9, 4.6], [51.9, 5.45], [53, 4.77], [64.85, .43], [65.9, .57], [66.8, -.36], [66.7, 3.3]]) {
  const [px, pz] = place(x, z);
  gardenCrowd.push({ key: `garden${gardenCrowd.length}`, x: px, z: pz, yaw: lookYaw(58.9 - x, 2.1 - z), y: 4, tall: 1, template: gardenCrowd.length % 2, phase: 0, stride: 0 });
}
const crowdKit = [];
for (const k of [0, 4]) {
  const t = await K.makeFigure('courtier', k, { faces: false, name: `courtTemplate${k}` });
  K.slimJoints(t); // (2026-12-11: the knees' coplanar sides)
  poseFigure(t, {});
  t.updateMatrixWorld(true);
  crowdKit.push(t);
}
const court = createSurfacedArmy(scene, createModelArmy, { n: 24, figures: crowdKit.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['shock'], weapon: null }).army;
const guardKit = await K.makeFigure('guardSword', null, { faces: false, name: 'gateGuardTemplate' });
poseFigure(guardKit, {});
K.slimJoints(guardKit); // (2026-12-11: the knees' coplanar sides)
guardKit.updateMatrixWorld(true);
const gateGuards = createSurfacedArmy(scene, createModelArmy, { n: 8, figures: [() => guardKit], faceSets: EXPRESSIONS, expressions: [], weapon: null }).army;
const guardMoves = [-1, 1].map(s => pRoute(guardKit, [[E.GUARDS_STEP, 29.5 + s * .82, 73.28], [4.5, 29.5 + s * 2.79, 73.13]], { accel: .19 }));

let copies = [];
function guardFrame(t, shot) {
  const push = 1 - ease(E.LEAVES, E.KNOCK, t);
  const a = push * PI / 2;
  const figures = [-1, 1].map((s, i) => {
    let w;
    if (shot.id === 'guardsPart' || shot.id === 'bramEyes') {
      w = guardMoves[i](t);
      if (t < E.GUARDS_STEP) w.yaw = 0;
      if (t > 4.26) w.yaw = (s > 0 ? PI / 2 : -PI / 2);
    } else {
      const hx = 29.5 + s * 3.5;
      const [x, z] = place(hx - s * (.39 + 1.07 * Math.cos(a)), 75.85 - 1.29 * Math.sin(a) - .55);
      w = { x, z, yaw: lookYaw(-s * Math.sin(a), Math.cos(a)), phase: (1 - push) * 8, stride: t >= E.LEAVES && t < E.KNOCK ? .26 : 0 };
    }
    return { ...w, key: `praetorian${i}`, y: 4, tall: 1, armR: shot.id === 'gateCloses' ? 1.01 : .12, armL: shot.id === 'gateCloses' ? 1.06 : .24, elbowR: .5, elbowL: .63 };
  });
  gateGuards.draw(figures);
  copies.push(...figures);
}

function setSceptre(mode) {
  sceptre.visible = mode !== 'hidden';
  if (mode === 'belt') {
    emperor.pelvis.add(sceptre);
    sceptre.position.set(.34, .03, .02);
    sceptre.rotation.set(-.19, 0, -.12);
  } else {
    sceptreRest.parent.add(sceptre);
    sceptre.position.copy(sceptreRest.pos);
    sceptre.quaternion.copy(sceptreRest.rot);
  }
}

function seatSelene(t, x, floor, z, seat, yaw) {
  hold(selene, t, x, floor, z, yaw, { sit: true, seat, headYaw: -.06, headPitch: .018,
    armL: [.52, -.1], armR: [.59, .12], elbowL: .71, elbowR: .74 });
  // The standing bell skirt folds over her lap when the knees come forward.
  if (seleneSkirt) {
    seleneSkirt.rotation.x = 1.42;
    seleneSkirt.scale.set(1, .72, .38);
  }
}

function hallFrame(t, shot) {
  const empress = t >= S_.empress[0];
  if (!empress) {
    coupleFrame(t, shot);
    seatSelene(t, 30.95, 7, 2.76, 7.70, PI);
    setSceptre('throne');
    const { armL, elbowL, wristL, headPitch } = gesture(t);
    acted(emperor, t, 29.5, 7, 2.05, PI, { armL, elbowL, wristL, headPitch }, { sit: true, seat: 7.54, headYaw: .72 });
    if (t >= E.CIRCLET_RING) {
      circlet.position.fromArray(place(28.56, 5.025, 6.62));
      circlet.rotation.set(0, -.09, 0);
    }
    return;
  }

  const lift = ease(E.LIFT_VALEN - .14, E.LIFT_VALEN + .58, t);
  const turn = ease(30.96, 31.44, t);
  const reach = ease(E.LIFT_VALEN - .5, E.LIFT_VALEN - .03, t);
  const beat = Math.sin((t - E.LIFT_VALEN) * 7) * .09 * lift;
  const childMark = [lerp(28.97, 29.22, lift) + .11 * turn, 7 + 1.09 * lift, lerp(5.73, 5.99, lift) - .07 * turn];
  hold(valen, t, ...childMark, PI - .31 * turn, { legL: .2 * lift + beat, legR: .1 * lift - beat, kneeL: .31 * lift, kneeR: .29 * lift, armL: [.35 * lift, -.18], armR: [.29 * lift, .22], headPitch: .05 + .07 * turn });
  valen.updateMatrixWorld(true);
  const grip = side => valen.chest.localToWorld(new T.Vector3(side * .24, .31, -.015));
  const bend = pulse(E.LIFT_VALEN - .52, E.LIFT_VALEN - .14, E.LIFT_VALEN + .09, E.LIFT_VALEN + .42, t);
  hold(emperor, t, 29.5, 7, 5.29, PI - .24 * turn, {
    crouch: bend * .27, lean: bend * .2, headYaw: .83 * turn, headPitch: .24 * bend - .11 * lift,
    armL: [.29, -.18], elbowL: .53, armR: [.34, .25], elbowR: .61,
    ...(reach > .3 ? { ikL: grip(-1), ikR: grip(1), poleL: [-.9, -.56, .12], poleR: [.9, -.56, .12] } : {}),
  });
  setSceptre('hidden');
  hold(selene, t, 30.54, 7, 4.6, PI, { headYaw: .01, armL: [.18, -.1], elbowL: .33, armR: [.26, .08], elbowR: .45 });
  if (shot.id === 'heirUp') {
    const list = hallCrowd.map((m, i) => {
      const start = E.APPLAUSE + .055 * (i % 5);
      const clapping = pulse(start, start + .18, E.APPLAUSE_END - .3 + .024 * i, E.APPLAUSE_END + .07, t);
      const clap = Math.sin(22 * (t - start));
      return { ...m, armL: .17 + clapping * (.85 + .14 * clap), armR: .18 + clapping * (.87 - .11 * clap), elbowL: .4 + clapping * (.75 + .32 * clap), elbowR: .43 + clapping * (.72 - .32 * clap), lean: .04, headPitch: -.1 - .08 * clapping };
    }).filter(m => Math.hypot(m.x - 30.9, m.z - 13.04) > 1.25);
    court.draw(list);
    copies.push(...list);
  }
}

function gateFrame(t, shot) {
  if (shot.id !== 'guardsPart') coupleFrame(t, shot);
  if (shot.id === 'bramEyes') {
    const shame = ease(E.EYES_DOWN, E.EYES_DOWN + .35, t);
    hold(bram, t, 32.95, 4, 71.6, PI / 2 - .31, { headPitch: .31 * shame, headYaw: .31 * (1 - shame), lean: .05, armL: [.08, -.15], armR: [.08, .17] });
  }
  guardFrame(t, shot);
}

const dancePose = t => {
  const step = Math.min(t, E.FREEZE - .058) - E.DANCE;
  const freeze = ease(E.FREEZE - .25, E.FREEZE, t);
  const pump = Math.sin(step * 6 * PI);
  const foot = Math.sin(step * 3 * PI);
  const recover = ease(E.FREEZE + .28, E.FREEZE + 1.68, t);
  const breath = .022 * Math.sin((t - E.FREEZE) * 4.8) * freeze;
  return {
    armL: [1.17 + .31 * pump - .22 * recover, -1.07 - .19 * pump], armR: [1.2 - .31 * pump - .53 * recover, 1.13 - .2 * pump - .32 * recover],
    elbowL: 1.54 + .25 * pump, elbowR: 1.51 - .26 * pump,
    legR: lerp(1.05 * Math.max(0, foot), 1.16 - .80 * recover, freeze), kneeR: lerp(.87 * Math.max(0, foot), .99 - .54 * recover, freeze),
    legL: lerp(1.08 * Math.max(0, -foot), .06, freeze), kneeL: lerp(.91 * Math.max(0, -foot), .09, freeze),
    lean: .13 - .065 * pump + breath - .10 * recover, tilt: lerp(.16 * foot, .14 - .11 * recover, freeze),
    twist: .14 * pump * (1 - recover), headYaw: .2 + .13 * recover, headPitch: -.1 + .20 * recover,
  };
};
const jesterBody = (t, pitch) => {
  const ball = Math.sin((t - E.JUGGLE) * 5.6);
  const lose = ease(E.SLIP - .08, E.SLIP + .19, t);
  const tumble = ease(.37, 1.36, pitch);
  const flail = Math.sin((t - E.SLIP) * 14) * (1 - .78 * tumble);
  return {
    armL: [lerp(1.05 + .51 * ball, 1.83 + .75 * flail, lose), -.23 - .45 * lose],
    armR: [lerp(1.03 - .53 * ball, 1.84 - .7 * flail, lose), .23 + .45 * lose],
    elbowR: .9 * (1 - tumble), elbowL: 1.07 * (1 - tumble),
    legL: .12 * tumble, legR: -.29 * tumble, kneeL: .44 * tumble, kneeR: .60 * tumble,
    fly: -pitch, lean: -.10 * lose * (1 - tumble), roll: .10 * flail * lose * (1 - tumble), headPitch: -.10 * lose,
  };
};

function jesterFrame(t, shot) {
  if (shot.id === 'juggle') {
    if (t >= E.SPLASH + .34) return;
    const { x, y, z, pitch } = jesterFallAt(t);
    hold(jester, t, x, y, z, 0, jesterBody(t, pitch));
    return;
  }
  if (t >= E.SQUASH) {
    const age = Math.min(t, E.LEGS_STOP) - E.SQUASH;
    const wriggle = 1 - ease(E.LEGS_STOP - .4, E.LEGS_STOP, t);
    hold(jester, t, 60.25, 4.28, 2.35, -PI / 2, {
      lie: 'front', legL: -.16 + .39 * Math.sin(age * 12) * wriggle, legR: -.22 - .42 * Math.sin(age * 12) * wriggle,
      kneeL: .18 + .73 * Math.max(0, Math.sin(age * 12)) * wriggle, kneeR: .13 + .67 * Math.max(0, -Math.sin(age * 12)) * wriggle,
      armL: [1.75, -.42], armR: [1.75, .41], elbowL: .43, elbowR: .43,
    });
  } else {
    const rise = ease(S_.slime[0], 47.21, t);
    const wring = pulse(47.12, 47.29, 47.45, 47.64, t);
    const panic = ease(47.5, 47.86, t);
    const duck = ease(E.SQUASH - .17, E.SQUASH, t);
    const rimZ = lerp(3.14, 2.17, rise);
    const rimHeight = lerp(4, 5, ease(2.42, 2.95, rimZ));
    hold(jester, t, 59.9, rimHeight, rimZ, lerp(PI, -PI / 2, panic), {
      crouch: .53 * (1 - rise) + .4 * duck, lean: .67 * (1 - rise) + .32 * duck,
      armL: [lerp(1.52 * (1 - rise) + 1.92 * wring, 1.43, panic), -.44],
      armR: [lerp(1.41 * (1 - rise) + 1.76 * wring, 1.55, panic), .38],
      elbowL: .62 + .59 * wring, elbowR: .69 + .62 * wring, headPitch: .15 * (1 - rise) - .22 * panic,
    });
  }
}

function gardenFrame(t, shot) {
  const couchSelene = ['gifts', 'stillNothing', 'freeze', 'notFunny'].includes(shot.id);
  const couchEmperor = ['gifts', 'stillNothing'].includes(shot.id);
  if (couchSelene) {
    seatSelene(t, 57.91, 4, -1.31, 4.55, PI - .025);
  }
  if (couchEmperor) {
    const impatient = pulse(editEvents.THOUSAND_LINE, 19.46, 19.77, 20.04, frameClock);
    const hands = pulse(editEvents.HANDS_UP - .3, editEvents.HANDS_UP + .18, 20.42, 20.88, frameClock);
    const fling = pulse(editEvents.FLING - .32, editEvents.FLING + .28, 24.49, 25.03, frameClock);
    hold(emperor, t, 59.25, 4, -1.55, PI + .09, {
      sit: true, seat: 4.45, lean: -.13 + .32 * impatient + .22 * fling, tilt: -.13 + .17 * impatient,
      headYaw: -.67 * impatient + .37 * fling, headPitch: -.05 - .11 * hands,
      armL: [.48 + 1.62 * hands + .54 * fling, -.29 - .54 * hands - .7 * fling],
      armR: [.63 + 1.46 * hands + .16 * fling, .18 + .57 * hands],
      elbowL: .31 + .61 * hands - .21 * fling, elbowR: .7 + .4 * hands,
      wristR: .17 * Math.sin(15 * t) * (1 - ease(35.54, 35.76, t)),
    });
    setSceptre('belt');
  }
  if (shot.id === 'gasp' || shot.id === 'nervousLaugh') {
    const gasp = pulse(E.GASP - .04, E.GASP + .22, E.MURMUR, E.MURMUR + .5, t);
    const whisper = ease(E.MURMUR, E.MURMUR + .38, t);
    const laugh = shot.id === 'nervousLaugh' ? 1 - ease(E.SILENCE - .16, E.SILENCE, t) : 0;
    [cA, cB].forEach((c, i) => {
      const ha = Math.sin((t + .052 * i) * 15);
      hold(c, t, i ? 63.93 : 62.96, 4, i ? .84 : 1.16, PI / 2 + .29 - (1 - 2 * i) * .42 * whisper,
        { lean: .11 * whisper - .17 * gasp + .051 * ha * laugh, headPitch: -.18 * gasp - .22 * laugh + .071 * ha * laugh,
          headYaw: (1 - 2 * i) * .44 * whisper - .71 * laugh * ease(53.43, 53.76, t), armL: [.31 + 1.09 * gasp, -.14 - .13 * gasp],
          armR: [.3 + .71 * laugh + .72 * gasp, .16], elbowL: .46 + 1.43 * gasp, elbowR: .51 + .45 * laugh + .86 * gasp });
    });
  }
  if (shot.id === 'dance' || shot.id === 'freeze') {
    const dancing = at => {
      const k = clamp((Math.min(at, E.FREEZE) - E.DANCE) * 3 % 1, 0, 1);
      const settle = ease(E.FREEZE - .21, E.FREEZE, at);
      hold(emperor, at, 56.41, 5 + .07 * Math.sin(k * PI) * (1 - settle), 4.01, .28, dancePose(at));
    };
    A.follow(emperor, dancing, t);
    setSceptre('belt');
  }
  if (['gifts', 'juggle'].includes(shot.id)) {
    const l = pulse(E.LAUGH1, E.LAUGH1 + .2, E.LAUGH1 + .48, E.LAUGH1 + .9, t);
    const drawn = gardenCrowd.map((c, i) => ({ ...c, armR: .18 + .8 * l, elbowR: .54 + .6 * l, headPitch: -.2 * l, lean: l * (.1 + .09 * Math.sin(t * 16 + i)), expr: l > .2 ? 'fierce' : 'stern' }));
    court.draw(drawn);
    copies.push(...drawn);
  }
}

const acting = Object.fromEntries(cast.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const gaze = (...p) => () => target(...p);
const beat = (who, t, emotion, amount, look) => ({ who, t, emotion, amount, look });
const reserved = { lidU: .32, lidL: .07, smile: -.13, browY: -.04, mouthOpen: 0 };
const sorrow = { lidU: .4, browTilt: -14, browY: .18, smile: -.48, mouthOpen: .035 };
const marenDeparture = { lidU: .38, lidL: .12, browY: -.44, browTilt: 12, smile: -.69, mouthOpen: 0, gazeY: -.12 };
const proud = { lidU: .33, browY: .12, smile: .62, headPitch: -.09 };
const faces = faceScript({
  cast: acting, duration, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { emperor: 'contempt', selene: 'neutral', maren: marenDeparture, ilian: sorrow, bram: 'resolve', valen: 'smile', jester: 'joy', cA: 'calm', cB: 'calm' },
  beats: [
    beat('emperor', 0, 'contempt', .48, gaze(30.94, 8.21, 2.4)), beat('maren', 2.52, marenDeparture, .9),
    beat('ilian', editEvents.LOOK_BACK, sorrow, .89, gaze(29.5, 8.42, 2.19)), beat('bram', editEvents.EYES_DOWN, 'grief', .58, gaze(31.2, 4.23, 71.6)),
    beat('selene', 0, reserved, .8, gaze(28.94, 5.53, 8.5)), beat('selene', 10.03, reserved, .8, gaze(28.87, 5.45, 10.21)),
    beat('selene', editShots.empress[0], reserved, .88, gaze(29.55, 6.1, 12.5)), beat('emperor', editShots.empress[0], proud, .79, gaze(29.54, 6.3, 13)),
    beat('emperor', 17.89, 'joy', .85, gaze(30.55, 8.4, 4.6)), beat('selene', editEvents.GIFTS, reserved, .91, gaze(57.95, 5.27, 5.7)),
    beat('emperor', editEvents.GIFTS, 'doubt', .75), beat('emperor', editEvents.HANDS_UP + .04, 'fury', .41),
    beat('cA', editEvents.GASP, 'surprise', .79), beat('cB', editEvents.GASP + .05, 'surprise', .85),
    beat('cA', editEvents.MURMUR + .45, 'smile', .42, gaze(63.95, 5.45, .84)), beat('cB', editEvents.MURMUR + .46, 'smile', .43, gaze(62.95, 5.46, 1.16)),
    beat('jester', editEvents.SLIP, 'alarm', .9), beat('jester', 30.35, 'surprise', 1, gaze(64.2, 5.15, 2.1)),
    beat('emperor', editEvents.DANCE, 'smile', .66, gaze(57.92, 5.19, -1.65)), beat('emperor', editEvents.FREEZE, 'doubt', .65, gaze(57.92, 5.19, -1.65)),
    beat('cA', editEvents.LAUGH3, 'joy', .87, gaze(57.91, 5.21, -1.6)), beat('cB', editEvents.LAUGH3 + .07, 'joy', .85, gaze(57.91, 5.21, -1.6)),
    beat('selene', editEvents.NOT_FUNNY + 1.29, reserved, 1, gaze(58.1, 5.1, 6.25)),
  ].filter(b => acting[b.who]),
  lines: LINES.filter(l => acting[l.face]).map(l => ({ ...l, emotion: l.face === 'selene' ? reserved : 'speaking', amount: l.face === 'selene' ? .89 : .82 })),
});

const shots = makeCameras(place, hallMaren)(rig, castByName);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-7) ?? SHOTS[0];
const turningFaces = Object.keys(acting).filter(name => name !== 'maren');
function frame(t) {
  const shot = shotAt(t);
  frameClock = t;
  const performing = performanceTime(shot.id, t);
  copies = [];
  court.hide();
  gateGuards.hide();
  const exileHall = shot.scene === 'hall' && performing < S_.empress[0];
  if (seleneSkirt) {
    seleneSkirt.rotation.x = 0;
    seleneSkirt.scale.setScalar(1);
  }
  marenCirclet.visible = exileHall && performing < E.CIRCLET_LIFT;
  circlet.visible = exileHall && performing >= E.CIRCLET_LIFT;
  diadem.visible = exileHall;
  inheritedCirclet.visible = !exileHall;
  const slimeHasEntered = shot.scene === 'garden' && shot.at >= editShots.slime[0];
  if (shot.scene === 'hall') hallFrame(performing, shot);
  else if (shot.scene === 'gate') gateFrame(performing, shot);
  else {
    gardenFrame(performing, shot);
    if (shot.id === 'juggle' || slimeHasEntered) jesterFrame(performing, shot);
  }
  prop.frame(performing, shot, jester, slimeHasEntered);
  jesterSplash.at(performing, shot.id === 'juggle' || shot.id === 'slime'); // (B-63: the game's splash, in the performance's time)
  for (const fig of cast) if (fig.visible) fig.updateMatrixWorld(true);
  faces.apply(t, turningFaces, { headShare: .28 });
  if (acting.maren) faces.apply(t, ['maren'], { eyesOnly: true });
}

const { sound, mix } = makeSound({ E: editEvents, S_: editShots, FPS, duration, lines: LINES });
export const SOUND = sound;
export const MIX = mix;
const soundtrack = (opts = {}) => mixClip({ frames: Math.round(duration * FPS), fps: FPS, lines: LINES, sound: SOUND, seed: 107, ...MIX, ...opts });
// (B-63, 2026-12-09) the jester's splash: the game's (K.gameSplashes: src/waterSplashes.js's drops and ring), where his head, hips
// and knees go through the pool's surface on his fall (K.waterEntries: the game's waterEntry), in the performance's time
const jesterSplash = K.gameSplashes(stage, K.waterEntries(stage.world, { from: E.SPLASH - .5, to: E.SPLASH + .34, body: jester,
  pose: t => { frameClock = t - E.SPLASH + editEvents.SPLASH; jesterFrame(t, { id: 'juggle' }); jester.updateMatrixWorld(true); } }));
const compacted = compactCast(cast, { rig, skipHidden: true });
await director.mount({
  shots, directors: { hall: frame, gate: frame, garden: frame }, wavBase64, soundtrack,
  light(sceneName) { K.applyLight(stage, K.LIGHT_III, sceneName === 'gate' ? 'avenue' : sceneName); },
});

const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'CHERRY_LEAVES', 'PINK_PETALS', 'LILY_PAD', 'WATER', 'VINE', 'IRON_BARS'].map(k => BLOCKS[k]));
function voxelAt(x, y, z) {
  const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z));
  return id && !passable.has(id) ? id : 0;
}

async function checkSolids({ from = 0, to = duration, step = .1, times } = {}) {
  const found = [];
  const samples = times ?? Array.from({ length: Math.floor((to - from + .00001) / step) + 1 }, (_, n) => +(from + n * step).toFixed(4));
  for (const t of samples) {
    window.pilot.renderFrame(t);
    const occupants = [...cast.filter(fig => fig.visible && !fig.userData.gait?.lie && !fig.userData.gait?.sit)
      .map(fig => ({ name: fig.name, x: fig.position.x, y: fig.position.y, z: fig.position.z, h: fig.height * fig.scale.y })),
    ...copies.map(c => ({ name: `copy ${c.key}`, x: c.x, y: c.y, z: c.z, h: 1.6 * (c.tall ?? 1) }))];
    for (const p of occupants) {
      for (const f of [.21, .49, .78]) {
        const h = p.y + p.h * f;
        const id = voxelAt(p.x, h, p.z);
        if (!id) continue;
        const through = `block ${id} [${[p.x, h, p.z].map(Math.floor).join(', ')}]`;
        const last = found.findLast(v => v.what === p.name && v.through === through);
        if (last && t - last.to <= step * 1.5) last.to = t;
        else found.push({ what: p.name, through, from: t, to: t });
        break;
      }
    }
    if (Math.round(t / step) % 10 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return found;
}

Object.assign(window.pilot, {
  cast, compact: compactPilot(), compacted, fps: FPS, times: editEvents, lines: LINES, sound: SOUND, shotsList: SHOTS, copies: () => copies, checkSolids,
  solidsAllow: [{ a: 'emperor', b: 'valen', from: editEvents.LIFT_VALEN - .5, to: editShots.beaming[1], why: 'Valen is carried at chest and shoulder height' }],
  debug: { stage, faces, prop, splashes: jesterSplash.entries },
});
