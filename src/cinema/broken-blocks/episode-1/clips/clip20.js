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
import { createMount, createRideBeast, createRideHorse, getOn, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { FROG_TONGUE } from '../../../../frogBehavior.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip20/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip20/timeline.js';
import { MIX, makeSound } from './clip20/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 20 (VIII.5-VIII.7, "The Eastern Keep"), the speed process, 2026-12-09. Every moment is its skill's: the lenses camera-shots' (frameFor and shotKind('closeUp'), twoSharp,
// fewSharp, a pushIn on every hold), the faces facial-acting's (faceScript), the bodies body-acting's (route walks, a living idle, the herald's hunch under the beams, a seated pose that
// settles), the arms arm-gestures' (G3 a point at a far thing, G7 a thing handed over, G11 a thing tossed, the carry of a read scroll), the messengers horse-riding's (a soldier's quick
// vault onto the saddle and away), the frog's tongue the game's (FROG_TONGUE: 0.35 s), the Legion army-rush-battle's ranks given an order.
const sets = await makeSets();
const { stage, scene, at, groundOf, HALL } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b), lerp = (a, b, k) => a + (b - a) * k;
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;
const G_ = { keep: groundOf('eastPalace'), chu: groundOf('chu'), qi: groundOf('qi'), yan: groundOf('yan'), jin: groundOf('jin'), qin: groundOf('qin') };
const AT = { keep: at('eastPalace'), chu: at('chu'), qi: at('qi'), yan: at('yan'), jin: at('jin'), qin: at('qin') };
const P = (place, x, y, z) => V(...AT[place](x, y, z));
const W2 = (place, x, z) => { const [wx, , wz] = AT[place](x, 0, z); return [wx, wz]; };
const M = (place, x, z, yaw, y = null) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W2(place, x, z)), yaw, y: y ?? G_[place](x, z) });
const F = HALL.floor, DAIS = HALL.dais;

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [ilian, herald, scribe1, scribe2, msg1, msg2, vira, florin, aaron, george, tusker, captain, wei, zhao, han] = await Promise.all([
  fig('emperorIlian', 'ilian'), fig('herald', 'herald'), fig('courtier', 'scribe1'), fig('courtier', 'scribe2', 2), fig('guardSword', 'msg1'), fig('guardSword', 'msg2'),
  fig('vira', 'vira'), fig('florin', 'florin'), fig('aaron', 'aaron'), fig('george', 'george'), fig('tusker', 'tusker'), fig('qinCrossbow', 'captain'),
  fig('jinWarden', 'wei'), fig('jinZhaoRider', 'zhao'), fig('jinHanSmith', 'han'),
]);
for (const f of [msg1, msg2]) for (const o of Object.values(f.props)) if (o) o.visible = false; // (the messengers carry only the scroll)
K.robeWalking(vira);
// the captain's sword: his crossbow put down, a sword in his right hand
for (const o of Object.values(captain.props)) if (o?.parent === captain.handR || o?.parent === captain.handL) o.visible = false;
const sword = await createMinecraftSword(captain.handR, 'iron_sword', { length: 1.0, depth: .07, metalness: .3, roughness: .5 });
const cast = [ilian, herald, scribe1, scribe2, msg1, msg2, vira, florin, aaron, george, tusker, captain, wei, zhao, han];
const story = { id: 'broken-blocks-1-clip20', title: '东都', englishTitle: 'The Eastern Keep', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.summon + 1.8, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q); // (the director reads a body's height from its pose keys)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(50 + i, REST, f === captain ? .02 : .05)]));
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const chestOf = f => { f.updateMatrixWorld(true); return f.torso ? f.torso.localToWorld(V(0, .1, 0)) : headOf(f).add(V(0, -.5, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = { arm: [.02, -.5, .5] };
const mixPose = (a, b, k, keys = ['lean', 'spine', 'headPitch', 'twist', 'tilt', 'headRoll', 'headYaw']) => Object.fromEntries(keys.filter(n => b[n] !== undefined || a[n] !== undefined).map(n => [n, lerp(a[n] ?? 0, b[n] ?? 0, k)]));

// ================================================================== the scroll (one per messenger, one for each lord)
const scrolls = Array.from({ length: 8 }, () => sets.makeScroll());
const [scM1, scM2, scVira, scFlorin, scAaron, scGeorge, scTusker] = scrolls;
const inHand = (sc, f, side = 'R') => { sc.visible = true; sc.position.copy(handOf(f, side)); sc.rotation.set(0, f.rotation.y, 1.2); };

// ================================================================== VIII.5 the hall: the herald walks in upright through the big door (B-59: no beams); Ilian sits on the plain throne and settles
const HR = route(timed(.1, S.hall2 + .2, [[68, -32.2], [68, -34.2], [67.4, -35.0], [67.2, -35.6]].map(p => W2('keep', ...p))), { leg: herald });
const HERALD_STAND = M('keep', 67.2, -35.6, yawTo([67.2, -35.6], [68.5, -37.4]), F);
function heraldAct(t) {
  if (t <= S.hall2 + .2) { const w = HR(t); act(herald, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, idle.herald(t)); }
  else act(herald, HERALD_STAND, t, idle.herald(t));
}
const SEAT = M('keep', 68.5, -37.5, SOUTH, DAIS);
function ilianSeated(t) {
  const settle = ease(E.SETTLE - .3, E.SETTLE + .5, t), q = idle.ilian(t);
  act(ilian, SEAT, t, { ...q, sit: true, seat: DAIS + .5, lean: lerp(.0, .08, settle) - .05 * (1 - settle) * 0, spine: .04, headPitch: lerp(-.02, .05, settle) + (q.headPitch ?? 0) * .3, y: DAIS });
}
const IL_STAND = M('keep', 68.5, -36.3, SOUTH, F), DOOR = () => P('keep', 68, F + 1.3, -32.6);
const pI = G.perform(ilian); pI.add(E.POINT, G.point(ilian, { side: 'L', at: DOOR(), hold: 34, turn: -.06 }));
function ilianStands(t) { act(ilian, IL_STAND, t, pI.pose(t, IL_STAND, { ...idle.ilian(t), y: IL_STAND.y })); }
const SC1 = M('keep', 66.4, -36.25, yawTo([66.4, -36.25], [66.8, -35.0]), F), SC2 = M('keep', 70.6, -36.25, yawTo([70.6, -36.25], [70.2, -35.0]), F), MS1 = M('keep', 66.8, -35.0, yawTo([66.8, -35.0], [66.4, -36.25]), F), MS2 = M('keep', 70.2, -35.0, yawTo([70.2, -35.0], [70.6, -36.25]), F);
const pSc1 = G.perform(scribe1), pSc2 = G.perform(scribe2), pM1 = G.perform(msg1), pM2 = G.perform(msg2);
const chestAt = (m, dy = 1.15) => () => V(m.x, m.y + dy, m.z);
G.hold(pSc1, S.hall1 + .1 + .1, 'R', CARRY); G.hold(pSc2, S.hall1 + .1, 'L', CARRY); // (the scribes stand with the scrolls ready in the carry)
const mg1 = pSc1.add(E.GIVE, G.give(scribe1, { side: 'R', to: () => handOf(msg1, 'R').lerp(handOf(scribe1, 'R'), .35) }));
const mt1 = pM1.add(E.GIVE + .05, G.take(msg1, { side: 'R', at: () => handOf(msg1, 'R').lerp(handOf(scribe1, 'R'), .5), off: [0, .0, .12] }));
const mg2 = pSc2.add(E.GIVE + .55, G.give(scribe2, { side: 'L', to: () => handOf(msg2, 'L').lerp(handOf(scribe2, 'L'), .35) }));
const mt2 = pM2.add(E.GIVE + .6, G.take(msg2, { side: 'L', at: () => handOf(msg2, 'L').lerp(handOf(scribe2, 'L'), .5), off: [0, .0, -.12] }));
function hallFigures(t, who) {
  const s = new Set(who);
  if (s.has('herald')) heraldAct(t);
  if (s.has('ilian-seated')) ilianSeated(t);
  if (s.has('ilian-stands')) ilianStands(t);
  if (s.has('scribes')) { act(scribe1, SC1, t, pSc1.pose(t, SC1, { ...idle.scribe1(t), y: SC1.y })); act(scribe2, SC2, t, pSc2.pose(t, SC2, { ...idle.scribe2(t), y: SC2.y })); }
  if (s.has('messengers')) { act(msg1, MS1, t, pM1.pose(t, MS1, { ...idle.msg1(t), y: MS1.y })); act(msg2, MS2, t, pM2.pose(t, MS2, { ...idle.msg2(t), y: MS2.y })); }
  // the scrolls: in the scribes' hands until they are taken, then the messengers'
  scM1.visible = scM2.visible = false;
  if (s.has('scribes')) {
    if (t < mg1.taken) inHand(scM1, scribe1, 'R'); else if (s.has('messengers')) inHand(scM1, msg1, 'R');
    if (t < mg2.taken) inHand(scM2, scribe2, 'L'); else if (s.has('messengers')) inHand(scM2, msg2, 'L');
  }
}

// ================================================================== VIII.6 the messengers run out, vault on and ride away (horse-riding: the soldier at war)
const horses = [createRideHorse({ name: 'msgHorse1', coat: 'chestnut' }), createRideHorse({ name: 'msgHorse2', coat: 'gray' })];
scene.add(...horses);
const ridePose = a => keys => { a.visible = true; poseFigure(a, { stride: 0, phase: 0, ...keys }); };
const HSPOT = [W2('keep', 67.4, -30.2), W2('keep', 68.8, -30.2)], KG = () => F;
const tFrom = E.RUN + .6, tVault = E.VAULT + .5;
const rideTracks = [[horses[0], msg1, HSPOT[0], 0], [horses[1], msg2, HSPOT[1], 1]].map(([beast, rider, [hx, hz], i]) => {
  const path = ridePath([[0, hx, hz, { stop: true }], [tVault + .05 * i, hx, hz, { stop: true }], [tVault + 2.6, hx + (i ? 1.0 : -1.0), hz + 12]], { horse: beast, groundAt: KG, yaw0: SOUTH });
  const on = getOn(beast, rider, path, { at: tVault + .1 * i, from: tFrom + .1 * i, quick: true, step: .66, groundAt: KG, back: 3.0, out: .32 });
  return { beast, rider, path, on, rig: createMount(beast, rider, ridePose(rider)) };
});
const RUN_PTS = [[66.8, -35.0, 67.4, -33.3], [70.2, -35.0, 68.8, -33.3]], WAYP = [[67.7, -34.6], [68.5, -34.6]];
const runR = [msg1, msg2].map((f, i) => route(timed(E.RUN, tFrom + .1 * i, [[RUN_PTS[i][0], RUN_PTS[i][1]], WAYP[i], [RUN_PTS[i][2], RUN_PTS[i][3]]].map(p => W2('keep', ...p))), { leg: f }));
function ride(t) {
  rideTracks.forEach((tr, i) => {
    const st = tr.path.at(t);
    if (t < tFrom + .1 * i) { // still in the hall: they run to the door
      tr.beast.visible = true; tr.beast.pose(st); const w = runR[i](t);
      act(tr.rider, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, { ...A.runStyle(w, {}), ...(i ? {} : {}) });
      return;
    }
    const mt = Math.max(t, tr.on.from), on = tr.on(mt);
    if (on) { tr.beast.pose(tr.on.horse(st, mt)); tr.rig.put(on); tr.on.finish(on); } else tr.rig.ride(st, { path: tr.path });
  });
  scM1.visible = scM2.visible = true; scM1.position.copy(handOf(msg1, 'R')); scM2.position.copy(handOf(msg2, 'L'));
  scM1.rotation.set(0, msg1.rotation.y, 1.2); scM2.rotation.set(0, msg2.rotation.y, 1.2);
}
const rideKeep = t => { horses.forEach(h => { h.visible = true; }); ride(t); };

// ================================================================== VIII.7 Chu: Vira reads and tosses her summons to her frog; its tongue takes it (the game's FROG_TONGUE: 0.35 s)
const VIRA = M('chu', -76.75, 44.05, -100 * PI / 180), FROG_AT = W2('chu', -79.3, 47.0), CHU_Y = G_.chu(-76.75, 44.05);
const FROG_YAW0 = -150 * PI / 180, FROG_FACE = yawTo(FROG_AT, [VIRA.x, VIRA.z]); // (B-60: it turns to face the scroll's way before the snap: the game's frog faces its prey; a film's body faces -z at yaw 0)
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const frog = createRideBeast({ kind: 'frog', name: 'frogVira' }); scene.add(frog);
const frogPath = ridePath([[0, FROG_AT[0], FROG_AT[1], { stop: true }], [60, FROG_AT[0], FROG_AT[1], { stop: true }]], { horse: frog, groundAt: () => CHU_Y, yaw0: FROG_YAW0 });
// the game's own tongue (src/frogBehavior.js FROG_MODEL's 'tongue' part, shown for FROG_TONGUE .35 s while it snaps): a flat strip lying on the lower jaw, 1.07 m long at size 2.4 (measured by clip20/frogbox.mjs); only its length is scaled (z, about its root), so it reaches the scroll.
// A sitting frog is pitched a little, so the tongue's own axis (measured on the posed frog: the way its centre moves as it is lengthened) is the line the scroll is caught on.
const tg = frog.vanillaParts.tongue, TONGUE_LEN = 1.072, K0 = 1.2, KMAX = 2.45, TONGUE_T = FROG_TONGUE.seconds, TF = .40; // (the tip is just inside the mouth at K0; the scroll is caught TF s after it leaves her hand, at the tip's farthest; the tongue goes out for half FROG_TONGUE and comes back for half)
const AXIS = (() => {
  frog.pose({ ...frogPath.at(0), headDown: 0 }); frog.rotation.y = FROG_FACE; // (the jaw wide, as it is for the whole snap: the front half, the tongue with it, is raised by it) frog.parts.tongue.visible = true;
  const centre = k => { tg.scale.z = k; frog.updateMatrixWorld(true); return new T.Box3().setFromObject(frog.parts.tongue).getCenter(V()); };
  const c1 = centre(1), c2 = centre(2), d = c2.clone().sub(c1).normalize(); tg.scale.z = 1; frog.parts.tongue.visible = false; frog.updateMatrixWorld(true);
  return { d, root: tg.getWorldPosition(V()) };
})();
const tipAt = k => AXIS.root.clone().addScaledVector(AXIS.d, TONGUE_LEN * k);
const catchPt = () => tipAt(KMAX), frogMouth = () => tipAt(1.25);
const pV = G.perform(vira); G.hold(pV, S.chu - .1, 'R', CARRY);
const mV = pV.add(E.TOSS, G.toss(vira, { side: 'R', at: () => catchPt().add(V(0, .25, 0)) }));
const HAND0 = P('chu', -76.75, CHU_Y + 1.3, 44.05), flyV = G.flight(HAND0, catchPt(), { time: TF });
const frogYaw = t => FROG_YAW0 + angDiff(FROG_YAW0, FROG_FACE) * ease(mV.release - .75, mV.release - .15, t);
const tongueK = u => { const o = TONGUE_T / 2, out = clamp((u - (TF - o)) / o), back = clamp((u - TF) / o); return K0 + (KMAX - K0) * (out - back); };
function chuFigures(t) {
  const posed = pV.pose(t, VIRA, { ...idle.vira(t), y: VIRA.y }); act(vira, VIRA, t, posed);
  const u = t - mV.release, o = TONGUE_T / 2, open = ease(TF - o - .35, TF - o - .03, u) * (1 - ease(TF + o + .03, TF + o + .3, u)); // (the jaw is wide from before the tongue goes out to after it is back)
  frog.visible = true; frog.pose({ ...frogPath.at(t), headDown: .5 - .5 * open, headYaw: .08 * Math.sin(t * .6) * (1 - ease(mV.release - .75, mV.release - .15, t)) }); frog.rotation.y = frogYaw(t);
  const snapping = u > TF - o && u < TF + o; frog.parts.tongue.visible = snapping;
  scVira.visible = false;
  if (u < 0) inHand(scVira, vira, 'R');
  else if (u < TF) { scVira.visible = true; scVira.position.copy(flyV.at(u)); scVira.rotation.set(u * 9, 0, 1.2); }
  else if (snapping) scVira.visible = tongueK(u) > K0 + .05; // (the scroll rides the tip back and is gone into the mouth)
  if (snapping) { const k = tongueK(u); tg.scale.z = k; if (u >= TF) { scVira.position.copy(tipAt(k)); scVira.rotation.set(0, FROG_FACE, 1.2); } }
}

// ================================================================== Qi: Florin tosses his summons into the fish barrel; later he counts gold into his ledger
const FL = M('qi', 100.6, 34.2, EAST), BARREL_AT = W2('qi', 102.15, 34.45), QI_Y = G_.qi(100.6, 34.2);
const pF = G.perform(florin); G.hold(pF, S.qi - .1, 'R', CARRY);
const barrelTop = () => V(BARREL_AT[0], G_.qi(102.15, 34.45) + 1.0, BARREL_AT[1]);
const mF = pF.add(E.FLORIN, G.toss(florin, { side: 'R', at: barrelTop }));
const LEC = M('qi', 99.2, 32.4, NORTH), LEC_AT = W2('qi', 99.2, 31.5);
const pF2 = G.perform(florin), LEC_Y = G_.qi(99.2, 31.5);
const PILE = () => V(LEC_AT[0] + .22, LEC_Y + 1.1, LEC_AT[1]), LEDGER = () => V(LEC_AT[0] - .1, LEC_Y + 1.12, LEC_AT[1]);
let cycle = [];
{ const a = pF2.add(E.COUNT, G.pickUp(florin, { side: 'R', at: PILE })); const b = pF2.add(E.COUNT + 1.12, G.putDown(florin, { side: 'R', at: LEDGER })); cycle.push([a, b]); }
const ingot = new T.Mesh(new T.BoxGeometry(.14, .05, .08), new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .7, roughness: .3 })); ingot.visible = false; scene.add(ingot);
function qiFigures(t, mode) {
  scFlorin.visible = false; ingot.visible = false; sets.barrel.visible = mode === 'toss'; sets.lectern.visible = mode === 'gold';
  sets.barrel.position.set(BARREL_AT[0], G_.qi(102.15, 34.45), BARREL_AT[1]);
  sets.lectern.position.set(LEC_AT[0], LEC_Y, LEC_AT[1]); sets.lectern.rotation.y = 0;
  if (mode === 'toss') {
    const posed = pF.pose(t, FL, { ...idle.florin(t), y: FL.y }); act(florin, FL, t, posed);
    if (t < mF.release) inHand(scFlorin, florin, 'R');
    else { const f = G.flight(handOf(florin, 'R').set(FL.x + .2, QI_Y + 1.1, FL.z), barrelTop(), { time: .4 }), u = t - mF.release; if (u < .4) { scFlorin.visible = true; scFlorin.position.copy(f.at(u)); scFlorin.rotation.set(u * 9, 0, 1.2); } }
  } else {
    const posed = pF2.pose(t, LEC, { ...idle.florin(t), y: LEC.y }); act(florin, LEC, t, posed);
    for (const [a, b] of cycle) if (t >= a.grab && t < b.down) { ingot.visible = true; ingot.position.copy(handOf(florin, 'R')); }
  }
}

// ================================================================== Yan: Aaron reads, lets his summons fall into the snow and walks on
const AA = M('yan', 96.5, -61.35, SOUTH), AA_Y = G_.yan(96.5, -61.35);
const pA = G.perform(aaron); G.hold(pA, S.yan - .1, 'R', CARRY);
const rA = pA.add(E.DROP, G.toRest(aaron, { side: 'R' }));
const aaronWalk = route(timed(E.DROP + .5, END, [[96.5, -61.35], [99.0, -61.35], [101.4, -61.35]].map(p => W2('yan', ...p))), { leg: aaron });
function yanFigures(t) {
  scAaron.visible = false;
  if (t < E.DROP + .5) { act(aaron, AA, t, pA.pose(t, AA, { ...idle.aaron(t), y: AA.y })); } else { const w = aaronWalk(t); act(aaron, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: AA_Y }, t, idle.aaron(t)); }
  if (t < E.DROP) inHand(scAaron, aaron, 'R');
  else { const u = t - E.DROP, y0 = AA_Y + 1.0, y = Math.max(AA_Y + .06, y0 - 4.9 * u * u); scAaron.visible = true; scAaron.position.set(AA.x + .15, y, AA.z - .05); scAaron.rotation.set(0, 0, 1.2 + Math.min(u, .45) * 2); }
}

// ================================================================== Jin: George reads gravely while Tusker bites the gold seal; and, later, the wardens under their banners
const GE = M('jin', 8.9, -73.0, SOUTH + .3), TU = M('jin', 11.6, -73.0, SOUTH - .3);
const pG = G.perform(george), pT = G.perform(tusker); G.hold(pG, S.jin - .1, 'L', CARRY); G.hold(pT, S.jin - .1, 'R', CARRY);
function jinFigures(t) {
  scGeorge.visible = scTusker.visible = false;
  act(george, GE, t, { ...pG.pose(t, GE, { ...idle.george(t), y: GE.y }), headPitch: .3 }); inHand(scGeorge, george, 'L');
  const bite = E.BITE, k = Math.sin(clamp((t - bite) / .9) * PI * 3) * (t > bite && t < bite + .9 ? 1 : 0);
  act(tusker, TU, t, { ...pT.pose(t, TU, { ...idle.tusker(t), y: TU.y }), headPitch: .2 + .28 * Math.abs(k) }); inHand(scTusker, tusker, 'R');
}
const WARD = [M('jin', 6.4, -74.3, SOUTH), M('jin', 8.9, -74.3, SOUTH), M('jin', 11.4, -74.3, SOUTH)];
function bannersFigures(t) { [wei, zhao, han].forEach((f, i) => act(f, WARD[i], t, idle[f.name](t))); }

// ================================================================== Qin: the Legion drawn up on its parade ground raises its swords on its captain's order
const hostTpl = await K.makeFigure('qinCrossbow', null, { faces: false, name: 'legionTemplate' }), cached = new Map(); // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
hostTpl.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
for (const o of Object.values(hostTpl.props)) if (o?.parent === hostTpl.handR || o?.parent === hostTpl.handL) o.visible = false;
K.slimJoints(hostTpl); poseFigure(hostTpl, {}); // (2026-12-11, flicker fix: the knees' coplanar sides)
const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 40, figures: [() => hostTpl], faceSets: EXPRESSIONS, weapon: 'sword' }); // (the army kit's own swords)
for (const m of meshes) m.frustumCulled = false;
const LEG = W2('qin', -84, 5.2), LEG_Y = G_.qin(-84, 5.2);
const legion = makeUnit({ id: 'legion', side: 'ally', rows: 4, cols: 8, anchor: LEG, facing: [0, -1], spacing: 1.2, rowGap: 1.45, jitter: .08, seed: 201 });
const CAP = M('qin', -84, 0.6, SOUTH), pC = G.perform(captain);
function legionFigures(t) {
  const k0 = ease(E.ORDER, E.ORDER + 3 / FPS, t) * (1 - ease(E.ORDER + 16 / FPS, E.ORDER + 22 / FPS, t) * 0);
  const q = idle.captain(t);
  act(captain, CAP, t, { ...q, armR: [lerp(0, 2.9, k0), .12 * k0], elbowR: 0 });
  army.draw(Camera.standing(legion, t, { y: 0 }).map((f, i) => {
    const own = ease(E.ORDER + .18 + .55 * ((i * 37) % 11) / 11, E.ORDER + .4 + .55 * ((i * 37) % 11) / 11, t);
    return { ...f, y: LEG_Y, expr: 'stern', ...(own > 0 ? { brandish: own } : {}) };
  }));
}

// ================================================================== faces (facial-acting)
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { herald: 'calm', ilian: 'calm', scribe1: 'neutral', scribe2: 'neutral', msg1: 'resolve', msg2: 'resolve', vira: 'smile', florin: 'calm', aaron: 'neutral', george: 'calm', tusker: 'calm', captain: 'resolve', wei: 'resolve', zhao: 'resolve', han: 'resolve' },
  beats: [
    { who: 'herald', t: S.hall1 + .6, emotion: 'notice', amount: .6, look: () => P('keep', 68, F + 1.2, -37.5) },
    { who: 'ilian', t: S.hall2, emotion: 'grief', amount: .35, look: () => P('keep', 68, F + 1.0, -33.5) },
    { who: 'ilian', t: S.summon, emotion: 'resolve', amount: .75, look: DOOR },
    { who: 'scribe1', t: E.GIVE - .3, emotion: 'neutral', amount: 1, look: () => handOf(msg1, 'R') },
    { who: 'msg1', t: E.GIVE - .3, emotion: 'resolve', amount: .8, look: () => handOf(scribe1, 'R') },
    { who: 'msg2', t: E.GIVE + .3, emotion: 'resolve', amount: .8, look: () => handOf(scribe2, 'L') },
    { who: 'msg1', t: E.RUN, emotion: 'shout', amount: .6, look: DOOR },
    { who: 'vira', t: S.chu, emotion: 'smile', amount: .6, look: () => handOf(vira, 'R') },
    { who: 'vira', t: E.TOSS, emotion: 'contempt', amount: .5, look: () => frogMouth() },
    { who: 'florin', t: S.qi, emotion: 'contempt', amount: .7, look: () => handOf(florin, 'R') },
    { who: 'florin', t: E.FLORIN, emotion: 'smile', amount: .6, look: barrelTop },
    { who: 'aaron', t: S.yan, emotion: 'contempt', amount: .5, look: () => handOf(aaron, 'R') },
    { who: 'aaron', t: E.DROP, emotion: 'neutral', amount: 1, look: () => P('yan', 104, 12, -61.4) },
    { who: 'george', t: S.jin, emotion: 'calm', amount: .8, look: () => handOf(george, 'L') },
    { who: 'tusker', t: S.jin, emotion: 'smile', amount: .6, look: () => handOf(tusker, 'R') },
    { who: 'florin', t: S.gold, emotion: 'joy', amount: .6, look: LEDGER },
    { who: 'captain', t: E.ORDER - .1, emotion: 'shout', amount: .8, look: () => P('qin', -84, 4.5, 6) },
  ],
  lines: [{ ...LINES[1], emotion: 'resolve', amount: .7, after: 'calm' }],
});
const FACES = { hall1: ['herald'], hall2: ['ilian', 'herald'], hall3: ['ilian', 'herald'], summon: ['ilian'], scroll: ['scribe1', 'scribe2', 'msg1', 'msg2'], ride: ['msg1', 'msg2'], chu: ['vira'], qi: ['florin'], yan: ['aaron'], jin: ['george', 'tusker'], gold: ['florin'], legion: ['captain'], banners: ['wei', 'zhao', 'han'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) {
  sets.update(t);
  sets.throne.visible = true; frog.visible = false; frog.parts.tongue.visible = false; horses.forEach(h => { h.visible = false; });
  for (const sc of scrolls) sc.visible = false; sets.barrel.visible = false; sets.lectern.visible = false; ingot.visible = false; army.draw([]);
  switch (name) {
    case 'hall1': hallFigures(t, ['herald', 'ilian-seated']); break;
    case 'hall2': hallFigures(t, ['herald', 'ilian-seated']); break;
    case 'hall3': hallFigures(t, ['herald', 'ilian-seated', 'scribes']); break;
    case 'summon': hallFigures(t, ['ilian-stands']); break;
    case 'scroll': hallFigures(t, ['scribes', 'messengers']); break;
    case 'ride': rideKeep(t); break;
    case 'chu': chuFigures(t); break;
    case 'qi': qiFigures(t, 'toss'); break;
    case 'yan': yanFigures(t); break;
    case 'jin': jinFigures(t); break;
    case 'gold': qiFigures(t, 'gold'); break;
    case 'legion': legionFigures(t); break;
    case 'banners': bannersFigures(t); break;
  }
}
const scene_ = name => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { keep: scene_(), chu: scene_(), qi: scene_(), yan: scene_(), jin: scene_(), qin: scene_() };

// ================================================================== the lenses (camera-shots: a move on every hold; focus on the face or the few; the lens by the face's frameFor)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (place, pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(place, ...pos), look: P(place, ...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const faceCam = (fig, name, t0, o, from, fstop, rate = .05) => { let c = null; return (t, k) => { if (!c) { pose(name, t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); pose(name, t); } return c(t, k); }; };
const CAMS = {
  // VIII.5 (the small hall: from the corner by the throne at the herald stooping in under the beams; Ilian seated; the whole hall from its door)
  hall1: few(fixed('keep', [65.6, F + 1.2, -36.4], [68, F + 1.55, -34.3], 56, .04, S.hall1), [() => headOf(herald)]),
  hall2: faceCam(ilian, 'hall2', S.hall2 + .5, { size: 1.0, side: 'front', height: 'chest' }, S.hall2, 3.0, .04),
  hall3: fixed('keep', [69.0, F + 1.75, -34.15], [68.5, F + 2.15, -37.2], 66, .03, S.hall3),
  // VIII.6 (Ilian from the side as he points at the door; the scroll from scribe to messenger; the messengers out, up and away)
  summon: sharpOn(fixed('keep', [71.3, F + 1.3, -36.4], [68.4, F + 1.15, -36.4], 46, .04, S.summon), ilian, 3.2),
  scroll: few(fixed('keep', [68.9, F + 1.35, -36.3], [66.6, F + 1.35, -36.2], 58, .04, S.scroll), [() => handOf(scribe1, 'R'), () => handOf(msg1, 'R')]),
  ride: fixed('keep', [62.0, F + 5.3, -26.5], [68.0, F + .8, -31.5], 46, .03, S.ride),
  // VIII.7
  chu: few(fixed('chu', [-82.4, CHU_Y + 2.5, 42.6], [-78.2, CHU_Y + .75, 45.4], 50, .04, S.chu), [() => headOf(vira), () => V(FROG_AT[0], CHU_Y + .4, FROG_AT[1])]),
  qi: few(fixed('qi', [97.8, QI_Y + 1.6, 38.0], [101.3, QI_Y + 1.2, 34.4], 44, .04, S.qi), [() => headOf(florin)]),
  yan: few(fixed('yan', [93.8, AA_Y + 1.6, -58.4], [97.0, AA_Y + 1.3, -61.4], 44, .04, S.yan), [() => headOf(aaron)]),
  jin: few(fixed('jin', [10.0, 5.9, -69.4], [10.2, 6.3, -73.0], 46, .04, S.jin), [() => headOf(george), () => headOf(tusker)]),
  gold: few(fixed('qi', [99.7, LEC_Y + 1.55, 29.2], [99.2, LEC_Y + 1.15, 32.0], 40, .04, S.gold), [() => headOf(florin)]),
  legion: fixed('qin', [-91.0, LEG_Y + .45, 2.0], [-83.0, LEG_Y + 1.3, 4.4], 50, .06, S.legion),
  banners: few(fixed('jin', [9.0, 5.9, -69.6], [8.9, 6.7, -74.3], 54, .03, S.banners), [() => headOf(wei), () => headOf(zhao), () => headOf(han)]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 120, ...MIX, ...opts });
await director.mount({ shots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, at: AT, ground: G_, army, rideTracks, frog, pI, IL_STAND, DOOR, mV, catchPt, frogMouth, scVira } });
