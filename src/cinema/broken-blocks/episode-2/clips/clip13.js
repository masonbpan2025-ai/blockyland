import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, travelCam, framedShot, shotKind, whipIn } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import { cutPoses } from '../../../skillTests/armyRushBattleJoust.js';   // (the army-rush test's rider's sword carry, read-only: the blade out to his sword side, clear of his face)
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as R from '../../../cineRide.js';
import * as Gait from '../../../cineGait.js';
import * as DR from '../../../cineDrum.js';
import * as AB from '../../../cineArmyBattle.js';
import * as AR from '../../../cineArchery.js';
import { bodyPoints, cloudGap } from './rest.js';
import { copyLife, standHorse } from './life.js';   // (B-42, the scout's FROZEN: no copy stands as a statue)   // (B-37, the scout's INTO: where two fallen heroes lie, measured)
const { makeWarArrow } = AR;
import * as Camera from '../../../cineCrowdShots.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as B from './clip12/battle.js';
import { makeSets, F, SUN, LIGHT_DAWN } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SF, SB as SH, LEN, SHOTS, TAKE, btAt, fOf, beat } from './clip13/timeline.js';   // (B-25: SH is each shot's BATTLE second, SF its film second; the code below works in battle time, the director in film time)
import { MIX, makeSound } from './clip13/sound.js';

export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 13 of "The Age of Broken Blocks", episode 2 (III.4, the first drum: battle time 0 to 32 of the re-made Battle of Longspoon; NOTES B-06, the full order, 2026-12-12). Plan: clip13/ANNOTATED_STORY.md.
// The battle is one battle for clips 12-16 (clip12/battle.js, played once by cineArmyBattle). FILM TIME IS BATTLE TIME here: every man, horse and arrow is drawn where the record has it at the frame's time.
// Rebuilt on the record's change 2 (2026-12-12, 19:45): the charge at the gallop, the four's horses bolting back out, the fill round the duke's horse, the bogged horse's acts, startle for everyone, and the two
// who lead Luvale getting down and going to the command drum on foot (DRUM_WALK).
// Skills: drumming (cineDrum: drummer, drumAnswer, drumFace, playDrums; the great blows shake the lens by impactCam), army-rush-battle (the record; copies of the cast's own figures posed by AB.copyPose; riders drawn
// three ways as hammer-and-anvil's crowds do: in the saddle, the horse alone at battle.horseOf, the body where it fell; the record's arrows by AB.arrowAt; the record's startle for every man near a hit), horse-riding
// (the sliding stop and the rear through the crowd's `rear` entry; the bogged horse's acts; createMount; the quick dismount S14, getOff { quick: true, side: 'R' }), walking (cineGait: the walk to the drum),
// crowd-shots (overTheMass, turningWide, fewSharp), camera-shots (framedShot, travelCam, pushIn), arm-gestures (cineGesture: the reach and the catch, the only two arm moves the story names), body-acting
// (shieldBrace to a lock under idle), facial-acting (faceScript). Hand-made (clips/INVENTIONS.md I13-1..).
const T_LOAD = performance.now(), mark = what => console.log(`[clip13] ${what}: ${((performance.now() - T_LOAD) / 1000).toFixed(1)} s`);   // (the load's progress, for the builder's probe)
const sets = await makeSets({ merge: false });
mark('the place');
const { stage, scene, at, groundAt, OX, OZ } = sets;
const { PI, sin, cos, min, max, floor, hypot, round, abs } = Math, TAU = 2 * PI;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };
const bump = (t, t0, len) => { const u = (t - t0) / len; return u <= 0 || u >= 1 ? 0 : sin(PI * u); };
const wrapA = a => Math.atan2(sin(a), cos(a));

// ================================================================== the battle (clip12/battle.js): the record of every man. Its defaults, never the clip's own: startle is on in the record itself (the drums, the charge,
// the pile, the breach, the rears, every volley, every fall and every arrow: each man his own way), arrowUnseats 'stands', the riders' dismounts, the solid horses
const BT_END = 33;   // (B-25: the film is 38 s, its battle 0 to 32)
const battle = B.makeBattle({ to: BT_END + 1 });
mark('the battle');
const SIZE = B.CAV.size;
const gy = s => groundAt(s.x, s.z);
const W = e => { e.x += OX; e.z += OZ; if (e.drop) e.drop = { ...e.drop, x: e.drop.x + OX, z: e.drop.z + OZ };
  if (e.dead > .6) { const h = hsh(floor(e.x * 7.3 + e.z * 13.1), 41); if (e.drop) e.drop = { ...e.drop, u: 0 }; Object.assign(e, { armR: .1 + .3 * h, armRy: (h < .5 ? -1 : 1) * PI / 2, armRz: .25 + .25 * h, elbowR: .06 }); }   // (the dead's swords lie flat beside them: round-01 F-02; clip 14 I14-27)
  return e; };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [lucian, corin] = await Promise.all([K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const wallMen = await Promise.all([0, 1, 2].map(k => copy('luShield0', () => EC.luShield(k), `wall${k}`)));
const dms = await Promise.all([1, 3, 2].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), `drummer${i}`)));
for (const f of dms) for (const k of ['shield', 'sword', 'weapon']) if (f.props?.[k]) f.props[k].visible = false;      // a drummer carries his mallet and nothing else
// S-13-01 (the user, three times): the rider struck by an arrow from the front is HORSE_RIDING's, not the crowd's: one record rider is a kit rider on a kit horse, shot by the archery kit's archer, falling back over the croup
// (R.unseat 'back'), the arrow in his chest as he falls (S5 "an arrow into a rider", S6; the test's IV, struck4 and down4). The crowd draws the rest.
const SKIDS_ON = true;   // (r5e: the black mud shot was lenOf giving NaN, not the skid)
const HERO_N = 7;   // (round 05: k 6 the rider of the sliding stop in `mud`)   // the volley's rider, the four of the breach (the record's BRK), and the rider shot off his rearing horse (R1)
const heroFigs = await Promise.all(Array.from({ length: HERO_N }, async (_, k) => ({ rider: await copy('qiCavalry0', () => EC.qiCavalry(5 + k % 3), 'heroRider' + k), archer: await copy('luArcher0', () => EC.luArcher(1 + k % 3), 'heroArcher' + k) })));
for (const f of heroFigs) { const sh = f.rider.props?.shield; if (sh) sh.visible = false; }   // (round 05, Gemini F-03: the record's riders carry no shield (cavA keeps sword and weapon); the kit riders the same)
// (B-25, the user: "show Luvale archers shoot, especially with a commander giving commands and then many arrows shooting out": ARCHERY S3, a rank and its captain. The rank's eight are the north flank's
//  northernmost (the volley's rider is shot from that flank), kit archers in their own faces; the captain is the cast's new luCaptain0, who stands at the flank's north end the whole clip)
const RANK_N = 8;
const rankFigs = await Promise.all(Array.from({ length: RANK_N }, (_, k) => copy('luArcher0', () => EC.luArcher(4 + k), 'rankArcher' + k)));
const capFig = await copy('luCaptain0', () => EC.luCaptain(0), 'luCaptain');
const cast = [lucian, corin, ...wallMen, ...dms, ...heroFigs.flatMap(h => [h.rider, h.archer]), ...rankFigs, capFig];
mark('the cast');
const story = { id: 'broken-blocks-2-clip13', subsEndAtCut: true, title: '长勺', englishTitle: 'The First Drum', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SF.mud + 1.2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ---- a held thing put on a body part: its long end along `dir`, its grip at `pos` (the part's own frame)
function stow(obj, part, pos, dir) {
  part.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); part.updateWorldMatrix(true, true);
  const inv = part.matrixWorld.clone().invert(), box = new T.Box3();
  obj.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); } });
  obj.quaternion.setFromUnitVectors(box.getCenter(V()).normalize(), V(...dir).normalize()); obj.position.set(...pos); obj.userData.hold = null;
}
// Lucian's crop is tucked behind his belt, so the hand that reaches is empty (I13-4)
// (B-36's WORN, the scout: tucked straight down, its end stood 11 cm in the mud as he got down; it rides tilted back, 45 degrees, as a thing at the belt does)
if (lucian.props.crop) stow(lucian.props.crop, lucian.hips, [-.17, .12, .15], [-.1, -.7, .7]);
// Corin's copper sword hangs at his left hip, hilt up (I13-16): his right fist is for the reins and then the duke's wrist. In his fist, with his hands on the reins, it ran 3-9 cm into his chest, arm and head (check-film-grips)
{ let o = corin.props.sword ?? corin.props.weapon; if (o) { while (o.parent && o.parent !== corin.handR) o = o.parent; if (o.parent === corin.handR) stow(o, corin.hips, [-.31, .1, .02], [-.12, -.7, .7]); } }
// (B-36's WORN, the scout: hung 17 degrees off the vertical its point stood 11 cm in the mud at reach and hold (37.7-39.6); a scabbard rides tilted back from the belt, here 45 degrees)

// ================================================================== Qi's drums: three full drummers at the north three (the drumming skill), the far three as copies
const QD = sets.qiDrums, DRUM_AT = B.MARKS.qiDrums, BT = DRUM_AT.map((d, i) => beat(i));      // each drummer his own list (the sound reads the same)
const NORTH = QD.map((d, i) => i).filter(i => DRUM_AT[i][1] < 0).sort((a, b) => DRUM_AT[a][0] - DRUM_AT[b][0]);
// each drummer stands on a step at his drum (I13-11): the set's colossal drum has its skin 1.06 m up, and the drumming skill wants a skin at the drummer's hips (0.86 m). From the ground the mallet stopped 6-7 cm
// above the skin on every one of its sounds (the kit's own audit, `off-sound`, 29 of 29 strokes, 2026-12-12)
const STEP = .2;
const drummers = dms.map((f, k) => DR.drummer(f, { drum: QD[NORTH[k]], strikes: BT[NORTH[k]], hands: 'R', mallet: true, lift: k === 1 ? 1.2 : 1.35, seed: 70 + k, y: F + STEP }));
const steps = drummers.map(d => { const m = new T.Mesh(new T.BoxGeometry(1.3, STEP, 1.15), new T.MeshStandardMaterial({ color: '#5c3e24', roughness: .9 })); m.name = 'drummer step'; m.position.set(d.mark.x, F + STEP / 2, d.mark.z); m.rotation.y = d.mark.yaw; m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
const play = t => { for (const d of drummers) d.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, q)); };
const drumC = (k = 0) => DR.drumHead(QD[NORTH[k]]).C.clone();

// ================================================================== the two who lead Luvale: mounted at the record's marks, then down and on foot to the command drum (the record's DRUM_WALK, change 2's P5)
const hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: SIZE }), hCo = R.createRideHorse({ name: 'hCorin', coat: 'brown', size: SIZE });
const hQis = Array.from({ length: HERO_N }, (_, k) => EC.warhorse({ name: 'hQiHero' + k, coat: 'white' }));
for (const h of [hLu, hCo, ...hQis]) scene.add(h);
const LU_AT = B.MARKS.lucian, CO_AT = B.MARKS.corin, LW = B.DRUM_WALK.lucian, CW = B.DRUM_WALK.corin;
const LIFE = { lu: { blow: [24.6], stamp: [28.55, 30.9], seed: 3 }, co: { blow: [30.3], stamp: [], seed: 4 } };
// a standing horse is never still (clip 12's I12-4): it breathes, its ears and tail go, it blows and stamps
function standing(mark, yaw, t, { blow, stamp, seed }) {
  const st = R.standState(SIZE, { x: mark[0] + OX, z: mark[1] + OZ, yaw, G: F }); st.t = t;
  let b = 0, bu = 0; for (const tb of blow) { const e = bump(t, tb, 1.1); if (e > b) { b = e; bu = t - tb; } }
  st.neck = .72 + .025 * sin(t * 1.3 + seed) - .06 * b; st.headDown = .56 + .05 * sin(t * .8 + seed * 2) + .3 * b; st.headYaw = .1 * sin(t * .37 + seed * 1.7) + .14 * b * sin(bu * 26);
  st.ears = [.12 + .25 * max(0, sin(t * 1.9 + seed)) + .4 * b, .12 + .25 * max(0, sin(t * 2.3 + seed * 3)) + .4 * b]; st.tailSide = .28 * sin(t * 2.1 + seed * 5); st.tail = [.2 + .06 * sin(t * 1.1 + seed), -.2, -.12];
  for (const ts of stamp) { const u = (t - (ts - .26)) / .34; if (u <= 0 || u >= 1) continue; const k = (seed + stamp.indexOf(ts)) % 2, h = st.hooves[k], up = u < .78 ? sin(PI / 2 * u / .78) : 1 - ((u - .78) / .22) ** 2, fwd = [-sin(yaw), -cos(yaw)];
    st.hooves[k] = { ...h, p: [h.p[0] + fwd[0] * .1 * up, h.p[1] + .2 * up, h.p[2] + fwd[1] * .1 * up], planted: false, u: .5 * u }; }
  return st;
}
// each horse as a route for the ride kit: it stands at its mark the whole window
const still = (mk, life) => ({ at: t => standing(mk, EAST, t, life), sample: () => ({ x: mk[0] + OX, z: mk[1] + OZ, yaw: EAST, v: 0 }) });
const pathLu = still(LU_AT, LIFE.lu), pathCo = still(CO_AT, LIFE.co);
const gW = (x, z) => groundAt(x - OX, z - OZ), Wp = ([x, z]) => [x + OX, z + OZ], headTo = (a, b) => R.headingOf(b[0] - a[0], b[1] - a[1]);
const loose = (h, st) => { h.pose(st); h.updateMatrixWorld(true); const k = h.knotWorld(); h.setTack({ reinEnds: [k, k], feet: [h.restStirrup(0), h.restStirrup(1)] }); };   // a horse left standing: the reins on its neck
let tNow = 0;
const pL = G.perform(lucian), pC = G.perform(corin);
const put = (f, Pf) => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, Pf.pose(tNow, { x, z, yaw }, rest)); };
const mLu = R.createMount(hLu, lucian, put(lucian, pL)), mCo = R.createMount(hCo, corin, put(corin, pC));
// ---- down off the horse (horse-riding S14, the ride kit's quick dismount: the far leg over the croup, down the horse's side on the near hand, the drop, the knees giving, away). The record gets each down on his
// RIGHT, into the gap between the two horses (the duke) and beside the drum (Corin): the kit's quickOff off the right side (its `side: 'R'`, 2026-12-12, an option off by default). The ride kit's own run takes him
// away from the horse; behind the next cut his walk is the walk kit's (cineGait) along the record's DRUM_WALK.
const offLu = R.getOff(hLu, lucian, pathLu, { at: E.GET_DOWN, side: 'R', quick: true, groundAt: gW, run: { speed: 2.2, yaw: headTo(LW[0].slice(1), [LW[1][1], LW[1][2] + 2.6]) } });      // (south-east, away from the horse's forelegs: due east his left arm passed 7 cm from its right foreleg, at 30 degrees 20 cm: check-film-solids)
// (B-25 and the coordinator, 2026-12-14: "the soldier should run faster in this episode"; the story's "hurries on foot": he runs, 5.8 m/s, from 0.35 s after he lands, round the nose of Corin's horse to the drum)
const LU_GO = offLu.land + .35, luFrom = offLu.track(LU_GO);
const luWalk = Gait.route(Gait.paced(LU_GO, [[luFrom.x, luFrom.z], ...LW.slice(1, 5).map(k => Wp(k.slice(1)))], 5.8, { yaw: EAST }), { leg: Gait.legOf(lucian) });
// Corin: off his horse's right side by the drum (PT.corinDown), and a step nearer the duke than the record's mark (-19.2, 3.7): from there his hand reaches the duke's wrist (I13-14)
const CO_STOP = [-19.75, 3.98];
// the drumstick lies on the covered command drum, its handle toward the duke's place (I13-3): what the duke's hand goes for
const CMD = sets.luDrums[10], CMD_C = DR.drumHead(CMD).C.clone(), stick = new T.Group(); stick.name = 'drumstick'; DR.makeMallet(stick, { length: .6 }); scene.add(stick);
const STICK_HANDLE = CMD_C.clone().add(V(-.46, .05, -.24)), STICK_HEAD = CMD_C.clone().add(V(-.04, .05, -.1));
{ stick.position.set(0, 0, 0); stick.quaternion.identity(); stick.updateWorldMatrix(true, true); const box = new T.Box3(); stick.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  stick.quaternion.setFromUnitVectors(box.getCenter(V()).normalize(), STICK_HEAD.clone().sub(STICK_HANDLE).normalize()); stick.position.copy(STICK_HANDLE); }
const TOWARD_LU = V(-1, 0, .25).normalize(), REACH_A = STICK_HANDLE.clone().addScaledVector(TOWARD_LU, .27).add(V(0, .16, 0)), REACH_B = STICK_HANDLE.clone().addScaledVector(TOWARD_LU, .07).add(V(0, .07, 0));
// (B-25: "This getting off horse scene was shown twice": Corin's dismount is no longer seen. He gets down at E.CORIN_DOWN, under `rear`, stands where he lands until the duke has run by and stopped at the
//  drum, then runs the two metres to his place at the duke's right (5.6 m/s, the coordinator's run))
const offCo = R.getOff(hCo, corin, pathCo, { at: E.CORIN_DOWN, side: 'R', quick: true, groundAt: gW, run: { speed: .5, yaw: headTo(CW[0].slice(1), CO_STOP) } });
const CO_FREE = offCo.land + .45, coFrom = offCo.track(CO_FREE), CO_YAW = headTo(CO_STOP, [REACH_B.x - OX, REACH_B.z - OZ]), CO_GO = luWalk.end + .15;
const coWalk = Gait.route(Gait.paced(CO_GO, [[coFrom.x, coFrom.z], Wp(CO_STOP)], 5.6, { yaw: CO_YAW }), { leg: Gait.legOf(corin) });
console.info('clip13 b25 leaders', JSON.stringify({ luLand: +offLu.land.toFixed(2), luAtDrum: +luWalk.end.toFixed(2), coLand: +offCo.land.toFixed(2), coFrom: [+(coFrom.x - OX).toFixed(2), +(coFrom.z - OZ).toFixed(2)], coGo: +CO_GO.toFixed(2), coThere: +coWalk.end.toFixed(2) }));
// ---- the reach and the catch (arm-gestures: the hand's path on world keys). Lucian's left hand leaves his side, stops a third of the way, goes again for the drumstick; Corin's right fist is on his wrist an inch short
const wristPt = () => { const h = lucian.handL.getWorldPosition(V()), e = lucian.foreL.getWorldPosition(V()); return h.add(e.sub(h).normalize().multiplyScalar(.1)).add(V(0, .05, 0)); };
const stickPt = () => STICK_HANDLE.clone().add(V(0, .05, 0));
{ const N = round((END - E.REACH) * FPS) + 8, DOWN = { palm: 'down' }, fA = round((E.AGAIN - E.REACH) * FPS), held = { twist: .06, lean: .05 };
  pL.add(E.REACH, { L: [{ f: 0, rest: true }, { f: 7, world: () => REACH_A, ease: 'inout', elbow: 'down', hand: DOWN }, { f: fA, world: () => REACH_A, elbow: 'down', hand: DOWN, shake: .006 },
    { f: fA + 11, world: () => REACH_B, ease: 'inout', bow: .1, elbow: 'down', hand: DOWN }, { f: N, world: () => REACH_B, elbow: 'down', hand: DOWN, shake: .004, drag: 0 }],
  body: [{ f: -3, v: {} }, { f: 7, v: { twist: .04, lean: .03, look: stickPt, lookAmt: .3 }, ease: 'inout' }, { f: fA + 11, v: { twist: .06, lean: .05, look: stickPt, lookAmt: .3 }, ease: 'inout' }, { f: fA + 17, v: held, ease: 'out' }, { f: N, v: held }],
  marks: { start: fA, on: fA + 11 }, frames: N }); }
// (B-25 with B-28, the user: "use the scenes in the skill tests as much as possible": Corin's catch is BODY_ACTING S11's grab, COPIED (src/cinema/skillTests/bodyActingMoves.js 489-509, 513, 529):
//  the hand out at full stretch to the forearm: a wind (the arm drawn back, toward [.25, -.4, .8] at .58 of its length), 2 frames of anticipation, 4 of strike, a dead stop (over 0, sink 0), hold 4,
//  settle 8; the stance searched for the one that leaves the shoulder an arm's length from the forearm (the elbow bent about 9 degrees); from the arrival on the fist is held on the moving wrist by IK
//  (reachR, weighed in over 2 frames: the test's gripOn). Round 05's catch was world keys on cineGesture, a hand gliding to a point (OPPS-clip13.md row 2). Corin is on this pose from the cut into `reach`)
const PWco = A.posesFor(corin), HCo = corin.height * (corin.baseScale ?? 1), CO_W = { x: Wp(CO_STOP)[0], z: Wp(CO_STOP)[1], yaw: CO_YAW }; CO_W.y = gW(CO_W.x, CO_W.z);
const CO_BASE = PWco.restStand;
const CO_CATCH = (() => { const L = Wp(B.MARKS.lucianDrum), wr = REACH_B.clone().add(V(L[0], REACH_B.y + .25, L[1]).sub(REACH_B).normalize().multiplyScalar(.1)).add(V(0, .05, 0));   // (his wrist where his hand is held: wristPt's offset)
  const dx = wr.x - CO_W.x, dz = wr.z - CO_W.z, f = [-sin(CO_YAW), -cos(CO_YAW)], r = [-f[1], f[0]]; return [(dx * r[0] + dz * r[1]) / HCo, (wr.y - CO_W.y) / HCo, (dx * f[0] + dz * f[1]) / HCo]; })();
const coGrabAt = (off, tw) => { const b = A.addPose(CO_BASE, { hips: [0, off, .05], lean: .12, twist: tw, headPitch: -.04 }), r = A.reach(corin, b, { side: 'R', blade: null, at: CO_CATCH }); return { b, r }; };
let CO_GRAB_B = CO_BASE, CO_TW = .3; { let best = 1e9; for (const tw of [.3, -.3]) for (let off = -.16; off <= .2001; off += .02) { const g = coGrabAt(off, tw), e = Math.abs(g.r.bend - 9) + 400 * g.r.short; if (e < best) { best = e; CO_GRAB_B = g.b; CO_TW = tw; } } }
const coArm = (b, o) => ({ ...b, ...A.reach(corin, b, { side: 'R', blade: null, ...o }) });
const CO_WIND = coArm(A.addPose(CO_BASE, { hips: [0, .02, .04], lean: .08, twist: CO_TW / 3 }), { toward: [.25, -.4, .8], extend: .58 });
const CO_GRAB = coArm(CO_GRAB_B, { at: CO_CATCH }), CO_HOLD = coArm(A.addPose(CO_GRAB_B, { hips: [0, .03, .02], lean: .04 }), { at: CO_CATCH });
const corinAct = A.act(corin, { base: A.idle(31, { base: CO_BASE, kinds: ['glance'], period: 1.8 }), beats: [
  { name: 'the grab', at: E.CATCH, wind: CO_WIND, hit: CO_GRAB, anticipation: 2, top: 0, strike: 4, hold: 4, settle: 8, over: 0, sink: 0, reach: 'R', then: CO_HOLD }] });
const seatLu = t => ({ hands: 'reins', extra: { spine: .014 * sin(t * 2.3 + 2), headYaw: .1 * sin(t * .9) } });
const seatCo = t => ({ hands: 'reins', extra: { spine: .01 * sin(t * 1.4 + 3), headYaw: -.05 * sin(t * .33 + 1) } });
// on foot: the duke has run and breathes hard; Corin breathes slow
const blowLu = t => ({ spine: .03 * sin(t * 5.6), lean: .05 + .02 * sin(t * 5.6 + 1) }), blowCo = t => ({ spine: .012 * sin(t * 1.5 + 3) });
const onFoot = (f, Pf, w, t, extra) => act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run }, t, Pf.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { y: gW(w.x, w.z), ...extra }));
function lucianAt(t) {
  if (t < E.GET_DOWN) { mLu.ride(pathLu.at(t), seatLu(t)); return; }
  if (t < LU_GO) { const q = offLu(t); hLu.pose(offLu.horse(pathLu.at(t), t)); act(lucian, { x: q.x, z: q.z, yaw: q.yaw }, t, q); offLu.finish(q); return; }
  loose(hLu, pathLu.at(t)); onFoot(lucian, pL, luWalk(t), t, blowLu(t));
}
function corinAt(t) {
  if (t < E.CORIN_DOWN) { mCo.ride(pathCo.at(t), seatCo(t)); return; }
  if (t < CO_FREE) { const q = offCo(t); hCo.pose(offCo.horse(pathCo.at(t), t)); act(corin, { x: q.x, z: q.z, yaw: q.yaw }, t, q); offCo.finish(q); return; }
  loose(hCo, pathCo.at(t)); if (t < SH.reach) { onFoot(corin, pC, coWalk(t), t, blowCo(t)); return; }
  const r = A.resolve(corin, CO_W, corinAct(t)), k = sm(E.CATCH - 1 / FPS, E.CATCH + 1 / FPS, t), q = { ...r.q, y: CO_W.y, spine: (r.q.spine ?? 0) + blowCo(t).spine };
  if (k > .01) { const w = wristPt(); q.reachR = [w.x, w.y, w.z, k]; }
  act(corin, { x: r.x, z: r.z, yaw: r.yaw, y: CO_W.y }, t, q);
}
// (posed twice: each one's hand goes to a point on the other as he is posed NOW. Posed once, the points were the frame before's, and a frame reached by a seek had the two hands 3 cm from where the played film has them)
function leadersAt(t) { for (let k = 0; k < 2; k++) { lucianAt(t); corinAt(t); } }

// ================================================================== three of the wall: the boards braced low, then locked edge to edge on the CLACK (body-acting: shieldBrace under idle; the lock is the brace with the board brought in to its neighbour and set a hand lower, the faces over the rims, I13-2)
const WALL_FULL = ['luW1:2', 'luW1:3', 'luW1:4'];
const WM = WALL_FULL.map(id => { const s = battle.state(id, 0); return { x: s.x + OX, z: s.z + OZ, y: gy(s), yaw: s.yaw }; });
// (B-37, the scout's INTO: on the record's marks wall0's sword, level beside his board, stood 8 cm in wall1's shin through the clack: wall0 stands 0.2 m further from wall1, along the wall)
{ const a = WM[0], b = WM[1], n = Math.hypot(a.x - b.x, a.z - b.z) || 1; a.x += (a.x - b.x) / n * .2; a.z += (a.z - b.z) / n * .2; a.y = groundAt(a.x - OX, a.z - OZ); }
const BRACE = { ...A.POSES.shieldBrace, twist: -.3, headYaw: .2, lean: .15, headRoll: 0 }, LOCK = { ...BRACE, armL: [1.0, -.14], elbowL: 1.12, lean: .22, twist: -.2, headYaw: .12, headPitch: .12 };
// the sword hand's wrist is the sword-fight kit's grip, solved for each man's own sword (clip 12's `braceOf`, I12-10): the blade level and forward beside his board, as the brace means it. The pose's own wrist ran the
// swords 0.8 m into the mud (the scout); carried upright they ran 10 cm into the forearm (check-film-grips, 2026-12-12)
const braceOf = (f, base) => SW.grip(f, base, { side: 'R', blade: [0, 1, -.06], flat: [1, 0, 0] });
const wallIdle = wallMen.map((f, k) => [BRACE, LOCK].map((base, n) => A.idle(31 + k * 7, { base: braceOf(f, base), energy: n ? .15 : .25, kinds: ['glance'], carry: { L: 'board' } })));
const mixPose = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const o = { ...b }; for (const key of Object.keys(a)) { const x = a[key], y = b[key]; if (typeof x === 'number' && typeof y === 'number') o[key] = x + (y - x) * k; else if (Array.isArray(x) && Array.isArray(y) && x.length === y.length && x.every(v => typeof v === 'number')) o[key] = x.map((v, i) => v + (y[i] - v) * k); } return o; };
const WALL_TWEAK = {};
function wallAt(t) { wallMen.forEach((f, k) => { const m = WM[k], tc = E.CLACK + (k - 1) * .02, pose = mixPose(wallIdle[k][0](t), wallIdle[k][1](t), sm(tc - .13, tc, t)); pose.lean = (pose.lean ?? 0) + .05 * bump(t, tc, .3); Object.assign(pose, WALL_TWEAK);
  const r = A.resolve(f, { x: m.x, z: m.z, yaw: m.yaw, y: m.y }, pose); director.act(f, { phase: 0, stride: 0, ...r }, t, { ...(r.q ?? {}), y: m.y }); }); }

// ================================================================== (B-25) the volley from its start: ARCHERY S3, "a rank looses on an order", COPIED (src/cinema/skillTests/archeryMoves.js):
//   the stance and the side-on yaw (lines 30, 33), standBody (43-47), the rank's releases by AR.rankOrder with `since` (95-96: each 0.2-0.5 s after the order, the draw spread over the wait), the
//   volley's shots (108-110: speed 43-47, arc 'low'), the captain's two beats (117-124: an arm straight up, then cut down at the enemy, the bow carried by archer.carry), the lenses rank/order/sky (268-270).
//   The rank is the north flank's eight northernmost (the record's luAN men, at their marks); each looses at the pile where the record sends his first arrow. The record's copies of these eight are not
//   drawn while the kit draws them (rank, order); the record's other archers of the flank draw and loose round them as copies, so many arrows go out.
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
const kitOf = fig => ({ fig, hand: 'L', archer: AR.createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } }) });
// (B-37, the scout's INTO, its second run: with the rows 1.1 m apart a rear archer's bow arm, a metre long, reached the front man's head and drawing elbow (11-20 cm). As the ARCHERY test's
//  rank (archeryMoves.js 93: its rows 1.75 m apart), the north flank's rear row stands 0.9 m further back, west (rows 2.0 m apart: at 0.65 m a rear bow after the loose still came 7 cm into a front man's drawing arm), in every shot of this clip (never only in the rank's), so nobody moves at a cut)
const ROW_OFF = new Map(battle.men.filter(m => m.unit === 'luAN' && m.row === 1).map(m => [m.id, [-.9, 0]]));
const RANK_IDS = battle.list('luAN', SH.rank).sort((a, b) => a.z - b.z).slice(0, RANK_N).map(s => s.id), RANK_SET = new Set(RANK_IDS);
const RANK_AT = RANK_IDS.map(id => { const s = battle.state(id, SH.rank), o = ROW_OFF.get(id) ?? [0, 0]; return { x: s.x + OX + o[0], z: s.z + OZ + o[1], y: gy(s) }; });
const firstTo = id => { const a = battle.arrows.filter(q => (typeof q.by === 'number' ? battle.men[q.by].id : q.by) === id).sort((p, q) => p.t0 - q.t0)[0]; const x = a ? a.to[0] : 14, z = a ? a.to[2] : -9; return [x + OX, groundAt(x, z), z + OZ]; };
const RK = rankFigs.map(kitOf), RANK_TO = RANK_IDS.map(firstTo);
// (B-37, the scout's INTO: each of the eight aimed at his own record arrow's mark, 17-55 degrees off the line of fire, so a bow arm turned down the file stood 11-21 cm in the next man's head
//  and pelvis. As the ARCHERY test's rank, they loose along one line of fire, square to the file (the file runs north-south, the rows staggered): due east,
//  each as far as his own arrow. Along it a draw keeps to its man's own plane, a file (0.9-1.0 m) from the next man's)
const RANK_AIM = RANK_TO.map((p, i) => { const m = RANK_AT[i], d = Math.hypot(p[0] - m.x, p[2] - m.z), x = m.x + d, z = m.z; return [x, groundAt(x - OX, z - OZ), z]; });
const rankBody = RK.map((k, i) => { const m = RANK_AT[i], R0 = A.resolve(k.fig, { x: m.x, z: m.z, yaw: sideOn(k.hand, m, [RANK_AIM[i][0], RANK_AIM[i][2]]), y: m.y }, STANCE);
  return s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: m.y, lean: .012 * sin(s * 1.7 + 5 + i), tilt: .012 * sin(s * 1.3 + (5 + i) * 2.1), spine: -.012 * sin(s * 2.3 + (5 + i) * 3.3) }); });
const ORD = AR.rankOrder(RANK_N, { order: E.ORDER, react: [.2, .5], seed: 5, since: SH.rank });
const rankSeq = RK.map((k, i) => k.archer.shots([{ release: ORD[i].release, speed: 43 + 4 * hsh(i, 9), arc: 'low', beats: { ...ORD[i].beats }, bodyAt: rankBody[i], sink: .16, target: RANK_AIM[i] }]));
AR.solveShots(rankSeq);
console.info('clip13 b25 rank', JSON.stringify({ ids: RANK_IDS, releases: ORD.map(o => +o.release.toFixed(2)), order: E.ORDER, draw: E.DRAW }));
// the captain: beside the rank's north end, 0.7 m forward of its front file and 1.6 m beyond its end (the test's CAP: beyond the end and ahead, out of the line of fire), facing the enemy (east)
const CAP_K = kitOf(capFig), PWc = A.posesFor(capFig), NEND = RANK_AT.reduce((a, m) => (m.z < a.z ? m : a)), FRONT_X = max(...RANK_AT.map(m => m.x));
const CAPM = { x: FRONT_X + .7, z: NEND.z - 1.6, yaw: EAST }; CAPM.y = groundAt(CAPM.x - OX, CAPM.z - OZ);
const ARM_UP = A.pointArm(capFig, A.addPose(PWc.heroStand, { lean: -.06, headPitch: .1 }), [.28, 1, .08], { side: 'R', via: 'side' });
const ARM_DOWN = A.pointArm(capFig, A.addPose(PWc.commandPoint ?? PWc.heroStand, { lean: .12 }), [.08, .06, 1], { side: 'R' });
const captainAct = A.act(capFig, { base: A.idle(7, { base: PWc.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 }), beats: [
  { name: 'the arm up', at: E.DRAW, wind: A.addPose(PWc.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: ARM_UP, anticipation: 5, top: 0, strike: 5, hold: round((E.ORDER - E.DRAW) * FPS) - 12, settle: 2, over: .05, give: .2, then: ARM_UP, show: false },
  { name: 'loose!', at: E.ORDER, wind: A.addPose(ARM_UP, { lean: -.1, spine: -.06 }), hit: ARM_DOWN, anticipation: 4, top: 1, strike: 4, hold: 16, settle: 10, over: .05, give: .2, then: A.addPose(PWc.heroStand, { headPitch: .12 }), show: false }] });
function captainAt(t) { const r = A.resolve(capFig, CAPM, captainAct(t)); CAP_K.archer.carry({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: CAPM.y }); }
const capHead = () => headOf(capFig);
function rankAt(t, on) { rankFigs.forEach((f, i) => { f.visible = on; if (on) rankSeq[i].at(t, rankBody[i](t)); else for (const sh of rankSeq[i].list) { if (sh.mesh) sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } }); }
const RANK_SHOT = new Set(['rank', 'order']);

// ================================================================== the hosts: instanced copies of the cast's own figures (army-rush-battle's crowds; clip 12's template prep)
// A template's materials made plain for the crowd (clip 12's): a cast figure's carry a brightness floor (an emissive map) and a normal map, and with those every face of every box is a draw of its own
// (a template 250-300 draws, a shot 1,400-2,200 against 700: the draws check, 2026-12-12). createSurfacedArmy gives the merged crowd its floor again, so a copy is lit as before.
const plainFor = (cached = new Map()) => m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || (m.emissiveMap && !m.userData.surfaceFloor)) return m;
  if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; if (m.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(m, mat); } return cached.get(m); };
const plain = (root, make = plainFor()) => { root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return root; };
// the cavalry's swords are carried UPRIGHT in the fist (HORSE_RIDING S5, "carried upright"; the user, 2026-12-13: the riders held no sword / held it back along the arm): the template's sword is turned in its hand for the arm pose
// the copies carry it with (`uprightFor`'s way, for a sword), blade up and a little forward, so every copy shows it standing out of the fist
const SC = [1.2, .95, .05];
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const swordArm = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const armyOf = async (makers, n, { keep = [], army = {}, prep = null } = {}) => {
  const templates = await Promise.all(makers), make = plainFor();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon', 'bow', 'mace']) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
    plain(template, make);
    for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {}); prep?.(template);
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'], ...army });
  return { army: a, templates, meshes, k: templates.length };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, F + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// a banner is in a man's hand, always (NOTES B-06): the template holds it, so every copy of it does (clip 12's I12-1)
const CARRY = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const archer = k => copy('luArcher0', () => { const f = EC.luArcher(k); f.props.bow = Cb.bow(f.handL); f.props.bow.rotation.x = -PI / 2; const a = makeWarArrow({ length: .8 }); a.visible = true; a.position.set(-.085, 0, -.3); f.props.bow.add(a); return f; }, 'tplArcher' + k);
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return plain(h); };
const ARMS = ['shield', 'sword', 'weapon'], HORSE = { kind: 'horse', horses: [mkHorse], weapon: 'sword' };
const CAV_MEN = battle.men.filter(m => B.QI_CAV.includes(m.unit)), FOOT_UNITS = B.QI_FOOT.map(u => u[0]), FOOT_N = battle.men.filter(m => FOOT_UNITS.includes(m.unit));
const QI_DM = DRUM_AT.map(([x, z], i) => ({ id: 'qiDm' + i, i, x: x + 1.62 + OX, z: z + OZ, y: F }));
// a reserve man stands at each of Luvale's ten covered drums; at the command drum stand the duke and Corin
const LU_DM = B.MARKS.luDrums.map(([x, z], i) => ({ id: 'luDm' + i, i: 100 + i, x: x - 1.0 + OX, z: z + OZ, y: groundAt(x - 1.0, z) }));
const nMen = units => battle.men.filter(m => units.includes(m.unit)).length;
const cavRider = (k, name) => copy('qiCavalry0', () => EC.qiCavalry(k), name), cavBearer = name => withBanner('qiCavalry0', () => EC.qiCavalry(1), name, { h: 3.4, below: .22 });
// (2026-12-15, STORY_CONSISTENCY rule 15, the audit's B row for `lu-reserve`: "our reserve cavalry" shown under "now's our chance!": Luvale's hidden horse, 48 riders low over their horses' necks in
//  the hollow behind the wall, still, drawn as clip 12 draws them (clip12.js 222, 276-277, 283-287, 304; HORSE_RIDING S9's troop standing) from the record's places at battle 27.5; in every shot of Luvale's side)
const LCAV = B.LU_CAV.flatMap(id => battle.list(id, 27.5)).map((s, i) => ({ id: s.id, i, x: s.x + OX, z: s.z + OZ, y: groundAt(s.x, s.z), yaw: s.yaw, tall: s.tall }));
const mkLuHorse = () => { const h = R.createRideHorse({ name: 'luHorse', coat: 'chestnut', size: SIZE }); h.props.tail = h.tail[0]; return h; };
const ARMIES = {
  wallA: await armyOf([copy('luShield0', () => EC.luShield(3), 'tplShieldA'), copy('luShield0', () => EC.luShield(4), 'tplShieldB'), copy('luShield0', () => EC.luShield(5), 'tplShieldC')], nMen([...B.LU_WALL, 'luFill']) + 2, { keep: ARMS }),
  archA: await armyOf([archer(0), archer(1), archer(2)], nMen(B.LU_ARCH) + 2, { keep: ['bow'], army: { weapon: 'bow' } }),
  resA: await armyOf([0, 1, 2].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'tplRes' + 'ABC'[k])), nMen(B.LU_RES) + LU_DM.length + 2, { keep: ARMS }),
  footA: await armyOf([0, 4, 5].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'tplFoot' + ['', 'B', 'C'][i])), FOOT_N.filter(m => !B.isBearer(m.id)).length + 4, { keep: ARMS, army: { weapon: 'sword' } }),
  footB: await armyOf([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplBearer')], FOOT_N.filter(m => B.isBearer(m.id)).length + 2, { keep: ['shield', 'banner'], prep: uprightFor(CARRY.foot) }),
  cavA: await armyOf([cavRider(0, 'tplCav'), cavRider(2, 'tplCavB'), cavRider(3, 'tplCavC')], CAV_MEN.length + 4, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: HORSE }),
  cavB: await armyOf([cavBearer('tplCavBearer')], CAV_MEN.filter(m => B.isBearer(m.id)).length + 2, { keep: ['banner'], prep: uprightFor(CARRY.horse), army: HORSE }),
  cavL: await armyOf([cavRider(0, 'tplLoose')], 30, { keep: [], army: { ...HORSE, rider: false } }),            // the horses that stand riderless (battle.horseOf)
  cavF: await armyOf([cavRider(0, 'tplFallen'), cavRider(2, 'tplFallenB'), cavRider(3, 'tplFallenC')], 30, { keep: ['sword', 'weapon'], army: { weapon: 'sword' } }),  // the riders where they fell
  cavFB: await armyOf([cavBearer('tplFallenBearer')], 3, { keep: ['banner'], prep: uprightFor(CARRY.horse) }),
  luCavA: await armyOf([0, 2, 4].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'tplLuCav' + k)), LCAV.length + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkLuHorse], weapon: 'sword' } }),   // (2026-12-15: Luvale's hidden horse, as clip 12 draws it)   // a bearer shot from his saddle falls with his banner in his fist
};
mark('the armies');
const manL = (m, t, k, o = {}) => ({ x: m.x, y: m.y, z: m.z, yaw: m.yaw + .06 * (hsh(m.i, 1) - .5), phase: 0, stride: 0, tall: m.tall, key: m.id, template: m.i % k, headYaw: glance(m.i, t), ...o });   // (clip12.js 285)
const horseLife = (i, t) => { const per = 4.5 + 6 * hsh(i, 11), tt = t + hsh(i, 12) * per, u = (tt % per) / per, w = .1, burst = u < w ? sin(PI * u / w) : 0; return { phase: hsh(i, 13) * 6 + floor(tt / per) * 1.7 + (u < w ? u / w * PI : PI), stride: .035 + .2 * burst }; };   // (clip12.js 287)
const breath = (i, t, a = 1) => a * .012 * sin(t * (1.9 + .5 * hsh(i, 7)) + hsh(i, 8) * 6);
const glance = (i, t, a = .16) => a * sin(t * (.21 + .22 * hsh(i, 3)) + hsh(i, 4) * 6) * (.4 + .6 * hsh(i, 5));
const foot = (st, t, o = {}) => ({ ...W({ ...AB.copyPose(st, { i: st.idx, t }) }), y: gy(st), key: st.id, template: 0, ...o });
// ---- every horse's stride, integrated once over the record's speeds (hammer-and-anvil's crowds): a ridden horse, and a horse that has lost its rider. A bogged horse's legs work as it plunges and is lashed on
// (the record's bogAct, I13-13); a riderless horse that wheels on its hinds steps its forefeet round (I13-12: about a metre of step for each radian it turns)
const NF = battle.NF, NM = battle.N, DT = 1 / battle.fps, PH = new Map(), PHL = new Map();
for (const m of CAV_MEN) { const a = new Float32Array(NF), b = new Float32Array(NF); let p = (m.phase0 ?? 0) * TAU, q = p, prevYaw = null;
  for (let f = 0; f < NF; f++) { const t = battle.from + f * DT, sp = battle.record.SPD[f * NM + m.idx]; if (sp > .3) p += TAU * DT / R.strideTime(max(.6, sp), SIZE);
    const ba = B.bogAct(m.id, t); if (ba && (ba.act === 'plunge' || ba.act === 'lash')) p += TAU * DT / .62 * ba.k * (ba.act === 'plunge' ? 1 : .45); a[f] = p;
    const h = battle.horseOf(m.idx, t), turn = prevYaw === null ? 0 : abs(wrapA(h.yaw - prevYaw)) / DT; prevYaw = h.yaw;
    if (!h.ridden && h.speed > .3) q += TAU * DT / R.strideTime(max(.6, h.speed), SIZE); else if (!h.ridden && turn > .4) q += TAU * DT / R.strideTime(max(.6, 1.1 * turn), SIZE); else if (h.ridden) q = p; b[f] = q; }
  PH.set(m.idx, a); PHL.set(m.idx, b); }
const phAt = (map, i, t) => { const arr = map.get(i), fr = clamp((t - battle.from) * battle.fps, 0, NF - 1), f0 = floor(fr), f1 = min(NF - 1, f0 + 1); return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0); };
const spdAt = (i, t) => battle.record.SPD[round(clamp((t - battle.from) * battle.fps, 0, NF - 1)) * NM + i];
// the sliding stop (horse-riding S5) on a copy: how far the horse sits back for how hard the record stops it (I13-1)
const decel = (i, t) => t > 8.2 && t < 18.6 ? max(0, (spdAt(i, t - .15) - spdAt(i, t + .15)) / .3) : 0;
// the bogged horse lives (the record's P2: B.bogAct, each rider his own, I13-13): a rear is the horse skill's rear through the crowd's `rear` entry (up a quarter of the act, held, down a quarter); a plunge heaves
// the forehand up twice and sinks back, the legs working; a lash is the rider bent over the neck urging it on, shouting (his sword arm is not moved: no arm move the story does not name)
const bogPose = (id, t) => { const a = B.bogAct(id, t); if (!a) return null; const k = a.k;
  return a.act === 'rear' ? { rear: .8 * k, pitch: -.1 * k, expr: 'shock' } : a.act === 'plunge' ? { rear: .34 * k * (.5 + .5 * abs(sin(a.u * TAU))), stride: .5 * k, pitch: .12 * k, expr: 'angry' } : a.act === 'lash' ? { rear: .08 * k, stride: .3 * k, pitch: .32 * k, expr: 'fury' } : null; };
// a riderless horse wheeling on its hinds lifts its forehand a little as it comes round (the record's plan.bolt)
const wheelOf = (i, t) => { const h0 = battle.horseOf(i, t - .05), h1 = battle.horseOf(i, t + .05); if (h0.ridden || h1.ridden) return 0; return clamp(abs(wrapA(h1.yaw - h0.yaw)) / .1 / 2.4); };
// the valley's mud (I13-1): where it is (x 29 down to 7), when each horse goes in and comes out, how deep a horse stands in it. In it the first rank flounders (the legs work faster than the ground goes by,
// the horse plunges, the rider is thrown about); the ranks behind brake on their haunches into it (the record's own deceleration), and each rider is pitched onto his horse's neck as it stops under him
const mudAt = x => sm(31, 29, x) * sm(3, 7, x), SINK = .22, FRONT_RANK = new Set(['qiC0a', 'qiC0b', 'qiBrk']), MUD_T = new Map();
for (const m of CAV_MEN) { let tIn = 99, tOut = 99; for (let t = 6; t < BT_END; t += 1 / 30) { const x = battle.where(m.idx, t).x; if (tIn === 99 && x < 30) tIn = t; if (x < 5) { tOut = t; break; } } MUD_T.set(m.idx, [tIn, tOut]); }
const churn = (i, t) => { const [a, b] = MUD_T.get(i); return 2.4 * clamp(t - a, 0, b - a); };
// an archer copy draws toward his own release and lets go on it (hammer-and-anvil's)
const releases = new Map(); for (const a of battle.arrows) { const id = typeof a.by === 'number' ? battle.men[a.by].id : a.by; (releases.get(id) ?? releases.set(id, []).get(id)).push(a.t0); }
const drawOf = (id, t) => { const L = releases.get(id); if (!L) return .25; let k = .25; for (const r of L) { if (t >= r - 1.4 && t < r) k = max(k, sm(r - 1.4, r - .5, t)); if (t >= r && t < r + .5) k = max(k, .25 * (1 - sm(r, r + .5, t))); } return k; };
// (B-25) NUDGE: a dead man lying where a kit horse runs is moved aside once for the whole clip (filled once the heroes are made); KIT_ARCH: the archers a kit draws this frame (their copies are not drawn)
const NUDGE = new Map(), KIT_ARCH = new Set();
const NEAR_WALL = new Set(['clack', 'burst', 'breach', 'bolt', 'closed', 'rear', 'x']);
// No readable clones (the lead's note of 2026-12-12, from clip 12's critic): three templates of a kind wherever its faces can be read, one where the lens is far (the draws budget). A man's template is his id's,
// so a rider has the same face in the saddle (cavA) and where he fell (cavF).
const TPL = { wallA: NEAR_WALL, archA: new Set(['burst', 'breach', 'bolt', 'closed', 'down', 'drum', 'reach', 'hold', 'x']), resA: new Set(['down', 'drum', 'reach', 'hold', 'x']), footA: new Set(['boom', 'corps', 'x']),
  cavA: new Set(['ahead', 'under', 'mud', 'volley', 'burst', 'breach', 'rear', 'x']), cavF: new Set(['volley', 'burst', 'breach', 'bolt', 'closed', 'rear', 'x']) };
const TPLH = new Map(), tplOf = key => { let v = TPLH.get(key); if (v === undefined) { const s = String(key); let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; TPLH.set(key, v = h); } return v; };
const LISTS = {
  luCavA: t => LCAV.map(m => ({ ...manL(m, t, 3, { expr: 'grim', lean: .42 + breath(m.i, t, 1.5), headYaw: glance(m.i, t, .08) }), ...swordArm(m.i), y: F, gallop: 0, ...horseLife(m.i, t) })),   // (clip12.js 304: "riders low over their horses' necks, the muzzles held, silent as stone")
  wallA: (t, name) => { const out = [], k2 = NEAR_WALL.has(name) ? 2 : 1;
    for (const u of [...B.LU_WALL, 'luFill']) for (const st of battle.list(u, t)) { if (name === 'clack' && WALL_FULL.includes(st.id)) continue; const e = foot(st, t, { template: st.idx % k2 }), i = st.idx;
      if (!(st.dead > 0) && !(st.attack > 0) && st.speed < .6 && (u !== 'luFill' || t > E.CLACK2 - .15)) { const tc = (u === 'luFill' ? E.CLACK2 : E.CLACK) + (hsh(i, 21) - .5) * .05, k = sm(tc - .1, tc, t), j = bump(t, tc - .02, .3), b = breath(i, t, 1.5);
        Object.assign(e, { armL: 1.12 + .2 * k + b + .1 * j, elbowL: 1.1 + .1 * k, armR: -.28, elbowR: .85, crouch: max(e.crouch ?? 0, .3 - .13 * k + .5 * b), lean: (st.lean ?? 0) + .16 + .04 * k + .07 * j, expr: e.expr ?? (hsh(i, 2) < .22 ? 'fear' : hsh(i, 2) < .62 ? 'grim' : 'stern') }); }
      const nd = NUDGE.get(st.id); if (nd && st.dead > 0) { const k = clamp(st.dead * 1.6); e.x += nd[0] * k; e.z += nd[1] * k; }   // (B-25: a man thrown down where a kit horse runs lies a little aside, from his fall on, in every shot: never culled)
      out.push(e); }
    // (B-25: round 06's captain, a shield man's copy drawn in `archers` only, is gone: the cast's luCaptain0 stands at the flank in every shot)
    return out; },
  archA: t => B.LU_ARCH.flatMap(u => battle.list(u, t).filter(st => !KIT_ARCH.has(st.id)).map(st => { const e = foot(st, t), o = ROW_OFF.get(st.id); if (o) { e.x += o[0]; e.z += o[1]; } if (!(st.dead > 0)) { e.draw = drawOf(st.id, t); e.expr ??= 'stern'; } return e; })),
  resA: t => [...B.LU_RES.flatMap(u => battle.list(u, t).map(st => foot(st, t, { expr: 'grim', crouch: .82 + breath(st.idx, t, 1.5), lean: .22, headYaw: glance(st.idx, t, .3) }))),
    ...LU_DM.map(m => ({ x: m.x, y: m.y, z: m.z, yaw: EAST, phase: 0, stride: 0, tall: 1, key: m.id, template: 0, expr: 'grim', crouch: .82 + breath(m.i, t, 1.5), lean: .22, headYaw: glance(m.i, t, .3) }))],
  footA: t => FOOT_UNITS.flatMap(u => battle.list(u, t).filter(st => !B.isBearer(st.id)).map(st => foot(st, t, st.dead > 0 ? {} : { expr: st.expr ?? (st.speed > 3 ? 'fierce' : 'stern') }))),
  footB: t => FOOT_UNITS.flatMap(u => battle.list(u, t).filter(st => B.isBearer(st.id)).map(st => foot(st, t, st.dead > 0 ? {} : { expr: 'fierce', armR: CARRY.foot[0] + .028 * sin(t * (1.1 + hsh(st.idx, 9)) + st.idx), elbowR: CARRY.foot[1], armRz: CARRY.foot[2] + .02 * sin(t * (.8 + hsh(st.idx, 10)) + st.idx * 2) }))),
};
// the horse, three ways (hammer-and-anvil's crowds): in the saddle, the horse alone once its rider is shot (the record: it pulls up and stands; the four from the breach wheel and bolt back out first), the body
// where it fell. Haldor and Bors, 120 m off, are two copies at their marks
let cavT = -1, cavN = '', CAV = null, CUR = ''; const HEROES = []; let ACT = [], AFTER = [];   // (B-25: AFTER, the heroes lying where they fell in the shots after their own)
// (round 06 of the Opus Longspoon builder, the reviews' 'riders beside a hit do not react': a rider within 7 m of one of the struck heroes, from 0.08-0.38 s after the arrow (his own beat) for 1.8 s, one of three ways by his
//  own hash: looks round at the man struck (the head toward him, shock), flinches from him (leans back, the head away, fear), or his horse throws its head up (a small rear, alarm); each his own amount)
const reactTo = (e, i) => { for (const H of HEROES) { if (H.hit == null || !H.horseAt) continue; const d0 = .08 + .3 * hsh(i, 61), u = tNow - H.hit - d0; if (u < 0 || u > 1.8) continue; const p = H.horseAt(H.hit), dx = p.x - e.x, dz = p.z - e.z; if (dx * dx + dz * dz > 49 || dx * dx + dz * dz < .5) continue;
    const a = sm(0, .22, u) * (1 - sm(1.1, 1.8, u)) * (.6 + .4 * hsh(i, 62)), k = hsh(i, 63); let rel = Math.atan2(-dx, -dz) - (e.yaw ?? 0); rel = Math.atan2(sin(rel), cos(rel));
    if (k < .4) return { headYaw: clamp(rel, -1.1, 1.1) * a, expr: 'shock' }; if (k < .72) return { headYaw: -Math.sign(rel) * .45 * a, lean: (e.lean ?? 0) - .2 * a, expr: 'fear' }; return { rear: max(e.rear ?? 0, .22 * a), headYaw: clamp(rel, -.6, .6) * .5 * a, expr: 'shock' }; }
  return null; };
function cavLists(t) {
  if (t === cavT && CUR === cavN) return CAV;
  const cavA = [], cavB = [], cavL = [], cavF = [], cavFB = [];
  for (const m of CAV_MEN) { if (ACT.some(h => h.skip(m, t))) continue; const st = battle.state(m.idx, t), bearer = B.isBearer(m.id), i = m.idx, af = AFTER.find(h => h.id === m.id);   // (B-25: `closed` no longer drops the four)
    if (!st.unseated && !(st.dead > 0)) { if (af) continue; const dec = decel(i, t), mud = mudAt(st.x), wob = mud * clamp(st.speed / 1.5), front = FRONT_RANK.has(m.unit), plunge = sin(t * 8.2 + i * 1.7), bog = bogPose(m.id, t);
      const slide = front ? min(.2, dec / 32) : min(.44, dec / 11), rear = max(bog?.rear ?? 0, slide + .07 * wob * plunge * (1 - clamp(slide / .2))), pitch = min(.75, decel(i, t - .1) / (front ? 15 : 7)) + (bog?.pitch ?? 0);
      const e = { ...W({ ...AB.copyPose(st, { i, t }) }), y: gy(st) - SINK * mud, key: m.id, template: 0, phase: phAt(PH, i, t) + churn(i, t), stride: max(clamp(st.speed / 10), .62 * wob, bog?.stride ?? 0) * (1 - 2.2 * min(slide, .44)), gallop: clamp((st.speed - 6) / 6) * (1 - mud), rear,
        lean: (st.lean ?? 0) + pitch + .1 * wob * (1 + sin(t * 8.2 + i * 1.7 + 1.1)), roll: .07 * wob * sin(t * 5.3 + i * 2), expr: bog?.expr ?? st.expr ?? (rear > .15 || pitch > .25 ? 'shock' : st.speed > 6 ? 'fierce' : mud > .5 ? 'angry' : 'stern') };
      if (bearer) Object.assign(e, { armR: CARRY.horse[0] + .025 * sin(t * (1.2 + hsh(i, 9)) + i), elbowR: CARRY.horse[1], armRz: CARRY.horse[2] + .02 * sin(t * (.9 + hsh(i, 10)) + i * 2) });
      else if (st.cut == null) Object.assign(e, swordArm(i));      // the sword upright in the fist, in the charge and in the mud (HORSE_RIDING S5)
      if (!(st.dead > 0)) { const rx = reactTo(e, i); if (rx) Object.assign(e, rx); }   // (round 06, the lead: riders beside a hit react, each his own way)
      (bearer ? cavB : cavA).push(e); continue; }
    const h = battle.horseOf(i, t), wh = m.unit === 'qiBrk' ? wheelOf(i, t) : 0;
    if (!af?.keepHorse) cavL.push({ x: h.x + OX, z: h.z + OZ, yaw: h.yaw, y: groundAt(h.x, h.z) - SINK * mudAt(h.x), key: m.id, template: 0, phase: phAt(PHL, i, t), stride: max(clamp(h.speed / 10), .3 * wh, h.speed > 1.2 ? .72 : 0), gallop: clamp((h.speed - 6) / 6), rear: .32 * wh });      // (a horse that moves strides: the bolting four were sliding on legs that hardly moved, the user 2026-12-13)
    if (af) continue;   // (B-25: his body is the kit figure's, lying where he fell; his horse is the record's unless the kit keeps it)
    { const e = { ...W({ ...AB.copyPose({ ...st, stride: 0 }, { i, t }) }), y: gy(st), key: m.id, template: 0, ...(bearer && !(st.dead > .6) ? { armR: CARRY.horse[0], elbowR: CARRY.horse[1], armRz: CARRY.horse[2] } : {}) }, nd = NUDGE.get(m.id); if (nd && st.dead > 0) { const k = clamp(st.dead * 1.6); e.x += nd[0] * k; e.z += nd[1] * k; } (bearer ? cavFB : cavF).push(e); } }
  for (const [k, mk] of [['haldor', B.MARKS.haldor], ['bors', B.MARKS.bors]]) cavA.push({ x: mk[0] + OX, z: mk[1] + OZ, y: F, yaw: WEST, key: k, template: 0, phase: 0, stride: 0, gallop: 0, tall: 1, expr: 'stern' });
  cavT = t; cavN = CUR; CAV = { cavA, cavB, cavL, cavF, cavFB }; return CAV;
}
for (const k of ['cavA', 'cavB', 'cavL', 'cavF', 'cavFB']) LISTS[k] = t => cavLists(t)[k];

// ================================================================== the record's arrows (archery's war arrow as instanced shafts and streaks; AB.arrowAt: in flight on a real arc, then IN what it hit)
function createArrows(scene, max = 700) {   // (hammer-and-anvil's drawer written again here: its own module brings its test's cast with it)
  const parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]], pos = [], col = [];
  for (const [w, h, d, x, y, z, c] of parts) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const k = new T.Color(c); pos.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(k.r, k.g, k.b); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const shafts = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), max), sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .45, depthWrite: false }), max);
  for (const m of [shafts, streaks]) { m.frustumCulled = false; m.castShadow = false; scene.add(m); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(), s = V(1, 1, 1), d = V(), NZ = V(0, 0, -1), PZ = V(0, 0, 1);
  return { show(list) { let n = 0, k = 0; for (const a of list) { if (n >= max) break; d.set(...a.d).normalize(); const w = a.w ?? 1; p.set(...a.tip).addScaledVector(d, -.475); shafts.setMatrixAt(n++, m4.compose(p, q.setFromUnitVectors(NZ, d), s.set(w, w, 1)));
      if (a.streak > .05) { p.set(...a.tip).addScaledVector(d, -.5); streaks.setMatrixAt(k++, m4.compose(p, q.setFromUnitVectors(PZ, d.clone().negate()), s.set(1.4 * w, 1.4 * w, a.streak))); } }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = streaks.instanceMatrix.needsUpdate = true; } };
}
const arrowsFx = createArrows(scene, 700);
// (the Opus builder: every flying arrow was drawn 2.2 times thick with a 2.4 m streak, so one passing near the lens was a white bar across the frame (clip 14's critics' B2). Now as clip 14's: the archery
//  kit's size within 8 m of the lens, the shot's thickness from 20 m, the streak only from 6 m, an arrow in flight within 2.5 m of the glass not drawn. CAMPOS: the lens as the shot last stood it)
const CAMPOS = new T.Vector3(1e9, 0, 0), c01 = v => Math.min(1, Math.max(0, v));
function arrowsAt(t) { const out = [], c = CAMPOS; for (const a of battle.arrows) { if (t < a.t0 || ((ACT.length || AFTER.length) && (ACT.some(h => h.id === a.who) || AFTER.some(h => h.id === a.who)))) continue; const e = AB.arrowAt(a, t, { battle, ground: F }); if (!e) continue;
  const tip = [e.p[0] + OX, e.p[1], e.p[2] + OZ], dd = Math.hypot(tip[0] - c.x, tip[1] - c.y, tip[2] - c.z); if (e.flying && dd < 2.5) continue; const ww = 1 + 1.2 * c01((dd - 8) / 12);
  // (round 07, the lead's leftovers, F-07: a miss lay along its last flight, a few degrees under the level, so it lay flat in the mud; ARCHERY S4's stand in the ground: the shaft turned down to
  //  55 degrees on its own heading, the tip 0.2 m in, over the last 0.12 s of its flight so it does not snap)
  let d = e.d; if (a.into !== 'body' && a.to[1] < .4) { const k = e.flying ? c01((t - (a.t0 + a.T - .12)) / .12) : 1; if (k > 0) { const hz = Math.hypot(e.d[0], e.d[2]) || 1, w = [e.d[0] / hz * .57, -.82, e.d[2] / hz * .57], m = [e.d[0] + (w[0] - e.d[0]) * k, e.d[1] + (w[1] - e.d[1]) * k, e.d[2] + (w[2] - e.d[2]) * k], n = Math.hypot(...m) || 1; d = m.map(v => v / n);
    if (!e.flying) { tip[0] = a.to[0] + OX + d[0] * .2; tip[1] = a.to[1] + F + d[1] * .2; tip[2] = a.to[2] + OZ + d[2] * .2; } } }
  out.push({ tip, d, streak: e.flying ? 2.4 * c01((dd - 6) / 6) : 0, w: e.flying ? ww : min(ww, 1.7) }); } arrowsFx.show(out); }
// ================================================================== dust on the plain, mud in the valley, under every horse that moves (the acting kit's instanced dust; the bursts are the film's, I13-5)
const dust = A.createDustInstanced(scene, { color: 0xc9b58c, max: 700, life: .8, size: 2.4, opacity: .5 }), mudFx = A.createDustInstanced(scene, { color: 0x5b3d2a, max: 500, life: .55, size: 1.1, opacity: .9 });
for (const m of CAV_MEN) for (let t = 1 + hsh(m.idx, 31) * .25; t < 22; t += .25) { const st = battle.state(m.idx, t); let x = st.x, z = st.z, v = st.speed;
  if (st.unseated || st.dead > 0) { if (m.unit !== 'qiBrk') continue; const h = battle.horseOf(m.idx, t); x = h.x; z = h.z; v = h.speed; }      // (the four riderless horses bolting back out through the mud)
  if (v < 2) continue; const wet = x < 30.5;
  (wet ? mudFx : dust).burst({ t, kind: 'skid', at: [x + OX, groundAt(x, z) + .05, z + OZ], dir: [1, 0], strength: wet ? .7 + v / 10 : .5 * clamp(v / 11), n: wet ? 10 : 5, low: wet ? .8 : .6, back: 0, size: wet ? .42 : .55 }); }

// ================================================================== what each shot draws (the draws budget: a shot draws the armies its lens can see; '!' gives an army shadows)
// (B-25, the user: "Some soldiers just disappeared ... why do you make it disappear instead of keeping it there?" (EP/build-critic/longspoon/VANISH.md). Every army is drawn in every shot of Luvale's
//  side: an instanced crowd outside the frame is culled by its bounding sphere and costs no draw. Only Qi's two drum shots, 120 m off with the fog between, leave Luvale's side out. '!' gives an army shadows)
const ALL = 'wallA archA resA cavA cavB cavL cavF cavFB footA footB luCavA';
const ON = {
  boom: 'footA footB', corps: 'footA footB', charge: ALL, ahead: 'cavA! cavB! ' + ALL, whip: 'footA! footB! ' + ALL, under: 'cavA! cavB! ' + ALL, mud: 'cavA! cavB! ' + ALL, clack: 'wallA! ' + ALL,
  rank: 'archA! ' + ALL, order: 'archA! ' + ALL, sky: ALL, volley: 'cavA! cavB! cavL! cavF! cavFB! ' + ALL, burst: 'wallA! cavA! ' + ALL, breach: 'wallA! cavA! cavF! ' + ALL, bolt: 'wallA! cavL! cavF! ' + ALL,
  closed: 'wallA! cavL! ' + ALL, down: 'archA! ' + ALL, rear: 'wallA! cavA! cavL! ' + ALL, stopped: ALL, drum: 'archA! ' + ALL, reach: ALL, hold: ALL, x: ALL,
};
// (an army named twice: the '!' one wins)
for (const n of Object.keys(ON)) { const m = new Map(); for (const w of ON[n].split(' ').filter(Boolean)) { const k = w.replace('!', ''); m.set(k, (m.get(k) ?? false) || w.endsWith('!')); } ON[n] = [...m].map(([k, sh]) => k + (sh ? '!' : '')).join(' '); }
const QI_SHOT = new Set(['boom', 'corps']), DUST_SHOT = new Set(['corps', 'charge', 'ahead', 'whip', 'under', 'mud', 'volley', 'burst', 'bolt', 'stopped', 'sky', 'strike']);
ON.hollow = 'luCavA! ' + ALL; ON.strike = ON.strikeD = ON.breach; ON.archers = 'archA! ' + ALL;
for (const n of ['strike', 'strikeD']) { NEAR_WALL.add(n); TPL.cavA.add(n); TPL.cavF.add(n); TPL.archA.add(n); } for (const n of ['archers', 'rank', 'order']) { TPL.archA.add(n); NEAR_WALL.add(n); }
// (B-25: the B-19 thinning that drew only the N nearest of each army round a shot's few is gone: it dropped men mid-shot as the nearest changed (the teal-board soldier in `bolt`). Five in focus is the lens's
//  depth of field (fewSharp), never a man taken away. The cull keeps only a copy whose body the lens would be inside (1 m); round 05's culls (2.2-3 m of the lens, a kit horse's body box, 7 m round the four
//  in `burst`) made men blink out as a lens or a horse came near: the copies a kit figure stands in for are left out by name (KIT_ARCH, the heroes' own ids), and a man lying where a kit horse runs is NUDGEd)
function cull(list) { if (!list.length) return list; const c = CAMPOS; return list.filter(e => Math.hypot(e.x - c.x, e.z - c.z) >= 1.0 || Math.abs((e.y ?? F) + 1 - c.y) > 1.6); }
function bodies(t, name = '') {
  tNow = t; name = name === 'volleyD' ? 'volley' : name === 'strikeD' ? 'strike' : name; CUR = name;   // (the down shots draw what the hit shots draw)
  const qi = QI_SHOT.has(name), lu = !qi, near = name === 'clack' || name === 'x', rank = RANK_SHOT.has(name);
  for (const f of dms) f.visible = qi; for (const m of steps) m.visible = qi; QD.forEach((d, i) => { d.visible = qi && NORTH.includes(i); });      // (the south three drums are behind both of Qi's lenses)
  // (B-25: the duke, Corin, their horses, the covered drums, the drumstick and the archers' captain are where they are in every shot of Luvale's side: before, a shot not on a list switched them off)
  for (const f of wallMen) f.visible = near; for (const f of [lucian, corin, hLu, hCo, capFig]) f.visible = lu;
  sets.luDrums.forEach((d, i) => { d.visible = sets.covers[i].visible = lu; }); stick.visible = lu;
  if (qi) { play(t); for (const i of NORTH) DR.drumAnswer(QD[i], BT[i], t); }
  if (near) wallAt(t);
  if (lu) { leadersAt(t); captainAt(t); }
  rankAt(t, rank);
  ACT = HEROES.filter(h => h.shots.includes(name)); AFTER = HEROES.filter(h => h.after?.includes(name));
  for (const h of HEROES) h.show(ACT.includes(h) ? 'on' : AFTER.includes(h) ? 'after' : 'off'); for (const h of ACT) h.at(t); for (const h of AFTER) h.atAfter(t);
  KIT_ARCH.clear(); for (const h of ACT) if (h.aid !== undefined && !h.mounted) KIT_ARCH.add(typeof h.aid === 'number' ? battle.men[h.aid].id : h.aid); if (rank) for (const id of RANK_IDS) KIT_ARCH.add(id);
  const on = new Map((ON[name] ?? '').split(' ').filter(Boolean).map(s => [s.replace('!', ''), s.endsWith('!')]));
  for (const [k, a] of Object.entries(ARMIES)) { if (!on.has(k)) { for (const m of a.meshes) m.visible = false; continue; } const list = cull(LISTS[k](t, name)); if (a.k > 1) for (const e of list) e.template = tplOf(e.key) % a.k;   // (B-25: a man's face is his own in every shot)
    a.army.draw(k === 'cavL' ? standHorse(list, t) : copyLife(list, t)); cullTo(a, list); for (const m of a.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && on.get(k); } }
  if (qi) arrowsFx.show([]); else arrowsAt(t);
  const d = DUST_SHOT.has(name); dust.group.visible = mudFx.group.visible = d; if (d) { dust.update(t); mudFx.update(t); }
  DRAWN.name = name; DRAWN.t = t;
}
const DRAWN = {};

// ================================================================== faces (facial-acting): the drummers on the beat, the wall's three, the duke and Corin
const actors = { lucian, corin, wall0: wallMen[0], wall1: wallMen[1], wall2: wallMen[2], drummer0: dms[0], drummer1: dms[1], drummer2: dms[2] };
const toPile = () => P(20, 5.5, 2), toField = () => P(5, 5.5, 1), toWest = () => P(60, 5.5, -14), toDrum = () => CMD_C.clone(), toBoards = () => P(-12, 5.5, 0);
// (B-25: the faces run on the battle clock: their cuts are each shot's first and last battle second, and a line starts at the battle second its film second is in)
const BCUTS = [...new Set(SHOTS.flatMap(s => [SH[s.name], SH[s.name] + LEN[s.name]]))], lineAt = id => { const l = LINES.find(q => q.id === id); return { ...l, start: btAt(l.start + 1e-3) - 1e-3 }; };
const face = faceScript({ cast: actors, duration: 33, cuts: BCUTS,
  opening: { lucian: 'fear', corin: 'neutral', wall0: 'fear', wall1: 'resolve', wall2: 'doubt', drummer0: 'fury', drummer1: 'resolve', drummer2: 'fury' },
  beats: [
    ...dms.flatMap((f, k) => DR.drumFace("drummer" + k, BT[NORTH[k]], { base: k === 1 ? 'resolve' : 'fury', look: toWest })),
    { who: 'wall0', t: .05, emotion: 'fear', amount: .6, look: toPile }, { who: 'wall1', t: .05, emotion: 'resolve', amount: .5, look: toPile }, { who: 'wall2', t: .05, emotion: 'doubt', amount: .55, look: toPile },
    { who: 'wall1', t: E.CLACK - .15, emotion: 'shout', amount: .9, look: toPile, snap: true }, { who: 'wall0', t: E.CLACK - .05, emotion: 'resolve', amount: .7, look: toPile }, { who: 'wall2', t: E.CLACK - .1, emotion: 'fury', amount: .7, look: toPile },
    { who: 'wall1', t: E.CLACK + .5, emotion: 'resolve', amount: .7, look: toPile }, { who: 'wall0', t: E.CLACK + .8, emotion: 'fear', amount: .4, look: toPile },
    { who: 'lucian', t: .05, emotion: 'fear', amount: .55, look: toField }, { who: 'corin', t: .05, emotion: 'neutral', amount: 1, look: toField },
    { who: 'lucian', t: E.RAM + .1, emotion: 'alarm', amount: .7, look: toBoards, snap: true }, { who: 'corin', t: E.RAM + .3, emotion: 'neutral', amount: 1, look: toBoards },
    { who: 'lucian', t: E.GET_DOWN - .5, emotion: 'fear', amount: .8, look: toDrum }, { who: 'corin', t: E.GET_DOWN + .2, emotion: 'doubt', amount: .45, look: 'lucian' },
    // (B-25: at the drum he is eager, sure the day is won: "They're stuck in the mud—now's our chance! Let our reserve cavalry out!"; his eyes on the stuck horses, then on the drumstick as his hand goes; the catch
    //  stops him: alarm at Corin, then doubt)
    { who: 'lucian', t: luWalk.end - .2, emotion: 'joy', amount: .55, look: toField }, { who: 'corin', t: CO_GO - .3, emotion: 'neutral', amount: 1, look: 'lucian' },
    { who: 'lucian', t: E.REACH - .3, emotion: 'joy', amount: .7, look: stickPt }, { who: 'lucian', t: E.CATCH + .1, emotion: 'alarm', amount: .8, look: 'corin', snap: true }, { who: 'lucian', t: SH.hold + .9, emotion: 'doubt', amount: .7, look: toField },
    { who: 'corin', t: E.CATCH + .45, emotion: 'fury', amount: .3, look: 'lucian' }, { who: 'corin', t: SH.hold + .7, emotion: 'fury', amount: .3, look: toField },
  ],
  lines: [{ ...lineAt('lu-reserve'), who: 'lucian', est: TAKE.lu, to: toPile, emotion: 'joy', amount: .8, after: 'joy' }] });
const FACES = { rank: ['cap'], order: ['cap'], archers: ['cap'], volley: ['h0'], volleyD: ['h0'], rear: ['h5'], mud: ['h6'], burst: ['h1'], breach: ['h1'], strike: ['h2'], strikeD: ['h2'], boom: ['drummer0', 'drummer1', 'drummer2'], corps: ['drummer0', 'drummer1', 'drummer2'], clack: ['wall0', 'wall1', 'wall2'], down: ['lucian', 'corin'], stopped: ['lucian', 'corin'],
  drum: ['lucian', 'corin'], reach: ['lucian', 'corin'], hold: ['lucian', 'corin'] };
let face2 = null, actors2 = {};
function applyFaces(t, names) { const a = names.filter(n => actors[n]), b = names.filter(n => actors2[n]); for (const n of a) actors[n].updateMatrixWorld(true); if (a.length) face.apply(t, a, { headShare: .22 }); if (b.length && face2) { for (const n of b) actors2[n].updateMatrixWorld(true); face2.apply(t, b, { headShare: .22 }); } }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { keep: t => { const n = shotAt(t).name, bt = btAt(t); bodies(bt, n); applyFaces(bt, FACES[n] ?? []); } };   // (B-25: the film second's shot, posed at its battle second)

// ================================================================== the lenses (Longspoon's own metres: x east, y up, z south). At most five in focus, by the lens (fewSharp); a heavy blow shakes it (impactCam), a quiet shot never
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), { ...o, share: .8, behind: Math.min(o?.behind ?? 6, 3) });
const fixed = (pos, look, fov, rate = .02, from = 0, arc = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate, arc });
const SOFT = { tier: () => ({ stop: 0, shake: .06, punch: .022, roll: .007 }) }, DRUM = { tier: () => ({ stop: 0, shake: .07, punch: .025, roll: .008 }) };
const riderHead = (id, t = tNow) => { const s = battle.state(id, t); return P(s.x, gy(s) + (s.unseated || s.dead > 0 ? .5 : 2.5), s.z); };
const horseHead = (id, t = tNow) => { const h = battle.horseOf(id, t); return P(h.x, groundAt(h.x, h.z) + 1.9, h.z); };
const nearest = (ids, pt, n) => () => ids.map(id => riderHead(id)).sort((a, b) => a.distanceTo(pt) - b.distanceTo(pt)).slice(0, n);
const FRONT = battle.men.filter(m => ['qiC0a', 'qiC0b', 'qiBrk'].includes(m.unit)).map(m => m.id), BRK = [0, 1, 2, 3].map(i => 'qiBrk:' + i), FILL = battle.men.filter(m => m.unit === 'luFill').map(m => m.id);
const massAt = t => { let x = 0, n = 0; for (const m of CAV_MEN) if (m.unit === 'qiC1' || m.unit === 'qiC2') { x += battle.where(m.idx, t).x; n++; } return { x: x / n + OX, z: OZ, dir: [-1, 0] }; };
const lead = t => { const s = battle.where('qiC0a:3', t); return { x: s.x + OX, z: s.z + OZ }; };
const over = Camera.overTheMass(massAt, { at: SH.charge, len: LEN.charge, back: [15, 7], up: [9, 5.5], side: [3, 1], ahead: [66, 50], lookY: [2.4, 2.2], fov: 30, roll: [4, -2], ground: F });
// (B-25 with B-28: the charge "roars at full lungs" (OPPS-clip13.md row 1), three test scenes COPIED for round 01's `hooves`:
//  ahead: HORSE_RIDING V `ahead4` (horseRidingMoves.js 530): the lens ahead of the front rank, backing away slower than it comes (3.94 to 3.94-.37/s horse lengths ahead, .54 aside, .33 of the
//   rider's top up), looking 1.04 lengths behind the lead at .52 of his head's height, fov 44; the riders' battle cry ('fierce': mouth open) faces the lens
//  whip: CAMERA_SHOTS S6 `whip` (cameraShotsFilm.js 351): the cut lands on a roaring footman's face for 1 frame, then whips out in 11 to a lens at the knee 2.9 m beside his run, 2.5 m ahead and
//   giving ground at 4.2 m/s, so the runners catch it and pass; the footman runs at the north edge of the inner north column, the lens on the open side
//  under: HORSE_RIDING V `under4` (horseRidingMoves.js 531-534): on the ground where the lead will be .48 s in, in the widest gap between the files near him, .1 of the top up, looking back 4.35 lengths
//   at .61 of the top, fov 50, creeping .3 m/s: the rows come at it and go by on both sides as they reach the wet clay
const RM0 = (() => { try { return R.mountMeasure(hQis[0]); } catch { return R.mountMeasure(R.createRideHorse({ name: 'measure', size: SIZE })); } })(), LB = RM0.length ?? 2.4, YTOP = RM0.head + .3, HY = RM0.head;
const LEAD_ID = 'qiC0a:3', leadS = t => { const s = battle.state(LEAD_ID, t); return { x: s.x + OX, z: s.z + OZ, yaw: s.yaw }; };
// (b25 r3 frames: at the test's 3.94 lengths our horses' 3.62 m put the rank 14 m off and no mouth could be read: 1.9 lengths, giving ground .3 a second, fov 34 (INVENTIONS I13-b25f))
const AHEAD = t => { const s = leadS(t), k = t - SH.ahead, f = [-sin(s.yaw), -cos(s.yaw)], r = [-f[1], f[0]], a = (1.9 - .3 * k) * LB;
  return { pos: V(s.x + f[0] * a + r[0] * .54 * LB, F + .42 * YTOP, s.z + f[1] * a + r[1] * .54 * LB), look: V(s.x - f[0] * 1.04 * LB, F + .85 * HY, s.z - f[1] * 1.04 * LB), fov: 34, roll: 0 }; };   // (b25 r4: at .52 of the head's height the horses' heads filled the frame and the riders' faces were cut by its top: the look at .85, the lens at .42 of the top)
const RUN_ID = (() => { const l = battle.list('qiNi0', SH.whip); if (!l.length) return null; const z0 = min(...l.map(s => s.z)); return l.filter(s => s.z < z0 + 1.2).sort((a, b) => a.x - b.x)[0].id; })();
const runS = t => { const s = battle.state(RUN_ID, t); return { x: s.x + OX, z: s.z + OZ, yaw: s.yaw }; };
const RUN_FACE = t => { const s = runS(t), f = [-sin(s.yaw), -cos(s.yaw)], a = -25 * PI / 180, d = [f[0] * cos(a) - f[1] * sin(a), f[0] * sin(a) + f[1] * cos(a)], hd = V(s.x, F + 1.55, s.z);   // (b25 r3: at 1.35 m the lens was inside his swinging arm: 2.3 m)   // (frameFor's close-up: 32 degrees off his front, the head over half the picture)
  return { pos: V(hd.x + d[0] * 2.3, hd.y - .05, hd.z + d[1] * 2.3), look: hd.clone().add(V(0, -.08, 0)), fov: 30, roll: 12 * PI / 180 * .3 }; };
const WHIP = RUN_ID ? whipIn(travelCam(runS, { side: 1, dist: 2.9, height: .45, ground: F, lookUp: 1.1, ahead: 2.5, gain: -4.2, aim: .3, fov: 46, tilt: 4, from: SH.whip }), { at: SH.whip, frames: 11, hold: 1, from: RUN_FACE }) : AHEAD;
const UNDER = (() => { const tp = SH.under + .48, s = leadS(tp), f = [-sin(s.yaw), -cos(s.yaw)], r = [-f[1], f[0]];
  const rights = battle.men.filter(m => FRONT_RANK.has(m.unit) || m.unit === 'qiC1').map(m => battle.state(m.idx, tp)).filter(q => !q.unseated && !(q.dead > 0)).map(q => ((q.x + OX - s.x) * r[0] + (q.z + OZ - s.z) * r[1])).sort((a, b) => a - b);
  let best = 0, room = -1; for (let i = 0; i < rights.length - 1; i++) { const g = rights[i + 1] - rights[i]; if (g > room && abs(rights[i] + g / 2) < 2 * LB) { room = g; best = rights[i] + g / 2; } }
  const P0 = [s.x + r[0] * best, s.z + r[1] * best]; console.info('clip13 b28 under', JSON.stringify({ gap: +room.toFixed(2), at: +best.toFixed(2), runner: RUN_ID, lb: +LB.toFixed(2) }));
  return t => { const u = t - SH.under; return { pos: V(P0[0] + f[0] * .3 * u, F + .1 * YTOP, P0[1] + f[1] * .3 * u), look: V(P0[0] - f[0] * 4.35 * LB, F + .61 * YTOP, P0[1] - f[1] * 4.35 * LB), fov: 50, roll: 0 }; }; })();
const wide = Camera.turningWide({ at: SH.stopped, len: LEN.stopped, centre: [2 + OX, F + 1, OZ], az: [283, 272], r: [36, 32], h: [14, 11.5], fov: 42 });
// charge: CROWD_SHOTS S4's turning wide (Camera.turningWide, as `stopped`), both hosts closing, the wall and the charge in one frame, 20 degrees in 2.1 s (B-18: round 04's was a still)
{ const tm = SH.corps + 1.2, fw = FOOT_N.map(m => battle.where(m.id, tm)); console.info('clip13 r06 corps facts', JSON.stringify({ foot: [fw.reduce((a, q) => a + q.x, 0) / fw.length, fw.reduce((a, q) => a + q.z, 0) / fw.length].map(v => +v.toFixed(1)), xs: [Math.min(...fw.map(q => q.x)), Math.max(...fw.map(q => q.x))].map(v => +v.toFixed(1)), zs: [Math.min(...fw.map(q => q.z)), Math.max(...fw.map(q => q.z))].map(v => +v.toFixed(1)), drums: DRUM_AT })); }
const CAV_MID = (() => { const tm = SH.charge + 1.0, w = CAV_MEN.map(m => battle.where(m.id, tm)), x = w.reduce((a, q) => a + q.x, 0) / max(1, w.length), z = w.reduce((a, q) => a + q.z, 0) / max(1, w.length); console.info('clip13 r06 cavalry mid', x.toFixed(1), z.toFixed(1)); return [x, z]; })();
// (round 06 of the Opus Longspoon builder, the lead: "charge as a turning wide that shows the cavalry, not a strip on the horizon": CROWD_SHOTS S4's turningWide turned round the cavalry's own middle at the shot's middle (read
//  in the page), 30 m out and 13 m up (S4's 20 degrees down, crowdShotsFilm.js:328), not 40 m out and 10 up round the gap: 20 degrees turned in the shot)
const chargeWide = Camera.turningWide({ at: SH.charge, len: LEN.charge, centre: [CAV_MID[0] + OX, F + 1, CAV_MID[1] + OZ], az: [292, 272], r: [30, 26], h: [13, 11], fov: 42 });
// ---- the lenses, by the camera skill (CAMERA_SHOTS 11-12; the lead's note of 2026-12-12: no lens typed by hand). Every lens that is not one of the crowd skill's own moves is frameFor's: a size, a side and a
// height on its subjects as they are at the key's time. Full figures are posed for it; copies are their feet and crowns from the record, picked by a rule (who is struck in the shot's window, who is nearest
// the breach), so a lens follows its men when the battle plan changes. Every hold pushes: 8% a second on faces, 5% on a group, from the shot's first frame to its last.
const copyPts = (id, t, tall = 2.0) => { const s = battle.state(id, t), y = gy(s); return [P(s.x, y, s.z), P(s.x, y + (s.unseated || s.dead > 0 ? .6 : tall), s.z)]; };
const riderPts = (id, t) => copyPts(id, t, 2.9);
const horsePts = (id, t) => { const h = battle.horseOf(id, t), y = groundAt(h.x, h.z); return [P(h.x, y, h.z), P(h.x, y + 1.9, h.z)]; };
const midOf = pts => pts.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / pts.length);
const lazy = (make, name) => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t, name); } return c(t, k); }; };   // (B-25: t is a battle second; the shot is named, since battle seconds repeat)
const framed = (name, subject, at_, opts, { rate = .08, arc = 0, rise = 0 } = {}) => lazy(() => { if (typeof opts === 'function') { bodies(at_, 'x'); opts = opts(); }
  const c = framedShot({ pose: tt => bodies(tt, 'x'), subject, keys: [{ t: at_, ...opts }] }); FITS[name] = c.keys.map(k => k.c.fit); return pushIn(c, { from: SH[name], rate, arc, rise }); }, name);
const FITS = {};
const struck = (a, b) => battle.downs.filter(d => d.cause === 'unseat' && d.t >= a && d.t < b).sort((p, q) => p.t - q.t);
// the rider of `volley`: the first struck in its window (the next is at the pile's other end, 27 m off)
// (B-25: the volley's close rider is the one with open ground on one side, so the struck lens stands clear of the pile with nobody taken away (EP/build-critic/clip13/b25/edge.mjs: qiC1:0, the pile's
//  south end, struck 12.37 by luAN:9 of the north flank; nobody between him and a lens on his south side). Round 05's was the first struck, qiC1:11, in the pile's middle: three riders stood in the lens)
const V1 = struck(SH.volley - .2, SH.burst).find(d => d.id === 'qiC1:0')?.id ?? struck(SH.volley, SH.burst)[0]?.id ?? FRONT[0], V2 = [V1];
// the rider of `rear`: the first struck in its window from a horse that is rearing; beside him the nearest rider whose horse rears as he falls
const R1 = (struck(SH.rear, SH.stopped).find(d => B.bogAct(d.id, d.t - .02)?.act === 'rear') ?? struck(SH.rear, SH.stopped)[0])?.id ?? 'qiC0b:1', R1_AT = battle.downs.find(d => d.id === R1 && d.cause === 'unseat')?.t ?? E.HIT3;
const R2 = FRONT.filter(id => id !== R1 && !battle.state(id, R1_AT + .3).unseated && B.bogAct(id, R1_AT + .3)?.act === 'rear').sort((a, b) => hypot(battle.where(a, R1_AT).x - battle.where(R1, R1_AT).x, battle.where(a, R1_AT).z - battle.where(R1, R1_AT).z) - hypot(battle.where(b, R1_AT).x - battle.where(R1, R1_AT).x, battle.where(b, R1_AT).z - battle.where(R1, R1_AT).z))[0] ?? R1;
const HV = (() => { const st = battle.state(V1, SH.volley + .2); return { x: st.x, z: st.z }; })();   // (where he is as the arrow reaches him)
const BRK_FALL = struck(SH.breach, SH.bolt).filter(d => BRK.includes(d.id)).map(d => d.t), ramAt = midOf(BRK.map(id => riderPts(id, E.RAM)[0])).add(V(0, 1, 0)), holeAt = midOf(FILL.map(id => copyPts(id, E.CLACK2)[0])).add(V(0, 1, 0));

// ---- the struck riders as the kit's: the horse's route is the record's own for him (x, z through the mud); the archer stands where the record's archer stood and looses so that the arrow arrives on the record's frame
// (the Opus builder, 2026-12-13, as clip 14's round 04 (I14-23): ONE path through the hit, as the test's victim rides one ridePath before, through and after it (armyRushBattleChase.js line 31, PV). runDir:
//  the bogged horse labours on along its heading at 1 m/s, lurches out of the mud from 0.6 s before the arrow and goes on (stand: pulls up to a stand over that many seconds, the story's "their horses
//  stand riderless in the mud"); runDir 0: the record's own route, no stops. The test's carry (armyRushBattleJoust.js line 41). mounted: no arrow, no fall (the rear, ARMY_RUSH S23))
const LAID = [];   // (B-37: the heroes as they lie, for the next one's fall)
function makeHero(k, HID, shots, HFROM, HTO, rad = 6.5, rears = [], runDir = 0, { kind = 'side', side = -1, turns, mounted = false, stand = 0, wheel = false, slide = null } = {}) {
  const hits = battle.arrows.filter(a => a.who === HID && a.into === 'body').sort((p, q) => p.t0 - q.t0), HA = hits[0]; if (!HA && !mounted) return null;
  const heroRider = heroFigs[k].rider, heroArcher = heroFigs[k].archer, hQi = hQis[k], keys = [];
  const T0 = (HA?.hitAt ?? HTO) - .05, TL = T0 - .6;
  if (slide) { const [ts, te, v0] = slide, sp = battle.state(HID, te + .2), dAt = t => t >= te ? 0 : t >= ts ? v0 * (te - t) ** 2 / (2 * (te - ts)) : v0 * (ts - t) + v0 * (te - ts) / 2;   // (anchored where the record has him stop)
    for (let t = HFROM - 1; t <= HTO + .5 + 1e-6; t += .1) keys.push([+t.toFixed(3), sp.x + OX - runDir * dAt(t), sp.z + OZ, ...(t >= te - 1e-6 ? [{ stop: true }] : [])]); }
  else if (runDir) { const st0 = battle.state(HID, HFROM), h0 = st0.unseated ? battle.horseOf(HID, HFROM) : st0;
    const vAt = t => t < TL ? 1.0 : t < T0 ? 1.0 + 3.5 * (t - TL) / .6 : stand ? max(0, 4.5 * (1 - (t - T0) / stand)) : min(10, 5.5 + 4 * (t - T0));
    let d = 0; const dt = .02; for (let t = HFROM - 1, n = 0; t <= HTO + .5; t += dt, n++) { if (n % 5 === 0) keys.push([+t.toFixed(3), h0.x + OX + runDir * d, h0.z + OZ, ...(vAt(t) < .3 && t > T0 ? [{ stop: true }] : [])]); d += vAt(t + dt / 2) * dt; } }
  else { const rec = t => { const st = battle.state(HID, t); return st.unseated ? battle.horseOf(HID, t) : st; };
    // (wheel: the record's horse stands at the boards up to 2 s after its rider is shot; here it wheels .45 s after the arrow: the record's route with that standing cut out)
    let shift = 0; if (wheel && HA) { for (let t = HA.hitAt; t < HTO + 3; t += .05) if ((rec(t).speed ?? 0) > .6) { shift = max(0, t - (HA.hitAt + .45)); break; } }
    // (B-25, the pop-in finder's jumps in `strike` (b25/wheel.mjs measures this path): ridePath takes a horse's heading from its way, and holds it below .25 m/s; the four's horses stood at the boards and,
    //  between keys .2 s apart, the curve stepped back a few cm as it started: the horse spun round in a frame, and its slumped rider with it. Now: the horse stops at the arrow; .45 s on it wheels, a U-turn
    //  of 0.8 m radius over 1.2 s (from rest, keys every .05 s, gathering to 4.2 m/s), toward the side its route goes; then the record's route from where it runs at that speed, laid on from the turn's end)
    const J = wheel && HA ? HA.hitAt + .45 : 1e9, TW = 1.2, RW = .8; let last = null, pre = null, frz = null, FW = null;
    for (let t = HFROM - 1; t <= min(J - .01, HTO + .5 + 1e-6); t += .2) { const h = rec(t);
      if (wheel && !frz && last && (h.x > last[0] + .01 || t >= HA.hitAt)) { frz = last; const d = pre ? [last[0] - pre[0], last[1] - pre[1]] : [0, 0], n = Math.hypot(d[0], d[1]); FW = n > .05 ? [d[0] / n, d[1] / n] : [-1, 0]; }
      const p = frz ?? [h.x, h.z]; pre = last; last = p; keys.push([+t.toFixed(3), p[0] + OX, p[1] + OZ, ...((frz || (h.speed ?? 0) < .35) ? [{ stop: true }] : [])]); }
    if (wheel && HA) { const L = frz ?? last, fw = FW ?? [-1, 0], rt = [-fw[1], fw[0]], t0 = J + shift; let t1 = t0 + 2; for (let s = t0; s < t0 + 2; s += .05) if ((rec(s).speed ?? 0) >= 2 * PI * RW / TW) { t1 = s; break; }
      const r1 = rec(t1), r2 = rec(t1 + .5), sd = ((r2.x - L[0]) * rt[0] + (r2.z - L[1]) * rt[1]) < 0 ? -1 : 1, E0 = [L[0] + 2 * RW * sd * rt[0], L[1] + 2 * RW * sd * rt[1]], ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
      for (let t = J; t <= J + TW + 1e-6; t += .05) { const u = (t - J) / TW, th = PI * u * u, a = RW * sin(th), b = RW * (1 - cos(th)) * sd; keys.push([+t.toFixed(3), L[0] + fw[0] * a + rt[0] * b + OX, L[1] + fw[1] * a + rt[1] * b + OZ, ...(t === J ? [{ stop: true }] : [])]); }
      for (let t = J + TW + .1; t <= HTO + .5 + 1e-6; t += .1) { const h = rec(t1 + (t - J - TW)), w = 1 - ss((t - J - TW) / 1.2); keys.push([+t.toFixed(3), h.x + (E0[0] - r1.x) * w + OX, h.z + (E0[1] - r1.z) * w + OZ, ...((h.speed ?? 0) < .35 ? [{ stop: true }] : [])]); } } }
  const pQ = R.ridePath(keys, { horse: hQi, groundAt: gW, yaw0: R.headingOf(runDir || -1, 0), phase: .3 + .17 * k, rears, ...(slide && slide[2] > 4 && SKIDS_ON ? { skids: [[slide[0], slide[1]]] } : {}) });
  const pRider = G.perform(heroRider), putR = q => { const { x, z, yaw, ...rest } = q; act(heroRider, { x, z, yaw }, tNow, pRider.pose(tNow, { x, z, yaw }, rest)); };
  const mQ = R.createMount(hQi, heroRider, putR), SEAT = { hands: 'left', extra: cutPoses(heroRider, [1, 0, 0]).carry };
  let fall = null;
  // (B-25: skipped only a rider who would be IN his horse at that moment: within 1.6 m of the kit horse at the same time (riding, or his loose horse). Round 05's skip (every rider within `rad`, or 3.5 m of
  //  anywhere on his path, for the whole of his shots) emptied the pile round him, and the next shot had them back: men vanishing. A man lying where the kit horse runs is NUDGEd aside instead)
  const SKIP = new Set([HID]); for (let t = HFROM; t <= HTO; t += .1) { const hp = pQ.at(t); for (const m of CAV_MEN) { if (SKIP.has(m.id)) continue; const b = battle.state(m.idx, t), h = b.unseated ? battle.horseOf(m.idx, t) : null;
    if ((!b.unseated && !(b.dead > 0) && Math.hypot(b.x + OX - hp.x, b.z + OZ - hp.z) < 1.6) || (h && Math.hypot(h.x + OX - hp.x, h.z + OZ - hp.z) < 1.6)) SKIP.add(m.id); } }
  const poseHero = s => { const st = pQ.at(s); hQi.pose(st); if (!fall || s < fall.at) mQ.ride(st, { path: pQ, ...SEAT }); else { const q = fall(s); putR(q); R.finishFall(heroRider, q); } };
  if (mounted) return { k, id: HID, shots, mounted: true, skipN: SKIP.size - 1, horseAt: t => pQ.at(clamp(t, HFROM, HTO)), show: mode => { heroRider.visible = hQi.visible = mode === 'on'; heroArcher.visible = false; }, skip: m => SKIP.has(m.id), at: t => poseHero(clamp(t, HFROM, HTO)) };
  const AID = HA.by; let AB0 = null;   // (round 05: side-on to his mark with the archery test's stance, as clip 14's loose (armyRushBattleFilm.js 325, 332, 335, 379): the bow upright in his fist, not flat)
  const abody = s => { if (!AB0) { const t0 = HA.hitAt - .62, st = battle.state(AID, t0), c = W({ ...AB.copyPose(st, { i: 0, t: t0 }) }), tg = pQ.at(HA.hitAt), yawS = Math.atan2(tg.z - c.z, -(tg.x - c.x));
      const R0 = A.resolve(heroArcher, { x: c.x, z: c.z, yaw: yawS, y: gy(st) }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }); AB0 = { ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: gy(st) }; }
    return { ...AB0, phase: 0, stride: 0, lean: [.05, -.07, .1, -.03][k % 4] + .032 * sin(s * 1.9 + k), tilt: [.03, -.05, -.02, .06][k % 4] + .026 * sin(s * 1.4 + k * 2), spine: -.03 * sin(s * 2.6 + k * 3.3) }; };
  const kit = AR.createArcher(heroArcher, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(heroArcher, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  const REL = Math.round((HA.hitAt - .62) * FPS) / FPS;
  const seq = kit.shots([{ release: REL, target: s => { poseHero(s); heroRider.updateMatrixWorld(true); return heroRider.chest.localToWorld(V(.03, .12, -.16)); }   /* (round 05: mid-chest; at .3 the arrow stood through his chin and mouth (K-3)) */,
    stick: { ...AR.bodyBox(heroRider, 'chest', { armour: .03 }), poseAt: s => poseHero(s), sink: .1 }, bodyAt: abody, sink: .14, beats: { hold: 12 } }], { streaks: false });
  AR.solveShots([seq]);
  const THA = Math.round((seq.list[0].flight.hit + .49 / FPS) * FPS) / FPS;
  // (wheel: struck, he stays slumped in the saddle while the horse wheels, and goes off backwards over the croup as it bolts: he lands behind it, west, inside the boards, and it runs away from him,
  //  never back over him (c13d: the four fell off the side, and the horses wheeling beside them stood over them))
  let TH = !wheel ? THA : (() => { for (let s2 = THA + .3; s2 < THA + 1.6; s2 += 1 / FPS) { const q = pQ.at(s2), d = q.yaw - EAST; if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < .7 && (q.v ?? 0) > 1.0) return Math.round(s2 * FPS) / FPS; } return Math.round((THA + 1.6) * FPS) / FPS; })();
  poseHero(TH - 1 / FPS); fall = R.unseat(hQi, heroRider, pQ, { at: TH, kind, side, ...(turns !== undefined ? { turns } : {}), ...(kind === 'side' ? { keep: .3 } : {}), groundAt: gW, seat: { hands: 'left' } });   // (as the test: armyRushBattleChase.js line 55)
  // (B-37, the scout's INTO: heroRider3's shin lay 22 cm in heroRider4's head where the two came down by the boards. A hero's fall waits on his horse a frame at a time, up to 0.8 s,
  //  until where he lies is 0.35 m clear of every hero who lay before him, measured on the two bodies at rest)
  { const laid = () => { poseHero(fall.rest + .6); return bodyPoints(heroRider); }; let P = laid(), n = 0;
    while (n < 24 && LAID.some(Q => cloudGap(P, Q) < .35)) { n++; TH += 1 / FPS; fall = null; poseHero(TH - 1 / FPS); fall = R.unseat(hQi, heroRider, pQ, { at: TH, kind, side, ...(turns !== undefined ? { turns } : {}), ...(kind === 'side' ? { keep: .3 } : {}), groundAt: gW, seat: { hands: 'left' } }); P = laid(); }
    LAID.push(P); console.info(`clip13 hero ${k}: lies ${LAID.length > 1 ? Math.min(...LAID.slice(0, -1).map(Q => cloudGap(P, Q))).toFixed(2) : '-'} m from the nearest hero before him${n ? `, his fall ${n} frames later` : ''}`); }
  // what he held leaves his hand (HORSE_RIDING S6 `dropProp`): 3 frames after the blow his sword falls from where the fist was, turning flat, and lies where it lands
  const sw = (() => { let o = heroRider.props.sword ?? heroRider.props.weapon; if (!o) return null; while (o.parent && o.parent !== heroRider.handR) o = o.parent; return o; })(), dropT = TH + 3 / FPS, vel = [fall.vel[0] * .8, fall.vel[1] * .8];
  let lying = null, p0 = null, q0 = null, sc0 = null, flat = null, yRest = 0, tb = .3;
  const prepDrop = () => { if (!sw || lying) return; poseHero(dropT); heroRider.updateMatrixWorld(true); p0 = sw.getWorldPosition(V()); q0 = sw.getWorldQuaternion(new T.Quaternion()); sc0 = sw.getWorldScale(V());
    lying = sw.clone(true); lying.visible = false; scene.add(lying); const d = V(vel[0], 0, vel[1]); if (d.lengthSq() < 1e-4) d.set(1, 0, 0); flat = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    yRest = groundAt(p0.x - OX, p0.z - OZ) + .035; tb = Math.sqrt(2 * Math.max(.02, p0.y - yRest) / 9.8); };
  const dropAt = t => { if (!sw) return; prepDrop(); if (t < dropT) { sw.visible = true; lying.visible = false; return; } sw.visible = false; lying.visible = true;
    const u = t - dropT, ua = Math.min(u, tb), n = Math.hypot(vel[0], vel[1]) || 1, sl = u > tb ? n * .12 * (1 - (1 - clamp((u - tb) / .25)) ** 2) : 0;
    lying.position.set(p0.x + vel[0] * ua + vel[0] / n * sl, Math.max(yRest, p0.y - 4.9 * ua * ua), p0.z + vel[1] * ua + vel[1] / n * sl); lying.quaternion.slerpQuaternions(q0, flat, clamp(u / tb)); lying.scale.copy(sc0); };
  console.info(`clip13 hero ${k}: ${HID} struck by ${AID}, release ${REL.toFixed(2)}, in him ${seq.list[0].flight.hit.toFixed(2)}, lands ${fall.land.toFixed(2)}`);
  return { k, id: HID, aid: AID, arch: () => AB0, shots, from: HFROM, hto: HTO, spot: fall.spot, horseAt: t => pQ.at(clamp(t, HFROM, HTO)), land: fall.land, hit: seq.list[0].flight.hit, keepHorse: stand > 0, skipN: SKIP.size - 1,
    // (B-25: 'on' in his own shots; 'after' in every later shot: he lies where he fell, his sword where it fell, the arrow in him; his horse too if it stands (the volley's), else the record's horse is drawn)
    show: mode => { const on = mode === 'on', af = mode === 'after'; heroRider.visible = on || af; heroArcher.visible = on; hQi.visible = on || (af && stand > 0); if (lying) lying.visible = (on || af) && lying.visible; if (!on) for (const q of seq.list) { if (q.mesh) q.mesh.visible = af && q.mesh.visible; if (q.streak) q.streak.visible = false; } },
    atAfter: t => { prepDrop(); poseHero(HTO); dropAt(max(t, HTO)); seq.arrowsAt(HTO); for (const q of seq.list) if (q.streak) q.streak.visible = false; },   /* (round 05, Gemini B-04: his arrow stood in the field from the first frame) */
    skip: m => SKIP.has(m.id),
    at: t => { prepDrop(); poseHero(clamp(t, HFROM, HTO)); dropAt(t); seq.at(t, abody(t)); for (const sh of seq.list) if (t < sh.release) sh.mesh.visible = false; } };
}
// (the volley's rider: the story's "shot out of their saddles, backwards over their horses' croups, and their horses stand riderless in the mud": 'back', the horse lurching on and pulling up over 1.6 s, so
//  it stands 3 m and more beyond where he lands (B-04). The rear's rider: up on his rearing horse, not shot (ARMY_RUSH S23). The four of the breach: the record's route, 'side' off the side away from the
//  hole's middle, so their horses wheel and bolt past them, not over them)
const MUD2 = (() => { const l = battle.men.filter(m => m.unit === 'qiC1' && m.id !== V1).map(m => ({ id: m.id, s: battle.state(m.idx, E.PILE) })).filter(o => !o.s.unseated && !(o.s.dead > 0)).sort((a, b) => b.s.z - a.s.z); return l[0]?.id ?? 'qiC1:0'; })();   // (the second rank's south end: open mud on his left)
{ const h0 = makeHero(0, V1, ['volley'], SH.volley - 1.5, SH.burst + .3, 11, [], -1, { kind: 'back', stand: 1.6 }); if (h0) HEROES.push(h0);
  { const hr = makeHero(5, R1, ['rear', 'stopped'], SH.rear - 1.2, SH.stopped + LEN.stopped,   /* (B-25, the pop-in finder: `stopped` follows `rear` at the same battle second; with the kit rider shown in `rear` only, the record's copy stood 2 m off his place in `stopped`) */ 8, [{ at: SH.rear + .3, up: 9, hold: 16, down: 7 }], -1, { mounted: true, slide: [SH.rear - .9, SH.rear + .15, 2.0] }); if (hr) HEROES.push(hr); }   // (round 05: walked west into the oak and up, HORSE_RIDING S5's rear 9/16/7 (horseRidingMoves.js line 164, REAR2); the record's drift had him rear facing east)
  { const hm = makeHero(6, MUD2, ['mud'], SH.mud - 1.2, SH.clack, 8, [], -1, { mounted: true, slide: [E.PILE - .7, E.PILE + .1, 8.5] }); if (hm) HEROES.push(hm); }   // (round 05: the sliding stop, HORSE_RIDING S5)

  BRK.forEach((id, i) => { const h = makeHero(1 + i, id, ['burst', 'breach', 'archers', 'strike', 'strikeD', 'bolt'], SH.burst - .3, SH.closed + .3, 1.6, [], 0, { kind: 'back', wheel: true }); if (h) HEROES.push(h); }); }const HOLE = battle.men.filter(m => B.LU_WALL.includes(m.unit)).map(m => ({ id: m.id, d: Math.abs(battle.where(m.idx, SH.burst).z + OZ - ramAt.z) })).sort((a, b) => a.d - b.d).slice(0, 3).map(o => o.id);   // the three of the wall the four ride at
// (B-25) every hero struck from his saddle stays, lying where he fell, in every shot after his own; and a dead man (the wall's, or a rider) lying where a kit horse runs is moved aside once, for the whole clip
for (const H of HEROES) if (!H.mounted) { const names = SHOTS.map(q => q.name), last = max(...H.shots.map(n => names.indexOf(n))); H.after = names.slice(last + 1).filter(n => !QI_SHOT.has(n)); }
{ const lying = [...battle.men.filter(m => [...B.LU_WALL, 'luFill'].includes(m.unit)), ...CAV_MEN];
  for (const H of HEROES) { if (H.mounted) continue; for (let t = H.from; t <= H.hto; t += .1) { const p = H.horseAt(t), fx = -sin(p.yaw), fz = -cos(p.yaw);
    for (const m of lying) { if (m.id === H.id) continue; const st = battle.state(m.idx, t); if (!(st.dead > 0) && !st.unseated) continue; const nd = NUDGE.get(m.id) ?? [0, 0], dx = st.x + OX + nd[0] - p.x, dz = st.z + OZ + nd[1] - p.z, al = dx * fx + dz * fz, ac = -dx * fz + dz * fx;
      if (abs(al) < 1.5 && abs(ac) < .95) { const need = (ac >= 0 ? 1 : -1) * (.95 - abs(ac)); NUDGE.set(m.id, [nd[0] - fz * need, nd[1] + fx * need]); } } } }
  console.info('clip13 b25 heroes', JSON.stringify(HEROES.map(h => ({ id: h.id, skip: h.skipN, after: h.after?.length ?? 0 }))), 'nudged', JSON.stringify([...NUDGE].map(([id, v]) => id + ' ' + hypot(...v).toFixed(2)))); }
const PILE_MEN = (() => { const l = CAV_MEN.filter(m => FRONT_RANK.has(m.unit) || m.unit === 'qiC1').map(m => ({ id: m.id, s: battle.state(m.idx, E.PILE) })), zs = .55 * max(...l.map(o => o.s.z)); return l.sort((a, b) => Math.abs(a.s.z - zs) - Math.abs(b.s.z - zs)).slice(0, 5).map(o => o.id); })();
const pileAt = midOf(PILE_MEN.map(id => riderPts(id, E.PILE)[0])).add(V(0, 1, 0));
const drumPts = () => { const [lx, lz] = B.MARKS.lucianDrum, [cx, cz] = CW[0].slice(1), [dx, dz] = B.MARKS.commandDrum; return [P(dx, F, dz), P(dx, F + 1.0, dz), P(lx, F, lz), P(lx, F + 1.9, lz), P(cx, F, cz), P(cx, F + 2.2, cz)]; };
// (B-25: the B-19 thinning of `hooves`, `burst` and `bolt` (the N nearest of each army round a focus) is gone: EP/build-critic/longspoon/VANISH.md)
// ---- the two shots of a rider shot from the saddle, COPIED from the tests (the lead, 2026-12-13; INVENTIONS I13-14): `struck` is struck4 (skillTests/horseRidingMoves.js line 527 / armyRushBattleMoves.js line 185): beside the man struck,
// on the side the arrow comes from, travelling with his horse, 1.23 heads off, at his chest less .65, 1.48 heads ahead, aim 1, fov 40; `down` is down4 (armyRushBattleMoves.js 352-353, clearCam 91-97): low where he lies, from clear
// ground (AB.clearSpot over the record), 4.6-6.8 m, .6 up, looking .55, fov 42, pushing .55 m/s, drifting .16 m/s
const SHOT_NAMES = SHOTS.map(sh => sh.name), lenOf = n => LEN[n];   // (B-25: a shot's film length; its battle seconds run at the same speed)   // (round 05: from the starts; .frames is not kept by sequence(), so this was NaN and every clearSpot window empty)
const strikeCams = (H, [a, b], away = false, fixed = false) => {   // (B-25: away, the lens on the side away from the archer, where the ground is open)
  let rm; try { rm = R.mountMeasure(hQis[H.k]); if (!(rm.head > 0 && rm.chest > 0)) throw new Error('measure'); } catch { rm = R.mountMeasure(R.createRideHorse({ name: 'measure', size: SIZE })); }
  const hp = H.horseAt(H.hit), A = battle.state(H.aid, H.hit), sideA = A.z < hp.z - OZ ? 1 : -1, side = sideA * (away ? -1 : 1);   // (the horses head west: their right is north; the arrows come from the archer's side)
  // (B-25, the pop-in finder and b25/r5 frames: travelCam takes its heading from the horse's way; one of the four's horse stands at the boards before it wheels, and the lens swung round it
  //  between two frames (23.70-23.73). fixed: struck4's place, read from the horse's own yaw at the hit, held still; the lens turns to follow the horse)
  const tc0 = fixed ? (() => { const p = H.horseAt(H.hit), f = [-sin(p.yaw), -cos(p.yaw)], r = [-f[1] * side, f[0] * side], d = 1.23 * rm.head, ah = 1.48 * rm.head, P0 = V(p.x + f[0] * ah + r[0] * d, F + 2.7, p.z + f[1] * ah + r[1] * d);   /* (parity 2026-12-15: 2.7 m up, over the heads of Luvale's wall: from struck4's chest height a wall man's back filled the middle (15-strike.jpg)) */
      return t => { const h = H.horseAt(t); return { pos: P0.clone(), look: V(h.x, F + rm.chest + .25, h.z), fov: 32, roll: 0 }; }; })()   /* (the lead, 2026-12-15: fov 32 and the look on the rider, not his horse's back: at 40 the struck rider was small and soft in the first half-second) */
    : travelCam(t => H.horseAt(t), { side, dist: 1.23 * rm.head, height: rm.chest - .65, ground: F, lookUp: rm.chest - .25, fov: 40, ahead: 1.48 * rm.head, gain: 0, aim: 1, from: SH[a] });
  const struck = impactCam(tc0, [{ t: H.hit, pos: V(hp.x, F + 1.8, hp.z), weight: 1.8, shake: .03, punch: .01, felt: true }]);
  const look = [H.spot[0] - OX, H.spot[2] - OZ], f0 = SH[b], sp = AB.clearSpot(battle, { look, from: f0 + .02, to: f0 + lenOf(b), dists: [4.6, 5.6, 6.8], prefer: sideA > 0 ? 270 : 90, spread: 110 }   /* (B-25: by the archer's side, as before: "away" moves the struck lens only; with side -1 the down lens stood where the riderless horse runs on) */) /* (square to the horse's way: from behind, the horse and he stood one over the other in the picture (clip 14 round 04)) */, u = [look[0] - sp.pos[0], look[1] - sp.pos[1]], n = hypot(...u) || 1;
  const down = t => { const k = min(.55 * max(0, t - f0), max(0, sp.clear - 1.6)), o = { pos: P(sp.pos[0] + u[0] / n * k, F + .6, sp.pos[1] + u[1] / n * k), look: P(look[0], F + .55, look[1]), fov: 42, roll: .03 }, kk = max(0, t - f0), fx = o.look.x - o.pos.x, fz = o.look.z - o.pos.z, m = hypot(fx, fz) || 1; o.pos.x += -fz / m * .16 * kk; o.pos.z += fx / m * .16 * kk; return o; };
  return { struck, down: impactCam(down, [{ t: H.land, at: P(look[0], F + .3, look[1]), weight: 1.4, shake: .028, punch: .008, felt: true }]), spot: P(look[0], F + .4, look[1]) };   // (the landing felt, CAMERA_SHOTS 4)
};
const SC1 = strikeCams(HEROES.find(h => h.id === V1), ['volley', 'volleyD'], true), SC3 = strikeCams(HEROES.find(h => h.id === BRK[1]), ['strike', 'strike'], true, true);   /* (B-25: both on the open side, edge.mjs: qiBrk:1's south side has only qiBrk:2 near, a kit rider) */   /* (strikeD merged into strike, r5c: his horse's neighbours wheeled over where he lay) */   // (SC3: one of the four, struck4/down4 as the volley's)
// (faces for the struck rider and the rearing one (FACIAL_ACTING; the test's struckKeys, armyRushBattleFaces.js 33: held, pained from the frame after the hit, slack once down))
{ const H0 = HEROES.find(h => h.id === V1); actors2 = { h0: heroFigs[0].rider, h5: heroFigs[5].rider, h6: heroFigs[6].rider, h1: heroFigs[1].rider, h2: heroFigs[2].rider }; const H2 = HEROES.find(h => h.id === BRK[1]);
  actors2.cap = capFig;
  face2 = faceScript({ cast: actors2, duration: 33, cuts: BCUTS, opening: { h0: 'fury', h5: 'fury', h6: 'fear', h1: 'fury', h2: 'fury', cap: 'resolve' },
    beats: [...(H0 ? [{ who: 'h0', t: H0.hit + 1 / FPS, emotion: 'pain', amount: 1, look: toBoards, snap: true }, { who: 'h0', t: H0.land + .35, emotion: 'groggy', amount: .9, look: toField }] : []),
      { who: 'h5', t: SH.rear + .1, emotion: 'shout', amount: .85, look: toBoards }, { who: 'h5', t: SH.rear + 1.1, emotion: 'fury', amount: .8, look: toBoards }, ...(H2 ? [{ who: 'h2', t: H2.hit + 1 / FPS, emotion: 'pain', amount: 1, look: toBoards, snap: true }] : [])],
    lines: [{ ...lineAt('qi-slip1'), who: 'h6', est: 2.55, to: toField, emotion: 'fear', amount: .9, after: 'fear' }, { ...lineAt('qi-slip2'), who: 'h1', est: 2.92, to: toBoards, emotion: 'fury', amount: 1, after: 'fury' }, { ...lineAt('qi-slip3'), who: 'h5', est: 2.66, to: toBoards, emotion: 'fury', amount: .9, after: 'fury' },
      { ...lineAt('lu-cap-loose'), who: 'cap', est: TAKE.cap, to: toPile, emotion: 'shout', amount: .9, after: 'resolve' }] }); }
// ---- the tests' lenses (the Opus builder, 2026-12-13), each COPIED with its numbers:
const hY = (() => { try { return R.mountMeasure(hQis[0]).head || 2.6; } catch { return 2.6; } })();
// mud: HORSE_RIDING S5's rear in the mud by its numbers (armyRushBattleMoves.js lines 425-426, S5cam): 0.9 of the mounted height ahead of the rider and 1.55 of it to his horse's left, closing .065 a
//  second, 0.18 of it up, looking up at 0.61 of it, fov 44; on the south end of the front rank (qiC0b), so that side of him is open mud, not the pile
const MUD_ID = (() => { const l = battle.men.filter(m => m.unit === 'qiC0b').map(m => ({ id: m.id, s: battle.state(m.idx, E.PILE) })).filter(o => !o.s.unseated && !(o.s.dead > 0)).sort((a, b) => b.s.z - a.s.z); return l[0]?.id ?? PILE_MEN[0]; })();
const MUD_CAM = (() => { const S5 = battle.state(MUD_ID, E.PILE), f5 = [-sin(S5.yaw ?? WEST), -cos(S5.yaw ?? WEST)], l5 = [f5[1], -f5[0]];
  return t => { const u = t - SH.mud; return { pos: P(S5.x + f5[0] * .9 * hY + l5[0] * (1.55 - .065 * u) * hY, F + .18 * hY, S5.z + f5[1] * .9 * hY + l5[1] * (1.55 - .065 * u) * hY), look: P(S5.x + f5[0] * .03 * hY, F + (.61 + .03 * u) * hY, S5.z + f5[1] * .03 * hY), fov: 44, roll: 0 }; }; })();
// burst: ARMY_RUSH S9, riders galloping at a low lens (t019233), on S25's numbers for runners at a lens (armyRushBattleMoves.js line 221: chest high, fov 40, roll 0): the four come at it through the mud from
//  13 m to 2 m; the lens stands 2 m before the wall, south of their lanes, so they ride past it into the boards, not through it
const BURST_CAM = (() => { const z0 = max(...BRK.map(id => battle.state(id, SH.burst).z)) + 3.6;   /* (parity 2026-12-15: 3.6 m out, not 2.2, and 1.5 m up: in the last third a rider passed in the lens (12-burst.jpg)) */
  return t => { const k = t - SH.burst, m = BRK.map(id => battle.where(id, t)), mx = m.reduce((a, w) => a + w.x, 0) / m.length, mz = m.reduce((a, w) => a + w.z, 0) / m.length; return { pos: P(min(-10.0, max(-10.6, mx - 6.5)), F + 1.5 + .15 * k, z0),   /* (parity 2026-12-15: it stops 1.4 m before the boards: at -12 it stood in Luvale's wall, a shield man across it from 21.0 (b33 par-a)) */ look: P(mx, F + 1.9, mz), fov: 40, roll: 0 }; }; })();   /* (backing off before them: from 15.1 their heads went over the top (S-05)) */
// breach: ARMY_RUSH S21 "the cut from the saddle", four raiders braced at the lens (t040267), its lens by HORSE_RIDING S12's cut5 numbers (armyRushBattleMoves.js line 400, cut5): 6.6 m from the struck,
//  closing .45 m/s, 1.75 m up, fov 44, roll .02; here from inside the wall, the four coming at it through the hole and shot at the boards. (S22's bowl lens 3 m back and 5 m out, and cut5 from behind
//  the four, both stood among the front rank's horses pressed along the whole wall: c13b, c13c)
const BREACH_CAM = (() => { let c = null; const look = (() => { const m = BRK.map(id => battle.where(id, E.RAM + .9)); return [m.reduce((a, w) => a + w.x, 0) / m.length, m.reduce((a, w) => a + w.z, 0) / m.length]; })();   // (the place: the army kit's clearSpot west of the hole, 6.6 m off as cut5, where no man stands or crosses the line in the shot)
  return t => { if (!c) c = AB.clearSpot(battle, { look, from: SH.breach, to: SH.breach + lenOf('breach'), dists: [13, 16], prefer: 35, spread: 25, sight: { skip: BRK } });   /* (round 06, the lead: 'breach less busy, the barding not half the frame': 10-12.5 m, not 7-8.5) */   // (round 05: from outside the press, east-south-east of where they stop: behind the wall the wall's backs filled the frame (r5j); now clearSpot's window is real (lenOf))
    const k = max(0, t - SH.breach), dx = look[0] - c.pos[0], dz = look[1] - c.pos[1], n = Math.hypot(dx, dz) || 1, d = min(.45 * k, max(0, c.clear - 1.2)); return { pos: P(c.pos[0] + dx / n * d, F + 2.8, c.pos[1] + dz / n * d), look: P(look[0], F + 1.3, look[1]), fov: 38, roll: .02 }; }; })();
// bolt: the riderless horses wheel and bolt back out at a low lens east of the hole (ARMY_RUSH S9, riders at a low lens; S25's numbers, line 221: chest high, fov 40, roll 0), south of their lanes;
//  from above (round 03) the wheeling horses stood over their riders lying in the hole
const BOLT_CAM = (() => { let c = null; const mid = t => { const m = BRK.map(id => battle.horseOf(id, t)); return [m.reduce((a, w) => a + w.x, 0) / m.length, m.reduce((a, w) => a + w.z, 0) / m.length]; };   // (clearSpot east of them, ahead of their way)
  return t => { if (!c) c = AB.clearSpot(battle, { look: mid(SH.bolt + .6), from: SH.bolt, to: SH.bolt + lenOf('bolt'), dists: [15, 16.5], prefer: 315, spread: 10, sight: { skip: BRK } });   /* (north-east of them, 3 m and more outside the lanes they bolt along: the kit's clearSpot does not see the loose horses, and at prefer 0 they ran through the lens (c13e)) */ const m = mid(t); return { pos: P(c.pos[0], F + 1.2, c.pos[1]), look: P(m[0], F + 1.5, m[1]), fov: 40, roll: 0 }; }; })();
// closed: ARMY_RUSH S5 "boards up" (armyRushBattleMoves.js line 140, CAMS.anvilAdv, as clip 14's end): square to the line 4.6 m before it, 1.0 m up, looking 0.4 m behind it at 1.4 m, sliding along it
//  .9 m/s, fov 34, roll .04; on the five of the fill who close the hole (the record's luFill nearest it when it locks)
const L_FILL = FILL.map(id => ({ id, s: battle.state(id, E.CLACK2) })).filter(o => !(o.s.dead > 0)).sort((a, b) => Math.abs(a.s.z - (holeAt.z - OZ)) - Math.abs(b.s.z - (holeAt.z - OZ))).slice(0, 5).map(o => o.id);
const CLOSED_CAM = (() => { const S = L_FILL.map(id => battle.state(id, E.CLACK2)), cx = -12.6, cz = S.reduce((a, q) => a + q.z, 0) / S.length, f = [1, 0], r = [0, 1];
  return t => { const k = t - SH.closed, l = -1.3 + .9 * k; return { pos: P(cx + f[0] * 4.6 + r[0] * l, F + 1.0, cz + f[1] * 4.6 + r[1] * l), look: P(cx - f[0] * .4 - 1.2 + r[0] * l, F + 1.4, cz - f[1] * .4 + r[1] * l), fov: 34, roll: .04 }; }; })();
// rear: ARMY_RUSH S23 "the rear" (armyRushBattleMoves.js lines 430-431, AB5): abeam of the rearing rider on his left, 1.95 of the mounted height off (closing .06 a second), 0.2 of it ahead, at half its
//  height, looking at 0.74 of it, 0.25 ahead, fov 40, roll 0
const HR = () => HEROES.find(h => h.id === R1);
const REAR_CAM = (() => { let S5 = null, Y5 = WEST; return t => { if (!S5) { const H = HR(), p = H ? H.horseAt(SH.rear + .2) : battle.state(R1, SH.rear); S5 = [p.x - (H ? OX : 0), p.z - (H ? OZ : 0)]; Y5 = p.yaw ?? WEST; }
  const f5 = [-sin(Y5), -cos(Y5)], r5 = [f5[1], -f5[0]], u = t - SH.rear;   /* (the horse's own way (S-08)) */ return { pos: P(S5[0] + f5[0] * (1.7 - .04 * u) * hY + r5[0] * .7 * hY, F + 1.15 * hY, S5[1] + f5[1] * (1.7 - .04 * u) * hY + r5[1] * .7 * hY), look: P(S5[0], F + .75 * hY, S5[1]), fov: 44, roll: 0 }; }; })();   /* (parity 2026-12-15: from behind the boards over the wall's helmets, 4.4 m before the horse and 3 m up, so horse and rider are whole; S23's side lens at 5 m stood behind the horses pressed along the wall, a wall of barding (19-rear.jpg)) */
// boom: DRUMMING S14, the great drum beaten, by its lens's numbers (drummingMoves.js line 112): 3.1 m before the skin on the side away from the drummer, 1.25 m to the side, 1.78 m up (12 degrees over the
//  skin), looking .7 m past its middle at 1.5 m, fov 40, pushing in .035 a second with a 2-degree arc; shaken by each blow (impactCam, as built)
const BOOM_CAM = (() => { const dc = drumC(0), dm = QI_DM[0], ax = Math.sign(dm.x - dc.x) || 1, g = groundAt(dc.x - OX, dc.z - OZ); return pushIn(() => ({ pos: V(dc.x - ax * 3.1, g + 1.78, dc.z + 1.25), look: V(dc.x + ax * .7, g + 1.5, dc.z), fov: 40 }), { from: SH.boom, rate: .035, arc: -2 }); })();
// mud: HORSE_RIDING S5's sliding stop by its numbers (horseRidingMoves.js lines 164-169, 514, `stop`): the second-rank rider MUD2 on the ride kit, his horse sliding on its haunches into the stalled front rank;
//  the lens .9 of the mounted height back along his way from where he stops (closing .1 of it over the shot) and 2.0 of it out on his left, .27 of it up, looking .45 of it up, .55 of the way from him to the stop, fov 38
const STOP_CAM = (() => { let SP = null, H = null, SD = 1, Y = F; return t => { if (!SP) { H = HEROES.find(h => h.id === MUD2); const p = H.horseAt(E.PILE + .5); SP = [p.x, p.z];
    const gAt = sd => groundAt(SP[0] + .9 * hY - OX, SP[1] + sd * 2.0 * hY - OZ); SD = gAt(1) < F + .4 ? 1 : -1; Y = max(F, gAt(SD)); }   /* (his left, the test's side, unless a mound stands there (r5b: the lens inside one, black)) */ const u = c01((t - SH.mud) / lenOf("mud")), q = H.horseAt(t);
  return { pos: V(SP[0] + (.9 - .1 * u) * hY, Y + .27 * hY, SP[1] + SD * 2.0 * hY), look: V(q.x + .55 * (SP[0] - q.x), F + .45 * hY, SP[1]), fov: 38, roll: 0 }; }; })();
// archers: the kill zone's north flank loosing across the funnel at the four in the boards (ARMY_RUSH S12, the rank looses; clip 14's `loose` lens, armyRushBattleFilm.js line 939's numbers): the two kit archers who shoot
//  BRK 0 and 1, side-on with the test's stance; the lens 32 degrees off the way they shoot on their bow side, 6.2 m off, 1.3 m up, sliding across .3 m/s from -.25, looking .8 m beyond them at 1.4 m rising .04 m/s, fov 44, roll -.02
const AN_H = () => HEROES.filter(h => String(h.aid ?? '').startsWith('luAN'));
// (B-25: round 06's captain here, a shield man's copy brandishing a sword in `archers` only, is replaced by the cast's luCaptain0 at the flank's north end in every shot)
const ARCHERS_CAM = (() => { let o = null; return t => { if (!o) { const hs = AN_H(), as = hs.map(h => h.arch()).filter(Boolean), c = as.length ? [as.reduce((a, q) => a + q.x, 0) / as.length, as.reduce((a, q) => a + q.z, 0) / as.length] : [0, 0], y0 = as[0]?.y ?? F;
      const tg = hs.map(h => h.horseAt(h.hit)), tx = tg.reduce((a, q) => a + q.x, 0) / max(1, tg.length), tz = tg.reduce((a, q) => a + q.z, 0) / max(1, tg.length), n = Math.hypot(tx - c[0], tz - c[1]) || 1, sv = [(tx - c[0]) / n, (tz - c[1]) / n], l = [sv[1], -sv[0]], a32 = 32 * PI / 180;
      const d = [cos(a32) * sv[0] + sin(a32) * l[0], cos(a32) * sv[1] + sin(a32) * l[1]]; o = { c, d, r: [d[1], -d[0]], y0 }; }
    const k = t - SH.archers, sl = -.25 + .3 * k; return { pos: V(o.c[0] + 5.0 * o.d[0] + o.r[0] * sl, o.y0 + .85, o.c[1] + 5.0 * o.d[1] + o.r[1] * sl), look: V(o.c[0] - .8 * o.d[0] + o.r[0] * sl, o.y0 + 1.25 + .04 * k, o.c[1] - .8 * o.d[1] + o.r[1] * sl), fov: 48, roll: -.02 }; }; })();   /* (parity 2026-12-15: S12's low wide, .85 m up and fov 48, so the archers are whole; at 1.3 m and fov 34 their heads were cut (14-archers.jpg)) */   /* (5 m and fov 34, not 6.2 and 44: at those seven of the rank read sharp (r5b, B-19)) */
const heroHeadOf = id => () => { const H = HEROES.find(h => h.id === id); if (!H) return [riderHead(id)]; const p = H.horseAt(tNow); return [V(p.x, F + 2.5, p.z)]; };
const HOL = (() => { const front = Math.max(...LCAV.map(m => m.x)); return LCAV.filter(m => m.x > front - 1.2).sort((p, q) => Math.abs(p.z - (OZ + 3)) - Math.abs(q.z - (OZ + 3))).slice(0, 3).sort((p, q) => p.z - q.z); })();
const HOL_CAM = (() => { const c = HOL.reduce((acc, m) => acc.add(V(m.x, 0, m.z)), V(0, 0, 0)).multiplyScalar(1 / 3); return pushIn(() => ({ pos: V(c.x + 6.6, F + 2.7, c.z + 3.0), look: V(c.x - 1.0, F + 2.3, c.z - .4), fov: 36 }), { from: SH.hollow, rate: .05, arc: -1.5 }); })();
const CAMS = {
  // the great drum from its drummer's front-left, 17 degrees above the skin: the mallet lands in the frame's middle; each great blow shakes the lens
  boom: few(impactCam(BOOM_CAM, E.GREAT.map(t => ({ t, weight: 2, at: drumC(0), felt: true })), DRUM), () => [headOf(dms[0]), drumC(0)], { soft: 2.5 }),
  // the corps from its left: a drummer's mallet is in his right hand, so from his right it crossed his face on every upstroke
  // (round 06 of the Opus Longspoon builder, the lead: "corps with the host behind the drummers (DRUMMING S9/S14)": Qi's foot stands WEST of its drums (page: the foot's middle x 107.9, the drums 117-128), so a lens before the
  //  drummers' faces looks east over empty ground. DRUMMING S9's truck (drummingMoves.js:107: 6.3 m off, 1.3 m up looking up to 1.6, fov 48, across .25, pan .4), laid from outside the row's end, 5.5 m out and 1.5 m
  //  ahead of them, so they are seen in profile, a little from before, and the host stands behind them, soft)
  corps: few((() => { let c = null; return (t, k) => { if (!c) { const hs = dms.map(headOf), hd = hs.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / hs.length), hw = P(107.9, F, -.3), out = Math.sign(hd.z - hw.z) || 1, lk = hd.clone().lerp(hw, .2);
      c = truck(() => ({ pos: V(hd.x - 1.5, F + 1.3, hd.z + out * 5.5), look: V(lk.x, F + 1.6, lk.z), fov: 48 }), { from: SH.corps, across: .25, pan: .4 }); } return c(t, k); }; })(), () => dms.map(headOf), { behind: 7 }),
  // (the user, 2026-12-13: "in this camera shot, Luvale's army can't be seen"; "showing cavalries rushing to air doesn't make sense": from over the mass behind, the wall was a few dashes 60 m off. Now from behind the wall's north end, low: Luvale's boards, stakes and
  // archers fill the near side, the four ranks come at them out of the distance, so the charge runs at something)
  charge: t => { const c = chargeWide(t); return Camera.deepLens(c, c.look, 9); },   // (CROWD_SHOTS S4's turning wide, above)
  ahead: few(AHEAD, () => [riderHead(LEAD_ID), ...nearest(FRONT, V(leadS(tNow).x, F + 2.4, leadS(tNow).z), 3)()], { behind: 4 }),
  whip: few(WHIP, () => (RUN_ID ? [V(runS(tNow).x, F + 1.55, runS(tNow).z)] : []), { behind: 3 }),
  under: few(UNDER, () => [riderHead(LEAD_ID)], { behind: 6 }),
  // the mud, low and three-quarter on: the first rank flounders past the lens, the second sits back on its haunches into it in the frame's middle
  mud: few(impactCam((() => { let said = 0; return t => { const o = STOP_CAM(t), bad = ![o.pos.x, o.pos.y, o.pos.z, o.look.x, o.look.y, o.look.z].every(Number.isFinite); if (said++ < 2) console.info(`clip13 mud lens SHmud ${SH.mud} len ${lenOf("mud")} c01 ${c01((t - SH.mud) / lenOf("mud"))} t ${t.toFixed(2)} pos ${o.pos.x.toFixed(2)},${o.pos.y.toFixed(2)},${o.pos.z.toFixed(2)} look ${o.look.x.toFixed(2)},${o.look.y.toFixed(2)},${o.look.z.toFixed(2)} hY ${hY} F ${F}`); return bad ? MUD_CAM(t) : o; }; })(), [{ t: E.PILE, weight: 2, at: pileAt }]), heroHeadOf(MUD2), { behind: 1.0 }),   // (HORSE_RIDING S5's sliding stop lens, above)
  clack: few(impactCam(framed('clack', () => wallMen, E.CLACK + .15, { size: 1.0, side: 20, height: 'eye', fov: 30 }, { rate: .08, arc: 1.2 }), [{ t: E.CLACK, weight: 2, at: V(WM[1].x, WM[1].y + 1.2, WM[1].z), felt: true }], SOFT), () => wallMen.map(headOf), { behind: 4 }),
  // (B-25) the volley from its start, ARCHERY S3's three lenses (archeryMoves.js 268-270), laid on this rank: its captain stands beyond the north end (the test's beyond +z), so the test's z is our -z.
  //  rank: low before the rank, 4.9 m downrange of the captain and 2.1 m beyond him, .7 m up, looking 2.5 m behind him into the rank at 1.5 m, dollying .3 m/s along it, fov 42
  rank: few(t => { const u = t - SH.rank; return { pos: V(CAPM.x + 4.9, CAPM.y + .7, CAPM.z - 2.1 + .3 * u), look: V(CAPM.x - 2.5, CAPM.y + 1.5, CAPM.z + 5.0), fov: 42, roll: 0 }; }, () => [capHead(), ...rankFigs.slice(0, 3).map(headOf)], { behind: 3 }),
  //  order: the captain from his knee, 1.1 m downrange and 4 m beyond him, .7 m up, looking at him at 1.5 m, sliding .2 m/s, fov 40, rolled .05; the rank looses behind him
  order: few(t => { const u = t - SH.order; return { pos: V(CAPM.x + 1.1 - .2 * u, CAPM.y + .7, CAPM.z - 4.0), look: V(CAPM.x + .3, CAPM.y + 1.5, CAPM.z + .2), fov: 40, roll: .05 }; }, () => [capHead(), headOf(rankFigs[0]), headOf(rankFigs[1])], { behind: 2.5 }),
  //  sky: under the arc, side-on to the flight 7 m out on the north side, .45 m up, a third of the way out (over the stakes), looking 4 m on and 3.4 m up, travelling 1.5 m/s with the arrows, fov 52:
  //  the test's lens (9.5 m out, look 4.3 up) brought nearer, as our rank looses low ('low' arc) and the arrows were specks at 9.5 m (b25 r1 frames 15.0-15.7)
  sky: (() => { const P0 = RANK_AT.reduce((a, m) => [a[0] + m.x / RANK_N, a[1] + m.z / RANK_N], [0, 0]), P1 = RANK_TO.reduce((a, m) => [a[0] + m[0] / RANK_N, a[1] + m[2] / RANK_N], [0, 0]), L = hypot(P1[0] - P0[0], P1[1] - P0[1]), d = [(P1[0] - P0[0]) / L, (P1[1] - P0[1]) / L], n = [d[1], -d[0]], M = [P0[0] + .3 * L * d[0], P0[1] + .3 * L * d[1]], g = groundAt(M[0] + 7 * n[0] - OX, M[1] + 7 * n[1] - OZ);
    return t => { const u = t - SH.sky, c = [M[0] + 7 * n[0] + 1.5 * u * d[0], M[1] + 7 * n[1] + 1.5 * u * d[1]], l = [M[0] + (4 + 1.5 * u) * d[0], M[1] + (4 + 1.5 * u) * d[1]]; return { pos: V(c[0], max(F, g) + .45, c[1]), look: V(l[0], F + 3.4, l[1]), fov: 38, roll: 0 }; }; })(),   // (parity 2026-12-15: fov 38, not 52: the arrows were specks (09-sky.jpg))
  // the volley square on from the south flank: the arrows come in from the left, the rider struck in the frame's middle, and his horse standing when he is gone
  // (the lens of HORSE_RIDING's struck4 / down4: beside the rider, low and side-on from the side away from the archer, 6 m off, where he is when the arrow is in him; he lands in the picture and the horse stands on)
  volley: few(SC1.struck, heroHeadOf(V1), { behind: 1.5, share: .8 }),
  volleyD: few(SC1.down, () => [SC1.spot], { behind: 1.5, share: .8 }),
  burst: few(BURST_CAM, () => BRK.map(id => heroHeadOf(id)()[0]), { behind: 1.0 }),   // (S9: the four at a low lens, above)
  breach: few(impactCam(BREACH_CAM, [{ t: E.RAM, weight: 3, at: ramAt, felt: true }, ...BRK_FALL.map(t => ({ t: t + .35, weight: 2, at: ramAt.clone().add(V(-1.5, -.7, 0)) }))]), () => BRK.map(id => { const H = HEROES.find(h => h.id === id); const p = H ? H.horseAt(tNow) : null; return p ? V(p.x, F + 2.4, p.z) : riderHead(id); }), { behind: 1.0 }),   // (cut5's numbers, above)
  archers: few(ARCHERS_CAM, () => [...AN_H().map(h => { const a = h.arch(); return a ? V(a.x, a.y + 1.62, a.z) : null; })], { behind: .8 }),   // (the north flank loosing, above)
  strike: few(SC3.struck, heroHeadOf(BRK[1]), { behind: 1.5, share: .8 }),   // (struck4 on one of the four)
  strikeD: few(SC3.down, () => [SC3.spot], { behind: 1.5, share: .8 }),   // (down4)
  // from inside the line, low, through the hole: the four riderless horses wheel on their hinds and bolt away east into the mud, over their riders lying at the boards
  bolt: few(BOLT_CAM, () => BRK.map(id => horseHead(id)), { behind: 3 }),   // (S9: the horses at a low lens, above)
  closed: few(impactCam(CLOSED_CAM, [{ t: E.CLACK2, weight: 2, at: holeAt, felt: true }], SOFT), () => L_FILL.slice(0, 3).map(id => { const s = battle.state(id, tNow); return P(s.x, gy(s) + 1.6, s.z); }), { behind: 1.0 }),   // (S5's boards-up lens, above)
  // the duke comes down between the two horses and runs for their noses, at the lens: from in front of the horses, over the archers' heads
  down: few(framed('down', () => [P(LW[0][1], F, LW[0][2]), P(LW[0][1], F + 1.9, LW[0][2]), P(LW[1][1], F, LW[1][2]), P(LW[1][1], F + 1.9, LW[1][2]), P(LU_AT[0] + 1.4, F + 2.1, LU_AT[1]), P(CO_AT[0] + 1.4, F + 2.1, CO_AT[1]), P(LU_AT[0], F + 4.0, LU_AT[1]), P(CO_AT[0], F + 4.0, CO_AT[1])], offLu.land, { size: .45, side: 0, height: 4.5, fov: 38, facing: EAST }, { rate: .05 }), () => [headOf(lucian), headOf(corin)], { behind: 4 }),
  // from behind the boards, over the wall's helmets: the horses rear at the oak, a rider shot off his rearing horse; the wall's men brace and flinch under the hooves
  rear: few(REAR_CAM, heroHeadOf(R1), { behind: 1.5, share: .8 }),   // (S23's rear lens, above)
  stopped: t => { const c = wide(t); return Camera.deepLens(c, c.look, 9); },
  // at the command drum, from over it: the duke comes to it, Corin swings down off his horse behind him
  // hollow (2026-12-15): clip 12's `hollow` lens (clip12.js 369-371): three of the hidden horse at the front of the hollow, low, the fog behind them; 0.9 s under "now's our chance!"
  hollow: few(HOL_CAM, () => HOL.map(m => V(m.x, m.y + 2.3, m.z)), { behind: 3 }),
  drum: few(framed('drum', drumPts, SH.drum + .7, () => ({ size: .4, side: 50, height: 3.0, fov: 38, facing: EAST, also: [corin, lucian] }), { rate: .05 }), () => [headOf(lucian), headOf(corin)], { behind: 3 }),
  reach: few(framed('reach', () => [lucian, corin], E.CATCH, () => ({ ...shotKind('twoShot'), size: 1.4, side: 25, facing: EAST, height: 'chest', also: [lucian.handL, STICK_HEAD] }))   /* (parity 2026-12-15: size 1.4, so the grab (the arm at full stretch) is in the frame, not at its lower edge (21-reach.jpg)) */   /* (from Corin's side, the north-east: from the duke's right his body hid the catch (round-01 S-09); at -60 Corin's horse stood in the lens (c13c), at -35 Corin's back hid it (c13d)) */, () => [headOf(lucian), headOf(corin)], { behind: 3 }),
  hold: few(framed('hold', () => [lucian, corin], SH.hold + .5, () => ({ ...shotKind('twoShot'), size: 1.5, fov: 28, side: 40, facing: EAST, height: 'chest', also: [lucian.handL, corin.handR] })   /* (40 degrees off their front to the duke's right, facing given: at -20 their eyes on the field were in the lens (round-01 F-01)) */, { arc: -1 }), () => [headOf(lucian), headOf(corin)], { behind: 3 }),
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=mud:x,y,z,lx,ly,lz,fov in Longspoon's own metres)
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const NEAR = { charge: 1.2, stopped: 1.5, corps: .5, under: .12 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](SH[shot.name] + (t - shot.at), k); CAMPOS.copy(o.pos);   /* (B-25: the lens on the shot's battle clock) */ return o.lens ? o : Camera.deepLens(o, o.look, 8); } }));
const SUBJ = { hollow: [lucian], boom: [dms[0]], corps: dms, clack: wallMen, order: [capFig], rank: [capFig], down: [lucian], drum: [lucian, corin], reach: [lucian, corin], hold: [lucian, corin] };
const CLOSE = ['boom', 'clack', 'order', 'down', 'drum', 'reach', 'hold'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name] ?? null, sources: [], close: CLOSE.includes(sh.name), exposure: .96, ...(CLOSE.includes(sh.name) ? { bounce: { color: '#f0d8c0', intensity: .3, az: 14, el: -10 } } : {}) } })));
// the dawn light of clip 12's sets, its shadows centred on what each shot looks at
const AN_FOCUS = (() => { const l = battle.men.filter(m => m.unit === 'luAN').map(m => battle.state(m.idx, 16.6)); return l.length ? [l.reduce((a, q) => a + q.x, 0) / l.length, l.reduce((a, q) => a + q.z, 0) / l.length, 26] : [-12, -14, 26]; })();
const LK = { ahead: (() => { const q = battle.state(LEAD_ID, 7.0); return [q.x - 6, q.z, 28]; })(), whip: (() => { const q = RUN_ID ? battle.state(RUN_ID, 7.4) : { x: 75, z: -20 }; return [q.x, q.z, 22]; })(), under: (() => { const q = battle.state(LEAD_ID, 8.0); return [q.x, q.z, 26]; })(), rank: [NEND.x - OX + 2, NEND.z - OZ + 1, 22], order: [CAPM.x - OX, CAPM.z - OZ + 1, 18], sky: [-2, -12, 40], volleyD: [10, 14, 26], strike: [-12.5, 1, 22], strikeD: [-13.5, 1, 18], archers: AN_FOCUS, rearD: [-8.4, 8, 30], boom: [118, -18, 22], corps: [121, -17, 36], charge: [70, 0, 90], hooves: [38, -10, 44], mud: [22, 3, 40], clack: [-12, 2.5, 24], volley: [10, 14, 26], burst: [-7, 0, 36], breach: [-14, 0, 26], bolt: [-9, 0, 30],
  closed: [-12, 0, 28], down: [-18.5, 0, 18], rear: [-8.4, 8, 30], stopped: [-2, 0, 90], drum: [-19.5, 4, 16], reach: [-19.8, 4.4, 14], hold: [-19.8, 4.4, 14] };
for (const [n, [x, z, shadow]] of Object.entries(LK)) K.SCENE_LIGHT['e2Ls13' + n] = { focus: at(x, 4, z), fogNear: 34, fogFar: 250, horizon: 0xe4ddd2, shadow };
let lightKey = null;
const light = (site, t) => { const k = 'e2Ls13' + shotAt(t).name; if (k !== lightKey) { lightKey = k; K.applyLight(stage, LIGHT_DAWN, k); } };

mark('lenses and faces');
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1313, ...MIX, ...opts });
await director.mount({ shots: litShots, light, directors, soundtrack, wavBase64, reset() {} });
mark('mounted');
// the solids check's blocks pass (as clip 12's): nobody of the cast stands in a block
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DEAD_BUSH', 'WATER'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of [...cast, hLu, hCo]) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
Object.assign(window.pilot, { checkSolids: checkBlocks, cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  btAt, solidsAllow: [{ a: 'lucian', b: 'corin', from: fOf('reach', E.CATCH - .3), to: END, why: 'Corin\'s fist is closed on the duke\'s wrist' },
    { a: 'lucian', b: 'hLucian', from: fOf('closed', E.GET_DOWN), to: fOf('down', offLu.land + .15), why: 'he swings down off his horse\'s side (the ride kit\'s quick dismount, S14)' },
    { a: 'corin', b: 'hCorin', from: fOf('rear', E.CORIN_DOWN), to: fOf('rear', offCo.land + .15), why: 'he swings down off his horse\'s side (the ride kit\'s quick dismount, S14)' }],
  checkDrums: async () => DR.auditDrumming({ drummers, pose: t => { bodies(t, 'boom'); scene.updateMatrixWorld(true); }, spans: Object.fromEntries(dms.map(d => [d.name, [[0, SH.charge]]])) }),
  debug: { stage, sets, battle, lucian, corin, wallMen, dms, drummers, horses: { hLu, hCo }, mounts: { mLu, mCo }, armies: ARMIES, lists: LISTS, bodies, pL, pC, cams: CAMS, fixed, stick, wristPt, on: ON, wallTweak: WALL_TWEAK, fits: FITS,
    drawn: DRAWN, heroes: HEROES, nudge: NUDGE, rank: { ids: RANK_IDS, ord: ORD, capm: CAPM }, picks: { V2, R1, R1_AT, R2, HOLE, PILE_MEN, BRK_FALL }, leaders: { luLand: offLu.land, luSpot: offLu.spot, luThere: luWalk.end, coLand: offCo.land, coSpot: offCo.spot, coThere: coWalk.end, coFrom: [coFrom.x - OX, coFrom.z - OZ] } } });
