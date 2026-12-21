import '../../../cineCanvas.js';

import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { applyLook, blockMaterial, blockTex, texBox } from '../../../claudeStage.js';
import { throne } from '../../../brokenSetsGemini4.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as Camera from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { E, FPS, LINES, SHOTS } from './clip08/timeline.js';
import { MIX, SOUND } from './clip08/sound.js';

export { E, FPS, LINES, SHOTS, SOUND, MIX };

const { stage, layout } = await K.buildWorld({
  places: ['citadel'], gameLand: true,
  edit(stage) {
    // The east lantern's handle crosses the cast in the reverse angle.
    const at = K.placeAt('citadel', [31, 8, 4], stage.layout);
    if (stage.world.getVoxel(...at) === BLOCKS.LANTERN) stage.put(...at, BLOCKS.AIR);
  },
});
const { scene } = stage;
const place = (x, y, z) => K.placeAt('citadel', z === undefined ? [x, y] : [x, y, z], layout);
const v = (...args) => new T.Vector3(...place(...args));
const { PI } = Math;
const { lerp } = T.MathUtils;
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
const marks = {
  throne: [29.5, 7, 2.04],
  queenSeat: [30.95, 7, 2.45],
  selene: [30.95, 7, 2.76],
  beacon: [-81.5, 46.7, -81.5],
};

const NIGHT = {
  sun: [-.4, .67, .61], sunColor: 0x91a7e2, sunI: 1.02,
  hemiSky: 0x9dafdb, hemiGround: 0x715b58, hemiI: .72,
  top: 0x17284b, horizon: 0x3b4868, glow: 0x617090, fog: 0x343d59, hills: 0x485571, exposure: .96,
};
applyLook(stage, NIGHT, { focus: place(29.5, 5, 6), fogNear: 53, fogFar: 245, dusk: 1 });
const nightSky = new T.Vector3(-.54, -.29, -.79).normalize();
stage.lightPlace = 'citadel';
K.gameLook(stage, { sunDirection: () => nightSky });

const chair = throne(scene);
chair.position.copy(v(...marks.throne));
chair.rotation.y = PI;

const seat = new T.Group();
seat.position.copy(v(...marks.queenSeat));
scene.add(seat);
const [quartz, red] = await Promise.all(['quartz_block_side', 'red_wool'].map(async name => blockMaterial(await blockTex(name + '.png'))));
texBox(seat, [1, .5, 1], [0, .25, 0], quartz);
texBox(seat, [1, .5, .5], [0, .75, -.25], quartz);
texBox(seat, [.9, .0625, .42], [0, .53, .24], red);

for (const [pos, color, intensity, reach] of [
  // (2026-12-11, glare fix: this lamp hung 0.72 m over the quartz ledge, 29/0.72^2 of light on a pale block: the ledge and the bloom washed the left third of the slump (0-2 s) and points (6-8 s) shots to white; the user: "overly strong". 1.2 m higher and half as much again as strong: the same warm key on the faces, the ledge under 5%)
  [[27.02, 9.92, 4.11], 0xffb466, 43.5, 10],
  [[32.50, 9.65, 5.60], 0xffce91, 14, 9], // Keep the east fill off the near face of the quartz column.
  [[27.2, 6.32, 12.65], 0xffb679, 32, 9],
  [[31.2, 6.60, 17.3], 0xffa260, 30, 9],
  [[30.2, 10.75, 1.33], 0x76a9f3, 19, 8],
  [[-76, 53, -75], 0x9db7f5, 100, 26],
]) {
  const lamp = new T.PointLight(color, intensity, reach, 2);
  lamp.position.copy(v(...pos));
  scene.add(lamp);
}

const [emperor, vesper, bram, selene] = await Promise.all(
  [['emperor', 'emperor'], ['vesper', 'vesper'], ['bram', 'bram'], ['consort', 'selene']]
    .map(([id, name]) => K.makeFigure(id, null, { name })),
);
const cast = [emperor, vesper, bram, selene];
for (const [key, object] of Object.entries(bram.props)) {
  if (/shield|sword|weapon|blade/i.test(key)) object.visible = false;
}
// Maren's silver circlet continues from the succession scene.
const marenKit = await K.makeFigure('maren', null, { faces: false });
const crownOn = fig => fig.head.children.find(group => group.isGroup && Math.abs(group.position.y - .625) < .01);
const tiara = crownOn(selene);
const inherited = crownOn(marenKit)?.clone(true);
if (!tiara || !inherited) throw new Error('Clip 8 needs the inherited silver circlet from the cast kit.');
tiara.visible = false;
selene.head.add(inherited);
const skirt = selene.getObjectByName('bellSkirt');
if (skirt) {
  skirt.rotation.x = 1.42;
  skirt.scale.set(1, .72, .38);
}

const story = {
  id: 'broken-blocks-1-clip08', title: '虢石父之计', englishTitle: "The Pale Chancellor's Plan",
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: SHOTS.end, fps: FPS,
  posterTime: 9.8, lines: LINES, labels: [],
};
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const hold = (actor, x, y, z, yaw, t, q = {}) => director.still(actor, ...place(x, z), yaw, t, { y, ...q });
const path = (actor, points, opts = {}) => route(points.map(([t, x, z]) => [t, ...place(x, z)]), { leg: actor, ...opts });
const approach = path(vesper, [[E.PLAN, 26.33, 2.03], [1.35, 27.25, 2.33], [2.85, 28.15, 2.71]], { accel: .45 });
const march = path(bram, [[E.BRAM, 28.40, 17.65], [E.HALT, 28.40, 7.65]], { accel: .41 });
const withdraw = path(bram, [[E.BOW + .50, 28.40, 7.65], [E.END, 28.40, 8.13]], { accel: .18 });
const lookYaw = (fromX, fromZ, toX, toZ) => Math.atan2(fromX - toX, fromZ - toZ);
const chin = new T.Vector3();

function emperorFrame(t) {
  const rise = ease(E.RISE, E.RISE + .86, t);
  const intrigue = ease(7.1, 9.4, t) * (1 - ease(E.BRAM, E.BRAM + .42, t));
  const order = pulse(E.LIGHT_IT - .30, E.LIGHT_IT + .10, E.LIGHT_IT + .65, E.LIGHT_IT + 1.12, t);
  const x = marks.throne[0], y = marks.throne[1], z = marks.throne[2] + .52 * rise;
  const pose = {
    headYaw: .17 * intrigue, headPitch: lerp(.17, -.035, rise) - .09 * order,
    lean: lerp(.13, .055, rise) + .19 * order, tilt: .054 * (1 - rise),
    armL: [.32 + .78 * rise + .92 * order, -.24 - .48 * order], elbowL: .74 + .52 * rise - .24 * order,
  };
  if (rise === 0) {
    hold(emperor, x, y, z, PI, t, { ...pose, sit: true, seat: 7.54 });
    const hand = 1 - ease(7, 8.2, t);
    if (hand > 0) {
      emperor.head.localToWorld(chin.set(-.155, .012, -.23));
      chin.lerp(v(30.02, 7.92, 2.63), 1 - hand);
      hold(emperor, x, y, z, PI, t, { ...pose, sit: true, seat: 7.54, ikL: chin, poleL: [-.8, -.6, 0] });
    }
  } else {
    const seatedLegs = 1.5 * (1 - rise);
    hold(emperor, x, y, z, PI, t, { ...pose, legL: seatedLegs, legR: seatedLegs, kneeL: seatedLegs, kneeR: seatedLegs,
      crouch: Math.max(0, (emperor.legLen + (emperor.spec.hipLift ?? 0)) * emperor.baseScale - .54) * (1 - rise) });
  }
}

function vesperFrame(t) {
  const step = approach(t);
  const lean = pulse(1.28, 3.34, 5.71, 6.36, t);
  const point = pulse(E.POINT - .18, E.POINT + .4, 7.78, 8.64, t);
  const smile = ease(27.93, 28.78, t);
  const whisperYaw = lookYaw(28.15, 2.71, 29.51, 2.65);
  const turn = ease(2.62, 3.23, t);
  const yaw = lerp(lerp(lerp(step.yaw, whisperYaw, turn), .74, point), -2.78, smile);
  director.act(vesper, { ...step, yaw }, t, {
    y: 7, lean: .19 * lean + .03 * (1 - point), twist: .17 * lean, headPitch: .08 * lean - .12 * point,
    headYaw: .19 * smile, armL: [.3 + .54 * point, -.18], elbowL: .72,
    ...(point > .02 ? { ikL: v(28.15 - .86 * point, 8.06 + .72 * point, 2.64 - .56 * point), poleL: [-.7, -.42, .1] } : {}),
  });
}

function bramFrame(t) {
  if (t < E.BRAM - .06) return;
  const bow = pulse(E.BOW + .06, E.BOW + .35, E.BOW + .48, E.BOW + .83, t);
  const walking = t >= E.BOW + .5 ? withdraw(t) : march(t);
  const stress = pulse(E.BRAM + .15, E.BRAM + .52, E.HALT - .26, E.HALT + .29, t);
  director.act(bram, { ...walking, yaw: 0 }, t, { y: 4, lean: .085 * stress + .46 * bow, headPitch: .23 * bow,
    armR: [(.22 + .73 * pulse(E.HALT - 1.18, E.HALT - .68, E.HALT - .2, E.HALT + .29, t)), .18],
    elbowR: .55 + .22 * stress, armL: [.23 * bow, -.13], elbowL: .27 + .58 * bow });
}

const gaze = (...p) => () => v(...p);
const faces = faceScript({
  cast: { emperor, vesper, bram, selene }, duration: SHOTS.end, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { emperor: 'doubt', vesper: 'thinking', bram: 'resolve', selene: 'neutral' },
  beats: [
    { who: 'emperor', t: E.PLAN + .5, emotion: 'doubt', amount: .65, look: vesper },
    { who: 'vesper', t: E.PLAN + .32, emotion: 'thinking', amount: .72, look: emperor },
    { who: 'vesper', t: E.POINT + .12, emotion: 'notice', amount: .72, look: gaze(...marks.beacon) },
    { who: 'emperor', t: E.POINT + .34, emotion: 'notice', amount: .8, look: gaze(...marks.beacon) },
    { who: 'vesper', t: 9.2, emotion: 'smile', amount: .82, look: emperor },
    { who: 'emperor', t: 12.1, emotion: 'joy', amount: .78, look: selene },
    { who: 'emperor', t: E.BRAM, emotion: 'doubt', amount: .9, look: bram },
    { who: 'bram', t: E.BRAM, emotion: 'resolve', amount: .9, look: emperor },
    { who: 'emperor', t: E.ORDER, emotion: 'fury', amount: .87, look: bram },
    { who: 'selene', t: E.LIGHT_IT + .22, emotion: { lidU: .17, browY: .25, smile: -.12, mouthOpen: 0, gazeY: .43 }, amount: 1, look: gaze(...marks.beacon) },
    { who: 'bram', t: E.BOW, emotion: { lidU: .37, browY: -.56, browTilt: 16, smile: -.57, mouthOpen: 0 }, amount: 1, look: emperor },
    { who: 'vesper', t: E.BOW, emotion: 'smile', amount: 1, look: emperor },
  ],
  lines: LINES.map(l => ({ ...l, emotion: l.face === 'bram' ? 'resolve' : l.face === 'emperor' ? 'fury' : 'speaking', amount: .85 })),
});
const who = ['emperor', 'vesper', 'bram'];
const shots = cameras();
function frame(t) {
  emperorFrame(t);
  vesperFrame(t);
  bramFrame(t);
  hold(selene, ...marks.selene, PI, t, { sit: true, seat: 7.7, armL: [.5, -.1], armR: [.56, .11], elbowL: .71, elbowR: .74 });
  for (const actor of cast) if (actor.visible) actor.updateMatrixWorld(true);
  faces.apply(t, who, { headShare: .24 });
  faces.apply(t, ['selene'], { eyesOnly: true });
}

function cameras() {
  const marks = {
    slump: [[26.58, 8.46, 7.85], [28.56, 8.24, 2.35], 39, [26.81, 8.43, 7.49], [28.64, 8.24, 2.35], 37],
    whisper: [[30.90, 8.62, 5.62], [28.72, 8.40, 2.58], 35, [30.76, 8.59, 5.36], [28.79, 8.41, 2.60], 34],
    points: [[26.79, 8.68, 5.56], [28.46, 8.51, 2.48], 43, [26.77, 8.72, 5.36], [28.36, 8.53, 2.41], 42],
    beacon: [[-61, 47.7, -54], [-81.5, 45.45, -81.5], 24, [-61.6, 47.95, -55.4], [-81.5, 45.60, -81.5], 23],
    scheme: [[30.15, 8.65, 4.05], [28.38, 8.50, 2.69], 30, [30.20, 8.68, 3.92], [28.36, 8.50, 2.69], 29],
    temptation: [[33.10, 8.73, 6.37], [29.92, 8.40, 2.46], 34, [32.94, 8.68, 6.16], [29.98, 8.42, 2.46], 33],
    bramEnters: [[26.1, 5.68, 9.68], [28.4, 5.22, 15.65], 43, [26.30, 5.59, 9.54], [28.41, 5.20, 14.1], 42],
    rises: [[28.96, 8.28, 6.39], [29.52, 8.02, 2.52], 41, [29.02, 8.32, 6.19], [29.55, 8.27, 2.56], 40],
    order: [[27.91, 8.60, 5.49], [29.53, 8.65, 2.54], 32, [27.98, 8.62, 5.33], [29.53, 8.67, 2.54], 31],
    seleneLooks: [[32.12, 8.66, 5.64], [30.91, 8.74, 2.72], 31, [32.11, 8.67, 5.50], [30.91, 8.75, 2.72], 30],
    bows: [[31.07, 5.57, 6.78], [28.49, 5.32, 7.63], 50, [31.10, 5.56, 6.87], [28.49, 5.34, 7.75], 49],
    reaction: [[29.20, 8.59, 5.30], [28.16, 8.54, 2.70], 30, [29.16, 8.59, 5.23], [28.16, 8.54, 2.70], 30],
  };
  const focus = { whisper: vesper, scheme: vesper, order: emperor, seleneLooks: selene, rises: emperor, bramEnters: bram, bows: bram, reaction: vesper };
  return SHOTS.map((s, i) => {
    const end = SHOTS[i + 1]?.at ?? SHOTS.end;
    if (s.name === 'bramOath') return { ...s, cam(t) {
      const mark = march(t);
      const pos = new T.Vector3(mark.x + 2.2, 6.00, Math.max(mark.z - 2.97, place(28.4, 6.78)[1]));
      const look = new T.Vector3(mark.x, 5.60, mark.z);
      return Camera.fewLens({ pos, look, fov: 43 }, look, { behind: 3 });
    } };
    const [p0, l0, f0, p1, l1, f1] = marks[s.name];
    const move = Camera.flight([
      { t: s.at, pos: place(...p0), look: place(...l0), fov: f0 },
      { t: end, pos: place(...p1), look: place(...l1), fov: f1 },
    ]);
    return { ...s, cam(t) {
      const c = move(lerp(s.at, end, ease(s.at, end, t)));
      const actor = focus[s.name];
      return actor?.visible ? Camera.fewLens(c, actor.head.localToWorld(new T.Vector3(0, .28, -.13)), { behind: 3 })
        : Camera.deepLens(c, c.pos.distanceTo(c.look), 7);
    } };
  });
}

const soundtrack = (opts = {}) => mixClip({ frames: Math.round(story.duration * FPS), fps: FPS, lines: LINES,
  sound: SOUND, seed: 108, ...MIX, ...opts });
compactCast(cast, { skipHidden: true });
await director.mount({ shots, directors: { hall: frame }, light() { /* The whole scene shares one night setup. */ }, soundtrack, wavBase64 });

const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'SHORT_GRASS', 'WATER'].map(name => BLOCKS[name]).filter(Boolean));
async function checkSolids({ from = 0, to = SHOTS.end, step = .1 } = {}) {
  const findings = [];
  for (let t = from; t <= to + 1e-6; t += step) {
    window.pilot.renderFrame(t);
    for (const actor of cast) {
      if (!actor.visible) continue;
      const { x, y, z } = actor.position;
      for (const height of [.18, .48, .76]) {
        if ((actor === selene || actor === emperor && t < E.RISE + .86) && height < .75) continue;
        const at = [x, y + actor.height * actor.scale.y * height, z].map(Math.floor);
        const id = stage.world.getVoxel(...at);
        if (id && !passable.has(id)) {
          const through = 'block ' + id + ' [' + at.join(', ') + ']';
          const last = findings.findLast(f => f.what === actor.name && f.through === through);
          if (last && t - last.to < step * 1.5) last.to = t;
          else findings.push({ what: actor.name, through, from: t, to: t });
          break;
        }
      }
    }
    if (Math.round(t / step) % 10 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}
Object.assign(window.pilot, { cast, fps: FPS, compact: compactPilot(), checkSolids, sound: SOUND,
  times: E, shotsList: SHOTS, debug: { stage, faces } });
