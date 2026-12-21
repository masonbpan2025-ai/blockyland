import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { createMount, createRideHorse, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import * as K from './common.js';
import { laurelCrown } from '../../../brokenCastGemini4.js';
import { mixClip } from './sound.js';
import { makeSets, FLOOR } from './clip19/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip19/timeline.js';
import { MIX, makeSound } from './clip19/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 19 (VIII.1-VIII.4, "Ashes"), the speed process, 2026-12-08. Every moment is its skill's: the lenses camera-shots' (frameFor and shotKind('closeUp'), twoSharp,
// fewSharp, a pushIn on every hold, the big view from the summit), the faces facial-acting's (faceScript: Mordrek's horror, Maren's tears, Ignis's thought), the bodies
// body-acting's (route walks, a kneel, a living idle, the laurel set down and the fists raised by cineGesture), the hosts army-rush-battle's (instanced ranks, a column
// on a road), the riders horse-riding's (the game's horse on a route), the smoke and the scars magic-vfx's, the dawn the natural look.
const sets = await makeSets();
const { stage, scene, at, ground: GR } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const W = (x, z) => { const [wx, , wz] = at(x, 4, z); return [wx, wz]; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b), lerp = (a, b, k) => a + (b - a) * k;
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const SOUTH = PI, NORTH = 0;

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [bram, mordrek, maren, ilian, ignis, george, tusker, ...survivors] = await Promise.all([
  fig('bram', 'bram'), fig('mordrek', 'mordrek'), fig('maren', 'maren'), fig('emperorIlian', 'ilian'), fig('ignis', 'ignis'), fig('george', 'george'), fig('tusker', 'tusker'),
  ...[1, 2, 3, 4, 5].map(i => fig('guardSword', 'survivor' + i)),
]);
K.robeWalking(maren); // (guideline 16: a long dress walks by robeWalk)
for (const s of survivors) for (const o of Object.values(s.props)) if (o) o.visible = false; // (the survivors stand empty-handed)
const cast = [bram, mordrek, maren, ilian, ignis, george, tusker, ...survivors];
const story = { id: 'broken-blocks-1-clip19', title: '焦土', englishTitle: 'Ashes', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.laurel + 1.6, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q); // (the director reads a body's height from its pose keys)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, base = REST, energy = .06) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { mordrek: live(31, REST, .04), maren: live(32, REST, .025), ilian: live(33, REST, .02), ignis: live(34), george: live(35, REST, .04), tusker: live(36, REST, .04), surv: survivors.map((_, i) => live(40 + i, REST, .05)) };
const M = (x, z, yaw, y = GR(x, z)) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W(x, z)), yaw, y });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const ySm = (r, t, span = 1.2) => { let s = 0; for (let i = -4; i <= 4; i++) { const u = t + i * span / 8; s += Math.max(...[-.3, 0, .3].map(d => { const p = r.place(u + d); return GR(p.x, p.z); })); } return s / 9; };
const walkAct = (f, r, t, q) => { const w = r(t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: ySm(r, t) }, t, q); return w; };

// ================================================================== VIII.2 the three come in through the broken gate; Bram lies under the arch, Maren kneels by him
const TA = S.avenue + .1, TB = S.gate + .3;
const BRAM = M(28.4, 76.6, NORTH), MAR_AT = M(29.65, 75.4, PI / 2 + .1), MORD_AT = M(29.3, 81.2, yawTo([29.3, 81.2], [28.6, 76.4])), IL_AT = M(31.0, 82.2, yawTo([31.0, 82.2], [28.6, 76.4]));
const mordR = route(timed(TA, TB, [[29.6, 88.0], [29.4, 84.5], [29.3, 81.2]].map(p => W(...p))), { leg: mordrek });
const marR = route(timed(TA - .1, TB, [[29.4, 85.0], [29.5, 80.0], [29.65, 75.9]].map(p => W(...p))), { leg: maren });
const ilR = route(timed(TA + .15, TB, [[31.4, 89.0], [31.2, 85.5], [31.0, 82.2]].map(p => W(...p))), { leg: ilian });
const KNEEL_AT = E.KNEEL, kneelOf = (t, at0, k = .95) => k * ease(at0, at0 + .75, t);
function bramLies(t) { act(bram, { x: BRAM.x, z: BRAM.z, yaw: BRAM.yaw, y: BRAM.y + .12 }, t, { lie: 'front', armR: [2.95, .3], armL: [2.95, -.3], elbowR: 0, elbowL: 0, headPitch: .05, skid: true }); }
function arrivals(t, who = ['mordrek', 'maren', 'ilian']) {
  const arrived = t > TB;
  if (who.includes('mordrek')) { if (arrived) act(mordrek, MORD_AT, t, idle.mordrek(t)); else walkAct(mordrek, mordR, t, { ...idle.mordrek(t), lean: .06 }); }
  if (who.includes('maren')) {
    if (t < KNEEL_AT - .05) walkAct(maren, marR, t, { ...idle.maren(t), lean: .05 });
    else { const k = kneelOf(t, KNEEL_AT); act(maren, MAR_AT, t, { ...idle.maren(t), kneel: k, lean: .1 * k, spine: .06 * k, headPitch: -.3 * k }); }
  }
  if (who.includes('ilian')) { if (arrived) act(ilian, IL_AT, t, idle.ilian(t)); else walkAct(ilian, ilR, t, { ...idle.ilian(t), lean: .05 }); }
}

// ================================================================== VIII.3 the forum: Ilian kneels, Mordrek crowns him; Maren, Ignis, George and Tusker watch; the survivors cheer; the hosts in ranks
const IK = M(29.0, 8.7, NORTH), MK = M(30.9, 8.3, 0), MA = M(26.3, 9.4, 0), IG = M(23.7, 12.9, 0), GE = M(34.2, 12.9, 0), TU = M(35.9, 12.2, 0);
MK.yaw = yawTo([30.9, 8.3], [29.0, 8.7]); MA.yaw = yawTo([26.3, 9.4], [29.0, 8.7]); IG.yaw = yawTo([23.7, 12.9], [29.0, 8.7]); GE.yaw = yawTo([34.2, 12.9], [29.0, 8.7]); TU.yaw = yawTo([35.9, 12.2], [29.0, 8.7]);
const SURV = [[24.6, 14.6], [27.3, 15.5], [30.4, 14.8], [32.9, 15.4], [36.1, 14.2]].map(([x, z]) => M(x, z, yawTo([x, z], [34.5, 9.8])));
const crownTop = () => { ilian.updateMatrixWorld(true); return ilian.head.localToWorld(V(0, .625, 0)); }; // (B-58: the crown sits on the head's top, as the emperor's did on his)
const crownPt = () => crownTop().add(V(0, .08, 0));
const pM = G.perform(mordrek), pS = survivors.map(s => G.perform(s));
const CARRY = { arm: [.02, -.5, .5] };
G.hold(pM, S.hosts - .3, 'R', CARRY);
const LAUREL_T = E.LAUREL - .3, DOWN_T = LAUREL_T + 15 / FPS;
pM.add(LAUREL_T, G.putDown(mordrek, { side: 'R', at: crownPt, lean: .05, rest: true }));
const FIST = [.0, .35, .15, .55, .3];
survivors.forEach((s, i) => pS[i].add(E.CHEER + FIST[i], G.cheer(s, { side: i % 2 ? 'L' : 'R', pumps: 1, hold: 5 + 2 * i })));
// the sooted laurel (the cast's laurelCrown, the crown of clip 18): loose in Mordrek's hand until it is set down, then Ilian's own (emperorIlian's props.laurel, fixed to his head, in every shot after)
const laurel = laurelCrown(null, 0, { soot: true }); scene.add(laurel); laurel.visible = false; laurel.scale.setScalar(.88); // (.88: the head's scale, so it is the size it is on the head)
const wear = ilian.props.laurel, circlet = ilian.props.circlet; wear.userData.compact = false; circlet.userData.compact = false;
function placeLaurel(t) { // Mordrek carries it; it comes down onto the head and is Ilian's from DOWN_T
  mordrek.updateMatrixWorld(true);
  if (t >= DOWN_T) { laurel.visible = false; return; }
  laurel.visible = true;
  const hand = mordrek.handR.localToWorld(V(0, -.12, .05)), k = ease(DOWN_T - .22, DOWN_T, t);
  laurel.position.copy(hand).lerp(crownTop(), k); laurel.rotation.set(.5 * (1 - k), 0, .4 * (1 - k));
}
function forum(t, who) {
  const set = new Set(who);
  if (set.has('ilian')) act(ilian, IK, t, { ...idle.ilian(t), kneel: .95, lean: .12, spine: .05, headPitch: -.1 - .14 * ease(DOWN_T, DOWN_T + .6, t) });
  if (set.has('mordrek')) { const posed = pM.pose(t, MK, { ...idle.mordrek(t), y: MK.y }); act(mordrek, MK, t, posed); }
  if (set.has('maren')) act(maren, MA, t, idle.maren(t));
  if (set.has('ignis')) act(ignis, IG, t, idle.ignis(t));
  if (set.has('george')) act(george, GE, t, idle.george(t));
  if (set.has('tusker')) act(tusker, TU, t, idle.tusker(t));
  if (set.has('survivors')) survivors.forEach((s, i) => { const posed = pS[i].pose(t, SURV[i], { ...idle.surv[i](t), y: SURV[i].y }); act(s, SURV[i], t, posed); });
  if (set.has('mordrek') && set.has('ilian')) placeLaurel(t); else laurel.visible = false;
}
// the hosts: two ranks of 4 x 8 on either side of the avenue's mouth, standing in the forum's south (army-rush-battle's instanced, surfaced copies of polished figures)
const makeHost = async (id, anchor, seed) => {
  const template = await K.makeFigure(id, null, { faces: false, name: id }), cached = new Map(); // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
  template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
  for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
  poseFigure(template, {});
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 40, figures: [() => template], faceSets: EXPRESSIONS, weapon: null });
  for (const mesh of meshes) mesh.frustumCulled = false;
  const unit = makeUnit({ id: 'host' + seed, side: 'ally', rows: 4, cols: 8, anchor: W(...anchor), facing: [0, -1], spacing: 1.16, rowGap: 1.39, jitter: .1, seed });
  return { army, unit };
};
const hosts = await Promise.all([makeHost('qinCrossbow', [23.8, 20.0], 91), makeHost('jinWarden', [36.2, 20.0], 92)]);
function drawHosts(t, on) {
  for (const h of hosts) h.army.draw(on ? Camera.standing(h.unit, t, { y: 0 }).map(f => ({ ...f, y: GR(f.x, f.z), expr: 'stern' })) : []);
}

// ================================================================== VIII.4 the column: Ilian and Mordrek ride (the game's horses), Maren and a dozen men walk behind, on the east road
const ROAD = Camera.pathOf([[29.6, 44], [29.6, 76], [30.2, 82], [36, 87], [52, 89], [80, 89], [100, 89]].map(p => W(...p)));
const RY = GR(29.6, 60), TR0 = S.column - 1.0, TR1 = END + .8, S0 = 26, VEL = 2.0;
const sAt = (t, off = 0) => S0 + VEL * (t - TR0) - off;
const lane = (s, side) => { const p = ROAD.at(s), n = [-p.dir[1], p.dir[0]]; return [p.x + n[0] * side, p.z + n[1] * side]; };
const horseIlian = createRideHorse({ name: 'ilianHorse', coat: 'creamy' }), horseMordrek = createRideHorse({ name: 'mordrekHorse', coat: 'darkbrown' });
scene.add(horseIlian, horseMordrek);
const ridePose = a => keys => { a.visible = true; poseFigure(a, { stride: 0, phase: 0, ...keys }); };
const track = (beast, rider, off, side) => {
  const keys = []; for (let t = TR0; t <= TR1 + 1e-6; t += .5) { const [x, z] = lane(sAt(t, off), side); keys.push([t, x, z]); }
  const path = ridePath(keys, { horse: beast, groundAt: () => RY, yaw0: PI });
  return { beast, rider, path, rig: createMount(beast, rider, ridePose(rider)) };
};
const rides = [track(horseIlian, ilian, 0, .5), track(horseMordrek, mordrek, 3.6, -.8)];
const marchR = route(timed(TR0, TR1, Array.from({ length: 12 }, (_, i) => lane(sAt(TR0 + i * (TR1 - TR0) / 11, 6.6), 1.5)).map(p => p)), { leg: maren });
const footTpl = hosts[0], footUnit = makeUnit({ id: 'foot', side: 'ally', rows: 4, cols: 3, anchor: [0, 0], facing: [0, 1], spacing: 1.16, rowGap: 1.39, jitter: .12, seed: 93 });
function column(t, who = ['ilian', 'mordrek', 'maren', 'foot']) {
  horseIlian.visible = horseMordrek.visible = true;
  for (const r of rides) { const st = r.path.at(t); if (who.includes(r.rider === ilian ? 'ilian' : 'mordrek')) r.rig.ride(st, { path: r.path }); else r.beast.visible = false; }
  if (who.includes('maren')) { const w = marchR(t); act(maren, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: RY }, t, { ...idle.maren(t), lean: .05 }); }
  hosts[0].army.draw(who.includes('foot') ? Camera.marching(ROAD, footUnit, sAt(t, 9.0), t, { y: RY, speed: VEL, t0: TR0 }).map(f => ({ ...f, expr: 'stern' })) : []);
}

// ================================================================== faces (facial-acting: Mordrek's horror, Maren's tears, Ignis's thought, Ilian's bowed head, the survivors' thin cheer)
const actors = { mordrek, maren, ilian, ignis, george, tusker, s1: survivors[0], s2: survivors[1], s3: survivors[2], s4: survivors[3], s5: survivors[4] };
const CITY = () => P(29, 7, 60), RUINS_PT = () => P(36, 14, 10);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { mordrek: 'fear', maren: 'grief', ilian: 'grief', ignis: 'contempt', george: 'calm', tusker: 'calm', s1: 'grief', s2: 'grief', s3: 'grief', s4: 'grief', s5: 'grief' },
  beats: [
    { who: 'mordrek', t: S.avenue, emotion: 'resolve', amount: .5, look: () => P(29.4, 6, 70) },
    { who: 'maren', t: S.avenue, emotion: 'grief', amount: .55, look: () => P(28.4, 1, 76.3) },
    { who: 'ilian', t: S.avenue, emotion: 'grief', amount: .45, look: () => P(29.4, 4, 72) },
    { who: 'maren', t: KNEEL_AT, emotion: 'grief', amount: .9, look: () => P(29.4, 1, 76.3) },
    { who: 'mordrek', t: S.gate + .9, emotion: 'alarm', amount: .8, look: () => P(26, 8, 60) },
    { who: 'mordrek', t: S.horror, emotion: 'fear', amount: 1, look: () => P(27, 9, 66) },                     // his vengeance, seen: horror
    { who: 'mordrek', t: S.horror + .5, emotion: 'grief', amount: .55, look: () => P(33, 10, 62) },
    { who: 'ilian', t: S.hosts, emotion: 'grief', amount: .5, look: () => P(29, 1, 9) },
    { who: 'maren', t: S.hosts, emotion: 'grief', amount: .9, look: () => headOf(ilian) },
    { who: 'ignis', t: S.hosts, emotion: 'thinking', amount: .7, look: () => headOf(ilian) },
    { who: 'ignis', t: S.ignis + .5, emotion: 'contempt', amount: .55, look: () => headOf(ilian) },              // one who will owe us
    { who: 'george', t: S.hosts, emotion: 'calm', amount: .7, look: () => headOf(ilian) },
    { who: 'tusker', t: S.hosts, emotion: 'calm', amount: .6, look: () => headOf(ilian) },
    { who: 'mordrek', t: S.hosts, emotion: 'resolve', amount: .7, look: () => headOf(ilian) },
    { who: 'maren', t: S.maren + .6, emotion: 'grief', amount: 1, look: () => headOf(ilian) },
    { who: 'mordrek', t: E.LAUREL, emotion: 'calm', amount: .7, look: () => crownPt() },
    ...['s1', 's2', 's3', 's4', 's5'].map((n, i) => ({ who: n, t: E.CHEER + FIST[i] - .1, emotion: 'shout', amount: .5 + .06 * i, look: () => P(29, 4, 6) })),
    { who: 'ilian', t: S.column, emotion: 'resolve', amount: .5, look: () => P(30, 4, 92) },
    { who: 'mordrek', t: S.column, emotion: 'resolve', amount: .5, look: () => P(30, 4, 92) },
    { who: 'maren', t: S.column, emotion: 'grief', amount: .6, look: () => P(30, 4, 92) },
    { who: 'ilian', t: E.LOOK - .3, emotion: 'grief', amount: .6, look: () => P(30, 4, 92) },
    { who: 'ilian', t: E.LOOK, emotion: 'grief', amount: .8, look: () => P(29.6, 14, 30) },                      // the one look back: the head leads, the eyes follow
    { who: 'ilian', t: E.LOOK + 1.4, emotion: 'resolve', amount: .6, look: () => P(70, 4, 89) },
  ],
  lines: [],
});
const FACES = {
  avenue: ['mordrek', 'maren', 'ilian'], gate: ['mordrek', 'maren', 'ilian'], horror: ['mordrek'],
  hosts: ['mordrek', 'maren', 'ilian', 'ignis', 'george', 'tusker'], ignis: ['ignis'], maren: ['maren'], laurel: ['mordrek', 'ilian', 'maren'],
  cheer: ['s1', 's2', 's3', 's4', 's5'], column: ['ilian', 'mordrek', 'maren'], head: ['ilian', 'mordrek'], back: ['ilian', 'mordrek', 'maren'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const FORUM_ALL = ['ilian', 'mordrek', 'maren', 'ignis', 'george', 'tusker', 'survivors'];
function pose(name, t) {
  sets.flags.forEach((fl, i) => { fl.visible = !(name === 'column' && i >= 6); }); // (B-58: the banner at the avenue's mouth stood a few metres in front of the column's lens, a dark board across the picture)
  laurel.visible = false; wear.visible = t >= DOWN_T; circlet.visible = t < DOWN_T; // (he wears the crown from the frame it comes down, in every shot after)
  const inCity = !['dawn', 'smoke'].includes(name);
  sets.fx.update(t, stage.camera);
  horseIlian.visible = horseMordrek.visible = false;
  if (!inCity) { drawHosts(t, false); hosts[0].army.draw([]); return; }
  if (['avenue', 'gate', 'horror'].includes(name)) { bramLies(t); arrivals(t, name === 'horror' ? ['mordrek', 'maren', 'ilian'] : undefined); drawHosts(t, false); hosts[0].army.draw([]); }
  else if (['hosts', 'ignis', 'maren', 'laurel', 'cheer'].includes(name)) {
    forum(t, name === 'ignis' ? ['ignis', 'ilian', 'mordrek', 'maren'] : name === 'maren' ? ['maren', 'ilian', 'mordrek'] : name === 'cheer' ? ['survivors', 'maren', 'ignis'] : FORUM_ALL);
    drawHosts(t, true);
  } else { column(t, name === 'head' ? ['ilian', 'mordrek'] : ['ilian', 'mordrek', 'maren', 'foot']); hosts[1].army.draw([]); }
}
const summit = t => { pose(shotAt(t).name, t); };
const ruins = t => { const name = shotAt(t).name; pose(name, t); applyFaces(t, FACES[name] ?? []); };

// ================================================================== the lenses (camera-shots: the big view from the summit; a move on every hold; focus on the face or the few; the lens by the face's frameFor)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const faceCam = (fig, name, t0, o, from, fstop, rate = .05) => { let c = null; return (t, k) => { if (!c) { pose(name, t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); pose(name, t); applyFaces(t, FACES[name] ?? []); } return c(t, k); }; };
const gy = (x, z) => GR(x, z);
const CAMS = {
  // VIII.1 (the summit at the first grey: the basin's embers beside the lens, the pillar gone thin; then the city far below, smoking)
  dawn: fixed([-72.4, 47.3, -85.2], [-81.5, 46.9, -81.5], 40, .04, S.dawn),
  smoke: fixed([-74.0, 49.0, -79.0], [24, 14, 30], 34, .03, S.smoke),
  // the avenue's length, the banners blackened and still; the three come in at the end of the line
  avenue: fixed([29.5, gy(29.5, 61) + 1.8, 61], [29.5, gy(29.5, 78) + 1.6, 78], 42, .05, S.avenue),
  // under the arch: Bram, and Maren kneeling by him; Mordrek's face, the last thing seen
  gate: few(fixed([30.7, gy(30.7, 71.0) + 2.0, 71.0], [28.9, gy(29, 76.0) + .35, 76.0], 46, .04, S.gate), [() => headOf(maren), () => headOf(bram)]),
  horror: faceCam(mordrek, 'horror', S.horror + .4, { size: 1.9, side: 'front', height: 'chest' }, S.horror, 2.8, .05),
  // VIII.3 (the hosts' ranks from their flank, the kneeling boy small beyond; Ignis; Maren; the laurel set down; the survivors' fists)
  hosts: fixed([29.4, gy(29.4, 32) + 2.4, 32], [29.2, gy(29, 13) + 1.5, 13], 52, .04, S.hosts),
  ignis: faceCam(ignis, 'ignis', S.ignis + .8, { size: 1.15, side: 'front', height: 'chest' }, S.ignis, 3.6, .04),
  maren: faceCam(maren, 'maren', S.maren + .8, { size: 1.5, side: -40, height: 'chest' }, S.maren, 3.2, .04),
  laurel: twoSharp(fixed([33.6, gy(33.6, 12.8) + 1.6, 12.8], [29.5, gy(29.5, 8.5) + 1.5, 8.5], 40, .04, S.laurel), mordrek, ilian),
  cheer: few(fixed([38.4, gy(38.4, 9.4) + 1.5, 9.4], [29.2, gy(29, 14.8) + 1.8, 14.8], 46, .03, S.cheer), survivors),
  // VIII.4 (from above, the column leaving; tracked at the head, the boy who rides in front; from ahead, looking back at the smoke over the ruins)
  column: few(fixed([35.2, RY + 4.4, 62], [29.8, RY + 1.2, 71.5], 46, .04, S.column), [() => headOf(ilian), () => headOf(mordrek)]),
  head: sharpOn(pushIn(() => { const h = headOf(ilian); return { pos: h.clone().add(V(-2.1, -.3, 4.8)), look: h.clone().add(V(0, -.2, 0)), fov: 38 }; }, { from: S.head, rate: .03 }), ilian, 2.8),
  back: sharpOn(pushIn(() => ({ pos: P(40.5, RY + 1.5, 91.5), look: headOf(ilian).add(V(-2.4, 2.2, -1)), fov: 34 }), { from: S.back, rate: .03 }), ilian, 4),
};
const shots = SHOTS.map(shot => { const c = CAMS[shot.name]; return { ...shot, cam: (t, k) => { const o = c(t, k); return o.lens ? o : deep(o); } }; });

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 119, ...MIX, ...opts });
await director.mount({ shots, light: (site, t) => sets.light(site, t), directors: { summit, ruins }, soundtrack, wavBase64, reset() {} });
K.glareGuard(stage, { dawn: { exposure: 0.7, bloom: { threshold: 3 } }, ignis: { exposure: 0.7, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: dawn, ignis washed white by the Cinema bloom and the exposure; common.js glareGuard)
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, at, ground: GR, hosts, rides, laurel } });
