// War drums played like drums (film/guides/DRUMMING.md). The user, episode 2: "the drum stick are not even held in the
// drummer's hand".
//
// The stroke, for each hand, as a pure function of time and tempo (two strikes a beat, right on the beat and left on the
// off-beat: the times beatTimes() gives the soundtrack, so the stick lands on the sound):
//   contact   the arm at its lowest, the elbow nearly open, the stick tip on the head;
//   rebound   the stick bounces off the skin: the forearm comes up fast, the elbow bends (0.12 of the stroke);
//   lift      the arm rises high, the elbow cocked, the stick back over the shoulder (to 0.7);
//   down      the whip: the arm drops, the elbow snaps open, faster and faster into the head (the last 0.3).
// A stick is gripped in the fist a quarter of the way up from its butt, along the grip's +Y, like every prop
// (CHARACTER.md "The grip"); an army has no wrist to pose, so its sticks carry a forward tilt on the grip.
import * as T from 'three';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const easeIn = k => k * k * k;                         // the downstroke speeds up into the head
const easeOut = k => 1 - (1 - k) * (1 - k);            // the lift slows at the top

/** Arm angles (forward pitch from hanging), the arm at contact and at the top of the lift. */
export const STROKE = { hit: 1.05, top: 2.35, elbowHit: .25, elbowTop: 1.45, rebound: .12, lift: .7 };

/**
 * One hand's stroke at time t: { arm, elbow, k (0..1 through the stroke, 0 = contact), contact (true on the frame
 * of a strike) }. hand: 'R' strikes on the beat, 'L' half a beat later.
 */
export function drumStroke(t, bpm, hand = 'R', offset = 0) {
  const period = 60 / bpm, start = offset + (hand === 'L' ? period / 2 : 0);
  const k = (((t - start) / period) % 1 + 1) % 1;
  const S = STROKE;
  let arm, elbow;
  if (k < S.rebound) { const u = k / S.rebound; arm = mix(S.hit, S.hit + .45, easeOut(u)); elbow = mix(S.elbowHit, .9, easeOut(u)); }
  else if (k < S.lift) { const u = (k - S.rebound) / (S.lift - S.rebound); arm = mix(S.hit + .45, S.top, easeOut(u)); elbow = mix(.9, S.elbowTop, easeOut(u)); }
  else { const u = (k - S.lift) / (1 - S.lift); arm = mix(S.top, S.hit, easeIn(u)); elbow = mix(S.elbowTop, S.elbowHit, easeIn(u)); }
  return { arm, elbow, k, contact: k < .02 };
}

/** A drummer's whole pose at t: both arms, a bob into each strike, a lean over the drum, the head nodding the beat. */
export function drumPose(t, bpm, offset = 0) {
  const R = drumStroke(t, bpm, 'R', offset), L = drumStroke(t, bpm, 'L', offset);
  const hitNow = Math.max(1 - Math.min(R.k, 1 - R.k) / .08, 1 - Math.min(L.k, 1 - L.k) / .08, 0); // close to a strike
  return { armR: R.arm, elbowR: R.elbow, armL: L.arm, elbowL: L.elbow, lean: .14 + .05 * hitNow, lift: -.03 * hitNow, headPitch: .12 + .1 * hitNow, expr: 'fierce' };
}

/** A drumstick in a fist: 0.5 m, held a quarter of the way up from its butt, along the grip's +Y; crowd: tilted forward. */
export function makeDrumStick(hand, { color = '#d8c8a0', tip = '#ece2c8' } = {}) {
  const g = new T.Group(); g.name = 'drumstick';
  const shaft = new T.Mesh(new T.BoxGeometry(.045, .5, .045), new T.MeshStandardMaterial({ color, roughness: .7 })); shaft.position.y = .125; g.add(shaft);
  const knob = new T.Mesh(new T.BoxGeometry(.075, .08, .075), new T.MeshStandardMaterial({ color: tip, roughness: .6 })); knob.position.y = .38; g.add(knob);
  // on this rig the grip's +Y points back up the forearm when the arm is raised forward: pitched 2.66 rad on the grip,
  // the stick points ahead and down onto the head at the strike (measured; tests/cineDrum.test.js), for the cast and
  // for an army's copies alike (no wrist to pose); keepIn: the held-prop guard leaves it as posed
  g.rotation.set(2.66, 0, 0); g.userData.keepIn = true;
  g.userData.tip = new T.Vector3(0, .41, 0); // the striking end, in the stick's own frame
  hand.add(g); return g;
}
