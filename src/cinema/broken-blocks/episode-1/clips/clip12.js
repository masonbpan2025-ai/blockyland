import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS, BLOCK_DEFS } from '../../../../blocks.js';
import { createBoatModel } from '../../../../boatModel.js';
import { createDirector, orbitCam } from '../../../claudeDirector.js';
import { bestSide, framedShot, impactCam, pushIn, rackFocus, shotKind, snapZoom, travelCam } from '../../../cineCamera.js';
import { act as actBeats, pointArm } from '../../../cineActing.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { texBox } from '../../../claudeStage.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { EMOTIONS as FACE_EMOTIONS, faceScript, poseFromExpression } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { cadence, makeUnit, strideOf } from '../../../cineArmyBattle.js';
import { LORD_BEARING } from '../brokenDressGemini4.js';
import { route } from '../../../cineGait.js';
import { createMount, createRideBeast, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { chairRise } from './clip11/courtPose.js';
import { gripCocoaMug, makeCocoaMug } from './clip11/mug.js';
import { COURT, HOST_X, solid } from './clip11/sets.js';
import { BRAM, FLORIN_EDGE, makeSets } from './clip12/sets.js';
import { END, E, FPS, FRAMES, LINES, S, SHOTS } from './clip12/timeline.js';
import { MIX, SOUND } from './clip12/sound.js';

// Clip 12, Selene laughs (V.15-V.21). Round 03, Claude, 2026-12-07: the re-make; the plan is clip12/ANNOTATED_STORY.md.
export { E, FPS, LINES, SHOTS, SOUND, MIX };

const { stage, scene, at, prize, banners } = await makeSets();
const { PI } = Math, { clamp, lerp, smoothstep } = T.MathUtils;
const v = (...args) => new T.Vector3(...args);
const p = (...args) => v(...at(...args));
const ORIGIN = at(0, 0, 0), wx = x => x + ORIGIN[0], wz = z => z + ORIGIN[2];
const ease = (a, b, t) => smoothstep(t, a, b);
const pulse = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
const fig = (id, name = id, variant = null) => K.makeFigure(id, variant, { name });
const [emperor, selene, maren, vesper, bram, florin, ignis, aaron, vira, ...piglins] = await Promise.all([
  fig('emperor'), fig('consort', 'selene'), fig('maren'), fig('vesper'), fig('bram'), fig('florinNight', 'florin'),
  fig('ignis'), fig('aaron'), fig('vira'), ...[0, 1, 2].map(i => fig('piglinBrute', 'piglin' + i, i)),
]);
const servants = await Promise.all([2, 3].map(i => fig('courtier', 'servant' + i, i)));
const cast = [emperor, selene, vesper, bram, florin, ignis, aaron, vira, ...piglins, ...servants];
const story = { id: 'broken-blocks-1-clip12', title: '褒姒一笑', englishTitle: 'Selene Laughs',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 15.4,
  duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const stand = (actor, xyz, yaw, t, pose = {}) => { const [x, y, z] = at(...xyz); return director.still(actor, x, z, yaw, t, { y, ...pose }); };
const ways = keys => keys.map(([t, x, z, o]) => [t, wx(x), wz(z), o]);
const walk = (actor, keys, accel = .4, turnTime = .45) => route(ways(keys), { leg: actor, accel, turnTime });
const track = (beast, keys, yaw0 = 0) => ridePath(ways(keys), { horse: beast, groundAt: () => 4, yaw0 });
const prop = [];
const present = object => { object.visible = false; prop.push(object); scene.add(object); return object; };
const board = (object, pos, yaw) => { object.visible = true; object.position.copy(pos); object.rotation.set(0, yaw, 0); };
const headPoint = actor => actor.head.localToWorld(v(0, (actor.spec?.head?.size?.[1] ?? .63) / 2, 0));
const beastHead = beast => beast.head.getWorldPosition(v());
const facing = yaw => [-Math.sin(yaw), -Math.cos(yaw)];

// ---- the cast's looks (Codex's round 02, kept): no hand props but Ignis's crossbow and the emperor's cup; Selene's
// circlet; the court's mantles; Florin's bare left foot
for (const actor of [bram, aaron, vira, emperor, ...piglins]) for (const o of Object.values(actor.props)) if (o?.parent === actor.handR || o?.parent === actor.handL) o.visible = false;
if (vira.props.potion) vira.props.potion.visible = false;
const circlet = maren.head.children.find(o => o.isGroup && Math.abs(o.position.y - .625) < .05);
if (circlet) {
  for (const o of selene.head.children) if (o.isGroup && o.position.y > .50) o.visible = false;
  selene.head.add(circlet.clone(true));
}
for (const [actor, wool] of [[selene, 0x6386a6], [emperor, 0x9e353b]]) {
  const robe = solid(wool), trim = solid(0xe3cfae);
  texBox(actor.torso, [.56, .3, .11], [0, .67, .17], robe);
  for (const side of [-.26, .26]) {
    texBox(actor.torso, [.13, .19, .31], [side, .72, .045], robe);
    texBox(actor.torso, [.11, .071, .085], [side, .66, -.119], trim);
  }
}
for (const piece of florin.shinL.children) if (piece.isMesh) piece.visible = false;
const skin = new T.Group(); florin.shinL.add(skin);
const sole = -florin.legLen * (1 - florin.legJoint);
texBox(skin, [.245, .11, .258], [0, sole + .058, -.019], solid(0xd8a381));
texBox(skin, [.245, .045, .261], [0, sole + .023, -.027], solid(0xcfa07d));
florin.traverse(mesh => {
  if (!mesh.isMesh || !Array.isArray(mesh.material)) return;
  const groups = mesh.geometry.groups.filter(group => mesh.material[group.materialIndex]);
  if (groups.length === mesh.geometry.groups.length) return;
  const geometry = mesh.geometry.clone();
  geometry.clearGroups();
  for (const { start, count, materialIndex } of groups) geometry.addGroup(start, count, materialIndex);
  mesh.geometry = geometry;
});
const tear = new T.MeshStandardMaterial({ color: 0xb6e7ff, roughness: .25, transparent: true, opacity: .8 });
const tears = [-1, 1].map(s => texBox(selene.head, [.033, .071, .021], [s * .176, .242, -.324], tear));
const snowMat = solid(0xeef4fa);
const flakes = [
  ...[-1, 1].flatMap(s => [0, 1, 2].map(i => texBox(s === 1 ? aaron.armR : aaron.armL, [.11, .042, .085], [.087 * s, .08 + i * .02, -.07 + i * .075], snowMat))),
  ...[0, 1].map(i => texBox(aaron.head, [.24 - i * .06, .045, .18], [-.06 + i * .13, .66, .02 - i * .08], snowMat)),
];

// ---- faces
const day = { emperor, selene, vesper, florin, ignis, aaron, vira, bram };
const wolfD = present(createRideBeast({ kind: 'wolf', name: 'wolfFlorin', size: 1.6, collar: '#8f9eaa' }));
// the declared additions (FACIAL_ACTING.md §5: what an emotion lacks, timed to the story's beat)
const FEAR_WIDE = { ...FACE_EMOTIONS.fear, lidU: -LORD_BEARING.lidU, browY: FACE_EMOTIONS.fear.browY - LORD_BEARING.browY, browTilt: FACE_EMOTIONS.fear.browTilt - LORD_BEARING.browTilt }; // G-07: eyes wide
const SNORT_FACE = { ...FACE_EMOTIONS.joy, mouthOpen: 0, teeth: 0, lidU: .62, lidL: .4, browY: .2 };          // V.16 "snorts": the laugh held in
const LAUGH_FACE = { ...FACE_EMOTIONS.joy, mouthOpen: .85, lidU: .5, lidL: .45, tears: .9 };                  // V.16 "laughs helplessly ... tears"
const WHOOP_FACE = { ...FACE_EMOTIONS.joy, mouthOpen: .85, browY: .65, lidU: .15 };                          // V.17 "whoops"
const CACKLE_FACE = { ...FACE_EMOTIONS.joy, mouthOpen: .7, lidU: .55, lidL: .45 };                           // V.21 "still laughing"
const SPIT_FACE = { ...FACE_EMOTIONS.pain, mouthOpen: .7 };                                                 // V.21 "spits"
const COLD_SMILE = { ...FACE_EMOTIONS.contempt, smile: .55, smirk: -.4, mouthOpen: 0, teeth: 0 };            // V.20 "smiling with cold eyes"
const VIRA_LINE = LINES.find(line => line.face === 'vira'), VIRA_END = VIRA_LINE.start + (VIRA_LINE.duration ?? VIRA_LINE.est ?? 1.6);
const faces = faceScript({
  cast: day, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { emperor: 'surprise', selene: 'calm', vesper: 'calm', florin: 'alarm', ignis: 'fury', aaron: 'groggy', vira: 'calm', bram: 'resolve' },
  beats: [
    { who: 'florin', t: E.SNARL - .3, emotion: FEAR_WIDE, look: () => beastHead(wolfD) },
    { who: 'florin', t: E.CLIMB, emotion: 'pain', amount: .6, look: () => p(FLORIN_EDGE[0], 4.6, 88) },
    { who: 'florin', t: E.SPIT - .05, emotion: SPIT_FACE, look: () => p(FLORIN_EDGE[0] + 1.5, 4.1, 86) },
    { who: 'florin', t: E.SPIT + .45, emotion: 'pain', amount: .7, look: () => p(30, 5, 94) },
    { who: 'selene', t: E.SNORT - .05, emotion: SNORT_FACE },
    { who: 'selene', t: E.SNORT + .3, emotion: 'joy', amount: .4 },
    { who: 'selene', t: E.SNORT + .52, emotion: SNORT_FACE },
    { who: 'selene', t: E.UP + .25, emotion: LAUGH_FACE },
    { who: 'selene', t: 21.0, emotion: 'joy', amount: .5 },
    { who: 'selene', t: 36.6, emotion: 'calm', amount: .6, look: () => p(23, 4.5, 102) },
    { who: 'emperor', t: 15.2, emotion: 'joy', amount: 1 },
    { who: 'emperor', t: E.WHOOP - .15, emotion: WHOOP_FACE },
    { who: 'emperor', t: 39.5, emotion: CACKLE_FACE },
    { who: 'vesper', t: E.POINT + .1, emotion: 'joy', amount: .55, look: () => headPoint(emperor) },
    { who: 'vesper', t: E.CHEST, emotion: 'joy', amount: .85, look: () => prize.position.clone() },
    { who: 'aaron', t: S.aaron, emotion: 'groggy', amount: .8 },
    { who: 'vira', t: VIRA_END + .1, emotion: COLD_SMILE },
    { who: 'bram', t: S.bram + .2, emotion: 'resolve', amount: .65, look: () => p(40, 4.5, 104) },
  ],
  lines: LINES.map(line => ({ ...line, emotion: { selene: 'joy', emperor: 'joy', ignis: 'fury', aaron: 'groggy', vira: 'contempt' }[line.face], amount: line.face === 'vira' ? .6 : .75,
    ...(line.id === 's-laugh-3' ? { react: [{ who: 'emperor', emotion: 'surprise', at: .15, look: 'selene' }] } : {}) })),
});
const REST_FACE = poseFromExpression({});
const facePose = (actor, o) => actor.face?.pose?.({ ...REST_FACE, ...o });
function applyFaces(t, names) {
  for (const name of names) day[name].updateMatrixWorld(true);
  faces.apply(t, names, { headShare: .19 });
}

// ---- the five hosts: 24 men each, milling in the chaos, turning onto their roads at E.LEAVE (Codex's ranks, new times)
const templates = await Promise.all(['jinWarden', 'qinCrossbow', 'bogBoatman', 'qiMariner', 'yanScout'].map(id => K.makeFigure(id, null, { faces: false, name: id }))); // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
const ranks = templates.map((template, i) => {
  const cached = new Map();
  template.traverse(o => {
    if (!o.isMesh) return;
    const make = m => {
      if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m;
      if (!cached.has(m)) {
        const mat = m.clone();
        mat.normalMap = null; mat.roughnessMap = null; mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82;
        cached.set(m, mat);
      }
      return cached.get(m);
    };
    o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material);
  });
  if (i !== 1) for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
  poseFigure(template, {});
  const arm = template.armR.rotation, crossbow = { armR: arm.x, armRy: arm.y, armRz: arm.z, elbowR: template.foreR.rotation.x };
  template.armR.rotation.set(0, 0, 0); template.foreR.rotation.set(0, 0, 0);
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 24, figures: [() => template], faceSets: EXPRESSIONS, weapon: null });
  const bounds = new T.Sphere();
  for (const mesh of meshes) { mesh.frustumCulled = true; mesh.boundingSphere = bounds; }
  return { army, bounds, crossbow };
});
const ROAD = [215, 196, 180, 164, 145].map(b => b * PI / 180); // each host's road away from the gate (a bearing)
// V.21 "The armies turned and went home": in the leaving each host is a column on its road (CROWD_SHOTS S10: makeUnit,
// pathOf, marching), three abreast, each man at his own step; the road bends a little, each its own way
const LEAVING = [1, 2, 3]; // the columns the leaving's big view holds
const COLUMNS = ROAD.map((b, i) => makeUnit({ id: 'leave' + i, side: 'ally', rows: 4, cols: 3, anchor: [0, 0], facing: [Math.sin(b), -Math.cos(b)], spacing: 1.16, rowGap: 1.39, jitter: .1, seed: 71 + i }));
const ROADS = ROAD.map((b, i) => {
  const [x0, , z0] = at(HOST_X[i], 4, 94.9), d = [Math.sin(b), -Math.cos(b)], n = [-d[1], d[0]], bend = (i - 2) * .012;
  return Camera.pathOf(Array.from({ length: 40 }, (_, k) => { const u = k * 2 - 10; return [x0 + d[0] * u + n[0] * bend * u * u, z0 + d[1] * u + n[1] * bend * u * u]; }));
});
function crowds(t, groups = [0, 1, 2, 3, 4], { count = 24, column = false } = {}) {
  const breakUp = pulse(.05, 1.1, 11.6, 14.2, t), turn = ease(E.LEAVE, E.LEAVE + 1.1, t), march = Math.max(0, t - E.LEAVE - .7);
  for (const i of groups) {
    const { army, bounds, crossbow } = ranks[i];
    const start = HOST_X[i], dx = Math.sin(ROAD[i]) * 1.25 * march, dz = -Math.cos(ROAD[i]) * 1.25 * march;
    const away = -ROAD[i] + (ROAD[i] > PI ? 2 * PI : 0);
    if (column) {
      const sHead = 1.25 * march + 4, mid = ROADS[i].at(sHead - 4), head = ROADS[i].at(sHead + 1.2);
      bounds.center.set(mid.x, 5, mid.z); bounds.radius = 9;
      army.draw(Camera.marching(ROADS[i], COLUMNS[i], sHead, t, { y: 4, speed: 1.25, t0: E.LEAVE + .7 }).map(f => ({ ...f, expr: 'stern', ...(i === 1 ? crossbow : {}) })));
      const banner = banners[i]; banner.visible = true; banner.position.set(head.x, 4, head.z); banner.rotation.y = away; banner.userData.update(t + i * .19, 1);
      continue;
    }
    bounds.center.copy(p(start + dx, 5, 94.9 + dz)); bounds.radius = 7.6;
    const files = Array.from({ length: count }, (_, n) => {
      const row = Math.floor(n / 6), col = n % 6, phase = t * (7 + .43 * i) + n * .72;
      const [x, y, z] = at(start + (col - 2.5) * 1.16 + dx + Math.sin(phase * .27) * .53 * breakUp,
        4, 91.75 + row * 1.39 + (i % 2) + dz + .31 * Math.cos(phase * .38) * breakUp);
      return { key: n, x, y, z, yaw: lerp(-.13 * (i - 2), away, turn) + Math.sin(phase * .22) * .48 * breakUp,
        phase: n * .72 + PI * cadence(breakUp > .01 ? .8 : 1.25) * t,
        stride: strideOf(Math.hypot(.53 * .27 * Math.cos(phase * .27), .31 * .38 * Math.sin(phase * .38)) * (7 + .43 * i) * breakUp) + strideOf(1.25) * ease(E.LEAVE + .4, E.LEAVE + .9, t), headPitch: .08 + .15 * Math.sin(phase * .27) * breakUp,
        expr: breakUp > .5 ? 'fear' : 'stern', ...(i === 1 ? crossbow : {}) };
    });
    army.draw(files);
    const banner = banners[i]; banner.visible = true;
    banner.position.set(...at(start + 3.66 + dx, 4, 92.6 + (i % 2) * 1.7 + dz));
    banner.rotation.y = lerp(0, away, turn); banner.userData.update(t + i * .19, 1 + .45 * breakUp);
  }
}

// ---- V.15 the chase: three of Jin's piglins run a squealing loop in front of Jin, two of Yan's wolves after them.
// One path in arc length s: in from the east along z = LANE, then round the oval (west along its north side).
const OVAL = { cx: 5.6, cz: 87.6, rx: 4.4, rz: 2.0 }, LANE = OVAL.cz - OVAL.rz, ENTRY = 13.5, LEAD = ENTRY - OVAL.cx;
const loop = (() => {
  const pts = [], N = 1440;
  for (let i = 0; i <= N; i++) { const a = -PI / 2 - i / N * 4 * PI; pts.push([OVAL.cx + OVAL.rx * Math.cos(a), OVAL.cz + OVAL.rz * Math.sin(a)]); }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len };
})();
function onPath(s, side = 0) {
  let x = ENTRY - s, z = LANE, dx = -1, dz = 0;
  if (s > LEAD) {
    const u = s - LEAD, L = loop.len; let lo = 0, hi = L.length - 2;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (L[m] <= u) lo = m; else hi = m - 1; }
    const a = loop.pts[lo], b = loop.pts[lo + 1], f = clamp((u - L[lo]) / (L[lo + 1] - L[lo]), 0, 1), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    x = lerp(a[0], b[0], f); z = lerp(a[1], b[1], f); dx = (b[0] - a[0]) / d; dz = (b[1] - a[1]) / d;
  }
  return [x + dz * side, z - dx * side]; // side > 0: to the runner's left (into the loop)
}
const integrate = (vel, s0 = 0, t1 = 12, dt = 1 / 240) => {
  const tab = [s0]; for (let i = 1; i * dt <= t1 + dt; i++) tab.push(tab[i - 1] + vel((i - .5) * dt) * dt);
  return t => { const k = clamp(t / dt, 0, tab.length - 1.001), i = Math.floor(k); return lerp(tab[i], tab[i + 1], k - i); };
};
const sPig = integrate(t => 5.2 * ease(E.BOLT, E.BOLT + .45, t));
// wolf A: 6 m/s from the east, 3.4 m behind the last piglin at 3.2 s, a lunge to 1.6 m at the snap, checked, then 1.9 m
const sWolfA = integrate(t => t < 4.75 ? 6 : t < E.SNAP ? 7.9 : t < 5.2 ? 3.5 : 5.25, sPig(3.2) - 3.4 - 6 * 3.2);
const sWolfB = integrate(t => t < 5.2 ? 6 : 5.4, sPig(3.2) - 3.4 - 2.3 - 6 * 3.2);
const PIG = [{ ahead: 1.85, side: -.05 }, { ahead: .95, side: .5 }, { ahead: 0, side: -.3 }];
const PIG_HOME = PIG.map(({ ahead, side }, i) => { const [x, z] = onPath(ahead, side); return [x + [-.25, .15, .1][i], z + [.1, -.2, .15][i], [-1.9, 2.2, -2.6][i]]; });
const pigRoutes = PIG.map(({ ahead, side }, i) => {
  const keys = [[E.BOLT - .05, PIG_HOME[i][0], PIG_HOME[i][1], { stop: true }]];
  for (let t = E.BOLT + .15; t <= 9.6; t += .1) keys.push([+t.toFixed(2), ...onPath(sPig(t) + ahead, side)]);
  return walk(piglins[i], keys, .6, .15);
});
const wolves = [0, 1].map(i => present(createRideBeast({ kind: 'wolf', name: 'wolfChase' + i, size: 1.5, collar: '#8f9eaa' })));
const wolfPaths = [[sWolfA, -.3], [sWolfB, .45]].map(([sOf, side], i) => {
  const keys = []; for (let t = 0; t <= 9.6; t += .1) keys.push([+t.toFixed(2), ...onPath(sOf(t), side)]);
  return track(wolves[i], keys, PI / 2);
});
function chase(t) {
  piglins.forEach((actor, i) => {
    if (t < E.BOLT) {
      const [x, z, yaw] = PIG_HOME[i], alert = ease(E.BOLT - .9, E.BOLT - .3, t);
      const toWolves = clamp(Math.atan2(Math.sin(-PI / 2 - yaw), Math.cos(-PI / 2 - yaw)), -.9, .9);
      stand(actor, [x, 4, z], yaw, t, { headYaw: .5 * Math.sin(t * 1.7 + i) * (1 - alert) + .8 * toWolves * alert, twist: .35 * toWolves * alert });
      actor.face?.set({ mouthOpen: .15 + .6 * alert, browY: .2 + .35 * alert, eyeOpen: 1 });
      return;
    }
    const w = pigRoutes[i](t), look = Math.sin(t * 4.6 + i * 2.1) > -.45 ? 1 : .15;
    const leapK = i === 2 ? pulse(E.SNAP - .14, E.SNAP - .05, E.SNAP + .22, E.SNAP + .34, t) : 0;
    const arc = i === 2 ? Math.sin(PI * clamp((t - E.SNAP + .1) / .42, 0, 1)) : 0;
    director.act(actor, w, t, { y: 4 + .55 * arc, lean: .2, headYaw: 1.0 * look, twist: .3 * look, headPitch: -.08,
      ...(leapK > 0 ? { stride: 1 - leapK, legL: .95 * leapK, kneeL: 1.5 * leapK, legR: .3 * leapK, kneeR: 1.2 * leapK } : {}) });
    actor.face?.set({ mouthOpen: .72 + .22 * Math.sin(t * 9 + i), browY: .55, eyeOpen: 1 });
  });
  wolves.forEach((beast, i) => {
    const st = wolfPaths[i].at(t), lunge = i === 0 ? pulse(E.SNAP - .2, E.SNAP - .03, E.SNAP + .05, E.SNAP + .24, t) : 0;
    beast.pose(lunge > 0 ? { ...st, headDown: st.headDown - .4 * lunge, neck: (st.neck ?? .72) + .3 * lunge } : st);
  });
}

// ---- V.15 the ravager and the frog. The ravager (Qin's) faces east; a wolf snarls at it from the east; it backs west
// in its own walk played backwards, its haunches come down on Chu's frog, it gets up and lumbers off east.
const SQ = { x: 24.6, z: 87.1, from: 26.0, back0: 5.40, back1: 6.55 };
const ravager = present(createRideBeast({ kind: 'ravager', name: 'ravager', size: 1 }));
const frog = present(createRideBeast({ kind: 'frog', name: 'frog', size: 1.2 }));
const wolfC = present(createRideBeast({ kind: 'wolf', name: 'wolfRavager', size: 1.5, collar: '#8f9eaa' }));
const backDur = SQ.back1 - SQ.back0;
const backPath = track(ravager, [[0, SQ.x, SQ.z, { stop: true }], [backDur, SQ.from, SQ.z, { stop: true }]], -PI / 2);
// G-01 (B-32): the game's ravager does not sit, so it does not sit here. It backs in its own walk (played backwards) and its
// last step with the near hind hoof (the lens is on the larger z: the hoof with the larger z) comes down on the frog at E.SQUASH: the backing is timed so.
const SQ_STOP = backPath.at(0), HIND = SQ_STOP.hooves[2].p[2] > SQ_STOP.hooves[3].p[2] ? 2 : 3;
const backAt0 = (t, b0) => backPath.at(Math.max(0, backDur - (t - b0)));
let SQ_TD = SQ.back1; for (let t = SQ.back1; t > SQ.back0; t -= 1 / 240) if (backAt0(t, SQ.back0).hooves[HIND].planted && !backAt0(t - 1 / 240, SQ.back0).hooves[HIND].planted) { SQ_TD = t; break; }
const SQ_B0 = SQ.back0 + (E.SQUASH - SQ_TD), SQ_B1 = SQ.back1 + (E.SQUASH - SQ_TD), SQ_OFF = Math.max(SQ_B1 + .1, E.SQUASH + .45);
const offPath = track(ravager, [[SQ_OFF, SQ.x, SQ.z, { stop: true }], [SQ_OFF + 3.38, SQ.x + 6.8, SQ.z - 1.4]], -PI / 2);
const wolfCPath = track(wolfC, [[0, 35.5, SQ.z], [3.4, 30.6, SQ.z, { stop: true }], [SQ_B0, 30.4, SQ.z, { stop: true }],
  [SQ_B1, 29.1, SQ.z, { stop: true }], [Math.max(SQ_B1, E.SQUASH) + .1, 29.1, SQ.z, { stop: true }], [Math.max(7.45, SQ_B1 + .5), 31.4, 89.3], [Math.max(8.6, SQ_B1 + 1.65), 36.5, 90.2]], PI / 2);
const ravLen = (ravager.rideDims.hz - ravager.rideDims.fz) * ravager.rideScale;
const FROG_H = .5 * 1.2, FLAT = .36, FROG_TOP = 4 + FROG_H * FLAT;
const ravBarrel = []; ravager.shell.traverse(o => { if (o.isMesh && !ravager.limbs.some(L => { for (let q = o; q; q = q.parent) if (q === L.g) return true; return false; })) ravBarrel.push(o); });
const _box = new T.Box3();
const rumpLow = () => { let low = Infinity, x = 0; for (const o of ravBarrel) { _box.setFromObject(o); if (_box.min.y < low) { low = _box.min.y; x = _box.min.x; } } return { y: low, x }; };
function sitOn(st, k, drop) {
  if (k <= 0) return st;
  const Hh = st.Hh - drop * k, pitch = st.pitch + Math.asin(clamp((st.Hh - Hh) / ravLen, -.9, .9)), [fx, fz] = facing(st.yaw);
  const hooves = st.hooves.map((h, i) => {
    if (i < 2) return h;
    return { ...h, pawed: 1, planted: false, p: [h.p[0] + fx * .45 * k, h.p[1], h.p[2] + fz * .45 * k] };
  });
  return { ...st, Hh, pitch, hooves, headDown: st.headDown - .3 * k };
}
const DROP = 0; // no sit (G-01): the frog lies where the near hind hoof comes to rest
const FROG_XW = SQ_STOP.hooves[HIND].p[0], FROG_ZW = SQ_STOP.hooves[HIND].p[2], FROG_XL = FROG_XW - ORIGIN[0];
const FROG_LOW = v(FROG_XW, 4 - 1.0, FROG_ZW); // a metre under the frog: framed in, the frog sits above the subtitles
function ravagerState(t) {
  let st;
  if (t < SQ_B0) st = backPath.at(backDur);
  else if (t < SQ_OFF) st = backAt0(t, SQ_B0);
  else st = offPath.at(t);
  const panic = pulse(SQ_B0 - .3, SQ_B0, E.SQUASH, E.SQUASH + .4, t), look = pulse(E.SQUASH + .05, E.SQUASH + .2, SQ_OFF - .3, SQ_OFF, t);
  return { ...st, headDown: st.headDown - .15 * panic, headYaw: (st.headYaw ?? 0) + .35 * look };
}
// the frog's height (a share of its own), as the rump presses it and as it peels itself up again
const frogHeight = t => t < E.SQUASH - .12 ? 1 : t < E.SQUASH ? lerp(1, FLAT, ease(E.SQUASH - .12, E.SQUASH, t))
  : t < E.PEEL ? FLAT : FLAT + (1 - FLAT) * ease(E.PEEL, E.PEEL + .32, t) + .1 * Math.sin((t - E.PEEL) * 18) * pulse(E.PEEL + .2, E.PEEL + .3, E.PEEL + .5, E.PEEL + .75, t)
    + .08 * pulse(E.CROAK - .05, E.CROAK + .02, E.CROAK + .14, E.CROAK + .3, t);
function squash(t) {
  ravager.pose(ravagerState(t)); ravager.updateMatrixWorld(true);
  const h = frogHeight(t);
  const daze = ease(E.PEEL + .2, E.PEEL + .5, t), flat = clamp((1 - h) / (1 - FLAT), 0, 1);
  frog.pose({ x: FROG_XW, z: FROG_ZW, G: 4, yaw: PI, headDown: .56 + .2 * Math.sin(t * 7) * daze, headYaw: .5 * Math.sin(t * 5.5) * daze });
  frog.scale.set(1.2 * (1 + .32 * flat), 1.2 * h, 1.2 * (1 + .32 * flat));
  frog.rotateX(-.3 * pulse(E.PEEL - .02, E.PEEL + .14, E.PEEL + .22, E.PEEL + .4, t));
  frog.rotateZ(.1 * Math.sin(t * 6.3) * daze);
  const sc = wolfCPath.at(t);
  wolfC.pose({ ...sc, headDown: sc.headDown + .3 * pulse(4.2, 4.6, E.SQUASH, E.SQUASH + .25, t) });
}

// ---- V.15 Florin: a wolf stalks him from the south; he backs to the moat, hands up, teeters, goes in head first
const FL = { x: FLORIN_EDGE[0], z0: 85.7, edge: FLORIN_EDGE[2] };
const retreat = walk(florin, [[8.42, FL.x, FL.z0, { back: true }], [9.74, FL.x, FL.edge, { stop: true }]], .5);
const wolfDPath = track(wolfD, [[0, 34.5, 88.9], [3.4, 26.6, 88.9], [5.2, 21.8, 88.9, { stop: true }], [8.05, 21.5, 88.9, { stop: true }],
  [8.5, 20.0, 88.0], [9.74, 19.62, 86.0, { stop: true }], [10.9, 19.6, 85.55, { stop: true }]], PI / 2);
const CM = .5 * florin.height * (florin.baseScale ?? florin.scale.x);
const tipAt = u => .25 + 2.3 * u ** 1.6;
const cmStart = [4 + CM * Math.cos(tipAt(.35)), FL.edge - CM * Math.sin(tipAt(.35))];
const cmSplash = [3.89 + .8 * CM, FL.edge - 1.47 + CM * Math.sin(2.55)];
function florinFall(t) {
  if (t < E.TIP) return null;
  const u = clamp((t - E.TIP) / (E.SPLASH - E.TIP), 0, 1), after = ease(E.SPLASH, E.SPLASH + .5, t);
  const phi = tipAt(u) + .42 * after + .06 * Math.sin((t - E.SPLASH) * 5) * after;
  let cy, cz;
  if (u <= .35) { cy = 4 + CM * Math.cos(phi); cz = FL.edge - CM * Math.sin(phi); }
  else { const w = (u - .35) / .65; cy = lerp(cmStart[0], cmSplash[0], w ** 1.5); cz = lerp(cmStart[1], cmSplash[1], w); }
  cy = lerp(cy, 3.42 + .04 * Math.sin((t - E.SPLASH) * 4.4), after); cz -= .12 * after;
  return { y: cy - CM * Math.cos(phi), z: cz + CM * Math.sin(phi), phi, after };
}
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function millArms(t, decay = 0) { // V.15 "windmills his arms": from rest at the edge, both arms circling, out of phase
  const w = ease(E.EDGE, E.EDGE + .25, t), wind = 11 * Math.max(0, Math.min(t, E.SPLASH) - E.EDGE), keep = 1 - decay;
  return { armR: [wrapA(wind) * keep, .45 * w * keep], armL: [wrapA(wind + PI * w) * keep, -.45 * w * keep], elbowR: .25, elbowL: .25 };
}
function florinScene(t) {
  const sd = wolfDPath.at(t), stalk = ease(8.1, 8.5, t);
  wolfD.pose({ ...sd, headDown: sd.headDown + .32 * stalk, headYaw: (sd.headYaw ?? 0) + .12 * Math.sin(t * 9) * stalk });
  const fall = florinFall(t);
  if (t < 8.42) {
    stand(florin, [FL.x, 4, FL.z0], PI, t, { twist: .3 * Math.sin(t * .9), headYaw: .6 * Math.sin(t * 1.3) });
    florin.userData.airborne = false;
  } else if (!fall) {
    const edge = ease(E.EDGE - .1, E.EDGE + .1, t), k = t - E.EDGE, wind = 11 * Math.max(0, k);
    const sway = edge * (.14 + .1 * Math.sin(k * 9.5)) * (1 + .6 * ease(10.4, E.TIP, t)), shake = .05 * Math.sin(t * 31);
    const hop = edge * pulse(10.2, 10.35, 10.75, 10.9, t);
    if (t < E.EDGE) director.act(florin, retreat(t), t, { y: 4, lean: -.22 + shake * .4, headPitch: -.16 });
    else stand(florin, [FL.x, 4, FL.edge], PI, t, { fly: -sway, headPitch: -.2, ...(t >= E.EDGE ? millArms(t) : {}), legL: .55 * hop, kneeL: .7 * hop });
    florin.userData.airborne = false;
  } else {
    const kick = Math.sin((t - E.SPLASH) * 11);
    stand(florin, [FL.x, fall.y, fall.z], PI, t, { fly: -fall.phi, headPitch: -.3,
      ...millArms(t, fall.after),
      legL: .25 * kick * fall.after - .15, legR: -.25 * kick * fall.after + .1, kneeL: .35 + .3 * kick * fall.after, kneeR: .3 });
    florin.userData.airborne = true;
  }
  applyFaces(t, ['florin']);
}

// ---- the court on the gatehouse: Selene, the emperor, Vesper; the servants and the chest
const cup = present(makeCocoaMug(0xa75e43)), cupAngle = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), -.22);
const glint = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,245,1)'); r.addColorStop(.3, 'rgba(255,240,200,.5)'); r.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,250,.9)'; g.fillRect(31, 2, 2, 60); g.fillRect(2, 31, 60, 2);
  return present(new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true })));
})();
const monocle = vesper.head.getObjectByName('monocle');
const PARA = 78.13, PARA_Y = 15.13; // G-08: the wrists 9 cm over the parapet's top (15.04 sank them into the gold)
const SEL = { x: COURT.selene[0], z: COURT.selene[2] }, EMP = [COURT.emperor[0], 14, 77.38], VES = COURT.vesper;
function seleneAt(t) {
  const snort = a => pulse(a - .03, a + .04, a + .16, a + .4, t);
  const sn = Math.max(snort(E.SNORT + .03), snort(E.SNORT + .57)), hold = ease(E.SNORT + .05, E.SNORT + .25, t) * (1 - ease(E.UP - .1, E.UP + .1, t));
  if (t < E.UP) {
    stand(selene, [SEL.x, 14, SEL.z], PI, t, { sit: true, seat: 14.51, headYaw: -.35 * (1 - hold) + .05 * sn, headPitch: .16 - .14 * sn, shrugL: .06 * sn, shrugR: .06 * sn,
      armR: [.3, .12], elbowR: .5, armL: [.31, -.14], elbowL: .44 });
    return;
  }
  const { advance, ...rise } = chairRise(selene, t, { start: E.UP, end: E.UP + .48 });
  const step = ease(E.UP + .3, E.UP + .75, t), bend = ease(E.UP + .45, E.UP + .85, t);
  const fit = .5 + .5 * Math.sin((t - E.UP) * 5.6), calm = ease(17.8, 21.5, t), quiet = ease(36.4, 37.4, t);
  const laugh = bend * (1 - .7 * calm) * (1 - quiet);
  const at = [SEL.x, 14, SEL.z + advance], yaw = PI, reach = ease(E.UP + .3, E.UP + .85, t), body = { ...rise,
    lean: rise.lean + laugh * (.62 + .06 * Math.sin(t * 34) + .12 * fit) + .08 * bend * (1 - laugh),
    headPitch: (.1 - .45 * fit) * laugh + .1 * quiet, headYaw: -.22 * quiet, shrugL: .05 * laugh * Math.sin(t * 34), shrugR: .05 * laugh * Math.sin(t * 34),
  };
  const rest = { armL: [.5, -.13], armR: [.5, .13], elbowR: .7, elbowL: .7 };
  stand(selene, at, yaw, t, { ...body, ...rest });
  if (reach <= 0) return;
  selene.updateMatrixWorld(true);
  const hL = selene.handL.getWorldPosition(v()), hR = selene.handR.getWorldPosition(v());
  stand(selene, at, yaw, t, { ...body, ikL: hL.lerp(p(SEL.x + .28, PARA_Y, PARA), reach), poleL: [-.5, -.7, .1], ikR: hR.lerp(p(SEL.x - .24, PARA_Y, PARA), reach), poleR: [.5, -.7, .1] });
}
const EMP_REST = { armR: [.35, .12], elbowR: 1.0, armL: [.15, -.1], elbowL: .6 };
const leftArm = q => ({ ...EMP_REST, armL: q.armL, elbowL: q.elbowL, ...(q.wristL ? { wristL: q.wristL } : {}) });
let empArm = null, vesBow = null; // act() beats, made once the court stands (below)
function emperorAt(t) {
  const whoop = pulse(E.WHOOP - .12, E.WHOOP + .16, E.WHOOP + .75, E.WHOOP + 1.15, t), hop = Math.sin(PI * clamp((t - E.WHOOP) / .4, 0, 1));
  const point = pulse(E.POINT - .15, E.POINT + .2, 20.0, 20.35, t);
  const toSelene = pulse(14.3, 14.7, E.WHOOP - .2, E.WHOOP, t), cackle = ease(39.5, 40.1, t);
  // feet planted (a hop lands where it left): he turns from the hips and the neck; V.17 "points at Vesper"
  stand(emperor, [EMP[0], 14 + .1 * hop * whoop, EMP[2]], PI, t, {
    lean: .05 - .1 * whoop + cackle * (.25 + .12 * Math.sin(t * 15)), headPitch: .18 * (1 - whoop) - .25 * whoop - .2 * cackle * (.5 + .5 * Math.sin(t * 7.5)),
    twist: -.15 * toSelene + .4 * point, headYaw: -.3 * (1 - toSelene) * (1 - point) * (1 - cackle) - .55 * toSelene + .22 * point,
    ...(empArm ? leftArm(empArm(t)) : EMP_REST),
  });
}
const VES_REST = { lean: .1, headPitch: .12, armR: [.5, .1], elbowR: 1.2, armL: [.45, -.15], elbowL: 1.2 };
function vesperAt(t) {
  const turn = ease(E.POINT, E.POINT + .4, t);
  const rub = ease(E.CHEST + .2, E.CHEST + .5, t);
  // feet planted: he turns to the emperor from the hips and the neck, bows from the waist (V.17), leans to the chest
  const b = vesBow ? vesBow(t) : VES_REST;
  stand(vesper, VES, PI, t, { lean: b.lean + .2 * rub, headPitch: b.headPitch + .3 * rub,
    twist: -.3 * turn * (1 - rub) + .12 * rub, headYaw: -.25 * turn * (1 - rub) + .13 * rub,
    armR: [.5, .1], elbowR: 1.2, armL: [.45, -.15], elbowL: 1.2 });
}
const CHEST_REST = [30.55, 14, 77.42], CH0 = 32.0, CH_GAP = .88;
// V.17 "Servants carry out a chest ... and set it at his feet": both walked by the gait. West of the chest he faces east
// and walks backward; east of it he walks forward; then both step back from it.
const servantWalks = servants.map((actor, i) => {
  const s = i ? 1 : -1, yaw = s * PI / 2, z = CHEST_REST[2] - .05, x0 = CH0 + s * CH_GAP, x1 = CHEST_REST[0] + s * CH_GAP;
  return walk(actor, [[S.chest - .5, x0, z, { stop: true, yaw, ...(i ? {} : { back: true }) }], [E.CHEST - .25, x1, z, { stop: true, yaw }],
    [E.CHEST + .15, x1, z, { stop: true, yaw, back: true }], [E.CHEST + 1.15, x1 + s * 1.05, z, { stop: true, yaw }]], .6, .2);
});
function chestScene(t) {
  const drop = ease(E.CHEST - .24, E.CHEST, t), release = ease(E.CHEST + .1, E.CHEST + .5, t);
  const ws = servantWalks.map(w => w(t));
  const x = t < E.CHEST + .15 ? (ws[0].x + ws[1].x) / 2 - ORIGIN[0] : CHEST_REST[0], base = 14 + .55 * (1 - drop), z = CHEST_REST[2];
  board(prize, p(x, base, z), PI);
  servants.forEach((actor, i) => {
    const s = i ? 1 : -1, body = { y: 14, lean: .1 + .2 * drop * (1 - release), crouch: .38 * drop * (1 - release) };
    director.act(actor, ws[i], t, body);
    if (release >= 1) return;
    actor.updateMatrixWorld(true); // the hands leave the handles for the rest pose's, not in one frame
    const hL = actor.handL.getWorldPosition(v()), hR = actor.handR.getWorldPosition(v()), k = release * release;
    director.act(actor, ws[i], t, { ...body, ikR: p(x + s * .53, base + .34, z + .17 * s).lerp(hR, k), ikL: p(x + s * .53, base + .34, z - .17 * s).lerp(hL, k) });
  });
}
function court(t, { chestOn = false } = {}) {
  if (!empArm) makeBeats();
  seleneAt(t); emperorAt(t); vesperAt(t);
  if (chestOn) chestScene(t);
  applyFaces(t, ['emperor', 'selene', 'vesper']);
  const laughing = t >= E.UP && t < 22;
  tears.forEach((drop, i) => { drop.visible = laughing && t > 15.0; drop.position.y = .255 - .10 * ((t * 1.36 + i * .31) % 1); });
  emperor.updateMatrixWorld(true);
  gripCocoaMug(cup, emperor, cupAngle);
  const flash = pulse(E.GLINT - .08, E.GLINT, E.GLINT + .06, E.GLINT + .3, t);
  if (flash > .01) {
    glint.visible = true; vesper.updateMatrixWorld(true);
    glint.position.copy(monocle ? monocle.getWorldPosition(v()) : vesper.head.localToWorld(v(-.12, .02, -.33))).add(v(0, 0, .06));
    glint.scale.setScalar(.38 * flash); glint.material.opacity = flash;
  }
}

// V.17 "The emperor whoops and points at Vesper": pointArm toward Vesper's chest in an act beat (anticipation, the
// point, a hold that lives, a settle); "Vesper bows low": an act beat from the waist. Made once the court stands.
function makeBeats() {
  empArm = () => EMP_REST; vesBow = () => VES_REST;
  seleneAt(E.POINT + .3); emperorAt(E.POINT + .3); vesperAt(E.POINT + .3); emperor.updateMatrixWorld(true); vesper.updateMatrixWorld(true);
  const d = headPoint(vesper).sub(emperor.armL.getWorldPosition(v())).normalize(), yaw = PI;
  const toward = [d.x * Math.cos(yaw) - d.z * Math.sin(yaw), d.y, -d.x * Math.sin(yaw) - d.z * Math.cos(yaw)];
  const BASE = { lean: .05, headPitch: .1, twist: .4, ...EMP_REST }, POINTED = pointArm(emperor, BASE, toward, { side: 'L' });
  const arm = actBeats(emperor, { base: BASE, beats: [{ at: E.POINT + .2, wind: { ...BASE, armL: [-.25, -.2], elbowL: 1.1 }, hit: POINTED, hold: 36, then: BASE, give: .2 }] });
  const bow = actBeats(vesper, { base: VES_REST, beats: [{ at: E.BOW + .32, wind: { ...VES_REST, lean: -.04, headPitch: .02 }, hit: { ...VES_REST, lean: .95, headPitch: .38 }, hold: 8, then: VES_REST }] });
  empArm = arm; vesBow = bow;
}

// ---- the lords below: Ignis; Aaron on his panting wolf; Vira in her boat
const IG = [15.1, 4, 88.6], IG_BEARING = Math.atan2(27.8 - 15.1, 88.6 - 77) * 180 / PI, IG_YAW = -IG_BEARING * PI / 180;
const AA = { x: 42.6, z: 88.6, yaw: 1.05 };
const aaronWolf = present(createRideBeast({ kind: 'wolf', size: 2.4, name: 'aaronWolf', collar: '#8f9eaa' }));
const aaronPath = track(aaronWolf, [[0, AA.x, AA.z, { stop: true }], [1, AA.x, AA.z, { stop: true }]], AA.yaw);
const aaronRig = createMount(aaronWolf, aaron, pose => { poseFigure(aaron, pose); aaron.visible = true; });
const puffs = Array.from({ length: 8 }, () => present(new T.Mesh(new T.BoxGeometry(.05, .04, .05), new T.MeshBasicMaterial({ color: 0xf4f7fb, transparent: true, opacity: 0, depthWrite: false }))));
function aaronScene(t) {
  const st = aaronPath.at(t), pant = Math.sin(t * 2 * PI * 2.6), heave = .018 * pant;
  aaronRig.ride({ ...st, headDown: st.headDown + .1 + .07 * pant, Hf: st.Hf + heave, Hh: st.Hh + heave * .6 },
    { path: aaronPath, hands: 'reins', steady: .85, extra: { headPitch: .08 - .06 * ease(29.9, 30.5, t), lean: .1 } });
  aaron.updateMatrixWorld(true); aaronWolf.updateMatrixWorld(true);
  applyFaces(t, ['aaron']);
  const melt = ease(E.AARON, 31.6, t);
  flakes.forEach((flake, i) => { const m = 1 - .7 * clamp(melt * 1.3 - i * .05, 0, 1); flake.scale.set(m, 1 - .5 * melt, m); });
  const [fx, fz] = facing(AA.yaw), mouth = headPoint(aaron).add(v(fx * .42, -.22, fz * .42)), snout = beastHead(aaronWolf).add(v(fx * .8, -.12, fz * .8));
  puffs.forEach((puff, i) => {
    const from = i < 4 ? mouth : snout, period = i < 4 ? 1.9 : .77, f = ((t + (i % 4) * period / 4) / period) % 1;
    puff.visible = i >= 4 && f < .6; puff.material.opacity = .16 * Math.sin(PI * f / .6);
    puff.position.copy(from).add(v(fx * .35 * f, .15 * f, fz * .35 * f)); puff.scale.setScalar(1 + 1.6 * f);
  });
}
const boat = createBoatModel('mangrove_boat');
present(boat.group); boat.group.scale.set(1.10, 1, 1.36);
const VIRA = { x: 23.26, z: 81.24, yaw: -1.92 };
function viraBoat(t) {
  const tide = .035 * Math.sin(t * 4.4);
  board(boat.group, p(VIRA.x - .23, 3.84 + tide, VIRA.z), PI / 2);
  boat.group.rotation.z = .026 * Math.sin(t * 4.4);
  boat.leftOar.rotation.y = .22 * Math.sin(t * 4.4); boat.rightOar.rotation.y = -.22 * Math.sin(t * 4.4);
  stand(vira, [VIRA.x, 3.92 + tide, VIRA.z], VIRA.yaw, t, { sit: true, seat: 4.21 + tide, armL: [.49, -.13], armR: [.42, .19], elbowL: .87, elbowR: .57, headYaw: .42, headPitch: -.12 });
  applyFaces(t, ['vira']);
}

// ---- V.21 Florin hauls himself out, spits, and squelches off east after Qi's men in his one shoe
const SQ0 = 35.4, squelch = walk(florin, [[E.CLIMB, FL.x, 82.25, { stop: true, yaw: PI }], [E.CLIMB + 1.8, FL.x, 83.1, { stop: true, yaw: PI }], [E.CLIMB + 2.6, FL.x, 83.62, { stop: true, yaw: PI }], [SQ0, FL.x, 83.62, { stop: true }], [36.4, 20.0, 84.95], [37.65, 21.7, 86.9], [39.25, 24.7, 89.0], [41.95, 30.4, 92.0], [44.15, 34.2, 94.0]], .5);
const droplets = Array.from({ length: 16 }, () => present(new T.Mesh(new T.BoxGeometry(.035, .062, .035), K.gameDropMaterial()))); // (B-63: the game's drop, src/waterSplashes.js)
function climbOut(t) {
  const spit = pulse(E.SPIT, E.SPIT + .08, E.SPIT + .2, E.SPIT + .45, t);
  const wade = ease(E.CLIMB, E.CLIMB + 1.8, t);
  director.act(florin, squelch(t), t, { y: lerp(2.7, 4, wade * wade), lean: .1 + .25 * spit, headPitch: .18 + .3 * spit });
  florin.userData.airborne = false; // G-02: the wade is walked (the gait's steps on the moat's floor), and the motion check sees it
  applyFaces(t, ['florin']);
  const wpos = florin.position, wet = 1 - ease(38.5, 40.5, t);
  droplets.forEach((d, i) => {
    const f = (t * 1.9 + i * .137) % 1, top = wpos.y + .95 + .25 * Math.cos(i * 1.7);
    d.visible = wet > .05 && t >= E.CLIMB + .3 && top - 1.1 * f > 3.9 && i < 16 * wet;
    d.position.set(wpos.x + .26 * Math.cos(i * 2.39), top - 1.1 * f, wpos.z + .22 * Math.sin(i * 2.39));
  });
}

// ---- what each shot poses
const actions = {
  breakLoose(t) { crowds(t); chase(t); squash(t); florinScene(t); stand(ignis, IG, IG_YAW, t, { twist: .25 * Math.sin(t), headYaw: .4 * Math.sin(t * 1.4) }); },
  chase(t) { crowds(t, [0, 1]); chase(t); },
  snap(t) { crowds(t, [0]); chase(t); },
  circle(t) { crowds(t, [0, 1]); chase(t); },
  squash(t) { squash(t); },
  pancake(t) { squash(t); },
  florinBacks(t) { florinScene(t); },
  teeter(t) { crowds(t, [0, 1, 2]); florinScene(t); },
  splash(t) { florinScene(t); },
  snort: t => court(t), laughs: t => court(t), whoop: t => court(t), vesperBows: t => court(t),
  chest: t => court(t, { chestOn: true }),
  ignis(t) {
    crowds(t, [0, 1]);
    stand(ignis, IG, IG_YAW, t, { headPitch: -.22 + .1 * ease(24.6, 25.4, t), lean: .03 });
    applyFaces(t, ['ignis']);
  },
  aaron(t) { crowds(t, [3, 4]); aaronScene(t); },
  aaronClose(t) { crowds(t, [3, 4]); aaronScene(t); },
  vira(t) { crowds(t, [0, 1, 2]); viraBoat(t); climbOut(t); },
  climbOut(t) { crowds(t, [1, 2]); climbOut(t); },
  armiesLeave(t) { crowds(t, LEAVING, { column: true }); climbOut(t); },
  stillLaughing: t => court(t),
  bram(t) {
    court(t);
    stand(bram, BRAM, PI + .2, t, { lean: .12, headYaw: -.25 + .4 * ease(S.bram, END, t), headPitch: .14 - .05 * ease(43.4, 44.4, t),
      ikL: p(BRAM[0] + .27, PARA_Y, PARA), ikR: p(BRAM[0] - .27, PARA_Y, PARA), poleL: [-.5, -.7, .1], poleR: [.5, -.7, .1] });
    applyFaces(t, ['bram']);
  },
};
const regroup = t => SHOTS.findLast(shot => shot.at <= t + 1e-6).name;

// the heads the shots frame, where they are in those shots (the pose functions are pure: posed once here, again each frame)
const headAt = (actor, t, pose) => { pose(t); actor.updateMatrixWorld(true); return headPoint(actor); };
const H = {
  snort: headAt(selene, S.snort + .1, court), laughS: headAt(selene, 15.4, court), laughE: headAt(emperor, 15.4, court),
  whoop: headAt(emperor, 16.9, court), vesper: headAt(vesper, S.vesperBows + .05, court), still: headAt(selene, 41, court), stillE: headAt(emperor, 41, court),
  ignis: headAt(ignis, 23, actions.ignis), aaron: headAt(aaron, 27, aaronScene), vira: headAt(vira, 32, viraBoat), bram: headAt(bram, 43, actions.bram),
};
for (const a of [...cast, ...prop]) a.visible = false;
const off = (h, dx, dy, dz) => h.clone().add(v(dx, dy, dz));
const toward = (h, bearing, dist, dy = 0) => h.clone().add(v(Math.sin(bearing * PI / 180) * dist, dy, -Math.cos(bearing * PI / 180) * dist));
const mid = (a, b) => a.clone().lerp(b, .5);
// ---- each shot's framing, from the camera-shots skill (CAMERA_SHOTS.md §11-§14; the user, B-38): framedShot keys
// sized by shotKind or a size, from a side and a height, with headroom for crowns, hats and plumes, `whole` where arms
// spread, `also` for what must be in the picture with the subject, bestSide where an arm or a servant may cover a face;
// pushIn on every hold; travelCam beside the chase; impactCam on the squash. The court is filmed from above the
// parapet's line (height 'eye'). The big views turn (orbitCam) or crane (the leaving) over the hosts.
const _hb = new T.Box3(), _hv = v();
const crownAbove = actor => { // metres of crown, hat, hood or plume above the head's own top
  actor.updateMatrixWorld(true); const hh = actor.spec?.head?.size?.[1] ?? .6, top = actor.head.localToWorld(v(0, hh, 0)).y; let hi = top;
  actor.head.traverseVisible(o => { if (o.isMesh) { _hb.setFromObject(o); hi = Math.max(hi, _hb.max.y); } });
  return hi - top;
};
const roomFor = (actor, size, extra = 0) => { const hh = actor.spec?.head?.size?.[1] ?? .6, tall = actor.head.localToWorld(v(0, hh, 0)).y - actor.getWorldPosition(_hv).y; return +(.05 + extra + crownAbove(actor) * size / Math.max(.4, tall)).toFixed(3); };
const tipOf = (actor, pose) => { // an empty node at the top of what the head wears, read where the head is at each key
  pose(); actor.updateMatrixWorld(true); let hi = -Infinity; actor.head.traverseVisible(o => { if (o.isMesh) { _hb.setFromObject(o); hi = Math.max(hi, _hb.max.y); } });
  const tip = new T.Object3D(), c = actor.head.getWorldPosition(v()); actor.head.add(tip); tip.position.copy(actor.head.worldToLocal(v(c.x, hi, c.z))); return tip;
};
const TIP = { emperor: tipOf(emperor, () => court(16.6)), selene: tipOf(selene, () => court(13.0)), aaron: tipOf(aaron, () => aaronScene(30)), bram: tipOf(bram, () => actions.bram(43)) };
const keyAt = (name, { roomOf = null, extra = 0, ...k }) => { actions[name](k.t); return { ...k, ...(roomOf ? { headroom: roomFor(roomOf, k.size ?? 1, extra) } : {}) }; };
const FRAMING = {}; // each key's fit and headroom, for the delivery (pilot.debug.framing)
const framed = (name, subject, keys, { rate = .08, arc = 0, ease = true } = {}) => {
  const shot = framedShot({ pose: t => actions[name](t), subject, ease, keys: keys.map(k => keyAt(name, k)) });
  FRAMING[name] = shot.keys.map(k => ({ t: k.of, size: +k.c.fit.size.toFixed(2), short: k.c.fit.short, headOut: k.c.fit.headOut, crown: Object.fromEntries([selene, emperor, bram, aaron, ignis].map(a => [a.name, +crownAbove(a).toFixed(2)])) }));
  return pushIn(shot, { from: S[name], rate, arc });
};
const shotEnd = name => SHOTS[SHOTS.findIndex(shot => shot.name === name) + 1]?.at ?? END;
// a big view that turns: from `from`, round `look` by `turn` radians over the shot
const turning = (name, look, from, turn, fov) => {
  const d = from.clone().sub(look), a0 = Math.atan2(d.x, d.z), cam = orbitCam(look, { r: Math.hypot(d.x, d.z), h: d.y, a0, a1: a0 + turn, fov, lookOff: [0, 0, 0] });
  return t => cam(t, clamp((t - S[name]) / (shotEnd(name) - S[name]), 0, 1));
};
// the side (degrees from the figure's front, frameFor's sides) on which a point lies
const sideOf = (actor, point) => { actor.updateMatrixWorld(true); const d = actor.getWorldDirection(v()), f = v(-d.x, 0, -d.z).normalize(), r = v(-f.z, 0, f.x), o = point.clone().sub(actor.getWorldPosition(v())); o.y = 0; return Math.atan2(o.dot(r), o.dot(f)) * 180 / PI; };
actions.florinBacks(9.0); const WOLF_SIDE = sideOf(florin, beastHead(wolfD));
aaronScene(27); const [AFX, AFZ] = facing(AA.yaw), SNOUT = beastHead(aaronWolf).add(v(AFX * .8, -.12, AFZ * .8)), SNOUT_LOW = SNOUT.clone().add(v(0, -.55, 0));
viraBoat(32); const BOAT = (() => { boat.group.updateMatrixWorld(true); const b = new T.Box3().setFromObject(boat.group); return [v(b.min.x, b.max.y, b.min.z), v(b.max.x, b.max.y, b.max.z), v(b.min.x, b.max.y, b.max.z), v(b.max.x, b.max.y, b.min.z)]; })();
const COURT_SIDES = ['front', 'frontLeft', 'frontRight', -65, 65];
const BOW_SIDE = bestSide(vesper, { ...shotKind('twoShot'), size: 1.15, height: 'eye' }, { sides: COURT_SIDES, poses: [() => actions.vesperBows(E.POINT + .55), () => actions.vesperBows(E.BOW + .45)], others: [emperor] }).side;
const CHEST_SIDE = bestSide(vesper, { size: .7, height: 'over', fov: 40, also: [prize] }, { sides: [-55, -75, 'frontLeft', 'front', 'frontRight', 55, 75], poses: [() => actions.chest(E.CHEST - .35), () => actions.chest(E.CHEST + .25), () => actions.chest(E.CHEST + .6)], others: [...servants, selene, emperor] }).side;
FRAMING.sides = { bow: BOW_SIDE, chest: CHEST_SIDE, wolf: +WOLF_SIDE.toFixed(1) };
const midRun = t => { const [x, z] = onPath((sPig(t) + 1.85 + sWolfA(t)) / 2); return { x: wx(x), z: wz(z) }; };
const EYE = { height: 'eye' }, CLOSE = shotKind('closeUp'), TWO = { ...shotKind('twoShot'), ...EYE, margin: .1, also: [TIP.emperor] }; // the court: the emperor's crown is the tallest
const CAMS = {
  breakLoose: turning('breakLoose', p(14, 4.5, 89), p(31.0, 19.5, 84.0), -.35, 40),
  chase: travelCam(midRun, { side: -1, dist: 5, height: .7, ground: 4, lookUp: 1.0, gain: .5, fov: 46, from: S.chase }),
  snap: framed('snap', piglins[2], [4.56, 4.79, 5.02, 5.25].map(t => ({ t, ...shotKind('travel'), size: .55, side: 'frontLeft', also: wolves[0] })), { ease: false, rate: 0 }),
  circle: turning('circle', p(OVAL.cx, 4, OVAL.cz), p(OVAL.cx + 1.5, 12.5, 96), .5, 50),
  squash: impactCam(framed('squash', [ravager, frog], [{ t: 6.0, size: .55, whole: true, side: 'left', height: 'knee', fov: 40, also: [wolfC, FROG_LOW] }, { t: 6.8, size: .55, whole: true, side: 'left', height: 'knee', fov: 40, also: [FROG_LOW] }], { rate: .05 }),
    [{ t: E.SQUASH, at: v(FROG_XW, 4.3, FROG_ZW), weight: 3, felt: true }]),
  pancake: framed('pancake', frog, [7.35, 8.3].map(t => ({ t, size: .45, height: 'ground', side: 'frontLeft', fov: 40 }))),
  florinBacks: framed('florinBacks', florin, [8.6, 9.6].map(t => ({ t, ...shotKind('twoShot'), size: .9, height: 'eye', side: WOLF_SIDE + 40, x: .2 }))),
  teeter: framed('teeter', florin, [9.9, 10.5, 11.05].map(t => ({ t, size: .62, whole: true, side: 'left', height: 'knee', fov: 40 }))),
  splash: framed('splash', florin, [{ t: 11.3, size: .5, whole: true, side: 'left', height: 'chest', fov: 42 }, { t: 11.95, at: 11.75, size: .5, whole: true, side: 'left', height: 'chest', fov: 42 }]),
  snort: snapZoom(framed('snort', selene, [{ t: S.snort + .3, ...CLOSE, ...EYE, side: 'front', roomOf: selene, also: [TIP.selene] }]), { at: E.SNORT + .57, by: .15 }),
  laughs: framed('laughs', [selene, emperor, vesper], [14.25, 15.45].map(t => ({ t, ...TWO, side: 'front' })), { rate: .03 }),
  whoop: framed('whoop', [emperor, vesper], [{ t: 16.6, ...TWO, size: 1.2, side: 'front' }], { rate: .03 }),
  vesperBows: framed('vesperBows', [emperor, vesper], [{ t: 19.0, ...TWO, size: 1.0, side: BOW_SIDE }], { rate: .03 }),
  chest: framed('chest', vesper, [20.5, 21.8].map(t => ({ t, size: .7, height: 'over', fov: 40, side: CHEST_SIDE, also: [prize] }))),
  ignis: framed('ignis', ignis, [{ t: 22.6, ...CLOSE, side: 'front', roomOf: ignis }]),
  aaron: framed('aaron', aaron, [{ t: 26.7, size: 1.0, height: 'chest', side: 'frontLeft', fov: 40, also: [SNOUT, SNOUT_LOW] }], { rate: .06 }),
  aaronClose: framed('aaronClose', aaron, [{ t: 29.6, ...CLOSE, side: 'frontRight', roomOf: aaron, also: [TIP.aaron] }]),
  vira: rackFocus(framed('vira', vira, [{ t: 31.7, size: .75, height: 'over', side: 'front', fov: 36, also: BOAT }, { t: 33.8, size: .75, height: 'over', side: 'front', fov: 36, also: [...BOAT, florin] }], { rate: .05 }), { from: vira, to: florin, at: VIRA_END + .15, frames: 12, fstop: 2.4 }),
  climbOut: framed('climbOut', florin, [34.7, 35.6, 36.5, 37.4].map(t => ({ t, size: .75, height: 'chest', side: 'frontLeft', fov: 40 })), { rate: .03 }),
  stillLaughing: framed('stillLaughing', [selene, emperor, vesper], [{ t: 40.4, ...TWO, side: 'front' }], { rate: .03 }),
  bram: framed('bram', bram, [{ t: 42.6, ...CLOSE, size: 1.5, side: 'frontLeft', roomOf: bram, extra: .24, also: [TIP.bram] }]),
};
// the leaving: a crane over the five roads (not yet the crowd skill's column; see DELIVERY "still short")
const LEAVE_MID = (() => { const t = (S.armiesLeave + shotEnd('armiesLeave')) / 2, sHead = 1.25 * (t - E.LEAVE - .7) + 2; const ps = LEAVING.map(i => ROADS[i].at(sHead)); return v(ps.reduce((a, q) => a + q.x, 0) / ps.length, 4, ps.reduce((a, q) => a + q.z, 0) / ps.length); })();
const BIG = { armiesLeave: [LEAVE_MID.clone().add(v(7, 17, -12)), LEAVE_MID.clone().add(v(0, 0, -.5)), 44, LEAVE_MID.clone().add(v(7.4, 19, -12.6)), LEAVE_MID.clone().add(v(0, 0, .5)), 44] };
// ---- each shot's lens (CAMERA_SHOTS.md §15, §18, §21; the user, 2026-12-08, B-36): focused on the faces the shot is
// about (the front of the face at eye height, and the head's middle for its depth), stopped down until each is sharp
// (FACE_SOFT px of blur radius at 1080 lines) on every sampled frame of the shot, and both fixed for the whole shot: no
// breathing, and no painted blur (what stands behind softens only as far as the lens's own depth of field gives).
const FACE_SOFT = .6;
const headSize = actor => { const [w, h, d] = actor.spec?.head?.size ?? [.5, .63, .5]; return { h, d: d ?? w }; };
const faceFront = actor => { actor.updateMatrixWorld(true); const { h, d } = headSize(actor); return actor.head.localToWorld(v(0, h * .55, -d / 2)); };
const faceDepth = actor => { const { h } = headSize(actor); return actor.head.localToWorld(v(0, h * .55, 0)); };
const facesOf = (...actors) => () => actors.flatMap(actor => [faceFront(actor), faceDepth(actor)]);
const runners = () => [...piglins.map(faceFront), ...wolves.map(beastHead)];
const SUBJECTS = {
  chase: runners, snap: () => [faceFront(piglins[2]), beastHead(wolves[0])],
  squash: () => [beastHead(ravager), frog.head.getWorldPosition(v())],
  pancake: () => [frog.head.getWorldPosition(v()), frog.getWorldPosition(v())],
  florinBacks: facesOf(florin), teeter: facesOf(florin),
  splash: () => [...facesOf(florin)(), florin.position.clone()],
  snort: facesOf(selene), laughs: facesOf(selene, emperor, vesper), whoop: facesOf(emperor, vesper), vesperBows: facesOf(emperor, vesper),
  chest: () => [...facesOf(vesper, emperor)(), prize.position.clone()],
  ignis: facesOf(ignis), aaron: () => [...facesOf(aaron)(), beastHead(aaronWolf)], aaronClose: facesOf(aaron),
  vira: facesOf(vira, florin), climbOut: facesOf(florin), stillLaughing: facesOf(selene, emperor, vesper), bram: facesOf(bram),
};
const stopFor = (fov, d, z, soft) => Camera.blurAt(fov, 1, d, z) / soft; // the f-number at which this face blurs `soft` px
const fwdOf = c => c.look.clone().sub(c.pos).normalize();
// the shot's lens, once: the focus where the nearest and farthest subjects are equally soft on the shot's middle frame
// (a point in the world, or metres along the lens for a lens that travels with its subjects), the f-stop the largest
// any sampled frame asks for. Returns the lens and the worst face blur (px) at the start, middle and end, for BUILD.md.
function shotLens(name, camAt, at, end, { travelling = false, min = 1.4, max = 16 } = {}) {
  const ts = [0, .25, .5, .75, 1].map(u => lerp(at + 2 / FPS, end - 2 / FPS, u)), subjects = SUBJECTS[name];
  actions[name](ts[2]); const c0 = camAt(ts[2]), f0 = fwdOf(c0);
  const mid = Camera.fewSharp(c0, subjects(), { soft: FACE_SOFT, behind: 4, min, max });
  const d0 = mid.lens.focus, point = c0.pos.clone().addScaledVector(f0, d0);
  const depth = c => (travelling ? d0 : Math.max(.3, point.clone().sub(c.pos).dot(fwdOf(c))));
  let fstop = mid.lens.fstop;
  for (const t of ts) { actions[name](t); const c = camAt(t), fw = fwdOf(c);
    for (const q of subjects()) { const z = q.clone().sub(c.pos).dot(fw); if (z > .3) fstop = Math.max(fstop, stopFor(c.fov, depth(c), z, FACE_SOFT)); } }
  fstop = Math.min(max, Math.ceil(fstop * 10) / 10);
  const blur = [ts[0], ts[2], ts[4]].map(t => { actions[name](t); const c = camAt(t), fw = fwdOf(c);
    return [+t.toFixed(2), +Math.max(...subjects().map(q => Camera.blurAt(c.fov, fstop, depth(c), Math.max(.3, q.clone().sub(c.pos).dot(fw))))).toFixed(2)]; });
  return { lens: { fstop, focus: travelling ? +d0.toFixed(3) : point }, report: { fstop, focus: +d0.toFixed(2), blur } };
}
const LENS_REPORT = {};
const shots = SHOTS.map((shot, i) => {
  const end = SHOTS[i + 1]?.at ?? END;
  let move = CAMS[shot.name];
  if (!move) {
    const [pos, look, fov, endPos, endLook, endFov] = BIG[shot.name];
    move = Camera.flight([{ t: shot.at, pos: pos.toArray(), look: look.toArray(), fov }, { t: end, pos: endPos.toArray(), look: endLook.toArray(), fov: endFov }]);
  }
  let lens;
  if (!SUBJECTS[shot.name]) { const c = move((shot.at + end) / 2); lens = { fstop: 8, focus: c.look.clone() }; } // the big views: deep, fixed
  else if (move(shot.at).lens) LENS_REPORT[shot.name] = { rack: true, fstop: move(shot.at).lens.fstop }; // a rack focus carries its own lens
  else { const r = shotLens(shot.name, move, shot.at, end, { travelling: shot.name === 'chase' || shot.name === 'snap' }); lens = r.lens; LENS_REPORT[shot.name] = r.report; }
  return { ...shot, fastFocus: true, cam(t) {
    const c = move(t); return { ...c, lens: c.lens ?? { ...lens } };
  } };
});
// (B-63, 2026-12-09) Florin's splash: the game's (K.gameSplashes: src/waterSplashes.js's drops and ring), where his head, hips
// and legs go through the moat's surface (K.waterEntries: the game's waterEntry, each part's lowest point: his crown first on the fall)
const splash = K.gameSplashes(stage, [
  ...K.waterEntries(stage.world, { from: E.SPLASH - .6, to: E.SPLASH + .8, body: florin, lowest: true, pose: t => { florinScene(t); florin.updateMatrixWorld(true); } }),
  ...K.waterEntries(stage.world, { from: E.CLIMB, to: E.CLIMB + 2.6, body: florin, lowest: true, pose: t => { climbOut(t); florin.updateMatrixWorld(true); } })], { seed: 121 });
compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 112, ...MIX, ...opts });
await director.mount({
  shots, light() {}, directors: { citadel(t) { actions[regroup(t)](t); splash.at(t); } }, soundtrack, wavBase64,
  reset() {
    for (const a of [...prop, ...banners, prize]) a.visible = false;
    for (const { army } of ranks) army.hide();
    florin.userData.airborne = false;
    frog.rotation.set(0, 0, 0);
  },
  overlay(ink, t) { K.chapterCard(ink, t, { at: E.CARD, len: END - E.CARD + .32, fade: .27,
    en: 'VI · Again, and Again', zh: '六 · 一而再，再而三', band: [.06, .24] }); },
});

async function checkSolids({ from = 0, to = END, step = .1 } = {}) {
  const findings = [];
  for (let t = from; t <= to + 1e-6; t += step) {
    window.pilot.renderFrame(t);
    for (const actor of cast.filter(a => a.visible)) {
      const { x, y, z } = actor.position;
      for (const h of [.26, .76, 1.15]) {
        const xyz = [x, y + h, z].map(Math.floor);
        const id = stage.world.getVoxel(...xyz), block = BLOCK_DEFS[id];
        if (!id || block?.solid === false || block?.plant || id === BLOCKS.WATER) continue;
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
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), debug: { stage, splashes: splash.entries, ravagerDrop: DROP, frogX: FROG_XL, cm: CM, florinHeight: florin.height, lens: LENS_REPORT, framing: FRAMING }, checkSolids });
