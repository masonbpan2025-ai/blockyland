import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, framedShot, twoSharp, shotKind } from '../../../cineShots.js';
import { smearOf } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import { makeWarArrow, createArcher } from '../../../cineArchery.js';
import * as AR from '../../../cineArchery.js';
import * as Camera from '../../../cineCrowdShots.js';
import { lensCull } from '../../../cineCrowd.js';   // (B-27, the vanish sweep: draws cut only from what is not in the frame)
import { createModelArmy } from '../../../cineArmy.js';
import { copyPose } from '../../../cineArmyBattle.js';   // (B-42: the crowd kit's own standing life)
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as B from './clip12/battle.js';
import { makeSets, shadeFloor, F, SUN } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S as SH, SHOTS } from './clip12/timeline.js';
import { MIX, makeSound } from './clip12/sound.js';
import { beat as beat13 } from './clip13/timeline.js';   // (round 05: clip 13's first drummer's own strikes, so that the drummer clip 12 ends on makes ready for the blow clip 13 opens on)

export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 12 of "The Age of Broken Blocks", episode 2 (III.3, the two hosts at Longspoon), the first clip of the re-made Battle of Longspoon (NOTES B-06, the full order, 2026-12-12). Plan: clip12/ANNOTATED_STORY.md.
// The battle is one battle for clips 12-16 (clip12/battle.js, played once by cineArmyBattle); this clip is all before Qi's first drum, so both hosts stand where the battle has them at its start.
// Skills: crowd-shots S1 (passAndRise: the pass along the rank, out and up, with its shutter smear) for each host and its few (fewSharp: three of the wall, the two who lead Qi); army-rush-battle's armies (instanced
// copies of the cast's own figures: createSurfacedArmy over createModelArmy, one army a template, a man keeps his template by his index); horse-riding (the game's horse at 1.68, createMount: the seat, the reins);
// arm-gestures (cineGesture: the buckle polished with the left hand, the golden sword thrown up with the right: the only two arm moves the story names); facial-acting (faceScript); camera-shots (a move on every hold,
// the lens' own focus). Hand-made (clips/INVENTIONS.md I12-1..): the carried banner, the dawn mist, the drums' size and cloths, the standing horses' blowing and stamping, the golden sword stood blade up in the fist.
const sets = await makeSets();
const { stage, scene, at, groundAt, OX, OZ } = sets;
const { PI, sin, cos, min, max, floor, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };
const bump = (t, t0, len) => { const u = (t - t0) / len; return u <= 0 || u >= 1 ? 0 : sin(PI * u); };

// ================================================================== the battle's start (clip12/battle.js): where every man stands
const WALL_FULL = ['luW1:2', 'luW1:3', 'luW1:4'];             // the three of the wall the lens comes close to: full figures stand in for these copies
// (B-33, 2026-12-15, STORY_CONSISTENCY rule 15, the audit's clip 12 row: under "farmers hiding behind wooden planks" and "shivering like rabbits" the wall itself, from Qi's side) `planks` and `rabbit`
// are shots of the `faces` kind: the wall's three as full figures, the two on the mound hidden
const FACEY = n => n === 'faces' || n === 'planks' || n === 'rabbit';
const battle = B.makeBattle({ to: 0 });                      // (the three are copies like the rest in every shot but `faces`: a full figure is 60 draws and 45 more for its shadow)
const T0 = -1;
const base = ids => ids.flatMap(id => battle.list(id, T0)).map((s, i) => ({ id: s.id, i, x: s.x + OX, z: s.z + OZ, y: groundAt(s.x, s.z), yaw: s.yaw, tall: s.tall }));
const markOf = id => { const s = battle.state(id, T0); return { x: s.x + OX, z: s.z + OZ, y: groundAt(s.x, s.z), yaw: s.yaw }; };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const wallMen = await Promise.all([0, 1, 2].map(k => copy('luShield0', () => EC.luShield(k), `wall${k}`)));
// his golden sword (the cast's own: the game's golden sword; NOTES B-10, the user: "Haldor should a golden sword instead of a simple axe") stands blade up in his fist, its point leaning a little out from
// his helmet (the figure's own carry, canted), so the raise the story names turns nothing over (INVENTIONS I12-5). Its broad face is turned to the front (the carry's own turn about a prop's length, edgeDir):
// every lens of this clip is before him, and edge on the game's sword is its dark outline, a black bar. In the shade (the dawn sun is behind him) it keeps its own gold (sets.js shadeFloor; I12-9).
{ let o = haldor.props.sword; if (!o) throw new Error('clip 12: the cast gave Haldor no sword'); while (o.parent && o.parent !== haldor.handR) o = o.parent; o.userData.hold = 'upright'; shadeFloor(o);
  haldor.userData.carry = { ...(haldor.userData.carry ?? {}), cant: .16 }; bors.userData.carry = { ...(bors.userData.carry ?? {}), cant: .16 }; }
// A sword carried upright shows its BROAD FACE to the front (Haldor's and Bors's: every lens of this clip is before them). The carry turns a prop about its length so that the side it names (userData.edgeDir, in the
// prop's own space) looks forward; the side named here is the blade's face: the thin way of the sword's own mesh, brought into the carried prop's space (the cast turns the game's sword inside its grip, 65 degrees).
// Side on, the game's sword is its dark outline, and its cross-guard lay back over the forearm that carries it (check-film-grips: 3 cm into it).
for (const f of [haldor, bors]) { let o = f.props.sword, big = null; while (o.parent && o.parent !== f.handR) o = o.parent; o.updateWorldMatrix(true, true);
  o.traverse(c => { if (c.isMesh && (!big || c.geometry.attributes.position.count > big.geometry.attributes.position.count)) big = c; }); big.geometry.computeBoundingBox();
  const sz = big.geometry.boundingBox.getSize(new T.Vector3()), n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(1, 0, 0) : sz.z <= sz.y ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  n.transformDirection(new T.Matrix4().copy(o.matrixWorld).invert().multiply(big.matrixWorld)); if (Math.hypot(n.x, n.z) > .3) o.userData.edgeDir = [n.x, 0, n.z]; }
// Bors's board hangs from the fist that holds the reins, before his belly. Carried at the side as the rig carries a board, it would stand through him, so the rig's last guard (ironFigure keepHeldClear) turns it about
// the fist in steps of 0.3 rad until it is clear: 0.6 or 0.9 rad, whichever the breath of that frame allows, and its inner face came 2 cm into his rein forearm (check-film-grips, 2026-12-12). The clip sets the board
// itself, the same every frame: the rig's side carry turned 0.9 rad about the upright (its face to the front and left, clear of his body) and 3 cm further off its grip (I12-10). Nothing here reads the frame before
// (a first version moved the board after the guard and left the turn to it: the guard read the moved board and turned it 0.6 and 0.9 rad on alternate frames: the shimmer check, 2026-12-12).
const boardOff = (() => { let n = null; const v = new T.Vector3(), bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(), inv = new T.Matrix4(), sz = new T.Vector3(), c = new T.Vector3(), fq = new T.Quaternion(), hq = new T.Quaternion();
  const SIDE = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0))).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -.9));
  return (f, d = .03) => { const sh = f.props.shield; if (!sh || sh.parent !== f.handL) return; const p0 = (sh.userData.pos0 ??= sh.position.clone());
    if (!n) { sh.updateWorldMatrix(true, true); inv.copy(sh.matrixWorld).invert(); bb.makeEmpty(); sh.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bb.union(b2.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld))); });
      bb.getSize(sz); bb.getCenter(c); n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(Math.sign(c.x) || 1, 0, 0) : sz.y <= sz.z ? new T.Vector3(0, Math.sign(c.y) || 1, 0) : new T.Vector3(0, 0, Math.sign(c.z) || 1); }
    f.getWorldQuaternion(fq); f.handL.getWorldQuaternion(hq); sh.quaternion.copy(hq.invert().multiply(fq).multiply(SIDE));
    sh.position.copy(p0).add(v.copy(n).applyQuaternion(sh.quaternion).multiplyScalar(d)); }; })();
// (round 05, K12-01/K12-10: ARCHERY S7's `line`: three of the south flank's front rank as the archery kit's archers, nocked; K12-02/K12-11: clip 13's first drummer, at his great drum, as clip 13 has him)
const archFigs = await Promise.all([0, 1, 2].map(k => copy('luArcher0', () => { const f = EC.luArcher(k); for (const n of ['bow', 'quiver']) if (f.props?.[n]) { f.props[n].removeFromParent(); f.props[n] = null; } return f; }, 'archer' + k)));
const drummer0 = await copy('qiSwordsman0', () => EC.qiSwordsman(1), 'drummer0');
for (const k of ['shield', 'sword', 'weapon']) if (drummer0.props?.[k]) drummer0.props[k].visible = false;   // a drummer carries his mallet and nothing else (clip 13 line 77)
const cast = [haldor, bors, lucian, corin, ...wallMen, ...archFigs, drummer0];
const story = { id: 'broken-blocks-2-clip12', subsEndAtCut: true, title: '长勺', englishTitle: 'The Two Hosts at Longspoon', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.h3 + 1.4, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the horses (horse-riding: the game's horse at 1.68; Haldor's in the cast's gilded barding)
const SIZE = B.CAV.size;
const hHa = EC.warhorse({ name: 'hHaldor', coat: 'white' }), hBo = R.createRideHorse({ name: 'hBors', coat: 'brown', size: SIZE }), hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: SIZE }), hCo = R.createRideHorse({ name: 'hCorin', coat: 'brown', size: SIZE });
for (const h of [hHa, hBo, hLu, hCo]) scene.add(h);
// a standing horse is never still (STORY III.3: "the horses blow and stamp"): it breathes, its ears and tail go, it blows (the head down and shaken) and stamps a fore hoof, each on the frame of its sound (I12-4)
const pick = (list, ks) => ks.map(k => list[k]);
const LIFE = { ha: { blow: pick(E.BLOW, [2, 5, 7]), stamp: pick(E.STAMP, [1, 2, 5, 6, 8]), seed: 1, mud: [E.MUD] }, bo: { blow: pick(E.BLOW, [3, 4, 6]), stamp: pick(E.STAMP, [3, 4, 7, 9]), seed: 2 }, lu: { blow: [2.2], stamp: [], seed: 3 }, co: { blow: [], stamp: [], seed: 4 } };
const HIT = .08;                                                // the stamp's take lands its first blow this long after its cue
const MUD_STEP = .22, MUD_SINK = .1;   // (10 cm: at 6 cm the sink did not read, looked at through the frames)
function standing(mark, yaw, t, { blow, stamp, seed, mud = [] }) {
  const st = R.standState(SIZE, { x: mark[0] + OX, z: mark[1] + OZ, yaw, G: F }); st.t = t;
  let b = 0, bu = 0; for (const tb of blow) { const e = bump(t, tb, 1.1); if (e > b) { b = e; bu = t - tb; } }
  st.neck = .72 + .025 * sin(t * 1.3 + seed) - .06 * b; st.headDown = .56 + .05 * sin(t * .8 + seed * 2) + .3 * b; st.headYaw = .1 * sin(t * .37 + seed * 1.7) + .14 * b * sin(bu * 26);
  st.ears = [.12 + .25 * max(0, sin(t * 1.9 + seed)) + .4 * b, .12 + .25 * max(0, sin(t * 2.3 + seed * 3)) + .4 * b]; st.tailSide = .28 * sin(t * 2.1 + seed * 5); st.tail = [.2 + .06 * sin(t * 1.1 + seed), -.2, -.12];
  for (const ts of stamp) { const u = (t - (ts + HIT - .34)) / .34; if (u <= 0 || u >= 1) continue; const k = (seed + stamp.indexOf(ts)) % 2, h = st.hooves[k], up = u < .78 ? sin(PI / 2 * u / .78) : 1 - ((u - .78) / .22) ** 2, fwd = [-sin(yaw), -cos(yaw)];
    st.hooves[k] = { ...h, p: [h.p[0] + fwd[0] * .1 * up, h.p[1] + .2 * up, h.p[2] + fwd[1] * .1 * up], planted: false, u: .5 * u }; }
  // (B-28, OPPS-clip12 row 1) the stamp into the mud: the near fore hoof comes up out of its print, on 0.22 m, and down into the wet clay, where it sinks 10 cm and stays (the print it left behind fills with water)
  for (const tm of mud) { const u = (t - (tm + HIT - .34)) / .34; if (u <= 0) continue; const h = st.hooves[0], fwd = [-sin(yaw), -cos(yaw)];
    if (u < 1) { const up = u < .78 ? sin(PI / 2 * u / .78) : 1 - ((u - .78) / .22) ** 2, on = MUD_STEP * sm(0, 1, u); st.hooves[0] = { ...h, p: [h.p[0] + fwd[0] * on, h.p[1] + .24 * up, h.p[2] + fwd[1] * on], planted: false, u: .5 * u }; }
    else { const k = min(1, (t - tm - HIT) / .12); st.hooves[0] = { ...h, p: [h.p[0] + fwd[0] * MUD_STEP, h.p[1] - MUD_SINK * k, h.p[2] + fwd[1] * MUD_STEP] }; } }
  return st;
}
// ---- (B-28) the print the hoof left: the clay pressed down round a hollow, water standing in it (shown from the moment the hoof comes up out of it)
const MUD_PRINT = (() => { const st = standing(B.MARKS.haldor, WEST, E.MUD - 1, { ...LIFE.ha, mud: [] }), p = st.hooves[0].p, g = new T.Group(); g.name = 'hoof print, water in it';
  const rim = new T.Mesh(new T.RingGeometry(.085, .15, 16).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x4e2e1e, roughness: 1, transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  const water = new T.Mesh(new T.CircleGeometry(.09, 16).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x8fa0ae, roughness: .06, metalness: .25, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  rim.position.y = .012; water.position.y = .014; g.add(rim, water); g.position.set(p[0], p[1], p[2]); g.visible = false; scene.add(g); return { g, p }; })();
// ================================================================== the riders on them (createMount: the seat; Bors, Lucian and Corin with the reins in the left fist)
let tNow = 0;
const pH = G.perform(haldor);
// (the right wrist stays the carry's through the raise: with the gesture's wrist the sword goes back to lying across the fist, level over his head; looked at through its frames, 2026-12-12)
const put = (f, Pf, after = null) => q => { const { x, z, yaw, ...rest } = q; const p = Pf ? Pf.pose(tNow, { x, z, yaw }, rest) : rest; if (Pf) { delete p.wristR; delete p.freeR; } act(f, { x, z, yaw }, tNow, p); after?.(f); };
const mHa = R.createMount(hHa, haldor, put(haldor, pH)), mBo = R.createMount(hBo, bors, put(bors, null, boardOff)), mLu = R.createMount(hLu, lucian, put(lucian, null)), mCo = R.createMount(hCo, corin, put(corin, null));
// ---- Haldor polishing his buckle (arm-gestures, as clip 19: the left hand at the belt, a small circle) until he laughs; his reins lie knotted on the horse's neck
{ const keys = [{ f: 0, rest: true }], N = Math.round((E.POLISH_END - E.POLISH) * FPS) - 12, HAND = { palm: 'in', fingers: 'down' }; let f = 12, k = 0;
  keys.push({ f, spot: 'belt', side: 'L', gap: .02, off: [.07, .03, 0], ease: 'inout', bow: .06, elbow: 'out', hand: HAND });
  while (f < N) { f += 7; const a = k++ % 2; keys.push({ f, spot: 'belt', side: 'L', gap: .02, off: [a ? -.03 : .07, .03 + .008 * sin(k * 1.7), 0], ease: 'inout', elbow: 'out', hand: HAND }); }   // (round 05, G12-01: a wipe across the buckle, 2 cm off it, not a circle over it)
  keys.push({ f: f + 12, rest: true, ease: 'inout' });
  pH.add(E.POLISH, { L: keys, marks: {}, frames: f + 12 }); }
// ---- the golden sword thrown up, blade up (arm-gestures' cheer: cocked low in 6 frames, up in 4, the arm straight; pumped once on "smash"), held to the cut
{ const top = [.3, .94, .1], lift = { liftR: .05, shrugR: .07 }, upB = { ...lift, spine: -.07, lean: -.08, twist: .08, tilt: .05, headPitch: .12 }, N = Math.round((END - E.SWORD) * FPS) + 6, PUMP = Math.round((E.SMASH - E.SWORD) * FPS);
  pH.add(E.SWORD, { R: [{ f: 0, rest: true }, { f: 6, arm: [.12, .12, .2], elbow: [.6, -.8, -.1], ease: 'inout', bow: [0, 0, .2] }, { f: 10, arm: top, elbow: 'out', ease: 'in', bow: 0, drag: 0, max: .997 }, { f: PUMP - 3, arm: top, elbow: 'out', live: .005 },
    { f: PUMP + 1, arm: [.42, .74, .1], elbow: 'out', ease: 'soft', bow: 0 }, { f: PUMP + 4, arm: top, elbow: 'out', ease: 'snap', bow: 0, drag: 0 }, { f: N, arm: top, elbow: 'out', live: .005 }],
  body: [{ f: -2, v: {} }, { f: 6, v: { spine: .06, lean: .05, twist: -.1, headPitch: -.04 }, ease: 'inout' }, { f: 10, v: upB, ease: 'in' }, { f: PUMP - 3, v: upB }, { f: PUMP + 1, v: { ...lift, liftR: .02, spine: -.03, lean: -.04, tilt: .04, headPitch: .08 }, ease: 'soft' }, { f: PUMP + 4, v: upB, ease: 'snap' }, { f: N, v: upB }],
  marks: { up: 10, pump: PUMP + 4 }, frames: N }); }
// what the two heads do that the story names: Haldor's eyes on his buckle, up at the wall with a sneer, round to Bors, back to the wall; Bors's squint at the mud, at each ridge, and to his lord
const keysAt = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sm(keys[i][0] - min(.45, keys[i][0] - keys[i - 1][0]), keys[i][0], t); return keys.at(-1)[1]; };
const HA_YAW = [[0, 0], [E.TURN + .5, -.45], [E.HA, -.45], [E.HA + .7, -.1], [E.RABBITS - .3, -.1], [E.RABBITS + .2, 0]], HA_PITCH = [[0, -.36], [SH.buckle - .3, -.02], [SH.buckle + 2.0, -.02], [SH.buckle + 2.6, -.3], [E.TURN + .5, -.04], [E.HA + .5, .1], [E.PLANKS, 0]];
const BO_YAW = [[0, .05], [E.RIDGE_N + .45, -.55], [E.RIDGE_S + .45, .5], [E.LORD + .45, .55], [E.HA + 4.6, .55], [E.RABBITS + .4, -.08], [E.SWORD + .5, .6], [E.SWORD + 2.4, 0]], BO_PITCH = [[0, -.14], [E.RIDGE_N + .45, .1], [E.RIDGE_S + .45, .1], [E.LORD + .45, 0], [E.RABBITS + .4, -.1]];
const seatHa = t => ({ hands: 'none', extra: { headYaw: keysAt(HA_YAW, t), headPitch: keysAt(HA_PITCH, t), spine: .012 * sin(t * 1.7), twist: -.12 * sm(E.TURN, E.TURN + .6, t) * (1 - sm(E.RABBITS - .3, E.RABBITS + .3, t)) } });
// (Bors's sword arm is the seat's own free arm, as Haldor's: the fist above the thigh, the forearm level, so the blade he carries upright stands clear of his forearm; hanging, it ran up through it: check-film-grips)
const seatBo = t => ({ hands: 'left', extra: { armR: [.45, .28], elbowR: 1.05, headYaw: keysAt(BO_YAW, t), headPitch: keysAt(BO_PITCH, t), spine: .012 * sin(t * 1.5 + 1), twist: .16 * sm(E.LORD, E.LORD + .6, t) * (1 - sm(E.RABBITS, E.RABBITS + .6, t)), lean: .05 * sm(E.BA, E.BA + 1, t) * (1 - sm(E.LORD, E.LORD + 1, t)) } });
const seatLu = t => ({ hands: 'left', extra: { headYaw: .12 * sin(t * .4), spine: .012 * sin(t * 1.6 + 2) } }), seatCo = t => ({ hands: 'left', extra: { headYaw: -.1 * sin(t * .33 + 1), spine: .012 * sin(t * 1.4 + 3) } });

// ================================================================== three of the wall: the boards braced low (body-acting's shieldBrace), each with his own breath and glance
// (G-1, 2026-12-16, the grip sweep's INTO in `faces` and `rabbit`, "wall0's fist and sword in wall1's pelvis and shin", 7-9 cm; the user: nothing goes through anything) the formation's marks stand the three .9-1.03 m apart; a braced man's
// sword fist is .6 m out to his right and his blade runs forward past his neighbour's board hand, so each pair touched (0 cm by the boxes in `faces` and `rabbit`). Each stands 1.43-1.45 m from the next: the nearest part of one to another is
// now 10 cm or more in every frame of the three shots (gs1grid.mjs, the bundle's own poses). Along the wall (z) only; each man's ground is the ground at his new place.
const WM_DZ = [-.55, 0, .42];
const WM = WALL_FULL.map(markOf).map((m, k) => ({ ...m, z: m.z + WM_DZ[k], y: groundAt(m.x - OX, m.z + WM_DZ[k] - OZ) }));
const BRACE = { ...A.POSES.shieldBrace, twist: -.3, headYaw: .2, lean: .15, headRoll: 0 };          // (the kit's brace, the head less tucked: the lens is in front of them and must see three faces)
// the sword hand's wrist is the sword-fight kit's grip, for each man's own sword: the blade level and forward beside his board, as the brace means it (stab-ready). With the pose's own wrist these swords,
// which lie forward in the fist at rest, ran 0.3-0.5 m into the mud (the scout, 2026-12-12); carried upright they ran up through the forearm (check-film-grips)
// (the kit turns the hand so that the HAND's own up is the direction given; this cast's swords lie forward in the fist, along the hand's -Z, so the hand is asked to stand up, a little back: the blade is then forward and a little up)
const braceOf = f => SW.grip(f, BRACE, { side: 'R', blade: [0, 1, -.06], flat: [1, 0, 0] });
const wallPose = wallMen.map((f, k) => A.idle(31 + k * 7, { base: braceOf(f), energy: .25, kinds: ['glance'] }));
function wallAt(t) { wallMen.forEach((f, k) => { const m = WM[k], r = A.resolve(f, { x: m.x, z: m.z, yaw: m.yaw, y: m.y }, wallPose[k](t)); director.act(f, { phase: 0, stride: 0, ...r }, t, { ...(r.q ?? {}), y: m.y }); }); }

// ================================================================== round 05: the great drum's drummer (clip 13's drummer0 at his drum, DRUMMING S5/S6) and the line's three archers (ARCHERY S7)
const QD = sets.qiDrums, NORTH0 = B.MARKS.qiDrums.map((d, i) => i).filter(i => B.MARKS.qiDrums[i][1] < 0).sort((a, b) => B.MARKS.qiDrums[a][0] - B.MARKS.qiDrums[b][0])[0], STEP = .2;
const DRUMMER = DR.drummer(drummer0, { drum: QD[NORTH0], strikes: beat13(NORTH0).map(s => ({ ...s, t: s.t + END })), hands: 'R', mallet: true, lift: 1.35, seed: 70, y: F + STEP });
const dStep = new T.Mesh(new T.BoxGeometry(1.3, STEP, 1.15), new T.MeshStandardMaterial({ color: '#5c3e24', roughness: .9 })); dStep.name = 'drummer step'; dStep.position.set(DRUMMER.mark.x, F + STEP / 2, DRUMMER.mark.z); dStep.rotation.y = DRUMMER.mark.yaw; dStep.castShadow = dStep.receiveShadow = true; scene.add(dStep);
// (B-42: drummer0 stood perfectly still 1-1.7 s between his phrases in host, buckle and b3) the acting kit's idle laid over his pose, as `wallPose` lays it over the wall's three (cineActing idle: the chest heaves, the shoulders ride it, the head drifts and glances), its upper body only (spine, lean, shoulders, head: his arms and feet are the drumming kit's, solved to the skin, and the story names no arm of his beyond the strokes); it fades out round each stroke (DRUMMER.hit), so the sticks meet the skin as the kit solved them
const DRUM_IDLE = A.idle(73, { base: {}, energy: .25, kinds: ['glance'] }), DRUM_UPPER = ['spine', 'lean', 'shrugL', 'shrugR', 'headPitch', 'headYaw', 'headRoll'];
const drummerLife = (t, q) => { const k = 1 - Math.min(1, DRUMMER.hit(t) * 3), id = DRUM_IDLE(t), o = { ...q }; for (const key of DRUM_UPPER) if (typeof id[key] === 'number') o[key] = (q[key] ?? 0) + id[key] * k; return o; };
const drumC = () => DR.drumHead(QD[NORTH0]).C.clone();
const LA = (() => { const all = base(B.LU_ARCH).filter(m => m.id.startsWith('luAS')), fx = Math.max(...all.map(m => m.x)); const row = all.filter(m => m.x > fx - .5).sort((p, q) => p.z - q.z); return [row[0], row[2], row[4]]; })();   // the south flank's front rank at its inner (north) end, every other man: 2 m apart, as ARCHERY S7's line (archeryMoves.js line 93: z -5 + 2 i)
const LA_IDS = (() => { const RX = (LA[0].x + LA[1].x + LA[2].x) / 3, lx = RX - 7.0, lz = LA[2].z + 3.3, seg = (m, a) => { const dx = a.x - lx, dz = a.z - lz, u = Math.max(0, Math.min(1, ((m.x - lx) * dx + (m.z - lz) * dz) / (dx * dx + dz * dz))); return hypot(m.x - lx - u * dx, m.z - lz - u * dz); };
  return new Set(base(B.LU_ARCH).filter(m => m.id.startsWith('luAS') && LA.some(a => hypot(m.x - a.x, m.z - a.z) < 1.6 || seg(m, a) < .9)).map(m => m.id)); })();   // (in `line` the three's own copies are out, the men within 1.6 m of them (room for the bow) and those between the lens and them (LINE_CAM); B-27, the vanish sweep: no longer every copy south of them, seen in `wall` and gone in `line`)
const ARCH_KITS = archFigs.map((fig, i) => { const m = LA[i], had = new Set(scene.children), kit = createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  const target = V(m.x + 60, F + 1.5, m.z + 4 * (i - 1)), seq = kit.shots([{ release: END + 8 + i, target, time: 1.4, take: false, beats: { hold: Math.round((END + 8 + i - SH.line + .4 + .1 * i) * 30) } }]   /* (round 05b, the lead: S7's line is at full draw; the draw is made before the cut, off screen, and on screen they only hold, as the story's "arrows nocked, waiting": no draw is seen) */, { streaks: false });
  const R0 = A.resolve(fig, { x: m.x, z: m.z, yaw: Math.atan2(-(target.x - m.x), -(target.z - m.z)), y: m.y },   /* (side-on, the bow hand to the mark: clip 14's stance, the test's) */ { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }), SL = { lean: [.05, -.04, .08][i], tilt: [.03, -.05, .02][i] };
  const bodyAt = t => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: m.y, phase: 0, stride: 0, lean: SL.lean + .03 * sin(t * 1.9 + i), tilt: SL.tilt + .024 * sin(t * 1.4 + i * 2), spine: -.03 * sin(t * 2.6 + i * 3.3) });
  const own = scene.children.filter(c => !had.has(c));   // (round 06: the kit's arrow on the string is the scene's: out of `line` it hung in the air where the line stands, fx/archp12)
  return { fig, m, own, draw: t => { fig.visible = true; for (const c of own) c.visible = true; seq.at(t, bodyAt(t)); } }; });

// ================================================================== the hosts: instanced copies of the cast's own figures (army-rush-battle's crowds; clip 26's template prep), every man his own breath and glance
// A template's materials made plain for the crowd. cineCrowd draws a limb's pieces as ONE mesh only where their materials are plain lit surfaces; a cast figure's carry a brightness floor (an emissive map: floorMaterials)
// and a normal map, and with those every face of every box was a draw of its own: a template was 250-300 draws and Qi's shots 1,550-1,650 a frame against 700 (the draws check, 2026-12-12). The floor is taken off the
// template's copies of the materials here, and createSurfacedArmy gives the merged crowd its own again, so a copy is lit as before.
const plainFor = (cached = new Map()) => m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || (m.emissiveMap && !m.userData.surfaceFloor)) return m;
  if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; if (m.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(m, mat); } return cached.get(m); };
const plain = (root, make = plainFor()) => { root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return root; };
// the cavalry's swords are carried UPRIGHT in the fist (HORSE_RIDING S5, "carried upright"; the user, 2026-12-13: the riders held no sword / held it back along the arm): the template's sword is turned in its hand for the arm pose
// the copies carry it with (`uprightFor`'s way, for a sword), blade up and a little forward, so every copy shows it standing out of the fist
const SC = [.7, .85, .32];   // (round 05, G12-05: the fist out by the right shoulder, the blade upright beside the head (ARMY_RUSH S9's carry), not before the face; was [1.2, .95, .05])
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
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['grim'], ...army });
  return { army: a, templates, meshes, k: templates.length };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, F + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// a banner is in a man's hand, always (NOTES B-06): the template holds it, so every copy of it does. Its pole is stood upright for the arm the copies carry it with (the crowd poses an arm by angles and has no wrist)
const CARRY = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const archer = k => copy('luArcher0', () => { const f = EC.luArcher(k); f.props.bow = AR.makeBow({ side: -1 }); f.handL.add(f.props.bow); f.props.bow.rotation.x = -PI / 2;   /* (round 05, K12-01/G12-02, B-15: the archery kit's own bow, held as clip 14's copies hold it) */ const a = makeWarArrow({ length: .8 }); a.visible = true; a.name = 'nockedArrow'; a.position.set(-.085, 0, -.3); f.props.bow.add(a); return f; }, 'tplArcher' + k);   // an arrow nocked (STORY III.3): archery's own war arrow on the string, beside the bow hand (I12-6)
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return plain(h); };
const ARMS = ['shield', 'sword', 'weapon'];
const LCAV = base(B.LU_CAV);   // (round 05, K12-03/B-17: Luvale's hidden horse, 48 riders low over their necks in the hollow behind the wall: clip 15's luCavA)
const WALL = base(B.LU_WALL), ARCHERS = base(B.LU_ARCH), RES = base([...B.LU_RES, 'luFill']), FOOT = base(B.QI_FOOT.map(u => u[0])), CAVM = base(B.QI_CAV);
const FOOT_B = FOOT.filter(m => B.isBearer(m.id)), FOOT_S = FOOT.filter(m => !B.isBearer(m.id)), CAV_B = CAVM.filter(m => B.isBearer(m.id)), CAV_S = CAVM.filter(m => !B.isBearer(m.id));
// the men who will beat the drums: Qi's six stand at their drums, mallet in hand; Luvale's crouch by theirs with the reserve (copies of the reserve's own templates)
const QI_DM = B.MARKS.qiDrums.map(([x, z], i) => ({ id: 'qiDm' + i, i, x: x + 1.62 + OX, z: z + OZ, y: F, yaw: WEST, tall: 1 }));
const LU_DM = [...B.MARKS.luDrums, B.MARKS.commandDrum].map(([x, z], i) => ({ id: 'luDm' + i, i: 100 + i, x: x - 1.0 + OX, z: z + OZ, y: groundAt(x - 1.0, z), yaw: EAST, tall: 1 }));
// (round 06, the lead's leftovers, K12-12/C12-09: "shields locked edge to edge, braced low"): the crowd poses an arm by angles and has no wrist, so each copy's board lay on his forearm's own
//  diagonal (a row of "<"). As a banner is stood for the arm that carries it (uprightFor), the template's board is turned in the fist for the copies' brace arm: its face square to the front, tipped back
//  0.4 (0.24 after the copies' lean of 0.16: Hammer and Anvil S04's "tipped back 15 degrees"), its rim under the eyes, its middle before his chest, as wide as the file's 0.98 m so the boards meet; the
//  sword turned down at his right side behind the board, at rest (the copies held it upright over the boards)
const WALL_ARM = { aL: 1.12, eL: 1.1, aR: -.28, eR: .85, flare: .13 }, AX3 = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
const topUnder = (o, hand) => { while (o && o.parent && o.parent !== hand) o = o.parent; return o?.parent === hand ? o : null; };
const ownBox = o => { o.updateMatrixWorld(true); const inv = new T.Matrix4().copy(o.matrixWorld).invert(), box = new T.Box3(); o.traverse(c => { if (!c.isMesh) return; c.geometry.computeBoundingBox(); box.union(c.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld))); }); return box; };
const turnTo = (o, hand, a, A, b, B) => { const L = new T.Matrix4().makeBasis(a, b, a.clone().cross(b)), W = new T.Matrix4().makeBasis(A, B, A.clone().cross(B)), q = new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));
  o.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); o.updateMatrixWorld(true); };
const braceFor = tpl => { try {
  const sh = topUnder(tpl.props.shield, tpl.handL), sw = topUnder(tpl.props.sword ?? tpl.props.weapon, tpl.handR); if (!sh) { console.info('clip12 r06 brace: no board'); return; }
  tpl.updateMatrixWorld(true); const TQ = tpl.getWorldQuaternion(new T.Quaternion()), toW = v => v.clone().applyQuaternion(TQ), toL = v => tpl.worldToLocal(v.clone());
  const fp = tpl.face?.plane, fz = fp ? (Math.sign(toL(fp.getWorldPosition(V(0, 0, 0))).z - toL(tpl.head.getWorldPosition(V(0, 0, 0))).z) || -1) : -1, right = V(-fz, 0, 0);
  const bx = ownBox(sh), sz = bx.getSize(V(0, 0, 0)).toArray(), [iT, iM, iL] = [0, 1, 2].sort((i, j) => sz[i] - sz[j]), shQ = sh.getWorldQuaternion(new T.Quaternion());
  const c0 = bx.getCenter(V(0, 0, 0)).applyMatrix4(sh.matrixWorld), sT = Math.sign(c0.clone().sub(tpl.handL.getWorldPosition(V(0, 0, 0))).dot(AX3[iT].clone().applyQuaternion(shQ))) || 1, sL = Math.sign(AX3[iL].clone().applyQuaternion(shQ).y) || 1;
  const sw0 = sw ? (() => { const b = ownBox(sw), s3 = b.getSize(V(0, 0, 0)).toArray(), o = [0, 1, 2].sort((i, j) => s3[i] - s3[j]), q = sw.getWorldQuaternion(new T.Quaternion()), c = b.getCenter(V(0, 0, 0)).applyMatrix4(sw.matrixWorld);
    return { iT: o[0], iL: o[2], sL: Math.sign(c.sub(tpl.handR.getWorldPosition(V(0, 0, 0))).dot(AX3[o[2]].clone().applyQuaternion(q))) || 1 }; })() : null;
  tpl.armL.rotation.set(WALL_ARM.aL, 0, -WALL_ARM.flare); tpl.foreL.rotation.set(WALL_ARM.eL, 0, 0); tpl.armR.rotation.set(WALL_ARM.aR, 0, WALL_ARM.flare); tpl.foreR.rotation.set(WALL_ARM.eR, 0, 0); tpl.updateMatrixWorld(true);
  const TB = .4; turnTo(sh, tpl.handL, AX3[iT].clone().multiplyScalar(sT), toW(V(0, Math.sin(TB), fz * Math.cos(TB))), AX3[iL].clone().multiplyScalar(sL), toW(V(0, Math.cos(TB), -fz * Math.sin(TB))));
  const ws = sh.getWorldScale(V(0, 0, 0)).x, wide = sz[iM] * ws; if (wide < .96) sh.scale.setComponent(iM, sh.scale.getComponent(iM) * Math.min(1.6, 1.0 / wide)); sh.updateMatrixWorld(true);
  const wb = new T.Box3().setFromObject(sh), hc = new T.Box3().setFromObject(tpl.head).getCenter(V(0, 0, 0)), cc = wb.getCenter(V(0, 0, 0)), cL = toL(cc);
  const fist = tpl.handL.getWorldPosition(V(0, 0, 0)).add(toW(V(0, 0, .12 * fz))), shift = V(fist.x - cc.x, hc.y - .1 - wb.max.y, fist.z - cc.z);   // (its middle just before the fist, so the fist is behind it; its rim under the eyes)
  sh.position.copy(tpl.handL.worldToLocal(sh.getWorldPosition(V(0, 0, 0)).add(shift))); sh.updateMatrixWorld(true);
  if (sw && sw0) { const tip = V(-fz * .2 * 0 + right.x * .2, -.9, fz * .38).normalize(), flat = right.clone().sub(tip.clone().multiplyScalar(right.dot(tip))).normalize();
    turnTo(sw, tpl.handR, AX3[sw0.iL].clone().multiplyScalar(sw0.sL), toW(tip), AX3[sw0.iT].clone(), toW(flat)); }
  console.info('clip12 r06 brace', tpl.name, JSON.stringify({ fz, wide: +wide.toFixed(2), shift: shift.toArray().map(v => +v.toFixed(2)), board: [iT, iM, iL], sword: !!sw }));
  tpl.armL.rotation.set(0, 0, 0); tpl.foreL.rotation.set(0, 0, 0); tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true);
} catch (e) { console.info('clip12 r06 brace FAILED', e.message); } };
const wallA = await armyOf([copy('luShield0', () => EC.luShield(3), 'tplShieldA'), copy('luShield0', () => EC.luShield(4), 'tplShieldB')], WALL.length + 2, { keep: ARMS, prep: braceFor });
// (round 06, as clip 16's round 08: the crowd has no wrist, so the bow lay level across the carrying forearm; the template's bow is turned in the fist for the carry arm (armL .3, elbowL 1.35):
//  its tips up, its string toward the man, the grip in the fist)
const bowUpFor = tpl => { try { const b = tpl.props.bow; if (!b) return; tpl.updateMatrixWorld(true);
  const TQ = tpl.getWorldQuaternion(new T.Quaternion()), toW = v => v.clone().applyQuaternion(TQ), toL = v => tpl.worldToLocal(v.clone()), fp = tpl.face?.plane;
  const fz = fp ? (Math.sign(toL(fp.getWorldPosition(V(0, 0, 0))).z - toL(tpl.head.getWorldPosition(V(0, 0, 0))).z) || -1) : -1;
  const inv = new T.Matrix4().copy(b.matrixWorld).invert(), box = new T.Box3(), skip = new Set(); b.traverse(c => { if (c.name === 'nockedArrow') c.traverse(d => skip.add(d)); });
  b.traverse(c => { if (!c.isMesh || skip.has(c)) return; c.geometry.computeBoundingBox(); box.union(c.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld))); });
  const sz = box.getSize(V(0, 0, 0)).toArray(), [, iD, iL] = [0, 1, 2].sort((i, j) => sz[i] - sz[j]), sD = Math.sign(box.getCenter(V(0, 0, 0)).toArray()[iD]) || 1, dA = AX3[iD].clone().multiplyScalar(sD);
  tpl.armL.rotation.set(.3, 0, -.13); tpl.foreL.rotation.set(1.35, 0, 0); tpl.updateMatrixWorld(true);
  const L = new T.Matrix4().makeBasis(AX3[iL], dA, AX3[iL].clone().cross(dA)), up = toW(V(0, 1, 0)), back = toW(V(0, 0, -fz)), W = new T.Matrix4().makeBasis(up, back, up.clone().cross(back));
  b.quaternion.copy(tpl.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose())))); b.updateMatrixWorld(true);
  tpl.armL.rotation.set(0, 0, 0); tpl.foreL.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true);
} catch (e) { console.info('clip12 r06 bow up FAILED', e.message); } };
const archA = await armyOf([archer(0), archer(1), archer(2)], ARCHERS.length + 2, { keep: ['bow'], prep: bowUpFor, army: { weapon: 'bow' } });
const resA = await armyOf([copy('luSwordsman0', () => EC.luSwordsman(0), 'tplResA')], RES.length + LU_DM.length + 2, { keep: ARMS });
const footA = await armyOf([0].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'tplFoot' + k)), FOOT_S.length + 3, { keep: ARMS });
const footB = await armyOf([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplBearer')], FOOT_B.length, { keep: ['shield', 'banner'], prep: uprightFor(CARRY.foot) });
const cavA = await armyOf([0].map(k => copy('qiCavalry0', () => EC.qiCavalry(k), 'tplCav' + k)), CAV_S.length + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const cavB = await armyOf([withBanner('qiCavalry0', () => EC.qiCavalry(1), 'tplCavBearer', { h: 3.4, below: .22 })], CAV_B.length, { keep: ['banner'], prep: uprightFor(CARRY.horse), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const mkLuHorse = () => { const h = R.createRideHorse({ name: 'luHorse', coat: 'chestnut', size: SIZE }); h.props.tail = h.tail[0]; return h; };
const luCavA = await armyOf([0, 2, 4].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'tplLuCav' + k)), LCAV.length + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkLuHorse], weapon: 'sword' } });
const drumA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(1), 'tplDrummer').then(f => { f.props.mallet = DR.makeMallet(f.handR, {}); return f; })], QI_DM.length, { keep: ['mallet'] });
{ const near = (A, Bs) => A.map(a => Math.min(...Bs.map(b => hypot(a.x - b.x, a.z - b.z)))); const dr = B.MARKS.luDrums.map(([x, z]) => ({ x: x + OX, z: z + OZ })), rs = base(B.LU_RES), fl = base(['luFill']);
  const cnt = (d, lim) => d.filter(v => v < lim).length; console.info('clip12 k14', JSON.stringify({ cav: LCAV.length, xs: [...new Set(LCAV.map(m => +(m.x - OX).toFixed(1)))], res: cnt(near(LCAV, rs), 1.6), fill: cnt(near(LCAV, fl), 1.6), drums: cnt(near(LCAV, dr), 1.8), resX: [...new Set(rs.map(m => +(m.x - OX).toFixed(1)))] })); }
const ARMIES = { wallA, archA, resA, luCavA, footA, footB, cavA, cavB, drumA };
lensCull(scene, Object.values(ARMIES).flatMap(a => a.meshes), { radius: 2 });   // (B-27, the vanish sweep: every army in every shot; an army none of whose men is in the lens costs no draw (cineCrowd lensCull), not a per-shot table)
const breath = (i, t, a = 1) => a * .012 * sin(t * (1.9 + .5 * hsh(i, 7)) + hsh(i, 8) * 6);
// (B-42, 2026-12-17, the FROZEN finding: the copies' only life was this glance, a turn of 15-30 s, so a man stood perfectly still for seconds at each turn of his head: a glance every 7-14 s now, the pace of the kit's own slow look (cineCrowdShots.standing(): .45-.85 rad/s), and every copy has the kit's standing life, `stand`)
const glance = (i, t, a = .16) => a * sin(t * (.45 + .4 * hsh(i, 3)) + hsh(i, 4) * 6) * (.4 + .6 * hsh(i, 5));
// the crowd kit's own standing life, as cineCrowdShots.standing() builds a rank from cineArmyBattle.copyPose: each man his own weight (a lean of 1.4 degrees either way) and breath (the whole man rocks half a degree) and the tilt of his head. Its arm and board are left out: the story names no arm of theirs, and their swords, bows and banners are held by the poses below. A list that sets its own lean keeps it
const stand = (m, t) => { const k = copyPose({ speed: 0 }, { i: m.i, t }); return { lean: k.lean, headPitch: k.headPitch }; };
const man = (m, t, k, o = {}) => ({ x: m.x, y: m.y, z: m.z, yaw: m.yaw + .06 * (hsh(m.i, 1) - .5), phase: 0, stride: 0, tall: m.tall, key: m.id, template: m.i % k, headYaw: glance(m.i, t), ...stand(m, t), ...o });
// a horse of the host shifts its weight and stamps now and then (each at its own times), and nods as it blows
// (B-42: it stamped every 4.5-10.5 s and stood still between; now a stamp every 2.4-5.6 s, and between them the legs shift on a slow drift of the gait's phase (the walk's own small swing at a stride of .06, 3 degrees); the phase runs on without a step: each stamp adds half a turn)
const horseLife = (i, t) => { const per = 2.4 + 3.2 * hsh(i, 11), tt = t + hsh(i, 12) * per, u = (tt % per) / per, w = .14, burst = u < w ? sin(PI * u / w) : 0, k = u < w ? u / w : 1; return { phase: hsh(i, 13) * 6 + t * (.5 + .5 * hsh(i, 14)) + (floor(tt / per) + k * k * (3 - 2 * k)) * PI, stride: .06 + .2 * burst }; };
// (round 05, K12-02: the host answers the order as the Hammer and Anvil's S03 does (hammerAnvilFilm.js line 528): weapons up from frame 24 after the raise, each copy 0-18 frames late by its place, and down again;
//  the four riders nearest Haldor are the test's four guards (QF1-QF4), up on frames 24, 26, 30 and 35 and held to the cut)
const HX = B.MARKS.haldor[0] + OX, HZ = B.MARKS.haldor[1] + OZ, ANS = CAV_S.slice().sort((p, q) => hypot(p.x - HX, p.z - HZ) - hypot(q.x - HX, q.z - HZ)).slice(0, 4);
const ANS_K = new Map(ANS.map((m, k) => [m.id, k]));
function answer(i, t, k) { const FR = 1 / FPS; if (k !== undefined) { const a0 = E.SWORD + [24, 26, 30, 35][k] * FR; return sm(a0, a0 + 5 * FR, t); }
  const a0 = E.SWORD + 24 * FR + 18 * FR * hsh(i, 41); return sm(a0, a0 + 5 * FR, t) * (1 - sm(a0 + .75, a0 + 1.1, t)); }
const LISTS = {
  wallA: (t, name) => WALL.filter(m => (name !== 'line' || m.z < LINE_Z - .8) && (!FACEY(name) || (!WALL_FULL.includes(m.id) && !WM.some(w => (m.x < w.x - .3 && hypot(m.x - w.x, m.z - w.z) < 2.3) || hypot(m.x - w.x, m.z - w.z) < 1.05)))).map(m => man(m, t, 2, { expr: hsh(m.i, 2) < .22 ? 'fear' : hsh(m.i, 2) < .62 ? 'grim' : 'stern', armL: 1.12 + breath(m.i, t, 2), elbowL: 1.1, armR: -.28, elbowR: .85, crouch: .3 + breath(m.i, t, 1.5), lean: .16 })),
  archA: (t, name) => ARCHERS.filter(m => !(name === 'line' && LA_IDS.has(m.id))).map(m => man(m, t, 3, { expr: 'stern', armL: .3 + breath(m.i, t, 2), elbowL: 1.35, armR: .2, elbowR: .75 + breath(m.i, t, 3), draw: 0, guard: 0 })),   // (round 05: clip 14's carry: the forearm before him, so the bow stands up in the fist as archer.carry stands it)
  resA: t => [...RES, ...LU_DM].map(m => man(m, t, 1, { expr: hsh(m.i, 2) < .5 ? 'grim' : 'stern', crouch: .82 + breath(m.i, t, 1.5), lean: .22, headYaw: glance(m.i, t, .3) })),
  footA: t => FOOT_S.map(m => { const b = answer(m.i, t); return man(m, t, 1, { expr: b > .3 ? ['fierce', 'angry', 'fierce', 'stern'][m.i % 4] : 'stern', lean: breath(m.i, t), ...(b > 0 ? { brandish: b } : {}) }); }),
  footB: t => FOOT_B.map(m => man(m, t, 1, { expr: 'stern', armR: CARRY.foot[0] + .028 * sin(t * (1.1 + hsh(m.i, 9)) + m.i), elbowR: CARRY.foot[1], armRz: CARRY.foot[2] + .02 * sin(t * (.8 + hsh(m.i, 10)) + m.i * 2) })),
  // (round 03, the user: "in clip 12 Qi cavalries don't hold weapons in their hands, but in clip 13 they hold swords"; S-12-01: the sword is carried blade up at the shoulder, the arm and elbow clip 13's charge uses (its line 300), so the same man holds the same sword in both)
  cavA: t => CAV_S.map(m => { const b = answer(m.i, t, ANS_K.get(m.id)), a = swordArm(m.i); return { ...man(m, t, 1, { expr: b > .3 ? ['fierce', 'angry', 'fierce', 'stern'][m.i % 4] : 'stern' }), ...a, ...(b > 0 ? { brandish: b, elbowR: a.elbowR + (.25 - a.elbowR) * b } : {}), y: F, gallop: 0, ...horseLife(m.i, t) }; }),
  cavB: t => CAV_B.map(m => ({ ...man(m, t, 1, { expr: 'stern', armR: CARRY.horse[0] + .025 * sin(t * (1.2 + hsh(m.i, 9)) + m.i), elbowR: CARRY.horse[1], armRz: CARRY.horse[2] + .02 * sin(t * (.9 + hsh(m.i, 10)) + m.i * 2) }), y: F, gallop: 0, ...horseLife(m.i, t) })),
  drumA: t => QI_DM.filter(m => m.i !== NORTH0).map(m => man(m, t, 1, { expr: 'stern' })),
  luCavA: t => LCAV.map(m => ({ ...man(m, t, 3, { expr: 'grim', lean: .42 + breath(m.i, t, 1.5), headYaw: glance(m.i, t, .08) }), ...swordArm(m.i), y: F, gallop: 0, ...horseLife(m.i, t) })),   // ("riders low over their horses' necks, the muzzles held, silent as stone")
};
const LU_ARMIES = ['wallA', 'archA', 'resA', 'luCavA'], QI_ARMIES = ['footA', 'footB', 'cavA', 'cavB', 'drumA'];
const FAR_HOST = new Set(['buckle', 'b1', 'b1b', 'b3', 'h1', 'h2', 'h3', 'drum']);   // (the host is soft behind the two who lead it: its copies cast no shadow there; the draws budget)
const SIDE = { wall: 'lu', line: 'lu', faces: 'lu', planks: 'lu', rabbit: 'lu', hollow: 'lu', b2: 'far' };            // every other shot is Qi's
let lastShadow = null;
function bodies(t, name = '') {
  tNow = t;
  const side = SIDE[name] ?? 'qi', lu = side !== 'qi', qi = side === 'qi' || name === 'x';
  const near = FACEY(name) || name === 'x';          // the wall's three are full figures only where the lens is on them
  for (const f of [haldor, bors, hHa, hBo]) f.visible = qi; for (const f of [lucian, corin, hLu, hCo]) f.visible = (lu && !FACEY(name)) || name === 'x';   // (in `faces` the two on the mound were a blurred sliver in the top corner, Corin's head out of the frame: the scout, 2026-12-12) for (const f of wallMen) f.visible = near;
  MUD_PRINT.g.visible = qi && t > E.MUD + HIT - .2;
  if (qi) { mHa.ride(standing(B.MARKS.haldor, WEST, t, LIFE.ha), seatHa(t)); mBo.ride(standing(B.MARKS.bors, WEST, t, LIFE.bo), seatBo(t)); }
  drummer0.visible = dStep.visible = qi; if (qi) { DRUMMER.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, drummerLife(tt, q))); drummer0.visible = true; }
  for (const a of ARCH_KITS) { a.fig.visible = false; for (const c of a.own) c.visible = false; if (name === 'line' || name === 'x') a.draw(t); }
  if (lu || name === 'x') { mLu.ride(standing(B.MARKS.lucian, EAST, t, LIFE.lu), seatLu(t)); mCo.ride(standing(B.MARKS.corin, EAST, t, LIFE.co), seatCo(t)); if (near) wallAt(t); }
  if (FACEY(name)) for (const f of [lucian, corin, hLu, hCo]) f.visible = false;   // (posing a rider shows him again: hidden after it)
  if (name !== lastShadow) { lastShadow = name; for (const f of [lucian, corin, hLu, hCo]) f.traverse(o => { if (o.isMesh) { o.userData.cast0 ??= o.castShadow; o.castShadow = o.userData.cast0 && !FACEY(name); } }); }   // (soft behind the three in `faces`: their shadows are not seen there)
  for (const [k, a] of Object.entries(ARMIES)) { const on = true; if (!on) { for (const m of a.meshes) m.visible = false; continue; } const list = LISTS[k](t, name); a.army.draw(list); cullTo(a, list); for (const m of a.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && !FAR_HOST.has(name); } }   // (B-27, the vanish sweep: both hosts in every shot, frustum-culled (cullTo); was a per-side table, and the reserves off in `faces`: six riders popped in at the cut to `hollow`)
  for (const m of sets.stills.qi) m.visible = qi; for (const m of sets.stills.lu) m.visible = (lu && !FACEY(name)) || name === 'x';
}

// ================================================================== faces (facial-acting): the wall's three, Haldor's sneer and laugh and shout, Bors's unease
const actors = { haldor, bors, wall0: wallMen[0], wall1: wallMen[1], wall2: wallMen[2], archer0: archFigs[0], archer1: archFigs[1], archer2: archFigs[2], drummer0 };
const toQi = () => P(110, 6, 0), toWall = () => P(-12, 5, -4), toMud = () => P(34, 4, -12), ridgeN = () => P(6, 17, -44), ridgeS = () => P(6, 17, 44), toBuckle = () => { haldor.updateMatrixWorld(true); return haldor.hips.localToWorld(V(0, .1, -.6)); };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'contempt', bors: 'doubt', wall0: 'fear', wall1: 'resolve', wall2: 'doubt', archer0: 'resolve', archer1: 'doubt', archer2: 'resolve', drummer0: 'resolve' },
  beats: [
    { who: 'wall1', t: .05, emotion: 'resolve', amount: .45, look: toQi }, { who: 'wall0', t: .05, emotion: 'fear', amount: .45, look: toQi }, { who: 'wall2', t: .05, emotion: 'doubt', amount: .5, look: toQi },
    { who: 'wall0', t: SH.faces + .9, emotion: 'fear', amount: .6, look: 'wall1' }, { who: 'wall0', t: SH.faces + 2.0, emotion: 'resolve', amount: .45, look: toQi }, { who: 'wall2', t: SH.faces + 1.5, emotion: 'fear', amount: .4, look: toQi },
    { who: 'haldor', t: .05, emotion: 'smile', amount: .35, look: toBuckle },
    { who: 'haldor', t: SH.buckle - .3, emotion: 'contempt', amount: .9, look: toWall }, { who: 'haldor', t: SH.buckle + 2.1, emotion: 'smile', amount: .4, look: toBuckle },   // (round 05: the cut lands on his sneer at the wall, then he looks down to his buckle: Hammer and Anvil S02)
    { who: 'archer0', t: .05, emotion: 'resolve', amount: .5, look: toQi }, { who: 'archer1', t: .05, emotion: 'doubt', amount: .45, look: toQi }, { who: 'archer2', t: .05, emotion: 'resolve', amount: .35, look: toQi }, { who: 'archer1', t: SH.line + 1.1, emotion: 'fear', amount: .4, look: 'archer0' },
    { who: 'drummer0', t: .05, emotion: 'resolve', amount: .55, look: toWall }, { who: 'drummer0', t: SH.drum + 1.9, emotion: 'fury', amount: .7, look: toWall },
    { who: 'haldor', t: E.TURN, emotion: 'contempt', amount: .55, look: 'bors' }, { who: 'haldor', t: E.PLANKS, emotion: 'contempt', amount: .85, look: toWall },
    { who: 'haldor', t: E.RABBITS - .1, emotion: 'joy', amount: .7, look: toWall }, { who: 'haldor', t: E.SWORD - .1, emotion: 'shout', amount: .95, look: toWall }, { who: 'haldor', t: E.SMASH, emotion: 'fury', amount: .8, look: toWall },
    { who: 'bors', t: .05, emotion: 'doubt', amount: .45, look: toMud }, { who: 'bors', t: E.RIDGE_N, emotion: 'alarm', amount: .35, look: ridgeN }, { who: 'bors', t: E.RIDGE_S, emotion: 'doubt', amount: .6, look: ridgeS },
    { who: 'bors', t: E.LORD, emotion: 'alarm', amount: .5, look: 'haldor' }, { who: 'bors', t: E.HA + 1.2, emotion: 'doubt', amount: .5, look: 'haldor' }, { who: 'bors', t: E.RABBITS + .3, emotion: 'doubt', amount: .7, look: toMud },
    { who: 'bors', t: E.SWORD + .4, emotion: 'alarm', amount: .45, look: 'haldor' }, { who: 'bors', t: E.SWORD + 2.4, emotion: 'resolve', amount: .5, look: toWall },
  ],
  lines: [{ ...LINES[0], to: toMud, emotion: 'doubt', amount: .6, after: 'doubt' }, { ...LINES[1], to: toWall, emotion: 'joy', amount: .85, after: 'shout' }] });
const QI_F = ['haldor', 'bors'], LU_F = ['wall0', 'wall1', 'wall2'];
const FACES = { wall: [], line: ['archer0', 'archer1', 'archer2'], faces: LU_F, planks: LU_F, rabbit: LU_F, hollow: [], b2: [], drum: ['drummer0'] };
let B3POS = null;
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, shotAt(t).name === 'b3' && B3POS ? { headShare: .45, cheat: { toward: B3POS, by: .35 } } : { headShare: .22 }); }   // (K12-09: FACIAL S6's cheat in the two-shot)
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { keep: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, FACES[n] ?? QI_F); } };

// ================================================================== the lenses
const deepAt = (c, p, f) => Camera.deepLens(c, p, f);
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const fixed = (pos, look, fov, rate = .02, from = 0, arc = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate, arc });
// a lens set off a head as the figure sits at t0 (world axes: x east, y up, z south)
const offHead = (figs, t0, dPos, dLook, fov, from, rate = .025, arc = 0) => { let c = null; return (t, k) => { if (!c) { bodies(t0, 'x'); const h = figs.map(headOf).reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / figs.length); c = pushIn(() => ({ pos: h.clone().add(V(...dPos)), look: h.clone().add(V(...dLook)), fov }), { from, rate, arc }); bodies(t, shotAt(t).name); } return c(t, k); }; };
const WX = x => x + OX, WZ = z => z + OZ;
// (round 05, K12-05..09, G12-06: every close lens is the camera kit's: frameFor on the figure as it stands at a time of the shot, then pushIn or truck; few on the heads)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t, shotAt(t).name); } return c(t, k); }; };
// (parity round, 2026-12-15) every speaker's close-up is CAMERA_SHOTS S14 `last` whole (cameraShotsFilm.js:378): the closeUp kind (from the chest, 10 degrees over), frontLeft, x .12, framed .3 s in, pushed
//  8 % a second; frontLeft is his left, away from the sword arm, as before, and the blade stays whole (weapon 1)
const lastOf = (name, fig, behind) => few(framedAt(SH[name] + .3, fig, { ...shotKind('closeUp'), tilt: 0, side: 'frontLeft', x: .12, weapon: 1 },   /* (the tilt sweep, 2026-12-15: S14 level, its push-in kept) */ b => pushIn(b, { from: SH[name], rate: .08 })), () => [headOf(fig)], { behind });
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0, 'x'); const f = frameFor(subject, o); console.info('clip12 r05 lens', t0.toFixed(2), JSON.stringify(f.fit)); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const heads = ms => ms.map(m => V(m.x, F + (m.kind === 'horse' ? 2.4 : 1.62), m.z));
// wall: Hammer and Anvil S01 `plan` (hammerAnvilShots.js line 141: CS.turningWide high behind one wing, 22 degrees in 2.7 s, never easing): high behind Luvale's south wing, the whole Kill Zone, the hollow behind it
const planW = Camera.turningWide({ at: SH.wall, len: SH.line - SH.wall, centre: [WX(-17), F + 1, WZ(3)], az: [322, 298], r: [80, 74], h: [40, 36], drift: [0, -3], fov: 40, roll: [-1.2, 1.2] });
// line: ARCHERY S7 shot 16 `line` (archeryMoves.js line 280: 7 m off the end of the line, 1.22 m up, fov 25.5, a slow creep): from behind the wall's north end along the three, the stakes going away beyond them
let LINE_Z = 0;
const LINE_CAM = (() => { const RX = (LA[0].x + LA[1].x + LA[2].x) / 3, Z0 = LA[2].z;   // (round 05b, the lead: S7's own numbers, archeryMoves.js line 280: [RX - 7.0 + .22 u, 1.22, z0 + 3.3 - .1 u] looking at [RX + .5, 1.2, z0 - 1.1], fov 25.5; the line faces +x as the test's does, its near man at the largest z)
  LINE_Z = 1e9; return t => { const u = t - SH.line; return { pos: V(RX - 7.0 + .22 * u, F + 1.22, Z0 + 3.3 - .1 * u), look: V(RX + .5, F + 1.2, Z0 - 1.6), fov: 25.5 }; }; })();
// hollow: three of the hidden horse at the front of the hollow, low, the fog behind them (HORSE_RIDING's standing riders; CROWD S3's few)
const HOL = (() => { const front = Math.max(...LCAV.map(m => m.x)); return LCAV.filter(m => m.x > front - 1.2).sort((p, q) => Math.abs(p.z - WZ(3)) - Math.abs(q.z - WZ(3))).slice(0, 3).sort((p, q) => p.z - q.z); })();
const HOL_CAM = (() => { const c = HOL.reduce((acc, m) => acc.add(V(m.x, 0, m.z)), V(0, 0, 0)).multiplyScalar(1 / 3); return pushIn(() => ({ pos: V(c.x + 9.4, F + 2.4, c.z + 4.2), look: V(c.x - 1.0, F + 2.55, c.z - .4), fov: 36, roll: 3 * Math.PI / 180 }), { from: SH.hollow, rate: .05, arc: -1.5 }); })();   // (parity round: CROWD S3 `standThree`'s whole riders and roll, crowdShotsFilm.js:323; at 7 m the horses' heads filled the frame and the riders were cut at the top)
const passHost = Camera.passAndRise({ at: SH.host, rank: [[WX(110), WZ(9)], [WX(110), WZ(-7)]], out: [-1, 0], ground: F, centre: [WX(124), WZ(-3)], wide: [[WX(95), 5.5, WZ(-15)], [WX(82), 11, WZ(-9)], [WX(68), 17, WZ(-2)]], len: SH.buckle - SH.host, off: 3.3, eye: 2.6, roll: 8 });
// b2: what Bors looks into, from high behind him: the neck between the ridges, the mud, the wall (CROWD S4 `turningWide`)
const neckW = Camera.turningWide({ at: SH.b2, len: SH.b3 - SH.b2, centre: [WX(-6), F + 1, WZ(0)], az: [76, 106], r: [66, 61], h: [24, 21], fov: 36 });   // (parity round: CROWD S4's big view higher and turning all the way, 30 degrees, not 14)
const DCAM = (() => { const dc = drumC(), g = F; return pushIn(() => ({ pos: V(dc.x - 3.3, g + 1.25, dc.z - 3.0), look: V(DRUMMER.mark.x - .5, g + 1.55, DRUMMER.mark.z + .1), fov: 38 }), { from: SH.drum, rate: .045, arc: 1.2 }); })();
const ANS_HEADS = () => heads(ANS.slice(0, 3).map(m => ({ ...m, kind: 'horse' })));
const CAMS = {
  wall: t => Camera.deepLens(planW(t), P(-17, F + 1, 3), 9),
  line: few(LINE_CAM, () => archFigs.map(headOf), { behind: 1.2, soft: 3 }),   // (the stakes behind them go soft: S7's soft ground)
  // (G-1: the three stand 1.43-1.45 m apart now, not .9-1.03, so the same lens cut the outer faces: size 1.15 -> .86 (the whole figures now, heads a quarter smaller; at .96 the outer face was still cut by the left edge: the three outer heads stand 3.4 m across), the truck .22 -> .16, so all three faces are whole for the shot's 2.2 s)
  faces: few(framedAt(SH.faces + .5, wallMen, { size: .86, height: 'chest', side: 12, fov: 31, headroom: .1, facing: EAST }, b => truck(b, { from: SH.faces, across: .16 })), () => wallMen.map(headOf), { behind: 2.5 }),
  // (B-33) the boards edge to edge, faces over the rims (the `faces` lens again, trucking the other way); then the middle man alone, utterly still, eyes front (FACIAL S5's one face, a slow push)
  // (parity round) CAMERA_SHOTS S5 `answer` whole (cameraShotsFilm.js:348): the men from below, shin high, frontRight, tilted 7, fov 40, framed 14 frames in, trucked .9 m from .4 s in
  planks: few(framedAt(SH.planks + 14 / FPS, wallMen, { size: .7, height: 'shin', side: 'frontRight', tilt: 7, fov: 40, weapon: 1, facing: EAST }, b => truck(b, { from: SH.planks + .4, across: .9 })), () => wallMen.map(headOf), { behind: 2.5 }),
  rabbit: few(framedAt(SH.rabbit + .3, wallMen[1], { size: .95, height: 'chest', side: 6, fov: 29, headroom: .1, facing: EAST }, b => pushIn(b, { from: SH.rabbit, rate: .04 })), () => [headOf(wallMen[1])], { behind: 2.5 }),   // (B-33, kept in the parity round: S14's frontLeft put two shield edges across his face)
  hollow: few(HOL_CAM, () => heads(HOL.map(m => ({ ...m, kind: 'horse' }))), { behind: 3 }),
  host: Object.assign(t => deepAt(passHost(t), P(150, F + 2, -3), 2), { smear: [passHost.smear[0], SH.buckle] }),   // (B-19: after the smear the focus far behind the host, the front ranks soft)
  // buckle: Hammer and Anvil S02 `haldorFace` (frameFor size 2.3, chest, frontRight, fov 30, x .08; pushIn .08) on his sneer, then framedShot down to the palm on the buckle
  buckle: few(lazy(() => { const fs = framedShot({ pose: t => bodies(t, 'x'), subject: haldor, keys: [{ t: SH.buckle + .3, size: 1.9, height: 'chest', side: -36, fov: 30, x: -.08, headroom: .1 }, { t: SH.buckle + 2.0, size: 1.9, height: 'chest', side: -36, fov: 30, x: -.08, headroom: .1 }, { t: SH.buckle + 3.3, size: 1.0, height: 1.95, side: -22, fov: 30, headroom: .04 }]   /* (over the horse's neck, looking down at the belt: from below, the neck hid it) */   /* (from his left: the sword stands behind him, not before his face) */ }); console.info('clip12 r05 buckle', JSON.stringify(fs.keys.map(k => k.c.fit))); return pushIn(fs, { from: SH.buckle, rate: .03 }); }), () => [headOf(haldor), haldor.handL.getWorldPosition(V(0, 0, 0))], { behind: 5 }),
  // b1, h2: Bors from his left, away from his sword arm, so his looks at the mud and the ridges are 30-45 degrees off the lens (FACIAL S3e) and the blade stands behind him whole (CAMERA S14, weapon 1)
  b1: lastOf('b1', bors, 4), b1b: lastOf('b1b', bors, 4),
  b2: t => Camera.deepLens(neckW(t), P(-6, F + 1, 0), 9),
  // (B-28, OPPS-clip12 row 1: HORSE_RIDING I `hooves` by its numbers, horseRidingMoves.js:509: beside the horse at its hooves' height (0.11 of its top), looking at 0.25 of its top, 42 degrees; the horse stands, so
  //  the lens stands too, on his left (away from Bors), 1.4 m out and 0.7 m ahead of the near forefoot; raised to 0.5 m and looking down at the hoof's base, so the ground is not edge-on: at the test's 0.19 m
  //  the print and the sink did not read, looked at through the frames)
  mud: (() => { const p = MUD_PRINT.p, f = [-sin(WEST), -cos(WEST)], r = [-cos(WEST), sin(WEST)], c = V(p[0] + f[0] * .11, p[1] + .08, p[2] + f[1] * .11);
    const pos = V(p[0] + r[0] * 1.4 + f[0] * .7, p[1] + .5, p[2] + r[1] * 1.4 + f[1] * .7); return t => Camera.deepLens({ pos: pos.clone().lerp(c, .03 * (t - SH.mud)), look: c, fov: 42 }, c, 6); })(),
  // b3: FACIAL_ACTING S6's pair (fov 30, close, drifting in; the heads cheated toward the lens) with CAMERA S15's twoSharp
  b3: lazy(() => { bodies(SH.b3 + .6, 'x'); const f = frameFor([haldor, bors], { size: 1.45, height: 'chest', side: 0, fov: 30, headroom: .1, facing: WEST }); B3POS = f.pos.clone(); console.info('clip12 r05 lens b3', JSON.stringify(f.fit)); return twoSharp(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from: SH.b3, rate: .06 }), haldor, bors); }),
  h1: lastOf('h1', haldor, 5),
  h2: lastOf('h2', bors, 4),
  // h3: Hammer and Anvil S03 `order` (hammerAnvilFilm.js line 900: frameFor(haldor, { size .46, knee, side 35, fov 40, weapon 1 }), truck .12, pushIn .03 arc 1.5, few behind 9): from his left, the four behind him
  h3: few(framedAt(E.SWORD + .5, haldor, { size: .42, height: .55 - .9, side: -10, fov: 40, weapon: 1, also: [bors], margin: .1, x: -.12 }, b => pushIn(truck(b, { from: SH.h3, across: .12 }), { from: SH.h3, rate: .03, arc: 1.5 })), () => [headOf(haldor), headOf(bors), ...ANS_HEADS()], { behind: 9 }),
  // drum: DRUMMING S5/S6 (drummingMoves.js line 103: a corps before its host, the drum big, fewSharp on the head and the skin, soft 2.5): clip 13's first drummer at his great drum, from the north-west, low
  drum: (t, k) => Camera.fewSharp(DCAM(t, k), [headOf(drummer0), drumC()], { soft: 2.5 }),
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=h3:x,y,z,lx,ly,lz,fov in Longspoon's own metres)
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
// (parity round: b1b is its own S14 `last`, framed again after the mud's cutaway)
const NEAR = { wall: 2.0, host: .5, b2: 1.5, mud: .1 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : Camera.deepLens(o, o.look, 8); },
  ...(CAMS[shot.name].smear ? { smear: smearOf(CAMS[shot.name], { from: CAMS[shot.name].smear[0], to: CAMS[shot.name].smear[1], flow: .6 }) } : {}) }));
const SUBJ = { mud: () => V(...MUD_PRINT.p).add(V(0, .3, 0)), b1b: [bors], wall: [lucian, corin], line: archFigs, faces: wallMen, planks: wallMen, rabbit: [wallMen[1]], hollow: [lucian], host: [haldor, bors], buckle: [haldor], b1: [bors], b2: [lucian, corin], b3: [haldor, bors], h1: [haldor], h2: [bors], h3: [haldor], drum: [drummer0] };
const CLOSE = ['line', 'faces', 'planks', 'rabbit', 'hollow', 'buckle', 'b1', 'b1b', 'b3', 'h1', 'h2', 'h3', 'drum'], FACE_LIT = new Set(['line', 'buckle', 'b1', 'b1b', 'b3', 'h1', 'h2', 'h3', 'drum']);
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96, ...(FACE_LIT.has(sh.name) ? { side: 'face', bounce: { color: '#f2c8a8', intensity: .9, az: 14, el: -10 } } : {}) } })));   // (round 05, G12-11, m12: CINEMATIC_LOOK's face side and warm bounce on Qi's faces, the dawn sun behind them)

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1212, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, shotAt(t).name), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 26's): nobody of the cast stands in a block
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
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, battle, haldor, bors, lucian, corin, wallMen, archFigs, drummer0, horses: { hHa, hBo, hLu, hCo }, mounts: { mHa, mBo, mLu, mCo }, armies: ARMIES, lists: LISTS, bodies, pH, cams: CAMS, fixed } });
