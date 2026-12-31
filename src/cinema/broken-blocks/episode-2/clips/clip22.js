import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, rackFocus } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as Camera from '../../../cineCrowdShots.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_BRUISE_FADED } from './faceMarks.js';
import { mixClip } from './sound.js';
import { layHelmet } from './clip21/helmet.js';
import { makeSets, TABLE, TOP, HUDDLE, F, SPOT, STD, EM, EYAW } from './clip22/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS } from './clip22/timeline.js';
import { MIX, makeSound } from './clip22/sound.js';
import { makeSeen } from './clip22/seen.js';
import { makeSets as makeSets23, QL, QLQ } from './clip23/sets.js';   // (B-33: clip 23's sets are clip 22's plus Qi's azure banner, which now lies on the rim from clip 22's first frame)
import { flashCast, flashCrowds, flashScenes } from './clip01/flash.js';
import { S as S1 } from './clip01/timeline.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 22 (IV.4, the blueprint), the speed process, 2026-12-11 (clips/INVENTIONS.md I22-1..). Clip 21's war room as it ends: Haldor bare-headed beside Galen at the table's north rim, the helmet on its side on the table's corner, Jin, Qin and Chu
// where they landed, the small pins huddled, the pointer in Galen's right fist, the messenger still at the north door. Galen lays out the blueprint (ga-pitch2) with no gesture the story does not name; on "Honor the Emperor" his left hand
// sets Emperor Ilian's crimson standard upright on the map, on "Repel the Raiders" the pointer's tip turns two of the small realms' pins outward (arm-gestures keys). Haldor leans in and asks for the math (ha-ask-why); in ga-honor
// Galen's left hand sets three emeralds down, each on its claim with a clack on the frame it lands. Faces: facial-acting S3, S6 (Haldor sharp, watching each emerald land, the grin only at the very end), Galen crisp then triumphant.
// Round B-28 (2026-12-14, NOTES B-28 and B-24): as Galen speaks his plan is seen (clip22/seen.js, each a skill test's scene): the drill under "citizen-soldiers" (DRUMMING S5), the envoy welcomed at Luvale's gate
// under "befriend our neighbors" (ARM_ACTING G1 + G7), and after each clack Emperor Ilian in his wooden hall (FACIAL S6), the relief column (CROWD S10) and the rescued wall cheering (ARM_ACTING G21). Lines unchanged.
const sets = await makeSets23({ seen: true });
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const fr = s => Math.round(s * FPS);

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' })]);
const msg = await copy('courier0', () => EC.courier(1), 'messenger');
for (const f of [haldor, galen, msg]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop']) if (f.props?.[k]) f.props[k].visible = false;   // (no swords at the table: B-02)
const helmet = haldor.props.helmet; layHelmet(helmet, scene, P, TOP);                                        // on its side on the table's corner, as in clip 21
const skin = skinMarks(haldor); skin.show(HALDOR_BRUISE_FADED);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
// ---- round B-28 (2026-12-14): Galen's plan seen, five cutaways each a skill test's scene (clip22/seen.js): the drill, the envoy at Luvale's gate, the Emperor in his hall, the relief column, the rescued wall
const seen = await makeSeen({ sets, scene, copy, act: (...a) => act(...a), headOf, handOf, live, REST });
// ---- B-33 (2026-12-15, AUDIT.md §B ha-ask-why p2): under "rescuing neighbors from raiders" 1.2 s of clip 1's raid, its scene whole (clip01/flash.js: CROWD C1 chaseOver, the raiders over a border hamlet,
// the villagers scattering ahead), on East-Hollow's ground (clip22/sets.js builds the hamlet as clip 1 does), on clip 1's clock. Its three villagers are in the cast; its crowds are drawn in its shot only
const FC = await flashCast(), crowds1 = await flashCrowds(scene);
const cast = [haldor, galen, msg, ...seen.people, FC.run0, FC.run1, FC.run2];
const story = { id: 'broken-blocks-2-clip22', subsEndAtCut: true, title: '临淄', englishTitle: 'The blueprint', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.std + 2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const FL = flashScenes({ cast: FC, crowds: crowds1, act, P: (x, y, z) => V(...K.placeAt('eastPalace', [x, y, z])), F: 4, headOf, handOf, CARRY: [.02, -.5, .5], decree: new T.Group(), scene });
const r1 = t => S1.raidOver + (t - SH.raid);
let raidOn = true; FL.shots.raidOver.pose(r1(SH.raid));   // (the three stand in the hamlet from the first frame; the crowds are cleared by the first frame of another scene)
const HUMBLE = A.addPose(REST, { lean: .07, spine: .06, headPitch: .1 });
const idle = { haldor: live(81, HUMBLE, .02), galen: live(82, A.addPose(REST, { lean: .03 }), .012), msg: live(83, REST, .015) };

// ================================================================== where they stand (clip 21's places): the table's north rim, Haldor west of Galen, both facing south to the map
// (B-39, 2026-12-16, the B-37 rule (film/README.md, "Every reach toward another person, too"): at 1.0 m Galen's right forearm, the pointer in its carry, was 11.7 cm inside Haldor's left upper arm
//  (grip-sweep, clip 25 b38/gsweep): Haldor's mark 0.33 m further west, so nothing of either comes within 0.1 m of the other (at 0.25 m their forearms were 5.2 cm apart: b39/gap-after.txt);
//  Galen's reaches to the table unchanged)
// (B-39, 2026-12-16, the coordinator: Haldor's buckle and cuffs were 4-9 cm inside the table's top at the rim (z 9.55-9.6; b39/clear-before.txt, the top box from clip10/sets.js): every mark of his at the north rim is at z 9.22, so his armour clears the top by 0.1 m: at 9.39 his right cuff still came to 0-2 cm of it as he spoke, and walking side-on along the rim his right arm went in, b39/clear-after.txt)
const HAL = W2(-3.33, 9.22), GAL = W2(-2.0, 9.55), MSG = W2(-1.9, 6.7);
const CARRY = [.02, -.5, .5], CARRY_G = [.1, -.34, .5];
const pM = G.perform(msg); G.hold(pM, 0, 'R', { arm: CARRY });                                    // the scroll still in his right fist
const pH = G.perform(haldor), pG = G.perform(galen);
// ---- Haldor leans in on "Explain the math" (the body only: nothing in his hands)
pH.add(E.LEAN - .4, { body: [{ f: 0, v: {} }, { f: fr(.6), v: { lean: .12, look: headOf(galen), lookAmt: .8 }, ease: 'inout' }, { f: fr(3.6), v: { lean: .12, look: headOf(galen), lookAmt: .6 } }, { f: fr(5.0), v: {}, ease: 'inout' }], frames: fr(5.0) });
// ---- Galen's left hand (B-21 skills round, 2026-12-14: ARM_ACTING G6 then G7, armActingMoves.js:116 and 119, copied): G.pickUp at his belt (the thing comes out of it into the fist at marks.grab), carried before him,
// then G.putDown on its spot, the thing the table's on marks.down: the frame of its clack (sound.js: STD_LAND, E1-E3). The fist holds the standard 0.24 above its foot, an emerald by its north-west end, as before
const spot = (xz, y) => P(xz[0], TOP + y, xz[1]);
const CARRY_L = [.02, -.5, .5];
const belt = () => G.spot(galen, 'belt', { side: 'L' });
const setDown = (tLand, to, fistUp, from = belt) => {                      // one fetch and set-down: { grab, down } in seconds
  const gp = G.pickUp(galen, { side: 'L', at: from, carry: CARRY_L, lean: from === belt ? .06 : .12, reach: 14, wait: 5 }), gd = G.putDown(galen, { side: 'L', at: spot(to, fistUp + .02), from: { arm: CARRY_L }, lean: .1 });
  const tD = tLand - gd.marks.down / FPS, tP = tD - gp.marks.carried / FPS;
  const mp = pG.add(tP, gp), md = pG.add(tD, gd); return { grab: mp.grab, down: md.down };
};
const SFIST = .24;                                                      // the standard's foot is this far below the fist
const STDP = P(STD[0], TOP, STD[1]);
// (B-33, rule 0b, 2026-12-15, INVENTIONS I22-1: the standard is no longer fetched at his belt. It lies on the table's north rim at his left from the first frame, on its side along the rim, its foot toward him;
//  his left hand takes it up by the pole (G.pickUp, at the fist's place on it, 0.24 above the foot), it turns upright in his fist as he carries it, and G.putDown sets it on the map, as before)
const STD_GRIP = P(-1.6, TOP + .05, 9.93), STD_LYQ = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -PI / 2)), STD_Q = new T.Quaternion();
const mStd = setDown(E.STD_LAND, STD, SFIST, () => STD_GRIP.clone());
const EMP = EM.map(([x, z]) => P(x, TOP + .045, z)), T_E = [E.E1, E.E2, E.E3];
const EOFF = V(.15, 0, .15);                                           // the fist holds the emerald's north-west end, so its length stands out toward the lenses
const mEm = T_E.map((tl, i) => setDown(tl, [EM[i][0] - EOFF.x, EM[i][1] - EOFF.z], .06));
// ---- Galen's right hand: the pointer's tip turns two of the small realms' pins outward (jura to the north, luvale to the west), then back to the carry (B-21 skills round: ARM_ACTING G4, armActingMoves.js:101,
// G.point at a near thing, extend .72; two points chained, as cineGesture's perform() chains an arm from one gesture into the next: the first ends held out, the second begins on its own way out; the pointer is in the
// fist all along, so the arm starts from and goes back to its carry, not to the rest). Each pin turns on its point's marks.out.
G.hold(pG, 0, 'R', { arm: CARRY_G });                                                              // the pointer in Galen's right fist from the first frame, as clip 21 ends and clip 23 begins
const PIN_TOP = k => P(HUDDLE[k][0], TOP + .24, HUDDLE[k][1]), PLEN = .8;
const g1 = G.point(galen, { side: 'R', at: PIN_TOP('jura'), extend: .72, hold: 6 }), g2 = G.point(galen, { side: 'R', at: PIN_TOP('luvale'), extend: .72, hold: 6 });
g1.R[0] = { f: 0, arm: CARRY_G }; g1.R.pop();                                                     // (from the carry; ends held out at the first pin)
g2.R.shift(); { const L = g2.R.length - 1, { rest, ...k } = g2.R[L]; g2.R[L] = { ...k, arm: CARRY_G }; }   // (on from the first pin to the second; back to the carry)
const mFl1 = pG.add(E.FLICK1 - g1.marks.out / FPS, g1), mFl2 = pG.add(E.FLICK2 - g2.marks.out / FPS, g2);
G.hold(pG, mFl2.end + .05, 'R', { arm: CARRY_G });

// ================================================================== bodies, props
const wHf = { x: HAL.x, z: HAL.z, yaw: SOUTH, y: F }, wGf = { x: GAL.x, z: GAL.z, yaw: SOUTH, y: F }, wMf = { x: MSG.x, z: MSG.z, yaw: SOUTH, y: F };
const fwdOf = f => V(-sin(f.rotation.y), 0, -cos(f.rotation.y));
function bodies(t) {
  act(haldor, wHf, t, pH.pose(t, wHf, { ...idle.haldor(t), y: F }));
  act(galen, wGf, t, pG.pose(t, wGf, { ...idle.galen(t), y: F }));
  act(msg, wMf, t, pM.pose(t, wMf, { ...idle.msg(t), y: F }));
  sets.northDoor.set(1.75);
  skin.show(HALDOR_BRUISE_FADED);
  thingsAt(t);
}
// the pointer: in Galen's right fist (the fist 0.2 from its butt), level, its tip on a pin at each flick
const dirG = () => fwdOf(galen).multiplyScalar(.92).add(V(0, -.12, 0)).normalize();
function ptrAt(t) {
  const kPt = sm(mFl1.out - .3, mFl1.out - .02, t) * (1 - sm(mFl2.back, mFl2.end, t)), h = handOf(galen, 'R'), pin = t < (mFl1.out + mFl2.out) / 2 ? PIN_TOP('jura') : PIN_TOP('luvale');
  const d = lerpV(dirG(), pin.clone().sub(h).normalize(), kPt).normalize(), c = h.addScaledVector(d, .5 - .2);
  sets.ptr.position.copy(c); sets.ptr.quaternion.setFromUnitVectors(V(0, 0, 1), d);
}
// the standard: lying on the rim, then in the fist (turning upright over 12 frames, held 0.24 above its foot), then set on the map. The emeralds: out of sight until the hand fetches them at the belt, then
// at one size in the fist (held by the near end) all the way down, then set
function carriedAt(t) {
  const st = sets.standard, tl = mStd.down, hs = handOf(galen, 'L'); st.visible = true; st.scale.setScalar(1);
  if (t < mStd.grab) { st.quaternion.copy(STD_LYQ); st.position.copy(STD_GRIP).add(V(-SFIST, 0, 0)); }
  else if (t < tl) { st.quaternion.copy(STD_LYQ).slerp(STD_Q, sm(mStd.grab, mStd.grab + 12 / FPS, t)); st.position.copy(hs).addScaledVector(V(0, 1, 0).applyQuaternion(st.quaternion), -SFIST); }
  else { st.quaternion.copy(STD_Q); st.position.copy(STDP); }
  const qb = sets.qiBanner; qb.visible = true; qb.quaternion.copy(QLQ); qb.position.copy(P(QL[0], TOP + .05, QL[1]));   // (B-33: Qi's azure banner lying on the rim, for clip 23's pick-up)
  sets.emeralds.forEach((m, i) => { const l = mEm[i].down, h = handOf(galen, 'L'); m.rotation.y = EYAW[i];
    m.visible = t >= mEm[i].grab; m.scale.setScalar(1); if (t < l) m.position.set(h.x + EOFF.x, h.y - .035, h.z + EOFF.z); else m.position.copy(EMP[i]); });
}
const PINSET = [['jura', mFl1.out, PI / 2], ['luvale', mFl2.out, PI]];
function pinsAt(t) { for (const [k, tf, yaw] of PINSET) sets.pins[k].rotation.y = yaw * sm(tf + .03, tf + .28, t); }
function thingsAt(t) {
  ptrAt(t); carriedAt(t); pinsAt(t);
  const h = handOf(msg, 'R'); sets.scroll.position.copy(h); sets.scroll.quaternion.setFromEuler(new T.Euler(0, msg.rotation.y, 0));
}

// ================================================================== faces (facial-acting S3 and S6: Haldor sharp with sudden clarity, watching each emerald land, the grin only at the very end; Galen crisp, then triumphant)
const actors = { haldor, galen, messenger: msg, ...seen.actors };
const toGal = () => headOf(galen), toHal = () => headOf(haldor), toMap = () => P(-2.0, TOP, 10.6), toPins = () => P(HUDDLE.qi[0], TOP + .15, HUDDLE.qi[1]), toStd = () => P(STD[0], TOP + .5, STD[1]);
const toEm = i => () => EMP[i].clone().add(V(0, .06, 0));
const PI_ = E.PITCH, AS = E.ASK, HO = E.HON;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'listening', galen: 'resolve', messenger: 'neutral' },
  beats: [
    { who: 'haldor', t: .2, emotion: 'listening', amount: .55, look: toGal },
    { who: 'haldor', t: PI_ + 3.0, emotion: 'listening', amount: .6, look: toMap },
    { who: 'haldor', t: PI_ + 9.2, emotion: 'doubt', amount: .3, look: toGal },
    { who: 'haldor', t: PI_ + 16.4, emotion: 'surprise', amount: .4, look: toStd },
    { who: 'haldor', t: E.STD_LAND + .2, emotion: 'surprise', amount: .5, look: toStd },
    { who: 'haldor', t: E.FLICK1 - .1, emotion: 'surprise', amount: .45, look: toPins },
    { who: 'haldor', t: AS - .1, emotion: 'doubt', amount: .5, look: toGal },
    { who: 'haldor', t: AS + 3.9, emotion: 'resolve', amount: .55, look: toGal },
    { who: 'haldor', t: AS + 8.2, emotion: 'resolve', amount: .8, look: toGal },
    { who: 'haldor', t: HO - .9, emotion: 'listening', amount: .6, look: toEm(0) },
    { who: 'haldor', t: E.E1 + .4, emotion: 'surprise', amount: .35, look: toGal },
    { who: 'haldor', t: E.E2 - 1.0, emotion: 'listening', amount: .6, look: toEm(1) },
    { who: 'haldor', t: E.E2 + .4, emotion: 'surprise', amount: .4, look: toGal },
    { who: 'haldor', t: E.E3 - 1.0, emotion: 'listening', amount: .65, look: toEm(2) },
    { who: 'haldor', t: E.E3 + .5, emotion: 'surprise', amount: .35, look: toGal },
    { who: 'haldor', t: HO + 19.0, emotion: 'listening', amount: .6, look: toGal },
    { who: 'haldor', t: E.GRIN - 1.2, emotion: 'smile', amount: .18, look: toMap },
    { who: 'haldor', t: END - 1.0, emotion: 'smile', amount: .45, look: toGal },
    { who: 'galen', t: .2, emotion: 'resolve', amount: .5, look: toHal },
    { who: 'galen', t: PI_ + 2.4, emotion: 'resolve', amount: .6, look: toMap },
    { who: 'galen', t: PI_ + 13.6, emotion: 'resolve', amount: .65, look: toHal },
    { who: 'galen', t: E.STD_LAND, emotion: 'joy', amount: .35, look: toStd },
    { who: 'galen', t: AS - .4, emotion: 'calm', amount: .5, look: toHal },
    { who: 'galen', t: AS + 8.4, emotion: 'smile', amount: .22, look: toHal },
    { who: 'galen', t: HO - .6, emotion: 'joy', amount: .5, look: toEm(0) },
    { who: 'galen', t: E.E1 + .5, emotion: 'joy', amount: .55, look: toHal },
    { who: 'galen', t: E.E2 - .5, emotion: 'joy', amount: .55, look: toEm(1) },
    { who: 'galen', t: E.E2 + .5, emotion: 'joy', amount: .6, look: toHal },
    { who: 'galen', t: E.E3 - .5, emotion: 'joy', amount: .6, look: toEm(2) },
    { who: 'galen', t: E.E3 + .5, emotion: 'joy', amount: .7, look: toHal },
    { who: 'galen', t: HO + 24.5, emotion: 'smile', amount: .45, look: toHal },
    { who: 'messenger', t: 0, emotion: 'neutral', amount: .4, look: toGal },
    ...seen.beats,
  ],
  lines: [{ ...LINES[0], to: 'haldor', emotion: 'resolve', amount: .6, after: 'resolve' }, { ...LINES[1], to: 'galen', emotion: 'doubt', amount: .6, after: 'resolve' }, { ...LINES[2], to: 'haldor', emotion: 'joy', amount: .7, after: 'joy' }] });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, seen.faces[s.name] ?? ['haldor', 'galen', 'messenger']]));
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); if (names.length) face.apply(t, names, { headShare: .22 }); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// every scene poses the room and every cutaway's people where their own place puts them (no lens of one place sees another); the crowds are drawn in their own place's shots
const direct = t => { const sh = shotAt(t); if (raidOn) { FL.off(); raidOn = false; } bodies(t); seen.all(t, sh.scene); applyFaces(t, FACES[sh.name] ?? []); };
const directors = Object.fromEntries(['war', 'drill', 'gate', 'hall', 'march', 'wall', 'quay', 'treasury'].map(s => [s, direct]));
FACES.fSalt = []; FACES.fTre = [];
directors.quay = t => { direct(t); sets.saltUpdate?.(t); };   // (the salt pans' steam, clip22/sets.js saltWorks)
directors.raid = t => { seen.all(t, 'raid'); FL.shots.raidOver.pose(r1(t)); raidOn = true; };   // (B-33: clip 1's raid poses only its own: its three, its two crowds)
FACES.raid = [];

// ================================================================== the lenses (B-21 skills round, 2026-12-14: clip 12's lens kit, clip12.js:337-344, B-36: framed by cineShots' frameFor on the people the shot is about,
// focused by the crowd kit's fewSharp on their heads and the thing set down, no focus typed by hand. The set-downs are filmed as ARM_ACTING G7 films its own (armActingMoves.js:234: across the table from the front, the lens
// 1.38 m up, fov 32), so the hand, the thing and Galen's face read in one picture)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0); const f = frameFor(subject, o); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const faceCam = (fig, t0, o, from, rate = .03) => few(framedAt(t0, fig, { ...shotKind('closeUp'), ...o }, b => pushIn(b, { from, rate })), () => [headOf(fig)], { behind: 3 });
const hd = (...fs) => () => fs.map(headOf), stdTop = () => P(STD[0], TOP + .8, STD[1]);
const HF = { side: 'frontLeft', height: 'chest', tilt: 0, x: -.32 }, GF = { side: 'frontRight', height: 'chest', tilt: 0 };
// the set-downs' lens: the arm-acting test's lens() (armActingMoves.js:225) with its pick-up's numbers (armActingMoves.js:233, IV "the reach and the pick-up": 1.9 m up, 3.65 m out before the thing and
// 1.55 m to its side, looking at it 1.1 m up, fov 34, arc -.8): from across the table, on the side away from Haldor, so the hand, the thing on the table and Galen's face read in one picture
const GALX = -2.0;   // (Galen's mark, hall x: GAL)
// (B-34 parity round, 2026-12-15, PARITY.md: the CAMERA S1 copies were one face, deep focus, a still hold. Now S1 itself (cameraShotsFilm.js:336 `watch`): a two-shot over the listener's shoulder at chest
// height, pushed in, the focus pulled from the near face to the speaker's in 12 frames at +.45 s (fstop 1.4), so the room goes soft. Haldor speaks from Galen's side (frontLeft), Galen from Haldor's)
const s1 = (far, near, t0, side, from, o = {}) => rackFocus(framedAt(t0, [near, far], { ...shotKind('twoShot'), size: 1.35, height: 'chest', tilt: 0, side, ...o }, b => pushIn(b, { from, rate: .07 })),
  { from: () => headOf(near), to: () => headOf(far), at: from + (o.rack ?? .45), frames: 12, fstop: 1.4 });
const s1H = (t0, from, o) => s1(haldor, galen, t0, 'frontLeft', from, o), s1G = (t0, from, o) => s1(galen, haldor, t0, 'frontRight', from, o);
// (B-34 parity: the map-table set-downs (ARM_ACTING G6/G7) had the hand small at the far end behind a sleeve. Now the test's level medium: frameFor on Galen at the set-down's frame, from his left
// (the setting hand's side, away from Haldor), 1.85 m up as G6's pick-up lens (armActingMoves.js:233: 1.9 m, looking down over the table's things), fov 32, the thing he sets kept inside, so the hand and the thing sit in the middle of the picture)
const handLens = (t0, from, pts, o = {}, watchers = []) => few(framedAt(t0, galen, { size: 1.15, side: -25, height: 1.6, tilt: 0, fov: 32, also: pts(), margin: .12, ...o }, b => pushIn(b, { from, rate: .025 })), () => [galen, ...pts(), ...watchers]);
const benchLens = (x, from) => pushIn(() => ({ pos: P(x + 1.55, F + 1.9, 9.55 + 3.65), look: P(x, F + 1.1, 9.55 + .35), fov: 34, roll: 0 }), { from, rate: .025, arc: -.8 });
// (B-34, frames 02:13: framed on Galen the set-down's hand sat under the subtitles at the bottom edge; the thing's own insert instead, G6's lens brought in: 2 m off the spot on the setting hand's
// side (east, Galen's left), 1 m over the table, looking down at the spot, so the hand comes into the middle with the piece and sets it; Galen's bent head at the top)
const insert = (x, z, from, pts, o = {}) => few(pushIn(() => ({ pos: P(x + (o.dx ?? .9), TOP + (o.up ?? 1.0), z + (o.dz ?? 1.45)), look: P(x + (o.lx ?? -.05), TOP + (o.ly ?? .3), z - .25), fov: o.fov ?? 38, roll: 0 }), { from, rate: .03 }), () => [...pts(), headOf(galen)], { behind: 1 });
// (the scout, 02:28 and 02:35: an insert over the table cuts the heads of the men standing round it (Haldor's, the messenger's) at its edges. So G6/G7's own level medium after all, framed on Galen
// upright at the shot's start (framed on his bent pose the picture shrank to the faces), from the knees up, 1.6 m up, the thing kept 12% inside the edges, clear of the subtitles)
const setLens = (k, from) => handLens(from + .1, from, () => [EMP[k].clone()], {}, [haldor]);   // (aimed between Galen and the thing: the test's lens is on its subject)
// (B-54: Haldor, the shot's other subject, watches from 0.8 m behind Galen with his face to the lens; he was 5.5 px soft at 1080 in tbl2 and tbl3: he is one of the few kept sharp)
// (B-34 follow-up, rule 0c's places: CAMERA_SHOTS S12's flash lens, flashA (cameraShotsFilm.js:369): a wide at the shin's height, fov 44, a Dutch 8 degrees, pushing in 30% a second
// from the flash's first frame; no face in them, so deep focus (as clip02/flash.js's beacon). The quay looks east along it to the sea; the treasury from inside its door to the gold and the chests)
const placeFlash = (pos, look, from, o = {}) => { const p = pushIn(() => ({ pos: P(...pos), look: P(...look), fov: o.fov ?? 44, roll: (o.tilt ?? 8) * Math.PI / 180 }), { from, rate: .3 }); return (t, k) => { const c = p(t, k); return Camera.deepLens(c, c.pos.distanceTo(c.look), 8); }; };
const CAMS = {
  fSalt: placeFlash([98.0, 6.5, 50.8], [110.0, 4.5, 46.6], SH.fSalt),   // (frames 04:15: at the shin a sandstone block of the quay filled the picture: from over it; 04:40, the lead: the salt works on the pier, its pans and white heaps against the sea)
  fTre: placeFlash([-6.2, 6.55, 47.6], [-11.2, 6.45, 52.6], SH.fTre),
  wide: few(fixed([-5.4, 8.5, 14.8], [-2.4, 6.9, 7.6], 52, .012, SH.wide), hd(haldor, galen), { behind: 4 }),
  gl1: s1G(SH.gl1 + .4, SH.gl1),
  gl1b: s1G(SH.gl1 + .4, SH.gl1),   // (B-34 follow-up: gl1's own lens again after the salt flash, its rack long done)
  // (B-28: mk2, the two-shot under "Second, befriend our neighbors", and hr2 gave their time to the cutaways)
  ...seen.cams,
  gl2: s1G(SH.gl2 + .4, SH.gl2),
  // std: the standard set down and the pins turned, the set-downs' lens on the standard and the pins (Galen's hands, the standard, both faces)
  std: handLens(SH.std + .1, SH.std, () => [P(-1.6, TOP + .05, 9.93), P(STD[0], TOP + .05, STD[1]), stdTop()]),
  hal1: s1H(SH.hal1 + .5, SH.hal1, { rack: .3 }),
  hal1b: s1H(SH.hal1b + .3, SH.hal1b),   // (B-33: back on him from the hall, hal1's framing)
  // (B-34 parity: CROWD C1's lens travels over the riders and overtakes them; clip 1's over-the-mass, set 6 m to the right off the hut's roof, 3 m higher, gaining 4.5 m/s on them)
  raid: (t, k) => { const c = FL.shots.raidOver.cam(r1(t), k), f = c.look.clone().sub(c.pos).setY(0).normalize(), r = new T.Vector3().crossVectors(f, new T.Vector3(0, 1, 0)), d = f.multiplyScalar(4.5 * (t - SH.raid)).addScaledVector(r, 6);
    return { ...c, pos: c.pos.clone().add(d).add(new T.Vector3(0, 3, 0)), look: c.look.clone().add(d) }; },                        // (B-33: clip 1's own lens for it, CROWD C1's over-the-mass)
  hal2: s1H(E.LEAN + .8, SH.hal2, { side: -20 }),   // (framed on his lean, from nearer the front: from frontLeft his leaning head went behind Galen's)
  tbl1: setLens(0, SH.tbl1),
  std2: handLens(SH.std2 + .1, SH.std2, () => [P(STD[0], TOP + .05, STD[1]), stdTop(), EMP[0].clone()]),   // (B-33: under "Honor the Emperor", the Emperor's standard on the map, std's lens)
  hr1: s1H(SH.hr1 + .4, SH.hr1),
  tbl2: setLens(1, SH.tbl2),
  tbl3: setLens(2, SH.tbl3),
  // (B-34 parity: gt and hg were held 6.2 and 5.7 s where S1's is 2.6: each is two S1 shots, the focus pulled to the one who speaks or acts next; hg ends on Haldor's slow grin, the pull 4 frames before it)
  gt: s1G(SH.gt + .5, SH.gt),
  gh: s1H(SH.gh + .5, SH.gh),
  gt2: s1G(SH.gt2 + .4, SH.gt2, { size: 1.5 }),
  hg: s1H(E.GRIN + 1, SH.hg, { size: 1.55, rack: .1 }),
};
const NEAR = { wide: .5, std: .3, tbl1: .3, tbl2: .3, tbl3: .3, ...seen.near };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
const SUBJ = { wide: [haldor, galen], gl1: [galen], gl1b: [galen], gl2: [galen], std: [haldor, galen], hal1: [haldor], hal1b: [haldor], raid: [FC.run0, FC.run1, FC.run2], hal2: [haldor], tbl1: [haldor, galen], std2: [haldor, galen], hr1: [haldor], tbl2: [haldor, galen], tbl3: [haldor, galen], gt: [galen], gh: [haldor], gt2: [galen], hg: [haldor], ...seen.subj };
const CLOSE = ['gl1', 'gl1b', 'gl2', 'hal1', 'hal1b', 'hal2', 'hr1', 'gt', 'gh', 'gt2', 'hg'];
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const rig = createLookRig(stage, { default: 'natural' });
// (B-28: the cutaways outdoors by the day's sun alone, as clip 26's parade square (exposure .92); the Emperor's hall by its own door and torches, as clip 1's)
const lookOf = sh => sh.scene === 'war' ? { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: .85 }
  : sh.scene === 'hall' ? { name: 'natural', subject: SUBJ[sh.name], sources: sets.hallSources }
  : sh.scene === 'raid' ? { name: 'natural', subject: SUBJ[sh.name] }   // (B-33: as clip 1 lights its flashes)
  : sh.scene === 'treasury' ? { name: 'natural', time: 'day', sun: SUN, sources: [], close: false, exposure: 1.05 }   // (indoors by its small high windows)
  : { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], close: false, exposure: .92 };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: lookOf(sh) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound(seen.marks);
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2222, ...MIX, ...opts });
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
  debug: { stage, sets, haldor, galen, msg, helmet, bodies, pG, pH, seen, hand: handOf, poseAt: t => directors.war(t) } });
