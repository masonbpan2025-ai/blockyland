import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, framedShot, twoSharp, truck } from '../../../cineShots.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_BRUISE_FADED } from './faceMarks.js';
import { mixClip } from './sound.js';
import { layHelmet } from './clip21/helmet.js';
import { makeSets, TABLE, TOP, HUDDLE, F } from './clip21/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS } from './clip21/timeline.js';
import { MIX, makeSound } from './clip21/sound.js';
import { routCast, routFlashes, FLASH_KEY } from './flashes/routs.js';
import { createPockets, windowsOf, checkWindows, gapBetween } from '../../../cinePocket.js';
import { raisePlaces, placeBox } from '../pockets.js';
import { PLACES } from '../../../brokenSetsGemini4.js';
import { PLACES2 } from '../sets.js';
import { realmsCast, realmShots, REALM_SHOTS, FLASHES } from './clip21/realms.js';
import { memoriesCast, memoryShots, memoriesEdit, MEMORY_LAND, keepRoad } from './clip21/memories.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 21 (IV.4, "how do we lead this broken world?"), the speed process, 2026-12-11 (clips/INVENTIONS.md I21-1..). The war room as clip 10 builds it (imported, not rebuilt). Haldor stands bare-headed (his golden helmet, the whole group
// with its relief and brim pieces, lies on the table's corner, set down before the clip) beside Galen at the table's north rim, both facing the map; a messenger with a scroll walks in at the north door behind them. On "Tell me--how do we
// actually lead this broken world?" Haldor's left hand takes the wooden pointer off the table and holds it out; Galen's right hand takes it (arm-gestures pickUp, give, take; the pointer is in a fist the whole way and is set in the
// world at the fist each frame). In ga-pitch1 Galen's left hand sets the three markers down on the map, Jin, Qin, Chu, each on its name with a clack on the frame it lands; his right hand points the pointer at the small pins huddled
// round the giants on "every neighbor unites". Faces: facial-acting S6 (humbled into amazed; crisp, with a small knowing look), S9 (the listener: Haldor's eyes on the markers as they land).
// (2026-12-15, the pocket kit: SKILL_CALLS rule 0c) the world also raises Jin, Qin and Chu's seats (episode 1's places) for the realms' flashes, and Kestrel with Goldport's west road
// for the two memories (clip21/realms.js, clip21/memories.js); each realm and Kestrel 1.5 km and more from Goldport (logged below)
const sets = await makeSets({ places: raisePlaces(['jin', 'qin', 'chu']), edit: memoriesEdit, land: MEMORY_LAND });
keepRoad(sets.stage);
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, exp } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerpV = (a, b, k) => a.clone().lerp(b, k);

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' })]);
const msg = await copy('courier0', () => EC.courier(1), 'messenger');
for (const f of [haldor, galen, msg]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop']) if (f.props?.[k]) f.props[k].visible = false;   // (no swords at the table: B-02)
// Haldor's helmet (clip 10's way): the whole group (relief, brim and crest pieces with it) off his head into the scene, and set down on the table's corner as a still prop
const helmet = haldor.props.helmet; layHelmet(helmet, scene, P, TOP);
const skin = skinMarks(haldor); skin.show(HALDOR_BRUISE_FADED);
const RC = await routCast();   // (B-28: the two routs' flashes, shared with clip 18)
const GC = await realmsCast();     // (the pocket kit: George and Tusker of Jin, Ignis of Qin, Vira of Chu crowned and her two)
const MC = await memoriesCast();   // (Haldor as he was at Kestrel, helmeted; the three envoys in their realms' colours)
const cast = [haldor, galen, msg, ...RC.list, ...GC.list, ...MC.list];
const LABELS = [];   // (2026-12-16, the coordinator: the realms' caption "Jin · Qin · Chu, the giant realms" is gone from here: clip 20 now shows the three rulers first, under Galen's "every realm under heaven will know Qi is faithless", with the caption "Jin · Qin · Chu" (STORY_CONSISTENCY rule 16: a caption on first sight); CONTINUITY section 7 row 21 fJin: moved to clip 20)
const story = { id: 'broken-blocks-2-clip21', subsEndAtCut: true, title: '临淄', englishTitle: 'How do we lead this broken world?', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.mk + 1, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
// (B-28, OPPS-clip21 row 1: CAMERA_SHOTS S12's flash montage, cameraShotsStory.js:74-77, two flashes of 9 frames under "Two wars burned our gold": Longspoon's rout and the gallop back to the gate; made once in
//  clips/flashes/routs.js, which clip 18 shares)
const FL = routFlashes({ cast: RC, scene, act, place: at, at: { rout: SH.fR, gate: SH.fG } });
// (2026-12-15, the pocket kit) the clip's pockets: the three realms (each flash 9 frames, on its name) and Chu again on "ignore the Emperor"; Kestrel and the gate for the two memories.
// pk.sync(t) first on every frame shows the pocket of t's window and hides the rest; pk.light gives each its own light, the war room's again at the cut back
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const POCKET = { ...REALM_SHOTS, deeds: 'kestrel', envoys: 'gate' };
const PWIN = windowsOf(SHOTS, POCKET).map(w => ({ ...w, flash: FLASHES.includes(w.name) }));
const pk = createPockets({ windows: PWIN });
const GI = await realmShots({ pk, stage, scene, act, sets, cast: GC, S: SH, fps: FPS, sun: SUN });
const MEM = memoryShots({ pk, scene, act, sets, cast: MC, S: SH, end: SH.gl, sun: SUN });
{ // the kit's checks, logged: every window's edges are cuts and each flash is 9 frames; each pocket 1.5 km and more from Goldport
  const bad = checkWindows(PWIN, [...SHOTS.map(s => s.at), SHOTS.end], { fps: FPS }), gold = placeBox('goldport', PLACES2);
  const gaps = { ...Object.fromEntries(['jin', 'qin', 'chu'].map(r => [r, Math.round(gapBetween(placeBox(r, PLACES), gold))])), kestrel: Math.round(gapBetween(placeBox('kestrel', PLACES2), gold)) };
  console.info('pocket windows', JSON.stringify(PWIN.map(w => [w.name, w.pocket, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(bad), 'metres from Goldport', JSON.stringify(gaps), 'fits', JSON.stringify(GI.fits));
}
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const HUMBLE = A.addPose(REST, { lean: .07, spine: .06, headPitch: .12 });                    // Haldor's head and shoulders bowed to the map
const idle = { haldor: live(81, HUMBLE, .02), galen: live(82, REST, .012), msg: live(83, REST, .015) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };

// ================================================================== where they stand: the table's north rim (hall z 9.55), Haldor west of Galen, both facing south to the map
// (B-37, the user: "Galen and Haldor's bodies are too close to each other and their arms got into the other person's body") the two stood 1.0 m apart; Haldor's armour (pauldrons: arm edge .565 m from his middle) and Galen's
// robe (arms: .535) are 1.1 m wide with the arms hanging, so Haldor's left arm was inside Galen's right arm in EVERY frame of the clip, and the hand-over sank each arm into the other's body. Designed from the reach (the pointer passes fist to fist
// across the gap; each arm is at most 75% extended): Galen keeps his mark (his markers, his point), Haldor stands 1.65 m west of him, the arm edges .5 m apart at rest (the rule's body-to-body distance at an end mark); at the hand-over the pointer lies across the gap, a fist at each end of .5 m of it.
// (the sweep, same round: the helmet lies on the table's corner, its south corner (x -3.22, z 9.88) and cheek guard right in front of Haldor's chest, which leans over the table; at z 9.55 his breastplate, bowed head and carrying arm were 7-20 cm inside it, so he stands .2 m back, z 9.35)
const HAL = W2(-3.65, 9.35), GAL = W2(-2.0, 9.55);
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
const wM = route([rt(0, -1.9, 4.1, { yaw: SOUTH }), rt(3.1, -1.9, 6.7), rt(3.5, -1.9, 6.7, { yaw: SOUTH }), rt(END, -1.9, 6.7, { yaw: SOUTH })], { leg: msg });
const CARRY = [.02, -.5, .5], CARRY_G = [.1, -.34, .5];
// (B-37, the sweep: the helmet lies at the table's corner right in front of Haldor's new mark (its relief x -3.75..-2.95, z 9.88..10.7, up to y 7.56), so his left hand carries the pointer OUT to the east of it, above the table top, not low in front of him)
const CARRY_H = [.5, -.2, .3];   // (and a little higher than a first try's -.3, so the rod's tip, which slopes down .12 per metre, is on the map and not 10 cm under it)
const pM = G.perform(msg); G.hold(pM, 0, 'R', { arm: CARRY });                                    // the scroll carried in his right fist
const pH = G.perform(haldor), pG = G.perform(galen);
// ---- the pointer: Haldor's left hand takes it off the table's rim (it lies along x at z 9.95, its butt west), carries it, holds it out; Galen's right hand takes it
// (B-37) the hand-over, measured from the rig (arm reach 0.83 m): the pointer goes across the gap, its butt in Haldor's left fist and Galen's right fist .5 m further along it, pointing east and a little forward (DIR_X); both arms reach FORWARD,
// roughly parallel and .5 m apart at the fists, so neither arm crosses the other's body (the old one, fists .3 m apart along a forward pointer, put the two forearms across each other); Haldor's fist .11 m east of his shoulder, Galen's .17 m west of his
const DIR_X = V(.97, -.05, .25).normalize(), SEP = .5;
const PICK_AT = P(-2.85, TOP + .03, 9.95), HAND_PT = P(-2.9, 7.3, 9.9), GRIP = DIR_X.clone().multiplyScalar(SEP);      // (B-37: all east of the helmet's near corner (x -3.2 at z 9.95; its relief reaches x -2.95 only at z 10.4), the fist .1 m clear of it; the pointer lies with its butt at x -3.0)
const mPick = pH.add(E.PICK, G.pickUp(haldor, { side: 'L', at: PICK_AT, carry: CARRY_H, lean: .1, reach: 14, wait: 5 }));
G.hold(pH, E.PICK + 36 / FPS, 'L', { arm: CARRY_H });
const mGive = pH.add(E.GIVE, G.give(haldor, { side: 'L', to: HAND_PT, from: { arm: CARRY_H }, wait: 20, lean: .06, look: () => headOf(galen), lookAmt: .6 }));
const mTake = pG.add(E.TAKE, G.take(galen, { side: 'R', at: HAND_PT, off: [GRIP.x, GRIP.y, GRIP.z], carry: CARRY_G, wait: 5, lean: .04, look: () => headOf(haldor) }));
G.hold(pG, E.TAKE + 32 / FPS, 'R', { arm: CARRY_G });
// ---- Galen's left hand: to his belt for the markers, then over each spot and down on it on the frame the marker lands; Jin, Qin, Chu in a row along the map's north half (hall x, z)
const SPOT = [[-1.5, 10.3], [-2.05, 10.5], [-2.6, 10.3]];
const spotP = i => P(SPOT[i][0], TOP + .06, SPOT[i][1]), MOFF = V(.2, 0, .2),                                                          // the fist holds a block by its north-west end: the block's middle is this far south-east of the fist, at one size the whole way
  hover = i => P(SPOT[i][0] - MOFF.x, TOP + .26, SPOT[i][1] - MOFF.z), landKey = i => P(SPOT[i][0] - MOFF.x, TOP + .12, SPOT[i][1] - MOFF.z);
const T_L = [E.JIN, E.QIN, E.CHU], T0L = E.LEFT, LEND = E.CHU + 1.1;
// (B-21) the arm-gestures kit's calls (ARM_ACTING S5, armActingMoves.js:116-119): G.pickUp takes the three markers out of his belt in one hand at E.LEFT, then three G.putDown
// chained (the first two end on the map, `rest: false`; the next starts from where the hand is), each `down` mark on its clack frame (670, 695, 716); the last goes back to rest
const beltL = () => { galen.updateMatrixWorld(true); return galen.legL.localToWorld(V(-.1, .06, -.1)); };
const mBelt = pG.add(T0L, G.pickUp(galen, { side: 'L', at: beltL, carry: [.05, -.42, .45], lean: .04, reach: 12, wait: 3 }));
const mDown = T_L.map((tl, i) => pG.add(tl - 15 / FPS, G.putDown(galen, { side: 'L', at: landKey(i), from: i ? { world: landKey(i - 1) } : { arm: [.05, -.42, .45] }, lean: .1 + .02 * i, rest: i === 2 })));
mDown.forEach((m, i) => { if (Math.abs(m.down - T_L[i]) > 1e-3) console.warn('clip21: marker', i, 'lands at', m.down, 'not on its clack', T_L[i]); });
// ---- Galen's right hand points the pointer at the pins huddled round the giants (the tip on them), and back to the carry
const PIN_T = P(-1.85, TOP + .1, 10.95), PDIR = V(.22, -.34, .91).normalize(), PLEN = .8;          // the tip's mark, the rod's line to it, how far the tip is from his fist
const PHAND = PIN_T.clone().addScaledVector(PDIR, -PLEN);
// (B-21) G.point (ARM_ACTING S1, armActingMoves.js:100-101: Ilsa's call, extend .72: a thing within reach is pointed at on a bent arm), held 46 frames, at the pins; the rod in his fist
// is laid along the line from his fist to them (ptrAt), so its tip is over the pins while the arm is out
// (chained as the kit says, cineGesture.js:360: the arm goes from the carry into the point and back to the carry, so neither end is { rest }: the pointer stays in his fist)
const gPoint = G.point(galen, { side: 'R', at: PIN_T, extend: .72, hold: 46, lean: .08 });
gPoint.R[0] = { f: 0, arm: CARRY_G }; { const k = gPoint.R.at(-1); gPoint.R[gPoint.R.length - 1] = { f: k.f, arm: CARRY_G, ease: 'inout', bow: .06, poleLead: 2 }; }
const mPt = pG.add(E.POINT, gPoint);
G.hold(pG, mPt.end + 2 / FPS, 'R', { arm: CARRY_G });

// ================================================================== bodies, props
const wHf = { x: HAL.x, z: HAL.z, yaw: SOUTH, y: F }, wGf = { x: GAL.x, z: GAL.z, yaw: SOUTH, y: F };
const fwdOf = f => V(-sin(f.rotation.y), 0, -cos(f.rotation.y));
function bodies(t) {
  act(haldor, wHf, t, pH.pose(t, wHf, { ...idle.haldor(t), y: F }));
  act(galen, wGf, t, pG.pose(t, wGf, { ...idle.galen(t), y: F }));
  const w = wM(t), qm = { ...idle.msg(t), y: F }; act(msg, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, pM.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, qm));
  sets.northDoor.set(1.75);
  skin.show(HALDOR_BRUISE_FADED);
  thingsAt(t);
}
const TABLE_C = P(-2.5, TOP + .014, 9.95), TABLE_D = V(1, 0, 0);      // (B-37: .3 m west of where it was, no further: its butt at x -3.0 is .2 m from the helmet's south corner (x -3.22, z 9.88) and the cheek guard's edge)
const GRIP_H = .15, GRIP_G0 = GRIP_H + SEP, GRIP_G1 = .2;            // how far the fist is from the butt: Haldor's, Galen's as he takes it (SEP further along), and after he has slid his hand down to the butt (B-37: over .9 s)
function ptrAt(t) {
  const p = sets.ptr, up = V(0, 1, 0);
  const dirH = fwdOf(haldor).add(V(0, -.12, 0)).normalize(), dirG = fwdOf(galen).multiplyScalar(.92).add(V(0, -.12, 0)).normalize();
  let c, d;
  if (t < mPick.grab) { c = TABLE_C.clone(); d = TABLE_D.clone(); }
  else if (t < mGive.taken) { d = lerpV(lerpV(TABLE_D, dirH, sm(mPick.grab, mPick.grab + .6, t)), DIR_X, sm(E.GIVE, E.GIVE + .37, t)).normalize(); c = handOf(haldor, 'L').addScaledVector(d, .5 - GRIP_H); }
  else {
    const gp = GRIP_G0 + (GRIP_G1 - GRIP_G0) * sm(mGive.taken + .12, mGive.taken + 1.0, t);
    const kPt = sm(E.POINT, mPt.out, t) * (1 - sm(mPt.back, mPt.end, t)), fist = handOf(galen, 'R'), aim = PIN_T.clone().sub(fist).normalize();
    d = lerpV(lerpV(DIR_X, dirG, sm(mGive.taken, mGive.taken + .6, t)), aim, kPt).normalize();
    // (B-37, the coordinator: "rest it on the map, 0-1 cm, never under") in the carry the rod is tilted about his fist so its tip lies on the map (the tip's centre 2.2 cm over the top: its cap, 3 cm square, then rests on the map's face, 4 mm over the top), and never lower than that: it was up to 7 cm under the top
    const tipLen = 1 - gp, restD = () => { const dy = Math.max(-.6, Math.min(.6, (TOP + .022 - fist.y) / tipLen)), h = Math.hypot(d.x, d.z) || 1, s = Math.sqrt(1 - dy * dy) / h; return V(d.x * s, dy, d.z * s); };
    d = lerpV(d, restD(), sm(mGive.taken + .6, mGive.taken + 1.6, t) * (1 - kPt)).normalize();
    if (fist.y + d.y * tipLen < TOP + .022) d = restD();
    c = fist.addScaledVector(d, .5 - gp);
  }
  p.position.copy(c); p.quaternion.setFromUnitVectors(V(0, 0, 1), d); void up;
  p.userData.heldBy = t < mPick.grab ? null : t < mGive.taken ? { fig: haldor, hand: 'L' } : { fig: galen, hand: 'R' };   // (B-37: says whose fist it is in, so the scout's GRIP measures it: the line above lays it through that fist every frame)
}
const marks = sets.markers, MSPOT = [0, 1, 2].map(spotP), MSPOT0 = MSPOT;
function markersAt(t) {
  marks.forEach((m, i) => {
    m.rotation.y = [.3, -.2, .5][i]; m.scale.setScalar(1);
    if (t < mBelt.grab) { m.visible = false; return; }                                  // (B-21) the three come out of the belt together, in the one fist, at one size
    m.visible = true;
    const down = T_L.filter(x => t >= x).length;
    if (t < T_L[i]) { const h = handOf(galen, 'L'), k = i - down; m.position.set(h.x + MOFF.x - .03 * k, h.y - .04 + .075 * k, h.z + MOFF.z - .02 * k); }
    else m.position.copy(MSPOT[i]);
  });
}
const SCROLL_Q = new T.Quaternion();
function thingsAt(t) {
  ptrAt(t); markersAt(t);
  const h = handOf(msg, 'R'); sets.scroll.position.copy(h); SCROLL_Q.setFromEuler(new T.Euler(0, msg.rotation.y, 0)); sets.scroll.quaternion.copy(SCROLL_Q);
}

// ================================================================== faces (facial-acting S6: humbled into amazed; crisp with a small knowing look. S9: the listener's eyes on what is said and shown)
const actors = { haldor, galen, messenger: msg, ...Object.fromEntries(GC.list.map(f => [f.name, f])), haldorK: MC.haldorK };
const toHal = () => headOf(haldor), toGal = () => headOf(galen), toMap = () => P(-2.0, TOP, 10.8), toPins = () => P(HUDDLE.qi[0], TOP + .15, HUDDLE.qi[1]);
const toMk = i => () => spotP(i).clone().add(V(0, .08, 0));
const GA = E.GA, HA = E.HA;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'grief', galen: 'calm', messenger: 'neutral', ...GI.opening, ...MEM.opening },
  beats: [
    { who: 'haldor', t: .2, emotion: 'grief', amount: .35, look: toMap },
    { who: 'haldor', t: HA + 3.9, emotion: 'grief', amount: .5, look: toMap },
    { who: 'haldor', t: HA + 7.2, emotion: 'surprise', amount: .55, look: toPins },
    { who: 'haldor', t: HA + 10.4, emotion: 'smile', amount: .35, look: toGal },
    { who: 'haldor', t: HA + 13.3, emotion: 'resolve', amount: .55, look: toGal },
    { who: 'haldor', t: HA + 16.4, emotion: 'listening', amount: .6, look: toGal },
    { who: 'haldor', t: GA, emotion: 'surprise', amount: .35, look: toMk(0) },
    { who: 'haldor', t: T_L[0] - .1, emotion: 'surprise', amount: .5, look: toMk(0) },
    { who: 'haldor', t: T_L[1] - .1, emotion: 'surprise', amount: .55, look: toMk(1) },
    { who: 'haldor', t: T_L[2] - .1, emotion: 'surprise', amount: .65, look: toMk(2) },
    { who: 'haldor', t: GA + 4.0, emotion: 'listening', amount: .6, look: toGal },
    { who: 'haldor', t: GA + 8.3, emotion: 'doubt', amount: .4, look: toMap },
    { who: 'haldor', t: GA + 11.9, emotion: 'surprise', amount: .5, look: toPins },
    { who: 'haldor', t: GA + 13.8, emotion: 'resolve', amount: .5, look: toGal },
    { who: 'galen', t: .2, emotion: 'calm', amount: .4, look: toHal },
    { who: 'galen', t: HA + 7.4, emotion: 'listening', amount: .5, look: toHal },
    { who: 'galen', t: HA + 10.5, emotion: 'smile', amount: .22, look: toHal },
    { who: 'galen', t: HA + 16.3, emotion: 'resolve', amount: .45, look: toHal },
    { who: 'galen', t: GA - .4, emotion: 'resolve', amount: .55, look: toMk(0) },
    { who: 'galen', t: GA + 3.2, emotion: 'resolve', amount: .65, look: toHal },
    { who: 'galen', t: GA + 5.2, emotion: 'smile', amount: .2, look: toHal },
    { who: 'galen', t: GA + 11.8, emotion: 'resolve', amount: .6, look: toPins },
    { who: 'galen', t: GA + 13.6, emotion: 'calm', amount: .5, look: toHal },
    { who: 'messenger', t: 0, emotion: 'neutral', amount: .4, look: toHal },
    ...GI.beats, ...MEM.beats,
  ],
  lines: [{ ...LINES[0], to: 'galen', emotion: 'grief', amount: .45, after: 'resolve' }, { ...LINES[1], to: 'haldor', emotion: 'resolve', amount: .6, after: 'calm' }] });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, GI.faces[s.name] ?? MEM.faces[s.name] ?? ['haldor', 'galen', 'messenger']]));
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// (the kit: pk.sync(t) shows the pocket of t's window and hides the others, every frame; a realm's shot poses its people and its host, a memory its own)
const directors = { war: t => { const n = shotAt(t).name, f = n === 'fR' ? FL.rout : n === 'fG' ? FL.gate : null; FL.offAll(); pk.sync(t); if (f) { f.pose(t); return; }
  if (REALM_SHOTS[n]) { GI.pose(n, t); applyFaces(t, FACES[n]); return; }
  if (MEM.pose(n, t)) { applyFaces(t, FACES[n]); return; }
  bodies(t); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (a move on every hold; focus on the face; fixed where the shot is the room)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.0) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const faceCam = (fig, t0, o, from, fstop = 2.8, rate = .03) => { let c = null; return (t, k) => { if (!c) { bodies(t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); bodies(t); } return c(t, k); }; };
// (B-21, the skills fix: every lens is the camera kit's; SKILL_CALLS rule 2) frameFor / framedShot (cameraShotsFilm.js:326-379) from the sides the clip's lenses stood on (`facing` turns each frame
// toward the old lens); every hold moves at the CAMERA test's rates (a close-up 8% a second, :379; a two-shot 9%); the focus on the eyes (eyePoint) by twoSharp on two pairs of eyes
// (cameraShotsFight.js:210) or Camera.fewSharp (crowdShotsFilm.js:320-346)
const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
const few = (cam, figs, o) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(eyesOf), o);
const two = cam => twoSharp(cam, () => eyesOf(haldor), () => eyesOf(galen));
const endOf = name => { const i = SHOTS.findIndex(s => s.name === name); return SHOTS[i + 1]?.at ?? END; };
const grow = (name, subj, o, rate = .08, t0 = SH[name], t1 = endOf(name)) => framedShot({ pose: t => bodies(t), subject: subj, ease: false, keys: [{ t: t0, ...o }, { t: t1, ...o, size: o.size * (1 + rate * (t1 - t0)) }] });
const face1 = (name, fig, o, behind = 5) => few(grow(name, fig, { ...shotKind('closeUp'), tilt: 0, ...o }), [fig], { behind });
const from = (lens, mid) => { const a = W2(...mid), b = W2(...lens); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); };     // the facing that puts a frame's lens on the old lens's side (hall x, z)
const PAIR_C = [-2.825, 9.45];      // (B-37: the middle of the two marks, (-3.65, 9.35) and (-2.0, 9.55))
const CAMS = {
  // wide: the room and the two at the table, from the old lens's corner (south-west, high: the map between them and us); the crane's slow rise of CAMERA's `crowd` (.45 m/s is a company's; here .2)
  wide: few(truck(framedShot({ pose: t => bodies(t), subject: [haldor, galen, msg], keys: [{ t: SH.wide, ...shotKind('crowdHold'), size: .5, facing: from([-5.4, 14.8], PAIR_C), height: 2.2, fov: 52 }, { t: SH.hal, ...shotKind('crowdHold'), size: .56, facing: from([-5.0, 14.6], PAIR_C), height: 2.0, fov: 52 }] }), { from: SH.wide, up: .2, along: .1, pan: 0 }), [haldor, galen],   /* (parity round: the crowd test's crane, truck up and along, at a room's .2 m/s) */ { behind: 6 }),
  hal: face1('hal', haldor, { size: 1.6, side: 'frontLeft', height: 'chest', x: -.32 }),
  gl: face1('gl', galen, { size: 1.5, side: 'frontRight', height: 'chest', headroom: .2 }),
  hal2: face1('hal2', haldor, { size: 1.4, side: 'frontLeft', height: 'chest', x: -.32 }),
  // pass / mk / pt: the two at the table from across the map (south: the old lenses' side), both heads inside (frameFor's head box, headroom), growing 9% a second, both pairs of eyes sharp;
  // mk and pt hold the markers' spots and the pins inside the frame (also); each lens at the old one's height over the floor (2.0, 2.7, 2.3 m), looking down onto the map
  pass: two(grow('pass', [haldor, galen], { ...shotKind('twoShot'), size: 1.1, facing: from([-1.4, 12.3], PAIR_C), height: 2.0, headroom: .14, also: [P(-2.65, TOP, 9.95)] }, .09)),
  mk: two(grow('mk', [haldor, galen], { ...shotKind('twoShot'), size: .62, facing: from([.4, 12.8], PAIR_C), height: 2.7, tilt: 0, headroom: .14, also: MSPOT0 }, .09, SH.mk, SH.ga1)),   // (the same lens on through the three flashes: mk2..mk4)
  ga1: face1('ga1', galen, { size: 1.5, side: 'frontRight', height: 'chest', headroom: .2 }),
  hl: face1('hl', haldor, { size: 1.4, side: 'frontLeft', height: 'chest', x: -.32 }),
  // (pt from the south-east, not the south: the rod points south at the pins, so from the south it came straight at the lens and could not be seen)
  pt: two(grow('pt', [haldor, galen], { ...shotKind('twoShot'), size: .62, facing: from([1.2, 11.6], PAIR_C), height: 2.3, headroom: .14, also: [PIN_T] }, .09)),
};
CAMS.wide2 = CAMS.wide;   // (B-28: the same crane, on through the flashes)
CAMS.fR = t => FL.rout.cam(t); CAMS.fG = t => FL.gate.cam(t);
CAMS.mk2 = CAMS.mk3 = CAMS.mk4 = CAMS.mk;
Object.assign(CAMS, GI.cams, MEM.cams);
const NEAR = { fR: .3, fG: .3, fJin: .3, fQin: .3, fChu: .3, chuKing: 1.4, mk2: .4, mk3: .4, mk4: .4, deeds: .3, envoys: .6, wide2: .5, wide: .5, hal: .3, gl: .3, hal2: .3, pass: .4, mk: .4, ga1: .3, hl: .3, pt: .4 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .4; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
const SUBJ = { fR: () => FL.rout.subject()[0], fG: () => FL.gate.subject()[0], fJin: GI.subject('fJin'), fQin: GI.subject('fQin'), fChu: GI.subject('fChu'), chuKing: GI.subject('chuKing'), deeds: MEM.subject('deeds'), envoys: MEM.subject('envoys'), mk2: [haldor, galen], mk3: [haldor, galen], mk4: [haldor, galen], wide2: [haldor, galen], wide: [haldor, galen], hal: [haldor], gl: [galen], hal2: [haldor], pass: [haldor, galen], mk: [haldor, galen], ga1: [galen], hl: [haldor], pt: [haldor, galen] };
const CLOSE = ['hal', 'gl', 'hal2', 'ga1', 'hl'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: REALM_SHOTS[sh.name] ? GI.look(sh.name, { subject: SUBJ[sh.name] }) : MEM.faces[sh.name] ? MEM.look(sh.name, { subject: SUBJ[sh.name] }) : { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: .85 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2121, ...MIX, ...opts });
await director.mount({ shots: litShots, light: pk.light((site, t) => sets.light(site, t, FLASH_KEY[shotAt(t).name] ?? 'e2War')), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 17's): a figure's box, shrunk by an eighth, must hold no solid block's centre (the desk, the chests, the walls)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DANDELION', 'POPPY', 'FERN', 'DEAD_BUSH'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit && !(a === MC.haldorK && t >= MEM.PUT - .3 && t <= MEM.T_DOWN + .2)) found.push([a.name, 'a block', t, hit]); }   // (the one allowance, clip 20's: his reaching arm's box meets the altar's edge as he lays the deeds on it)
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, galen, msg, helmet, bodies, mPick, mGive, mTake, mPt, hand: handOf, poseAt: t => directors.war(t), pk, GI, MEM, GC, MC } });
