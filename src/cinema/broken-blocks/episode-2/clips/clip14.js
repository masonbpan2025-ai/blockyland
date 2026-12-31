import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, shotKind, travelCam, fightWhip } from '../../../cineShots.js';
import { impactCam, fightTier, finisherSlowMo } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as AB from '../../../cineArmyBattle.js';
import * as SF from '../../../cineSwordFight.js';
import { makeWarArrow, createArcher } from '../../../cineArchery.js';
import * as AR from '../../../cineArchery.js';
import * as Camera from '../../../cineCrowdShots.js';
import { lensCull } from '../../../cineCrowd.js';
import { laidFall, restOn, layDown, lyingBy } from './rest.js';
import { copyLife, standHorse } from './life.js';   // (B-42, the scout's FROZEN: no copy stands as a statue)   // (B-38, the scout's SUNK: a fallen body rests on its ground, BODY_ACTING's `grounded` and `lain`)   // (B-28, the vanish sweep's shared way: draws cut only from what is not in the frame)
import { fewLensOf, keepOut } from '../../../skillTests/armyRushBattleFocus.js';
import { cutPoses } from '../../../skillTests/armyRushBattleJoust.js';   // (round 04: the army-rush test's rider's sword carry, read-only: the blade out to his sword side, clear of his face)   // (the Opus builder, 2026-12-13, BRIEF-opus-13-16: the army-rush test's own few-sharp lens and keep-out, imported read-only)
import { createModelArmy } from '../../../cineArmy.js';
import { route as gaitRoute } from '../../../cineGait.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { makeFights } from '../../episode-1/clips/clip17/fights.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks } from './faceMarks.js';
import { mixClip } from './sound.js';
import * as B from './clip12/battle.js';
import { makeSets, F, SUN, LIGHT_DAWN, shadeFloor } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, LEN, SHOTS, BT, TAKE, DUEL, btAt, lifeAt, filmOf, shotAt, drumList, tiredOf } from './clip14/timeline.js';
import { MIX, makeSound } from './clip14/sound.js';

export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 14 of "The Age of Broken Blocks", episode 2 (III.4, the second drum at Longspoon), the third clip of the re-made Battle of Longspoon (NOTES B-06, B-09). Plan: clip14/ANNOTATED_STORY.md.
// Rebuilt on the battle's change 2 (BATTLE-CHANGES.md, 2026-12-12 19:45): the bogged horse lives (each stuck rider's bogActs: plunge, lash, rear), riders are shot out of the saddle all through
// the second drum, six get down into the mud and wade for the boards, four turn back and two of them are shot in the back, every man answers what he sees (startle, react), Qi falls back spent
// (spentOf), and Lucian and Corin stand on foot at the command drum with their horses riderless at their marks.
// The battle is one battle for clips 12-16 (clip12/battle.js, played once by cineArmyBattle): this clip is its seconds 32 to 70, each shot on its own battle clock (clip14/timeline.js BT).
// Skills: army-rush-battle's armies (instanced copies of the cast's own figures drawn from the record each frame: createSurfacedArmy over createModelArmy; riders on the game's horse; the riderless horses
// from battle.horseOf; the record's arrows by arrowAt, IN what they hit; startle and react: every man answers a hit, a fall, a volley, a drum), horse-riding (the bogged horse's acts on the copies' rear and
// gait; createMount and the standing horse for the leads), drumming S10 (the second beating: each drummer's own tired list), arm-gestures (cineGesture: the one arm move of the leads the story names, the
// flat of the golden sword slammed on the saddle), sword-fight S6 + S10 (the record's two pairs as four full figures, every blow stood by standCut through episode 1's clip17/fights.js), facial-acting
// (faceScript), crowd-shots (fewSharp, turningWide), camera-shots (every lens by frameFor on what it shows, a move on every lens, impactCam on every heavy blow and fall).
const stageOf = s => { window.__c14 = s; };                    // (how far the page has come, for the builder's probe)
stageOf('sets'); const sets = await makeSets();
const { stage, scene, at, groundAt, OX, OZ } = sets;
const { PI, sin, cos, min, max, floor, hypot, round, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };
const bump = (t, t0, len) => { const u = (t - t0) / len; return u <= 0 || u >= 1 ? 0 : sin(PI * u); };
const yawTo = (dx, dz) => atan2(-dx, -dz);                     // the yaw that faces (dx, dz) (the engine's dirOf: [-sin, -cos])
const ERR = [];                                               // what could not be built (a set piece falls back to the record's copies; the probe prints this)
const TUNE = { dir: [.95, -.3, .05], up: [.3, .42, .38], gap: .24, off: [.1, -.05, 0], sink: .22, seat: .34 };   // dir: where the blade points as its flat lands; seat: the dismount's share in the saddle

// ================================================================== the battle (clip12/battle.js, read only, its own defaults: startle, dismounts, solid, arrowUnseats): its seconds 32 to 70
stageOf('battle'); const battle = B.makeBattle({ to: 70.5 });
const men = battle.men, riders = men.filter(m => B.QI_CAV.includes(m.unit));
const unitsOf = ids => men.filter(m => ids.includes(m.unit)).length;
// every rider's horse: its stride, integrated once over the record (army-rush-battle's crowds)
const PH = new Map();
{ const NF = battle.NF, dt = 1 / battle.fps; for (const m of riders) { const a = new Float32Array(NF); let p = m.phase0 * TAU; for (let f = 0; f < NF; f++) { const sp = battle.record.SPD[f * battle.N + m.idx]; if (sp > .3) p += TAU * dt / R.strideTime(max(.6, sp), B.CAV.size); a[f] = p; } PH.set(m.idx, a); } }
const phAt = (i, bt) => { const arr = PH.get(i), fr = clamp((bt - battle.from) * battle.fps, 0, battle.NF - 1), f0 = floor(fr), f1 = min(battle.NF - 1, f0 + 1); return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0); };
// each archer's releases (his own arrows in the record): his copy draws to each and looses on it
const RELEASES = new Map(); for (const a of battle.arrows) { if (!RELEASES.has(a.by)) RELEASES.set(a.by, []); RELEASES.get(a.by).push(a.t0); }
const drawOf = (id, bt) => { const ts = RELEASES.get(id); if (!ts) return 0; let d = 0; for (const t0 of ts) { const u = bt - t0; if (u < -1.3 || u > .4) continue; d = max(d, u < 0 ? sm(-1.3, -.45, u) : 1 - sm(0, .1, u)); } return d; };

// ================================================================== the cast
stageOf('cast');
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const dms = await Promise.all([1, 3].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'drummer' + i)));
const [W1, Q1] = await Promise.all([copy('luShield0', () => EC.luShield(0), 'wallman1'), copy('qiSwordsman0', () => EC.qiSwordsman(1), 'qiman1')]);
const [W2, Q2] = await Promise.all([copy('luShield0', () => EC.luShield(1), 'wallman2'), copy('qiSwordsman0', () => EC.qiSwordsman(2), 'qiman2')]);
const MUD = new T.Color('#6a4a30');
const muddy = (f, k = .5) => { const done = new Map(); for (const part of [f.legL, f.legR]) part?.traverse(o => { if (!o.isMesh || !o.material?.color) return; if (!done.has(o.material)) { const m = o.material.clone(); m.color.lerp(MUD, k); done.set(o.material, m); } o.material = done.get(o.material); }); };
const topOf = (f, k) => { let o = f.props[k]; if (!o) return null; while (o.parent && o.parent !== f.handR && o.parent !== f.handL) o = o.parent; return o; };
const boxIn = o => { const bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(); o.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(o.matrixWorld).invert(); o.traverse(c => { if (!c.isMesh) return; c.geometry.computeBoundingBox(); bb.union(b2.copy(c.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, c.matrixWorld))); }); return bb; };
// The four of the close fight keep the cast's own sword and board, as cast.html shows them (kitSword, realmShield). For the sword kit the sword is props.weapon with props.tip at its point, its blade along the
// hand's up (the kit's convention; the cast lays it forward in the fist for the carry). (Round 01 gave them the game's iron sword: its wide sprite guard stood 3-6 cm in the forearm, check-film-grips.)
function kitProps(f, turn = 0) {
  const sw = topOf(f, 'sword') ?? topOf(f, 'weapon'); if (!sw) throw new Error('clip 14: the cast gave ' + f.name + ' no sword');
  sw.rotation.set(0, turn, 0);   // (turn: about the blade, so the crossguard's ends stand out of the wrist's bend) sw.visible = true; sw.updateMatrixWorld(true);
  const tip = new T.Object3D(); tip.name = 'tip'; tip.position.y = boxIn(sw).max.y; sw.add(tip); f.props.weapon = sw; f.props.sword = sw; f.props.tip = tip; return sw;
}
// ... and each board stands 3.5 cm further off the forearm that carries it, along its own thin side (it stood 1.5-2.4 cm in the forearm in the kit's guards: check-film-grips); set once, never per frame
function boardClear(f, d = .035) {
  const sh = topOf(f, 'shield'); if (!sh) return; const bb = boxIn(sh), sz = bb.getSize(V(0, 0, 0)), c = bb.getCenter(V(0, 0, 0)), ax = sz.x <= sz.y && sz.x <= sz.z ? 0 : sz.y <= sz.z ? 1 : 2;
  const n = V(0, 0, 0).setComponent(ax, Math.sign(c.getComponent(ax)) || 1); sh.position.add(n.applyQuaternion(sh.quaternion).multiplyScalar(d)); sh.updateMatrixWorld(true);
}
// (W1's sword turned 0.45 about its blade: its guard's end touched his forearm 2.8 cm deep on the cut's follow-through frame, check-film-grips)
for (const f of [W1, Q1, W2, Q2]) { try { kitProps(f, f === W1 || f === W2 ? .45 : 0); boardClear(f, f === Q1 || f === Q2 ? .055 : .035); } catch (e) { ERR.push('kit: ' + e.message); } }
muddy(Q1); muddy(Q2);
// the drummers hold the mallet the drum kit gives them: nothing else in their hands
for (const f of dms) for (const k of ['sword', 'weapon', 'shield']) if (f.props?.[k]) f.props[k].visible = false;
// Haldor's golden sword as clip 12 carries it (I12-5; NOTES B-10): blade up in his fist, its point leaning a little out from his helmet, its broad face to the front, its gold kept in the shade (I12-9)
const SW = topOf(haldor, 'sword'); if (!SW) throw new Error('clip 14: the cast gave Haldor no sword');
SW.userData.hold = 'upright'; SW.userData.edgeDir = [1, 0, 0]; shadeFloor(SW);
haldor.userData.carry = { ...(haldor.userData.carry ?? {}), cant: .16 }; bors.userData.carry = { ...(bors.userData.carry ?? {}), cant: .16 };
const swN = (() => { const sz = boxIn(SW).getSize(V(0, 0, 0)); return sz.x < sz.z ? V(1, 0, 0) : V(0, 0, 1); })();     // the flat's normal, in the sword's own space (its length is +Y)
{ const o = topOf(bors, 'sword'); if (o) { const sz = boxIn(o).getSize(V(0, 0, 0)); if (sz.x < sz.z) o.userData.edgeDir = [1, 0, 0]; } }   // (Bors's, broad face to the front: clip 12's)
// Bors's board hangs from the fist that holds the reins: clip 12's boardOff (I12-10: its turn and place set by the clip, the same every frame, so it never flips between two turns: the shimmer check)
const boardOff = (() => { let n = null; const v = new T.Vector3(), bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(), inv = new T.Matrix4(), sz = new T.Vector3(), c = new T.Vector3(), fq = new T.Quaternion(), hq = new T.Quaternion();
  const SIDE = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0))).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -.9));
  return (f, d = .03) => { const sh = f.props.shield; if (!sh || sh.parent !== f.handL) return; const p0 = (sh.userData.pos0 ??= sh.position.clone());
    if (!n) { sh.updateWorldMatrix(true, true); inv.copy(sh.matrixWorld).invert(); bb.makeEmpty(); sh.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bb.union(b2.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld))); });
      bb.getSize(sz); bb.getCenter(c); n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(Math.sign(c.x) || 1, 0, 0) : sz.y <= sz.z ? new T.Vector3(0, Math.sign(c.y) || 1, 0) : new T.Vector3(0, 0, Math.sign(c.z) || 1); }
    f.getWorldQuaternion(fq); f.handL.getWorldQuaternion(hq); sh.quaternion.copy(hq.invert().multiply(fq).multiply(SIDE));
    sh.position.copy(p0).add(v.copy(n).applyQuaternion(sh.quaternion).multiplyScalar(d)); }; })();
// as clip 13 left them: Lucian's crop tucked behind his belt (I13-4); the drumstick on the cloth over the command drum (below)
function stow(obj, part, pos, dir) {
  part.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); part.updateWorldMatrix(true, true);
  const inv = part.matrixWorld.clone().invert(), box = new T.Box3();
  obj.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); } });
  obj.quaternion.setFromUnitVectors(box.getCenter(V(0, 0, 0)).normalize(), V(...dir).normalize()); obj.position.set(...pos); obj.userData.hold = null;
}
if (lucian.props.crop) stow(lucian.props.crop, lucian.hips, [-.17, .12, .15], [-.1, -1, .3]);
// ... and Corin's copper sword at his LEFT hip, point down, as clip 13 puts it (the lead, 2026-12-13 00:05: sheathed in every Longspoon clip, never in his fist at the drum)
{ let o = corin.props.sword ?? corin.props.weapon; if (o) { while (o.parent && o.parent !== corin.handR) o = o.parent; if (o.parent === corin.handR) stow(o, corin.hips, [-.31, .1, .02], [-.12, -1, .3]); } }
const duelFigs = [W1, Q1];
// (round 03, S-14-02: the hack shot is a second pair stood by the same kit, the record's own pair luW5:6 and qiSi1:3 at the south wall: his cut on the board at 50.05, the wall man's cut into him at 51.18)
const pairFigs = [W2, Q2];
// (round 03, S-14-01: the loose lens's archers are full figures with the archery kit's own bow, ARCHERY S3/S7, not copies with a bow typed into the hand: four stand for the four nearest)
const archFigs = await Promise.all([0, 1, 2, 0].map((k, i) => copy('luArcher0', () => EC.luArcher(k), 'kitArcher' + i)));
for (const f of archFigs) muddy(f);
// the drumstick lies on the cloth over the command drum all through this clip (the lead, 2026-12-13 00:05; clip 13's I13-3: the same stick in the same place, its handle toward the duke's place; clip 15 takes it up)
const CMD_C = DR.drumHead(sets.luDrums[10]).C.clone(), cmdStick = new T.Group(); cmdStick.name = 'drumstick'; DR.makeMallet(cmdStick, { length: .6 }); scene.add(cmdStick);
{ const HANDLE = CMD_C.clone().add(V(-.46, .05, -.24)), HEAD = CMD_C.clone().add(V(-.04, .05, -.1)); cmdStick.updateWorldMatrix(true, true); const box = new T.Box3(); cmdStick.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  cmdStick.quaternion.setFromUnitVectors(box.getCenter(V(0, 0, 0)).normalize(), HEAD.clone().sub(HANDLE).normalize()); cmdStick.position.copy(HANDLE); }
// (B-18, the user 2026-12-13: a rider shot from the saddle is HORSE_RIDING's own scene, the kit's rider and archer: `round` and `pick` are staged as it, makeHero below)
const HERO_N = 3;
const heroFigs = await Promise.all(Array.from({ length: HERO_N }, async (_, k) => ({ rider: await copy('qiCavalry0', () => EC.qiCavalry(5 + k % 3), 'heroRider' + k), archer: await copy('luArcher0', () => EC.luArcher(1 + k % 3), 'heroArcher' + k) })));
// (the Opus builder, 2026-12-13: `down` is HORSE_RIDING's quick dismount on a kit rider and horse, not a copy dropped beside a copy's belly: below, OFF)
const offRider = await copy('qiCavalry0', () => EC.qiCavalry(4), 'offRider'); muddy(offRider, .25);
// (B-26: `duck`'s runner, one of Qi's foot with his board (ARCHERY IV's swordsman), and the three archers whose arrows go into it: never in that shot's picture, they stand where the record stands them)
const runner = await copy('qiSwordsman0', () => EC.qiSwordsman(1), 'shieldRunner'); muddy(runner);
const duckArch = await Promise.all([0, 1, 2].map(k => copy('luArcher0', () => EC.luArcher(k), 'duckArcher' + k)));
const cast = [haldor, bors, lucian, corin, ...dms, ...duelFigs, ...pairFigs, ...archFigs, ...heroFigs.flatMap(h => [h.rider, h.archer]), offRider, runner, ...duckArch];
const story = { id: 'broken-blocks-2-clip14', subsEndAtCut: true, title: '长勺', englishTitle: 'The Second Drum at Longspoon', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.SLAM + .1, duration: END, fps: FPS, lines: LINES, labels: [] };
stageOf('director'); const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
// "Haldor's face turns purple" (STORY III.4): a flush painted into his own skin (clip 20's skinMarks: cheeks, nose, forehead; off the eyes, the brows and the mouth)
const FLUSH = [[0, 6, '#8f3f5c'], [1, 6, '#8f3f5c'], [6, 6, '#8f3f5c'], [7, 6, '#8f3f5c'], [2, 6, '#9c5064'], [5, 6, '#9c5064'], [0, 5, '#96485f'], [7, 5, '#96485f'], [0, 7, '#8f3f5c'], [1, 7, '#8f3f5c'], [6, 7, '#8f3f5c'], [7, 7, '#8f3f5c']];
let skin = null; try { skin = skinMarks(haldor); skin.show(FLUSH); } catch (e) { ERR.push('flush: ' + e.message); }

// ================================================================== the horses (horse-riding: the game's horse at 1.68; Haldor's in the cast's gilded barding)
const SIZE = B.CAV.size;
const hHa = EC.warhorse({ name: 'hHaldor', coat: 'white' }), hBo = R.createRideHorse({ name: 'hBors', coat: 'brown', size: SIZE }), hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: SIZE }), hCo = R.createRideHorse({ name: 'hCorin', coat: 'brown', size: SIZE });
for (const h of [hHa, hBo, hLu, hCo]) scene.add(h);
const hQis = Array.from({ length: HERO_N }, (_, k) => EC.warhorse({ name: 'hQiHero' + k, coat: 'white' })); for (const h of hQis) { h.visible = false; scene.add(h); }
const hOff = EC.warhorse({ name: 'hQiOff', coat: 'white' }); hOff.visible = false; scene.add(hOff); offRider.visible = false;
// a standing horse is never still (clip 12's): it breathes, its ears and tail go, it blows (the head down and shaken) on the frame of its sound; and it starts at a bang (the head up, the ears back)
const LIFE = { ha: { blow: [E.SLAM + .3], start: [E.SLAM], seed: 1 }, bo: { blow: [], start: [E.SLAM + .08], seed: 2 }, lu: { blow: [SH.c2 + 2.9], start: [], seed: 3 }, co: { blow: [], start: [], seed: 4 } };
function standing(mark, yaw, t, { blow, start, seed }) {
  const st = R.standState(SIZE, { x: mark[0] + OX, z: mark[1] + OZ, yaw, G: F }); st.t = t;
  let b = 0, bu = 0; for (const tb of blow) { const e = bump(t, tb, 1.1); if (e > b) { b = e; bu = t - tb; } }
  let s = 0; for (const ts of start) s = max(s, t < ts ? 0 : (1 - sm(ts + .15, ts + .9, t)) * sm(ts, ts + .1, t));
  st.neck = .72 + .025 * sin(t * 1.3 + seed) - .06 * b + .1 * s; st.headDown = .56 + .05 * sin(t * .8 + seed * 2) + .3 * b - .3 * s; st.headYaw = .1 * sin(t * .37 + seed * 1.7) + .14 * b * sin(bu * 26);
  st.ears = [(.12 + .25 * max(0, sin(t * 1.9 + seed)) + .4 * b) * (1 - s), (.12 + .25 * max(0, sin(t * 2.3 + seed * 3)) + .4 * b) * (1 - s)]; st.tailSide = .28 * sin(t * 2.1 + seed * 5) + .4 * s * sin(t * 30); st.tail = [.2 + .06 * sin(t * 1.1 + seed), -.2, -.12];
  return st;
}
// ================================================================== Haldor and Bors in the saddle (createMount: the seat; Bors with the reins in the left fist; Haldor's lie knotted on the horse's neck, as in clip 12)
let tNow = 0, pH = null;
// Haldor's golden sword (B-10) is the carry's every frame but the slam's: stood in his fist head end up, clear of his helmet. For the slam the wrist is his own (I14-4): each frame the blade is turned from where
// the carry has it toward lying level with its flat down (slamK), so it leaves the carry and comes back to it without a jump, and lands flat on the saddle's bow
const SLAM0 = E.SLAM - 11 / FPS, UPV = V(0, 1, 0);
const slamK = f => (f <= 6 || f >= 34 ? 0 : f < 11 ? ((f - 6) / 5) ** 2 : f <= 22 ? 1 : 1 - sm(22, 34, f));   // (the wrist comes back AFTER the arm: while the fist is low and the forearm steep, an upright blade would lie along the forearm)
function hitQ(yaw, nearQ) {
  const fw = V(-sin(yaw), 0, -cos(yaw)), lf = UPV.clone().cross(fw), D = fw.multiplyScalar(TUNE.dir[0]).addScaledVector(lf, TUNE.dir[1]).addScaledVector(UPV, TUNE.dir[2]).normalize();
  const U = UPV.clone().addScaledVector(D, -D.dot(UPV)).normalize(), L = V(0, 1, 0), Am = new T.Matrix4().makeBasis(L, swN, L.clone().cross(swN)).transpose();
  let best = null;
  for (const sg of [1, -1]) { const b2 = U.clone().multiplyScalar(sg), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(D, b2, D.clone().cross(b2)).multiply(Am)); if (!best || Math.abs(q.dot(nearQ)) > Math.abs(best.dot(nearQ))) best = q; }
  return best;
}
// the slam (arm-gestures: the hand's path; a wind-up beside the helmet in 8 frames, down to the bow in 3, held 3, a small rebound, back to the carry): the only arm move of the clip's leads
function buildSlam() {
  pH = G.perform(haldor);
  const spot = (o = [0, 0, 0]) => ({ spot: 'belt', side: 'R', gap: TUNE.gap, off: [TUNE.off[0] + o[0], TUNE.off[1] + o[1], TUNE.off[2] + o[2]], elbow: 'out' });
  pH.add(SLAM0, { R: [{ f: 0, rest: true }, { f: 8, arm: TUNE.up, elbow: 'out', ease: 'inout', bow: .1 }, { f: 11, ...spot(), ease: 'snap', bow: 0, drag: 0 }, { f: 14, ...spot(), drag: 0, live: 0 }, { f: 18, ...spot([0, .05, 0]), ease: 'out', bow: 0 }, { f: 34, rest: true, ease: 'inout' }],
    body: [{ f: -2, v: {} }, { f: 8, v: { spine: -.06, lean: -.05, twist: .12, liftR: .05, shrugR: .05, headPitch: .06 }, ease: 'inout' }, { f: 11, v: { spine: .1, lean: .09, twist: -.1, headPitch: -.1 }, ease: 'snap' }, { f: 15, v: { spine: .08, lean: .07, twist: -.08, headPitch: -.06 } }, { f: 34, v: {}, ease: 'inout' }],
    marks: { hit: 11 }, frames: 34 });
}
buildSlam();
const put = (f, after = null) => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, rest); after?.(f); };
const _qc = new T.Quaternion(), _qf = new T.Quaternion(), _eu = new T.Euler();
const putHaldor = q => { const { x, z, yaw, ...rest } = q, p = pH.pose(tNow, { x, z, yaw }, rest); delete p.wristR; delete p.freeR; act(haldor, { x, z, yaw }, tNow, p);
  const k = slamK((tNow - SLAM0) * FPS); if (!(k > 0) || !SW.userData.restQ) return;
  haldor.updateWorldMatrix(true, true); SW.getWorldQuaternion(_qc); haldor.handR.parent.getWorldQuaternion(_qf);
  const w = _qf.invert().multiply(_qc.clone().slerp(hitQ(yaw, _qc), k)).multiply(SW.userData.restQ.clone().invert()); _eu.setFromQuaternion(w, 'XYZ');
  act(haldor, { x, z, yaw }, tNow, { ...p, wristR: [_eu.x, _eu.y, _eu.z] }); };
const mHa = R.createMount(hHa, haldor, putHaldor), mBo = R.createMount(hBo, bors, put(bors, boardOff));
const keysAt = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sm(keys[i][0] - min(.45, keys[i][0] - keys[i - 1][0]), keys[i][0], t); return keys.at(-1)[1]; };
// what the heads do: Haldor glares down the neck, throws his head round to the drums behind his right shoulder on "Beat the drums AGAIN", and back to the wall; Bors watches the neck, then his lord
const HA_YAW = [[0, .06], [E.PUSH, -.05], [E.BEAT + .35, -.72], [E.BREAK - .05, -.72], [E.BREAK + .35, .02]], HA_PITCH = [[0, -.05], [E.PUSH + .2, -.12], [E.BEAT + .35, .04], [E.BREAK + .35, -.06]];
const BO_YAW = [[0, .02], [1.2, .62], [E.PUSH + .3, .05], [E.SLAM + .25, .7]], BO_PITCH = [[0, -.1], [1.2, 0]];
const fury = t => .012 * sin(t * 1.9) + .01 * sin(t * 23) * (t < E.BREAK + 1.3 ? 1 : 0);   // (he shakes with it)
const seatHa = t => ({ hands: 'none', extra: { headYaw: keysAt(HA_YAW, t), headPitch: keysAt(HA_PITCH, t), spine: fury(t), lean: .05 * sm(0, .5, t), twist: -.14 * sm(E.BEAT, E.BEAT + .4, t) * (1 - sm(E.BREAK - .1, E.BREAK + .3, t)) } });
const seatBo = t => ({ hands: 'left', extra: { armR: [.45, .28], elbowR: 1.05, headYaw: keysAt(BO_YAW, t), headPitch: keysAt(BO_PITCH, t), spine: .012 * sin(t * 1.5 + 1) } });
// ================================================================== Lucian and Corin on foot at the command drum (P5: MARKS.lucianDrum, corinDrum, from PT.atDrum to PT.toHorse; their horses stand riderless at their marks)
// They stand; nothing of theirs moves over the ground in this window. No arm move: the hands hang (the story names none here). Lucian strains toward the boards and turns to Corin; Corin has not moved, and
// stands turned a little toward his duke. Each breathes and shifts his weight by the acting kit's idle.
const LU_LEAN = [[SH.c1, .14], [SH.c1 + .8, .1], [E.LET + 1.9, .03]], LU_YAW = [[SH.c1, .05], [SH.c1 + .75, -.55], [E.LET + 1.0, -.55], [E.LET + 1.7, .05]];
const LEADS = [
  { f: lucian, mark: B.MARKS.lucianDrum, yaw: EAST, idle: A.idle(41, { energy: .18, kinds: ['glance'] }), extra: t => ({ lean: keysAt(LU_LEAN, t), headYaw: keysAt(LU_YAW, t) }) },
  // (Corin 0.35 m further from Lucian than clip 13's mark, 1.38 m: at 1.03 m, turned to his duke, his right arm stood 11 cm in
  //  Lucian's left through c1, c2 and the wide, and at 1.18 m 7 cm, the scout's INTO, B-37; clip 13's grab keeps its own mark)
  { f: corin, mark: [B.MARKS.corinDrum[0] + .17, B.MARKS.corinDrum[1] - .306], yaw: EAST - .4, idle: A.idle(47, { energy: .12, kinds: ['glance'] }), extra: t => ({ headYaw: .32 * bump(t, E.CO - .25, 1.6) }) },
];
function onFoot(t) {
  for (const L of LEADS) { const y = groundAt(L.mark[0], L.mark[1]), base = L.idle(t), ex = L.extra(t), pose = { ...base, lean: (base.lean ?? 0) + (ex.lean ?? 0), headYaw: (base.headYaw ?? 0) + (ex.headYaw ?? 0) };
    const r = A.resolve(L.f, { x: L.mark[0] + OX, z: L.mark[1] + OZ, yaw: L.yaw, y }, pose); director.act(L.f, { phase: 0, stride: 0, ...r }, t, { ...(r.q ?? {}), y }); }
  hLu.pose(standing(B.MARKS.lucian, EAST, t, LIFE.lu)); hCo.pose(standing(B.MARKS.corin, EAST, t, LIFE.co));
}

// ================================================================== Qi's drummers at the colossal drums (drumming S10: the second beating; one great mallet each, each stroke on the frame of its sound)
const DRUMMERS = dms.map((f, i) => { try { return DR.drummer(f, { drum: sets.qiDrums[i], strikes: drumList(i), hands: 'R', mallet: true, lift: 1.5, seed: 70 + i, tired: tiredOf(i) }); } catch (e) { ERR.push('drummer ' + i + ': ' + e.message); return null; } });
const drumPlay = t => { DRUMMERS.forEach(d => d?.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, q))); sets.qiDrums.forEach((d, i) => { if (!DRUMMERS[i]) DR.drumAnswer(d, drumList(i), t); }); };

// ================================================================== the close fight (sword-fight S6 + S10 through episode 1's clip17/fights.js: every blow stood by standCut): the record's two pairs, their blows on the record's own times
const FX = makeFights({ GY: F, pose: (f, w, t, q) => act(f, w, t, q) });
const markAt = (id, bt) => { const s = battle.state(id, bt); return { x: s.x + OX, z: s.z + OZ, yaw: s.yaw }; };
// Luvale's men never step forward (the story): the wall man who cuts stays on his own mark and the kit stands the Qi man for him (oneCut, stay: 'attacker'). His cut is the kit's diagonal over the rim (a level
// cut's follow-through carried the blade 8 cm through his own board arm: check-film-grips). The record's man cut down at the boards in this window (change 3): qiNi0:1, by luW1:2 (its blow 'body', 52.95).
const idOf = v => typeof v === 'number' ? men[v]?.id : v, inWin = (name, t) => filmOf(name, t) !== null;
const P1 = { cut: battle.blows.find(b => idOf(b.by) === DUEL.W1 && idOf(b.to) === DUEL.Q1 && b.on === 'body' && inWin('rim', b.t))?.t ?? E.P1.cut };
const U1 = [.96, -.28], RIM_AT = (() => { const s = battle.state(DUEL.W1, P1.cut); return [s.x + U1[0] * .9, s.z + U1[1] * .9]; })();   // (round 04: the kit stands the Qi man east of the wall man, a little north: the record's north-east put him among the north stake line's first stakes (Gemini S-14-04))   // (the pair's middle, set metres)
const RIM0 = SH.rim - .4, fOf = bt => round((filmOf('rim', bt) - RIM0) * FPS);
let DUELS = null, RIM_W = null;
const rimW = t => (RIM_W ? RIM_W(t) : t), rimFilm = s => (s === null || s === undefined ? s : RIM_W ? RIM_W.film(s) : s);
// (round 03, the user: "the sword fight scene is pretty bad, no use of the sword fight and camera shot skill at all"; critic S-14-02) The close fight is the sword-fight test's F1, `boardThenCut`
// (episode 1's clip17/fights.js: SWORD_FIGHT S3-S6): the Qi man's diagonal cut laid across the wall man's board (the record's blow at 52.32, 5 frames after the kit's), the wall man driven back .35 m, then his
// short level cut into the Qi man, who goes down backwards where he stands (goDown 'back'). It was one `oneCut` (the cut alone). The wall man starts on his mark (lead 0): Luvale never steps forward.
try {
  const until = SH.rim + LEN.rim, f2 = fOf(P1.cut), f1 = f2 - 24;   // (U1: the Qi man stands east of the wall man, a little north, as the record has him)
  const p1 = FX.boardThenCut({ q: W1, r: Q1, QM: markAt(DUEL.W1, P1.cut), u: U1, t0: RIM0, f1, f2, until, down: 'back', lead: 0, seed: 1, fallDir: U1 });   // (B-28: SWORD_FIGHT S10 = ARMY_RUSH S18 f3c's finisher in slow motion, but 'back' (a stumbled step back, then over: collapse, a DOWN_KIND), not the test's 'fold': the wall man's cut is a lunge to his knee within a body's length of him, and in the slow motion the fold's head, and the knees' bowed head, stood in his for 0.6 s (b26/rim-cut.jpg, rim28c.jpg); 'side' toward the lens tipped him out of the frame (rim28d.jpg)
  DUELS = { p1, fall: p1.fall };
  // (B-28, the user: "use the scenes in the skill tests as much as possible"; SWORD_FIGHT S10 cut5/slow5 = ARMY_RUSH S18 f3b/f3c, CAMERA_SHOTS S22's clock: the cut over the rim is the
  //  finisher: from the frame after it lands the rim's scene runs at a fifth for 15 frames, then back to full in 3 (finisherSlowMo). Everything in the shot is posed at RIM_W(t); the lens's own
  //  move, the faces and the sound stay on the film's time; the 0.4 s the scene falls behind is given back on the cut to `ebb`, whose clock is its own)
  RIM_W = finisherSlowMo([{ t: p1.T2, finisher: true, weight: 3, on: 'body', res: 'hit' }]);
} catch (e) { ERR.push('duel: ' + e.message); console.error('clip 14: the close fight could not be stood', e); }
const DUEL2 = { W: 'luW1:6', Q: 'qiSo1:5' }, K2 = { board: 57.52, cut: 58.62 };
const U2 = [.8, .6], HK_AT = (() => { const s = battle.state(DUEL2.W, K2.cut); return [s.x + .85, s.z + .6]; })();   // (the second pair's middle, set metres)
const HK0 = SH.hack - .4, fHk = bt => round((filmOf('hack', bt) - HK0) * FPS);
let DUELS2 = null;
try {
  const until = SH.hack + LEN.hack;
  DUELS2 = FX.boardThenCut({ q: W2, r: Q2, QM: markAt(DUEL2.W, K2.cut), u: U2, t0: HK0, f1: fHk(K2.board), f2: fHk(K2.cut), until, down: 'fold', lead: 0, seed: 2, fallDir: U2 });   // (round 04: folds where he stands)
} catch (e) { ERR.push('pair2: ' + e.message); console.error('clip 14: the second pair could not be stood', e); }
const DUEL_IDS = new Set(Object.values(DUEL)), NONE = new Set(), DUEL2_IDS = new Set(Object.values(DUEL2));
// What the struck Qi man holds leaves his hands as he goes over (the acting kit's collapse, drop: its release): a twin of his sword and of his board laid flat on the mud in 8 frames (I14-11; held on, they
// stood 3 cm and more in the mud as he lay: the scout)
const DROPS = [];
// (B-28: 'back' says no release: his hands open as he goes over, 5 frames before he is flat (held on, his sword and board stood in the mud as he lay: the scout, b26/scout). The twins are made here; where
//  they leave his hands is read at the render the first time the scene reaches the release, the figure posed there (read here, before the page was staged, it was his place before the fall))
const REL = DUELS?.fall ? (DUELS.fall.release ?? DUELS.fall.flat - 5 / FPS) : null;
if (REL !== null) try {
  for (const key of ['weapon', 'shield']) { const o = key === 'shield' ? topOf(Q1, 'shield') : Q1.props[key]; if (!o) continue;
    const twin = o.clone(true); twin.visible = false; delete twin.userData.hold; { const tips = []; twin.traverse(c => { if (c.name === 'tip') tips.push(c); }); tips.forEach(c => c.removeFromParent()); } scene.add(twin);
    DROPS.push({ o, twin, path: null });
  }
} catch (e) { ERR.push('drop: ' + e.message); }
const readDrops = () => { const dir = U1; DUELS.p1.draw(REL); Q1.updateMatrixWorld(true);
  for (const d of DROPS) { const o = d.o, pos = new T.Vector3(), quat = new T.Quaternion(), sc = new T.Vector3(); o.matrixWorld.decompose(pos, quat, sc); d.twin.scale.copy(sc);
    const box = boxIn(o), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()), ax = size.x <= size.y && size.x <= size.z ? 'x' : size.y <= size.z ? 'y' : 'z', n0 = new T.Vector3().setComponent('xyz'.indexOf(ax), 1).applyQuaternion(quat);
    const q1 = new T.Quaternion().setFromUnitVectors(n0, new T.Vector3(0, n0.y >= 0 ? 1 : -1, 0)).multiply(quat), off = c.clone().multiply(sc), c0 = pos.clone().add(off.clone().applyQuaternion(quat));
    const c1 = new T.Vector3(c0.x + dir[0] * .3, F + size[ax] * sc[ax] / 2 + .03, c0.z + dir[1] * .3), p1 = c1.clone().sub(off.clone().applyQuaternion(q1));
    d.path = t => { if (t < REL) return null; const k = Math.min(1, (t - REL) * FPS / 8), e = k * k; return { pos: pos.clone().lerp(p1, e), quat: quat.clone().slerp(q1, e) }; }; } };
const dropsAt = (t, who = null) => { if (t !== null && REL !== null && t >= REL && DROPS.length && !DROPS[0].path) { try { readDrops(); } catch (e) { ERR.push('drop: ' + e.message); DROPS.length = 0; } DUELS.p1.draw(t, who); }
  for (const d of DROPS) { const p = t === null || !d.path ? null : d.path(t); d.o.visible = !p; d.twin.visible = !!p; if (p) { d.twin.position.copy(p.pos); d.twin.quaternion.copy(p.quat); } } };

// ================================================================== the hosts: instanced copies of the cast's own figures (army-rush-battle's crowds; clip 12's template prep), drawn from the record each frame
// A template's materials made plain for the crowd (clip 12's I12-11): without it every face of every box is a draw of its own (the draws check: 1,466-2,228 against 700). createSurfacedArmy gives the merged crowd its floor again.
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
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['grim', 'pain'], ...army });
  return { army: a, templates, meshes, k: templates.length };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, F + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// a banner is in a man's hand, always (NOTES B-06): the template holds it, so every copy of it does (clip 12's carried banner, its pole stood upright for the arm the copies carry it with)
const CARRY = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const archer = k => copy('luArcher0', () => { const f = EC.luArcher(k); f.props.bow = AR.makeBow({ side: -1 }); f.handL.add(f.props.bow); f.props.bow.rotation.x = -PI / 2;   /* (round 04, B-15: the archery kit's own bow (cineArchery.makeBow, as createArcher makes it), not the cast's hand-made one) */ const a = makeWarArrow({ length: .8 }); a.visible = true; a.position.set(-.085, 0, -.3); f.props.bow.add(a); return f; }, 'tplArcher' + k);
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return plain(h); };
const ARMS = ['shield', 'sword', 'weapon'];
const QI_DM = B.MARKS.qiDrums.map(([x, z], i) => ({ id: 'qiDm' + i, i, x: x + 1.62 + OX, z: z + OZ, y: F, yaw: WEST, tall: 1 }));
const LU_DM = B.MARKS.luDrums.map(([x, z], i) => ({ id: 'luDm' + i, i: 100 + i, x: x - 1.0 + OX, z: z + OZ, y: groundAt(x - 1.0, z), yaw: EAST, tall: 1 }));   // (the ten drums behind the reserves; at the command drum stand Lucian and Corin)
const FOOT_U = B.QI_FOOT.map(u => u[0]), RES_U = [...B.LU_RES, 'luFill'];
const nBear = ids => men.filter(m => ids.includes(m.unit) && B.isBearer(m.id)).length;
const nDown = B.GET_DOWN.length;
const unseats = (name, pred = () => true) => battle.downs.filter(d => d.rider && inWin(name, d.t) && pred(d.id)).map(d => [d.id, d.t]);
const EVT = { PICK: unseats('pick'), BACK: unseats('back', id => B.TURN_BACK.includes(id)), ROUND: unseats('round'), DOWN: B.GET_DOWN.filter(g => inWin('down', g.t)).map(g => [g.id, g.t]) };
stageOf('armies'); const wallA = await armyOf([copy('luShield0', () => EC.luShield(3), 'tplShieldA'), copy('luShield0', () => EC.luShield(4), 'tplShieldB'), copy('luShield0', () => EC.luShield(1), 'tplShieldC'), copy('luShield0', () => EC.luShield(0), 'tplShieldD'), copy('luShield0', () => EC.luShield(2), 'tplShieldE')],   // (round 04: five, so `end`'s five are five faces)   // (three templates a kind wherever a face can be read: "no readable clones")
  unitsOf(B.LU_WALL) + 2, { keep: ARMS });
const archA = await armyOf([archer(0), archer(1), archer(2)], unitsOf(B.LU_ARCH) + 2, { keep: ['bow'], army: { weapon: 'bow' } });
const resA = await armyOf([copy('luSwordsman0', () => EC.luSwordsman(0), 'tplResA'), copy('luSwordsman0', () => EC.luSwordsman(1), 'tplResB'), copy('luSwordsman0', () => EC.luSwordsman(2), 'tplResC')], unitsOf(RES_U) + LU_DM.length + 2, { keep: ARMS });
const footA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'tplFoot0'), copy('qiSwordsman0', () => EC.qiSwordsman(1), 'tplFoot1'), copy('qiSwordsman0', () => EC.qiSwordsman(3), 'tplFoot2')], unitsOf(FOOT_U) - nBear(FOOT_U) + 3, { keep: ARMS, prep: muddy });
const footB = await armyOf([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplBearer')], nBear(FOOT_U) + 1, { keep: ['shield', 'banner'], prep: t => { uprightFor(CARRY.foot)(t); muddy(t); } });
const cavA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplCav0'), copy('qiCavalry0', () => EC.qiCavalry(2), 'tplCav1'), copy('qiCavalry0', () => EC.qiCavalry(3), 'tplCav2')], riders.length - nBear(B.QI_CAV) + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const cavB = await armyOf([withBanner('qiCavalry0', () => EC.qiCavalry(1), 'tplCavBearer', { h: 3.4, below: .22 })], nBear(B.QI_CAV) + 1, { keep: ['banner'], prep: uprightFor(CARRY.horse), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const fallenA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(2), 'tplFallen')], riders.length + 2, { keep: [] });      // the riders the arrows took out of the saddle: they fall from it and lie where the record has them
const afootA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplAfoot0'), copy('qiCavalry0', () => EC.qiCavalry(3), 'tplAfoot1')], nDown + 2, { keep: ['sword', 'weapon'], prep: muddy });   // the riders who got down, sword in hand
const drumA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(1), 'tplDrummer').then(f => { f.props.mallet = DR.makeMallet(f.handR, {}); return f; })], QI_DM.length, { keep: ['mallet'] });
// the riderless horses (the record's: battle.horseOf): a team of the game's horse with no rider
const looseH = (() => { const before = new Set(scene.children), army = createModelArmy(scene, { n: riders.length, kind: 'horse', rider: false, horses: [mkHorse] }); const meshes = []; for (const o of scene.children) if (!before.has(o)) o.traverse(m => { if (m.isInstancedMesh) meshes.push(m); }); return { army, meshes, k: 1 }; })();
// ================================================================== the struck riders as the kit's (HORSE_RIDING S6 + ARCHERY S3: clip 13's makeHero, on this clip's clock): the horse's route is the record's own for him; the archer of the record stands where he stood
// and looses so that the arrow arrives on the record's frame; the rider goes back over the croup (R.unseat 'back'), his sword leaves his fist, his horse runs on or stands as the record has it
const HEROES = []; let ACT = [];
const gW = (x, z) => groundAt(x - OX, z - OZ);
function makeHero(k, HID, shots, rad = 3.2, { kind = 'back', side = 1, east = false, turns } = {}) {
  const FROM = SH[shots[0]], END_ = SH[shots.at(-1)] + LEN[shots.at(-1)], TO = END_ - .02, filmAll = b => { for (const n of shots) { const f = filmOf(n, b); if (f !== null) return f; } return null; };
  const hits = battle.arrows.filter(a => a.who === HID && a.into === 'body' && filmAll(a.hitAt) !== null).sort((p, q) => p.t0 - q.t0), HA = hits[0]; if (!HA) return null;
  const heroRider = heroFigs[k].rider, heroArcher = heroFigs[k].archer, hQi = hQis[k], keys = [], bt = t => btAt(Math.min(t, END_ - 1e-3));
  // (the lead, 2026-12-13: the horse runs on after the blow, as HORSE_RIDING's does, and the rider lands clear: the record's horse stands bogged, the hero's is let go at the hit, west, straight on)
  // (the Opus builder, 2026-12-13: it BOLTS, as the test's victim's horse runs on at the gallop (armyRushBattleChase.js PV): 4.5 m/s at once, 10.5 after a second; at 2.5 m/s quickening it stood over the man as he landed, round-02 rd14e)
  // (round 04, the lead's fix list 1-2, both critics' B1/B3: ONE path through the hit, as the test's victim rides one ridePath before, through and after it (armyRushBattleChase.js line 31, PV): the
  //  horse labours on along its heading at 1 m/s, lurches out of the mud from 0.6 s before the arrow (4.2 m/s at it) and gallops on (+3.5 m/s/s, 9 at most). The heading never changes, so neither the horse
  //  nor the travelling lens turns at the hit, and its croup is 3 m and more on when he lands. Round 03 stood it bogged and set it off at the hit: it whirled 90 degrees in 4 frames and he fell at its hind legs)
  const T0 = filmAll(HA.hitAt) - .05, st0 = battle.state(HID, bt(FROM)), h0 = st0.unseated ? battle.horseOf(HID, bt(FROM)) : st0, dirX = east ? 1 : -1, TL = T0 - .6;
  const vAt = t => t < TL ? 1.0 : t < T0 ? 1.0 + 4.5 * (t - TL) / .6 : min(10, 5.5 + 4 * (t - T0));   // (5.5 m/s at the arrow, +4 m/s/s: its croup 2 m and more past him as he lands, frames r4a)
  { const dt = .02; let d = 0; for (let t = FROM - 1; t < FROM - 1e-6; t += dt) d -= vAt(t + dt / 2) * dt;   // (B-28, the pop-in finder: at his first shot's first frame he is where the record has him (he was 1 m on, west: a cut-pop-in down -> back, wide -> round))
    for (let t = FROM - 1, n = 0; t <= TO + .5; t += dt, n++) { if (n % 5 === 0) keys.push([+t.toFixed(3), h0.x + OX + dirX * d, h0.z + OZ]); d += vAt(t + dt / 2) * dt; } }
  const pQ = R.ridePath(keys, { horse: hQi, groundAt: gW, yaw0: R.headingOf(east ? 1 : -1, 0), phase: .3 + .17 * k });
  const pRider = G.perform(heroRider), putR = q => { const { x, z, yaw, ...rest } = q; act(heroRider, { x, z, yaw }, tNow, pRider.pose(tNow, { x, z, yaw }, rest)); };
  const mQ = R.createMount(hQi, heroRider, putR), SEAT = { hands: 'left', extra: cutPoses(heroRider, [1, 0, 0]).carry };   // (round 04: the test's carry, armyRushBattleChase.js line 43: the blade out to his sword side, clear of his face)
  let fall = null;
  const poseHero = s => { const st = pQ.at(s); hQi.pose(st); if (!fall || s < fall.at) mQ.ride(st, { path: pQ, ...SEAT }); else { const q = laidFall(fall(s), s); putR(q); R.finishFall(heroRider, q); restOn(heroRider, gW, { lying: lyingBy(q, s, FPS) }); } };   // (B-38: his forearm was 57 cm in the ground as he rolled: rest.js)
  const AID = HA.by, abody = s => { const e = entry(battle.state(AID, bt(s)), s); return { x: e.x, z: e.z, yaw: e.yaw, y: e.y, phase: 0, stride: 0 }; };
  const kit = createArcher(heroArcher, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(heroArcher, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  const REL = Math.round((filmAll(HA.hitAt) - .62) * FPS) / FPS;
  const seq = kit.shots([{ release: REL, target: s => { poseHero(s); heroRider.updateMatrixWorld(true); return heroRider.chest.localToWorld(V(.03, .3, -.15)); },
    stick: { ...AR.bodyBox(heroRider, 'chest', { armour: .03 }), poseAt: s => poseHero(s), sink: .1 }, bodyAt: abody, sink: .14, beats: { hold: 12 } }], { streaks: false });
  AR.solveShots([seq]);
  const TH = Math.round((seq.list[0].flight.hit + .49 / FPS) * FPS) / FPS;
  poseHero(TH - 1 / FPS); fall = R.unseat(hQi, heroRider, pQ, { at: TH, kind, side, ...(turns !== undefined ? { turns } : {}), keep: .3, groundAt: gW, seat: { hands: 'left' } });   // (as the test: armyRushBattleChase.js line 55; keep .3 (the kit's own option): he keeps a third of the horse's way, not 'side''s .8, so the galloping horse is 4 m and more on when he lands (frames r4b: at .8 he came down under its hind legs))
  // what he held leaves his hand (S6 dropProp): 3 frames after the blow his sword falls from where the fist was, turning flat, and lies where it lands
  const sw = (() => { let o = heroRider.props.sword ?? heroRider.props.weapon; if (!o) return null; while (o.parent && o.parent !== heroRider.handR) o = o.parent; return o; })(), dropT = TH + 3 / FPS, vel = [fall.vel[0] * .8, fall.vel[1] * .8];
  let lying = null, p0 = null, q0 = null, sc0 = null, flat = null, yRest = 0, tb = .3;
  const prepDrop = () => { if (!sw || lying) return; poseHero(dropT); heroRider.updateMatrixWorld(true); p0 = sw.getWorldPosition(V(0, 0, 0)); q0 = sw.getWorldQuaternion(new T.Quaternion()); sc0 = sw.getWorldScale(V(0, 0, 0));
    lying = sw.clone(true); lying.visible = false; scene.add(lying); const d = V(vel[0], 0, vel[1]); if (d.lengthSq() < 1e-4) d.set(1, 0, 0); flat = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    yRest = groundAt(p0.x - OX, p0.z - OZ) + .035; tb = Math.sqrt(2 * Math.max(.02, p0.y - yRest) / 9.8); };
  const dropAt = t => { if (!sw) return; prepDrop(); if (t < dropT) { sw.visible = true; lying.visible = false; return; } sw.visible = false; lying.visible = true;
    const u = t - dropT, ua = Math.min(u, tb), n = Math.hypot(vel[0], vel[1]) || 1, sl = u > tb ? n * .12 * (1 - (1 - clamp((u - tb) / .25)) ** 2) : 0;
    lying.position.set(p0.x + vel[0] * ua + vel[0] / n * sl, Math.max(yRest, p0.y - 4.9 * ua * ua), p0.z + vel[1] * ua + vel[1] / n * sl); lying.quaternion.slerpQuaternions(q0, flat, clamp(u / tb)); lying.scale.copy(sc0); };
  console.info(`clip14 hero ${k}: ${HID} struck by ${AID}, release ${REL.toFixed(2)}, in him ${seq.list[0].flight.hit.toFixed(2)}, lands ${fall.land.toFixed(2)}`);
  return { k, id: HID, aid: AID, shots, spot: fall.spot, east, horseAt: t => pQ.at(clamp(t, FROM, TO)), land: fall.land, hit: seq.list[0].flight.hit, show: on => { heroRider.visible = heroArcher.visible = hQi.visible = on; if (lying) lying.visible = on && lying.visible; },
    // (round 04: one set for the whole shot, read once: anyone of the record within rad of him, or whose body or loose horse comes within 3.5 m of where his horse runs (Gemini: a set read every
    //  frame let men pop in and out, and missed the loose horses: the bolting horse ran through one))
    skip: (() => { let S = null; return () => S ??= (() => { const out = new Set([HID, AID]); for (let t = FROM; t <= TO; t += .2) { const a = battle.state(HID, bt(t)), hp = pQ.at(t); for (const m of men) { if (out.has(m.id)) continue; const b = battle.state(m.idx, bt(t)), h = m.kind === 'horse' && b.unseated ? battle.horseOf(m.id, bt(t)) : null;
      if (Math.hypot(a.x - b.x, a.z - b.z) < rad || Math.hypot(b.x + OX - hp.x, b.z + OZ - hp.z) < 3.5 || (h && Math.hypot(h.x + OX - hp.x, h.z + OZ - hp.z) < 3.5)) out.add(m.id); } } return out; })(); })(),
    at: t => { prepDrop(); poseHero(clamp(t, FROM, TO)); dropAt(t); seq.at(t, abody(t)); for (const sh of seq.list) if (t < sh.release) sh.mesh.visible = false; } };
}
{ for (const [k, id, shot, rd, o] of [[0, 'qiC1:13', ['round', 'roundD'], 2.2, { kind: 'side', side: -1, turns: .5 }], [1, 'qiC1:10', ['pick', 'pickD'], 2.2, { kind: 'side', side: -1, turns: .5 }], [2, 'qiC2:2', ['back', 'backD'], 2.2, { kind: 'side', side: -1, east: true, turns: .5 }]]) { const h = makeHero(k, id, shot, rd, o); if (h) HEROES.push(h); } }
// ---- `down`: a rider gets down into the mud and wades for the boards (the Opus builder, 2026-12-13; the lead's look at round-02: a copy dropped beside a copy's belly read as a man under a horse, B-04).
//   HORSE_RIDING's quick dismount, COPIED (skillTests/horseRidingMoves.js lines 414-432, "In a hurry: getting off"): cineRide.getOff { quick: true, armed: true }: the left hand on the pommel, the leg over the
//   croup, down the horse's near side, the drop in gravity's time, the knees giving, and on his feet away from it (run.speed 1.8: in the mud he wades, not runs); the sword hand carried clear (armedCarry).
//   On a kit rider and horse standing in for the record's qiC1:5 (his GET_DOWN, battle.js: off his horse's left, the south side), the horse standing bogged where the record has it.
//   The lens is that scene's own `hurryOff` (horseRidingMoves.js line 564), COPIED: 9.4 m off the side he gets down on, at half the mounted head's height (+.2), 2.6 m behind the horse and easing to the
//   middle of his drop, then looking along his way; fov framing 1.45 of the mounted head's height at 9.4 m. The scene rides west there too, the lens on the south side: the numbers are its own.
const OFF = (() => { try {
  { const sh = topOf(offRider, 'shield'); if (sh) sh.visible = false; }   // (round 04: the test's trooper vaults with his sword alone: the board went through the barding and his forearm through it)
  const ID = 'qiC1:5', FROM = SH.down, TO = SH.down + LEN.down, h0 = battle.horseOf(ID, btAt(FROM + .02)), x0 = h0.x + OX, z0 = h0.z + OZ;
  const path = R.ridePath([[FROM - 1, x0, z0, { stop: true }], [TO + 1, x0, z0]], { horse: hOff, groundAt: gW, yaw0: R.headingOf(-1, 0), phase: .3 });
  const pO = G.perform(offRider), putO = q => { const { x, z, yaw, ...rest } = q; act(offRider, { x, z, yaw }, tNow, pO.pose(tNow, { x, z, yaw }, rest)); }, mO = R.createMount(hOff, offRider, putO);
  const AT = round((FROM + .05) * FPS) / FPS, off = R.getOff(hOff, offRider, path, { at: AT, quick: true, armed: true, groundAt: gW, run: { speed: B.RUN, turn: 1.5 } });   /* (B-26: he runs off from his horse, the episode's run; was 2.6) */   // (round 04: 1.5 rad out from the horse's way on his side (cineRide.quickOff: yaw + turn), 2.4 m/s: clear of its foreleg, wading for the boards)   // (turned half a radian out from the horse's way: he wades clear of its head)
  const carryKeys = st => { const q = mO.keys(st, { hands: 'left', path }); q.ikR = R.armedCarry(offRider, q._seat.hipsW, st.yaw).toArray(); return q; };   // (horseRidingMoves.js 427, as it is)
  const draw = t => { tNow = t; const q = off(t); if (q) { putO(q); off.finish(q); return; } const st = path.at(t); hOff.pose(st); mO.put(carryKeys(st)); };
  const Hq = R.mountMeasure(hOff), xl = (path.sample(off.release).x + off.spot[0]) / 2, lerp = (a, b, k) => a + (b - a) * k, fovFor = (h, d) => 2 * Math.atan(h / 2 / d) * 180 / PI;
  const cam = t => { const xh = path.sample(t).x, r = off.track(max(t, off.land)), k = sm(off.at - .2, off.release + .3, t), k2 = sm(off.dropAt, off.land + .8, t), up = .5 * Hq.head;
    // (round 04: from before the horse, 8.5 m off its head and drawing back: he drops off its near side and wades out square to its way, across the picture, clear of its forelegs; from its
    //  side (the round-03 lens) his way out came at the glass and he stood over its foreleg in the picture (frames r4b-fin4))
    return { pos: V(x0 - 13 - .5 * max(0, t - FROM), F + up + .6, z0 - .9), look: V(lerp(xh - .4, r.x, .5 * k2), F + up - .05, lerp(z0 + .2, r.z, .6 * k2)), fov: fovFor(Hq.head * 1.8, 13), roll: 0 }; };   // (round 05: 13 m off, a longer lens: the rows behind soft)
  const head = t => { if (t < off.land) return V(x0, F + Hq.head, z0 + (t > off.release ? .9 : 0)); const r = off.track(t); return V(r.x, F + 1.6, r.z); };
  console.info(`clip14 down: ${ID} off at ${AT.toFixed(2)}, lets go ${off.release.toFixed(2)}, lands ${off.land.toFixed(2)} at ${off.speed.toFixed(2)} m/s`);
  return { id: ID, draw, cam, head, land: off.land, show: on => { offRider.visible = hOff.visible = on; } };
} catch (e) { ERR.push('down (quick off): ' + e.message); return null; } })();

// ---- `duck` (B-26, the user 2026-12-14: "there is soldier rushing with shield getting hit by arrow scene in the archery skill. This is a perfect use case in this clip"): ARCHERY IV "Onto the arrows",
//   COPIED: skillTests/archeryMoves.js 131-140 (swordAt: the route, runStyle with the board carried, the brace's left arm, stagger on each hit, `low`: he ducks behind the board from the first hit),
//   142-146 (walkShot: each arrow by the kit INTO the board, stick sink .035, speed 52), 275 (the `duck` lens: 4 m ahead of him closing .5 m/s, 1.9 m out to his side, 1.0 m up, looking .2 m ahead of
//   him at 1.12, fov 38, impactCam on every hit). Here: the record's man of the south lane's first column (qiSi0) running at the south stake line in the volley of 35.0; the three south-end archers of
//   the rank `loose` showed (luAS:10-12) loose at him on their own record releases; his run is the episode's (B.RUN), not the test's 3.3 m/s. The lens stands on his sword side (on his board side the
//   ground ahead of him is the stake line itself) and is kept 1.4 m off the stakes. (INVENTIONS I14-30)
const DUCK = (() => { try {
  const STK = B.STAKES, stakeX = z => STK.inner[0] + (Math.abs(z) - STK.inner[1]) / (STK.outer[1] - STK.inner[1]) * (STK.outer[0] - STK.inner[0]);
  const FROM = SH.duck, TO = SH.duck + LEN.duck, b0 = btAt(FROM + 1e-3), b1 = btAt(TO - 1e-3);
  const cand = men.filter(m => m.unit === 'qiSi0').map(m => ({ m, a: battle.state(m.idx, b0), b: battle.where(m.idx, b1 + .2) })).filter(({ m, a }) => !(a.dead > 0) && !(battle.state(m.idx, 70).dead > 0) && a.speed > 3 && !battle.arrows.some(r => r.who === m.id && r.hitAt > b0 - 1 && r.hitAt < b1 + 2));
  if (!cand.length) throw new Error('no runner in qiSi0');
  const room = c => c.b.x - stakeX(c.b.z), ok = cand.filter(c => room(c) > 3).sort((p, q) => p.b.x - q.b.x), pickC = ok[0] ?? [...cand].sort((p, q) => room(q) - room(p))[0], ID = pickC.m.id;
  const w0 = battle.where(ID, b0), w1 = battle.where(ID, b0 + .5), hd = [w1.x - w0.x, w1.z - w0.z], hn = hypot(...hd) || 1, f = [hd[0] / hn, hd[1] / hn], Ls = [f[1], -f[0]];   // (his way, and his left: the board's side)
  // the route: straight on along his way at the run, from 1.2 s before the shot (at speed when it opens) to 0.5 s after it, stopping 1.3 m short of the stakes if they come first
  let dEnd = B.RUN * (LEN.duck + .5); for (let d = 0; d <= dEnd; d += .1) { const x = w0.x + f[0] * d, z = w0.z + f[1] * d; if (x < stakeX(z) + 1.3) { dEnd = d; break; } }
  const k0 = [FROM - 1.2, w0.x - f[0] * B.RUN * 1.2 + OX, w0.z - f[1] * B.RUN * 1.2 + OZ], k1 = [FROM + dEnd / B.RUN, w0.x + f[0] * dEnd + OX, w0.z + f[1] * dEnd + OZ];
  const g = gaitRoute([k0, k1], { leg: runner }), hits = [], IMPS = [], THUDS = [];
  try { boardClear(runner, .055); } catch (e) { ERR.push('runner board: ' + e.message); }
  const sh = topOf(runner, 'shield'); if (!sh) throw new Error('the runner has no board');
  const bb = boxIn(sh), sz = bb.getSize(V(0, 0, 0)), c = bb.getCenter(V(0, 0, 0)), ax = sz.x <= sz.y && sz.x <= sz.z ? 0 : sz.y <= sz.z ? 1 : 2, sgn = Math.sign(c.getComponent(ax)) || 1;
  const BOX = { min: bb.min.toArray(), max: bb.max.toArray() }, face = c.getComponent(ax) + sgn * sz.getComponent(ax) / 2, oth = [0, 1, 2].filter(i => i !== ax);
  const boardPoint = off => { const p = c.clone(); p.setComponent(ax, face); p.setComponent(oth[0], c.getComponent(oth[0]) + off[0] * sz.getComponent(oth[0])); p.setComponent(oth[1], c.getComponent(oth[1]) + off[1] * sz.getComponent(oth[1])); return sh.localToWorld(p); };
  const P0 = A.posesFor(runner).shieldBrace, yawF = atan2(-f[0], -f[1]);
  const poseRunner = (s, t = s) => {
    const q = g(s), st = AR.stagger(hits, s, { mass: 1, facing: yawF }), low = hits.length && s > hits[0].t ? 1 - Math.exp(-(s - hits[0].t) / .15) : 0, rs = A.runStyle(q, { carry: 'shield', weight: 1 }), rw = A.runStyle(q, { carry: 'weapon' });   // (B-28: his sword is runStyle's carried sword, the fist ahead of the hip, folded: the pumping arm put its point in the mud as he ducked (the scout, 15.50))
    const PL = { x: q.x + st.push[0], z: q.z + st.push[1], yaw: q.yaw, phase: q.phase, stride: q.stride, run: q.run, y: gW(q.x, q.z) }, PO = { ...rs, armR: rw.armR, elbowR: rw.elbowR, wristR: rw.wristR, keepIn: true, armL: P0.armL, elbowL: P0.elbowL, wristL: P0.wristL,
      lean: (rs.lean ?? 0) + .14 * low + st.lean, spine: (rs.spine ?? 0) + .1 * low + st.spine, headPitch: (rs.headPitch ?? 0) - .25 * low + st.headPitch, twist: (rs.twist ?? 0) + st.twist - sin(q.phase ?? 0) * (q.stride ?? 0) * (.18 + .12 * clamp(q.run ?? 0)) };
    act(runner, PL, t, PO);
    // (B-28, the scout at 15.50: ducked at a run his sword's point went 3-17 cm into the mud: the forearm is folded up, a little at a time, until the blade is clear of the ground)
    const sw = runner.props.sword ?? runner.props.weapon; if (sw) for (let k = 0; k < 8; k++) { runner.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(sw), c = bx.getCenter(new T.Vector3()); if (bx.min.y > max(F, gW(c.x, c.z)) + .05) break; PO.elbowR = (PO.elbowR ?? 0) + .14; act(runner, PL, t, PO); }
    runner.updateMatrixWorld(true); };
  // the three archers: the record's luAS:10-12 where it stands them, side-on to him (ARCHERY's stance, resolved once), each on his own record release in the shot
  const OFFS = [[-.12, .14], [.14, -.08], [.02, .26]];
  const seqs = ['luAS:10', 'luAS:11', 'luAS:12'].map((aid, i) => { const fig = duckArch[i], rel = battle.arrows.filter(a => a.by === aid).map(a => filmOf('duck', a.t0)).find(t => t !== null && t > FROM + .15 && t < TO - .45); if (rel === undefined) return null;
    const kit = createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
    const e0 = entry(battle.state(aid, b0), FROM), gp = g(rel + .2), yawS = atan2(gp.z - e0.z, -(gp.x - e0.x)), R0 = A.resolve(fig, { x: e0.x, z: e0.z, yaw: yawS, y: e0.y }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
    const bodyAt = s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: e0.y, phase: 0, stride: 0, lean: .03 * sin(s * 1.9 + i) });
    const off = OFFS[i], seq = kit.shots([{ release: AR.releaseAt(rel), speed: 52, beats: { take: false, set: 30, hold: 8 }, bodyAt, sink: .04, name: 'duck ' + aid,
      target: s => (poseRunner(s), boardPoint(off)), stick: { part: sh, poseAt: s => poseRunner(s), box: BOX, sink: .035 },
      onSolved: o => { const d = [o.to.x - e0.x, o.to.z - e0.z], n = hypot(...d) || 1; hits.push({ t: o.flight.hit, dir: [d[0] / n, d[1] / n], w: 1, side: off[0] * 3 }); hits.sort((p, q) => p.t - q.t); THUDS.push(o.flight.hit); IMPS.push({ t: o.flight.hit, at: o.to.clone(), weight: 1.6, shake: .03, punch: .012, felt: true }); } }]);
    return { aid, fig, seq }; }).filter(Boolean);
  AR.solveShots(seqs.map(q => q.seq));
  const arrowsOff = () => { for (const q of seqs) q.seq.hideArrows?.(); };
  // who of the record is not drawn in `duck`: he himself (the kit runs for him), anyone who comes within 1.4 m of his route at the same time; and the three archers' own record arrows of these releases
  const skip = new Set([ID]); for (let t = FROM; t <= TO; t += 1 / 15) { const q = g(t), bt = btAt(t); for (const m of men) { if (skip.has(m.id)) continue; const st = battle.state(m.idx, bt); if (hypot(st.x + OX - q.x, st.z + OZ - q.z) < 1.4) skip.add(m.id); } }
  const relSet = new Set(seqs.map(q => q.aid));
  const head = t => { const q = g(clamp(t, FROM, TO)); return V(q.x, gW(q.x, q.z) + 1.62, q.z); };
  const cam = t => { const u = clamp(t - FROM, 0, LEN.duck), q = g(clamp(t, FROM - 1, TO + .4)), a = 4.0 - .5 * u, gy = gW(q.x, q.z); let px = q.x + f[0] * a - Ls[0] * 1.9; const pz = q.z + f[1] * a - Ls[1] * 1.9;
    const lim = stakeX(pz - OZ) + 1.4 + OX; if (px < lim) px = lim; return { pos: V(px, gy + 1.0, pz), look: V(q.x + f[0] * .2, gy + 1.12, q.z + f[1] * .2), fov: 38, roll: 0 }; };
  console.info(`clip14 duck: ${ID} from (${(k0[1] - OX).toFixed(1)},${(k0[2] - OZ).toFixed(1)}) to (${(k1[1] - OX).toFixed(1)},${(k1[2] - OZ).toFixed(1)}) at ${k1[0].toFixed(2)}, ${seqs.length} arrows into his board at ${THUDS.map(t => t.toFixed(2)).join(', ')}`);
  return { id: ID, cam, head, thuds: THUDS, impacts: IMPS, skip, mid: () => { const q = g(FROM + LEN.duck / 2); return [q.x - OX, q.z - OZ]; },
    skipArrow: a => relSet.has(a.by) && filmOf('duck', a.t0) !== null,
    show: on => { runner.visible = on; for (const q of seqs) q.fig.visible = false; if (!on) arrowsOff(); },
    at: t => { tNow = t; poseRunner(t); for (const q of seqs) q.seq.arrowsAt(t); } };
} catch (e) { ERR.push('duck: ' + e.message); runner.visible = false; return null; } })();
const ARMIES = { wallA, archA, resA, footA, footB, cavA, cavB, fallenA, afootA, drumA, looseH };
const CULL = lensCull(scene, Object.values(ARMIES).flatMap(a => a.meshes), { radius: 2 });   // (B-28, the pop-in finder: every army in every shot (below, after SPEC); an army none of whose men is in the lens costs no draw)
const breath = (i, t, a = 1) => a * .012 * sin(t * (1.9 + .5 * hsh(i, 7)) + hsh(i, 8) * 6);
const glance = (i, t, a = .16) => a * sin(t * (.21 + .22 * hsh(i, 3)) + hsh(i, 4) * 6) * (.4 + .6 * hsh(i, 5));
const man = (m, t, o = {}) => ({ x: m.x, y: m.y, z: m.z, yaw: m.yaw + .06 * (hsh(m.i, 1) - .5), phase: 0, stride: 0, tall: m.tall, key: m.id, template: 0, headYaw: glance(m.i, t), ...o });
// a man of the record as his copy is drawn: the engine's pose (copyPose: his run, his blow, his guard, his fall, his startle) in the set's own metres, on the ground under him
let hideIds = NONE, clearFn = null, TPL = {}, KARCH = [], KIDS = NONE; const KO = {};   // (KO: each crowd shot's keep-out, filled once the lenses are made)
const inClear = (x, z) => !!clearFn && clearFn(x, z);       // TPL: how many of an army's templates a shot draws (one where the army is far or seen from behind); clearBox: the ground the close shot's lens stands on, [x0, x1, z0, z1]
function entry(st, tf, k = 1) {
  const e = AB.copyPose(st, { i: st.idx, t: tf });
  const gy = groundAt(e.x, e.z); e.x += OX; e.z += OZ; e.y = gy; e.key = st.id; e.template = st.idx % k;
  if (e.drop) e.drop = { ...e.drop, x: e.drop.x + OX, z: e.drop.z + OZ };
  // (round 04, Opus M2, Gemini S-14-07: a dead man's sword lay in his fist, and his fist points it at the sky when he lies on his back: dead, his arms let it go, and it lies on the ground beside his sword
  //  hand, flat (the army kit's own `drop`, the weapon thrown down))
  //  ... but the kit's drop stands a cast figure's sword up (it lays the hand flat, and the blade leaves the fist square to it): so the hand keeps the sword, the arm down along him and turned a quarter
  //  round its own length (armRy), which lays the blade flat along the ground beside him whether he lies on his back or his face
  if (st.dead > .6) { const h = hsh(st.idx, 41); if (e.drop) e.drop = { ...e.drop, u: 0 }; Object.assign(e, { armR: .1 + .3 * h, armRy: (h < .5 ? -1 : 1) * PI / 2, armRz: .25 + .25 * h, elbowR: .06 }); }
  return e;
}
const idle = st => !(st.dead > 0) && !st.fighting && !(st.attack > 0) && !(st.startle && st.startle.k > .05) && !(st.react && st.react.k > .05) && st.speed < .3;
const listOf = (units, bt) => units.flatMap(u => battle.list(u, bt)).filter(st => !hideIds.has(st.id) && !inClear(st.x, st.z));
// P4: a man of Qi spent by the second drum's end (battle.js spentOf, one rule for all five clips): his chest heaves with his breath, he leans and looks at the ground; one who stands leans on his knees
function spent(e, st, bt) {
  if (bt < B.PT.ebb2 - .5 || st.dead > 0 || st.fighting || st.attack > 0) return e;
  const sp = B.spentOf(st.id, bt), heave = sin(sp.gasp) * sp.k;
  e.lean = (e.lean ?? 0) + .06 + .12 * sp.k + .035 * heave; e.headPitch = (e.headPitch ?? 0) - .08 - .2 * sp.k + .04 * heave;
  if (sp.lean && st.speed < .6) { e.crouch = max(e.crouch ?? 0, .3 + .2 * sp.k); e.lean += .22; e.armR = .5; e.armL = .55; }
  e.expr = sp.k > .6 ? 'pain' : 'grim'; return e;
}
// P2: the bogged horse's acts (battle.js bogAct: rear, plunge, lash; the clips play them on the record's stuck riders): the horse goes up on its hinds or heaves its forehand up and on, its legs thrashing,
// and sinks back; a lashing rider lays the flat of his sword on its quarters (his sword arm up and down behind him) and shouts. Each pose is 0 at the act's two ends, and the legs' extra phase is whole turns,
// so nothing jumps where an act begins or ends.
function actPose(id, L) {
  const a = B.bogAct(id, L); if (!a) return null; const { act: kind, u, k } = a, o = { rear: 0, stride: .06, ph: 0, lean: 0, arm: null, armz: null, expr: null, kind };
  if (kind === 'rear' || kind === 'shy') Object.assign(o, { rear: .62 * k, stride: .06 + .42 * k, ph: TAU * 3 * u, lean: .38 * k, expr: 'fear' });
  else if (kind === 'plunge' || kind === 'refuse') Object.assign(o, { rear: k * (.12 + .18 * max(0, sin(TAU * 2 * u))), stride: .1 + .55 * k, ph: TAU * 4 * u, lean: .18 * k * (1 + sin(TAU * 2 * u)), expr: 'angry' });
  else if (kind === 'lash') Object.assign(o, { rear: .06 * k * max(0, sin(TAU * 2.5 * u)), stride: .08 + .25 * k, ph: TAU * 2 * u, lean: .12 * k, arm: .9 + k * (.05 + 1.45 * cos(TAU * 2.5 * u)), armz: .13 + .3 * k, expr: 'fierce' });
  return o;
}
// a riderless horse stands (I14-3): it shifts its weight and stamps now and then, each at its own times (its phase only ever goes on, so no frame jumps)
const looseLife = (i, t) => { const per = 4.5 + 6 * hsh(i, 21), tt = t + hsh(i, 22) * per, n = floor(tt / per), u = tt / per - n, w = .1, burst = u < w ? sin(PI * u / w) : 0; return { phase: hsh(i, 23) * 6 + PI * (n + (u < w ? .5 - .5 * cos(PI * u / w) : 1)), stride: .035 + .2 * burst }; };
const DIS = TUNE.seat;   // a rider who gets down is drawn in the saddle for this share of the record's 0.8 s (leaning out to his side), then on his feet beside the horse, dropping to the mud
const riderOf = (m, bt, tf) => {
  const st = battle.state(m.idx, bt); if (st.dead > 0 || hideIds.has(m.id) || inClear(st.x, st.z)) return null;
  const seat = st.unseated ? (st.afoot && st.afoot.k < DIS ? st.afoot : null) : false; if (seat === null) return null;
  const h = seat ? battle.horseOf(m.id, bt) : null, e = entry(seat ? { ...st, x: h.x, z: h.z, yaw: h.yaw, speed: 0, startle: null } : st, tf, TPL.cavA ?? 3), L = lifeAt(tf), a = actPose(m.id, L);
  const sk = seat ? seat.k / DIS : 0, run = clamp(st.speed / 4);
  Object.assign(e, { y: F - TUNE.sink, phase: phAt(m.idx, bt) + (a?.ph ?? 0) + .4 * sin(tf * .7 + m.idx), stride: max(run, a?.stride ?? .05), gallop: 0, rear: a?.rear ?? 0, lean: (e.lean ?? 0) + (a?.lean ?? 0) - .04 * sin(tf * 2.1 + m.idx),
    headYaw: glance(m.idx, tf, .35), expr: a?.expr ?? e.expr ?? (hsh(m.idx, 2) < .5 ? 'angry' : 'fierce') });
  if (a?.arm !== null && a?.arm !== undefined) { e.armR = a.arm; e.armRz = a.armz; }
  if (seat) { const sd = seat.side || 1, out = [cos(h.yaw) * sd, -sin(h.yaw) * sd]; e.roll = -sd * .5 * sk; e.x += out[0] * .25 * sk; e.z += out[1] * .25 * sk; e.lean += .1 * sk; e.expr = 'grim'; }
  // (round 04, the lead's fix list 7, B-06 "everyone reacts": the riders round a struck man shy at it, each his own way and at his own beat: one throws his head up and rears, one swerves off, one flinches back)
  if (!seat) for (const H of ACT) { const hp = H.horseAt(H.hit), d = hypot(e.x - hp.x, e.z - hp.z), u = tf - H.hit - .1 - .35 * hsh(m.idx, 31); if (d > 14 || u <= 0 || u >= 1.8) continue;
    const k = sin(PI * u / 1.8) * (1 - .5 * d / 14), way = hsh(m.idx, 32), sd = hsh(m.idx, 33) < .5 ? -1 : 1;
    if (way < .4) { e.rear = max(e.rear, (.3 + .3 * hsh(m.idx, 34)) * k); e.lean -= .12 * k; } else if (way < .75) { e.yaw += sd * .45 * k; e.stride = max(e.stride, .35 * k); } else e.lean -= .2 * k;
    e.headYaw = (e.headYaw ?? 0) + sd * .5 * k; e.expr = way < .5 ? 'fear' : 'angry'; }
  return e; };
const afootOf = (m, bt, tf) => {
  const st = battle.state(m.idx, bt); if (!st.afoot || st.afoot.k < DIS || hideIds.has(m.id) || inClear(st.x, st.z)) return null;
  const e = spent(entry(st, tf, TPL.afootA ?? 2), st, bt), k = st.afoot.k;
  if (k < 1 && !(st.dead > 0)) {   // from the stirrup down into the mud beside his horse, the knees giving as he lands (HORSE_RIDING S14's drop, on a copy)
    const h = battle.horseOf(m.id, bt); let dx = st.x - h.x, dz = st.z - h.z, d = hypot(dx, dz); if (d < 1e-3) { const sd = st.afoot.side || 1; dx = cos(h.yaw) * sd; dz = -sin(h.yaw) * sd; d = 1; }
    const need = .9; if (d < need) { e.x = h.x + dx / d * need + OX; e.z = h.z + dz / d * need + OZ; }
    const u = clamp((k - DIS) / (.78 - DIS)), ee = u * u * (3 - 2 * u); e.y = groundAt(h.x, h.z) + .48 * (1 - ee) - .06 * ee; e.crouch = .55 * bump(k, .6, .4); e.lean = .15; e.stride = 0; e.phase = 0; e.yaw = h.yaw; e.expr = 'grim';
  } else e.y -= .06;            // (on foot in the mud: sunk to the ankle)
  e.expr ??= 'grim'; return e; };
const LISTS = {
  wallA: (bt, tf, name) => listOf(B.LU_WALL, bt).map(st => { const e = entry(st, tf, TPL.wallA ?? 3), h = hsh(st.idx, 2), five = name === 'end' ? L_END.indexOf(st.id) : -1;
    if (five >= 0 && !(st.dead > 0)) { Object.assign(e, { template: five, guard: 1, crouch: [.22, .3, .18, .34, .26][five] + breath(st.idx, tf, 1.5), lean: [.12, .18, .1, .2, .15][five], headYaw: glance(st.idx, tf, .1), expr: ['grim', 'stern', 'grim', 'fear', 'stern'][five] }); return e; }   // (round 04, `end`: the five each his own face (five templates) and stance, the boards up before them (the army's guard), facing the lens
    if (idle(st)) Object.assign(e, { armL: 1.12 + breath(st.idx, tf, 2), elbowL: 1.1, armR: -.28, elbowR: .85, crouch: .3 + breath(st.idx, tf, 1.5), lean: .16, guard: 0, headYaw: glance(st.idx, tf) });
    e.expr = e.expr === 'fierce' ? 'grim' : e.expr ?? (h < .22 ? 'fear' : h < .62 ? 'grim' : 'stern'); return e; }),          // (Luvale's men never shout: the striker's face is set, not a cry)
  archA: (bt, tf) => listOf(B.LU_ARCH, bt).map(st => { const e = entry(st, tf, TPL.archA ?? 3), d = st.dead > 0 ? 0 : drawOf(st.id, bt);
    if (d > .02) Object.assign(e, { draw: d, guard: 0 }); else if (idle(st)) Object.assign(e, { armL: .3 + breath(st.idx, tf, 2), elbowL: 1.35, armR: .2,   /* (round 04: the forearm before him, so the bow stands up in the fist as archer.carry stands it; at .3 it lay level like a pole) */ elbowR: .75 + breath(st.idx, tf, 3), draw: 0, guard: 0 });
    e.expr = e.expr === 'fierce' ? 'stern' : e.expr ?? 'stern'; return e; }),
  resA: (bt, tf) => [...listOf(RES_U, bt).map(st => { const e = entry(st, tf, TPL.resA ?? 3); if (idle(st) && st.unit !== 'luFill') Object.assign(e, { crouch: .82 + breath(st.idx, tf, 1.5), lean: .22, guard: 0, headYaw: glance(st.idx, tf, .3) }); e.expr = e.expr === 'fierce' ? 'grim' : e.expr ?? (hsh(st.idx, 2) < .5 ? 'grim' : 'stern'); return e; }),
    ...LU_DM.map(m => man(m, tf, { expr: 'stern', crouch: .82 + breath(m.i, tf, 1.5), lean: .22, headYaw: glance(m.i, tf, .3) }))],
  footA: (bt, tf) => listOf(FOOT_U, bt).filter(st => !B.isBearer(st.id)).map(st => { const e = entry(st, tf, TPL.footA ?? 3); e.expr ??= st.speed > 1 ? 'angry' : 'stern'; return spent(e, st, bt); }),
  footB: (bt, tf) => listOf(FOOT_U, bt).filter(st => B.isBearer(st.id)).map(st => { const e = entry(st, tf); if (!(st.dead > 0)) Object.assign(e, { armR: CARRY.foot[0] + .028 * sin(tf * (1.1 + hsh(st.idx, 9)) + st.idx), elbowR: CARRY.foot[1], armRz: CARRY.foot[2] + .02 * sin(tf * (.8 + hsh(st.idx, 10)) + st.idx * 2) }); e.expr ??= 'stern'; const carry = { armR: e.armR, elbowR: e.elbowR, armRz: e.armRz }; spent(e, st, bt); if (!(st.dead > 0)) Object.assign(e, carry); return e; }),
  cavA: (bt, tf) => riders.filter(m => !B.isBearer(m.id)).map(m => riderOf(m, bt, tf)).filter(Boolean).map(e => e.armR == null ? { ...e, ...swordArm(e.i ?? e.idx ?? 0) } : e),
  cavB: (bt, tf) => riders.filter(m => B.isBearer(m.id)).map(m => riderOf(m, bt, tf)).filter(Boolean).map(e => ({ ...e, template: 0, armR: CARRY.horse[0], elbowR: CARRY.horse[1], armRz: CARRY.horse[2] })),
  fallenA: (bt, tf) => riders.map(m => battle.state(m.idx, bt)).filter(st => (st.dead > 0 || st.unseated) && !st.afoot && !hideIds.has(st.id) && !inClear(st.x, st.z)).map(st => entry(st, tf)),
  afootA: (bt, tf) => riders.map(m => afootOf(m, bt, tf)).filter(Boolean),
  drumA: (bt, tf, name) => QI_DM.filter(m => !(name === 'drum' && DRUMMERS[m.i])).map(m => { const p = tf >= E.DRUM - .4 && tf < E.DRUM_END + .3 ? DR.drumPoseAt(tf, drumList(m.i)) : null; return man(m, tf, { expr: p ? 'angry' : 'stern', ...(p ? { armR: p.armR, elbowR: p.elbowR, lean: p.lean, lift: p.lift, headPitch: p.headPitch } : {}) }); }),
  looseH: (bt, tf) => riders.map(m => [m, battle.horseOf(m.id, bt), battle.state(m.idx, bt)]).filter(([m, h, st]) => !h.ridden && !(st.afoot && st.afoot.k < DIS) && !inClear(h.x, h.z) && !hideIds.has(m.id))
    .map(([m, h]) => { const a = actPose(m.id, lifeAt(tf)); const lf = looseLife(m.idx, tf); return { x: h.x + OX, y: h.x > -11 ? F - TUNE.sink : groundAt(h.x, h.z), z: h.z + OZ, yaw: h.yaw, gallop: 0, key: 'h:' + m.id, tall: 1,
      phase: lf.phase + (a && a.kind !== 'lash' ? a.ph : 0), stride: max(lf.stride, h.speed > .3 ? clamp(h.speed / 4) : 0, a && a.kind !== 'lash' ? a.stride : 0), rear: a && a.kind !== 'lash' ? a.rear : 0 }; }),
};
// ---- the record's arrows (arrowAt: on its arc, then IN what it hit: standing in the mud, or riding the chest of the man it struck as he falls); one instanced mesh of shafts, one of streaks
const ARROWS = (() => {
  const MAXA = 640, parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]], pos = [], col = [];
  for (const [w, h, d, x, y, z, c] of parts) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const cc = new T.Color(c); pos.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); }
  const merged = new T.BufferGeometry(); merged.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); merged.setAttribute('color', new T.Float32BufferAttribute(col, 3)); merged.computeVertexNormals();
  const shafts = new T.InstancedMesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), MAXA); shafts.frustumCulled = false; shafts.castShadow = false; scene.add(shafts);
  const sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .45, depthWrite: false }), MAXA); streaks.frustumCulled = false; scene.add(streaks);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), Zn = new T.Vector3(0, 0, -1), Zp = new T.Vector3(0, 0, 1), d = new T.Vector3(), bk = new T.Vector3();
  function show(list) {
    let n = 0, k = 0;
    for (const a of list) { if (n >= MAXA) break; d.set(...a.d).normalize(); q.setFromUnitVectors(Zn, d); p.set(...a.tip).addScaledVector(d, -.475); const w = a.w ?? 1; m4.compose(p, q, s.set(w, w, 1)); shafts.setMatrixAt(n++, m4);
      if (a.streak > .05 && k < MAXA) { p.set(...a.tip).addScaledVector(d, -.5); q.setFromUnitVectors(Zp, bk.copy(d).negate()); m4.compose(p, q, s.set(1.4 * w, 1.4 * w, a.streak)); streaks.setMatrixAt(k++, m4); } }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = true; streaks.instanceMatrix.needsUpdate = true;
  }
  return { show, shafts, streaks };
})();
// (round 04, the lead's fix list 3, the critics' B2: the record's arrows are drawn thicker for a far shot (w, SPEC's `arrows`, so an arrow 40 m off still reads); that w was laid on every arrow of the
//  shot, so one that passed 2 m from the glass was a white bar a quarter of the frame long. Now each arrow's w is its own distance's: the archery kit's size (1) within 8 m of the lens, the shot's w from 20 m;
//  its streak only from 6 m, growing to 12; and an arrow in flight within 2.5 m of the glass is not drawn (it would cross the frame in one frame). CAMPOS: the lens, as the shot's camera last stood it)
const CAMPOS = new T.Vector3(1e9, 0, 0);
let ARROW_SKIP = null;   // (B-26: in `duck` the kit's arrows fly for three of the record's)
function arrowsAt(bt, w = 1) {
  const out = [], c = CAMPOS;
  for (const a of battle.arrows) { if (a.t0 > bt || (ARROW_SKIP && ARROW_SKIP(a))) continue; if (a.into === 'body' && a.who && hideIds.has(a.who)) continue; const r = AB.arrowAt(a, bt, { battle, ground: 0 }); if (!r) continue;
    const gy = r.stuck && a.into !== 'body' ? groundAt(r.p[0], r.p[2]) : F, tip = [r.p[0] + OX, r.p[1] + gy, r.p[2] + OZ], dd = Math.hypot(tip[0] - c.x, tip[1] - c.y, tip[2] - c.z);
    if (r.flying && dd < 2.5) continue;
    const ww = 1 + (w - 1) * clamp((dd - 8) / 12); out.push({ tip, d: r.d, streak: r.flying ? 1.5 * clamp((dd - 6) / 6) : 0, w: r.flying ? ww : min(ww, 1.6) }); }
  return out;
}

// ================================================================== what each shot draws (and nothing else: the draws budget), which of it casts a shadow, and where the light's shadow is laid
const QF = ['footA', 'footB', 'cavA', 'cavB', 'fallenA', 'afootA', 'looseH'];
const SPEC = {
  ha1: { leads: 'qi', armies: ['drumA'], shadow: ['drumA'], light: [109, -17, 26] },
  stuck: { tpl: { footA: 1, wallA: 1 }, armies: [...QF, 'wallA'], shadow: ['cavA', 'cavB', 'looseH', 'fallenA'], arrows: 2, light: [3, 4, 34] },
  slam: { leads: 'qi', armies: ['drumA'], shadow: [], light: [109, -17, 26] },
  drum: { drum: true, armies: ['drumA'], shadow: ['drumA'], light: [119.5, -18, 22] },
  go: { tpl: { wallA: 1, archA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['footA', 'footB', 'cavA', 'cavB', 'looseH'], arrows: 2, light: [6, -15, 40] },
  loose: { leads: 'lu', luStills: true, kitArch: true, armies: ['archA', 'resA', 'fallenA', 'looseH'], shadow: ['archA', 'looseH'], arrows: 1.6, light: [-16, 0, 26] },
  duck: { tpl: { footA: 2, wallA: 1, archA: 1, cavA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['footA', 'footB', 'looseH'], arrows: 1.4, light: DUCK ? [...DUCK.mid(), 22] : [-6, 16, 22] },   // (B-26: the shield runner)
  pick: { tpl: { footA: 1, wallA: 1, archA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['cavA', 'cavB', 'looseH', 'fallenA'], arrows: 2, light: [15, -3, 28] },
  down: { tpl: { footA: 1, wallA: 1, archA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['cavA', 'cavB', 'looseH', 'afootA', 'fallenA'], arrows: 2, light: [2, 6, 28] },
  back: { tpl: { footA: 1, wallA: 1, archA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['cavA', 'looseH', 'fallenA'], arrows: 2.2, light: [26, 9, 28] },   // (round 04: round the hero who turned back, where he is)
  c1: { leads: 'lu', armies: ['resA', 'archA', 'looseH'], shadow: [], luStills: true, light: [-19.5, 3.5, 22] },
  c2: { leads: 'lu', armies: ['resA', 'archA', 'looseH'], shadow: [], luStills: true, light: [-19.5, 3.5, 22] },
  oak: { tpl: { footA: 1, wallA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['footA', 'wallA'], arrows: 1.6, light: [-11, -9, 24] },   // (2026-12-15: the cutaway under "oak and mud")
  wide: { leads: 'both', luStills: true, tpl: { footA: 1, wallA: 1, archA: 1, cavA: 1, afootA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: [], arrows: 3, light: [-1, 5, 90] },
  round: { tpl: { footA: 1, wallA: 1, archA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['cavA', 'cavB', 'looseH', 'fallenA'], arrows: 2, light: [4, -13, 28] },   // (round 04: a close shot now: the hero's shadows (Gemini M-14-01))
  hack: { pair2: true, tpl: { resA: 1 }, armies: ['footA', 'footB', 'afootA', 'fallenA', 'looseH', 'wallA', 'archA', 'resA'], shadow: ['footA', 'wallA', 'looseH', 'fallenA'], arrows: 1.6, light: [-10.5, -7, 34] },
  rim: { leads: 'lu', luStills: true, tpl: { resA: 1, archA: 1, footA: 2 }, duel: true, clearFn: null, armies: ['footA', 'footB', 'afootA', 'wallA', 'resA', 'archA', 'fallenA', 'looseH'], shadow: ['footA', 'wallA'], arrows: 1.4, light: [RIM_AT[0], RIM_AT[1], 22] },
  ebb: { tpl: { cavA: 1, footA: 2, archA: 1, afootA: 1 }, armies: [...QF, 'wallA', 'archA'], shadow: ['footA', 'wallA', 'fallenA'], arrows: 1.6, light: [-9.5, 7, 40] },
  end: { tpl: { cavA: 1, wallA: 5 }, armies: [...QF, 'wallA', 'archA'], shadow: ['wallA', 'footA'], arrows: 1.8, light: [-8, -6.5, 44] },
  x: { leads: 'both', drum: true, duel: true, armies: Object.keys(ARMIES), shadow: [], arrows: 1, luStills: true, light: [0, 0, 60] },
};
// (B-28, the pop-in finder, film/README.md "Nobody vanishes or pops in": every army in every shot, so a cut to a place another shot saw keeps its men (c2 -> wide 27.77: Lucian and the reserves); `wide` draws the
//  leads; lensCull (above) saves the draws of the armies out of the lens)
for (const [n, sp] of Object.entries(SPEC)) if (!['ha1', 'slam', 'drum', 'c1', 'c2', 'loose'].includes(n)) sp.armies = Object.keys(ARMIES);   // (the leads' close shots keep their own few armies: the finder found their cuts clean with them, and with every army the player's first frames (ha1) were too slow for Play to move the clock in 15 s (the scout, 19:27))
SPEC.roundD = { ...SPEC.round }; SPEC.pickD = { ...SPEC.pick }; SPEC.backD = { ...SPEC.back };   // (round 04: each its own clearFn (Gemini m-14-03)) (B-26: backD's copy stood inside this comment, so backD drew SPEC.x: every army, the four leads, the drums and the rim's pair)
for (const [k, sp] of Object.entries(SPEC)) K.SCENE_LIGHT['e2Ls14_' + k] = { focus: at(sp.light[0], 4, sp.light[1]), fogNear: 34, fogFar: 250, horizon: 0xe4ddd2, shadow: sp.light[2] };   // (clip 12's dawn mist; in this page's memory only)
let lightKey = null;
const light = (site, t) => { const k = 'e2Ls14_' + shotAt(t).name; if (k !== lightKey) { lightKey = k; K.applyLight(stage, LIGHT_DAWN, k); } };
function bodies(t, name = '') {
  if (name === 'rim') t = rimW(t);   // (B-28: the finisher's slow motion: the rim's scene at its warped time)
  tNow = t;
  const sp = SPEC[name] ?? SPEC.x, bt = btAt(t), qi = sp.leads === 'qi' || sp.leads === 'both', lu = sp.leads === 'lu' || sp.leads === 'both', duel = !!sp.duel && !!DUELS;
  for (const f of [haldor, bors, hHa, hBo]) f.visible = qi; for (const f of [lucian, corin, hLu, hCo]) f.visible = lu;
  if (qi) { mHa.ride(standing(B.MARKS.haldor, WEST, t, LIFE.ha), seatHa(t)); mBo.ride(standing(B.MARKS.bors, WEST, t, LIFE.bo), seatBo(t)); }
  if (lu) onFoot(t);
  // the drums: the six are one still thing a material until they are beaten in view; then each is its own, its skin answering
  for (const f of dms) f.visible = !!sp.drum; for (const d of sets.qiDrums) d.visible = !!sp.drum; for (const m of sets.stills.qi) m.visible = !sp.drum && qi; for (const m of sets.stills.lu) m.visible = !!sp.luStills; cmdStick.visible = !!sp.luStills;
  if (sp.drum) drumPlay(t);
  // the close fight: four full figures stand in for the record's four copies
  const duel2 = !!sp.pair2 && !!DUELS2; for (const f of pairFigs) f.visible = duel2;
  for (const f of duelFigs) f.visible = duel; hideIds = duel && name !== 'x' ? DUEL_IDS : duel2 ? DUEL2_IDS : sp.kitArch ? KIDS : NONE;
  if (sp.solo) { const S = sp.solo.ids.map(id => battle.state(id, bt)), cx = S.reduce((a, b) => a + b.x, 0) / S.length, cz = S.reduce((a, b) => a + b.z, 0) / S.length;   // (B-19: only the shot's few stand near the lens; the rest of the host is a soft band beyond sp.solo.r metres)
    hideIds = new Set([...hideIds, ...men.filter(m => !sp.solo.ids.includes(m.id) && (b => hypot(b.x - cx, b.z - cz) < sp.solo.r)(battle.state(m.idx, bt))).map(m => m.id)]); }
  if (KO[name]) hideIds = new Set([...hideIds, ...KO[name]]);
  if (DUELS && !duel && (name === 'ebb' || name === 'end')) { const te = rimW(SH.rim + LEN.rim - 1e-3); DUELS.p1.draw(te, [Q1]); layDown(Q1, gW); dropsAt(te, [Q1]); hideIds = new Set([...hideIds, DUEL.Q1]); }   // (B-28, the finder's cut-vanish rim -> ebb 36.67: the man the rim's cut put down lies where he fell in the shots after it, not where the record has him)
  { const on = !!OFF && (name === 'down' || name === 'back' || name === 'backD'); if (OFF) { OFF.show(on); if (on) { hideIds = new Set([...hideIds, OFF.id]); OFF.draw(t); } } }   // (B-28, the finder's cut-vanish down -> back 20.77: the man who got down runs on in the shots of the same moment)
  if (DUCK) { DUCK.show(name === 'duck'); if (name === 'duck') { hideIds = new Set([...hideIds, ...DUCK.skip]); DUCK.at(t); } } else runner.visible = false;
  ARROW_SKIP = name === 'duck' && DUCK ? DUCK.skipArrow : null;
  ACT = HEROES.filter(h => h.shots.includes(name)); for (const h of HEROES) h.show(ACT.includes(h)); if (ACT.length) hideIds = new Set([...hideIds, ...ACT.flatMap(h => [...h.skip(t)])]);
  for (const f of archFigs) f.visible = false; if (sp.kitArch) KARCH.forEach(k => k.draw(t)); clearFn = sp.clearFn ?? null; TPL = sp.tpl ?? {};
  if (duel) { const tt = clamp(t, RIM0, SH.rim + LEN.rim); DUELS.p1.draw(tt); layDown(Q1, gW); dropsAt(tt); }   // (B-38: lying on his back his bent knee had a shin 18 cm in the ground: rest.js layDown) else if (!(DUELS && (name === 'ebb' || name === 'end'))) dropsAt(null);
  if (duel2) DUELS2.draw(clamp(t, HK0, SH.hack + LEN.hack));
  for (const [k, a] of Object.entries(ARMIES)) {
    if (!sp.armies.includes(k)) { for (const m of a.meshes) m.visible = false; continue; }
    for (const m of a.meshes) m.visible = true;   // (RP-14: the line above hides an army out of a shot and nothing showed it again once cullTo went into a comment (B-42): every army after the first shot without it stayed hidden, the five of `end` with it; lensCull now saves the draws)
    const list = LISTS[k](bt, t, name); a.army.draw(/^loose/.test(k) ? standHorse(list, t) : copyLife(list, t));   // (B-42: the battle's clock stands still in most of this clip's shots: the copies breathe on the film's) cullTo(a, list);
    const cast = sp.shadow.includes(k); for (const m of a.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && cast; }
  }
  for (const h of ACT) h.at(t);
  ARROWS.show(sp.arrows ? arrowsAt(bt, sp.arrows) : []);
}

// ================================================================== faces (facial-acting): Haldor's fury, Bors's unease, Lucian's strain, Corin's calm, the drummers' effort, the four at the boards
const actors = { haldor, bors, lucian, corin, dm0: dms[0], dm1: dms[1], w1: W1, q1: Q1, w2: W2, q2: Q2, h0: heroFigs[0].rider, h1: heroFigs[1].rider, h2: heroFigs[2].rider, off: offRider, rn: runner, a0: archFigs[0], a1: archFigs[1], a2: archFigs[2], a3: archFigs[3] };   // (round 04: every sharp man a face)
const toNeck = () => P(10, 5, -2), toDrums = () => P(120, 6, -18), toField = () => P(8, 5, 2), toWall = () => P(-12, 5, 2);
const rimT = bt => filmOf('rim', bt) ?? SH.rim;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { h0: 'fury', h1: 'fury', h2: 'alarm', off: 'fury', rn: 'fury', a0: 'neutral', a1: 'neutral', a2: 'neutral', a3: 'neutral', w2: 'neutral', q2: 'fury', haldor: 'fury', bors: 'doubt', lucian: 'alarm', corin: 'neutral', dm0: 'resolve', dm1: 'resolve', w1: 'resolve', q1: 'fury' },
  beats: [
    { who: 'haldor', t: .02, emotion: 'fury', amount: .95, look: toNeck }, { who: 'haldor', t: E.BEAT + .2, emotion: 'shout', amount: .95, look: toDrums }, { who: 'haldor', t: E.BREAK + .3, emotion: 'fury', amount: 1, look: toNeck },
    { who: 'bors', t: .02, emotion: 'doubt', amount: .5, look: toNeck }, { who: 'bors', t: 1.2, emotion: 'alarm', amount: .4, look: 'haldor' }, { who: 'bors', t: E.PUSH + .3, emotion: 'doubt', amount: .6, look: toNeck }, { who: 'bors', t: E.SLAM + .15, emotion: 'alarm', amount: .55, look: 'haldor' },
    { who: 'lucian', t: SH.loose - .1, emotion: 'alarm', amount: .6, look: toWall }, { who: 'lucian', t: SH.c1 - .1, emotion: 'alarm', amount: .65, look: toWall }, { who: 'lucian', t: SH.c1 + .6, emotion: 'alarm', amount: .75, look: 'corin' }, { who: 'lucian', t: E.LET + 1.6, emotion: 'fury', amount: .35, look: toWall },   // (round 04: straining, not smug: 'doubt' and 'resolve' read as a smile (Opus M3))
    { who: 'corin', t: SH.loose - .1, emotion: 'neutral', amount: 1, look: toField }, { who: 'corin', t: SH.c1 - .1, emotion: 'neutral', amount: 1, look: toField }, { who: 'corin', t: E.LET - .15, emotion: 'neutral', amount: 1, look: toField },   // (round 04: the lord's own stern bearing; 'calm' smiles)
    ...DR.drumFace('dm0', drumList(0), { tired: tiredOf(0) }), ...DR.drumFace('dm1', drumList(1), { tired: tiredOf(1) }),
    { who: 'w1', t: SH.rim - .1, emotion: 'resolve', amount: .7, look: 'q1' }, { who: 'w1', t: rimT(P1.cut) + .5, emotion: 'resolve', amount: .5, look: toField },
    { who: 'q1', t: SH.rim - .1, emotion: 'fury', amount: .9, look: 'w1' },
    // (round 04, both critics: every sharp man a face. The struck riders: the test's struckKeys (armyRushBattleFaces.js 33: held, then pained from the frame after the hit, slack when he lies still), here
    //  as faceScript's own 'pain' snapped on the hit and 'groggy' once down; riding in, fury (the one who turned back, alarm). The dismounting rider's effort; the archers' set faces at the draw; the hack pair)
    ...HEROES.flatMap(H => [{ who: 'h' + H.k, t: SH[H.shots[0]] - .1, emotion: H.east ? 'alarm' : 'fury', amount: .6, look: toWall }, { who: 'h' + H.k, t: H.hit + 1 / FPS, emotion: 'pain', amount: 1, look: toWall, snap: true }, { who: 'h' + H.k, t: H.land + .35, emotion: 'groggy', amount: .9, look: toField }]),
    ...(OFF ? [{ who: 'off', t: SH.down - .1, emotion: 'fury', amount: .55, look: toWall }, { who: 'off', t: OFF.land + .1, emotion: 'fury', amount: .75, look: toWall }] : []),
    ...(DUCK ? (h0 => [{ who: 'rn', t: SH.duck - .1, emotion: 'fury', amount: .85, look: toWall }, { who: 'rn', t: h0 + 1 / FPS, emotion: 'alarm', amount: .75, look: toWall, snap: true }, { who: 'rn', t: h0 + .45, emotion: 'fury', amount: 1, look: toWall }])(min(...DUCK.thuds, SH.duck + .8)) : []),   // (B-26: the runner's set face; the first arrow in his board jolts it)
    ...[0, 1, 2, 3].map(i => ({ who: 'a' + i, t: SH.loose - .1 + .07 * i, emotion: 'fury', amount: .26 + .06 * i, look: toField })),
    { who: 'w2', t: SH.hack - .1, emotion: 'fury', amount: .3, look: 'q2' }, { who: 'q2', t: SH.hack - .1, emotion: 'fury', amount: .9, look: 'w2' },
    ...(DUELS2 ? [{ who: 'q2', t: DUELS2.T1 - .3, emotion: 'shout', amount: .9, look: 'w2' }, { who: 'q2', t: DUELS2.T2, emotion: 'pain', amount: 1, look: 'w2', snap: true }] : []), { who: 'q1', t: rimT(P1.cut) - .35, emotion: 'shout', amount: .9, look: 'w1' }, { who: 'q1', t: rimT(P1.cut), emotion: 'pain', amount: 1, look: 'w1', snap: true },
  ],
  lines: [{ est: TAKE.ha, ...LINES[0], to: toNeck, emotion: 'fury', amount: 1, after: 'fury' }, { est: TAKE.co, ...LINES[1], to: 'lucian', emotion: 'speaking', amount: .6, after: 'neutral' }] });
const FACES = { ha1: ['haldor', 'bors'], slam: ['haldor', 'bors'], drum: ['dm0', 'dm1'], loose: ['lucian', 'corin', 'a0', 'a1', 'a2', 'a3'], duck: DUCK ? ['rn'] : [], pick: ['h1'], pickD: ['h1'], round: ['h0'], roundD: ['h0'], back: ['h2'], backD: ['h2'], down: OFF ? ['off'] : [], hack: DUELS2 ? ['w2', 'q2'] : [], c1: ['lucian', 'corin'], c2: ['lucian', 'corin'], rim: DUELS ? ['w1', 'q1'] : [] };
function applyFaces(t, names) { if (!names.length) return; for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }
const directors = { keep: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses: every one by the camera skill (frameFor on what the shot shows, as it stands at the shot's first frame), with a move
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads(t).filter(Boolean), o);
const deep = (cam, focus, f) => (t, k) => Camera.deepLens(cam(t, k), focus, f);
const fixed = (pos, look, fov, rate = .02, from = 0, arc = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate, arc });
const FITS = {};
// frameFor on a figure (the leads) or on the record's men as points (a crowd's subject: each man's feet and head), at t0; then the skill's push (pushIn) or truck
const lensOf = (name, subject, o, move = {}, t0 = SH[name] + .05) => { let c = null; return (t, k) => { if (!c) { bodies(t0, name); scene.updateMatrixWorld(true); const fr = frameFor(typeof subject === 'function' ? subject(btAt(t0)) : subject, typeof o === 'function' ? o() : o); FITS[name] = fr.fit;
  const base = () => ({ pos: fr.pos.clone(), look: fr.look.clone(), fov: fr.fov, roll: fr.roll }); c = move.truck ? truck(base, { from: SH[name], ...move.truck }) : pushIn(base, { from: SH[name], rate: .08, arc: 0, ...move }); bodies(t, shotAt(t).name); } return c(t, k); }; };
// a crowd as the camera skill's subject (cineShots subjectPoints' own shape): each man of the record from his feet to the top of his head (a rider's: 3.1 m, room for a rear), as he stands at battle time bt
const crowdOf = (ids, top = 3.1) => bt => { const figs = ids.map(id => { const s = battle.state(id, bt), g = groundAt(s.x, s.z), up = s.dead > 0 ? .5 : top, feet = P(s.x, g, s.z), tp = P(s.x, g + up, s.z); return { name: id, feet, top: tp, head: [tp], face: [tp], weapon: null }; });
  const centre = figs.reduce((c, f) => c.add(f.feet).add(f.top), V(0, 0, 0)).divideScalar(figs.length * 2);
  return { figs, whole: figs.flatMap(f => [f.feet, f.top]), forward: V(0, 0, -1), height: top, ground: min(...figs.map(f => f.feet.y)), centre }; };
// the n men of these units nearest a point at battle time bt, standing (the subject of a crowd shot, read off the record: it follows a change of the record)
const nearestOf = (units, bt, x, z, n, pred = () => true) => men.filter(m => units.some(u => m.unit === u || m.unit.startsWith(u))).map(m => ({ m, s: battle.state(m.idx, bt) })).filter(({ m, s }) => !(s.dead > 0) && pred(m.id, s))
  .sort((a, b) => hypot(a.s.x - x, a.s.z - z) - hypot(b.s.x - x, b.s.z - z)).slice(0, n).map(({ m }) => m.id);
const headAt = (id, bt, up = 1.6) => { const s = battle.state(id, bt); return P(s.x, groundAt(s.x, s.z) + up * (1 - .8 * clamp(s.dead)), s.z); };
const rider = (id, bt) => headAt(id, bt, 2.55);
const btOf = name => btAt(SH[name] + .05);
// each crowd shot's men (the record's): the stuck riders acting in it, the foot running past them, the archers, the riders the arrows take, the two who get down, the two turned back, the wall and its attackers
const mounted = (id, s) => !s.unseated;
const L_STUCK = ['qiC1:1'];   // (round 04: qiC1:2 is out of the saddle by 32 and lay under his horse's hooves (B-04, Gemini S-14-01): he and his horse are left out of the shot (KO.stuck); qiC1:1 rears, in the saddle)   // (the one rears, the other lashes, all through the shot: bogActs)
const L_GO = nearestOf(['qiNi0', 'qiNi1'], btOf('go') + 1, 3.8, -13.8, 3, (id, s) => battle.where(id, btOf('go') + 1.5).x < s.x - 1.5), L_GO_H = nearestOf(['qiC1'], btOf('go') + .5, 6.5, -11.5, 1, (id, s) => mounted(id, s));   // (round 04: three running west beside the stuck horses, and the stuck rider nearest them)   // (B-19: three men sharp, no more)
// (the Opus builder, 2026-12-13, B-15: ARMY_RUSH S12's archers as the test stands them: FILES_AT (armyRushBattleFilm.js line 343), the rank's south files, and its lens CAMS.archers on the end man
//  (armyRushBattleMoves.js:332, `BATTLE.where(s[4])`); the copies of the rank's four south files of both rows are left out (line 358) but the four the kit draws. Luvale's south rank faces +x with its
//  south end at +z, as the test's does, so the test's numbers stand as they are. (Its round-13 band, 3 m beyond the south end, put this lens in the valley's south slope: a brown wall, round-03 v2.))
const ARCH_FILES = (() => { const bt = btOf('loose') + 1; return [0, 1].map(r => men.filter(m => m.unit === 'luAS' && m.row === r).map(m => ({ id: m.id, w: battle.where(m.idx, bt), s: battle.state(m.idx, bt) })).filter(o => !(o.s.dead > 0)).sort((p, q) => q.w.z - p.w.z)); })();
// (B-37, the scout's INTO: the four were the two south files of both rows, a file 0.94-1.0 m from the next, and the rear row's two held their bows fist in fist, 11 cm, the front row's
//  5 cm. The kit now stands every other file of the four it empties (the record's places, so nobody moves at a cut): 2 m from the next of his row, as the ARCHERY test's rank (z = -5 + 2i))
const L_ARCH = [ARCH_FILES[0][0], ARCH_FILES[1][0], ARCH_FILES[0][2], ARCH_FILES[1][2]].map(o => o.id), ARCH_HIDE = new Set([0, 1].flatMap(r => ARCH_FILES[r].slice(0, 4).map(o => o.id)));
// S-14-01: each of the four stands as the archery kit's archer: nock, raise, draw, hold, release, follow-through on the record's own release (ARCHERY S3/S7). The record draws the arrow in flight, so the kit's is hidden from the release
KARCH = L_ARCH.slice(0, archFigs.length).map((id, i) => { const fig = archFigs[i];
  const kit = createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  const f0 = SH.loose, b0 = BT.loose[0][1], spec = [];
  for (const a of battle.arrows.filter(a => a.by === id).sort((p, q) => p.t0 - q.t0)) { const r = f0 + a.t0 - b0; if (r < f0 - .2 || r > f0 + LEN.loose + 1.2 || (spec.length && r - spec[spec.length - 1].release < 1.9)) continue; spec.push({ release: r, target: new T.Vector3(a.to[0] + OX, F + a.to[1], a.to[2] + OZ), time: a.T, sink: .1 }); }
  const seq = spec.length ? kit.shots(spec, { streaks: false }) : null;
  // (round 05, the user's B-15, the lead: the bow flat in the fist. The body was given the record's yaw, square to the mark, and the kit's bow arm cannot bring the bow upright across a chest square to
  //  the target. COPIED: the test stands each archer side-on, his bow hand to his mark, on the archery test's stance (armyRushBattleFilm.js line 325 sideOn, line 332 ARCH_STANCE, line 379 placeAt, its
  //  breathing lean, tilt and spine; its lean and tilt per slot, line 335), resolved once (cineActing.resolve) where the record stands him)
  const tg = spec[0]?.target ?? null, e0 = entry(battle.state(id, btAt(SH.loose + .02)), SH.loose), yawS = tg ? atan2(tg.z - e0.z, -(tg.x - e0.x)) : e0.yaw;
  const R0 = A.resolve(fig, { x: e0.x, z: e0.z, yaw: yawS, y: e0.y }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }), SL = { lean: [.05, -.07, .1, -.03][i], tilt: [.03, -.05, -.02, .06][i] };
  const bodyAt = s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: e0.y, phase: 0, stride: 0, lean: SL.lean + .032 * sin(s * 1.9 + i), tilt: SL.tilt + .026 * sin(s * 1.4 + i * 2), spine: -.03 * sin(s * 2.6 + i * 3.3) });
  return { id, fig, spec, draw: t => { fig.visible = true; const b = bodyAt(t); if (seq) { seq.at(t, b); for (const sh of seq.list) if (t >= sh.release) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } } else kit.carry(b, { tilt: .35 }); } }; });
KIDS = ARCH_HIDE;   // (the four and the rank's four south files: armyRushBattleFilm.js line 358)
const L_PICK = EVT.PICK.length ? [EVT.PICK[0][0], ...nearestOf(['qiC1'], btOf('pick'), battle.state(EVT.PICK[0][0], btOf('pick')).x, battle.state(EVT.PICK[0][0], btOf('pick')).z, 3, (id, s) => id !== EVT.PICK[0][0] && mounted(id, s)).slice(0, 2)] : ['qiC1:9', 'qiC1:10', 'qiC1:11'];
const L_DOWN = EVT.DOWN.length ? EVT.DOWN.map(d => d[0]).filter((id, i, a) => Math.abs(battle.state(id, btOf('down')).z - battle.state(a[0], btOf('down')).z) < 7.5) : ['qiC1:2', 'qiC1:5'], L_BACK = EVT.BACK.length ? EVT.BACK.map(d => d[0]) : ['qiC2:9', 'qiC2:12'];
const L_HACK = [...nearestOf(['luW'], btOf('hack'), -11.5, -6.2, 3), ...nearestOf(['qiNo'], btOf('hack'), -10, -6.2, 3)];
// (the Opus builder: ebb is ARMY_RUSH S25's three who come at the lens (the crowd test's S8): three of Qi's foot walking back east, spent, the nearest the north-middle's front; end is S5's five: the wall's front row)
const L_EBB = nearestOf(['qiNo', 'qiNi', 'qiSo', 'qiSi'], btOf('ebb') + 1.5, -7.5, -6.8, 3, (id, s) => battle.where(id, btOf('ebb') + 2.0).x - s.x > .25);
const L_END = (() => { const bt = btOf('end'), w = men.filter(m => m.unit === 'luW0').map(m => ({ id: m.id, s: battle.state(m.idx, bt) })).filter(o => !(o.s.dead > 0)), mx = max(...w.map(o => o.s.x));
  return w.filter(o => o.s.x > mx - .6).sort((a, b) => a.s.z - b.s.z).slice(0, 5).map(o => o.id); })();
const SUBS = { stuck: crowdOf(L_STUCK), go: crowdOf(L_GO, 2.2), loose: crowdOf(L_ARCH, 1.8), pick: crowdOf(L_PICK), down: crowdOf(L_DOWN), back: crowdOf(L_BACK), hack: crowdOf(L_HACK, 1.9), ebb: crowdOf(L_EBB, 1.9), end: crowdOf(L_END, 1.9) };
// (the Opus builder: no hand-made thinning (sp.solo) any more: each crowd shot leaves out who the army-rush test's keepOut would, below, KO)
const mid = name => SUBS[name](btOf(name)).centre;   // (where a crowd lens is sharpest)
// the impacts the lens answers (B-48): the slam, every stroke of the two near drums, the seen blows on the boards, the cut, the riders' falls from the saddle
const saddleAt = P(B.MARKS.haldor[0] - .3, F + 2.0, B.MARKS.haldor[1]);
const landOf = (name, [id, t]) => { const s = battle.state(id, t + .6); return { t: filmOf(name, t) + .5, at: P(s.x, F + .3, s.z), weight: 1, shake: .022, punch: 0, felt: false }; };
const hackAt = mid('hack');
const IMP = {
  slam: [{ t: E.SLAM, at: saddleAt, weight: 2, shake: .05, punch: .02, felt: true }],
  drum: [0, 1].flatMap(i => drumList(i).filter(s => s.t < SH.go).map(s => ({ t: s.t, at: P(B.MARKS.qiDrums[i][0], F + 1.1, B.MARKS.qiDrums[i][1]), weight: 2, shake: (i ? .03 : .055) * s.power, punch: i ? 0 : .012, felt: true }))),
  pick: EVT.PICK.filter(p => L_PICK.includes(p[0])).map(p => landOf('pick', p)), back: EVT.BACK.map(p => landOf('back', p)),
  hack: [[K2.board, 1, .03], [K2.cut, 2, .07]].map(([bt, weight, shake]) => ({ t: filmOf('hack', bt), at: P(HK_AT[0], F + 1.2, HK_AT[1]), weight, shake, punch: weight > 1 ? .02 : 0, felt: weight > 1 })),
  rim: [[P1.cut, .07, .02]].map(([bt, shake, punch]) => ({ t: rimT(bt), at: P(RIM_AT[0], F + 1.2, RIM_AT[1]), weight: 2, shake, punch, felt: true })),
};
// round: the rider shot off his horse (B-18): HORSE_RIDING's struck4/down4 lens, low and side-on beside him (8 m south of his line, 1.7 m up, looking along the row he rides in), only he and his horse sharp, the files behind a soft band
// ---- the two shots of a rider shot from the saddle, COPIED from the tests, not re-derived (the lead, 2026-12-13; INVENTIONS I14-3):
//   `struck` is struck4: skillTests/horseRidingMoves.js line 527 / armyRushBattleMoves.js line 185 (chaseHit): beside the man struck, on the side the arrow comes from, travelling with his horse (travelCam side 1/-1: the
//   horse's right/left), 1.23 heads off, at his chest less .65 m, looking at his chest less .25, 1.48 heads ahead, aim 1, fov 40;
//   `down` is down4: armyRushBattleMoves.js lines 352-353 (clearCam, 91-97): low where he lies, from clear ground (AB.clearSpot over the record), 4.6-6.8 m, .6 up, looking .55, fov 42, pushing .55 m/s, drifting .16 m/s
const strikeCams = (H, side) => {
  let rm; try { rm = R.mountMeasure(hQis[H.k]); if (!(rm.head > 0 && rm.chest > 0)) throw new Error('measure'); } catch { rm = R.mountMeasure(R.createRideHorse({ name: 'measure', size: SIZE })); }
  const [a, b] = H.shots, hp = H.horseAt(H.hit);
  const struck = impactCam(travelCam(t => H.horseAt(t), { side, dist: 1.23 * rm.head, height: rm.chest - .65, ground: F, lookUp: rm.chest - .25, fov: 40, ahead: 1.48 * rm.head, gain: 0, aim: 1, from: SH[a] }), [{ t: H.hit, at: V(hp.x, F + 1.8, hp.z), weight: 1.8, shake: .03, punch: .01, felt: true }]);
  const look = [H.spot[0] - OX, H.spot[2] - OZ], f0 = SH[b], b0 = btAt(f0 + .02), sp = AB.clearSpot(battle, { look, from: b0, to: b0 + LEN[b], dists: [4.6, 5.6, 6.8], prefer: H.east ? 270 : 90, spread: 35 })   /* (round 04: square to the horse's way on the side he falls to (left: south of a west-bound horse): from behind, the bolting horse and he stood one over the other in the picture (frames r4b, r4c)) */   /* (prefer, spread 55: behind his fall, so the horse that bolts on runs AWAY from the glass, as the test's runs off into its picture; at 110 it ran past the lens over him, backD) */, u = [look[0] - sp.pos[0], look[1] - sp.pos[1]], n = hypot(...u) || 1;
  const down = t => { const k = min(.55 * max(0, t - f0), max(0, sp.clear - 1.6)), o = { pos: P(sp.pos[0] + u[0] / n * k, F + .6, sp.pos[1] + u[1] / n * k), look: P(look[0], F + .55, look[1]), fov: 42, roll: .03 }, kk = max(0, t - f0), fx = o.look.x - o.pos.x, fz = o.look.z - o.pos.z, m = hypot(fx, fz) || 1; o.pos.x += -fz / m * .16 * kk; o.pos.z += fx / m * .16 * kk; return o; };
  return { struck, down: impactCam(down, [{ t: H.land, at: P(look[0], F + .3, look[1]), weight: 1.4, shake: .028, punch: .008, felt: true }]), spot: P(look[0], F + .4, look[1]) };   // (round 04: the landing felt, CAMERA_SHOTS 4)
};
const HRo = HEROES.find(h => h.id === 'qiC1:13'), HPi = HEROES.find(h => h.id === 'qiC1:10'), HBa = HEROES.find(h => h.id === 'qiC2:2');
const CR = strikeCams(HRo, -1), CP = strikeCams(HPi, -1) /* (B-26: qiC1:10, shot by luAS:2 from the south: the west-bound horse's left) */, CB = strikeCams(HBa, -1);   // (the arrows come from the north: a west-bound horse's right is north; an east-bound horse's left)
const hp0 = HRo.horseAt(HRo.hit), hp1 = HPi.horseAt(HPi.hit), hp2 = HBa.horseAt(HBa.hit);
// (heights are over the subject's ground: a crowd lens stands high enough to see over the men between it and its subject)
// a man of the record, low and beside him (HORSE_RIDING S14 / struck4's side-on stand): his height and his horse's fill the frame, the rest is a soft band
const sideCam = (id, shot, bAt, { dx = 4.6, dz = 5.4, ly = 1.7, fov = 38, rate = .02 } = {}) => { const S0 = battle.state(id, bAt), pos = [S0.x + dx, F + 1.7, S0.z + dz]; return { pos, cam: pushIn(() => ({ pos: P(...pos), look: P(S0.x + .3, F + ly, S0.z), fov }), { from: SH[shot], rate }) }; };
const SD = sideCam(L_DOWN[0], 'down', btOf('down') + 1.0, { ly: 1.5 });
// ---- the army-rush test's lenses, COPIED (the Opus builder, 2026-12-13, BRIEF-opus-13-16: each beat a copy of the test's own scene; the test's numbers in its world turned into the subject's own frame:
//      f the way they face or go, r their right (the engine's: forward (-sin yaw, -cos yaw), right (cos yaw, -sin yaw), so r = (-f.z, f.x)); the test's rank and runners face +x there, r = +z)
// the lens on a shot's few: the test's fewLensOf with its own settings (armyRushBattleFilm.js:1149: pad .2, min .25, inFrame), each shot's `behind` the test's for the scene it copies
const fewT = (cam, heads, behind = 6) => fewLensOf(cam, t => heads(t).filter(Boolean), { behind, pad: .2, min: .25, inFrame: true });
const rOf = f => [-f[1], f[0]];
// loose = ARMY_RUSH S12 (armyRushBattleMoves.js:332, CAMS.archers, = ARCHERY S3's rank lens, archeryMoves.js:268): from the front row's end man, 6.6 m ahead along the way they shoot and 5.2 m out on
// his open (south) side, 0.7 m up, closing .25 and .3 m/s; looking 0.8 m behind him and 2.4 m in along the rank, 1.5 m up; fov 42, roll -.04
// (round 04, the lead's fix list 5, both critics: round 03 copied S12's round-07 lens (line 332), which stands on the string-hand side: the backs of their heads. The test's own last S12 lens,
//  COPIED: armyRushBattleFilm.js line 939 ("ARCHERY S3's rank lens on the bow side, 6.2 m before the band, a dolly along it"), its band's frame lines 356-358 (BAND20: the lens bearing 70 degrees from
//  the four, 32 degrees off the way they shoot (102) to their bow side): the way these four shoot is the record's own (their arrows of the shot), the lens 32 degrees off it on their bow (left) side; u from
//  the lens to the four, r across: 6.2 m off, 1.3 m up, dollying along r at .3 m/s from -.25; looking .8 m beyond them at 1.4 m rising .04 m/s; fov 44, roll -.02. The four are two of each row (line 344, LINE_AT))
const ARCH_CAM = (() => { const ws = L_ARCH.map(id => battle.where(id, btOf('loose') + .5)), cx = ws.reduce((a, w) => a + w.x, 0) / ws.length, cz = ws.reduce((a, w) => a + w.z, 0) / ws.length;
  let ax = 0, az = 0; for (const id of L_ARCH) for (const a of battle.arrows) if (a.by === id && inWin('loose', a.t0)) { const dx = a.to[0] - a.from[0], dz = a.to[2] - a.from[2], n = hypot(dx, dz) || 1; ax += dx / n; az += dz / n; }
  if (!ax && !az) { const y = battle.state(L_ARCH[0], btOf('loose')).yaw; ax = -sin(y); az = -cos(y); }
  const lb = atan2(ax, -az) - 32 * PI / 180, u = [-sin(lb), cos(lb)], r = [-u[1], u[0]], D = 6.2, H = 1.3;
  console.info(`clip14 loose: the four shoot at bearing ${(atan2(ax, -az) * 180 / PI).toFixed(0)}, the lens at ${(lb * 180 / PI).toFixed(0)} from them`);
  // (parity round 2, 2026-12-15: the test (ARCHERY) is a low wide on the archers face-on, each at his own draw; the lens above stood 32 degrees off behind them: two side-on and far. Now it stands
  //  before the four, 5.5 m out along the way they shoot and 1.2 m to its left, 12 degrees off their front, 0.8 m up, fov 50, dollying 0.25 m/s toward their front line; the probe (b34 probe14L)
  //  found no body within 2.8 m in its cone over the shot (the nearest, luAS:9, 3.9 m), 8 archers in the frame, the stake row 1.5 m behind it; their arrows pass over it)
  const nn = hypot(ax, az) || 1, U = [ax / nn, az / nn], R = [-U[1], U[0]];
  return t => { const k = t - SH.loose, o = 1.2 - .25 * k; return { pos: P(cx + U[0] * 5.5 + R[0] * o, F + .8, cz + U[1] * 5.5 + R[1] * o), look: P(cx + R[0] * o * .3, F + 1.35, cz + R[1] * o * .3), fov: 50, roll: -.02 }; }; })();
// go = ARMY_RUSH S14 (armyRushBattleMoves.js:197-201, CAMS.footMeet): side-on to the runners' middle (smoothed over +-0.3 s), 5.2 m behind it and 7.6 m out on their left, 0.6 m up, travelling .45 and .35 m/s
// with them; looking 0.4 m ahead of the middle and 1.0 m to its right, 1.2 m up; fov 36, roll .02 (the test's wipe at its end is left out: the cut here is to the archers)
// (round 04, the lead's fix list 6: "runners toward the lens, a stuck horse in it". The S14 lens above saw their backs: the test's runners meet their enemy side-on; these run past horses.
//  Now ARMY_RUSH S25's three who come at the lens (armyRushBattleMoves.js:221, CAMS.wide: ahead of them, chest high, craning up .5 m/s, fov 40, roll 0; its runners close from about 9 m to 3): 9 m ahead of
//  the three's middle along their way, receding 2.6 m/s while they run at about 5, so they close to about 3.5 m; the stuck horses they pass stand beside and behind them)
const GO_CAM = (() => { const mid = t => { let x = 0, z = 0; for (const id of L_GO) { const w = battle.where(id, btAt(clamp(t, SH.go, SH.go + LEN.go - 1e-3))); x += w.x / L_GO.length; z += w.z / L_GO.length; } return [x, z]; };
  const a = mid(SH.go), b = mid(SH.go + LEN.go - .02), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, f = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  // (ahead of the FIRST of them, not their middle: one ran 9 m before the others and came out of the glass (frames r4d))
  const pr = t => max(...L_GO.map(id => { const w = battle.where(id, btAt(clamp(t, SH.go, SH.go + LEN.go - 1e-3))); return (w.x - a[0]) * f[0] + (w.z - a[1]) * f[1]; })), s0 = max(9, pr(SH.go) + 5.5), vS = max(2.6, (pr(SH.go + LEN.go - .02) + 3.2 - s0) / LEN.go);
  return t => { const k = t - SH.go, m = mid(t), s = s0 + vS * k; return { pos: P(a[0] + f[0] * s, F + 1.6 + .5 * k, a[1] + f[1] * s), look: P(m[0], F + 1.25, m[1]), fov: 40, roll: 0 }; }; })();
// ebb = ARMY_RUSH S25's three who come at the lens (armyRushBattleMoves.js:221, CAMS.wide: ahead of them, chest high and craning up .5 m/s as it travels, fov 40, roll 0): here 7 m ahead of the three's middle
// along the way they walk back, receding .6 m/s while they come on at about 1.8, so they close to about 3.5 m by its end (the test's runners at 5.6-6.4 m/s close from 9 m to 3)
const EBB_CAM = (() => { const mid = t => { let x = 0, z = 0; for (const id of L_EBB) { const w = battle.where(id, btAt(clamp(t, SH.ebb, SH.ebb + LEN.ebb - 1e-3))); x += w.x / L_EBB.length; z += w.z / L_EBB.length; } return [x, z]; };
  const a = mid(SH.ebb), b = mid(SH.ebb + LEN.ebb - .02), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, f = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  // (B-26: they run back now, 1-2 s of it, then stand spent: the lens recedes so the first of them closes to about 3.4 m, as GO_CAM's (S25's runners close from about 9 m to 3))
  const pr = t => max(...L_EBB.map(id => { const w = battle.where(id, btAt(clamp(t, SH.ebb, SH.ebb + LEN.ebb - 1e-3))); return (w.x - a[0]) * f[0] + (w.z - a[1]) * f[1]; })), s0 = max(7, pr(SH.ebb) + 5), vS = max(.6, (pr(SH.ebb + LEN.ebb - .02) + 3.4 - s0) / LEN.ebb);
  return t => { const k = t - SH.ebb, m = mid(t), s = s0 + vS * k; return { pos: P(a[0] + f[0] * s, F + 1.6 + .5 * k, a[1] + f[1] * s), look: P(m[0], F + 1.25, m[1]), fov: 40, roll: 0 }; }; })();
// end = ARMY_RUSH S5, boards up (armyRushBattleMoves.js:140, CAMS.anvilAdv): square to the shield line, 4.6 m before it, 1.0 m up, looking 0.4 m behind the line at 1.4 m, sliding along it .9 m/s; fov 34, roll .04
const END_CAM = (() => { const S = L_END.map(id => battle.state(id, btOf('end'))), cx = S.reduce((a, s) => a + s.x, 0) / S.length, cz = S.reduce((a, s) => a + s.z, 0) / S.length, f = [-sin(S[0].yaw), -cos(S[0].yaw)], r = rOf(f);
  return t => { const k = t - SH.end, l = -1.3 + .9 * k; return { pos: P(cx + f[0] * 4.6 + r[0] * l, F + 1.0, cz + f[1] * 4.6 + r[1] * l), look: P(cx - f[0] * .4 + r[0] * l, F + 1.4, cz - f[1] * .4 + r[1] * l), fov: 34, roll: .04 }; }; })();
const heroHead = H => t => { const p = H.horseAt(t); return [V(p.x, F + 2.5, p.z)]; };
// ---- the close fights' lenses, COPIED from the army-rush test (round 04, the lead's fix list 4, B-16; the critics' stalled S-14-02): armyRushBattleMoves.js lines 292-305 (`fightCam`: the sword-fight
//  test's two-shot square to the pair's line, 4.8-6.0 m off within 15 degrees, 0.8 up, looking at the pair's middle 1.2 up, fov 38, pushing .15 m/s, stood by clearSpot clear of every man with a clear sight of
//  the pair, then further round (15, 30, 60, 110 degrees) until nobody comes within 2.2 m; both faces sharp, fewSharp behind 4; the blows' kick by the fight's tiers (impactCam, fightTier)), lines 316-319
//  (`broad`: the deciding blow in a two-shot of its own from 10 frames before it, 5.2 m off square to the pair's line closing .3 m/s, 1.35 up, looking at the middle 1.2 up, fov 36, roll .06) and line 315
//  (fightWhip, the kit's 6-frame whip, pan 28, into the fight). Here the pair's line and middle are the kit's (U1, U2); the side is the one away from the stake lines (`prefer`: the test's "north of an
//  east-west pair" stood the rim's lens among the north stakes), and the broadside is on the fight lens's own side (the 180-degree line kept)
const fightLens = ({ mid, line, ids, perf, from, to, T2, impacts, prefer, fallback = true, broadside = true, h = .8 }) => {
  const look = mid, spotOf = (pf, spread, dists) => AB.clearSpot(battle, { look, from: btAt(from + .01), to: btAt(min(to, T2 + .6) - .01), dists, prefer: pf, spread, sight: { skip: ids } });
  let sp = spotOf(prefer, 15, [4.8, 5.4, 6.0]); const worse = c => c.blocked + max(0, 2.2 - c.clear);
  if (fallback) for (const [spr, pf] of [[15, prefer + 180], [30, prefer], [30, prefer + 180], [60, prefer], [60, prefer + 180], [110, prefer]]) { if (sp.blocked <= .25 && sp.clear >= 2.2) break; const s2 = spotOf(pf, spr, [4.8, 5.6, 6.4, 7.2]); if (worse(s2) < worse(sp)) sp = s2; }
  const u = [look[0] - sp.pos[0], look[1] - sp.pos[1]], n = hypot(...u) || 1;
  const raw = t => { const k = min(.15 * max(0, t - from), max(0, sp.clear - 1.6)); return { pos: P(sp.pos[0] + u[0] / n * k, F + h, sp.pos[1] + u[1] / n * k), look: P(look[0], F + 1.2, look[1]), fov: 38, roll: .03 }; };
  // (the pair's heads read once, frame by frame, here: the kit works a performance out by posing its figure to measure it, so reading it while the picture is drawn left a fighter posed at the
  //  world's origin: he vanished from the frame (probe r4e))
  const HT = []; for (let t = from; t <= to + 1e-6; t += 1 / FPS) HT.push([perf.q(t), perf.r(t)].map(p => [p.x, p.z]));
  const heads = t => HT[clamp(round((t - from) * FPS), 0, HT.length - 1)].map(([x, z]) => V(x, F + 1.75, z));
  const fight = impactCam(t => Camera.fewSharp(raw(t), heads(t), { behind: 4 }), impacts, { tier: fightTier });
  const nn = [-line[1], line[0]], S = (sp.pos[0] - look[0]) * nn[0] + (sp.pos[1] - look[1]) * nn[1] >= 0 ? 1 : -1, D = broadside ? T2 - 10 / FPS : Infinity;
  const broadRaw = t => { const k = max(0, t - D), dd = 5.2 - .3 * k; return { pos: P(look[0] + nn[0] * S * dd - line[0] * .4, F + 1.35, look[1] + nn[1] * S * dd - line[1] * .4), look: P(look[0], F + 1.2, look[1]), fov: 36, roll: .06 * S }; };
  const broad = impactCam(t => Camera.fewSharp(broadRaw(t), heads(t), { behind: 4 }), impacts, { tier: fightTier });
  const cam = (t, k) => (t < D ? fight(t, k) : broad(t, k)); cam.heads = heads; console.info(`clip14 fight lens: ${look.map(v => v.toFixed(1))} from ${sp.pos.map(v => v.toFixed(1))} (clear ${sp.clear.toFixed(1)}, blocked ${sp.blocked.toFixed(2)}), the broadside from ${D.toFixed(2)}`); return cam;
};
const FL = {
  rim: DUELS ? fightLens({ mid: RIM_AT, line: U1, ids: [...DUEL_IDS], perf: { q: t => DUELS.p1.perfQ(rimW(t)), r: t => DUELS.p1.perfR(rimW(t)) }, from: SH.rim, to: SH.rim + LEN.rim, T2: DUELS.p1.T2, impacts: IMP.rim, prefer: 90, fallback: false, broadside: false })   /* (round 04: square from the south, the stakes behind the pair: further round stood it behind the wall or in the stakes (frames r4a); the wall men by the glass are kept out) */ : null,
  hack: DUELS2 ? fightLens({ mid: HK_AT, line: U2, ids: [...DUEL2_IDS], perf: { q: DUELS2.perfQ, r: DUELS2.perfR }, from: SH.hack, to: SH.hack + LEN.hack, T2: DUELS2.T2, impacts: IMP.hack, prefer: -90, h: 1.6 })   /* (1.6 up, not the test's .8: the ground between is strewn with the dead, frames r4c) */ : null,
};
const nbOf = (id, bt) => { const s = battle.state(id, bt); return nearestOf(['luW'], bt, s.x, s.z, 3).filter(x => x !== id).slice(0, 2); };   // (the wall man's two nearest of the wall: kept, on their marks)
const RIM_NB = nbOf(DUEL.W1, P1.cut), HK_NB = nbOf(DUEL2.W, K2.cut);
// (B-28: the sword test's slow5 hold, swordFightMoves.js:420: from the end of the slow motion to the frame he is flat, the lens eased toward the middle between the winner and where
//  he lies, and 1.3 m out, so the man going over backwards stays in the picture)
const holdFall = cam => { const fl = DUELS?.fall; if (!fl?.spot || !(fl.flat > 0)) return cam; const T_S = DUELS.p1.T2 + 16 / FPS, T_F = Math.max(T_S + .1, rimFilm(fl.flat)), WM = DUELS.p1.m.mQ(DUELS.p1.T2), LIE = [fl.spot[0] + U1[0] * .8, fl.spot[1] + U1[1] * .8];
  return (t, k) => { const c = cam(t, k), u = sm(T_S, T_F, t); if (!c?.pos || !(u > 0)) return c; const d = V(u * ((WM.x + LIE[0]) / 2 - c.look.x), 0, u * ((WM.z + LIE[1]) / 2 - c.look.z)), out = c.pos.clone().sub(c.look).setY(0).normalize().multiplyScalar(1.3 * u); return { ...c, pos: c.pos.clone().add(d).add(out), look: c.look.clone().add(d) }; }; };
const OAK_IDS = ['qiNi0:3', 'qiNi0:4', 'qiNi0:12', 'qiNi1:3'];   // (2026-12-15, oak at battle 45.4-46.7 (the cut rule): the Qi foot nearest the boards there, qiNi0:3 at them fighting; the room probe gives the lens the same 0.42 m (luFill:1 at 3.2 m))   // (the men the cutaway `oak` is sharp on)
const CAMS = {
  ha1: few(lensOf('ha1', haldor, { ...shotKind('closeUp'), size: 1.6, side: -25, tilt: 7 }, { rate: .08 }, SH.ha1 + .5), () => [headOf(haldor)], { behind: 4 }),
  // (parity round 2 tried the riders within 2.5 m of qiC1:1 at 26 degrees: the frame held the horse's legs and cut the rider off at its top for 1.4 s of the 1.8 (b33 par-stuck-loose); back to round 05's wide)
  stuck: fewT(lensOf('stuck', crowdOf(['qiC1:1'], 4.2), () => ({ facing: yawTo(-1, .45), side: 0, height: 2.4, size: .62, fov: 20 }), { truck: { along: .4, pan: .5 } }), t => ['qiC1:1'].map(id => rider(id, btAt(t))), 1.2),   /* (round 05, the lead: the rows behind read crisp: a 20-degree lens from further off, sharp 1.2 m behind him) */   // (round 04: the rear's top 4.2 m up, the frame 62% of it: his head stays in)   // (ARMY_RUSH S23's few: the rearing rider; the test's behind 5-6)
  slam: few(impactCam(lensOf('slam', haldor, { size: .7, side: 15, height: 2.2, fov: 36, headroom: .12 }, { rate: .05 }, E.SLAM - .6), IMP.slam), () => [headOf(haldor)], { behind: 5 }),
  drum: few(impactCam(lensOf('drum', dms[0], () => ({ size: .8, side: -18, height: 2.3, fov: 34, also: [DR.drumHead(sets.qiDrums[0]).C] }), { rate: .05 }, SH.drum + .2), IMP.drum), () => [headOf(dms[0]), DR.drumHead(sets.qiDrums[0]).C], { behind: 4 }),
  go: fewT(GO_CAM, t => L_GO.map(id => headAt(id, btAt(t), 1.62)), 5),   // (S25: the test's wide, behind 5)
  loose: fewT(ARCH_CAM, t => L_ARCH.map(id => headAt(id, btAt(t), 1.62)), 6.5),   // (S12: the test's archers, behind 6.5)
  duck: DUCK ? few(impactCam(DUCK.cam, DUCK.impacts), t => [DUCK.head(t)], { behind: 4 }) : fixed([-4, F + 1.2, 20], [-6, F + 1.1, 16], 38, .02, SH.duck),   // (B-26: ARCHERY IV's `duck`, archeryMoves.js 275)
  pick: fewT(CP.struck, heroHead(HPi), 6),   // (S11 chaseHit: behind 6)
  pickD: fewT(CP.down, () => [CP.spot], 6),   // (S11 chaseDown: behind 6)
  down: OFF ? fewT(OFF.cam, t => [OFF.head(t)], 1.2) : few(SD.cam, t => L_DOWN.map(id => headAt(id, btAt(t), 1.7)).slice(0, 2), { behind: 2, share: .8 }),   // (HORSE_RIDING hurryOff; behind as S11's)
  back: fewT(CB.struck, heroHead(HBa), 6),
  backD: fewT(CB.down, () => [CB.spot], 6),
  c1: few(lensOf('c1', [lucian, corin], { size: .9, side: 32, height: 'chest', fov: 30 }, { rate: .05 }, SH.c1 + .3), () => [headOf(lucian), headOf(corin)], { behind: 6 }),
  c2: few(lensOf('c2', corin, { ...shotKind('closeUp'), size: 1.75, side: 30, tilt: 0 }, { rate: .04, arc: 1.2 }, SH.c2 + .5), () => [headOf(corin)], { behind: 4 }),
  round: fewT(CR.struck, heroHead(HRo), 6),
  roundD: fewT(CR.down, () => [CR.spot], 6),
  hack: FL.hack ?? impactCam(fixed([HK_AT[0] + .36 - 2.8, F + 1.45, HK_AT[1] + .27 + 3.7], [HK_AT[0] + .36, F + 1.2, HK_AT[1] + .27], 32, .015, SH.hack), IMP.hack),   // (round 04: the test's fight lens, above)
  rim: FL.rim ? holdFall(fightWhip(FL.rim, { at: SH.rim, pan: 28 })) : impactCam(fixed([RIM_AT[0] + 2.6, F + 1.45, RIM_AT[1] + 3.8], [RIM_AT[0] + .37, F + 1.2, RIM_AT[1] - .26], 32, .015, SH.rim), IMP.rim),   // (round 04: the test's fight lens, whipped into)
  // the beat-10 wide (round 04, the lead's fix list 8: CROWD_SHOTS S4 turningWide, the user's B-18: short and always turning): high over Qi's rear, looking west down the valley over the stuck horses, the foot
  // coming round them onto the wall and the volley coming down; 44 to 38 m off, 18 to 15 m up, turning 22 degrees in its 1.5 s (the kit's even rates: no frame still)
  // oak (2026-12-15, rule 15): under "against oak and mud", 1.3 s of Qi's foot hacking at the north boards, the record's own men and blows (qiNo0:5, qiNo0:17, qiNo0:6, qiNi1:3 fight there
  //  through battle 48.0-49.3); 1.4 m up (from 0.6 m a body lying 3 m off filled the frame's lower third: b33 oak2) and side-on to the board line, 10 degrees off it and 7.8 m up it on Qi's side: Luvale's boards run away down one side of the frame, Qi's foot hack at them on the other, the mud and their boots in the foreground (the lead, 2026-12-15: the 30-degree lens read as a jumble of shields). A node probe of the record (48.0-49.3) put no body of the record nearer than 3.2 m in its frame, 12 of the wall and 16 of Qi's foot in it
  oak: few(pushIn(() => ({ pos: P(-10.5, F + 1.4, -1.5), look: P(-11.9, F + 1.0, -9.2), fov: 36 }), { from: SH.oak, rate: .03 }), t => OAK_IDS.map(id => { const m = battle.men.find(q => q.id === id), st = battle.state(m.idx, btAt(t)); return st.dead > 0 ? null : P(st.x, F + 1.7, st.z); }), { behind: 4 }),
  wide: Camera.turningWide({ at: SH.wide, len: LEN.wide, centre: at(-9, F + 1, 0), az: [78, 100], r: [50, 44], h: [24, 20], fov: 40 }),
  ebb: fewT(EBB_CAM, t => L_EBB.map(id => headAt(id, btAt(t), 1.62)), 5),   // (S25: the test's wide, behind 5)
  end: fewT(END_CAM, t => L_END.map(id => headAt(id, btAt(t), 1.62)), 3),   // (S5: the test's anvilAdv, behind 3, keepBehind 3.2)
};
// the close shot's lens stands among the record's men: those standing on the ground it looks along (from behind it to 1.6 m short of the pair) are not drawn in that shot (they would stand against the glass)
// (round 03: the pair stand alone for the lens: nobody of the record within 7 m of them but the far wall, as the sword-fight test's pairs stand on cleared ground)
// (B-26, the user: "soldiers disappearing and appearing suddenly". The ground round the glass (a crowd lens) and round a close pair was read EVERY FRAME: a man who ran into the circle round the
//  lens's FIRST place vanished there and came back as he left it (`go`'s front runner, `ebb`'s). Now each is read ONCE over the whole shot, the lens's own path every 1/15 s: anyone who would stand
//  within r of the glass at any frame, or within 2.2 m of the pair, is left out of the whole shot (KO, below): never seen in it, so never seen to go)
const CLR = { round: 4.5, down: 4.5, back: 4.5, end: 4.5, pick: 5, loose: 6, duck: 2.2 }, CLEAR = {};
const glassSet = (n, r, pair = null) => { const out = new Set(); for (let t = SH[n] + .02; t < SH[n] + LEN[n]; t += 1 / 15) { const c = CAMS[n](t, 0), px = c.pos.x - OX, pz = c.pos.z - OZ, bt = btAt(t);
  for (const m of men) { if (out.has(m.id)) continue; const st = battle.state(m.idx, bt), h = m.kind === 'horse' && st.unseated ? battle.horseOf(m.id, bt) : null;
    if (hypot(st.x - px, st.z - pz) < r || (h && hypot(h.x - px, h.z - pz) < r + .6) || (pair && hypot(st.x - pair[0], st.z - pair[1]) < 2.2)) out.add(m.id); } } return out; };
for (const n of [...Object.keys(SUBS).filter(n => n !== 'hack'), ...(DUCK ? ['duck'] : [])]) { try { CLEAR[n] = glassSet(n, CLR[n] ?? 3.2); } catch (e) { ERR.push('clear ' + n + ': ' + e.message); } }
try { CLEAR.rim = glassSet('rim', 1.2, RIM_AT); CLEAR.hack = glassSet('hack', 1.2, HK_AT); } catch (e) { ERR.push('clear pairs: ' + e.message); }
// KEEP OUT (the army-rush test's, COPIED: armyRushBattleFilm.js:1160, keepOut with half { foot .9, horse 1.3 } and the shot's keepBehind): who of the record is left out of a shot, from its first frame to its
// last: any copy a viewer would read (a head 34 px or more of 1080, blurred under 13% of its width by the shot's own lens), any that stands in front of the nearest of the few, any within 3 m of the
// lens. So at most the shot's few are sharp (B-19) and the crowd is the soft band the test's is. A rider who has left his saddle is judged by his horse while it stands (his body on the ground hides nobody).
{ const lead = name => { bodies(SH[name] + .3, name); return [headOf(lucian), headOf(corin)]; }, LH = { c1: lead('c1') }; LH.c2 = [LH.c1[1]];
  const fewOf = { stuck: [L_STUCK], go: [[...L_GO, ...L_GO_H]], loose: [L_ARCH, 5.5], pick: [[HPi.id, HPi.aid]], pickD: [[HPi.id, HPi.aid]], back: [[HBa.id, HBa.aid]], backD: [[HBa.id, HBa.aid]], round: [[HRo.id, HRo.aid]], roundD: [[HRo.id, HRo.aid]],
    down: [OFF ? [OFF.id] : L_DOWN], ebb: [L_EBB], end: [L_END, 3.2], ...(FL.rim ? { rim: [[...DUEL_IDS, ...RIM_NB], null, FL.rim.heads] } : {}), ...(FL.hack ? { hack: [[...DUEL2_IDS, ...HK_NB], null, FL.hack.heads] } : {}), c1: [[], null, () => LH.c1], c2: [[], null, () => LH.c2] };
  const headOfM = (m, t) => { const bt = btAt(t), s = battle.state(m.idx, bt); if (m.kind === 'horse' && s.unseated && !s.afoot) { const h = battle.horseOf(m.id, bt); return V(h.x + OX, F + 1.9, h.z + OZ); }
    return V(s.x + OX, F + (m.kind === 'horse' && !s.unseated ? 2.55 : s.dead > 0 ? .4 : 1.62) * (m.tall ?? 1), s.z + OZ); };
  const deadM = (m, t) => m.kind !== 'horse' && battle.state(m.idx, btAt(t)).dead > 0;
  for (const [name, [few_, keepBehind = null, heads]] of Object.entries(fewOf)) { try {
    const cam = CAMS[name];
    KO[name] = keepOut({ battle, men: men.filter(m => m.unit !== 'haldor' && m.unit !== 'bors' && m.unit !== 'lucian' && m.unit !== 'corin' && m.unit !== 'cmdDrum'), cam, from: SH[name], to: SH[name] + LEN[name], few: few_, heads: heads ?? CAMS[name].heads, ground: F, half: { foot: .9, horse: 1.3 }, keepBehind, headOf: headOfM, dead: deadM });
  } catch (e) { ERR.push('keepOut ' + name + ': ' + e.message); } }
  if (KO.stuck) KO.stuck = new Set([...KO.stuck, 'qiC1:2']);
  // (B-26: the dead stay where they fell, in every shot: round 04's rule that left out the dead a lens looked across is gone (their swords now lie flat by them); the ground at the glass is CLEAR's)
  for (const [n, set] of Object.entries(CLEAR)) KO[n] = new Set([...(KO[n] ?? []), ...set]);
  // (B-26: a shot and its second shot of the same place leave out the same men, so nobody goes or comes at that cut)
  for (const [a, b] of [['pick', 'pickD'], ['round', 'roundD'], ['back', 'backD']]) { const u = new Set([...(KO[a] ?? []), ...(KO[b] ?? [])]); KO[a] = u; KO[b] = u; }
  // (B-28, the pop-in finder: the cuts down -> back (20.77) and wide -> round (29.27) see the same place at the same moment: the shots of each run leave out the same men, never their own few)
  // (2026-12-15, the cut rule: oak (battle 45.4-46.7) runs straight into wide (46.7) at the same boards, so it joins wide's run and leaves out the same men)
  for (const grp of [['oak', 'wide', 'round', 'roundD']]) { const keep = new Set(grp.flatMap(n => (fewOf[n]?.[0] ?? []).filter(x => typeof x === 'string'))), u = new Set(grp.flatMap(n => [...(KO[n] ?? [])]).filter(id => !keep.has(id))); for (const n of grp) KO[n] = u; }
  // (and the shot before a hero's first leaves out the men his own shots leave out round his horse (h.skip), so none goes at the cut)
  for (const [n, H] of [['down', HBa], ['wide', HRo], ['oak', HRo]]) if (H) { const sk = [...H.skip()].filter(id => id !== H.id && id !== H.aid); KO[n] = new Set([...(KO[n] ?? []), ...sk]); }
  // (down -> back: `back` leaves out the riders a viewer would read at 8-9 m (keepOut), so `down` leaves them out too: its line is thinner, and nobody goes at the cut (the finder, pop3))
  { const grp = ['down', 'back', 'backD'], keep = new Set(grp.flatMap(n => (fewOf[n]?.[0] ?? []).filter(x => typeof x === 'string'))), u = new Set(grp.flatMap(n => [...(KO[n] ?? [])]).filter(id => !keep.has(id))); for (const n of grp) KO[n] = u; }
  // (2026-12-15, the cut rule (VANISH.md, the cut addendum): at every cut, a man one shot leaves out who stands in the other shot's frame at the cut is left out of both,
  //  so nobody goes or comes there (rim -> ebb: six men rim leaves out stood 2-18 m before ebb's lens); a shot's own few are never left out. Passes until nothing changes)
  { const cam3 = new T.PerspectiveCamera(40, 16 / 9, .1, 800), inFrame = (name, t, m) => { let c; try { c = CAMS[name]?.(t); } catch { return false; } if (!c?.pos || !c?.look) return false;
      cam3.fov = c.fov ?? 40; cam3.updateProjectionMatrix(); cam3.position.copy(c.pos); cam3.lookAt(c.look); cam3.updateMatrixWorld(); const v = headOfM(m, t).project(cam3); return v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; };
    const byId = new Map(men.map(m => [m.id, m])), own = n => new Set((fewOf[n]?.[0] ?? []).filter(x => typeof x === 'string')); let added = 0;
    for (let pass = 0; pass < 4; pass++) { let ch = 0;
      for (let i = 1; i < SHOTS.length; i++) { const a = SHOTS[i - 1].name, b = SHOTS[i].name, at = SHOTS[i].at, ka = KO[a] ?? new Set(), kb = KO[b] ?? new Set(), oa = own(a), ob = own(b);
        const toB = [...ka].filter(id => !kb.has(id) && !ob.has(id) && byId.has(id) && inFrame(b, at + .02, byId.get(id))), toA = [...kb].filter(id => !ka.has(id) && !oa.has(id) && byId.has(id) && inFrame(a, at - .02, byId.get(id)));
        if (toB.length) KO[b] = new Set([...kb, ...toB]); if (toA.length) KO[a] = new Set([...(KO[a] ?? []), ...toA]); ch += toB.length + toA.length; }
      added += ch; if (!ch) break; }
    console.info(`clip14 keep-out at the cuts: ${added} men left out of both shots of a cut`); }
  console.info('clip14 keep-out: ' + Object.entries(KO).map(([n, k]) => n + ' ' + k.size).join(', ')); }

// (2026-12-15, the cut rule (VANISH.md, the cut addendum): battle time never steps back at a cut unless the cut is to another place; every cut's step is printed at load,
//  and a step back at a cut where the pop-in finder finds men in both frames is a fault)
console.info('clip14 cuts (battle step at each cut, s): ' + SHOTS.slice(1).map((b, i) => { const d = btAt(b.at + 1e-4) - btAt(b.at - 1e-3); return `${SHOTS[i].name}>${b.name} ${d >= 0 ? '+' : ''}${d.toFixed(2)}`; }).join(', '));
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=rim:x,y,z,lx,ly,lz,fov in Longspoon's own metres)
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const NEAR = { duck: .3, stuck: .5, round: .3, roundD: .3, pickD: .3, backD: .3, go: .5, pick: .3, down: .5, back: .3, hack: .6, ebb: .5, end: .5 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); CAMPOS.copy(o.pos); return o.lens ? o : Camera.deepLens(o, o.look, 8); } }));
const SUBJ = { ha1: [haldor], slam: [haldor], drum: dms, c1: [lucian, corin], c2: [corin], rim: DUELS ? duelFigs : at(RIM_AT[0], F + 1.3, RIM_AT[1]), round: [hp0.x, F + 1.5, hp0.z], roundD: [hp0.x, F + 1.5, hp0.z], pick: [hp1.x, F + 1.5, hp1.z], pickD: [hp1.x, F + 1.5, hp1.z],
  ...Object.fromEntries(Object.keys(SUBS).map(n => { const c = mid(n); return [n, [c.x, c.y, c.z]]; })) };   // (a shot with no subject draws black: the look's lights are placed round it)
Object.assign(SUBJ, { ...(DUCK ? { duck: at(DUCK.mid()[0], F + 1.3, DUCK.mid()[1]) } : { duck: at(-6, F + 1.3, 16) }), wide: at(-9, F + 1, 0), pick: [hp1.x, F + 1.5, hp1.z], pickD: [hp1.x, F + 1.5, hp1.z], round: [hp0.x, F + 1.5, hp0.z], roundD: [hp0.x, F + 1.5, hp0.z], back: [hp2.x, F + 1.5, hp2.z], backD: [hp2.x, F + 1.5, hp2.z] });   // (round 04: the heroes, after the crowd's)
const CLOSE = ['ha1', 'slam', 'drum', 'c1', 'c2', 'rim', 'loose', 'duck'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96, ...(CLOSE.includes(sh.name) ? { bounce: { color: '#f0d8c0', intensity: .3, az: 14, el: -10 } } : {}) } })));   // (the bounce: faces lit in the close shots)

// ================================================================== the record's moments the sound is keyed to, in film seconds (clip14/sound.js)
const near = (id, bt, x, z, r) => { const w = battle.where(id, bt); return hypot(w.x - x, w.z - z) < r; };
const inShot = (name, bt) => filmOf(name, bt);
// the bogged horse's acts in view, in film seconds: lashes and rears of the riders a shot frames (a life clock may run while the battle is held: its knots are the timeline's)
const actsIn = (name, ids, kind) => { const t0 = SH[name], t1 = t0 + LEN[name], L0 = lifeAt(t0 + 1e-3), L1 = lifeAt(t1 - 1e-3), toFilm = L => t0 + (L - L0) * (t1 - t0) / max(1e-6, L1 - L0); const out = [];
  for (const id of ids) for (const a of B.bogActs(id)) if (a.act === kind && a.t1 > L0 && a.t0 < L1) { const st = battle.state(id, btAt(t0 + .1)); if (st.dead > 0 || st.unseated) continue; out.push({ t: max(t0, toFilm(a.t0)), to: min(t1, toFilm(a.t1)), id }); } return out.sort((a, b) => a.t - b.t); };
const EV = {
  loose: battle.arrows.filter(a => a.by.startsWith('luAS')).map(a => inShot('loose', a.t0)).filter(t => t !== null).sort((a, b) => a - b),
  looseC: battle.arrows.filter(a => a.by.startsWith('luA')).map(a => inShot('c1', a.t0) ?? inShot('c2', a.t0) ?? inShot('oak', a.t0)).filter(t => t !== null).sort((a, b) => a - b),
  thuds: DUCK ? [...DUCK.thuds].sort((a, b) => a - b) : [],   // (B-26: each arrow into the runner's board, on the kit's own arrival)
  picks: HEROES.map(H => ({ t: H.hit, land: H.land, id: H.id })),   // (round 04: on the kit's own hit and landing, every one close (the critics' m6, M-14-03))
  hits: HEROES.flatMap(H => { const s0 = battle.state(H.id, btAt(H.hit)); return battle.arrows.filter(a => a.into !== 'body' && hypot(a.to[0] - s0.x, a.to[2] - s0.z) < 9).map(a => ({ t: filmOf(H.shots[0], a.hitAt), body: false })); }).filter(h => h.t !== null).sort((a, b) => a.t - b.t),   // (round 04: the arrows into the mud round each struck rider)
  downs: OFF ? [OFF.land - .35] : EVT.DOWN.map(([id, t]) => inShot('down', t)).filter(t => t !== null),   // (the kit's dismount: the take from just before his feet reach the mud)
  lash: [...actsIn('stuck', L_STUCK, 'lash'), ...actsIn('go', L_GO, 'lash'), ...actsIn('pick', L_PICK, 'lash'), ...actsIn('down', ['qiC1:2', 'qiC1:3', 'qiC1:4', 'qiC1:5', 'qiC1:6'], 'lash')],
  rears: [...actsIn('stuck', L_STUCK, 'rear'), ...actsIn('go', L_GO, 'rear'), ...actsIn('pick', L_PICK, 'rear'), ...actsIn('down', ['qiC1:4', 'qiC1:5', 'qiC1:6'], 'rear')].map(a => a.t),
  blows: [...battle.blows.filter(b => near(b.to, b.t, HK_AT[0], HK_AT[1], 4.5)).map(b => ({ t: inShot('hack', b.t), on: b.on, near: near(b.to, b.t, HK_AT[0], HK_AT[1], 2.5) })),
    ...(DUELS ? [[P1.cut, 'body']].map(([bt, on]) => ({ t: rimT(bt), on, near: true })) : []),
    ...(DUELS ? [{ t: DUELS.p1.T1, on: 'board', near: true }] : []),
    ...(DUELS2 ? [{ t: inShot('hack', K2.board), on: 'board', near: true }, { t: inShot('hack', K2.cut), on: 'body', near: true }] : []),   // (the second pair's own blows: its board cut and its body cut)
    ...battle.blows.filter(b => !DUEL_IDS.has(men[b.to]?.id ?? b.to) && !DUEL_IDS.has(men[b.by]?.id ?? b.by) && near(b.to, b.t, RIM_AT[0], RIM_AT[1], 4.5)).map(b => ({ t: rimFilm(inShot('rim', b.t)), on: b.on, near: false }))].filter(b => b.t !== null).sort((a, b) => a.t - b.t),
  rimFall: DUELS?.fall?.flat ? { t: rimT(P1.cut), land: rimFilm(DUELS.fall.flat), slow: [DUELS.p1.T2 + 1 / FPS, DUELS.p1.T2 + 16 / FPS] } : null,   // (B-28: the finisher's fall: the grunt on the cut, the body on the mud when the slowed scene lays him there)
  falls: [...(DUELS2 ? [inShot('hack', K2.cut)] : []), ...battle.downs.filter(d => d.cause !== 'arrow' && near(d.id, d.t, HK_AT[0], HK_AT[1], 5)).map(d => inShot('hack', d.t)), ...battle.downs.filter(d => d.cause !== 'arrow' && !DUEL_IDS.has(d.id) && near(d.id, d.t, RIM_AT[0], RIM_AT[1], 3.5)).map(d => rimFilm(inShot('rim', d.t)))].filter(t => t !== null && t !== undefined).sort((a, b) => a - b),
};
stageOf('compact'); compactCast(cast, { skipHidden: true });
const SOUND = makeSound(EV);
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1414, ...MIX, ...opts });
stageOf('mount'); await director.mount({ shots: litShots, light, directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 12's): nobody of the cast stands in a block
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DEAD_BUSH', 'WATER'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of [...cast, hHa, hBo, hLu, hCo]) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
const swordInfo = () => { const sw = SW; haldor.updateMatrixWorld(true); const up = V(0, 1, 0).transformDirection(sw.matrixWorld); return { hold: sw.userData.hold ?? null, up: up.toArray().map(v => +v.toFixed(2)), hand: haldor.handR.getWorldPosition(V(0, 0, 0)).toArray().map(v => +v.toFixed(2)), head: headOf(haldor).toArray().map(v => +v.toFixed(2)) }; };
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [{ a: 'qiman1', b: 'wallman1', from: 34.95, to: 35.35, why: 'the board blow of boardThenCut (SWORD_FIGHT S10): the Qi cut lands on the board at the wall man\'s fist for 0.2 s (the scout at 35.10; the sweep, 35.1-35.2, brief)' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, battle, CULL, ARMIES, LISTS, SPEC, copyLife, bodies, L_END, KO, END_CAM, btOf, btAt, men, SH, LEN, hideNow: () => [...hideIds], fits: FITS, drops: () => DROPS.map(d => [d.o.visible, d.twin.visible, +d.twin.position.y.toFixed(2)]), fight: () => DUELS && ({ p1: DUELS.p1.report, d1: DUELS.p1.blows.map(b => b.depth), P1, EVT }),
    where: () => duelFigs.map(f => [f.name, +(f.position.x - OX).toFixed(2), +(f.position.z - OZ).toFixed(2), +f.rotation.y.toFixed(2), f.visible]), haldor, bors, lucian, corin, dms, duelFigs, DUELS, horses: { hHa, hBo, hLu, hCo }, mounts: { mHa, mBo },
    armies: ARMIES, lists: LISTS, bodies, cams: CAMS, fixed, TUNE, rebuild: buildSlam, swordInfo, errors: ERR, EV, btAt, lifeAt, drummers: DRUMMERS, BT, SPEC, actPose, subs: { L_STUCK, L_GO, L_ARCH, L_PICK, L_DOWN, L_BACK, L_HACK, L_EBB, L_END } } });
stageOf('done');
if (ERR.length) console.error('clip 14: fell back on ' + ERR.join(' | '));
