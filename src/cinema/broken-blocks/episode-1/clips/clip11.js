import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS, BLOCK_DEFS } from '../../../../blocks.js';
import { createBoatModel } from '../../../../boatModel.js';
import { waterSurfaceAt } from '../../../../waterContact.js'; // (B-63: the game's boat height on the water)
import { EMBLEMS, flag, ship } from '../../../brokenSetsGemini4.js';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { texBox } from '../../../claudeStage.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { route } from '../../../cineGait.js';
import { createMount, createRideBeast, createRideHorse, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import { tuskerAxeArm } from '../brokenDressGemini4.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { chairRise } from './clip11/courtPose.js';
import { gripCocoaMug, makeCocoaMug, MUG_BASE_Y, MUG_BODY_X, MUG_RIM } from './clip11/mug.js';
import { BOATS, COURT, HOST_X, JIN_LANES, WOLVES, makeSets, solid } from './clip11/sets.js';
import { E, FPS, FRAMES, LINES, SHOTS } from './clip11/timeline.js';
import { MIX, SOUND } from './clip11/sound.js';

export { E, FPS, LINES, SHOTS, SOUND, MIX };

const { stage, scene, at, light } = await makeSets();
const { PI } = Math, { lerp, smoothstep } = T.MathUtils;
const S = PI, EASTERLY = -PI / 2;
const ease = (a, b, t) => smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
const v = (...xyz) => new T.Vector3(...xyz);
const point = (realm, ...xyz) => v(...at(realm, ...xyz));
const fig = (id, name = id) => K.makeFigure(id, null, { name });
const [george, tusker, ignis, vira, florin, aaron, emperor, selene, vesper, maren, ...uniforms] = await Promise.all([
  fig('george'), fig('tusker'), fig('ignis'), fig('vira'), fig('florinNight', 'florin'), fig('aaron'),
  fig('emperor'), fig('consort', 'selene'), fig('vesper'), K.makeFigure('maren', null, { faces: false }),
  ...['jinWarden', 'qinCrossbow', 'bogBoatman', 'qiMariner', 'yanScout'].map(id => K.makeFigure(id, null, { faces: false, name: id })), // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
]);
const boatmen = await Promise.all(BOATS.map((_, i) => fig('bogBoatman', 'boatman' + i)));
const riders = await Promise.all(WOLVES.slice(1).map((_, i) => fig('yanScout', 'wolfScout' + i)));
const cast = [george, tusker, ignis, vira, florin, aaron, emperor, selene, vesper, ...boatmen, ...riders];
for (const a of [...cast.filter(a => a !== george && a !== tusker), ...uniforms]) {
  for (const prop of Object.values(a.props)) {
    if (prop?.parent === a.handL || prop?.parent === a.handR) prop.visible = false;
  }
}
const circlet = maren.head.children.find(o => o.isGroup && Math.abs(o.position.y - .625) < .05);
if (circlet) {
  for (const piece of selene.head.children) if (piece.isGroup && piece.position.y > .50) piece.visible = false;
  selene.head.add(circlet.clone(true));
}

const story = { id: 'broken-blocks-1-clip11', title: '连夜驰援', englishTitle: 'The Ride and the Dawn',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 23.85,
  duration: SHOTS.end, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const hold = (actor, realm, xyz, yaw, t, pose = {}) => {
  const [x, y, z] = at(realm, ...xyz);
  return director.still(actor, x, z, yaw, t, { y, ...pose });
};
const way = (realm, keys) => keys.map(([t, x, z, opts]) => {
  const [wx, , wz] = at(realm, x, 0, z); return [t, wx, wz, opts];
});

// Match the last frame of Clip 10, including the single shoe and the two mounts.
for (const piece of florin.shinL.children) if (piece.isMesh) piece.visible = false;
const foot = new T.Group(); florin.shinL.add(foot);
const sole = -(florin.legLen ?? .75) * (1 - (florin.legJoint ?? .5));
texBox(foot, [.245, .11, .258], [0, sole + .058, -.019], solid(0xd8a381));
texBox(foot, [.245, .045, .261], [0, sole + .023, -.027], solid(0xcfa07d));
florin.traverse(mesh => {
  if (!mesh.isMesh || !Array.isArray(mesh.material)) return;
  const groups = mesh.geometry.groups.filter(group => mesh.material[group.materialIndex]);
  if (groups.length === mesh.geometry.groups.length) return;
  const geometry = mesh.geometry.clone();
  geometry.clearGroups();
  for (const { start, count, materialIndex } of groups) geometry.addGroup(start, count, materialIndex);
  mesh.geometry = geometry;
});

const props = [];
const present = object => { scene.add(object); props.push(object); return object; };
const track = (rider, beast, realm, keys) => {
  present(beast);
  const path = ridePath(way(realm, keys), { horse: beast, groundAt: () => 4, yaw0: S });
  const mount = createMount(beast, rider, keys => { rider.visible = true; poseFigure(rider, keys); });
  return (t, options) => mount.ride(path.at(t), { path, ...options });
};

const horse = createRideHorse({ coat: 'white', size: 1.68 });
const hoglin = createRideBeast({ kind: 'hoglin', size: 1.25 });
const race = [george, tusker].map((rider, i) => {
  const x = JIN_LANES[i], z = -70.17 + .06 * i, drift = i ? .21 : -.18;
  return track(rider, [horse, hoglin][i], 'jin', [[15.92, x, z, { stop: true }], [21.29 + .09 * i, x, z, { stop: true }],
    [22.83, x, -65.25 - .19 * i], [24.25, x + drift, -57.5 + .16 * i],
    [28, x + drift * 2.4, -39.4 + .44 * i]]);
});
function jin(t) {
  race[0](t + 23.6, { hands: 'left', steady: .74, extra: { armR: [.37, .32], elbowR: .68 } });
  race[1](t + 23.6, { hands: 'none', steady: .76, extra: { ...tuskerAxeArm(), armL: [.36, -.27], elbowL: .73 } });
}

const qinBeasts = [-88, -76.7].map((x, i) => {
  const beast = present(createRideBeast({ kind: 'ravager', size: 1.04 }));
  const path = ridePath(way('qin', [[1.70, x, -12 - i], [5.02, x, 5.4 - i]]), { horse: beast, groundAt: () => 4, yaw0: S });
  return t => beast.pose(path.at(t));
});
const qinLead = route(way('qin', [[2.21, -82.25, -6.9], [4.95, -82.06, 6.3]]), { leg: ignis, accel: .25 });
const faces = { ...EXPRESSIONS, stern: { ...EXPRESSIONS.stern, eyeOpen: .60, smile: -.12 } };
function makeRanks(uniform, n, bounds = null) {
  // Retain the distant ranks' painted albedo while reducing opaque material
  // variants so the instancer can batch each articulated segment.
  if (bounds) {
    const materials = new Map();
    const crowdMaterial = material => {
      if (!material?.isMeshStandardMaterial || material.transparent || material.alphaTest || material.emissiveMap) return material;
      if (!materials.has(material)) {
        const mat = material.clone();
        mat.normalMap = null; mat.roughnessMap = null; mat.metalnessMap = null;
        mat.metalness = 0; mat.roughness = .82;
        materials.set(material, mat);
      }
      return materials.get(material);
    };
    uniform.traverse(mesh => {
      if (mesh.isMesh) mesh.material = Array.isArray(mesh.material) ? mesh.material.map(crowdMaterial) : crowdMaterial(mesh.material);
    });
  }
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, {
    n, figures: [() => uniform], faceSets: faces, expressions: [], weapon: null,
  });
  for (const mesh of meshes) {
    if (bounds) { mesh.boundingSphere = bounds; mesh.frustumCulled = true; }
  }
  return army;
}
const legion = makeRanks(uniforms[1], 60);
function qin(t) {
  for (const beast of qinBeasts) beast(t);
  director.act(ignis, qinLead(t), t, { y: 4, lean: .15, headPitch: .05 });
  legion.draw(Array.from({ length: 60 }, (_, i) => {
    const row = Math.floor(i / 10), col = i % 10;
    const [x, y, z] = at('qin', -87.2 + 1.06 * col, 4, -2.3 + (t - 2.93) * 4.76 - row * 1.22);
    return { key: i, x, y, z, yaw: S, stride: .79, phase: t * 16.5 + (col % 2) * .14 + row * .32, expr: 'stern' };
  }));
}

const boats = BOATS.map(() => {
  const model = createBoatModel('mangrove_boat');
  present(model.group); model.group.scale.set(1.12, 1, 1.8);
  model.leftOar.visible = model.rightOar.visible = false;
  return model;
});
const poleWood = solid(0x714a34), up = v(0, 1, 0);
const poles = BOATS.map(() => present(new T.Mesh(new T.BoxGeometry(.061, 1, .061), poleWood)));
const frogs = [43.9, 47.15].map(() => present(createRideBeast({ kind: 'frog', size: 2.4 })));
// (B-63, 2026-12-09) the game's boat on still water: no bob or rock, at its draft (rails.js #boatWaterY: the water's surface
// there, src/waterContact.js waterSurfaceAt, less 0.13), the boatmen and Vira on it; BOAT_DY: that height less the clip's 3.86
const BOAT_DY = (() => { const [x, , z] = at('chu', -55.6, 0, BOATS[0]), s = waterSurfaceAt(stage.world, x, 4.5, z); return (s ? s.surfaceY : 3.89) - .13 - 3.86; })();
function chu(t) {
  boats.forEach((boat, i) => {
    const x = -69.4 + (t - 4.86) * 3.44 - i * 1.50, z = BOATS[i];
    const wave = BOAT_DY; // (B-63: was a hand-made bob, .047 * sin(6.1 t))
    const stroke = ((t - 4.86) * 1.18 + .12 * i + 1) % 1;
    const push = ease(0, .72, stroke), lift = pulse(.69, .79, .91, 1, stroke);
    const yaw = EASTERLY;
    boat.group.visible = true; boat.group.position.set(...at('chu', x, 3.86 + wave, z));
    boat.group.rotation.set(0, yaw, 0);
    const boatman = boatmen[i];
    const base = point('chu', x + .54 - 1.62 * push + .87 * lift, 3.69 + .70 * lift, z + 1.33);
    const tip = point('chu', x + .84 - .32 * push + .22 * lift, 5.82 + wave + .14 * lift, z + .22);
    hold(boatman, 'chu', [x + .36, 4.12 + wave, z], yaw, t, {
      lean: .15 + .24 * push, kneeL: .15, kneeR: .20,
      ikR: base.clone().lerp(tip, .63), poleR: [.07, -.7, .65],
      ikL: base.clone().lerp(tip, .91), poleL: [-.2, -.45, -.65],
    });
    const pole = poles[i], axis = tip.clone().sub(base);
    pole.visible = true; pole.position.copy(base).lerp(tip, .52);
    pole.scale.y = axis.length() * 1.04;
    pole.quaternion.setFromUnitVectors(up, axis.normalize());
    if (i === 0) hold(vira, 'chu', [x + 1.32, 4.19 + wave, z], EASTERLY, t, { lean: .12, kneeL: .24, headYaw: -.1 });
  });
  frogs.forEach((frog, i) => {
    const u = T.MathUtils.clamp((t - 4.76 - .10 * i) / .74, 0, 1);
    const [x, , z] = at('chu', -71.07 + 3.63 * u - i * .9, 0, [43.9, 47.15][i]);
    const phase = u === 0 ? 'crouch' : u === 1 ? 'land' : 'air';
    frog.pose({ x, z, G: 3.88, yaw: EASTERLY, headDown: .24, hop: { x, z, yaw: EASTERLY, y: 1.29 * 4 * u * (1 - u), phase, k: u } });
  });
}

const fleet = [0, 1, 2, 3].map(() => {
  const vessel = ship(scene, { sail: '#ebb84b', trim: '#ffe69a' });
  props.push(vessel); return vessel;
});
function qi(t) {
  fleet.forEach((vessel, i) => {
    const time = t - 5.63;
    vessel.visible = true;
    vessel.position.set(...at('qi', 126.9 + 8.2 * i + time * 5.1, 3.77 + .18 * Math.sin(3.7 * time + i), 43.9 + i * 9.1));
    vessel.rotation.set(.024 * Math.sin(3.6 * time + i), EASTERLY - .12, .061 * Math.sin(4.1 * time + i * .8));
    for (const part of vessel.children) if (part.userData.sail) part.rotation.y = .13 + .08 * Math.sin(time * 6 + i);
  });
}

const wolves = [aaron, ...riders].map((rider, i) => {
  const w = createRideBeast({ kind: 'wolf', size: i ? 1.8 : 2.4, collar: '#4a5a6a' });
  const x = WOLVES[i];
  return track(rider, w, 'yan', [[5.83, x, -53.4 - i * .8], [8.34, x - .46, -38.9 - i * 1.03]]);
});
function yan(t) {
  wolves.forEach(run => run(t, { hands: 'reins', steady: .79, extra: { headPitch: .12 } }));
}

const contingents = uniforms.map((uniform, i) => makeRanks(uniform, 30,
  new T.Sphere(v(HOST_X[i], 5, 97.35 + (i % 2) * 1.15), 7.3)));
const banners = HOST_X.map((x, i) => {
  const emblem = [EMBLEMS.jin, EMBLEMS.qin, EMBLEMS.chu, EMBLEMS.qi, EMBLEMS.yan][i];
  const g = flag(scene, at('citadel', x + 3.66, 4, 92.6 + (i % 2) * 1.7),
    ['#a05239', '#a01f2c', '#2c675d', '#254989', '#d7ddeb'][i], emblem, 4.1, { w: 1.25 });
  props.push(g); return g;
});
const florinRun = route(way('citadel', [[11.52, 23.8, 91.6], [12.65, 22.12, 87.76],
  [13.60, 20.65, 85.18], [14.54, 19.58, 83.71, { stop: true }], [20.45, 19.58, 83.71]]), { leg: florin });
const gateLook = () => point('citadel', 28.4, 15.07, 77.3);
const capitol = { george, tusker, ignis, vira, aaron, florin, emperor, selene, vesper };
const face = faceScript({ cast: capitol, duration: E.END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { florin: 'pain', emperor: 'joy', selene: 'calm', vesper: 'calm' },
  beats: [
    { who: 'florin', t: 13.28, emotion: 'pain', amount: .7 },
    { who: 'florin', t: 17.28, emotion: 'alarm', amount: .81, look: gateLook },
    { who: 'selene', t: 27.23, emotion: 'calm', amount: .40, look: emperor },
    { who: 'emperor', t: 29.23, emotion: 'joy', amount: .89, look: () => point('citadel', 24, 5, 89.5) },
  ],
  lines: LINES.map(line => ({ ...line, emotion: line.face === 'emperor' ? 'joy' : 'alarm', amount: .79 })),
});

const mantle = (actor, color) => {
  const wool = solid(color), trim = solid(0xe3cfae);
  texBox(actor.torso, [.56, .30, .11], [0, .67, .17], wool);
  for (const x of [-.26, .26]) {
    texBox(actor.torso, [.13, .19, .31], [x, .72, .045], wool);
    texBox(actor.torso, [.11, .071, .085], [x, .66, -.119], trim);
  }
};
mantle(emperor, 0x9e353b); mantle(selene, 0x6386a6);
const cups = [0xa75e43, 0xded7ba].map(color => present(makeCocoaMug(color)));
const brass = solid(0x80572b, .58);
const pot = present(new T.Group());
texBox(pot, [.34, .31, .31], [0, .155, 0], brass);
texBox(pot, [.37, .043, .34], [0, .32, 0], brass);
texBox(pot, [.07, .073, .07], [0, .37, 0], brass);
texBox(pot, [.14, .09, .10], [-.22, .27, 0], brass).rotation.z = -.34;
texBox(pot, [.04, .20, .10], [.23, .19, 0], brass);
const wisps = Array.from({ length: 9 }, () => {
  const mat = new T.MeshBasicMaterial({ color: 0xffead8, transparent: true, opacity: .15, depthWrite: false });
  return present(new T.Mesh(new T.BoxGeometry(.05, .07, .05), mat));
});
const places = [
  [george, 7.9, 88.8], [tusker, 9.78, 89.38], [ignis, 15.1, 88.05], [vira, 24.98, 89.96], [aaron, 43.57, 88.38],
];
function hosts(t) {
  const brake = 1 - ease(8.0, 10.15, t);
  contingents.forEach((army, faction) => {
    const origin = HOST_X[faction];
    army.draw(Array.from({ length: 30 }, (_, i) => {
      const row = Math.floor(i / 6), col = i % 6;
      return { key: i, x: origin + (col - 2.5) * 1.15 + (row % 2) * .32, y: 4,
        z: 91.5 + (faction % 2) * 1.15 + row * 1.38 + brake * (3.9 + faction * .33),
        yaw: -.15 * (faction - 2), stride: .40 * brake, phase: t * 10.3 + i * .41, expr: 'stern',
        lean: (.04 + .15 * ease(9.7, 10.34, t)) * (i % 3 === 0 ? 1 : .20), headPitch: .05 * Math.sin(t * 1.7 + i),
      };
    }));
  });
  banners.forEach((banner, i) => {
    banner.visible = true;
    banner.userData.update?.(t + i * .28);
  });
  places.forEach(([actor, x, z], i) => hold(actor, 'citadel', [x, 4, z + brake * 3.47],
    -.39 + .17 * i, t, { stride: .35 * brake, phase: t * 10.3 + i * .27,
      lean: .15 - .10 * brake + .032 * Math.sin(t * 3.08 + i), headPitch: .1 + .09 * Math.sin(t * 1.9 + i),
      armL: [.16, -.13], elbowL: .33, ...(actor === tusker ? tuskerAxeArm() : { armR: [.19, .16], elbowR: .41 }),
    }));
  const arrived = ease(13.62, 14.63, t);
  const plea = pulse(16.96, 17.95, 19.43, 20.44, t);
  const bent = arrived * (1 - .86 * plea);
  const gait = florinRun(t);
  const yaw = lerp(gait.yaw, -.92, ease(14.28, 15.16, t));
  const step = { ...gait, yaw };
  const pose = { y: 4, lean: .13 + .79 * bent + .024 * bent * Math.sin(t * 8),
    kneeL: .25 * bent, kneeR: .25 * bent, headPitch: -.25 * bent - .23 * plea,
    armL: [.34 * bent, -.16], armR: [.31 * bent + .95 * plea, .12 + .30 * plea], elbowL: .36 * bent, elbowR: .24 * bent + .56 * plea,
  };
  director.act(florin, step, t, pose);
  if (bent > .11) {
    const reachKnees = ease(.11, .71, bent);
    const kneeGrip = (knee, hand, side) => hand.getWorldPosition(v()).lerp(
      knee.localToWorld(v(.084 * side, .057, -.143)), reachKnees);
    director.act(florin, step, t, { ...pose,
      ikL: kneeGrip(florin.shinL, florin.handL, -1), poleL: [-.8, .3, .2],
      ikR: kneeGrip(florin.shinR, florin.handR, 1), poleR: [.8, .3, .2],
    });
  }
  florin.updateMatrixWorld(true);
  face.apply(t, ['florin'], { headShare: .22 });
}

const gateMark = (...xyz) => point('citadel', ...xyz);
function sipAt(actor, xyz, pose, sipping, tilt, toast, resting, t, cup) {
  hold(actor, 'citadel', xyz, S, t, pose);
  const rotation = new T.Quaternion().setFromEuler(new T.Euler(-.47 * tilt, -.12 - .29 * toast, -.05 * toast, 'YXZ'));
  const [x, , z] = xyz;
  const low = gateMark(x - .49, 14.92 + .32 * ease(E.STAND, 29.46, t) * (actor === emperor ? 1 : 0), z + .45);
  const [,, depth] = actor.spec.head.size;
  const lips = actor.head.localToWorld(v(0, actor.spec.head.size[1] * .27, -depth / 2 - .017));
  const lipGrip = lips.sub(v(...MUG_RIM).applyQuaternion(rotation));
  const lift = low.clone().lerp(lipGrip, sipping);
  lift.y += .115 * Math.sin(PI * sipping);
  lift.x -= .066 * Math.sin(PI * sipping);
  const stoneGrip = gateMark(27.10, 14.86, 77.45).sub(v(MUG_BODY_X, MUG_BASE_Y, 0).applyQuaternion(rotation));
  if (resting) lift.lerp(stoneGrip, resting);
  lift.lerp(gateMark(x - .98, 15.67, z + .49), toast);
  hold(actor, 'citadel', xyz, S, t, { ...pose, ikR: lift, poleR: [.82, -.57, .08] });
  gripCocoaMug(cup, actor, rotation);
}

function court(t) {
  const cheers = pulse(29.47, E.CHEERS + .30, 31.8, 33.29, t);
  const resting = pulse(26.44, 26.75, 28.16, 28.51, t);
  const [ex, ey, ez] = COURT.emperor, [sx, sy, sz] = COURT.selene;
  const { advance, ...rise } = chairRise(emperor, t, { start: E.STAND, end: 29.46 });
  sipAt(emperor, [ex, ey, ez + advance], {
    ...rise, headPitch: -.08 * pulse(25.35, 25.74, 26.14, 26.56, t) - .08 * cheers,
    armL: [.29 + .38 * cheers, -.15 - .31 * cheers], elbowL: .53 - .15 * cheers,
  }, pulse(25.21, 25.75, 26.19, 26.65, t), pulse(25.68, E.SIP, 26.10, 26.43, t), cheers, resting, t, cups[0]);
  sipAt(selene, [sx, sy, sz], {
    sit: true, seat: 14.51, headYaw: .08 + .15 * ease(26.86, 27.65, t),
    headPitch: -.08 * pulse(25.50, 25.94, 26.44, 26.87, t), armL: [.31, -.14], elbowL: .44,
  }, pulse(25.45, 25.98, 26.39, 26.89, t), pulse(25.87, 26.10, 26.34, 26.65, t), 0, 0, t, cups[1]);
  hold(vesper, 'citadel', COURT.vesper, S - .19, t, { headYaw: .23, headPitch: .12, armL: [.45, -.22], elbowL: .82 });
  [emperor, selene, vesper].forEach(a => a.updateMatrixWorld(true));
  face.apply(t, ['emperor', 'selene', 'vesper'], { headShare: .18 });
  pot.visible = true;
  pot.position.copy(vesper.handL.getWorldPosition(v())).add(v(.17, -.23, .16));
  pot.rotation.set(0, S, 0);
  wisps.forEach((w, i) => {
    const f = (t * .80 + (i % 3) / 3) % 1;
    w.visible = true;
    w.material.opacity = Math.sin(PI * f) * .28;
    const vessel = i < 6 ? cups[Math.floor(i / 3)] : pot;
    const opening = i < 6 ? v(MUG_BODY_X, .10, 0).applyQuaternion(vessel.quaternion) : v(0, .36, 0);
    w.position.copy(vessel.position).add(opening).add(v(.06 * Math.sin(i + f * 6), .46 * f, .025 + .09 * f));
    w.scale.setScalar(1 + 1.19 * f);
  });
}
function citadel(t) {
  if (t < 658 / FPS) hosts(t);
  else court(t);
}

const views = {
  jinRace: [[10.61, 5.89, -55.23], [10.24, 5.46, -62.05], 51, [10.82, 6.80, -38.29], [10.25, 6.03, -44.52], 54],
  lava: [[-95.1, 8.96, 8.9], [-83.20, 5.54, -2.84], 58, [-93.5, 8.22, 13.29], [-82.50, 5.43, 3.6], 62],
  swamp: [[-64.9, 7.66, 52.9], [-69.52, 4.81, 44.6], 60, [-62.47, 7.80, 52.71], [-67.0, 4.83, 44.76], 62],
  sea: [[145.8, 12.95, 60.5], [123.94, 9.02, 36.38], 66, [148.9, 12.82, 62.15], [127.1, 8.91, 37.94], 67],
  blizzard: [[93.0, 6.26, -42.47], [100.62, 5.95, -49.57], 60, [93.65, 6.31, -35.38], [100.17, 5.82, -43.16], 58],
  dawnWide: [[55.4, 14.6, 106.87], [27.04, 8.55, 86.67], 66, [53.27, 13.52, 105.10], [26.8, 8.45, 85.83], 67],
  tiredRanks: [[19.34, 6.21, 84.35], [16.75, 5.43, 92.13], 62, [20.91, 6.05, 84.48], [18.2, 5.37, 91.44], 63],
  staggers: [[18.78, 5.52, 84.3], [22.24, 5.15, 88.05], 54, [17.69, 5.48, 83.88], [19.82, 5.20, 84.09], 54],
  moat: [[23.45, 5.60, 81.85], [19.43, 4.84, 83.87], 51, [23.31, 5.62, 82.06], [19.50, 4.83, 83.84], 51],
  plea: [[22.54, 5.78, 81.48], [19.62, 5.39, 83.66], 40, [22.25, 5.85, 81.56], [19.63, 5.48, 83.71], 40],
  closedGate: [[23.8, 6.03, 87.70], [29.38, 7.18, 78.60], 51, [24.23, 6.22, 87.37], [29.21, 7.80, 78.55], 51],
  cocoaReveal: [[31.19, 16.90, 81.47], [27.93, 15.25, 76.99], 48, [30.86, 16.77, 81.19], [27.86, 15.24, 77.04], 47],
  sip: [[27.52, 16.23, 79.76], [27.01, 15.43, 77.03], 48, [27.47, 16.17, 79.58], [27.04, 15.44, 77.04], 48],
  dryLook: [[25.16, 15.88, 78.87], [26.31, 15.46, 77.04], 38, [25.24, 15.90, 78.81], [26.32, 15.46, 77.04], 36],
  emperorStands: [[30.96, 16.70, 81.18], [28.14, 15.60, 77.10], 48, [30.86, 16.60, 80.88], [28.04, 15.82, 77.15], 47],
  morningCardio: [[27.67, 16.16, 80.20], [27.85, 15.62, 77.09], 43, [27.87, 16.29, 80.31], [27.83, 15.66, 77.08], 44],
};
const shots = SHOTS.map((shot, i) => {
  const [pos, look, fov, p1, l1, f1] = views[shot.name];
  const path = Camera.flight([{ t: shot.at, pos: at(shot.scene, ...pos), look: at(shot.scene, ...look), fov },
    { t: SHOTS[i + 1]?.at ?? E.END, pos: at(shot.scene, ...p1), look: at(shot.scene, ...l1), fov: f1 }]);
  return { ...shot, cam(t) { const cam = path(t); return Camera.deepLens(cam, cam.pos.distanceTo(cam.look), 8); } };
});

compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 111, ...MIX, ...opts });
await director.mount({ shots, directors: { jin, qin, chu, qi, yan, citadel }, light, soundtrack, wavBase64,
  reset() {
    for (const object of props) object.visible = false;
    for (const army of [legion, ...contingents]) army.hide();
  },
});

async function checkSolids({ from = 0, to = E.END, step = .1 } = {}) {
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
