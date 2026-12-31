import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector, arrowCam } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, shotKind, snapZoom, rackFocus } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { impactCam } from '../../../cineCamera.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import { addSnowSkirt } from '../snowCloak.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F, GATE, RAM_HIT, RAM_PULL, ROOF_FIRES } from './clip24/sets.js';
import * as AR from '../../../cineArchery.js';
import { E, END, FPS, FRAMES, HITS, LINES, LABELS, S as SH, SHOTS, TAKE, FA_REL, sh } from './clip24/timeline.js';
import { MIX, makeSound } from './clip24/sound.js';
import { flashCast, flashScenes } from './clip01/flash.js';
import { makeSeen } from './clip22/seen.js';
import { placeAt2 } from '../sets.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 24 (V.1, "Since when does snow run?", Yan's Frost-Iron Keep), the speed process, 2026-12-12 (clips/INVENTIONS.md I24-1..). Winter dawn on the snowy wall: a half-asleep sentry (facial-acting S1, spotting a danger) sees the "snowdrifts" move
// (the white-cloaked Mountain Raiders, one template per kind in the crowd kit, one instanced army each), shrieks with his bow in his hands, and the mass breaks into a run at 5.8-6 m/s with ladders and episode 1's ram: THUD THUD THUD on the gate,
// the gate and the lens shudder on every hit (impactCam, felt). Fire arrows set the watchtower roof ablaze (episode 1's burningRoofs fire). Aaron races barefoot onto the wall, unrolls East-Hollow's crimson scroll and reads (arm moves: the
// story's, looked at through frames), the Chief laughs up from below and points his battle-axe at the wall under his tattered raid banner. Every move over the ground is walked (route()); arms at rest unless the story names them.
const sets = await makeSets();
const { stage, scene, at, groundY } = sets;
const { PI, sin, cos, min, max, exp, abs, floor, ceil } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI, NORTH = 0, WEST = PI / 2;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const fr = s => Math.round(s * FPS);
const hash = (i, k = 0) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v); };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [sentry, aaron, chief, raider, tPill, tVind] = await Promise.all([K.makeFigure('yanScout2', { name: 'sentry' }), K.makeFigure('aaronBarefoot', { name: 'aaron' }), K.makeFigure('raiderChief', { name: 'chief' }),
  copy('raiderVindicator0', () => EC.raiderVindicator(1), 'raider'), copy('raiderPillager0', () => EC.raiderPillager(1), 'tPill'), copy('raiderVindicator0', () => EC.raiderVindicator(0), 'tVind')]);
for (const f of [aaron]) for (const k of ['bow', 'sword', 'weapon', 'spear', 'shield']) if (f.props?.[k]) f.props[k].visible = false;       // (Aaron's hands hold the scroll: his bow put away)
for (const k of ['sword', 'weapon', 'spear', 'shield']) if (sentry.props?.[k]) sentry.props[k].visible = false;
if (!sentry.props?.bow) throw new Error('the sentry has no bow in his hands');
{ // the cast page's carry, the bow stood a little further forward (0.6 rad) so its upper limb clears his own forearm
  const arch = sentry.userData.archer, base = sentry.userData.castPose; base({ x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
  const keys = { armL: [sentry.armL.rotation.x, sentry.armL.rotation.z, sentry.armL.rotation.y], elbowL: sentry.foreL.rotation.x };
  sentry.userData.castPose = q => arch.carry({ ...q, ...keys }, { tilt: .35 }); }
{ let k = 0; chief.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && /cheek/.test(o.name)) o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); }); }      // (the cheeks stand 4 mm off the mouth's plane: no flicker at a distance)
// layers that lay flush (the outfits check): the sentry's and Aaron's mantle plates and the boot cuff, the Chief's wrist cuff, each class made a few millimetres bigger than the one under it, so no two faces share a plane
const apart = (fig, rules) => fig.traverse(o => { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, sz = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  for (const [want, extra, alt] of rules) if (want.every((w, i) => abs(w - sz[i]) < .004)) { const n = (apart.n = (apart.n ?? 0) + 1); o.scale.set(...sz.map((v, i) => (v + (alt && n % 2 ? (Array.isArray(alt) ? alt[i] : alt) : (Array.isArray(extra) ? extra[i] : extra))) / v)); break; } });
const MANTLE = [[[.58, .12, .58], .01], [[.06, .655, .58], .03], [[.58, .655, .06], .05], [[.07, .625, .07], .07]];
addSnowSkirt(tPill); addSnowSkirt(tVind);                       // (the crowd's longer white front: they read as snow from the wall)
apart(sentry, [...MANTLE, [[.25, .1, .29], [.03, .016, .016], [.03, .06, .06]]]); apart(aaron, [...MANTLE, [[.25, .1, .29], [.004, .016, .016], [.004, .06, .06]]]); apart(chief, [[[.22, .12, .22], .008]]);
const cast = [sentry, aaron, chief, raider];
// ---- the fire archers (B-21 follow-up, 2026-12-14, the lead: "a kit rank of 3-5 raider archers seen loosing"): four of the cast's pillagers, their crossbows put away, each given the archery kit's own bow, quiver and draw below
const FA = await Promise.all([0, 1, 2, 3].map(k => copy('raiderPillager0', () => EC.raiderPillager(k % 2), 'fa' + k)));
for (const f of FA) for (const k of ['crossbow', 'bow', 'sword', 'weapon', 'spear', 'shield', 'axe']) if (f.props?.[k]) f.props[k].visible = false;
cast.push(...FA);   // (the director puts its cast in the scene)
// ---- B-33 (2026-12-15, AUDIT.md §B ch-taunt p2): the toss flash's two, as clip 1 builds them (clip01/flash.js flashCast: Aaron at home, his bow put away, and a second Herald); the other six it
// makes (the hamlet's three, Vira and her two) are not put in the scene. Clip 1's Aaron is renamed, as clip 24's own Aaron is in the cast
const FC = await flashCast(); FC.aaron.name = 'aaronT';
cast.push(FC.aaron, FC.heraldB);
// ---- B-34 follow-up (2026-12-15, item 2): under "East-Hollow only sent a prayer scroll" Emperor Ilian in his wooden hall, his Herald at his shoulder: clip 22's own scene and lens (clip22/seen.js,
// only the hall: FACIAL_ACTING S6), as clip 25 flashes it (clip25.js:62-65); the hall raised in this world with the toss's ground (clip24/sets.js)
const REST0 = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const live0 = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = i(t); return rest; }; };
const seen = await makeSeen({ sets: { eastAt: sets.eastAt, luAt: (x, y, z) => placeAt2('luvale', [x, y, z]), dW: (x, z) => K.placeAt('qi', [x, 4, z]) },   /* (dW, luAt: the drill's and the road's paths, which seen.js lays whatever is filmed) */ scene, copy, act: (...a) => act(...a), headOf: f => headOf(f), handOf: (f, s) => handOf(f, s), live: live0, REST: REST0, times: { S: SH, E, drillBeat: () => [] }, only: ['hall'] });
cast.push(...seen.people);
const story = { id: 'broken-blocks-2-clip24', subsEndAtCut: true, title: '蓟', englishTitle: 'Since when does snow run?', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: E.HIT0 + .1, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const AXE_UP_ARM = { armR: [1.25, .3, 0], elbowR: .55 };
const CHIEF_CARRY = { armR: [.12, .5, 0], elbowR: .3 };                       // (the Chief's: held out at his right side, so the axe head stands clear of his face from the lens)
const AXE_CARRY = { armR: [.42, .1, 0], elbowR: 1.25 };                       // the axe carried at the hip with the forearm folded up, its butt clear of the snow (as the cast page carries it)
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });                        // (every head's roll kept within 10 degrees, this clip and the next: the rest poses' own roll, tilt and yaw taken out)
const idle = { sentry: live(91, { ...lvl(A.addPose(A.POSES.heroStand, { headPitch: .03, twist: .55 })), headYaw: -.55 }, .02), aaron: live(92, lvl(A.addPose(REST, { lean: .04 })), .02), chief: live(93, lvl(A.addPose(A.POSES.heroStand, CHIEF_CARRY)), .02), raider: live(94, lvl(A.addPose(REST, { lean: .08, ...AXE_CARRY })), .03) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
// ---- the toss flash (B-33): clip 1's scene whole (clip01/flash.js flashScenes: G.toss, G.catchIt, G.flight, its lens and its faces), on East-Hollow's yard (clip24/sets.js clears it), on clip 1's
// clock: the shot's first frame is .3 s before the decree leaves his hand, so the throw, the flight and the catch are all in its 1.1 s. No crowd of clip 1's is drawn (the raid's and Chu's are not made)
const NOCROWD = { draw() {} };
const FL = flashScenes({ cast: FC, crowds: { villagers: NOCROWD, raiders: NOCROWD, chu: NOCROWD }, act, P: (x, y, z) => V(...K.placeAt('eastPalace', [x, y, z])), F: 4, headOf, handOf, CARRY: [.02, -.5, .5], decree: sets.decree, scene: stage.scene });
const T1 = FL.m6.release - .3, t1 = t => T1 + (t - SH.toss);
const tossFace = faceScript({ cast: { aaronT: FC.aaron, heraldB: FC.heraldB }, duration: T1 + 4, opening: { aaronT: 'contempt', heraldB: 'resolve' },
  beats: FL.beats.filter(b => b.who === 'aaron' || b.who === 'heraldB').map(b => ({ ...b, who: b.who === 'aaron' ? 'aaronT' : b.who })) });
FL.shots.toss.pose(T1);   // (the two stand on the yard from the first frame, far from Yan)
const SENT = W2(94.4, -62.6), AARON_AT = W2(98.5, -61.6), CHIEF_XZ = [91.0, -53.8];
const chiefY = groundY(...CHIEF_XZ);

// ================================================================== the white mass: the crowd's slots, the ram's crew, the ladders' carriers (one template per kind, instanced; the raiders walk 1.5 m/s hunched until the shriek, then run 5.8-6.1 m/s)
const hashSpeed = i => ({ vw: .72 + .26 * hash(i, 3), vr: 5.6 + .4 * hash(i, 4) });
const travel = (t, { vw, vr }) => vw * min(t, E.RUN) + vr * max(0, t - E.RUN);
const NCROWD = 120;
const slot = i => { const col = i % 12, row = floor(i / 12); let x = 80.5 + col * 2.5 + (hash(i, 1) - .5) * .8; const zEnd = -50 + row * 1.6 + (hash(i, 2) - .5) * .6;
  if (zEnd < -38 && x > 93.1 && x < 103.0) x += x < 98 ? -5.2 : 5.2;
  if (zEnd < -44 && x > 88.4 && x <= 93.1) x -= 5.0;   // (the ram's lane and the close lens's lane stay clear)
  return { x, zEnd, D: 23 + hash(i, 5) * 7 + row * .7, sp: hashSpeed(i) }; };
const SLOTS = Array.from({ length: NCROWD }, (_, i) => slot(i));
const D_RAM = 46.45, SP_RAM = { vw: .85, vr: 5.9 };                       // the ram: arrives with its head on the oak at 19.6
const LADS = [86.4, 87.9, 89.5], ZB = -56.4;   // (B-21 skills round: the ladders 0.4-1.5 m west, out of ct2's line to the Chief as its truck carries the lens west; clip24/sets.js the same)                                 // three ladders against the wall's west run (the tower's and the gate's stretches have none)
const itemAt = (x, z, yaw, t, sp, o = {}) => ({ x: x + OX, y: groundY(x, z), z: z + OZ, yaw, ...o });
function crowdLists(t) {
  const a = [], b = [], grow = sm(E.RUN - .2, E.RUN + .6, t), settle = sm(E.HIT0 + 3, E.HIT0 + 4.5, t);
  // creeping they are low humps (trunk bent, shorter), rising into a run at the shriek; a settled one acts: axes swing, crossbows loose up at the wall, fists shake
  // (B-42, 2026-12-16, the user: "a bunch of raiders on the ladder not moving. Just don't show them." Nobody readable stands frozen: the ladders' men act as the settled mass does once they stand
//  (waiting at the foot, or at the ladder's top), every settled raider acts (a quarter of the crossbowmen had attack 0: they stood still), the ram's crew leans with the trunk's swing,
//  and in `fin` the ladders' men are not drawn at all, from its first frame: their ladders stay)
  const put = (i, list, k, x, z, moving, extra = {}) => { const run = t >= E.RUN, ph = i * 1.7 + (extra.tr ?? 0) * 3.3, act = !moving && (i < 200 || i >= 300);
    list.push({ ...itemAt(x, z, NORTH, t), phase: ph, stride: moving ? (run ? 1 : .35) : 0, lean: moving ? .62 - .42 * grow : (i % 3) * .02, tall: (moving ? .8 + .23 * grow : 1.03) * (1 + .03 * hash(i, 6)), key: k, template: 0, expr: moving && !run ? 'stern' : 'fierce',
      ...(act && list === a ? { armR: 1.9 + .35 * sin(t * 7.2 + i * 2.1) } : {}), ...(act && list === b ? { attack: (t * (i % 4 ? .85 : .55) + hash(i, 8) * 3) % 1 } : {}), ...extra }); };
  SLOTS.forEach((s, i) => { const tr = travel(t, s.sp), moving = tr < s.D - .01, z = s.zEnd + s.D - min(tr, s.D); put(i, i % 2 ? a : b, 'c' + i, s.x, z, moving, { tr }); });
  // the ram's crew (four down the west side, four pushing at the rear) and the ladders' men: two to a ladder carry it, raise it, and climb
  const trR = travel(t, SP_RAM), movR = trR < D_RAM - .01, zr = RAM_HIT + max(0, D_RAM - trR), zb = ZB + max(0, D_RAM - trR);
  for (let j = 0; j < 8; j++) { const side = j < 4, x = side ? GATE.x - 2.15 : GATE.x + (j % 2 ? .75 : -.75), z = side ? zr + [.2, 1.5, 2.8, 4.1][j] : zr + 4.0 + (j > 5 ? 1.3 : 0); put(200 + j, j % 2 ? a : b, 'cr' + j, x, z, movR, { lean: movR ? .22 : .36 - .4 * pullAt(t), tr: trR }); }   // (B-42: back as they haul the trunk, forward with its swing to the hit)
  LADS.forEach((lx, li) => [0, 1].forEach(j => {
    if (t >= SH.fin - 1e-6) return;   // (B-42: not in `fin`, the user's note)
    const carry = [lx + (j ? .5 : -.5), zb + (j ? 7.8 : 1.0)], foot = [lx + (j ? .45 : 0), zb + (j ? 1.0 : .3)], tStart = 22.0 + li * .35 + j * 1.5;
    const w = sm(j ? 20.9 : 21.2, j ? 22.6 : 22.0, t), s = max(0, min(j ? 5.6 : 7.2, (t - tStart) * .85)), climbing = t > tStart && s < (j ? 5.6 : 7.2) - 1e-6, up = t > tStart;
    let x = carry[0] + (foot[0] - carry[0]) * w, z = carry[1] + (foot[1] - carry[1]) * w, y = null;
    if (up) { x = lx + (j ? .2 : 0); z = zb - .407 * s + .274 + (j ? .55 : 0); y = groundY(lx, zb) + .914 * s; }
    put(300 + li * 2 + j, (li + j) % 2 ? a : b, 'ld' + li + j, x, z, movR || (w > 0 && w < 1) || climbing, { lean: up ? .02 : .08, tr: up ? s * .9 : trR, stride: up ? (climbing ? .55 : 0) : (movR || (w > 0 && w < 1) ? .8 : 0), ...(y === null ? {} : { y }), ...(!up && !movR ? { tall: 1.03 } : {}) });
  }));
  return [a, b];
}
const armyOf = async (template, n, weapon = null) => {
  const cached = new Map();
  for (const k of ['shield', 'sword', 'spear', 'bow']) if (template.props?.[k]) template.props[k].visible = false;
  template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .85; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
  { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (abs(bb.max.z - bb.min.z) < 1e-4 && bb.max.y - bb.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }
  { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
  poseFigure(template, {});
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: [() => template], weapon });
  for (const mesh of meshes) mesh.frustumCulled = false;
  return army;
};
const armyP = await armyOf(tPill, 90), armyV = await armyOf(tVind, 90);

// ================================================================== where they stand and walk (Yan's coordinates; the walk is y 12; the gate's face is z -60)
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
const wA = route([rt(0, 104.2, -61.6, { yaw: WEST }), rt(E.AARON0, 104.2, -61.6, { yaw: WEST }), rt(E.AARON0 + 1.15, 98.5, -61.6, { yaw: WEST }), rt(E.AARON0 + 1.55, 98.5, -61.6, { yaw: SOUTH }), rt(END, 98.5, -61.6, { yaw: SOUTH })], { leg: aaron });
const wR = route([rt(0, 99.7, 3, { yaw: NORTH }), rt(E.RUN, 99.7, -8, { yaw: NORTH }), rt(22.0, 99.7, -54.0, { yaw: NORTH }), rt(22.5, 99.7, -55.1, { yaw: NORTH }), rt(END, 99.7, -55.1, { yaw: NORTH })], { leg: raider });   // he creeps to the shriek, then runs past the close lens to the wall's foot
// Aaron's scroll: both hands come up on the rolled scroll as he stops, part on "Thoughts and prayers" and hold it open to the end of aa-read, then let it down
const fAA = E.AARON0 + 1.6, pA = G.perform(aaron);
const hand = (side, spread, lift = 0) => P(98.5 + (side === 'L' ? 1 : -1) * spread, F + 1.18 + lift, -61.6 + .34);          // facing south his left is +x
const tU = E.UNROLL, tDown = E.AR + TAKE.read + .45;
pA.add(fAA, { L: [{ f: 0, rest: true }, { f: 12, world: hand('L', .07), ease: 'inout', bow: .05, elbow: 'out' }, { f: fr(tU - fAA), world: hand('L', .07), drag: 0 }, { f: fr(tU - fAA + .55), world: hand('L', .27), ease: 'inout', bow: .03 }, { f: fr(tDown - fAA), world: hand('L', .27), drag: 0 }, { f: fr(tDown - fAA + .6), rest: true, ease: 'inout', bow: .06 }],
  R: [{ f: 0, rest: true }, { f: 12, world: hand('R', .07), ease: 'inout', bow: .05, elbow: 'out' }, { f: fr(tU - fAA), world: hand('R', .07), drag: 0 }, { f: fr(tU - fAA + .55), world: hand('R', .27), ease: 'inout', bow: .03 }, { f: fr(tDown - fAA), world: hand('R', .27), drag: 0 }, { f: fr(tDown - fAA + .6), rest: true, ease: 'inout', bow: .06 }],
  body: [{ f: -4, v: {} }, { f: 12, v: { lean: .05, headPitch: .12 }, ease: 'inout' }, { f: fr(tDown - fAA), v: { lean: .04, headPitch: .12 } }, { f: fr(tDown - fAA + .6), v: {}, ease: 'inout' }], marks: {}, frames: fr(tDown - fAA + .6) });
// the Chief's axe up at the wall (the story's "gesturing with his battle-axe up at Yan's wall"): his right fist raises the axe toward Aaron on "Marching? Ha!", holds it there through the taunt, lowers it as the laugh ends
const tC = E.CT + 2.6, tCend = E.CT + 12.6;
// the Chief's axe up at the wall (the story's "gesturing with his battle-axe up at Yan's wall"): his right arm lifts the axe, still carried upright with its edge forward, toward Aaron on "Marching? Ha!", shakes with his laugh, holds it through the taunt, and lowers it at the end
const CHIEF_UP = (new URLSearchParams(location.search).get('chiefup') || '.9,0,1.2').split(',').map(Number);   // (the Chief's raised arm [x, y, z]; ?chiefup= to try one)
// (B-21 skills round, 2026-12-14: the army-rush test's orderMan, armyRushBattleFilm.js:594-604, copied whole; the Chief's call there is orderMan(chief, at, { seed: 7, axe: true }), line 609: the axe low a breath
// before, then straight up over his head with its broad face to the front, in 6 frames; here its hold, an option of orderMan's own, runs through the taunt to where the old raise came down (tCend), and the arm gives with the breath)
function orderMan(fig, at, { side = 'R', seed = 1, axe = false, hold = 13, keep = false, out = .08 } = {}) {
  // (B-33, the scout 2026-12-15: before the raise the axe hung at rest with its head 3 cm in the snow (46.17 s): the Chief's own carry, CHIEF_CARRY (the axe held out at his right side), is his rest)
  const P = A.posesFor(fig), stand = A.idle(seed, { base: axe ? A.addPose(P.heroStand, CHIEF_CARRY) : P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: side });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side, toward: [out, 1, .12], extend: 1, blade: axe ? [.05, 1, .3] : 'arm', ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const low = { ...P.commandSlouch, ...A.reach(fig, P.commandSlouch, { side, toward: [.2, -1, .3], extend: .95, blade: axe ? [.2, -.3, .9] : [.3, -.4, .85], ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const down = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side, toward: [.35, -1, .25], extend: .97, blade: axe ? [.2, -.3, .9] : [.4, -.35, .85] }) };
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: axe ? 16 : 8, top: 2, strike: axe ? 6 : 3, hold, settle: 18, over: .04, then: keep ? up : down, show: false, give: .15 }] });
}
const chiefOrder = orderMan(chief, tC + .55, { seed: 7, axe: true, hold: fr(tCend - tC - .55) });

// ---- the fire archers' rank (ARCHERY S3 as allianceRushActsC.js:99-118 builds it: cineArchery.createArcher on each, side-on in the kit's stance (archeryMoves.js:33), each loosing at his own moment
// (AR.rankOrder), AR.solveShots; MAGIC_VFX S14's fire volley). Every arrow lands in one of the roof's fire sites as it catches (B-06), on a 1.18-1.36 s lob (the test's own `time`); a small flame rides each arrow's head (I24-4's flame). They stand in the ram's lane behind its crew, seen from rm1 on; the 22 hand-made arcs are no longer drawn
// (first frames: the lens east of them saw their backs: side-on to the roof (south-east of them) their chests look west-south-west. The test's lens, on the bow-arm side 60 degrees off the aim:
//  from their centre (97.5, -45.25) along (-.58, -.82), 5.2 m; their line laid across it, 1.5 m apart along (.82, -.58))
const FA_C = [97.5, -45.25], FA_AT = [-2.25, -.75, .75, 2.25].map(s => [FA_C[0] + .82 * s, FA_C[1] - .58 * s]);   // hall x, z
const FA_FIRE = [0, 1, 2, 3];   // each archer's roof site (ROOF_FIRES): his arrow lands as that site catches (sets.roofFire lights site i at IGNITE + .12 i), and the fire spreads to the rest
const FA_ORD = [AR.rankOrder(4, { order: E.VOLLEY - .25, react: [.2, .5], seed: 11 })];   // (one volley: the kit needs 2.2 s between a man's releases, and the roof has caught by then)
FA_ORD.forEach((o, v) => o.forEach((r, i) => { if (abs(r.release - FA_REL[v][i]) > .002) throw new Error(`clip 24: archer ${i}'s release ${r.release} (volley ${v + 1}) is not timeline FA_REL's, which the sound uses`); }));
const faSide = (from, to) => Math.atan2(to[1] - from[1], -(to[0] - from[0]));      // (allianceRushActsC.js:24's sideOn: the bow hand, the left, toward the target)
const FA_STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };   // (archeryMoves.js:33)
const faKit = FA.map((fig, i) => {
  const k = { fig, t: 0 }, [hx, hz] = FA_AT[i], w = W2(hx, hz), gy = groundY(hx, hz), tgt = [FA_FIRE[i]].map(j => { const [x, y, z] = ROOF_FIRES[j]; return at(x, y + .2, z); });
  k.archer = AR.createArcher(fig, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run, back, y: gy }, k.t, rest); } });
  const R0 = A.resolve(fig, { x: w.x, z: w.z, yaw: faSide([w.x, w.z], [tgt[0][0], tgt[0][2]]), y: gy }, FA_STANCE);
  k.body = s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: gy, lean: .012 * sin(s * 1.7 + i), tilt: .012 * sin(s * 1.3 + i * 2.1), spine: -.012 * sin(s * 2.3 + i * 3.3) });
  k.seq = k.archer.shots([{ release: FA_ORD[0][i].release, time: E.IGNITE + .12 * FA_FIRE[i] - FA_ORD[0][i].release, target: tgt[0], beats: { ...FA_ORD[0][i].beats }, bodyAt: k.body, sink: .1, then: 'lower', name: `fire archer ${i}` }]);
  return k;
});
AR.solveShots(faKit.map(k => k.seq));
{ // the flame on each arrow's head (the kit's arrow points along its -Z: cineArchery placeArrow): two crossed planes, additive, as I24-4's
  const mat = new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), geo = new T.PlaneGeometry(.13, .32);
  for (const k of faKit) for (const sh of k.seq.list) if (sh.mesh) { const fl = new T.Group(); fl.name = 'arrow flame'; for (const r of [0, PI / 2]) { const m = new T.Mesh(geo, mat); m.rotation.set(PI / 2, r, 0); fl.add(m); } fl.position.set(0, 0, -.3); sh.mesh.add(fl); sh.flame = fl; }
}
function archersAt(t) {
  for (const k of faKit) {
    const on = t >= SH.rm1 - 1e-6; k.fig.visible = on;
    if (!on) { for (const sh of k.seq.list) { if (sh.mesh) sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } continue; }
    k.t = t; k.seq.at(t, k.body(t));
    for (const sh of k.seq.list) if (sh.flame) sh.flame.scale.set(1 + .12 * sin(t * 23 + sh.release), 1 + .18 * sin(t * 17 + sh.release * 3), 1);
  }
}

// ================================================================== bodies, props
const hitK = t => { let k = -1; for (let i = 0; i < HITS.length; i++) if (HITS[i] <= t + 1e-6) k = i; return k; };
const sinceHit = t => { const k = hitK(t); return k < 0 ? 99 : t - HITS[k]; };
const flinch = t => { const d = sinceHit(t); return d > 1 ? 0 : exp(-d * 6) * abs(sin(d * 21)); };
function bodies(t) {
  // the sentry: asleep on his feet, the head heavy; at "Huh." it comes up; the lean forward to peer; the shriek; and a flinch at every hit
  const droop = .34 * (1 - sm(4.4, 5.4, t)) + .06, peer = sm(7.0, 8.0, t) * (1 - sm(13.0, 13.4, t)), shout = sm(13.3, 13.6, t);
  const sq = { ...idle.sentry(t), y: F }; sq.headPitch = (sq.headPitch ?? 0) + droop * (t < 12.3 ? 1 : .2) - .1 * shout; sq.lean = (sq.lean ?? 0) + .1 * peer - .05 * shout + .05 * flinch(t) * (t > E.HIT0 ? 1 : 0);
  sentry.visible = true; sentry.userData.castPose({ x: SENT.x, z: SENT.z, yaw: SOUTH, phase: 0, stride: 0, y: F, breathe: t, ...sq });                 // the archery kit's carry: the pose and the bow in his left hand, as on the cast page
  const wa = wA(t);
  act(aaron, { x: wa.x, z: wa.z, yaw: wa.yaw, phase: wa.phase ?? 0, stride: wa.stride ?? 0, run: wa.run, y: F }, t, pA.pose(t, { x: wa.x, z: wa.z, yaw: wa.yaw }, { ...idle.aaron(t), y: F }));
    { const r = A.resolve(chief, { x: CHIEF_XZ[0] + OX, z: CHIEF_XZ[1] + OZ, yaw: NORTH, y: chiefY }, chiefOrder(t)); act(chief, { x: r.x, z: r.z, yaw: r.yaw, y: chiefY }, t, { ...r.q, y: chiefY }); }   // (the army-rush test's play(), line 591)
  aaron.visible = t > E.AARON0 - .2;
  const wr = wR(t), moving = t < 22.5, ru = idle.raider(t), up = sm(20.2, 20.9, t) * (1 - sm(24.0, 24.6, t)), gy = groundY(wr.x - OX, wr.z - OZ);
  act(raider, { x: wr.x, z: wr.z, yaw: wr.yaw, phase: wr.phase ?? 0, stride: wr.stride ?? 0, run: wr.run, y: gy }, t, { ...ru, lean: moving ? (t < E.RUN ? .62 : .2) : .06, armR: [AXE_CARRY.armR[0] + (AXE_UP_ARM.armR[0] - AXE_CARRY.armR[0]) * up, AXE_CARRY.armR[1] + (AXE_UP_ARM.armR[1] - AXE_CARRY.armR[1]) * up, 0], elbowR: AXE_CARRY.elbowR + (AXE_UP_ARM.elbowR - AXE_CARRY.elbowR) * up, y: gy });
  thingsAt(t);
}
const rollTravel = t => travel(t, SP_RAM);
function pullAt(t) { if (t < E.HIT0) return 0; const k = ceil((t - E.HIT0) / E.GAP - 1e-9), Hk = E.HIT0 + k * E.GAP, u = Hk - t; if (k === 0) return 0; return u >= .45 ? sm(E.GAP, .45, u) : (u / .45) ** 2; }
function thingsAt(t) {
  const trR = rollTravel(t), zr = RAM_HIT + max(0, D_RAM - trR), p = pullAt(t);
  sets.ram.frame.position.set(...at(GATE.x, groundY(GATE.x, zr), zr)); sets.ram.trunk.position.z = RAM_PULL * p;
  sets.ram.wheels.forEach(w => { w.children[0].rotation.x = -min(trR, D_RAM) / .62; });
  // the gate shudders on each hit, and the whole wall's banner sways
  const d = sinceHit(t), shake = d < 1 ? .05 * exp(-d * 6) * sin(d * 34) * (hitK(t) < 3 ? 1.5 : 1) : 0;
  sets.gate.userData.leaves[0].rotation.y = -shake; sets.gate.userData.leaves[1].rotation.y = shake; sets.gate.position.z = at(0, 0, GATE.z)[2] + shake * .3;
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  // the ladders: carried lying along the line of march, raised against the wall on arrival (19.9 to 21.6)
  sets.ladders.forEach((L, i) => { L.visible = t >= 13.0; const zb = ZB + max(0, D_RAM - trR), k = sm(19.9 + i * .12, 21.6 + i * .12, t); L.position.set(...at(L.userData.x, groundY(L.userData.x, zb) + .9 * (1 - k) + .12, zb)); L.rotation.x = -k * 114 * PI / 180; });
  archersAt(t); sets.boltAt(t); sets.dustAt(t); sets.roofFire.update(t, E.IGNITE);   // (B-21 follow-up: the kit archers' arrows; the 22 hand-made arcs, sets.arrowAt, no longer drawn)
  // Aaron's scroll: in his right fist as he runs; between his hands as he reads
  const sc = sets.scroll, held = t >= fAA + .2 && t <= tDown + .6, u = sm(tU, tU + .55, t) * (1 - sm(tDown + .1, tDown + .7, t)), w = .1 + .5 * u;
  aaron.updateMatrixWorld(true); const pl = handOf(aaron, 'L'), pr = handOf(aaron, 'R'), mid = held ? pl.clone().add(pr).multiplyScalar(.5) : pr;
  sc.visible = aaron.visible; sc.position.copy(mid); sc.rotation.y = held ? PI / 2 : aaron.rotation.y + PI / 2; sets.sheet.scale.z = w; sets.rods[0].position.z = -w / 2; sets.rods[1].position.z = w / 2;
  const [la, lb] = crowdLists(t); armyP.draw(t >= 0 ? la : []); armyV.draw(lb);
}

// ================================================================== faces (the sentry's S1: half asleep, then spotting a danger; Aaron's flat disbelief; the Chief's laugh; the raider's roar)
const actors = { sentry, aaron, chief, raider, ...seen.actors };
const toHills = () => P(96, 5, -20), toWall = () => headOf(chief), toScroll = () => P(98.5, F + 1.15, -61.3), toAaron = () => headOf(aaron), toRaid = () => P(96.5, 5, -40), toGate = () => P(96.5, 6, -59);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { sentry: 'groggy', aaron: 'neutral', chief: 'contempt', raider: 'fury' },
  beats: [
    ...seen.beats,
    { who: 'sentry', t: .1, emotion: 'groggy', amount: .7, look: toHills },
    { who: 'sentry', t: 1.4, emotion: 'asleep', amount: .45, look: toHills },
    { who: 'sentry', t: 3.4, emotion: 'groggy', amount: .85, look: toHills },
    { who: 'sentry', t: 4.6, emotion: 'surprise', amount: .35, look: toHills },
    { who: 'sentry', t: 6.0, emotion: 'alarm', amount: .4, look: toHills },
    { who: 'sentry', t: 7.7, emotion: 'fear', amount: .6, look: toRaid },
    { who: 'sentry', t: 9.4, emotion: 'alarm', amount: .85, look: toRaid },
    { who: 'sentry', t: 13.2, emotion: 'shout', amount: .95, look: toRaid },
    { who: 'sentry', t: 17.0, emotion: 'fear', amount: .9, look: toGate },
    { who: 'sentry', t: 22.5, emotion: 'alarm', amount: .7, look: toAaron },
    { who: 'aaron', t: .1, emotion: 'neutral', amount: .3, look: toGate },
    { who: 'aaron', t: E.AARON0, emotion: 'alarm', amount: .55, look: toGate },
    { who: 'aaron', t: sh(24.5), emotion: 'doubt', amount: .55, look: toScroll },
    { who: 'aaron', t: sh(27.0), emotion: 'doubt', amount: .8, look: toScroll },
    { who: 'aaron', t: sh(31.0), emotion: 'contempt', amount: .55, look: toScroll },
    { who: 'aaron', t: sh(33.0), emotion: 'fury', amount: .8, look: toGate },
    { who: 'aaron', t: sh(36.0), emotion: 'fear', amount: .55, look: toRaid },
    { who: 'aaron', t: sh(39.0), emotion: 'shout', amount: .75, look: toGate },
    { who: 'aaron', t: sh(43.0), emotion: 'fury', amount: .65, look: toWall },
    { who: 'aaron', t: sh(49.0), emotion: 'fear', amount: .45, look: toWall },
    { who: 'chief', t: .1, emotion: 'contempt', amount: .5, look: toAaron },
    { who: 'chief', t: sh(42.0), emotion: 'contempt', amount: .7, look: toAaron },
    { who: 'chief', t: sh(44.4), emotion: 'joy', amount: .85, look: toAaron },
    { who: 'chief', t: sh(49.0), emotion: 'joy', amount: .7, look: toAaron },
    { who: 'chief', t: sh(55.0), emotion: 'contempt', amount: .75, look: toAaron },
    { who: 'raider', t: .1, emotion: 'fury', amount: .45, look: toGate },
    { who: 'raider', t: 14.0, emotion: 'fury', amount: .8, look: toGate },
    { who: 'raider', t: 21.0, emotion: 'shout', amount: .95, look: () => P(100.5, 5.5, -59.1) },
    { who: 'raider', t: 22.6, emotion: 'fury', amount: .85, look: toAaron },
  ],
  lines: [{ ...LINES[0], to: 'sentry', emotion: 'groggy', amount: .6, after: 'alarm' }, { ...LINES[1], to: 'aaron', emotion: 'shout', amount: .95, after: 'fear' }, { ...LINES[2], to: 'chief', emotion: 'doubt', amount: .6, after: 'doubt' },
    { ...LINES[3], to: 'chief', emotion: 'shout', amount: .8, after: 'fury' }, { ...LINES[4], to: 'aaron', emotion: 'joy', amount: .9, after: 'contempt' }] });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, ['sentry', 'aaron', 'chief', 'raider']])); FACES.emp = seen.faces.emp;
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { yan: t => { const n = shotAt(t).name; seen.all(t, 'yan'); bodies(t); applyFaces(t, FACES[n] ?? []); sets.light('yan'); },
  toss: t => { const u = t1(t); FL.shots.toss.pose(u); for (const f of [FC.aaron, FC.heraldB]) f.updateMatrixWorld(true); tossFace.apply(u, ['aaronT', 'heraldB'], { headShare: .22 }); sets.light('toss'); },
  hall: t => { seen.all(t, 'hall'); applyFaces(t, FACES.emp); sets.light('hall'); } };

// ================================================================== the lenses (a move on every hold; focus on the face; fixed where the shot is the wall or the mass)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
// (B-21 skills round, 2026-12-14: clip 12's lens kit, clip12.js:337-344, B-36: the faces framed by cineShots' frameFor, focused by the crowd kit's fewSharp on the heads the shot is about, no focus typed by hand)
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0); let f; try { f = frameFor(subject, o); } catch (e) { throw new Error(`${subject.name}@${t0}: ${e.message}`); } return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const faceCam = (fig, t0, o, from, _fstop, rate = .03) => few(framedAt(t0, fig, { ...shotKind('closeUp'), ...o }, b => pushIn(b, { from, rate })), () => [headOf(fig)], { behind: 3 });
const hd = (...fs) => () => fs.map(headOf);
const RAMHEAD = [GATE.x, 5.4, GATE.z];
const IMPACTS = HITS.map((t, i) => ({ t, at: [...P(...RAMHEAD).toArray()], dir: [0, 0, -1], weight: i < 3 ? 3 : 1.6, felt: true, shake: i < 3 ? .3 : .16 }));
const inShot = (name, cam) => { if (name === 'toss') return cam; const s = SHOTS.find(x => x.name === name), imp = IMPACTS.filter(i => i.t >= s.at - .05 && i.t <= s.at + s.frames / FPS + 1.1); return imp.length ? impactCam(cam, imp) : cam; };
// fol (B-28, 2026-12-14): CAMERA S21 follow (cameraShotsAttack.js:357-359, claudeDirector arrowCam, mode 'side', 3.1 m off, .3 up, fov 46) on the first archer's fire arrow, as MAGIC_VFX S7 follows the
// fire thrown: beside it at its speed and height, on its left (the side away from the tower, the wall and the snowfield streaming past below), the roof coming up as it lands on IGNITE in the ridge's west end;
// there the lens stops with it and goes in 22% over 4 frames, rolled 5 degrees, as the thatch catches (S8's landing: the roof's fire, sets.roofFire, from that frame)
const FOL = () => { const s = faKit[0].seq.list[0]; if (!s.flight) bodies(SH.fol); return s.flight; };
const folAt = t => { const fl = FOL(); return fl.at(min(t, fl.hit - .25 / FPS)).pos.clone(); };
const folDir = t => { const fl = FOL(), s = min(t, fl.hit - 1 / FPS), d = fl.at(s + .5 / FPS).pos.clone().sub(fl.at(s - .5 / FPS).pos); d.y *= .25; return d; };
// (B-28 frames, 19:35: beside the arrow, on either side, the lens went through the gatehouse's and the tower's wooden roofs (23.9-24.3 all wood); arrowCam's other mode, 'pov', rides 3.5 m behind it and 0.9 m over
//  its own path, the air it has just flown through: the roof comes up ahead in the last frames, and the lens turns onto the landing as the thatch catches)
// (B-28 fix, the lead 2026-12-14: "the follow must keep the arrow in the picture the whole way, as CAMERA S21 follow does: the arrow in the middle third, the target ahead"; at 3.5 m back and 0.9 m up the gatehouse's
//  roof filled the picture 23.8-24.4): higher and further back (FOLP: back, up), looking at a point ahead of the arrow and below its line (ahead, drop), so the arrow sits in the middle third with the roof ahead of
//  it; window.__fol overrides FOLP for the probe (build-critic/clip24/b28/probe-fol.mjs)
const FOLP = [7.0, 4.5, 8.0, 4.0];          // (the probe, b28/probe-fol.mjs, 22:22: 7 m back and 4.5 m up no block within 5 m of the lens on any frame; the drop puts the arrow in the middle third)
const camFol = t => { const [back, up, ahead, drop] = window.__fol ?? FOLP, TF = FOL().hit, s = min(t, TF), c = arrowCam(folAt, folDir, { mode: 'pov', back, up, side: .7, fov: 46 })(s), d = folDir(s).normalize();
  c.look = folAt(s).addScaledVector(d, ahead).add(V(0, -drop, 0)).lerp(folAt(TF), .6 * sm(TF - 8 / FPS, TF, t)); c.pos = c.pos.clone().lerp(folAt(TF), .2 * sm(TF, TF + 4 / FPS, t)); c.roll = -3 * PI / 180; return Camera.fewSharp(c, [folAt(s)], { behind: 3 }); };
// (B-34 parity round, 2026-12-15: the lone close-ups were marked CAMERA S1, a two-shot's rack, and were one face, level and still. A lone face is CAMERA S14 (cameraShotsFilm.js, ref shot 11):
// the close-up from the chest, tilted 10 degrees, pushing 8% a second. The long holds are cut in two, the second half S1's rack: from the sentry's head to the white hills he watches (over his
// shoulder), and from the scroll in Aaron's hands to his face on the P.S.)
// (frames 03:20: at size 1.9 and a push of 8%/s the lens is under a metre from Aaron's face, and focused on the head's centre
// the face in front of it went soft: S14's focus is on the face, so here it is the face's plane, .2 m in front of the head's centre)
const faceOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, -.22)); };   // (the face's own plane in the head's frame, so it holds as he bends over the scroll: ar1 29.1-29.9, the lead's sheet)
// (item 6, the tilt sweep, 2026-12-15: CAMERA_SHOTS.md, a roll "in the chaos of a battle, never in calm dialogue": the 10 degrees kept on the sentry's "RAIDERS!" (sc3) and Aaron's
// panic at the gate (ah1, ah2); the groggy sentry, his "Since when does snow run?", Aaron's reading and the Chief's taunt are level, each keeping S14's push of 8% a second)
const s14 = (fig, t0, o, from) => few(framedAt(t0, fig, { ...shotKind('closeUp'), size: 1.9, tilt: 10, ...o }, b => pushIn(b, { from, rate: .08 })), () => [faceOf(fig)], { behind: 3 });
const HILLS = [87.5, 4.3, -25];
const ots = (fig, t0, from, far) => rackFocus(pushIn(lazy(() => { bodies(t0); const h = headOf(fig), F = P(...far), d = F.clone().sub(h).setY(0).normalize(), r = new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0));
  const pos = h.clone().addScaledVector(d, -1.8).addScaledVector(r, .6).add(V(0, .5, 0)); return () => ({ pos, look: F.clone(), fov: 34, roll: 0 }); }), { from, rate: .02 }),   // (frames 02:40: 1.1 m behind and level the lens was in his hood as he moved and the parapet filled the picture: 1.8 m back, .5 m over his head)
  { from: () => headOf(fig), to: () => P(...far), at: from + .45, frames: 12, fstop: 1.4 });
const scrollAt = () => sets.scroll.getWorldPosition(new T.Vector3());
const CAMS = {
  ...seen.cams,                                                                 // (B-34 follow-up: emp, clip 22's own lens for the hall)
  fol: camFol,
  w0: fixed([92.5, 12.6, -28], [96.5, 13.6, -62], 30, .015, SH.w0),
  sc1: s14(sentry, SH.sc1 + .3, { side: 'frontRight', height: 1.62, tilt: 0 }, SH.sc1),
  sc1b: ots(sentry, SH.sc1b + .3, SH.sc1b, HILLS),
  // pov (B-28): CAMERA S11's snap zoom (cameraShotsFilm.js:363, cineShots snapZoom): the white hills held 10 frames after the hard cut, then 15% tighter in 2 frames as the drifts begin to move
  pov: snapZoom(fixed([89.5, 14.1, -62.2], [87.5, 4.3, -25], 22, .004, SH.pov), { at: SH.pov + 10 / FPS, by: .15, frames: 2 }),
  sc2: s14(sentry, SH.sc2 + .3, { side: 'frontLeft', height: 1.62, tilt: 0 }, SH.sc2),
  sc3: s14(sentry, SH.sc3 + .3, { side: 'frontRight', height: 1.62 }, SH.sc3),
  sc3b: ots(sentry, SH.sc3b + .3, SH.sc3b, HILLS),
  // rw: the rush, CROWD S4's turning wide (crowdShotsFilm.js:328, its numbers copied: 25 degrees round the mass in 2.7 s from the south, 76-84 m off, 27-31 m up, the look drifting 6 m; no frame of it still)
  rw: Camera.turningWide({ at: SH.rw, len: SH.rm1 - SH.rw, centre: P(94, 4.5, -43).toArray(), az: [-14, 12], r: [84, 76], h: [31, 27], drift: [0, -6], fov: 40, roll: [-2, 2] }),
  rm1: fixed([92.8, 4.7, -47.8], [97.0, 5.3, -59.8], 46, .008, SH.rm1),                               // low at the east side, 5 m off: the ram's head on the gate's leaves, the west crew heaving, lit up
  rc: few((t, k) => ({ pos: P(100.5, 5.5, -59.1), look: headOf(raider).add(V(0, -.05, 0)), fov: 36 }), hd(raider), { behind: 2 }),                // he runs at the lens and past it: a front three-quarter, his whole head in
  // fa (B-21 follow-up): the four loose, ARCHERY S3's lens (allianceRushActsC.js:100: on the bow-arm side, about 60 degrees off their aim: from the string side the drawing hands hid the faces, from along the aim the
  // bow fists did), 5.2 m off at chest height (FA_C, FA_AT above), the raiders behind soft; fewSharp on their four heads
  fa: few(fixed([94.48, groundY(94.48, -49.51) + 1.5, -49.51], [97.5, groundY(97.5, -45.25) + 1.55, -45.25], 44, .02, SH.fa), hd(...FA), { behind: 3 }),
  ar0: few(fixed([94.5, 7.0, -48.5], [102.2, 16.2, -61.5], 56, .01, SH.ar0), hd(aaron), { behind: 4 }),
  ar1: s14(aaron, SH.ar1 + .3, { side: 'front', height: 1.5, size: 1.5, tilt: 0 }, SH.ar1),
  ar1b: rackFocus(framedAt(SH.ar1b + .3, aaron, { ...shotKind('closeUp'), size: 1.15, side: 'front', height: 1.5, tilt: 0 }, b => pushIn(b, { from: SH.ar1b, rate: .05 })), { from: scrollAt, to: () => headOf(aaron), at: SH.ar1b + .45, frames: 12, fstop: 1.4 }),
  ar2: few(fixed([92, 7.5, -49], [98.5, 13.5, -61], 46, .012, SH.ar2), hd(aaron), { behind: 4 }),
  ah1: s14(aaron, SH.ah1 + .3, { side: 'frontRight', height: 1.62, size: 1.6 }, SH.ah1),
  tw: few(fixed([114, 9.5, -43], [105, 22.6, -61], 50, .012, SH.tw), hd(aaron), { behind: 4 }),
  ah2: s14(aaron, SH.ah2 + .3, { side: 'frontRight', height: 1.62, tilt: -10, size: 1.6 }, SH.ah2),
  toss: (t, k) => FL.shots.toss.cam(t1(t), k),   // (B-33: clip 1's own lens for it, ARM_ACTING VI's: square to the line between them, a slow push, both sharp)
  ct1: few((c => (t, k) => ({ ...c(t, k), roll: 0 }))(fixed([93.2, 4.95, -57.6], [91.0, chiefY + 1.45, -54.2], 34, .08, SH.ct1)), hd(chief), { behind: 3 }),   // (B-34: CAMERA S14 made whole: tilted 10 degrees, pushing 8% a second)   // at his chest, from the wall side: the whole head with room above, laughing up past the lens, the raid banner behind him
  // ct2: the Chief alone, sharp, before his raiders soft (CROWD S3, crowdShotsFilm.js:322-324: frameFor knee-up at .54 from just off his front, his axe whole in the picture, a 3-degree roll, a truck and a push; fewLens 11 m behind him)
  ct2: (() => { const c = framedAt(SH.ct2 + .5, chief, { size: .54, height: 'knee', side: 3, fov: 40, weapon: 1, x: 0, margin: .1 }, b => pushIn(truck(() => ({ ...b(), roll: 3 * Math.PI / 180 }), { from: SH.ct2, across: .12 }), { from: SH.ct2, rate: .03, arc: 1.5 }));
    return (t, k) => Camera.fewLens(c(t, k), headOf(chief), { behind: 11 }); })(),
  fin: few(fixed([99, 14.6, -38], [99.5, 14.6, -61], 46, .015, SH.fin), hd(aaron), { behind: 4 }),
};
const NEAR = { fol: .2, fa: .3, w0: .5, pov: .5, rw: .5, rm1: .4, ar0: .5, ar2: .5, tw: .5, ct1: .5, ct2: .5, rc: .5, fin: .5 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = (CAMS[shot.name] = inShot(shot.name, CAMS[shot.name]))(t, k); return o.lens ? o : deep(o); } }));
const SUBJ = { ...seen.subj, fol: [aaron], fa: FA, w0: [sentry], sc1: [sentry], sc1b: [sentry], pov: [sentry], sc2: [sentry], sc3: [sentry], sc3b: [sentry], rw: [raider], rm1: [raider], rc: [raider], ar0: [aaron], ar1: [aaron], ar1b: [aaron], ar2: [aaron], ah1: [aaron], tw: [aaron], ah2: [aaron], ct1: [chief], toss: [FC.aaron, FC.heraldB], ct2: [chief], fin: [aaron] };
const CLOSE = ['sc1', 'sc1b', 'sc2', 'sc3', 'sc3b', 'rc', 'ar1', 'ar1b', 'ah1', 'ah2', 'ct1'];
const SUN = { dir: [.82, .27, .36], color: '#ffe2bc', intensity: 1.0, shadow: .8, soft: .06 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'toss' ? { name: 'natural', subject: SUBJ.toss } : sh.scene === 'hall' ? { name: 'natural', subject: SUBJ[sh.name], sources: sets.hallSources } : { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: sh.name === 'rm1' ? [...sets.lightSources, { at: P(96.5, 6.8, -57.0), kind: 'fire', color: '#ffc27a', intensity: 9 }] : sets.lightSources, close: CLOSE.includes(sh.name), exposure: sh.name === 'rm1' ? 1.6 : sh.name === 'pov' ? 1.25 : sh.name === 'ar1' ? 1.05 : .85 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2424, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 17's): a figure's box, shrunk by an eighth, must hold no solid block's centre (the desk, the chests, the walls)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { fol: { at: folAt, hit: () => FOL().hit, cam: camFol }, stage, sets, sentry, aaron, chief, raider, tPill, tVind, bodies, pA, hand: handOf, groundY, poseAt: t => directors.yan(t) } });
