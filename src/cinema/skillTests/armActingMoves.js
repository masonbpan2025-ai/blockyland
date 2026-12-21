// The scenes, the things and the lenses of the arm-gestures test (armActingStory.js; film/guides/BODY_ACTING.md, "Arm
// gestures"), apart from the set's blocks, the cast's costumes, the light and the sound, so the same performance is
// drawn two ways: by the film (armActingFilm.js, in a browser) and by film/scripts/acting-strip.mjs
// (film/guides/tests/BODY_ACTING/study-arms.mjs: box figures, no browser, every frame in seconds).
// Every arm move is a gesture of src/cinema/cineGesture.js on a body that stands and lives by cineActing.js (a stance,
// an idle); nothing here types an arm angle.
//
//   createArmMoves({ bram, tam, ilsa }, { GY, pose }) -> { direct: { scene: t => {} }, shots, props, set, marks, times,
//                                                           perf, events, faces }
//   bram (the veteran, tall), tam (the recruit, small), ilsa: rigged figures (ironFigure.js makeFigure), unarmed, their
//       fists turning with the wrist (wristFists)
//   pose(fig, w, t, q): how the caller poses a figure (the director's act(), or poseFigure)
//   props: [{ name, kind: 'boxes' | 'item', group, parts | item, size }]: the caller hangs meshes in each group
//   set: { blocks: [[x, y, z, kind]] }: the table, for the caller to build
import * as T from 'three';
import * as A from '../cineActing.js';
import * as G from '../cineGesture.js';
import { pushIn } from '../cineCamera.js';
import { T as AT, CUTS } from './armActingStory.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const facing = (dx, dz) => Math.atan2(-dx, -dz);

/** The cup, in boxes [size, at, material]: its origin is where the fist that holds it is (a right hand: the cup stands to the fist's left). */
export const CUP_PARTS = [[[.16, .2, .16], [-.195, -.02, 0], 'clay'], [[.12, .012, .12], [-.195, .076, 0], 'drink'], [[.035, .1, .05], [-.1, -.01, 0], 'clay']];
/** Where the cup's lip is from the fist, for drink(): [toward the body's middle, up, toward the face]. */
export const CUP_RIM = [.195, .08, .08];
/** The punching post: a fence post and a bale on it; the origin is on the ground under it. */
export const DUMMY_PARTS = [[[.26, 1, .26], [0, .5, 0], 'post'], [[.9, .9, .9], [0, 1.45, 0], 'hay']];
/** The mark thrown at: a post and a board; the origin on the ground. */
export const TARGET_PARTS = [[[.22, 1.1, .22], [0, .55, 0], 'post'], [[.14, .9, .9], [0, 1.5, 0], 'target']];

/** The table: two blocks side by side, its top one block above the ground (a film puts them in its world before it is meshed). */
export const tableBlocks = (GY = 3) => [[30, GY, 0, 'table'], [31, GY, 0, 'table']];

export function createArmMoves({ bram, tam, ilsa }, { GY = 3, pose }) {
  const TY = GY + 1; // the table's top
  const C = { bram, tam, ilsa }, P = { bram: G.perform(bram), tam: G.perform(tam), ilsa: G.perform(ilsa) };
  const mk = (x, z, yaw) => ({ x, z, yaw, y: GY });
  const eyes = (fig, m) => v(m.x, GY + (fig.height - .3) * (fig.baseScale ?? 1), m.z);

  // ---------------------------------------------------------------- how they stand (cineActing.js stances: shares of the body's height)
  const EASY = { footL: [-.085, .02, 0], footR: [.115, -.025, 0], hips: [-.03, 0, .012], lean: .02, twist: -.04, tilt: .03, headRoll: -.02, armR: [.07, .09], elbowR: .3, armL: [0, -.08], elbowL: .22 };
  const EASY2 = { footL: [-.115, -.02, 0], footR: [.085, .025, 0], hips: [.03, 0, .012], lean: .02, twist: .04, tilt: -.03, headRoll: .02, armR: [0, .08], elbowR: .22, armL: [.07, -.09], elbowL: .3 };
  const SQUARE = { footL: [-.1, .01, 0], footR: [.1, -.01, 0], hips: [0, 0, .01], lean: .02, armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };
  const FIGHT = { footL: [-.08, .13, 0], footR: [.1, -.12, 0], hips: [0, .005, .06], lean: .04, twist: -.06, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
  const THROW_BACK = { footL: [-.07, .15, 0], footR: [.1, -.13, 0], hips: [.01, -.05, .05], lean: 0, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
  const THROW_FWD = { footL: [-.07, .15, 0], footR: [.1, -.13, 0], hips: [-.01, .07, .09], lean: .04, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
  const COWER = { footL: [-.1, .03, 0], footR: [.11, -.03, 0], hips: [0, -.03, .15], lean: .05, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
  const SHAKEN = { footL: [-.09, .02, 0], footR: [.1, -.02, 0], hips: [0, -.01, .04], lean: .08, spine: .12, headPitch: -.22, shrugL: .05, shrugR: .05, armR: [.05, .06], elbowR: .35, armL: [.05, -.06], elbowL: .35 };
  const living = (seed, base, o = {}) => A.idle(seed, { base, kinds: ['glance', 'shiftFoot'], period: 3.1, energy: .55, arms: .6, ...o });
  const mix = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));

  /** Pose one of the three: the body's stance, then the arms and the body's share of its gestures. */
  const play = (who, mark, base, t) => {
    const fig = C[who], r = A.resolve(fig, mark, typeof base === 'function' ? base(t) : base), q = P[who].pose(t, r, r.q);
    fig.visible = true; pose(fig, r, t, q); fig.updateMatrixWorld(true); return q;
  };
  const only = (...names) => { for (const k of Object.keys(C)) if (!names.includes(k)) C[k].visible = false; };
  const hand = (who, side, out = v(0, 0, 0)) => C[who]['hand' + side].getWorldPosition(out);

  // ---------------------------------------------------------------- the things
  const thing = name => { const g = new T.Group(); g.name = name; return g; };
  const cup = thing('cup'), bread = thing('bread'), apple = thing('apple'), ball = thing('snowball'), splat = thing('splat'), dummy = thing('dummy'), target = thing('target');
  const props = [
    { name: 'cup', kind: 'boxes', group: cup, parts: CUP_PARTS }, { name: 'bread', kind: 'item', group: bread, item: 'bread', size: .3 },
    { name: 'apple', kind: 'item', group: apple, item: 'apple', size: .2 }, { name: 'snowball', kind: 'item', group: ball, item: 'snowball', size: .19 },
    { name: 'splat', kind: 'boxes', group: splat, parts: [[[.03, .24, .22], [0, 0, 0], 'snow'], [[.03, .1, .34], [0, .02, 0], 'snow']] },
    { name: 'dummy', kind: 'boxes', group: dummy, parts: DUMMY_PARTS }, { name: 'target', kind: 'boxes', group: target, parts: TARGET_PARTS },
  ];
  const DUMMY_AT = [23.6, 4.2], TARGET_AT = [35.2, 4.2], BOARD = v(TARGET_AT[0] - .08, GY + 1.5, TARGET_AT[1]), FAR = v(52, GY + 4, -9);
  dummy.position.set(DUMMY_AT[0], GY, DUMMY_AT[1]); target.position.set(TARGET_AT[0], GY, TARGET_AT[1]);
  // the set: the table (two blocks)
  const blocks = tableBlocks(GY);

  const FLAT = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), UP = new T.Quaternion();
  const BREAD0 = v(30.78, TY + .115, .78), BREAD1 = v(32.0, TY + .115, .74), CUP0 = v(30.22, TY + .12, .8), APPLE0 = v(30.3, TY + .1, .3), APPLE1 = v(31.5, TY + .1, .3);

  // ---------------------------------------------------------------- Act I: the wave
  const M1 = { ilsa: mk(30.9, 2.4, -PI / 2 + .1), tam: mk(34.6, 2.1, PI / 2 + .08), bram: mk(25.6, 2.0, -PI / 2) };
  const B1 = { ilsa: living(11, EASY), tam: living(23, EASY2), bram: living(37, SQUARE) };
  const m1 = {
    ilsa: P.ilsa.add(AT.wave + .55, G.wave(ilsa, { side: 'R', to: eyes(tam, M1.tam), swings: 3 })),
    tam: P.tam.add(AT.wave + 1.5, G.wave(tam, { side: 'R', to: eyes(ilsa, M1.ilsa), swings: 2, high: 0 })),
    bram: P.bram.add(AT.wave + CUTS.wave[0] + .25, G.wave(bram, { side: 'R', to: v(31.5, GY + 1.7, 2.4), swings: 3, high: 1.6, size: 1.15, tempo: 1.2 })),
  };
  const wave = t => {
    if (t < AT.wave + CUTS.wave[0]) { only('ilsa', 'tam'); play('ilsa', M1.ilsa, B1.ilsa, t); play('tam', M1.tam, B1.tam, t); }
    else { only('bram'); play('bram', M1.bram, B1.bram, t); }
    things(t);
  };

  // ---------------------------------------------------------------- Acts II and III: the point, the hand over the eyes
  const M2 = { bram: mk(29.6, 4.5, -PI / 2 - .12), ilsa: mk(31.6, 2.3, facing(-.5, -1) - .12), tam3: mk(29.75, 5.6, facing(.836, -.549)) };
  const B2 = { bram: living(41, EASY2), ilsa: living(47, EASY), tam3: living(49, EASY2) };
  const m2 = {
    bram: P.bram.add(AT.point + .45, G.point(bram, { side: 'R', at: BOARD, jab: true, hold: 34 })),
    ilsa: P.ilsa.add(AT.point + CUTS.point[0] + .35, G.point(ilsa, { side: 'R', at: BREAD0, extend: .72, hold: 28, lean: .05 })),
    tam: P.tam.add(AT.shade + .35, G.shade(tam, { side: 'R', at: FAR, hold: 54 })),
  };
  const point = t => {
    if (t < AT.point + CUTS.point[0]) { only('bram'); play('bram', M2.bram, B2.bram, t); }
    else if (t < AT.shade) { only('ilsa'); play('ilsa', M2.ilsa, B2.ilsa, t); }
    else { only('tam'); play('tam', M2.tam3, B2.tam3, t); }
    things(t);
  };

  // ---------------------------------------------------------------- Act IV: the reach, the thing handed over, the thing set down
  // two neighbours at the table's long side, both facing it: she passes the bread to her right
  const M4 = { ilsa: mk(30.65, 1.42, -.1), tam: mk(32.15, 1.42, .22) }, B4 = { ilsa: living(53, EASY), tam: living(59, EASY2) };
  const MEET = v(31.36, GY + 1.26, .86), CARRY = [.02, -.5, .5];
  const m4 = {};
  m4.pick = P.ilsa.add(AT.bread + .3, G.pickUp(ilsa, { side: 'R', at: BREAD0, lean: .12, carry: CARRY }));
  m4.give = P.ilsa.add(AT.bread + CUTS.bread[0] - .2, G.give(ilsa, { side: 'R', to: MEET, turn: -.3, lean: .03, look: () => G.spot(tam, 'nose', { by: ilsa }), lookAmt: .6, from: { arm: CARRY } }));
  m4.take = P.tam.add(m4.give.taken - 16 * F, G.take(tam, { side: 'L', at: MEET, off: [.15, 0, -.03], turn: .3, lean: .03, carry: CARRY }));
  m4.put = P.tam.add(m4.take.carried + .5, G.putDown(tam, { side: 'L', at: BREAD1, from: { arm: CARRY }, lean: .1 }));
  const breadScene = t => { only('ilsa', 'tam'); play('ilsa', M4.ilsa, B4.ilsa, t); play('tam', M4.tam, B4.tam, t); things(t); };

  // ---------------------------------------------------------------- Act V: the cup
  const M5 = { bram: mk(29.5, .52, -PI / 2) }, B5 = living(61, SQUARE, { energy: .4 });
  const drink = G.drink(bram, { side: 'R', cup: CUP0, rim: CUP_RIM, pause: 30 });
  const m5 = P.bram.add(AT.cup + .35, drink);
  m5.wipe = P.bram.add(m5.lowered + 2 * F, G.wipe(bram, { side: 'L' }));
  const cupTable = { position: CUP0, quaternion: new T.Quaternion().setFromEuler(new T.Euler(0, M5.bram.yaw, 0)) };
  const cupScene = t => { only('bram'); play('bram', M5.bram, B5, t); things(t); };

  // ---------------------------------------------------------------- Act VI: the toss and the catch
  const M6 = { bram: mk(29.15, .5, -PI / 2), tam: mk(32.5, .5, PI / 2) }, B6 = { bram: living(67, SQUARE, { energy: .4 }), tam: living(71, SQUARE, { energy: .4 }) };
  const CATCH = v(M6.tam.x - .36, GY + 1.27, .5);
  G.hold(P.bram, AT.toss, 'R', { arm: CARRY });
  const m6 = P.bram.add(AT.toss + .5, G.toss(bram, { side: 'R', at: CATCH, from: { arm: CARRY } }));
  const FLY6 = .62; m6.caught = m6.release + FLY6;
  m6.catch = P.tam.add(m6.caught - 9 * F, G.catchIt(tam, { at: CATCH, from: () => fly6.at(FLY6 * .5), arrive: 9, rest: false }));   // (his eyes on the apple at the top of its arc, then on his hands)
  m6.tamLook = P.tam.add(AT.toss + .3, G.look(tam, { at: eyes(bram, M6.bram), hold: 12, into: 5, out: 4 }));
  G.release(P.tam, AT.throw, 'R', { arm: [-.05, -.36, .58] }); G.release(P.tam, AT.throw, 'L', { arm: [-.05, -.36, .58] });
  const tossScene = t => { only('bram', 'tam'); play('bram', M6.bram, B6.bram, t); play('tam', M6.tam, B6.tam, t); things(t); };

  // ---------------------------------------------------------------- Act VII: the overarm throw, from the side and again from the front
  const M7 = { ilsa: mk(30.5, 4.2, -PI / 2) }, HIT7 = v(TARGET_AT[0] - .09, GY + 1.5, TARGET_AT[1] + .06), HIT7B = v(TARGET_AT[0] - .09, GY + 1.62, TARGET_AT[1] - .14), CUT7 = AT.throw + CUTS.throw[0];
  G.hold(P.ilsa, AT.throw, 'R', { arm: CARRY });
  const m7 = P.ilsa.add(AT.throw + .45, G.throwOver(ilsa, { side: 'R', at: HIT7, from: { arm: CARRY } }));
  G.hold(P.ilsa, CUT7, 'R', { arm: CARRY });
  const m7b = P.ilsa.add(CUT7 + .3, G.throwOver(ilsa, { side: 'R', at: HIT7B, from: { arm: CARRY } }));
  const FLY7 = .3; m7.hit = m7.release + FLY7; m7b.hit = m7b.release + FLY7;
  // the weight goes back with the wind-up and onto the front foot with the throw (the stance under the gesture)
  const stance7 = (m, t0, t) => mix(mix(SQUARE, THROW_BACK, smooth(t0, m.wound - 2 * F, t), ilsa), mix(THROW_FWD, SQUARE, smooth(m.through + 6 * F, m.end + 8 * F, t), ilsa), smooth(m.wound, m.release + 2 * F, t), ilsa);
  const B7 = t => (t < CUT7 ? stance7(m7, AT.throw + .3, t) : stance7(m7b, CUT7 + .15, t));
  const throwScene = t => { only('ilsa'); play('ilsa', M7.ilsa, B7, t); things(t); };

  // ---------------------------------------------------------------- Act VIII: the punch
  const HIT8 = v(DUMMY_AT[0] - .45 - G.armDims(bram).fist * bram.baseScale, GY + 1.5, DUMMY_AT[1] + .1), JAB8 = v(HIT8.x, GY + 1.52, DUMMY_AT[1] - .12);
  const M8 = { bram: mk(22.2, 4.2, -PI / 2) };
  const punch = G.punch(bram, { side: 'R', at: HIT8, jab: true });
  const B8 = t => mix(SQUARE, FIGHT, smooth(AT.punch + .15, AT.punch + .5, t) * (1 - smooth(m8.end - .5, m8.end, t)), bram);
  const m8 = P.bram.add(AT.punch + .3, { ...punch, L: punch.L.map(k => (k.world === HIT8 ? { ...k, world: JAB8 } : k)) }); // (the jab lands beside the cross's place)
  // he stands where the cross lands with the arm all but straight: the mark is found, not typed
  for (let i = 0; i < 7; i++) {
    play('bram', M8.bram, B8, m8.hit); const short = P.bram.last.R?.short ?? 0, reach = hand('bram', 'R').distanceTo(HIT8);
    const sh = bram.armR.getWorldPosition(v(0, 0, 0)), d = sh.distanceTo(HIT8) / (G.armDims(bram).R * bram.baseScale);
    if (Math.abs(d - .955) < .004 && short < .002 && reach < .01) break;
    M8.bram.x += (d - .955) * G.armDims(bram).R * bram.baseScale;
  }
  const hits8 = [[m8.jab, .05], [m8.hit, .13]];
  const punchScene = t => { only('bram'); play('bram', M8.bram, B8, t); things(t); };

  // ---------------------------------------------------------------- Acts IX and X: fear, and the hand on the shoulder
  const M9 = { tam: mk(33.8, .6, PI / 2), bram: mk(33.95, 1.9, 1.19) };
  const THUNDER = AT.fear + .55;
  const m9 = P.tam.add(THUNDER + 2 * F, G.cower(tam, { hold: 36, peek: 16 }));
  const base9 = living(73, EASY2, { energy: .3 });
  const B9 = t => mix(mix(base9(t), COWER, smooth(m9.start, m9.covered, t), tam), SHAKEN, smooth(m9.down, m9.end, t), tam);
  const fearScene = t => { only('tam'); play('tam', M9.tam, B9, t); things(t); };
  const m10 = P.bram.add(AT.comfort + .45, G.handOn(bram, { side: 'R', of: tam, spotSide: 'L', hold: 74, pats: 2, lean: .07 }));
  { const t0 = AT.comfort + .45; P.tam.add(t0, G.pressed(tam, { side: 'L', at: [m10.on, m10.pat1, m10.pat2].map(s => (s - t0) * 30) })); }
  m10.tamLook = P.tam.add(m10.on + .35, G.look(tam, { at: () => G.spot(bram, 'nose', { by: tam }), hold: 86, into: 10, amt: .42 }));
  const easy10 = living(79, EASY2, { energy: .3 }), B10tam = t => mix(SHAKEN, easy10(t), smooth(m10.on + .5, m10.pat2 + .5, t), tam), B10bram = living(83, EASY, { energy: .3 });
  const comfort = t => { only('tam', 'bram'); play('tam', M9.tam, B10tam, t); play('bram', M9.bram, B10bram, t); things(t); };

  // ---------------------------------------------------------------- Acts XI and XII: the prayer, the fist raised
  const M11 = { tam: mk(26.05, 3.6, -.06), ilsa: mk(27.35, 3.7, 0), bram: mk(28.65, 3.6, .06) };
  const B11 = { tam: living(89, SQUARE, { energy: .25, kinds: ['shiftFoot'] }), ilsa: living(97, SQUARE, { energy: .25, kinds: ['shiftFoot'] }), bram: living(101, SQUARE, { energy: .25, kinds: ['shiftFoot'] }) };
  const m11 = {
    ilsa: P.ilsa.add(AT.pray + .4, G.pray(ilsa, { hold: 110 })),
    tamLook: P.tam.add(AT.pray + .7, G.look(tam, { at: eyes(ilsa, M11.ilsa), hold: 26, amt: .5 })), bramLook: P.bram.add(AT.pray + 1.0, G.look(bram, { at: eyes(ilsa, M11.ilsa), hold: 34, amt: .5 })),
    tam: P.tam.add(AT.pray + CUTS.pray[0] - .55, G.pray(tam, { hold: 70, bow: .36 })),
    bram: P.bram.add(AT.pray + CUTS.pray[0] + .1, G.pray(bram, { hold: 56, bow: .24 })),
  };
  const m12 = { bram: P.bram.add(AT.cheer + .3, G.cheer(bram, { side: 'R' })), ilsa: P.ilsa.add(AT.cheer + .5, G.cheer(ilsa, { side: 'R', hold: 12 })), tam: P.tam.add(AT.cheer + .66, G.cheer(tam, { side: 'L', hold: 9 })) };
  const pray = t => { only('tam', 'ilsa', 'bram'); for (const k of ['tam', 'ilsa', 'bram']) play(k, M11[k], B11[k], t); things(t); };

  // ---------------------------------------------------------------- where each thing is
  const _h = v(0, 0, 0), _q = new T.Quaternion();
  function things(t) {
    // the bread: on the table, in her hand, in his, on the table again
    if (t < m4.pick.grab || t >= m4.put.down) { bread.position.copy(t < m4.pick.grab ? BREAD0 : BREAD1); bread.position.y = TY + .03; bread.quaternion.copy(FLAT); }
    else {
      const k = smooth(m4.give.taken - 1 * F, m4.give.taken + 3 * F, t); hand('ilsa', 'R', bread.position).lerp(hand('tam', 'L', _h), k);
      bread.quaternion.copy(FLAT).slerp(UP, smooth(m4.pick.grab, m4.pick.grab + 9 * F, t) * (1 - smooth(m4.put.down - 9 * F, m4.put.down, t)));
    }
    // the cup: on the table, or in his hand, level, tipped as he drinks
    G.cupPose(cup, bram, 'R', t >= AT.cup && t < AT.toss ? drink : null, t, cupTable);
    // the apple: on the table; in his hand; in the air; in the other's two hands; on the table
    apple.rotation.set(0, 0, 0);
    if (t < AT.toss) apple.position.copy(APPLE0); else if (t >= AT.throw) apple.position.copy(APPLE1);
    else if (t < m6.release) hand('bram', 'R', apple.position);
    else if (t < m6.caught) { fly6.at(t - m6.release, apple.position); apple.rotation.z = -(t - m6.release) * 7; }
    else hand('tam', 'R', apple.position).lerp(hand('tam', 'L', _h), .5);
    // the snowball: in her hand, in the air, a splash on the board
    const act7 = t >= AT.throw && t < AT.punch, m = t < CUT7 ? m7 : m7b; ball.visible = act7 && t < m.hit; splat.visible = act7 && t >= m7.hit;
    if (ball.visible) { if (t < m.release) hand('ilsa', 'R', ball.position); else (t < CUT7 ? fly7 : fly7b).at(t - m.release, ball.position); }
    splat.position.copy(t >= m7b.hit ? HIT7B : HIT7); splat.position.x -= .015; const sAt = t >= m7b.hit ? m7b.hit : m7.hit, s = .5 + .5 * smooth(sAt, sAt + 3 * F, t); splat.scale.set(1, s, s);
    // the board answers the snowball, the bale the fists: a knock and a rock that dies away
    const rock = (t0, amp, rate = 20, decay = 5) => (t > t0 ? amp * Math.exp(-(t - t0) * decay) * Math.sin((t - t0) * rate) : 0);
    target.rotation.z = -rock(m7.hit, .06) - rock(m7b.hit, .06); dummy.rotation.z = -hits8.reduce((a, [t0, amp]) => a + rock(t0, amp, 17, 4.2), 0);
  }
  /** Where a hand is at a time (the figure is posed there; the next frame's pose puts it back). */
  function handAt(who, side, marks, bases, t) { play(who, marks[who], bases[who], t); return hand(who, side).clone(); }
  // each thing thrown leaves from where the hand is on the frame it lets go
  const fly6 = G.flight(handAt('bram', 'R', M6, B6, m6.release), CATCH, { time: FLY6 }), fly7 = G.flight(handAt('ilsa', 'R', M7, { ilsa: B7 }, m7.release), HIT7, { time: FLY7 }), fly7b = G.flight(handAt('ilsa', 'R', M7, { ilsa: B7 }, m7b.release), HIT7B, { time: FLY7 });

  // ---------------------------------------------------------------- lenses: each a slow push in on a fixed look, so every arm is whole in its shot
  const lens = (at, from, look, fov = 34, o = {}) => pushIn(() => ({ pos: v(...from), look: v(...look), fov, roll: 0 }), { from: at, rate: .025, ...o });
  const cut = (act, i) => AT[act] + CUTS[act][i];
  const shots = [
    { at: AT.wave, scene: 'wave', name: 'I: the wave and the answer', cam: lens(AT.wave, [39.3, GY + 1.75, -2.0], [31.4, GY + 1.2, 2.55], 24, { arc: -.6, rate: .015 }), subject: [ilsa, tam] },
    { at: cut('wave', 0), scene: 'wave', name: 'I: the wave from far, over the head', cam: lens(cut('wave', 0), [32.2, GY + 1.3, 2.5], [25.6, GY + 1.5, 2.0], 30, { arc: 1 }), subject: bram },
    { at: AT.point, scene: 'point', name: 'II: the point at a far thing', cam: lens(AT.point, [27.4, GY + 1.5, 8.7], [31.2, GY + 1.3, 4.3], 34, { arc: -.6, rate: .015 }), subject: bram },
    { at: cut('point', 0), scene: 'point', name: 'II: the point at a near thing', cam: lens(cut('point', 0), [34.8, GY + 1.5, -1.4], [31.3, GY + 1.15, 1.7], 32, { arc: 1 }), subject: ilsa },
    { at: AT.shade, scene: 'point', name: 'III: a hand over the eyes', cam: lens(AT.shade, [30.93, GY + 1.3, 2.63], [29.75, GY + 1.45, 5.6], 30, { arc: -2 }), subject: tam },
    { at: AT.bread, scene: 'bread', name: 'IV: the reach and the pick-up', cam: lens(AT.bread, [32.9, GY + 1.9, -2.6], [31.35, GY + 1.1, 1.05], 34, { arc: -.8 }), subject: ilsa },
    { at: cut('bread', 0), scene: 'bread', name: 'IV: handed over, set down', cam: lens(cut('bread', 0), [31.1, GY + 1.38, -2.7], [31.4, GY + 1.3, 1.3], 32, { arc: 1 }), subject: [ilsa, tam] },
    { at: AT.cup, scene: 'cup', name: 'V: the cup taken', cam: lens(AT.cup, [32.1, GY + 1.7, 3.1], [29.95, GY + 1.5, .65], 34, { arc: 1 }), subject: bram },
    { at: cut('cup', 0), scene: 'cup', name: 'V: the drink', cam: lens(cut('cup', 0), [30.1, GY + 1.75, -3.0], [29.8, GY + 1.7, .55], 30, { arc: -1.5, rate: .025 }), subject: bram },
    { at: cut('cup', 1), scene: 'cup', name: 'V: wiped, set down', cam: lens(cut('cup', 1), [31.6, GY + 1.6, -2.3], [29.7, GY + 1.45, .6], 34, { arc: 1 }), subject: bram },
    { at: AT.toss, scene: 'toss', name: 'VI: the toss and the catch', cam: lens(AT.toss, [31.0, GY + 1.3, 5.6], [31.0, GY + 1.3, .5], 36, { arc: -.8 }), subject: [bram, tam] },
    { at: AT.throw, scene: 'throw', name: 'VII: the throw, from the side', cam: lens(AT.throw, [32.6, GY + 1.4, 9.5], [32.6, GY + 1.25, 4.2], 36, { arc: .4, rate: .01 }), subject: ilsa },
    { at: cut('throw', 0), scene: 'throw', name: 'VII: the throw, from the front', cam: lens(cut('throw', 0), [34.6, GY + 1.5, 2.1], [30.7, GY + 1.25, 4.2], 34, { arc: -1 }), subject: ilsa },
    { at: AT.punch, scene: 'punch', name: 'VIII: the guard and the jab', cam: lens(AT.punch, [22.9, GY + 1.45, 8.3], [22.8, GY + 1.3, 4.2], 34, { arc: 1 }), subject: bram },
    { at: cut('punch', 0), scene: 'punch', name: 'VIII: the cross', cam: lens(cut('punch', 0), [24.5, GY + 1.55, 7.1], [22.7, GY + 1.4, 4.2], 34, { arc: -2 }), subject: bram },
    { at: AT.fear, scene: 'fear', name: 'IX: the hands over the head', cam: lens(AT.fear, [30.8, GY + 1.0, 2.7], [33.8, GY + 1.12, .6], 32, { arc: 1.5, rate: .03 }), subject: tam },
    { at: AT.comfort, scene: 'comfort', name: 'X: the hand on the shoulder', cam: lens(AT.comfort, [29.9, GY + 1.4, 1.5], [33.85, GY + 1.28, 1.25], 34, { arc: 1 }), subject: [tam, bram] },
    { at: cut('comfort', 0), scene: 'comfort', name: 'X: the pats', cam: lens(cut('comfort', 0), [30.5, GY + 1.55, 1.3], [33.9, GY + 1.5, 1.25], 30, { arc: -1, rate: .015 }), subject: [tam, bram] },
    { at: AT.pray, scene: 'pray', name: 'XI: the prayer', cam: lens(AT.pray, [27.3, GY + 1.3, -1.3], [27.35, GY + 1.25, 3.6], 34, { arc: 1 }), subject: ilsa },
    { at: cut('pray', 0), scene: 'pray', name: 'XI: three, no two together', cam: lens(cut('pray', 0), [30.3, GY + 1.5, -1.4], [27.5, GY + 1.2, 3.6], 30, { arc: -1 }), subject: [tam, ilsa, bram] },
    { at: AT.cheer, scene: 'pray', name: 'XII: the fist raised', cam: lens(AT.cheer, [27.8, GY + .9, -2.0], [27.35, GY + 1.7, 3.6], 38, { arc: -1 }), subject: [tam, ilsa, bram] },
  ];
  const faces = {
    ilsa: [[0, 'warm'], [m1.ilsa.up, 'excited'], [m1.ilsa.end, 'warm'], [AT.point + CUTS.point[0], 'calm'], [m2.ilsa.out, 'knowing'], [AT.bread, 'calm'], [m4.give.out, 'warm'], [AT.throw, 'determined'], [m7.wound, 'fierce'], [m7.hit + .2, 'proud'], [m7b.wound, 'fierce'], [m7b.hit + .2, 'proud'], [AT.pray, 'calm'], [AT.cheer, 'excited']],
    tam: [[0, 'curious'], [m1.tam.up, 'warm'], [AT.point, 'curious'], [AT.shade, 'worried'], [AT.bread, 'curious'], [m4.take.taken, 'warm'], [AT.toss, 'curious'], [m6.caught, 'excited'], [AT.fear, 'calm'], [THUNDER, 'shock'], [m9.covered, 'worried'], [AT.comfort, 'worried'], [m10.on + .6, 'curious'], [m10.pat2 + .4, 'warm'], [AT.pray, 'calm'], [AT.cheer, 'excited']],
    bram: [[0, 'warm'], [AT.point, 'stern'], [AT.cup, 'calm'], [m5.lowered, 'warm'], [AT.toss, 'knowing'], [AT.punch, 'determined'], [m8.hit - .12, 'fierce'], [m8.hit + .5, 'stern'], [AT.comfort, 'warm'], [AT.pray, 'calm'], [AT.cheer, 'fierce']],
  };
  return {
    direct: { wave, point, bread: breadScene, cup: cupScene, toss: tossScene, throw: throwScene, punch: punchScene, fear: fearScene, comfort, pray },
    shots, props, set: { blocks, TY }, perf: P, faces,
    marks: { M1, M2, M4, M5, M6, M7, M8, M9, M11, MEET, CATCH, HIT7, HIT7B, HIT8, JAB8, BOARD, FAR, BREAD0, BREAD1, CUP0, DUMMY_AT, TARGET_AT },
    times: { m1, m2, m4, m5, m6, m7, m7b, m8, m9, m10, m11, m12, THUNDER },
    events: { thunder: THUNDER, hits: hits8, snow: [m7.hit, m7b.hit], caught: m6.caught, cupDown: m5.down, breadDown: m4.put.down },
    cuts: shots.map(s => s.at),
  };
}

/**
 * One of the game's item sprites as a thing on a table or in a hand: its geometry (minecraftWeapons.js
 * buildExtrudedSwordGeometry: built from the picture's corner, turned 45 degrees, flat in the Y-Z plane) stood
 * upright, facing +Z, its middle at the origin, `size` across.
 */
export function standItem(geometry, size) {
  geometry.rotateX(PI / 4); geometry.rotateY(PI / 2); geometry.center(); geometry.computeBoundingBox();
  const b = geometry.boundingBox, k = size / Math.max(b.max.x - b.min.x, b.max.y - b.min.y);
  geometry.scale(k, k, 1); return geometry;
}
