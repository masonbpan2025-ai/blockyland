// The few at the head of Chu's column, as full figures (clips 3-6; 2026-12-18, the critics' round of clip 3): how they hold their boards, their faces, and
// the look out from under a board.
//  - the board over the head as the alliance-rush test's `up` (allianceRushActsC.js: shieldBrace with the left arm high and the elbow a little bent), laid flat
//    over the head and tipped forward like a roof by cineSwordFight's aimBoard (the brace's wrist alone holds it upright beside the head), the
//    sword arm seated as the cast page carries it (restStand's right arm: the high guard's and the brace's right arm, drawn back, pulled the shoulder
//    off the body), the trunk square to the way they wade (no brace twist, the head straight ahead under the board);
//  - grim, as the alliance-rush test's D15 (allianceRushActsA.js GRIM, copied here): never `resolve`, which grins;
//  - a stride and more ahead of their rank (CROWD S11's gap), so the lens can hold only them sharp;
//  - the look out (archery S4's `peek`, archeryMoves.js): the shield men's own pose (halfway from shieldBrace to shieldCrush), his eyes then coming up over the rim.
import * as A from '../../../../cineActing.js';
import * as SF from '../../../../cineSwordFight.js';

export const GRIM = { lidU: .22, lidL: .22, browY: -.8, browTilt: 22, gazeY: .15, smile: -.5, mouthW: 2.0, headPitch: -.14, stare: 1, body: -.8 };
export const HEAD_GAP = 1.6;                              // (metres the few wade ahead of their rank's line)
const seat = () => { const r = A.POSES.restStand; return { armR: r.armR, elbowR: r.elbowR, wristR: r.wristR }; };
/** The board held over the head (A's `up`), the sword arm seated. i: the man's place in the row (a little turn each, so no two are alike). */
export function boardUp(fig, i = 0) {
  const b = A.posesFor(fig).shieldBrace;
  return SF.aimBoard(fig, { ...b, ...seat(), armL: [2.2, -.25], elbowL: .5, twist: .05 * (i - 1), tilt: 0, headYaw: 0, lean: .14, spine: .06, headPitch: -.04 }, { normal: [0, .94, .34], up: [0, .34, -.94] });
}
/** Archery S4's shield man before the peek (archeryMoves.js shieldMan: halfway from shieldBrace to shieldCrush), the sword arm seated. */
export function boardBrow(fig) {
  const P = A.posesFor(fig);
  return { ...A.blendPose(P.shieldBrace, P.shieldCrush, .55, fig), ...seat() };
}
/** Archery S4's `peek` at share k (0..1): the hips back, the trunk up, the head up over the rim (and the board a hand lower, so the eyes clear it). Added to the pose. */
export const peekPose = k => ({ hips: [0, 0, -.14 * k], lean: -.16 * k, spine: -.08 * k, headPitch: .28 * k, armL: [-.3 * k, 0] });
