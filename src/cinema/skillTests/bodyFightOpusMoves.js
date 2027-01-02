// The body-fight skill test, tag opus: every move of the fight and every lens (film/guides/tests/BODY_FIGHT/opus/PLAN.md).
// Written in the reference's own frame numbers (film/guides/tests/BODY_FIGHT/REFERENCE_STUDY.md, 23.976 a second, frame 0
// at 1:00.00), so the tempo of a beat here is the tempo of that beat there. The engine is cineBodyFightOpus.js.
//   N is Tao (he is thrown into the wall and down the hall), S is Yue (she never stops coming).
// The hall runs along x. In the side views the lens stands at +z and looks to -z: S on the left faces +x (yaw -90), her
// right side to the lens; N on the right faces -x (yaw 90), his left side to the lens.
// No browser here: film/guides/tests/BODY_FIGHT/opus/study.mjs plays the same code on box figures beside the reference.
import { RATE, Take, bakeTake, punch, block, shield, stop, guard, c, r, h, w, on, me } from '../cineBodyFightOpus.js';

export const PLUS = -90, MINUS = 90; // facing +x, facing -x
const SIDE_ON = { N: 24, S: -24 }; // both heads a little toward a lens that stands on her right and his left
const ASIDE = { x: -5.4, z: -2.5, rot: 0 }; // rows 11-14: she against a pillar, he with the pier her fist went through behind him
const BY_THE_WALL = { x: 0, z: 2.75, rot: 90 }; // rows 8-10: he has his back to the lit wall
/** An arm that hangs: nearly straight, the elbow behind it, the fist by the thigh (z ahead). */
const hang = (side, z = .05) => c(side === 'l' ? -.31 : .31, -.88, z, { pole: [side === 'l' ? -.25 : .25, 0, -1] });
const T = {}, take = (id, from, to, o) => (T[id] = new Take(id, from, to, o));

// ================================================================== rows 1-2: she is ready; he takes his guard and goes (f0-66)
{
  const t = take('r1', -4, 45), { N, S } = t;
  N.k(-4, { x: 3.4, z: 0, yaw: MINUS });
  S.k(-4, { x: -3, z: 0, yaw: PLUS, lead: .15, len: .3, wid: .42, drop: .02, cl: 0, cy: 6, hy: 4 }).k(8, { cy: -6, cl: -2, ap: 4 }).k(16, { cy: 5, cl: 4, ap: -5 }).k(24, { cy: -4, cl: 0, ap: 0, ct: -3 }).k(33, { cy: 8, ct: 3, ar: 5, ap: -2 }).k(45, { cy: 14, hy: 10, ct: 0, cl: 5, ar: 2, drop: .12, len: .7, lead: 1, x: -2.86 });
  S.hand('l', -4, c(-.13, -.24, .24, { pole: [-.9, -.5, -.1] })).hand('l', 7, c(-.15, -.18, .25, { pole: [-.9, -.4, -.1] })).hand('l', 13, c(-.14, -.27, .24, { pole: [-.9, -.4, -.1] })).hand('l', 20, c(-.15, -.2, .25, { pole: [-.9, -.4, -.1] })).hand('l', 26, c(-.16, -.3, .24, { pole: [-.9, -.4, -.2] })).hand('l', 33, c(-.2, -.56, .2, { pole: [-.9, -.3, -.3] })).hand('l', 44, c(-.26, -.4, .34));
  S.hand('r', -4, c(.13, -.26, .24, { pole: [.9, -.5, -.1] })).hand('r', 7, c(.15, -.2, .25, { pole: [.9, -.4, -.1] })).hand('r', 13, c(.14, -.28, .24, { pole: [.9, -.4, -.1] })).hand('r', 20, c(.16, -.2, .25, { pole: [.9, -.4, -.1] })).hand('r', 27, c(.16, -.32, .24, { pole: [.9, -.4, -.2] })).hand('r', 34, c(.22, -.6, .16, { pole: [.9, -.3, -.3] })).hand('r', 45, c(.32, -.5, .12));
}
{
  const t = take('r2', 40, 67), { N, S } = t;
  S.k(40, { x: -3.6, z: 0, yaw: PLUS });
  N.k(40, { x: 0, z: 0, yaw: MINUS, lead: 1, len: .7, wid: .36, drop: .14, cy: 10, cl: 6 }).k(49, { cy: 24, hy: 12, drop: .18 }).k(54, { cy: -30, hy: -16, cl: 2, drop: .24, ar: 4 }).k(56.5, { cy: -28, hy: -14 }).k(58, { cy: 10, hy: 4, cl: 14, x: -.06, drop: .24 }).k(62, { x: -.7, cl: 24, cy: -20, drop: .16 }).k(66.5, { x: -1.9, cy: 22, cl: 26 });
  N.hand('r', 40, c(.22, -.3, .34)).hand('r', 48, c(.1, -.34, .42, { open: 1 })).hand('r', 51, c(.04, .02, .44, { open: 1, fing: [-.2, 1, 0], palm: [-.4, 0, -1] })).hand('r', 53.5, c(.3, .3, .2, { open: 1, fing: [-.2, .9, .35], palm: [-.2, -.3, .9], pole: [.9, -.2, -.3] })).hand('r', 56, c(.3, .3, .2, { open: 1, fing: [-.2, .9, .35], palm: [-.2, -.3, .9], pole: [.9, -.2, -.3] })).hand('r', 57.6, c(-.02, .0, .46, { open: .8 })).hand('r', 61, c(.3, -.3, .1)).hand('r', 66, c(.2, -.1, .5));
  N.hand('l', 40, c(-.18, -.2, .44)).hand('l', 48, c(-.16, .0, .36, { open: 1 })).hand('l', 51.5, c(-.1, -.3, .5, { open: 1 })).hand('l', 54, c(-.06, -.3, .74, { open: 1, fing: [0, .15, 1], palm: [.2, 1, 0] })).hand('l', 55, c(-.06, -.28, .72, { open: .7, fing: [0, .5, 1], palm: [.2, 1, 0] })).hand('l', 56.2, c(-.06, -.3, .74, { open: 1, fing: [0, .15, 1], palm: [.2, 1, 0] })).hand('l', 58, c(.0, .06, .4, { open: .6 })).hand('l', 62, c(-.2, -.1, .56)).hand('l', 66, c(-.3, -.3, .1));
}
// ================================================================== row 3: the opening flurry (f67-154), side wide
{
  const t = take('r3', 62, 156, { place: { x: -1.35, z: 0, rot: 0 }, toLens: SIDE_ON }), { N, S } = t; // (he is driven back up the hall until the pier is behind him)
  // where they stand: he comes in, she drives him back along the hall
  S.k(62, { x: -.95, z: 0, yaw: PLUS, lead: 1, len: .76, wid: .36, drop: .18 }).k(72, { x: -.95 }).k(77, { x: -.9 }).k(82, { x: -.62 }).k(92, { x: -.55 }).k(98, { x: -.38 }).k(108, { x: -.42 }).k(113, { x: -.6 }).k(119, { x: -.58 }).k(125, { x: -.12 }).k(131, { x: .1 }).k(134, { x: .16 }).k(140, { x: .36 }).k(147, { x: 1.1 }).k(156, { x: 2.4 });
  N.k(62, { x: 1.2, z: 0, yaw: MINUS, lead: 1, len: .72, wid: .36, drop: .16 }).k(67, { x: .86 }).k(72, { x: .72 }).k(77, { x: .8 }).k(82, { x: .84 }).k(90, { x: .84 }).k(98, { x: 1.0 }).k(106, { x: .96 }).k(112, { x: .9 }).k(118, { x: .8 }).k(121, { x: .92 }).k(123, { x: 1.2 }).k(126, { x: 1.5 }).k(134, { x: 1.86 }).k(140, { x: 2.7 }).k(146, { x: 3.8 }).k(151, { x: 5.0 }).k(156, { x: 6 });
  // f72 his front kick at her middle; she presses the shin down with her left hand
  N.kick('r', { from: 62, keys: [[67, r(.08, .78, .3), { knee: [.1, 1, .8] }], [69.5, r(.05, .9, .5), { knee: [.1, 1, .7] }], [72, on('belly', 0, .02, 0), { hit: true, knee: [0, 1, .5] }], [73, on('belly', 0, -.1, -.04), { knee: [0, 1, .5] }], [75, r(.1, .55, .42), { knee: [0, 1, .8] }]], land: 77.5 });
  N.k(62, { cy: -10, cl: 4, hy: 0, hp: 0 }).k(67, { cy: -24, cl: -6, hy: 14, hp: -8 }).k(72, { cy: -34, cl: -20, hy: 26, hp: -14, drop: .08 }).k(78, { cy: 0, cl: 14, hy: 0, hp: 0, drop: .26 });
  N.hand('l', 62, guard('l')).hand('l', 67, c(-.18, -.18, .5)).hand('l', 72, c(-.28, .02, .62)).hand('l', 78, guard('l'));
  N.hand('r', 62, guard('r')).hand('r', 67, c(.3, -.3, .2)).hand('r', 72, c(.4, -.4, -.1)).hand('r', 78, c(.24, -.2, .3));
  N.hits.push({ f: 72, limb: 'rf', to: 'belly', pow: .3, kind: 'guard', sound: 'kick' });
  S.k(62, { cy: 14, cl: 4, ct: 0 }).k(68, { cy: 10 }).k(72, { cy: -20, cl: 22, hy: -8, drop: .2 }).k(76, { cy: -34, cl: 14, drop: .16 });
  S.hand('l', 62, guard('l')).hand('l', 68, c(-.2, -.02, .5, { open: 1 })).hand('l', 72, on('shinR', 0, .19, 0, { open: 1, pole: [-.7, .4, -.3], fing: [.8, 0, .4], palm: [0, -1, 0] })).hand('l', 74, on('shinR', 0, .18, 0, { open: 1, pole: [-.7, .4, -.3], fing: [.8, 0, .4], palm: [0, -1, 0] })).hand('l', 77, guard('l', .2, -.2, .4));
  S.hand('r', 62, guard('r')).hand('r', 72, c(.36, -.2, .1)).hand('r', 78, c(.34, -.42, -.06));
  // f78-84 she steps in with her right fist cocked at the hip; his long left comes over at her head and her turning forearm takes it
  S.k(80, { cy: -36, hy: -22, cl: 8, drop: .16 }).k(84.5, { cy: 46, hy: 26, cl: 4, ct: 4, drop: .14 }).k(88, { cy: 40, hy: 20, cl: 2 });
  punch(N, 'l', 84, stop('r', .72, .16, { gap: .27, pole: [-.6, .8, -.8] }), { kind: 'over', n: 3, turn: 52, wind: 24, lean: 14, tilt: -6, hold: 2.5, r: 3, on: 'foreR', pow: .5, back: c(-.2, -.2, .3), solve: false });
  shield(S, 'r', 84, 'high', { n: 3, start: c(.32, -.36, .1), hold: 3, r: 3 });
  S.hand('l', 82, c(-.16, -.2, .44)).hand('l', 86, c(-.26, -.34, .24, { open: .8 }));
  // f88-91 his right goes low to her middle; both her hands take it down
  punch(N, 'r', 90, on('belly', .02, .04, -.16), { kind: 'low', n: 3, turn: 44, hold: 1, r: 3, on: 'foreL', pow: .45, other: null });
  S.hand('l', 90, on('wristR', .02, .19, .02, { open: 1, pole: [-.7, .3, -.4], fing: [.8, -.1, .3], palm: [0, -1, .2] })).hand('l', 92.5, on('wristR', .04, .18, .0, { open: 1, pole: [-.7, .3, -.4], fing: [.8, -.1, .3], palm: [0, -1, .2] }));
  S.k(91, { cy: 6, hy: 4, cl: 20, drop: .2 }).k(95, { cy: 44, hy: 30, cl: 4, drop: .14 });
  // f96-101 her left comes up and over the top with the whole of her behind it: 150 degrees of shoulders
  S.k(96, { cy: 50, hy: 34, ct: 6 }).k(99.5, { cy: -88, hy: -58, cl: 10, ct: -4, drop: .16 }).k(101.5, { cy: -94, hy: -60 }).k(105, { cy: -20, hy: -14, cl: 10, ct: 0 });
  S.hand('l', 95.5, c(-.42, -.42, -.2)).hand('l', 97.3, c(-.6, .5, .0, { pole: [-.6, .3, -.4] })).hand('l', 98.4, c(-.36, .78, .3, { pole: [-.7, .4, -.2] })).hand('l', 99.5, stop('r', .55, .16, { pole: [-.8, .3, -.2], hit: true })).hand('l', 101.5, stop('r', .55, .16, { pole: [-.8, .3, -.2] })).hand('l', 105, on('wristR', .06, .23, .04, { pole: [-.7, .3, -.4] })).hand('l', 107, on('wristR', .06, .22, .04, { pole: [-.7, .3, -.4] })).hand('l', 110, c(-.22, -.24, .34));
  S.hits.push({ f: 99.5, limb: 'lh', to: 'wristR', pow: .7, kind: 'guard', solve: false, sound: 'block' });
  S.hand('r', 95.5, c(.2, -.06, .5)).hand('r', 99.5, c(.32, -.22, .02, { pole: [.5, -.4, -.7] })).hand('r', 105, c(.3, -.2, .2));
  N.k(94, { cy: -18, cl: 4, hy: -8, ct: 0 }).k(99.5, { cy: 26, hy: 12, cl: -2, ct: -6, drop: .18 }).k(102, { cy: 10, cl: 6 });
  N.hand('r', 95.5, c(.24, -.1, .4)); shield(N, 'r', 99.5, 'high', { hold: 2, back: null });
  N.hand('l', 95, c(-.24, -.24, .34)).hand('l', 101, c(-.3, -.32, .16));
  // f104-107 his low right again, struck down by the arm that has just come over
  punch(N, 'r', 105, on('belly', 0, .06, -.16), { kind: 'low', n: 2.4, wind: 20, turn: 42, hold: 1.4, r: 3, on: 'foreL', pow: .4, other: null, solve: false });
  // f108-113 his left whips up from low to her head; her right forearm is there; she gives a little ground
  punch(N, 'l', 111.6, stop('r', .6, .1), { kind: 'upper', n: 3, wind: 30, turn: 50, from: [.26, -.5, .02], mid: [.4, -.1, .5], lean: 6, hold: 2.6, r: 3, on: 'foreR', pow: .5, other: c(.24, -.34, .16), solve: false });
  S.k(108, { cy: 0, hy: 0, cl: 2 }).k(111.6, { cy: 34, hy: 18, cl: -8, ct: 6, drop: .12 }).k(114, { cy: 28, hy: 12, cl: -4 });
  shield(S, 'r', 111.6, 'side', { n: 2.8, start: c(.26, -.22, .3), hold: 2.8, back: null });
  // f115-122 THE KNEE: his right knee drives at her thigh while his right hand still works above; her open left hand presses the knee
  // down with her trunk bending over it, and in the same frames her right forearm keeps his punch off (REFERENCE_STUDY.md 5.2)
  N.kick('r', { from: 113.6, keys: [[116, r(.1, .56, .06), { knee: [0, .8, 1], point: 40 }], [118, r(.06, .56, .26), { knee: [0, 1, 1], point: 50 }], [120, r(.06, .5, .28), { knee: [0, .9, 1], point: 50 }], [122, r(.08, .26, .24), { knee: [0, .4, 1], point: 30 }]], land: 123.8 });
  N.hand('l', 116.4, c(-.34, -.3, .24)).hand('l', 118.4, c(-.44, -.5, -.02)).hand('l', 121, c(-.42, -.5, -.1));
  N.k(114.5, { cy: -20, hy: -14, cl: 6, ct: 0, hp: 0, drop: .1 }).k(118, { cy: -24, hy: 34, cl: -22, hp: -26, drop: .02 }).k(121, { cy: -10, hy: 12, hp: 0, cl: -4, drop: .1 });
  N.hand('r', 114.5, c(.26, -.1, .16)).hand('r', 117.6, on('face', -.04, .06, -.12, { pole: [.7, -.3, -.2], hit: true })).hand('r', 121, on('wristR', .02, .12, -.1, { pole: [.7, -.5, -.2] })).hand('r', 124, c(.26, -.2, .3));
  N.hits.push({ f: 118, limb: 'rk', to: 'thighL', pow: .5, kind: 'guard', sound: 'knee' });
  S.k(116, { cy: 8, hy: 0, cl: 12, ct: 0 }).k(119, { cy: -30, hy: -16, cl: 38, ct: -4, drop: .22 }).k(122, { cy: -46, hy: -24, cl: 30, drop: .2 });
  S.hand('l', 113.5, c(-.24, -.3, .3)).hand('l', 116, c(-.22, -.2, .42, { open: 1 })).hand('l', 118, on('kneeR', 0, .19, .02, { open: 1, pole: [-.75, .5, -.3], fing: [.7, -.1, .5], palm: [0, -1, 0] })).hand('l', 121, on('kneeR', 0, .18, .02, { open: 1, pole: [-.75, .5, -.3], fing: [.7, -.1, .5], palm: [0, -1, 0] })).hand('l', 123.4, c(-.3, -.4, .2, { open: .4 }));
  S.hand('r', 115.6, c(.18, .02, .42, { pole: [.7, -.5, 0] })).hand('r', 117.6, on('wristR', .05, .16, -.03, { pole: [.8, -.4, 0] })).hand('r', 120.4, on('wristR', .05, .16, -.03, { pole: [.8, -.4, 0] }));
  // f123-127 her right straight, all her arm and all her trunk; he slips it with his head and it goes over his shoulder
  punch(S, 'r', 125.6, on('shoulderL', .16, .12, .1), { kind: 'straight', n: 2.8, wind: 42, turn: 62, hip: [22, 44], lean: 14, hold: 1.6, r: 3.2, on: 'shoulderL', pow: .25, other: c(-.34, -.34, -.06, { pole: [-.5, -.5, -.7] }) });
  N.k(125.6, { cy: 26, hy: 16, cl: -8, ct: 24, drop: .24, ar: 8 }).k(129, { cy: 6, hy: 4, cl: -6, ct: 6, drop: .16, ar: 0 });
  N.hand('l', 123, c(-.22, -.12, .3)).hand('l', 126, c(-.24, -.04, .24)).hand('l', 131, c(-.3, .0, .46, { open: .6 }));
  // f128-135 her right knee comes across and the side kick goes in at chest height, her trunk laid back
  S.k(129.5, { cy: -10, hy: -4, cl: 4, ct: 0, hp: 0, hr: 0, drop: .1 }).k(131.6, { cy: 34, hy: 48, cl: -20, hp: -10, drop: .06 }).k(134, { cy: 58, hy: 84, cl: -44, hp: -34, drop: .04, ap: 6 }).k(136, { cy: 52, hy: 74, cl: -42, hp: -28 }).k(140, { cy: 20, hy: 10, cl: -14, hp: 0, drop: .12, ap: 0 }).k(145, { cy: -16, hy: -8, cl: 12 });
  S.kick('r', { from: 128.4, keys: [[131.2, r(.12, .86, .3), { knee: [.5, 1, .5] }], [134, on('chest', 0, .06, -.02), { hit: true, knee: [-.2, .3, .1] }], [135.6, on('chest', 0, .02, -.05), { knee: [-.2, .3, .1] }], [138, r(.1, .7, .5), { knee: [.2, 1, .6] }]], land: 141.5 });
  S.hits.push({ f: 134, limb: 'rf', to: 'chest', pow: .5, kind: 'body', fold: 8, sound: 'kick' });
  S.hand('r', 129.5, c(.24, -.2, .24)).hand('r', 134, c(.34, -.44, .2)).hand('r', 140, c(.34, -.4, .1)); S.hand('l', 129.5, c(-.2, -.12, .4)).hand('l', 134, c(-.36, -.04, .26)).hand('l', 140, c(-.36, -.3, .1));
  N.k(131, { cl: 0, cy: 0, hy: 0 }).k(135, { cl: -26, cy: 0, hy: 0, ct: 0, drop: .2, hp: -10 }).k(141, { cl: 14, hp: 0, drop: .2 }).k(150, { cl: 12, drop: .16 });
  N.hand('r', 128, c(.26, -.12, .34)).hand('r', 133, c(.46, -.1, .36, { open: 1 })).hand('r', 136, c(.6, .04, .22, { open: 1 })).hand('r', 142, c(.34, -.16, .5, { open: 1 })).hand('r', 156, c(.26, -.12, .5, { open: .7 }));
  N.hand('l', 135, c(-.6, .02, .24, { open: 1 })).hand('l', 141, c(-.24, -.1, .56, { open: 1 })).hand('l', 156, c(-.16, -.1, .56, { open: .7 }));
  // f144-156 she walks on, her arms swinging
  S.k(150, { cy: 18, cl: 10, drop: .08, len: .7 }).k(156, { cy: -18, cl: 12 });
  S.hand('r', 146, c(.32, -.62, .16)).hand('r', 150, c(.3, -.6, -.16)).hand('r', 156, c(.3, -.4, .24)); S.hand('l', 146, c(-.32, -.6, -.14)).hand('l', 150, c(-.3, -.62, .16)).hand('l', 156, c(-.34, -.5, -.2));
}

// ================================================================== rows 4-6: his back on the pier (f155-224)
{ // row 4: her long left stops short of his face and stays there; then she is on him, turns the whole way and her right is on the pier beside his head
  const t = take('r4', 150, 179), { N, S } = t;
  S.k(150, { x: 2.5, z: .22, yaw: PLUS, lead: 1, len: .74, wid: .36, drop: .14, cl: 10 }).k(157, { x: 2.82 }).k(165, { x: 2.96 }).k(173, { x: 3.62 }).k(179, { x: 3.7 });
  N.k(150, { x: 4.5, z: .14, yaw: MINUS, lead: 1, len: .6, wid: .4, drop: .12, cl: 0, cy: 12, ct: 0 }).k(158, { x: 4.68, cl: -4, cy: 4 }).k(166, { x: 4.72, cl: 0, drop: .16 }).k(169.6, { cl: 4, ct: 0, z: .14, cy: 0 }).k(172.6, { x: 4.72, z: .62, ct: 30, cy: -22, ar: 10, drop: .3, cl: 2 }).k(179, { z: .56, ct: 16, cy: -6, ar: 2, drop: .24 });
  punch(S, 'l', 160.4, on('face', 0, -.02, -.2), { kind: 'straight', n: 3, turn: 66, wind: 34, hold: 5.4, r: 3, hit: false, back: c(-.3, -.3, .1), push: 0 });
  punch(S, 'r', 173, w(5.06, 1.66, .0), { kind: 'straight', n: 3, turn: 78, wind: 52, hip: [24, 50], lean: 16, hold: 3.4, r: 3, on: null, pow: 0, lands: 'guard', back: c(.2, -.3, .3), solve: false, push: 0 });
  const q = S.hits[S.hits.length - 1]; q.wall = 'pier'; q.sound = 'stone'; q.to = null; q.grade = 3;
  N.hand('l', 150, hang('l', .14)).hand('l', 160, c(-.33, -.8, .16)).hand('l', 168, c(-.24, -.3, .34)).hand('l', 173, c(-.16, -.02, .34)).hand('l', 178, c(-.18, -.06, .36));
  N.hand('r', 150, hang('r', .1)).hand('r', 160, hang('r', .06)).hand('r', 168, c(.3, -.3, .2)).hand('r', 173, c(.16, .0, .3)).hand('r', 178, c(.18, -.04, .32));
}
// row 5: eye to eye, his back on the pier, her fist cocked in his sight: it comes at his face, his legs go from under him, and her arm runs out over his hair and through the pier
const rowFive = (id, noDodge = false) => {
  const t = new Take(id, 174, 213, { toLens: SIDE_ON }), { N, S } = t;
  S.k(174, { x: 3.76, z: .02, yaw: PLUS, lead: 1, len: .7, wid: .36, drop: .06, cl: 8, cy: 14 }).k(186, { x: 3.78, cl: 6, cy: 20 }).k(193, { x: 3.74, z: .0, aim: 1, ay: 0, ap: 0, drop: .04 }).k(198.6, { x: 3.95, z: -.02, aim: 0, ay: 26, ap: 0, drop: .04 }).k(207, { x: 3.95, aim: 0, ay: 34, ap: -10 }).k(213, { x: 3.7, aim: .8, ay: 0, ap: 0, drop: .1 });
  // his head is where the fist is going (upright, his back to the pier) until it leaves; then his knees fold and it drops straight down
  N.k(174, { x: 4.59, z: -.02, yaw: MINUS, lead: .4, len: .36, wid: .46, drop: .2, cl: 0, cy: -6, ct: 0 }).k(186, { cl: 0, cy: 4 }).k(191.4, { x: 4.59, z: -.02, cl: 0, drop: .2, aim: 1, ap: 0, ay: 0, ct: 0 });
  if (!noDodge) N.k(193.2, { drop: .32, aim: .8 }).k(196.3, { x: 4.55, z: .06, drop: .73, cl: 22, ct: 6, aim: .1, ap: -16, ay: 6, wid: .56 }).k(206, { drop: .72, cl: 26, ct: 10, ap: -8 }).k(213, { drop: .5, cl: 30, ct: 6, x: 4.6, z: .1 });
  S.hand('r', 174, on('chestR', 0, .06, -.02, { pole: [.8, -.4, -.2], open: .3 })).hand('r', 192, on('chestR', 0, .06, 0, { pole: [.8, -.4, -.2], open: .3 })); S.hand('l', 174, c(-.26, -.2, .22)).hand('l', 184, c(-.26, -.1, .26));
  S.k(192.4, { cy: 56, hy: 26 }); S.hand('l', 191, c(-.42, .26, -.12, { pole: [-.8, -.1, -.4] })).hand('l', 195, c(-.4, .32, -.1, { pole: [-.8, -.1, -.4] })); // (cocked beside her ear, where he can see it)
  punch(S, 'l', 198.6, w(5.24, 1.86, -.06), { kind: 'straight', n: 3.4, wind: null, turn: 78, hip: [26, 56], lean: 16, from: [.42, .34, .02], hold: 0, r: 0, back: null, on: null, pow: 0, lands: 'guard', long: 1, other: c(.42, -.4, -.14), w: 5 });
  S.hand('l', 197, w(4.56, 1.84, -.05, { pole: [-.7, -.4, -.3] }));
  const q = S.hits[S.hits.length - 1]; q.wall = 'pier'; q.sound = 'burst'; q.to = null; q.solve = false; q.grade = 4;
  S.hand('l', 200, w(5.4, 1.84, -.06, { pole: [-.6, -.6, -.2] })).hand('l', 206.5, w(5.38, 1.83, -.06, { pole: [-.6, -.6, -.2] })).hand('l', 209.5, w(4.9, 1.78, -.06)).hand('l', 212.5, c(-.24, -.2, .3));
  S.k(206, { cy: -78, ap: -4 }).k(212, { cy: -10, hy: -6, cl: 6 });
  N.hand('l', 174, on('foreR', 0, .16, .02, { open: 1, pole: [-.7, -.6, 0] })).hand('l', 191.4, on('foreR', 0, .16, .02, { open: 1, pole: [-.7, -.6, 0] })).hand('l', 196, c(-.26, .06, .34, { open: .8 })).hand('l', 213, c(-.24, -.2, .4));
  N.hand('r', 174, c(.22, -.2, .3)).hand('r', 191, c(.2, -.22, .32)).hand('r', 196, c(.24, .02, .3, { open: .8 })).hand('r', 213, c(.24, -.3, .3));
  return t;
};
T.r5 = rowFive('r5');
/** Row 5 with his dodge taken out, for the test that asks whether he needed it. */
export const withoutTheDodge = () => rowFive('r5-still', true);
{ // row 6: his knee swings up into her middle, his trunk laid back from it
  const t = take('r6', 209, 226, { toLens: SIDE_ON }), { N, S } = t;
  S.k(209, { x: 3.44, z: .1, yaw: PLUS, lead: 1, len: .7, wid: .36, drop: .14, cl: 16, cy: -30 }).k(217, { x: 3.46, cl: 10, cy: -8 }).k(219.4, { x: 3.42 }).k(226, { x: 2.96, cl: 26, drop: .2 });
  N.k(209, { x: 4.6, z: .1, yaw: MINUS, lead: -1, len: .7, wid: .36, drop: .26, cl: 26, cy: 26 }).k(214.6, { cl: 14, cy: 26, hy: 20, x: 4.44 }).k(219, { x: 4.02, cl: -24, cy: 26, hy: -46, hp: -30, hr: 0, drop: .03 }).k(222, { cl: -20, hy: -40, hp: -20 }).k(226, { cl: 4, hy: -4, hp: 0, drop: .14, x: 4.2 });
  N.kick('l', { from: 213.6, keys: [[216.6, r(-.12, .46, -.2), { knee: [-.2, .4, 1], point: 50 }], [219, r(-.02, .72, .32), { knee: [0, .75, 1], point: 62 }], [221.2, r(-.02, .66, .34), { knee: [0, .7, 1], point: 62 }]], land: 225.4 });
  N.hits.push({ f: 219, limb: 'lk', to: 'belly', pow: .95, kind: 'body', fold: 30, sound: 'knee', solve: false });
  N.hand('l', 209, c(-.2, -.24, .36)).hand('l', 216, c(-.24, -.2, .4)).hand('l', 219, c(-.34, -.34, .16)).hand('l', 226, guard('l')); N.hand('r', 209, c(.26, -.3, .3)).hand('r', 216, c(.26, -.16, .36)).hand('r', 219, c(.24, -.2, .4)).hand('r', 226, guard('r'));
  S.hand('l', 209, c(-.3, -.1, .3)).hand('l', 217, c(-.3, -.3, .3)).hand('l', 221, c(-.36, -.34, .5, { open: .6 })).hand('l', 226, c(-.4, -.4, .36)); S.hand('r', 209, c(.28, -.2, .3)).hand('r', 217, c(.34, -.3, .16)).hand('r', 221, c(.4, -.3, .46, { open: .6 })).hand('r', 226, c(.44, -.4, .3));
}
// ================================================================== row 7: his kicks (f225-258), side wide
{
  const t = take('r7', 220, 260, { toLens: SIDE_ON }), { N, S } = t;
  S.k(220, { x: 3.0, z: 0, yaw: PLUS, lead: 1, len: .8, wid: .36, drop: .22, cl: 26, cy: -10 }).k(227, { x: 3.12, drop: .2 }).k(234, { x: 3.12 }).k(240.6, { x: 3.08 }).k(246, { x: 2.86 }).k(252, { x: 2.77 }).k(260, { x: 2.2 });
  N.k(220, { x: 4.3, z: 0, yaw: MINUS, lead: 1, len: .74, wid: .36, drop: .18, cl: 4, cy: 0 }).k(227, { x: 4.36, cl: 26, ct: -22, drop: .44, cy: -14 }).k(231, { x: 4.34, cl: 14, ct: 0, drop: .26, cy: 10 }).k(236, { cl: 4, cy: -16, hy: -12, drop: .12 }).k(240.6, { x: 4.26 }).k(250, { x: 3.97 }).k(256, { x: 3.97 }).k(260, { x: 4.1 });
  punch(S, 'r', 226.8, on('crown', .02, .1, .08), { kind: 'hook', n: 3, wind: 30, turn: 66, lean: 24, hold: .8, r: 3, pow: 0, lands: 'guard', sound: 'swish', solve: false, other: c(-.34, -.3, .16) });
  punch(S, 'l', 231, on('belly', 0, .06, -.2), { kind: 'low', n: 2.8, wind: 20, turn: 46, lean: 24, hold: 1, r: 3, pow: .25, on: 'foreR', lands: 'guard', solve: false });
  block(N, 'r', 231, 'wristL', { kind: 'down', open: 1, up: .19, n: 2.4, hold: 1.2 });
  N.hand('l', 220, guard('l')).hand('l', 227, c(-.2, -.1, .3)).hand('l', 233, c(-.2, -.2, .36)).hand('l', 238, c(-.3, .02, .66, { open: .7 })).hand('l', 243, c(-.5, -.06, .4)).hand('l', 247, c(-.36, -.1, .44)).hand('l', 251.5, c(-.62, -.02, .34)).hand('l', 255, c(-.6, -.06, .34)).hand('l', 260, guard('l'));
  N.hand('r', 236, c(.26, -.26, .24)).hand('r', 240.6, c(.42, -.4, -.24)).hand('r', 247, c(.3, -.26, .16)).hand('r', 251.5, c(.42, -.3, -.3)).hand('r', 255.5, c(.4, -.34, -.26)).hand('r', 260, guard('r'));
  // f240.6 the round kick, the shin level into her side; her arm comes down on it
  N.k(238, { cy: -36, hy: 10, cl: -6, ct: 10, drop: .06, hp: 0 }).k(240.6, { cy: -10, hy: 74, cl: -30, ct: 14, hp: -20, hr: 10, drop: .02 }).k(244, { cy: 20, hy: 70, cl: -34, ct: 8, hp: -20 }).k(247.6, { cy: 30, hy: 66, cl: -24, hp: -14, hr: 4, drop: .06 });
  N.kick('r', { from: 235.6, keys: [[238.4, r(.42, .9, .1), { knee: [.7, .5, .7], point: 60 }], [240.6, stop('l', .5, .16, { foot: true, gap: .3, over: 'chest' }), { hit: true, knee: [.4, .8, .3], point: 62 }], [242.6, stop('l', .5, .16, { foot: true, gap: .27, over: 'chest' }), { knee: [.4, .8, .3], point: 62 }], [245, r(.3, 1.0, .42), { knee: [.5, .8, .6], point: 40 }], [248.6, r(.18, 1.02, .4), { knee: [.5, .8, .5], point: 0 }], [251.4, on('chest', 0, .02, -.34), { hit: true, knee: [.6, .5, .1], point: 0 }], [255, on('chest', 0, .02, -.3), { knee: [.6, .5, .1], point: 0 }], [257.4, r(.14, .6, .5), { knee: [.3, 1, .6] }]], land: 260 });
  N.hits.push({ f: 240.6, limb: 'rf', to: 'foreL', pow: .8, kind: 'guard', dir: [-1, 0, .3], sound: 'kick', solve: false });
  // f251.4 and with the same leg, not put down, the side kick on her crossed arms, his trunk laid over at 45 degrees
  N.k(251.4, { cy: 54, hy: 92, cl: -48, ct: 0, hp: -36, hr: 0, drop: .02, ap: 8 }).k(255.6, { cy: 52, hy: 90, cl: -52, hp: -38 }).k(260, { cy: 0, hy: 0, cl: -4, hp: 0, drop: .18, ap: 0 });
  N.hits.push({ f: 251.4, limb: 'rf', to: 'chest', pow: .9, kind: 'body', fold: 6, sound: 'kick', block: 'arms', solve: false });
  S.k(236, { cl: 14, cy: 14, drop: .14 }).k(240.6, { cy: -40, hy: -20, cl: 12, ct: -10, drop: .2 }).k(246, { cy: -14, hy: -8, cl: 8, ct: 0 }).k(251.4, { cy: 0, hy: 0, cl: 0, drop: .16 }).k(256, { cl: -14, drop: .14 }).k(260, { cl: -6 });
  S.hand('l', 236, c(-.24, -.1, .36)); shield(S, 'l', 240.6, 'side', { at: [.46, .24, .26], pole: [.4, -.8, .3], hold: 2.4, give: .08, back: null }); S.hand('l', 247, c(-.1, -.2, .4)).hand('l', 251.2, c(.12, -.16, .32, { pole: [-.8, -.5, 0] })).hand('l', 254, c(.12, -.16, .26, { pole: [-.8, -.5, 0] })).hand('l', 257.4, c(-.62, -.2, .2, { open: .8 })).hand('l', 260, c(-.6, -.2, .12));
  S.hand('r', 236, c(.3, -.24, .2)).hand('r', 240.6, c(.4, -.2, .0)).hand('r', 247, c(.16, -.1, .4)).hand('r', 251.2, c(-.1, -.08, .36, { pole: [.8, -.5, 0] })).hand('r', 254, c(-.1, -.08, .3, { pole: [.8, -.5, 0] })).hand('r', 257.4, c(.62, -.16, .2, { open: .8 })).hand('r', 260, c(.6, -.2, .1));
}
// ================================================================== rows 8-9: the kick straight up into her face, and the same kick from the other side (f259-287)
{
  const kickUp = (id, f0, hit, to, turn = [-12, -26, -22]) => { // written once, played for both lenses: `hit` is the frame the sole is on her face; `turn` how far her body is round, to the lens it is played for, at the hit, after it and at the end
    const t = take(id, f0, to, { place: BY_THE_WALL }), { N, S } = t, g = d => hit + d;
    S.k(f0, { x: 3.1, z: 0, yaw: PLUS, lead: 1, len: .62, wid: .36, drop: .14, cl: 8, cy: 0 }).k(g(-8), { x: 3.18, cl: 14, cy: 0, drop: .2 }).k(g(-2), { x: 3.36, cl: 24, cy: 4, drop: .3, yaw: PLUS + turn[0] / 2 }).k(g(0), { x: 3.38, cl: 24, yaw: PLUS + turn[0] }).k(g(1.6), { cl: -2, drop: .24 }).k(g(5), { x: 3.26, cl: -14, drop: .12, yaw: PLUS + turn[1] }).k(g(12), { x: 3.08, cl: 4, cy: 0, yaw: PLUS + turn[2] });
    N.k(f0, { x: 4.36, z: .02, yaw: MINUS, lead: 1, len: .62, wid: .36, drop: .14, cl: 2, cy: -8 }).k(g(-11), { x: 4.4, cl: -6, cy: -20, drop: .12 }).k(g(-8.4), { cl: 6, cy: -14 }).k(g(-4.6), { x: 4.3, cl: 34, cy: 26, hy: 0, hp: 10, drop: .5, ct: 10 }).k(g(-3), { x: 4.2, cl: -20, cy: 10, drop: .42, hp: -20 }).k(g(0), { x: 4.0, cl: -88, cy: -8, hy: 20, hp: -66, ct: 6, drop: .3, ap: 30, aim: .7 }).k(g(4.6), { x: 3.9, cl: -86, cy: -12, hy: 20, hp: -64, drop: .32, ap: 30 }).k(g(8), { x: 4.12, cl: -70, hp: -44, hy: 6, drop: .52, ap: 24, aim: .9 }).k(g(12.5), { x: 4.24, cl: -14, cy: 0, hp: -4, hy: 0, drop: .7, ct: 0, ap: 4 });
    N.kick('r', { from: g(-4), keys: [[g(-2.2), r(.02, .8, .26), { knee: [0, 1, .4], point: 30 }], [g(-1), on('chin', .0, -.18, -.1), { knee: [0, 1, .2], point: 6 }], [g(0), on('face', 0, -.02, -.02), { hit: true, knee: [0, .6, -.5], point: 0 }], [g(4.6), on('face', 0, .05, -.03), { knee: [0, .6, -.5], point: 0 }], [g(7), r(.1, .74, .5), { knee: [0, 1, .5], point: 10 }]], land: g(10.5), at: r(.2, 0, .34) });
    N.hits.push({ f: hit, limb: 'rf', to: 'face', pow: 1.05, kind: 'head', dir: [0, .8, .6], tail: 1.9, sound: 'crack', big: true, w: 5 });
    N.hand('l', f0, c(-.16, .02, .36)).hand('l', g(-8.4), c(-.16, -.02, .34)).hand('l', g(-4.6), c(-.1, .0, .34, { pole: [-.9, .1, 0] })).hand('l', g(0), c(-.36, -.2, -.66, { open: .6 })).hand('l', g(5), c(-.36, -.24, -.64, { open: .6 })).hand('l', g(12), c(-.2, -.16, .4));
    N.hand('r', f0, c(.18, -.12, .32)).hand('r', g(-8.4), c(.26, -.2, .3)).hand('r', g(-4.6), c(.34, -.4, .12)).hand('r', g(0), c(.6, -.3, -.2, { open: .6 })).hand('r', g(5), c(.56, -.3, -.1)).hand('r', g(12), c(.2, -.14, .34));
    S.hand('r', f0, c(.33, -.8, .06)).hand('r', g(-3), c(.34, -.5, .04)).hand('r', g(0), c(.4, -.4, .1)).hand('r', g(2.4), c(.76, .1, .1)).hand('r', g(5), c(.74, .06, .12)).hand('r', g(11), c(.24, -.04, .36)); S.hand('l', f0, c(-.33, -.84, -.02)).hand('l', g(-3), c(-.34, -.84, -.14)).hand('l', g(1.6), c(-.4, -.8, -.14)).hand('l', g(4), c(-.76, .0, .08)).hand('l', g(5), c(-.74, .06, .1)).hand('l', g(11), c(-.24, -.02, .38));
    return t;
  };
  kickUp('r8', 254, 272.8, 277, [40, 46, 40]); kickUp('r9', 262, 275, 289);
}
// ================================================================== row 10: he comes up with his back to her, and his kick goes the whole way round (f288-319)
{
  const t = take('r10', 285, 321, { place: BY_THE_WALL }), { N, S } = t;
  // she takes it on the cheek: her head is round before her shoulders know, the shoulders take the hips, the hips take the feet, and she is gone out of the picture
  S.k(285, { x: 3.2, z: 0, yaw: PLUS, lead: 1, len: .6, wid: .36, drop: .1, cl: 4, cy: 0, ct: 0 }).k(297, { x: 3.26, cl: 14, cy: 14, drop: .2 }).k(303.2, { x: 3.3, z: 0, cy: 0, cl: 12, ct: 0, drop: .18, yaw: PLUS, aim: 1, ay: 0, ap: 0, ar: 0 });
  S.k(304.8, { aim: 0, ay: -66, ap: -14, ar: -18, cy: -26, ct: -14, x: 3.28, z: .05 }).k(306.6, { yaw: PLUS - 44, cy: -46, ct: -30, cl: 8, hy: -14, x: 3.16, z: .3, drop: .1, ay: -60 }).k(309, { yaw: PLUS - 104, cy: -40, ct: -34, cl: 20, x: 2.86, z: .92, drop: .2, ay: -44 }).k(312, { yaw: PLUS - 160, cy: -20, ct: -24, cl: 34, x: 2.36, z: 1.7, drop: .3, ay: -26 }).k(316, { yaw: PLUS - 186, cy: 0, hy: 0, ct: -8, cl: 40, x: 1.9, z: 2.3, drop: .34 }).k(321, { x: 1.8, z: 2.5 });
  // wound up with his back to her; then head, shoulders, hips and leg go round one after the other, and the leg takes him on past her
  N.k(285, { x: 4.5, z: .04, yaw: MINUS - 214, lead: 0, len: .4, wid: .4, drop: .46, cl: 30, cy: 0, hy: 0, aim: 0, ap: -10, ay: 0 }).k(291, { yaw: MINUS - 200, drop: .22, cl: 14, cy: -26, hy: -10, x: 4.5 }).k(295, { yaw: MINUS - 190, cy: -40, hy: -16, ay: 0, ap: 0, drop: .26, cl: 10, x: 4.46 }).k(297.6, { aim: 1, yaw: MINUS - 142, cy: 10, hy: -10, drop: .2, cl: 2, ct: 0 });
  N.k(299.6, { yaw: MINUS - 84, cy: 40, hy: 6, cl: -10, ct: 14, drop: .08, hp: -6, hr: 6, x: 4.36 }).k(301.4, { yaw: MINUS - 36, cy: 30, hy: 34, cl: -32, ct: 30, hp: -20, hr: 26, drop: .0, x: 4.32 }).k(303.2, { yaw: MINUS + 14, cy: 4, hy: 54, cl: -44, ct: 34, hp: -26, hr: 32, drop: -.03, x: 4.28 }).k(305.6, { yaw: MINUS + 66, cy: -22, hy: 48, cl: -40, ct: 30, hp: -20, hr: 26, drop: .0, aim: .5 }).k(308.4, { yaw: MINUS + 96, cy: -10, hy: 20, cl: -10, ct: 10, hp: 0, hr: 0, drop: .16, x: 4.2, aim: 1 }).k(311.6, { yaw: MINUS + 84, cy: -6, hy: 0, cl: 14, ct: 0, drop: .3 }).k(316, { yaw: MINUS + 36, cy: -10, cl: 14, drop: .24, aim: 1, x: 4.1 }).k(321, { yaw: MINUS + 14, x: 3.96, cy: 0, cl: 10, drop: .18 });
  N.kick('r', { from: 297.4, keys: [[299.4, r(.5, .5, -.62), { knee: [.7, .5, .2], point: 40 }], [300.9, r(.92, 1.12, -.3), { knee: [.6, .8, 0], point: 40 }], [302.1, r(.8, 1.56, .36), { knee: [.5, .8, .1], point: 40 }], [303.2, on('cheekL', -.02, .06, -.02), { hit: true, knee: [.3, .9, .2], point: 36, out: 1 }], [304.4, r(-.2, 1.7, .84), { knee: [.3, .9, .2], point: 36 }], [306, r(-.62, 1.6, .6), { knee: [.1, .9, .3], point: 36 }], [307.6, r(-.66, 1.08, .5), { knee: [0, 1, .5], point: 30 }], [309.4, r(-.3, .4, .42), { knee: [0, 1, .6], point: 16 }]], land: 311.4 });
  N.hits.push({ f: 303.2, limb: 'rf', to: 'cheekL', pow: 1.35, kind: 'head', dir: [-1, .16, .2], tail: 2.4, sound: 'crack', big: true, w: 6, grade: 4, knock: 0 });
  N.hand('r', 285, c(.3, -.4, .2)).hand('r', 293, c(.2, -.3, .34)).hand('r', 296.4, c(.6, .0, .2, { open: .4 })).hand('r', 299, c(.86, .3, -.06, { open: .9 })).hand('r', 301.4, c(.86, .2, -.28, { open: .9 })).hand('r', 303.6, c(.7, -.16, -.5, { open: .8 })).hand('r', 307, c(.7, .0, -.2, { open: .7 })).hand('r', 311, c(.5, -.1, .3)).hand('r', 316, guard('r'));
  N.hand('l', 285, c(-.3, -.4, .2)).hand('l', 293, c(-.4, -.24, -.06)).hand('l', 296.4, c(-.76, .06, -.2, { open: .4 })).hand('l', 299, c(-.88, .2, .1, { open: .9 })).hand('l', 301.4, c(-.8, .24, .34, { open: .9 })).hand('l', 303.6, c(-.66, .1, .5, { open: .8 })).hand('l', 307, c(-.86, .2, .06, { open: .8 })).hand('l', 311, c(-.6, .0, .3)).hand('l', 316, guard('l'));
  S.hand('l', 285, hang('l', -.02)).hand('l', 298, c(-.34, -.84, -.1)).hand('l', 303.4, c(-.36, -.8, -.08)).hand('l', 306, c(-.7, -.4, .3, { open: .8 })).hand('l', 309, c(-.76, .16, .4, { open: 1 })).hand('l', 315, c(-.5, -.1, .6, { open: .9 }));
  S.hand('r', 285, guard('r')).hand('r', 298, c(.3, -.3, .1)).hand('r', 303.4, c(.28, -.2, .26)).hand('r', 306, c(.74, -.1, .3, { open: .8 })).hand('r', 309, c(.8, .26, .16, { open: 1 })).hand('r', 315, c(.5, .1, .6, { open: .9 }));
}
// ================================================================== rows 11-14: the stand-off, faces only (cut from 11 s to 3.8)
{
  const t = take('r11', 316, 354, { place: ASIDE }), { N, S } = t; // she catches herself on the pillar and comes up with his mark on her cheek
  N.k(316, { x: 5.6, z: 0, yaw: MINUS });
  S.k(316, { x: 3.0, z: .34, yaw: PLUS - 44, lead: -.6, len: .5, wid: .46, drop: .3, cl: 40, ct: -20, cy: -20, aim: 0, ap: -24, ay: -10 }).k(323, { x: 2.94, z: .1, yaw: PLUS - 20, cl: 34, ct: -8, cy: 0 }).k(328, { aim: .1, ap: -20, ay: -14 }).k(334, { cl: 14, ct: 0, yaw: PLUS, drop: .14, cy: 10 }).k(338, { aim: 1, ap: -4, ay: 0 }).k(354, { cl: 7, cy: 4, ap: -3 });
  S.hand('l', 316, c(-.5, -.1, .3, { open: 1 })).hand('l', 323, w(2.96, 1.3, -.42, { open: 1, fing: [-.3, 1, 0], palm: [0, 0, -1], pole: [-.4, -.8, 0] })).hand('l', 337, w(2.96, 1.3, -.42, { open: 1, fing: [-.3, 1, 0], palm: [0, 0, -1], pole: [-.4, -.8, 0] })).hand('l', 350, c(-.3, -.5, .16));
  S.hand('r', 316, c(.3, -.1, .3, { open: .8 })).hand('r', 326, c(.26, -.34, .3)).hand('r', 334, me('cheekL', .02, -.06, .1, { open: .9, fing: [-.5, .8, .1], palm: [0, 0, -1], pole: [.6, -.8, 0] })).hand('r', 339, me('cheekL', .06, -.12, .1, { open: .9, fing: [-.5, .8, .1], palm: [0, 0, -1], pole: [.6, -.8, 0] })).hand('r', 345, c(.24, -.3, .3)).hand('r', 352, c(.3, -.5, .1));
}
{
  const t = take('r12', 452, 482, { place: ASIDE }), { N, S } = t; // he looks back at her, breathing
  S.k(452, { x: 2.94, z: 0, yaw: PLUS, cl: 6 }); N.k(452, { x: 5.6, z: 0, yaw: MINUS, lead: 1, len: .6, drop: .14, cl: 10, cy: -14 }).k(460, { cl: 6, ap: 1 }).k(470, { cl: 12, ap: -2 }).k(482, { cl: 7, ap: 0 });
  N.hand('l', 452, guard('l', .2, -.2, .4)); N.hand('r', 452, guard('r', .2, -.24, .3));
}
{
  const t = take('r13', 560, 590, { place: ASIDE }), { N, S } = t; // she wipes the cheek with the back of her hand: the long look, then her head goes down and her eyes stay up
  N.k(560, { x: 5.6, z: 0, yaw: MINUS }); S.k(560, { x: 2.94, z: 0, yaw: PLUS, lead: 1, len: .6, drop: .08, cl: 4, cy: 10, ar: 4 }).k(572, { cl: 6, ar: -3, cy: 4 }).k(583, { cl: 8, ap: -6 }).k(590, { cl: 18, ap: -8, x: 3.1, drop: .16 });
  S.hand('r', 560, c(.14, .1, .28, { pole: [.8, -.5, 0] })).hand('r', 567, c(.3, .02, .3, { pole: [.8, -.5, 0] })).hand('r', 576, c(.32, -.5, .14)).hand('r', 590, c(.3, -.3, .2)); S.hand('l', 560, c(-.2, -.6, .08, { pole: [.1, -.2, -1] })).hand('l', 590, c(-.2, -.24, .4));
}
{
  const t = take('r14', 586, 601, { place: ASIDE }), { N, S } = t; // and he comes
  S.k(586, { x: 2.6, z: 0, yaw: PLUS }); N.k(586, { x: 5.6, z: 0, yaw: MINUS, lead: 1, len: .7, drop: .16, cl: 10, cy: 0 }).k(592, { x: 5.4, cl: 26, drop: .26, cy: -16 }).k(596, { x: 4.9, cy: 20, cl: 20, drop: .16 }).k(601, { x: 3.9, cy: -30, cl: 14 });
  N.hand('l', 586, guard('l', .2, -.2, .4)).hand('l', 596, c(-.34, -.3, .1)).hand('l', 601, c(-.2, -.1, .6)); N.hand('r', 586, guard('r', .2, -.24, .3)).hand('r', 595, c(.26, -.2, .4)).hand('r', 599, c(.46, .1, -.1)).hand('r', 601, c(.46, .24, -.1));
}
// ================================================================== rows 15-20: her two big swings, his whole turn, and the kick that sends him into the wall (f600-713)
const LANE = { x: -3, z: 1.2, rot: 0 }; // clear of the pier, all the way to the wall at x 14.5
{ // row 15: over the top, again over the top with all of her wound up behind it, then low; he takes them on the forearm and with both palms, and turns away
  const t = take('r15', 596, 637, { place: LANE }), { N, S } = t;
  S.k(596, { x: 6.9, z: 0, yaw: PLUS, lead: 1, len: .74, wid: .36, drop: .14 }).k(606, { x: 7.3 }).k(615, { x: 7.12 }).k(620, { x: 7.4 }).k(627.4, { x: 7.5 }).k(637, { x: 7.42 });
  N.k(596, { x: 8.7, z: 0, yaw: MINUS, lead: 1, len: .7, wid: .36, drop: .14, cl: 14 }).k(606, { x: 8.42, cl: -2, cy: 20 }).k(613, { x: 8.4, cy: 8, cl: 4 }).k(620.4, { x: 8.52, cl: -6, cy: -14, drop: .2 }).k(627.4, { x: 8.66, cy: 6, cl: 14, drop: .2 }).k(630.6, { cy: 10, cl: 6, yaw: MINUS, aim: 1 }).k(633.6, { cy: 38, yaw: MINUS + 70, aim: 0, ay: 20 }).k(637, { yaw: MINUS + 180, cy: 30, ay: 40 });
  punch(S, 'r', 606.4, stop('l', .58, .16), { kind: 'over', n: 3, wind: 40, turn: 66, hold: 2.6, r: 3.4, hit: true, on: 'foreL', pow: .5, back: c(.36, -.34, .24), solve: false });
  N.hand('l', 600, guard('l')).hand('l', 603, c(-.24, -.06, .3)); shield(N, 'l', 606.4, 'high', { hold: 2.8, back: c(-.2, .1, .36), r: 3.8 });
  N.hand('r', 600, guard('r')).hand('r', 606, c(.26, -.24, .24)).hand('r', 613, c(.22, -.1, .32));
  // f612-620 wound as far back as she goes, the trunk past side-on, and over
  S.k(615, { cy: -84, hy: -44, cl: -6, ct: 8, drop: .16 }); S.hand('r', 615.4, c(.56, .12, -.42, { pole: [.8, -.2, -.4] })).hand('r', 618.4, c(.4, .74, .1, { pole: [.8, .4, -.1] })).hand('r', 620.4, stop('l', .62, .16, { hit: true, pole: [.8, .4, -.1] })).hand('r', 623, stop('l', .62, .16, { pole: [.8, .4, -.1] })).hand('r', 627, c(.42, -.42, .1));
  S.hand('l', 615, c(-.06, -.02, .58)).hand('l', 620.4, c(-.34, -.3, .02));
  S.k(617.4, { cy: -70, hy: -36 }).k(620.8, { cy: 80, hy: 50, cl: 22, ct: -8 }).k(623, { cy: 78, hy: 46 });
  S.hits.push({ f: 620.4, limb: 'rh', to: 'foreL', pow: .8, kind: 'guard', solve: false, sound: 'block' });
  N.hand('l', 617, c(-.22, .1, .34)); shield(N, 'l', 620.4, 'high', { hold: 2.6, give: .1, back: null }); N.hand('r', 617, c(.2, -.04, .3)).hand('r', 620.2, c(.16, .26, .44, { pole: [.8, -.5, .1] })).hand('r', 623, c(.16, .2, .4, { pole: [.8, -.5, .1] }));
  // f625-630 the other fist, low and straight; both his palms put it down
  punch(S, 'l', 627.4, on('belly', 0, .04, -.18), { kind: 'low', n: 2.8, wind: null, turn: 60, lean: 26, hold: 2.4, r: 3, on: 'foreR', lands: 'guard', pow: .4, other: null, solve: false });
  S.k(627.8, { cy: -58, hy: -34 }).k(634, { cy: -10, hy: -8, cl: 8 });
  N.hand('l', 627.2, on('wristL', -.08, .26, .02, { open: 1, fing: [.6, -.1, .7], palm: [0, -1, 0] })).hand('l', 629.8, on('wristL', -.08, .24, .02, { open: 1, fing: [.6, -.1, .7], palm: [0, -1, 0] })).hand('l', 634, c(-.5, .0, .2)).hand('l', 637, c(-.7, .06, .06));
  N.hand('r', 627.2, on('wristL', .1, .19, .1, { open: 1, fing: [-.6, -.1, .7], palm: [0, -1, 0] })).hand('r', 629.8, on('wristL', .1, .18, .1, { open: 1, fing: [-.6, -.1, .7], palm: [0, -1, 0] })).hand('r', 634, c(.3, -.2, .2)).hand('r', 637, c(.5, -.1, .1));
}
{ // row 16: a whole turn, the head first, then the shoulders, the pelvis, and the leg over her head; she goes under it and her knee comes up
  const t = take('r16', 629, 658, { place: { x: -11, z: 0, rot: 0 } }), { N, S } = t;
  S.k(629, { x: 7.5, z: 0, yaw: PLUS, lead: 1, len: .72, wid: .36, drop: .14, cl: 10 }).k(637, { x: 7.42, cl: 6, drop: .14 }).k(641.4, { x: 7.16, cl: 16, drop: .5, ct: 12 }).k(645.4, { x: 7.14, cl: 18, drop: .54 }).k(650, { x: 7.42, cl: 8, drop: .16, ct: 0 }).k(658, { x: 7.72, cl: -10, hy: 30, cy: 14, drop: .06, hp: -8 });
  N.k(629, { x: 8.64, z: 0, yaw: MINUS, lead: 1, len: .5, wid: .36, drop: .16, cl: 8, cy: 6, aim: 1, ay: 0 }).k(631, { cy: 30, aim: .4, ay: 20 }).k(633, { yaw: MINUS + 80, aim: 0, ay: 40, cy: 36, cl: 6 }).k(635.4, { yaw: MINUS + 168, ay: 46, aim: 0, cy: 38, drop: .1 }).k(637.4, { aim: 1, ay: 0, yaw: MINUS + 232, cy: 40, hy: 6 }).k(639.6, { yaw: MINUS + 306, cy: 34, hy: 30, cl: -34, ct: 14, hp: -24, hr: 14, drop: .0, x: 8.5 }).k(642, { yaw: MINUS + 362, cy: 2, hy: 52, cl: -54, ct: 12, hp: -32, hr: 18 }).k(645.4, { yaw: MINUS + 400, cy: -10, hy: 48, cl: -48, ct: 8, hp: -28, hr: 14 }).k(650, { yaw: MINUS + 430, cy: 10, hy: 10, cl: -6, ct: 0, hp: 0, hr: 0, drop: .14, x: 8.6 }).k(658, { yaw: MINUS + 372, cy: 0, hy: 0, cl: 6 });
  N.kick('r', { from: 636.4, keys: [[638.8, w(8.7, .8, -.72), { knee: [.8, .5, .3], point: 40 }], [640.8, w(7.86, 1.5, -.66), { knee: [.6, .8, 0], point: 40 }], [644.4, w(7.6, 1.64, -.3), { knee: [.3, .9, .2], point: 34 }], [647, w(7.7, 1.36, .3), { knee: [.1, .9, .3], point: 34 }], [649, w(8.3, .7, .5), { knee: [0, 1, .5], point: 20 }]], land: 651 });
  N.hits.push({ f: 642.2, limb: 'rf', to: null, pow: 0, kind: 'guard', solve: false, sound: 'swishbig' });
  N.hand('r', 629, c(.2, -.2, .4)).hand('r', 635, c(.62, .0, .12)).hand('r', 639, c(.76, .1, -.06, { open: .6 })).hand('r', 643, c(.6, -.2, -.3)).hand('r', 650, c(.42, -.2, .12, { open: .6 })).hand('r', 658, c(.3, -.14, .34));
  N.hand('l', 629, c(-.24, -.2, .36)).hand('l', 635, c(-.66, .02, .02)).hand('l', 642, c(-.4, -.1, .36)).hand('l', 650, c(-.3, -.2, .3)).hand('l', 658, guard('l'));
  S.hand('l', 629, c(-.24, -.2, .4)).hand('l', 640, c(-.4, -.22, .36, { open: .7 })).hand('l', 645, c(-.44, -.24, .3, { open: .7 })).hand('l', 652, c(-.3, -.2, .36)).hand('l', 658, c(-.3, -.1, .36)); S.hand('r', 629, c(.3, -.3, .1)).hand('r', 641, c(.26, -.2, .3)).hand('r', 652, guard('r')).hand('r', 658, c(.38, -.3, .0));
  S.kick('r', { from: 651.6, keys: [[655.4, r(.1, .7, .24), { knee: [0, 1, .8], point: 20 }], [657.6, r(.08, .84, .3), { knee: [0, 1, .7], point: 10 }]], land: 662 });
}
const LEGS = { knee: [0, 0, 1], kf: 'h', point: 50 };
{ // rows 17-18: her boot takes his knee away; he goes over it on his face, his legs flying up behind; she has coiled right down: her whole body turns and the fist goes into his middle and takes him off his feet
  const t = take('r17', 652, 686, { place: LANE, toLens: SIDE_ON }), { N, S } = t;
  S.k(652, { x: 7.46, z: 0, yaw: PLUS, lead: 1, len: .6, wid: .36, drop: .1, cl: 4, cy: 0, ct: 0 }).k(657.4, { x: 7.52, cl: -8, hy: 30, cy: 16, hp: -10, drop: .06 }).k(660, { x: 7.56, cl: -16, hy: 40, cy: 20, hp: -16 }).k(662.2, { x: 7.66, z: -.04, cl: -10, hy: 48, cy: 40, hp: -14, drop: .16, ap: -8 }).k(663.8, { x: 7.66 });
  S.kick('r', { from: 650, keys: [[657, r(.12, .7, .3), { knee: [.1, 1, .7], point: 10 }], [660, r(.14, .86, .3), { knee: [.2, 1, .7], point: 0 }], [662.2, on('kneeL', .02, .02, .1), { hit: true, knee: [.3, .8, .2], point: -10 }], [663.8, on('kneeL', .02, -.02, .06), { knee: [.3, .8, .2], point: -10 }], [666, r(.26, .3, .1), { knee: [.3, 1, .5], point: 10 }]], land: 668 });
  S.hits.push({ f: 662.2, limb: 'rf', to: 'kneeL', pow: .95, kind: 'leg', dir: [0, -.3, 1], sound: 'knee', big: true, solve: false, grade: 3, knock: 0 });
  // the coil: away from him, over the bent leg; and the turn: 160 degrees of shoulders, the hips first
  S.k(666, { x: 7.4, z: -.3, cl: 12, hy: -10, cy: -40, hp: 0, drop: .26, len: .9, wid: .44, ap: 0 }).k(670, { x: 7.26, z: -.42, cl: 26, hy: -54, cy: -92, ct: -12, drop: .44, len: 1.0, aim: .8, ap: -6 }).k(673.4, { x: 7.26, cl: 30, hy: -52, cy: -98, drop: .52 }).k(675, { hy: 10, cy: -40, x: 7.5 }).k(676.4, { x: 8.02, z: -.36, cl: 28, hy: 56, cy: 66, ct: 4, drop: .4, len: 1.2 }).k(678.6, { x: 8.14, hy: 58, cy: 74, cl: 16, ct: 0, drop: .3, ap: 4 }).k(686, { x: 8.16, hy: 54, cy: 68, cl: 12, drop: .28 });
  S.hand('l', 652, guard('l')).hand('l', 660, c(-.36, .02, .3)).hand('l', 666, c(-.2, -.1, .44)).hand('l', 673.4, c(-.1, .02, .5)).hand('l', 676.4, c(-.44, -.2, -.14)).hand('l', 686, c(-.42, -.3, -.12));
  S.hand('r', 652, guard('r')).hand('r', 660, c(.4, -.24, .1)).hand('r', 666, c(.5, -.4, -.16)).hand('r', 670, c(.52, -.44, -.42, { pole: [.5, -.2, -.8] })).hand('r', 674, c(.5, -.5, -.42, { pole: [.5, -.2, -.8] })).hand('r', 676.4, on('belly', -.04, .0, -.02, { hit: true, pole: [.6, -.7, -.3] })).hand('r', 677.4, on('belly', -.04, .0, .02, { pole: [.6, -.7, -.3] })).hand('r', 679, w(9.48, 1.16, -.16, { pole: [.2, -.9, -.2] })).hand('r', 686, w(9.48, 1.1, -.16, { pole: [.2, -.9, -.2] }));
  S.hits.push({ f: 676.4, limb: 'rh', to: 'belly', pow: 1.5, kind: 'body', fold: 26, dir: [0, .4, 1], sound: 'crack', big: true, grade: 4, knock: 0 });
  N.k(652, { x: 8.72, z: .1, yaw: MINUS, lead: 1, len: .62, wid: .4, drop: .14, cl: 6, cy: 4, aim: 1, ap: 0 }).k(660, { x: 8.66, cl: 8 }).k(662.2, { x: 8.64, cl: 12, drop: .16, lift: 0, hp: 0 }).k(664, { cl: 26, hp: 0, drop: .24, aim: .7, ap: 14 }).k(667, { x: 8.88, cl: 14, drop: .2, aim: .2, ap: 24 }).k(670.4, { x: 9.2, drop: .04, cl: 4, ap: 18 }).k(675.6, { x: 9.44, drop: 0, cl: 6, ap: 6, lift: .06 }).k(676.4, { x: 9.44, lift: .06, drop: 0 }, { in: 0, out: 1 }).k(678, { x: 9.84, lift: .22, drop: 0, cl: 50, ap: -20, aim: 0 }).k(680.4, { x: 10.7, lift: .44, cl: 34 }).k(683, { x: 11.9, lift: .58, cl: 10, ap: 0 }).k(686, { x: 13.5, lift: .7, cl: 0 });
  N.fly([[662.4, [0, 1, 0], [-1, 0, 0]], [665, [-.42, .9, 0], [-.9, -.42, 0]], [667.6, [-.86, .5, 0], [-.5, -.86, 0]], [670.4, [-.99, .04, 0], [-.04, -.99, 0]], [676.2, [-.92, -.39, 0], [.39, -.92, 0]], [678.2, [-1, .0, 0], [0, -1, .12]], [680.6, [-.94, -.3, .1], [.2, -.7, .6]], [683, [-.76, -.62, 0], [.1, -.1, 1]], [686, [-.5, -.86, 0], [-.2, .1, .97]]]);
  N.kick('l', { from: 662.3, keys: [[663.6, r(-.12, .26, -.2), { knee: [0, .4, 1], kf: 'h', point: 30 }], [666, h(-.14, -.66, -.56), LEGS], [670, h(-.16, -.8, -.5), LEGS], [676, h(-.18, -.66, -.62), LEGS], [678.2, h(-.16, -.6, .62), LEGS], [681, h(-.2, -.72, .56), LEGS], [686, h(-.3, -.88, .1), LEGS]], land: 700 });
  N.kick('r', { from: 666, keys: [[668.4, h(.12, -.86, -.3), LEGS], [671, h(.18, -.84, -.42), LEGS], [676, h(.2, -.72, -.54), LEGS], [678.4, h(.16, -.56, .66), LEGS], [681, h(.2, -.66, .62), LEGS], [686, h(.3, -.86, .22), LEGS]], land: 700 });
  N.hand('l', 652, guard('l')).hand('l', 661, c(-.24, -.1, .44)).hand('l', 664.4, c(-.4, .1, .6, { open: .8 })).hand('l', 668, c(-.3, .66, .5, { open: 1 })).hand('l', 676, c(-.3, .5, .66, { open: 1 })).hand('l', 678.6, c(-.4, .2, .84, { open: 1 })).hand('l', 686, c(-.6, .4, .4, { open: .8 }));
  N.hand('r', 652, guard('r')).hand('r', 661, c(.26, -.14, .4)).hand('r', 664.4, c(.6, .0, .4, { open: .8 })).hand('r', 668, c(.7, .34, .3, { open: 1 })).hand('r', 676, c(.6, .3, .5, { open: 1 })).hand('r', 678.6, c(.4, .16, .84, { open: 1 })).hand('r', 686, c(.62, .36, .4, { open: .8 }));
}
const flight = (id, from, to, xs, keys, shape) => { // he is in the air, turned over once along his own length on the way to the wall
  const t = take(id, from, to, { place: LANE }), { N } = t; N.k(from, { z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0 }); for (const [f, x, lift] of xs) N.k(f, { x, lift }); N.fly(keys);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: from - 2, keys: shape.map(([f, sp, ah]) => [f, h(s * sp, -.88, ah + s * .12), LEGS]), land: to + 12 }); }
  return t;
};
{ // row 19: and by the lens, his feet going over
  const { N, S } = flight('r19', 681, 694, [[681, 11.0, .5], [687, 14.05, .78], [692.4, 16.95, .86], [694, 17.05, .84]], [[681, [-.86, -.5, 0], [.1, -.2, 1]], [687, [-.46, -.88, 0], [-.4, .3, .86]], [692.4, [-.14, -1, 0], [-1, .14, .1]], [694, [-.1, -1, 0], [-1, .1, 0]]], [[681, .3, .1], [687, .34, .3], [692.4, .4, .2]]);
  N.hand('l', 681, c(-.6, .4, .3, { open: .8 })).hand('l', 688, c(-.7, .2, .2, { open: .8 })).hand('l', 692.4, c(-.78, .1, -.1, { open: 1 })); N.hand('r', 681, c(.62, .36, .2, { open: .8 })).hand('r', 688, c(.7, .3, .1, { open: .8 })).hand('r', 692.4, c(.78, .16, -.1, { open: 1 }));
  S.k(681, { x: 8, z: 0, yaw: PLUS });
}
{ // row 20: flat on the wall, head down; the wall gives; he comes off it turning and lands on hands and knees
  const t = take('r20', 688, 716, { place: LANE }), { N, S } = t;
  N.k(688, { x: 15.9, lift: .9, z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .1 }).k(692.8, { x: 17.08, lift: 1.0 }, { in: 1.6 }).k(697.6, { x: 17.1, lift: .96 }).k(701, { x: 17.0, lift: .66 }).k(705, { x: 16.72, lift: 0, drop: .18 }).k(709.4, { x: 16.36, lift: 0, drop: .56 }).k(712, { x: 16.3, drop: .54 }).k(714, { x: 16.2, drop: .8 }).k(716, { drop: .82 });
  N.fly([[688, [-.7, -.7, 0], [-.7, .6, .3]], [692.8, [.06, -1, .1], [-1, -.06, 0]], [698, [.1, -1, .12], [-1, -.1, 0]], [703, [-.4, -.8, .4], [-.6, .4, .7]], [707, [-.86, -.1, .4], [-.3, -.6, .7]], [710, [-.96, .24, .1], [-.2, -.97, .1]], [713.6, [-1, .02, 0], [0, -1, 0]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 686, keys: [[688, h(s * .3, -.86, .2), LEGS], [693, h(s * .42, -.82, .06 + s * .1), LEGS], [698, h(s * .44, -.74, .3), LEGS], [703, h(s * .3, -.62, .5), LEGS], [707, h(s * .2, -.5, .56), LEGS], [710.4, h(s * .1, -.36, .46), LEGS], [712, h(s * .1, -.4, .4), LEGS], [714.4, h(s * .12, -.92, .04), LEGS]], land: 730 }); }
  N.hand('l', 688, c(-.7, .3, .2, { open: 1 })).hand('l', 693, c(-.8, .12, -.12, { open: 1 })).hand('l', 698, c(-.76, .1, -.08, { open: 1 })).hand('l', 703, c(-.5, .3, .4, { open: 1 })).hand('l', 709.6, w(18.5 - 3, .06, .3, { open: 1 })).hand('l', 712.4, w(18.5 - 3, .06, .3, { open: 1 })).hand('l', 716, w(18.4 - 3, .06, .34, { open: 1 }));
  N.hand('r', 688, c(.7, .3, .2, { open: 1 })).hand('r', 693, c(.8, .1, -.12, { open: 1 })).hand('r', 698, c(.78, .1, -.08, { open: 1 })).hand('r', 703, c(.5, .4, .4, { open: 1 })).hand('r', 709.6, w(18.5 - 3, .06, -.3, { open: 1 })).hand('r', 712.4, w(18.5 - 3, .06, -.3, { open: 1 })).hand('r', 716, w(18.4 - 3, .06, -.34, { open: 1 }));
  N.k(688, { ap: 0 }).k(693.6, { ap: -20 }).k(698, { ap: 14 }).k(710, { ap: 20 }).k(714.4, { ap: -6 });
  N.hits.push({ f: 692.8, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'wall', wall: 'wall', big: true, grade: 4, own: 1 }, { f: 713.4, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fall', grade: 2, own: .8, stop: 0 });
  S.k(688, { x: 12.8, z: -.4, yaw: PLUS, lead: .4, len: .4, wid: .44, drop: .06, cl: 4, cy: 10 }).k(716, { x: 13.0, cy: -4, cl: 6 }); S.hand('l', 688, hang('l', .04)).hand('l', 716, hang('l', .1)); S.hand('r', 688, c(.36, -.8, .1)).hand('r', 716, hang('r', .04));
}
// ================================================================== rows 21-24: on the floor, up on one hand, and the kick that drives her back (f714-815)
{ // row 21: his hand comes down on the floor, his head goes down on it; he lifts it again
  const t = take('r21', 710, 756, { place: LANE }), { N, S } = t;
  S.k(710, { x: 12, z: -.4, yaw: PLUS });
  N.k(710, { x: 16.2, z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .76, ap: 40, ay: -6 }).k(715, { drop: .79, ap: 52, ay: -20 }).k(720, { ap: 58, ay: -26, ar: 4 }).k(724.4, { ap: 34, ay: 30, ar: 0 }).k(731, { ap: 44, ay: 70, ar: 0 }).k(748, { ap: 47, ay: 72, ar: 0 }).k(754, { ap: 66, ay: 10, ar: 0, drop: .74 });
  N.fly([[710, [-1, .16, 0], [-.1, -1, 0]], [716, [-1, .1, 0], [-.1, -1, .1]], [725, [-1, .04, 0], [0, -1, .16]], [748, [-1, .05, 0], [0, -1, .16]], [755, [-.95, .3, 0], [-.3, -.95, .2]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 706, keys: [[710, h(s * .12, -.9, .1), LEGS], [735, h(s * .16, -.92, .04), LEGS], [756, h(s * .16, -.9, .1), LEGS]], land: 780 }); }
  N.hand('l', 710, w(15.3, .5, .6, { open: 1 })).hand('l', 713, w(15.1, .4, .56, { open: 1 })).hand('l', 716, w(15.02, .06, .5, { open: 1, fing: [.3, -.2, 1], palm: [0, -1, 0], pole: [-.8, -.2, .3], hit: true })).hand('l', 748, w(15.02, .06, .5, { open: .9, fing: [.3, -.2, 1], palm: [0, -1, 0], pole: [-.8, -.2, .3] })).hand('l', 756, w(15.06, .06, .5, { open: 1, fing: [.3, 0, 1], palm: [0, -1, 0], pole: [-.8, -.2, .3] }));
  N.hand('r', 710, w(15.25, .06, -.4, { open: 1 })).hand('r', 756, w(15.25, .06, -.4, { open: 1 }));
  N.hits.push({ f: 716, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'slap' }, { f: 725, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'thud' });
}
{ // rows 22-24: over on his side, up, round on his hand, and his right leg goes in as she arrives
  const t = take('r22', 750, 818, { place: LANE }), { N, S } = t;
  N.k(750, { x: 16.0, z: 0, yaw: MINUS, aim: .1, ap: 30, cl: 0, hp: 0, cy: 0, hy: 0, ct: 0, drop: .74, lead: 1, len: .6, wid: .5 }).k(757, { drop: .72, ap: 10 }).k(764, { drop: .7, x: 15.96, aim: .8, ap: 0 }).k(769, { drop: .56, x: 15.86, aim: 1, cl: 18, cy: 10 }).k(773, { drop: .44, cl: -6, ct: 26, cy: 20, hy: 14 }).k(779, { drop: .34, x: 15.72, cl: -52, ct: 34, cy: 34, hy: 62, hp: -34, hr: 14 }).k(783.4, { x: 15.6, drop: .28, cl: -58, ct: 36, cy: 40, hy: 80, hp: -40, hr: 16 }).k(795, { x: 15.56, cl: -54, ct: 32, hy: 78, hp: -38, drop: .3 }).k(803, { cl: 6, ct: 10, cy: 6, hy: 20, hp: 0, hr: 0, drop: .42, x: 15.6 }).k(810, { cl: 18, ct: 0, cy: -10, hy: 0, drop: .28, len: 1.0 }).k(818, { cl: 12, cy: -14, drop: .26, x: 15.5 });
  N.fly([[750, [-.96, .28, 0], [-.28, -.96, .1]], [757, [-.3, .9, .3], [-.6, -.2, .75]], [763, [.3, .94, .1], [-.9, .3, .34]]], 770);
  N.kick('l', { from: 746, keys: [[750, h(-.14, -.9, .1), LEGS], [757, w(15.5, .1, .5), { knee: [-.4, .8, .4], point: 40 }], [761, w(15.24, .02, .36), { knee: [-.2, 1, .4], point: 10 }], [765, w(15.3, .02, .32), { knee: [-.2, 1, .4], point: 0 }]], land: 768 });
  N.kick('r', { from: 746, keys: [[750, h(.16, -.9, .1), LEGS], [757, w(15.6, .1, .1), { knee: [.2, .8, .6], point: 40 }], [762, w(15.12, .02, -.2), { knee: [.2, 1, .4], point: 10 }], [766, w(15.4, .1, -.2), { knee: [.2, 1, .4], point: 0 }]], land: 770 });
  N.hand('l', 750, w(15.1, .06, .46, { open: 1 })).hand('l', 757, w(15.6, .3, .7, { open: 1 })).hand('l', 762, w(16.4, .06, .56, { open: 1, fing: [.2, 0, -1], palm: [0, -1, 0], pole: [-.9, .2, 0] })).hand('l', 768, w(16.46, .06, .6, { open: 1, fing: [.2, 0, -1], palm: [0, -1, 0], pole: [-.9, .2, 0] })).hand('l', 772, w(16.3, .3, .7, { open: 1 })).hand('l', 776, w(16.42, .06, .62, { open: 1, fing: [.2, 0, -1], palm: [0, -1, 0], pole: [-.9, .2, 0] })).hand('l', 797, w(16.42, .06, .62, { open: 1, fing: [.2, 0, -1], palm: [0, -1, 0], pole: [-.9, .2, 0] })).hand('l', 804, c(-.4, -.4, .3, { open: .6 })).hand('l', 812, guard('l', .24, -.16, .4)).hand('l', 818, guard('l', .24, -.16, .4));
  N.hand('r', 750, w(15.25, .06, -.4, { open: 1 })).hand('r', 758, w(15.5, .06, -.4, { open: 1 })).hand('r', 764, c(.3, .5, .2, { open: 1, pole: [.9, .1, 0] })).hand('r', 770, c(.36, .52, .1, { open: 1, pole: [.9, .1, 0] })).hand('r', 778, c(.5, .1, .2, { open: .7 })).hand('r', 795, c(.56, .0, .14, { open: .6 })).hand('r', 804, c(.4, -.2, .2)).hand('r', 812, guard('r', .26, -.24, .28)).hand('r', 818, guard('r', .26, -.24, .28));
  N.kick('r', { from: 773, keys: [[778.4, r(.3, .74, .5), { knee: [.4, 1, .5], point: 10 }], [783.4, on('chest', 0, -.02, .0), { hit: true, knee: [.5, .6, 0], point: 0 }], [787, on('chest', 0, -.02, .02), { knee: [.5, .6, 0], point: 0 }], [789, on('chest', 0, -.04, -.12), { knee: [.5, .7, 0], point: 0 }], [792.6, on('chest', 0, .0, .0), { hit: true, knee: [.5, .6, 0], point: 0 }], [795, r(.1, 1.22, 1.0), { knee: [.5, .6, 0], point: 0 }], [800, r(.24, .5, .6), { knee: [.2, 1, .6], point: 10 }]], land: 804 });
  N.hits.push({ f: 783.4, limb: 'rf', to: 'chest', pow: .55, kind: 'body', fold: 6, sound: 'kick' }, { f: 792.6, limb: 'rf', to: 'chest', pow: 1.1, kind: 'body', fold: -12, dir: [0, .1, 1], sound: 'crack', big: true });
  S.k(750, { x: 12.0, z: 0, yaw: PLUS, lead: 1, len: .7, wid: .36, drop: .1, cl: 8, cy: 0 }).k(764, { x: 12.8 }).k(772, { x: 13.9, cl: 14 }).k(778, { x: 14.42, cl: 18, cy: -10 }).k(783.4, { x: 14.6, cl: 12, cy: 0, drop: .14 }).k(788, { x: 14.56 }).k(792.4, { x: 14.56, cl: 14 }).k(796, { x: 14.1, cl: -16, drop: .1 }).k(803, { x: 13.3, cl: -8 }).k(810, { x: 13.0, cl: 6, drop: .14 }).k(818, { x: 13.0, cl: 8 });
  S.hand('l', 750, c(-.32, -.6, .1)).hand('l', 772, c(-.24, -.1, .3)).hand('l', 778, c(-.2, .0, .5, { open: 1 })).hand('l', 783, on('footR', -.1, .06, .06, { open: 1, fing: [.6, .2, .5], palm: [.6, 0, -.6] })).hand('l', 790, on('footR', -.1, .06, .06, { open: 1, fing: [.6, .2, .5], palm: [.6, 0, -.6] })).hand('l', 796, c(-.6, .34, .2, { open: 1 })).hand('l', 803, c(-.6, .1, .3, { open: .8 })).hand('l', 812, guard('l')).hand('l', 818, guard('l'));
  S.hand('r', 750, c(.32, -.6, .1)).hand('r', 772, c(.3, -.3, .1)).hand('r', 778, c(.24, -.1, .46, { open: 1 })).hand('r', 783, on('shinR', .1, -.04, .0, { open: 1, fing: [-.6, .1, .5], palm: [-.6, .5, 0] })).hand('r', 790, on('shinR', .1, -.04, .0, { open: 1, fing: [-.6, .1, .5], palm: [-.6, .5, 0] })).hand('r', 796, c(.62, .3, .2, { open: 1 })).hand('r', 803, c(.56, .0, .3, { open: .8 })).hand('r', 812, guard('r')).hand('r', 818, guard('r'));
}
// ================================================================== row 25: down the hall, six seconds without a cut (f816-966)
const DOWN_THE_HALL = { x: -.4, z: .8, rot: 90 };
{
  const t = take('r25', 812, 968, { place: DOWN_THE_HALL, toLens: SIDE_ON }), { N, S } = t;
  // where they stand
  S.k(812, { x: -1.9, z: 0, yaw: PLUS, lead: 1, len: .72, wid: .36, drop: .12, cl: 6 }).k(826, { x: -1.5 }).k(836, { x: -1.0 }).k(842, { x: -.86 }).k(847, { x: -.7 }).k(862, { x: -.68 }).k(874, { x: -.72 }).k(882, { x: -.74 }).k(898, { x: -.94 }).k(904, { x: -.78 }).k(909, { x: -.9 }).k(918, { x: -.92 }).k(923.6, { x: -.92 }).k(928.6, { x: -.6 }).k(936, { x: -.52 }).k(948, { x: -.44 }).k(968, { x: -.44 });
  N.k(812, { x: 1.7, z: 0, yaw: MINUS, lead: 1, len: .72, wid: .36, drop: .16, cl: 10 }).k(826, { x: 1.2 }).k(836, { x: .86 }).k(842, { x: .82 }).k(847, { x: .68 }).k(862, { x: .66 }).k(874, { x: .6 }).k(882, { x: .56 }).k(898, { x: .38 }).k(904, { x: .24 }).k(909, { x: .24 }).k(918, { x: .36 }).k(927, { x: .42 }).k(936, { x: .42 }).k(948, { x: .4 }).k(968, { x: .44 });
  // f816-839 they come together, the guards working
  for (const [f, a] of [[816, 14], [823, -12], [830, 14], [836, -8]]) { S.k(f, { cy: a, ct: a * .3 }); N.k(f + 1, { cy: -a * .9, ct: a * .25 }); }
  S.hand('l', 812, guard('l')).hand('l', 826, c(-.2, -.02, .44, { open: .5 })).hand('l', 834, c(-.24, -.14, .4, { open: .6 })); S.hand('r', 812, c(.3, -.4, .16)).hand('r', 824, c(.26, -.2, .3)).hand('r', 834, c(.24, -.3, .2, { open: .4 }));
  N.hand('l', 812, guard('l')).hand('l', 822, c(-.22, -.16, .5, { open: .7 })).hand('l', 832, c(-.16, .0, .5, { open: .8 })); N.hand('r', 812, guard('r')).hand('r', 826, c(.2, -.16, .3)).hand('r', 834, c(.26, -.26, .2, { open: .4 }));
  // f840-845 the lead hands meet
  S.k(842.6, { cy: -30, hy: -14, cl: 10 }); N.k(842.6, { cy: -26, hy: -12, cl: 6 });
  S.hand('l', 840, c(-.14, -.1, .54, { open: 1 })).hand('l', 842.6, w(-.02, 1.52, .06, { open: 1, hit: true })).hand('l', 845, w(.06, 1.44, .08, { open: 1 })).hand('l', 848, on('wristR', .06, .06, -.06, { open: 1, pole: [-.6, -.7, 0] }));
  N.hand('l', 840, c(-.14, -.06, .54, { open: 1 })).hand('l', 842.6, w(.06, 1.54, .0, { open: 1, hit: true })).hand('l', 845, w(-.06, 1.6, .06, { open: 1 })).hand('l', 849, c(-.32, -.52, .04)).hand('l', 862, c(-.32, -.52, .04));
  N.hits.push({ f: 842.6, limb: 'lh', to: 'wristL', pow: .15, kind: 'guard', solve: false, sound: 'slap' });
  // f845-848 her right goes over him as he sinks; f849-861 both her hands shut on his fist beside his cheek: the horse stance, held
  S.k(845, { cy: -34, hy: -20 }).k(847.6, { cy: 52, hy: 30, cl: 18, drop: .14 }).k(851, { cy: 20, hy: 10, cl: 20, drop: .2 }).k(861, { cy: 16, hy: 8, cl: 22, drop: .22 });
  S.hand('r', 844.6, c(.34, -.2, -.06)).hand('r', 847.6, on('crown', -.1, .06, .02, { hit: true })).hand('r', 850.4, on('fistR', .02, .14, .02, { open: .8, pole: [.8, -.4, -.1], hit: true })).hand('r', 861, on('fistR', .02, .14, .0, { open: .8, pole: [.8, -.4, -.1] }));
  S.hits.push({ f: 847.6, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'swish' }, { f: 850.4, limb: 'rh', to: 'fistR', pow: .2, kind: 'guard', solve: false, sound: 'slap' });
  S.hand('l', 851, on('wristR', .08, -.02, -.02, { open: .8, pole: [-.7, -.6, 0] })).hand('l', 861, on('wristR', .08, -.02, -.02, { open: .8, pole: [-.7, -.6, 0] }));
  N.k(845, { drop: .18, cy: 10 }).k(849, { drop: .52, len: 1.16, wid: .4, cy: 30, hy: 34, cl: 6, ct: 0, ar: 4 }).k(861, { drop: .5, len: 1.16, cy: 34, hy: 34, cl: 6, ar: 4 });
  N.hand('r', 843, c(.3, -.2, .1)).hand('r', 849, me('cheekR', .1, -.04, .14, { pole: [.7, -.6, -.1] })).hand('r', 861, me('cheekR', .1, -.02, .16, { pole: [.7, -.6, -.1] }));
  // f861-874 he drives up out of it; her arm goes round and down with his wrist; f875-881 the arms cross
  N.k(866.6, { drop: .2, cy: 48, hy: 28, cl: 0, len: .84 }).k(872, { drop: .16, cy: 10, hy: 6, cl: 2, len: .72, wid: .36 }).k(877, { cy: -52, hy: -30, cl: -4, drop: .14 }).k(881, { cy: 20, hy: 10, cl: 16, drop: .26 });
  N.hand('r', 865, on('chest', .06, .3, -.3)).hand('r', 868, w(.0, 1.5, .06)).hand('r', 872, w(-.04, .96, .1)).hand('r', 877, c(-.12, -.2, .42)).hand('r', 881, c(.3, -.2, .06));
  N.hand('l', 868, c(-.3, -.3, .3)).hand('l', 872, c(-.34, .3, .24, { open: .7, pole: [-.9, 0, 0] })).hand('l', 877, c(.1, -.08, .44)).hand('l', 881, c(-.18, -.1, .44));
  S.k(866, { cy: 20, cl: 4, drop: .14 }).k(872, { cy: -26, hy: -16, cl: 16, drop: .18 }).k(877, { cy: 20, hy: 8, cl: 4, drop: .14 }).k(882, { cy: 0, hy: 0, cl: 4 });
  S.hand('r', 865, on('wristR', .02, .06, .0, { open: .7, pole: [.8, -.2, 0] })).hand('r', 872, on('wristR', .02, .08, .02, { open: .8, pole: [.8, .1, 0] })).hand('r', 875, c(.2, -.4, .4)).hand('r', 878, on('wristL', .02, .04, .02)).hand('r', 883, c(.3, -.26, .2));
  S.hand('l', 865, on('foreR', .0, .1, .0, { open: .7 })).hand('l', 872, c(-.2, -.06, .4, { open: .6 })).hand('l', 878, c(-.2, -.1, .44, { open: .5 })).hand('l', 883, c(-.24, -.24, .3));
  // f884-898 four straights into her chest, left, right, left, right; every one turns him the whole way round
  let i = 0; for (const [f, side] of [[884.4, 'l'], [889, 'r'], [893.2, 'l'], [897.4, 'r']]) {
    const s = side === 'l' ? 1 : -1;
    punch(N, side, f, on(side === 'l' ? 'chestR' : 'chestL', 0, .0, .0), { kind: 'straight', n: 2.4, wind: i ? null : 26, turn: 40, hip: null, lean: 16, hold: .5, r: 1.8, pow: .5 + i * .06, fold: 9, tail: .7, back: c(s * -.28, -.24, .06), other: null, w: 3, sound: 'body' });
    N.k(f - .2, { hy: -s * 28 }); N.k(f + .4, { cy: -s * 42 }); i++;
  }
  N.k(884, { drop: .2 }).k(897, { drop: .18 });
  S.k(884.4, { cy: 0 }).k(885.8, { cy: -16 }).k(890.4, { cy: 16 }).k(894.6, { cy: -14 }).k(898.8, { cy: 16, cl: -4 }).k(902, { cy: 4, cl: 2 });
  S.hand('l', 886, c(-.4, -.2, .4, { open: .6 })).hand('l', 890, c(-.3, -.12, .36)).hand('l', 894.6, c(-.44, -.16, .4, { open: .6 })).hand('l', 901, c(-.34, -.3, .3)); S.hand('r', 886, c(.32, -.26, .3)).hand('r', 890.4, c(.46, -.2, .36, { open: .6 })).hand('r', 895, c(.32, -.2, .34)).hand('r', 899, c(.46, -.2, .36, { open: .6 })).hand('r', 903, c(.34, -.3, .26));
  // f900-908 his right comes round from far behind him, across her face: her head goes with it
  punch(N, 'r', 904, on('cheekL', -.02, .0, .0), { kind: 'hook', n: 3, wind: 62, turn: 84, hip: [34, 56], lean: 12, tilt: -10, from: [.5, -.02, -.3], mid: [.78, .06, .24], hold: .9, r: 3.6, pow: 1.25, dir: [-1, .1, .5], tail: 1.7, other: c(-.34, -.3, -.02), back: c(-.1, -.1, .4), sound: 'crack', w: 5 });
  N.hits[N.hits.length - 1].big = true;
  S.k(904, { cl: 4 }).k(907, { cl: -16, ct: 8, drop: .1 }).k(912, { cl: 6, ct: 0, drop: .14 });
  S.hand('l', 907, c(-.6, .0, .24, { open: .8 })).hand('l', 912.6, guard('l')); S.hand('r', 907, c(.6, -.1, .24, { open: .8 })).hand('r', 912, guard('r'));
  // f912-924 he winds it back as far as it goes and swings overhead; her forearm is up: the arch of the two arms
  N.k(910, { cy: 40, hy: 20 }).k(915.4, { cy: -74, hy: -44, cl: -6, ct: 8, drop: .16 }).k(917.4, { cy: -64 }).k(920.4, { cy: 52, hy: 32, cl: 14, ct: -4 }).k(923.6, { cy: 46, hy: 28 });
  N.hand('r', 912, c(.4, -.24, .1)).hand('r', 915.6, c(.6, .1, -.44, { pole: [.8, -.2, -.4] })).hand('r', 918.4, c(.42, .76, .08, { pole: [.8, .4, -.1] })).hand('r', 920.4, stop('l', .66, .16, { hit: true, gap: .27, pole: [.6, 1, -.7] })).hand('r', 923.8, stop('l', .66, .16, { gap: .27, pole: [.6, 1, -.7] })).hand('r', 928, c(.34, -.1, .1));
  N.hand('l', 915.4, c(-.06, -.04, .56)).hand('l', 920.4, c(-.34, -.32, .02)).hand('l', 925, c(-.26, -.3, .3));
  N.hits.push({ f: 920.4, limb: 'rh', to: 'foreL', pow: .7, kind: 'guard', solve: false, sound: 'block' });
  S.k(916, { cy: 14, hy: 8, cl: 2, drop: .16 }).k(920.4, { cy: -16, hy: -6, cl: -2 }).k(924, { cy: -20 });
  S.hand('l', 917, c(-.2, .1, .32)); shield(S, 'l', 920.4, 'high', { hold: 3.4, give: .08, back: null }); S.hand('l', 929, on('nape', -.1, -.06, .1, { open: 1, pole: [-.9, .2, 0] })).hand('l', 935, on('nape', -.1, -.06, .1, { open: 1, pole: [-.9, .2, 0] }));
  // f924-927 her other fist goes in under it; f927-935 her arm goes round his neck
  punch(S, 'r', 926.4, on('belly', 0, .02, 0), { kind: 'low', n: 2.8, wind: 34, turn: 58, lean: 18, hold: 1.4, r: 4, pow: .6, fold: 20, other: null, back: c(.3, -.1, .3), sound: 'body' });
  S.k(932, { cy: -20, hy: -10, cl: 10 }).k(936, { cy: -10, cl: 12 });
  N.k(930, { cy: 14, hy: 6, cl: 24, ct: 6, drop: .24 }).k(936, { cl: 14, cy: -20 });
  N.hand('l', 930, on('chestR', 0, .0, -.04, { open: 1 })).hand('l', 937, on('chestR', 0, .0, -.04, { open: 1 }));
  // f936-947 he swings again; she is inside it, her head at his shoulder
  N.k(938.6, { cy: -56, hy: -30, cl: 6, ct: 0, drop: .2 }).k(943, { cy: 50, hy: 32, cl: 14 }).k(948, { cy: 10, hy: 6, cl: 8 });
  N.hand('r', 934, c(.36, -.2, .1)).hand('r', 938.6, c(.6, .2, -.3)).hand('r', 941.4, c(.62, .5, .3, { pole: [.9, .2, 0] })).hand('r', 943.4, on('nape', .2, .1, .2, { hit: true, pole: [.9, .2, 0] })).hand('r', 948, on('nape', .08, -.08, .02, { open: 1, pole: [.9, .1, 0] })).hand('r', 968, on('nape', .08, -.08, .02, { open: 1, pole: [.9, .1, 0] }));
  N.hits.push({ f: 943.4, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'swish' });
  S.k(940, { drop: .16, cl: 16 }).k(943.4, { drop: .38, cl: 34, ct: -14, ap: -10 }).k(948, { drop: .18, cl: 14, ct: 0, cy: 16, hy: 8, ap: 0 }).k(957, { cy: 10, cl: 8 });
  S.hand('l', 942, c(-.3, .1, .3)).hand('l', 949, on('shoulderR', .06, .08, .0, { open: 1, pole: [-.8, -.4, 0] })).hand('l', 968, on('shoulderR', .06, .08, .0, { open: 1, pole: [-.8, -.4, 0] })); S.hand('r', 936, c(.3, -.2, .3)).hand('r', 949, on('shoulderL', -.02, .08, .0, { open: 1, pole: [.8, -.4, 0] })).hand('r', 968, on('shoulderL', -.02, .08, .0, { open: 1, pole: [.8, -.4, 0] }));
  N.hand('l', 949, on('upperR', .0, -.02, .02, { open: 1, pole: [-.7, -.6, 0] })).hand('l', 968, on('upperR', .0, -.02, .02, { open: 1, pole: [-.7, -.6, 0] }));
  // f957-966 she draws her head right back and drives it into his face with the whole of her back
  S.k(955.6, { cl: 4, ap: 0 }).k(958.8, { cl: -38, ap: 36, x: -.68, drop: .1 }).k(961.4, { cl: 34, ap: -2, aim: .1, x: -.12, drop: .1 }).k(963, { cl: 32, ap: -2, aim: .1, x: -.16 }).k(967.4, { cl: 0, ap: 4, aim: 1, x: -.48, drop: .12 });
  S.hits.push({ f: 961.4, limb: 'head', to: 'face', pow: 1.0, kind: 'head', dir: [0, .15, 1], tail: 1.5, sound: 'crack', big: true, grade: 3, knock: .1 });
  N.k(957, { cl: 8, ap: 0 }).k(961.4, { cl: 8, ap: -2 }).k(963.8, { cl: -16, ap: 16 }).k(968, { cl: 2, ap: 4 });
}
// ================================================================== rows 26-27: the clinch, breath to breath, his back to a pillar (f967-1031)
const AT_THE_PILLAR = { x: -.1, z: -3.3, rot: 0 }; // (clear of it: his head is thrown back 0.9 m)
for (const [id, from, to, place] of [['r26', 963, 1026, AT_THE_PILLAR], ['r27', 963, 1032, { x: -9, z: .6, rot: 0 }]]) { // (the last blow is seen from two sides: the same keys, twice)
  const t = take(id, from, to, { place }), { N, S } = t;
  S.k(963, { x: -.46, z: 0, yaw: PLUS, lead: 1, len: .6, wid: .4, drop: .12, cl: 10, cy: 8, ct: 0 }).k(1006, { x: -.44 }).k(1012, { x: -.52 }).k(1021, { x: -.5 }).k(1024.6, { x: -.34 }).k(1032, { x: -.24 });
  N.k(963, { x: .46, z: 0, yaw: MINUS, lead: 1, len: .56, wid: .42, drop: .12, cl: 10, cy: 8, ct: 0 }).k(1006, { x: .46 }).k(1012, { x: .5 }).k(1020, { x: .48 }).k(1024.6, { x: .46 }).k(1027, { x: 1.0 }).k(1032, { x: 1.9, z: -.24 });
  // both faces a little to the lens (it stands on her right, on his left): who strikes and who is struck must be seen
  if (id === 'r26') { S.k(963, { ay: -34 }).k(1003, { ay: -34 }).k(1010, { ay: -24 }).k(1020, { ay: -20 }).k(1024, { ay: 0 }); N.k(963, { ay: 26 }).k(1003, { ay: 26 }).k(1020, { ay: 20 }).k(1024, { ay: 6 }); }
  // the arms are locked round each other's necks and shoulders
  const hold = (F, k, f0, f1, spec) => F.hand(k, f0, spec).hand(k, f1, spec);
  hold(S, 'r', 963, 1003, on('nape', .1, -.08, .06, { open: 1, pole: [.9, -.1, 0], fing: [-.5, .1, .8], palm: [-.8, 0, -.4] })); hold(S, 'l', 963, 1003, on('shoulderR', .02, .08, .0, { open: 1, pole: [-.8, -.5, 0] }));
  hold(N, 'l', 963, 1003, on('shoulderR', .05, -.12, .06, { open: 1, pole: [-.4, -1, 0] })); hold(N, 'r', 963, 1003, on('nape', .12, -.1, .06, { open: 1, pole: [.9, -.1, 0] }));
  // f967-977 her head goes right back, chin up, and comes in again with her whole back behind it; f978-984 his goes back on his shoulders; f985-990 hers is drawn back once more and his knee is there first
  N.k(964.4, { cl: 0, ap: 6 }).k(970, { cl: 10, ap: -4 }).k(977.2, { cl: 12, ap: -4, ay: 14 }).k(979.6, { cl: -18, ap: 14, x: .5 }).k(983, { cl: -20, ap: 20 }).k(988, { cl: 8, ap: -4, ay: 26, x: .46 }).k(989, { cl: 6, ap: 0, hy: 0, hp: 0, cy: 8 }).k(991.6, { cl: -8, hy: 34, hp: -24, drop: .04, cy: -10 }).k(1004, { cl: -4, hy: 30, hp: -20, cy: -8, drop: .06 }).k(1010, { cl: -16, hy: 20, hp: -14, cy: 0 }).k(1016, { cl: -10, hy: 0, hp: 0, cy: -30, drop: .12 }).k(1024.2, { cl: -10, cy: -26 }).k(1028, { cl: -6, cy: 0 }).k(1032, { cl: 26, cy: 20, drop: .3 });
  S.k(966, { cl: 6, ap: 0 }).k(971.4, { cl: -32, ap: 28, x: -.64, drop: .06 }).k(973.6, { cl: -34, ap: 30, x: -.64 }).k(977.2, { cl: 36, ap: -2, aim: .1, x: -.12, drop: .1, ay: -14 }).k(979, { cl: 34, ap: -2, aim: .1, x: -.14 }).k(983, { cl: 10, ap: 0, aim: 1, x: -.46, drop: .12 }).k(987.6, { cl: -14, ap: 18, x: -.52, ay: -34 }).k(991, { cl: 2, ap: 0, drop: .12, x: -.46 }).k(995, { cl: 14, drop: .18 }).k(1004, { cl: 12, drop: .16 }).k(1010, { cl: -4, drop: .12 });
  S.hits.push({ f: 977.2, limb: 'head', to: 'face', pow: 1.3, kind: 'head', dir: [0, .2, 1], tail: 1.5, sound: 'crack', big: true, grade: 4, knock: .08 });
  N.kick('r', { from: 988.6, keys: [[991.6, r(.08, .72, .26), { knee: [0, .85, 1], point: 60 }], [1004, r(.08, .7, .28), { knee: [0, .85, 1], point: 60 }], [1008.6, on('belly', .04, -.04, -.02), { knee: [0, 1, .6], point: 0 }], [1012, on('belly', .04, -.06, -.02), { knee: [0, .8, .4], point: 0 }], [1014.6, r(.14, .5, .5), { knee: [0, 1, .7], point: 10 }]], land: 1017.4 });
  N.hits.push({ f: 991.6, limb: 'rk', to: 'belly', pow: .85, kind: 'body', fold: 26, solve: false, sound: 'knee' });
  // f1006-1015 the arms are thrown up and apart
  S.hand('r', 1007, c(.3, .3, .4, { open: 1, pole: [.9, 0, 0] })).hand('r', 1011, c(.5, .62, .2, { open: 1, pole: [.9, 0, 0] })).hand('r', 1016, c(.4, .0, -.1)).hand('r', 1020.6, c(.36, -.16, -.24, { pole: [.5, -.5, -.6] }));
  S.hand('l', 1007, c(-.3, .3, .4, { open: 1, pole: [-.9, 0, 0] })).hand('l', 1011, c(-.4, .6, .3, { open: 1, pole: [-.9, 0, 0] })).hand('l', 1016.4, on('shoulderR', .02, .0, -.06, { open: 1, fing: [0, 1, .2], palm: [0, 0, 1], pole: [-.7, -.5, 0], hit: true })).hand('l', 1021.6, on('shoulderR', .02, .0, -.06, { open: 1, fing: [0, 1, .2], palm: [0, 0, 1], pole: [-.7, -.5, 0] })).hand('l', 1024.4, c(-.36, -.3, -.06)).hand('l', 1032, c(-.4, -.3, -.1));
  N.hand('l', 1007, c(-.3, .3, .4, { open: 1, pole: [-.9, 0, 0] })).hand('l', 1011, c(-.5, .6, .24, { open: 1, pole: [-.9, 0, 0] })).hand('l', 1016, c(-.6, .1, .1, { open: .6 })).hand('l', 1024, c(-.5, -.1, .2)).hand('l', 1027, c(-.8, .16, .3, { open: 1 })).hand('l', 1032, c(-.4, -.2, .6, { open: .8 }));
  N.hand('r', 1007, c(.3, .3, .4, { open: 1, pole: [.9, 0, 0] })).hand('r', 1011, c(.5, .6, .2, { open: 1, pole: [.9, 0, 0] })).hand('r', 1016, c(.74, .1, -.3, { open: .6 })).hand('r', 1024, c(.7, -.1, -.3)).hand('r', 1027, c(.8, .2, .3, { open: 1 })).hand('r', 1032, c(.4, -.2, .6, { open: .8 }));
  // f1022-1024 the other arm, straight into his chest with everything behind it
  S.k(1017, { cy: -40, hy: -20, cl: 4 }).k(1021.4, { cy: -62, hy: -36, cl: 0, drop: .16 }).k(1024.8, { cy: 84, hy: 54, cl: 20, ct: 0, drop: .18 }).k(1032, { cy: 80, hy: 50, cl: 20 });
  S.hand('r', 1024.2, on('chest', 0, .02, .0, { hit: true, pole: [.5, -.75, -.3] })).hand('r', 1026, on('chest', 0, .02, .02, { pole: [.5, -.75, -.3] })).hand('r', 1029, c(-.02, -.06, .84, { pole: [.5, -.75, -.3] })).hand('r', 1032, c(-.02, -.06, .84, { pole: [.5, -.75, -.3] }));
  S.hits.push({ f: 1024.2, limb: 'rh', to: 'chest', pow: 1.35, kind: 'body', fold: 12, dir: [0, .1, 1], sound: 'crack', big: true });
}
// ================================================================== rows 28-32: she comes on; the arms, the elbow, and her boot straight up into his face (f1031-1220)
{ // row 28: she stays in the blow a moment, then she walks at the lens
  const t = take('r28', 1027, 1106, { place: { x: -5.2, z: -1.6, rot: 0 } }), { N, S } = t;
  N.k(1027, { x: 9, z: 0, yaw: MINUS });
  S.k(1027, { x: -.2, z: 0, yaw: PLUS, lead: 1, len: .9, wid: .4, drop: .24, cl: 22, cy: 74, hy: 48, aim: 1, ap: 0 }).k(1046, { cy: 70, hy: 44, cl: 20, x: -.18, drop: .23 }).k(1058, { cy: 12, hy: 4, cl: 8, drop: .1, x: -.06, len: .6 }).k(1072, { x: .2, cy: -10, z: -.04 }).k(1084, { x: .56, cy: 12, z: -.14 }).k(1096, { x: .92, cy: -12, cl: 14, z: -.4 }).k(1106, { x: 1.24, cy: 16, cl: 18, z: -.7, ap: -4 });
  S.hand('r', 1027, c(-.02, -.06, .84, { pole: [.5, -.75, -.3] })).hand('r', 1045, c(-.02, -.08, .82, { pole: [.5, -.75, -.3] })).hand('r', 1058, c(.32, -.8, .16)).hand('r', 1072, hang('r', .14)).hand('r', 1084, hang('r', -.14)).hand('r', 1096, c(.34, -.66, .14)).hand('r', 1106, c(.36, -.26, -.06));
  S.hand('l', 1027, c(-.4, -.3, -.1)).hand('l', 1045, c(-.4, -.32, -.08)).hand('l', 1058, hang('l', .1)).hand('l', 1072, hang('l', -.12)).hand('l', 1084, hang('l', .16)).hand('l', 1096, hang('l', -.06)).hand('l', 1106, c(-.3, -.2, .34));
}
{ // rows 29-31: left hook, a turn, both arms wheeling; he goes under the backfist, takes her arm over his shoulder, and comes out of it with the elbow and the hook
  const t = take('r29', 1099, 1186, { place: { x: -3, z: 1.0, rot: 0 } }), { N, S } = t;
  S.k(1099, { x: -1.0, z: 0, yaw: PLUS, lead: 1, len: .72, wid: .36, drop: .14, cl: 10 }).k(1110, { x: -.62 }).k(1121, { x: -.54 }).k(1131, { x: -.52 }).k(1143, { x: -.36 }).k(1152, { x: -.58 }).k(1159, { x: -.58 }).k(1163, { x: -.46 }).k(1172, { x: -.62 }).k(1186, { x: -.5 });
  N.k(1099, { x: 3.4, z: -1.3, yaw: MINUS, lead: 1, len: .72, wid: .36, drop: .18, cl: 8 }).k(1110, { x: 2.7, z: -1.2 }).k(1119, { x: .8, z: -.1 }).k(1131, { x: .62 }).k(1143, { x: .3 }).k(1152, { x: .2 }).k(1163, { x: .32 }).k(1172, { x: .44 }).k(1186, { x: .5 });
  punch(S, 'l', 1111.4, c(-.2, .06, .9), { kind: 'hook', n: 3.2, wind: 56, turn: 74, hip: [30, 50], hold: .8, r: 3, hit: false, other: c(.34, -.24, .02), from: [.5, -.02, -.24] });
  S.k(1107, { cy: 56, hy: 30 });
  punch(S, 'r', 1121, stop('l', .6, .16), { kind: 'over', n: 3, wind: 68, turn: 72, hip: [30, 48], hold: 1.6, r: 2.6, hit: true, on: 'foreL', pow: .6, solve: false, back: c(.4, -.2, -.1), from: [.52, .1, -.34] });
  shield(N, 'l', 1121, 'high', { n: 3, hold: 1.8 }); N.hand('r', 1099, guard('r')).hand('r', 1121, c(.24, -.2, .3)).hand('r', 1130, c(.2, .1, .34));
  punch(S, 'l', 1127, stop('r', .66, .14, { gap: .27, pole: [-.8, .4, -.7] }), { kind: 'over', n: 2.8, wind: null, turn: 70, hold: 1, r: 3, hit: true, on: 'foreR', pow: .5, solve: false, back: c(-.3, -.1, .2) }); shield(N, 'r', 1127, 'side', { hold: 1.6, back: null });
  N.k(1121, { cy: 14, cl: -4 }).k(1127, { cy: -18, cl: -4, drop: .2 });
  // f1133 the backfist, over his head
  S.k(1129.6, { cy: -74, hy: -40 }).k(1133.6, { cy: 58, hy: 30, cl: 8 }).k(1138, { cy: 60, hy: 34 });
  S.hand('r', 1129.8, c(-.3, .06, .3)).hand('r', 1132, c(.24, .34, .56, { pole: [.7, -.1, -.4] })).hand('r', 1133.6, on('crown', .06, .3, -.06, { hit: true, pole: [.7, -.1, -.4] })).hand('r', 1136, c(.72, .12, .16)).hand('r', 1141, c(.4, .0, .3));
  S.hits.push({ f: 1133.6, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'swishbig' });
  N.k(1131, { cl: 0, ct: 0 }).k(1133.6, { drop: .5, cl: 26, ct: -10, ap: 10 }).k(1137, { drop: .46, cl: 20, cy: 10 }).k(1142, { drop: .3, cl: 10, ct: 0, ap: 0, yaw: MINUS, aim: 1 });
  // f1142-1152 he turns under it with his back to her and has the arm over his shoulder
  N.k(1146.6, { yaw: MINUS - 120, aim: .2, drop: .3 }).k(1150, { yaw: MINUS - 172, aim: 0, cl: 14, drop: .26, cy: 0 }).k(1153.4, { cl: 30, drop: .3, ap: -10 }).k(1160, { cl: 26, yaw: MINUS - 176, cy: 0 });
  S.hand('r', 1145, w(.2, 1.7, .04)).hand('r', 1150, on('chestR', .06, .16, -.3, { pole: [.8, .1, 0] })).hand('r', 1160, on('chestR', .06, .1, -.32, { pole: [.8, .1, 0] })).hand('r', 1166, c(.4, -.1, .3, { open: .6 }));
  N.hand('r', 1136, c(.24, -.04, .34)).hand('r', 1144.6, on('wristR', .0, .15, .02, { open: .8, hit: true })).hand('r', 1149, on('wristR', .0, .15, .02, { open: .8 }));
  N.hits.push({ f: 1144.6, limb: 'rh', to: 'wristR', pow: .2, kind: 'guard', solve: false, sound: 'slap' });
  // f1153, f1158 his left has her arm over his shoulder; the right elbow goes back into the face behind his shoulder twice, the shoulders going with it
  for (const e of [1153.4, 1157.8]) { N.hand('r', e - 1.9, c(.16, -.16, .48, { pole: [.9, -.3, -.3] })).hand('r', e, c(.3, -.3, .02, { hit: true, pole: [.35, .1, -1] })).hand('r', e + .8, c(.3, -.3, .02, { pole: [.35, .1, -1] })); N.k(e - 1.9, { cy: 22 }).k(e, { cy: -26 }); N.hits.push({ f: e, limb: 'rh', to: 'chin', pow: .5, kind: 'head', dir: [.1, .1, -1], solve: false, sound: 'crack', elbow: true }); }
  N.hand('l', 1136, c(-.24, .0, .34)).hand('l', 1146, on('fistR', -.08, .02, .02, { open: .8 })).hand('l', 1158.6, on('fistR', -.08, .02, .02, { open: .8 }));
  S.k(1143, { cy: 40, hy: 20, cl: 10, drop: .14, ay: 0 }).k(1150, { cy: 44, hy: 24, cl: 20, ay: 26 }).k(1156, { cl: 46, cy: 40, drop: .2, ap: -10, ay: 34 }).k(1160, { cl: 42, cy: 30, ay: 34 });
  S.hand('l', 1140, c(-.3, -.2, .2)).hand('l', 1152, on('back', -.1, .1, .02, { open: 1 })).hand('l', 1160, on('back', -.1, .1, .02, { open: 1 }));
  // f1161-1170 the elbow, back into her face, the whole of him turning after it, and the right hook out of the same turn
  N.k(1161.4, { yaw: MINUS - 138, cl: 8, drop: .16, ap: 0 }).k(1164, { yaw: MINUS - 40, cy: -24, hy: -20, aim: .7, cl: 2 }).k(1166.6, { yaw: MINUS, aim: 1, cy: -30, hy: -20 }).k(1169.6, { cy: 72, hy: 46, cl: 14 }).k(1172, { cy: 66, hy: 42 });
  N.hand('l', 1161.4, c(-.3, .02, .1, { pole: [-1, .2, 0] })).hand('l', 1164, c(-.06, .14, .2, { pole: [-.7, .5, .5] })).hand('l', 1165, c(-.06, .12, .22, { pole: [-.7, .5, .5] })).hand('l', 1167, c(-.2, -.1, .44)).hand('l', 1169.6, c(-.34, -.3, .02));
  N.hits.push({ f: 1164, limb: 'lh', to: 'face', pow: .8, kind: 'head', dir: [-.6, .1, .8], solve: false, sound: 'crack', elbow: true });
  N.hand('r', 1163, c(.34, -.3, .1)).hand('r', 1166.8, c(.5, -.06, -.24, { pole: [.85, .1, -.3] })).hand('r', 1168.6, c(.7, .08, .3, { pole: [.85, .1, -.3] })).hand('r', 1169.8, on('cheekL', .0, .0, .0, { hit: true, pole: [.85, .1, -.3] })).hand('r', 1171, on('cheekL', -.1, .0, .02, { pole: [.85, .1, -.3] })).hand('r', 1174, c(.1, -.1, .4));
  N.hits.push({ f: 1169.8, limb: 'rh', to: 'cheekL', pow: 1.0, kind: 'head', dir: [-1, .1, .5], tail: 1.3, sound: 'crack', big: true });
  S.k(1163, { cl: 10, cy: 10, drop: .14, ap: 0, ay: 26 }).k(1168, { cl: 4, cy: 0, hy: 0, ay: 16 }).k(1174, { cl: 6, ay: 10 }).k(1186, { ay: 0 });
  S.hand('l', 1166, c(-.4, -.1, .3, { open: .6 })).hand('l', 1173, c(-.4, -.2, .2)); S.hand('r', 1173, c(.36, -.24, .1));
  // f1175-1183 he winds the right behind him again: she is inside it with two to the body
  N.k(1179, { cy: -66, hy: -38, cl: 2 }).k(1186, { cy: -40, hy: -20, cl: 16 }); N.hand('r', 1179, c(.58, .1, -.4)).hand('r', 1186, c(.44, -.1, -.1)); N.hand('l', 1174, c(-.3, -.26, .2)).hand('l', 1179, c(-.12, -.06, .5)).hand('l', 1186, c(-.24, -.3, .3));
  punch(S, 'l', 1178.4, on('ribsR', .0, .02, .0), { kind: 'hook', n: 2.6, wind: 30, turn: 50, lean: 20, from: [.4, -.36, .0], mid: [.56, -.3, .3], hold: .6, r: 2.2, pow: .5, fold: 14, other: null, sound: 'body', w: 3 });
  punch(S, 'r', 1181.6, on('belly', .0, .02, .0), { kind: 'low', n: 2.6, wind: null, turn: 58, lean: 22, hold: 1, r: 3, pow: .7, fold: 18, other: c(-.34, -.2, .1), sound: 'body', w: 3 });
}
{ // row 32: she has his arm; her leg goes up between them as straight as a post
  const t = take('r32', 1179, 1223, { place: { x: -3, z: 1.0, rot: 0 } }), { N, S } = t;
  S.k(1179, { x: -.42, z: .1, yaw: PLUS, lead: 1, len: .6, wid: .36, drop: .12, cl: 10, cy: 10 }).k(1187, { x: -.36, cl: 6, cy: 0, drop: .16 }).k(1191.6, { x: -.1, cl: -34, cy: -14, hy: 26, hp: -52, ct: 14, drop: .02 }).k(1197, { x: -.1, cl: -32, hp: -50, hy: 26 }).k(1202, { x: -.2, cl: -6, hp: -8, hy: 8, ct: 0, drop: .1 }).k(1208, { cl: 6, cy: 6, hy: 0, hp: 0, x: -.1 }).k(1223, { cl: 10, cy: -8, x: .1 });
  N.k(1179, { x: .5, z: .0, yaw: MINUS, lead: 1, len: .62, wid: .38, drop: .14, cl: 16, cy: -18 }).k(1187, { x: .52, cl: 10, cy: -10 }).k(1191.6, { x: .5, cl: 14, cy: -8 }).k(1197, { x: .56, cl: -6 }).k(1202, { x: .72, cl: -14 }).k(1209, { x: 1.4, cl: 6, drop: .26, cy: 10 }).k(1214, { x: 1.62, cl: 26, drop: .36, len: .9 }).k(1223, { x: 1.66, cl: 22, drop: .32, cy: 14 });
  S.kick('r', { from: 1187.4, keys: [[1189.6, r(.06, .86, .26), { knee: [0, 1, .5], point: 30 }], [1191.8, on('face', 0, -.06, -.0), { hit: true, knee: [0, .6, -.6], point: 0 }], [1197.6, on('face', 0, -.04, -.0), { knee: [0, .6, -.6], point: 0 }], [1200.4, r(.1, .9, .4), { knee: [0, 1, .5], point: 10 }]], land: 1204 });
  S.hits.push({ f: 1191.8, limb: 'rf', to: 'face', pow: 1.1, kind: 'head', dir: [0, .85, .5], tail: 2.0, sound: 'crack', big: true });
  S.hand('l', 1179, on('wristR', 0, .02, .04, { open: .7 })).hand('l', 1200, on('wristR', 0, .02, .04, { open: .7 })).hand('l', 1204, c(-.36, -.1, .4, { open: .8 })).hand('l', 1212, guard('l')); S.hand('r', 1179, c(.3, -.2, .24)).hand('r', 1191.6, c(.44, -.36, .0)).hand('r', 1206, guard('r')).hand('r', 1223, guard('r'));
  N.hand('r', 1179, w(.12, 1.5, -.06)).hand('r', 1198, w(.14, 1.52, -.06)).hand('r', 1203, c(.6, .1, .3, { open: .8 })).hand('r', 1209, c(.6, .0, .1, { open: .7 })).hand('r', 1215, c(.3, -.2, .3)).hand('r', 1223, c(.3, -.24, .24)); N.hand('l', 1179, c(-.3, -.36, .3)).hand('l', 1191, c(-.36, -.4, .2)).hand('l', 1195, c(-.6, -.1, .2, { open: .8 })).hand('l', 1205, c(-.66, .1, .16, { open: .8 })).hand('l', 1214, c(-.2, .0, .7, { open: 1 })).hand('l', 1223, c(-.2, -.02, .68, { open: 1 }));
}
// ================================================================== row 33: along the lit wall, four seconds without a cut (f1221-1319)
{
  const t = take('r33', 1216, 1322, { place: { x: -6, z: -1.2, rot: 0 }, toLens: SIDE_ON }), { N, S } = t;
  S.k(1216, { x: -3.4, z: 0, yaw: PLUS, lead: 1, len: .74, wid: .36, drop: .12, cl: 10, cy: 0 }).k(1227, { x: -2.0 }).k(1235, { x: -.8, z: .1, cl: 8 }).k(1239, { x: -.34, z: .2 }).k(1250, { x: -.38, z: .2 }).k(1258, { x: -.62, z: .06 }).k(1266, { x: -.7 }).k(1278, { x: -.82 }).k(1294, { x: -1.16 }).k(1304, { x: -1.26 }).k(1310, { x: -1.7 }).k(1322, { x: -2.9 });
  N.k(1216, { x: .74, z: 0, yaw: MINUS, lead: 1, len: .86, wid: .38, drop: .3, cl: 24, cy: 10 }).k(1230, { x: .74, cl: 18, drop: .24 }).k(1240, { x: .52, cl: -2, drop: .2, cy: 16 }).k(1245, { drop: .2, cl: 0 }).k(1246.6, { x: .54, drop: .3, cl: 6 }).k(1250, { x: .5, drop: .16 }).k(1258, { x: .4 }).k(1266, { x: .3 }).k(1278, { x: .14 }).k(1294, { x: -.2 }).k(1301, { x: -.1 }).k(1304.4, { x: -.18 }).k(1322, { x: -.2 });
  N.hand('l', 1216, c(-.2, -.02, .66, { open: 1 })).hand('l', 1230, c(-.2, .0, .5, { open: .7 })); N.hand('r', 1216, c(.3, -.24, .24)).hand('r', 1232, c(.24, -.1, .34));
  // f1238 her right comes round wide with her whole back in it and stops on his raised forearm, outside his head; f1245 the left the same way on the other one; the arms stay locked up there, and his leg comes up between them
  S.k(1234, { cy: -70, hy: -40, ct: 6 }).k(1238.6, { cy: 34, hy: 26, cl: 16, ct: 6, drop: .1 }).k(1241.8, { cy: 28, hy: 22, cl: 8, ct: 2, drop: .06 }).k(1245.4, { cy: -14, hy: -14, cl: 16, ct: 0, drop: .1 }).k(1250, { cy: -6, hy: -8, cl: 10, ct: 0 });
  S.hits.push({ f: 1245.4, limb: 'lh', to: 'foreR', pow: .9, kind: 'guard', solve: false, sound: 'block' });
  S.hand('r', 1226, c(.3, -.4, .1)).hand('r', 1234, c(.72, .06, -.4, { pole: [.7, .2, -.6] })).hand('r', 1236.8, c(.96, .44, .3, { pole: [.8, .2, -.6] })).hand('r', 1238.6, stop('l', .72, .1, { hit: true, gap: .25, lean: [0, .5, 0], pole: [.7, .1, -1] })).hand('r', 1241.4, stop('l', .72, .1, { gap: .25, lean: [0, .5, 0], pole: [.7, .1, -1] })).hand('r', 1250, stop('l', .72, .1, { gap: .25, lean: [0, .5, 0], pole: [.7, .1, -1] })).hand('r', 1255, c(.5, .2, .3, { open: .7 })).hand('r', 1262, c(.4, -.2, .3, { open: .5 }));
  S.hits.push({ f: 1238.6, limb: 'rh', to: 'foreL', pow: .8, kind: 'guard', solve: false, sound: 'block' });
  S.hand('l', 1226, c(-.3, -.2, .3)).hand('l', 1234, c(-.1, -.06, .5)).hand('l', 1238.6, c(-.34, -.3, .0)).hand('l', 1241.6, c(-.5, .3, -.24, { pole: [-.8, .3, -.2] })).hand('l', 1243.7, c(-.96, .42, .3, { pole: [-.8, .2, -.6] })).hand('l', 1245.4, stop('r', .74, .2, { hit: true, gap: .25, pole: [-.7, .3, -1] })).hand('l', 1249.8, stop('r', .74, .18, { gap: .25, pole: [-.7, .2, -1] })).hand('l', 1257, c(-.6, .1, .2, { open: .8 })).hand('l', 1264, c(-.4, -.16, .3, { open: .5 }));
  N.hand('l', 1235.4, c(-.24, .1, .36)); shield(N, 'l', 1238.6, 'side', { at: [.12, .62, .56], pole: [1, .45, .1], hold: 11.6, give: .1, back: null }); N.hand('l', 1254, c(-.6, .2, .1, { open: .6 })).hand('l', 1260, c(-.4, .2, .4));
  N.hand('r', 1241, c(.24, .1, .36)); shield(N, 'r', 1245.4, 'side', { at: [.34, .58, .36], hold: 4.8, give: .1, back: null }); N.hand('r', 1254.6, c(.5, -.3, -.1)).hand('r', 1260, c(.34, -.2, .1));
  // f1250-1256 his right leg comes round and up over the locked arms: the boot takes her on the side of the head
  N.k(1249, { hy: -10, cy: 12 }).k(1252, { hy: 24, cl: -22, hp: -14, ct: 14, drop: .02 }).k(1254.6, { hy: 62, cl: -46, cy: -4, hp: -32, hr: 16, ct: 16, drop: .0 }).k(1258, { hy: 50, cl: -36, hp: -22, hr: 8, cy: 6 }).k(1262, { hy: 0, cl: 8, hp: 0, hr: 0, ct: 0, drop: .16, cy: -20 });
  N.kick('r', { from: 1249.4, keys: [[1252, r(.5, .9, .12), { knee: [.8, .6, .3], point: 40 }], [1253.6, r(.5, 1.5, .5), { knee: [.6, .8, .1], point: 40 }], [1254.8, on('jawL', .04, .0, -.02), { hit: true, knee: [.3, .9, .2], point: 30 }], [1256.4, r(-.16, 1.72, .7), { knee: [.2, .9, .3], point: 30 }], [1259, r(-.1, .9, .4), { knee: [0, 1, .5], point: 20 }]], land: 1262 });
  N.hits.push({ f: 1254.8, limb: 'rf', to: 'jawL', pow: 1.15, kind: 'head', dir: [-.6, .7, .4], tail: 1.8, sound: 'crack', big: true });
  S.k(1254, { drop: .16, cl: 10 }).k(1258, { cl: -14, ct: 8, cy: 20, drop: .1 }).k(1264, { cl: 4, ct: 0, cy: 6, hy: 0 });
  // f1264-1295 down on her arm, then into the body: three with the whole of his back in them
  N.hand('l', 1264, on('foreR', .0, .21, .0, { hit: true, pole: [-.8, .3, 0] })).hand('l', 1267, c(-.3, -.3, .2)); N.hits.push({ f: 1264, limb: 'lh', to: 'foreR', pow: .4, kind: 'guard', solve: false, sound: 'block' }); N.k(1264.4, { cy: -44, hy: -24, cl: 16 });
  punch(N, 'r', 1269, on('belly', 0, .02, 0), { kind: 'low', n: 2.8, wind: null, turn: 56, hold: .8, r: 3, pow: .6, fold: 16, other: null, sound: 'body', w: 3 });
  N.k(1274.6, { cy: -84, hy: -46, cl: 0, drop: .2 }); N.hand('r', 1274.8, c(.54, -.1, -.46, { pole: [.6, -.4, -.6] })); N.hand('l', 1271, c(-.26, -.24, .16)).hand('l', 1273.6, on('ribsR', .06, .06, .0, { hit: true })).hand('l', 1275.4, on('ribsR', .06, .06, .0)); N.hits.push({ f: 1273.6, limb: 'lh', to: 'ribsR', pow: .35, kind: 'body', fold: 10, solve: false, sound: 'body' }); // (the left keeps her there while the right goes back)
  punch(N, 'r', 1278, on('belly', 0, .04, 0), { kind: 'low', n: 2.6, wind: null, turn: 66, hip: null, hold: .8, r: 3, pow: .8, fold: 20, from: [.5, -.2, -.36], other: c(-.36, -.2, -.02), back: c(.3, -.3, .0), sound: 'body', w: 3 }); N.k(1278, { hy: 44 });
  punch(N, 'l', 1284, on('ribsR', .0, .04, .0), { kind: 'hook', n: 2.8, wind: null, turn: 62, hip: null, lean: 18, from: [.46, -.36, -.2], mid: [.6, -.26, .28], hold: .7, r: 3, pow: .8, fold: 16, other: null, back: c(-.36, -.3, -.04), sound: 'body', w: 3 }); N.k(1284, { hy: -42 });
  N.k(1290, { cy: -78, hy: -44, cl: 2 }); N.hand('r', 1290.4, c(.54, -.14, -.44, { pole: [.6, -.4, -.6] })); N.hand('l', 1287, c(-.26, -.24, .16)).hand('l', 1289.2, on('chestR', .04, .0, .0, { hit: true })).hand('l', 1290.8, on('chestR', .04, .0, .0)).hand('l', 1293.4, c(-.36, -.28, .0)); N.hits.push({ f: 1289.2, limb: 'lh', to: 'chestR', pow: .35, kind: 'body', fold: 8, solve: false, sound: 'body' });
  punch(N, 'r', 1293.6, on('belly', 0, .06, 0), { kind: 'low', n: 2.6, wind: null, turn: 72, hip: null, hold: 1, r: 4, pow: .95, fold: 24, from: [.5, -.24, -.36], other: null, back: guard('r'), sound: 'body', w: 3 }); N.k(1293.6, { hy: 48 });
  S.hand('r', 1270, c(.4, -.4, .4, { open: .6 })).hand('r', 1279, c(.44, -.4, .4, { open: .6 })).hand('r', 1285, c(.5, -.3, .3, { open: .5 })).hand('r', 1295, c(.44, -.4, .44, { open: .6 })).hand('r', 1302, c(.3, -.2, .3)); S.hand('l', 1270, c(-.4, -.36, .4, { open: .6 })).hand('l', 1279, c(-.44, -.4, .4, { open: .6 })).hand('l', 1285, c(-.4, -.3, .4, { open: .5 })).hand('l', 1295, c(-.44, -.36, .44, { open: .6 })).hand('l', 1302, c(-.3, -.14, .34));
  S.k(1270, { cl: 8 }).k(1276, { cl: 2 }).k(1282, { cl: 6 }).k(1290, { cl: 2 }).k(1301, { cl: 0, drop: .1 });
  // f1296-1315 the knee comes up across him, and the side kick, his trunk laid flat behind it, held
  N.k(1300.6, { cy: 20, hy: 40, cl: -16, hp: -10, drop: .06 }).k(1304.4, { cy: 58, hy: 94, cl: -66, hp: -48, ct: 0, drop: .02, ap: 14 }).k(1314, { cy: 56, hy: 92, cl: -66, hp: -48, drop: .03, ap: 14 }).k(1319, { cy: 16, hy: 20, cl: -14, hp: 0, drop: .14, ap: 0 }).k(1322, { cy: 0, hy: 0, cl: 4 });
  N.kick('r', { from: 1297, keys: [[1301, r(.1, .92, .3), { knee: [.4, 1, .5], point: 0 }], [1304.4, on('chest', 0, .04, .0), { hit: true, knee: [.6, .5, .1], point: 0 }], [1307, r(.0, 1.36, 1.0), { knee: [.6, .5, .1], point: 0 }], [1314.6, r(.0, 1.34, 1.0), { knee: [.6, .5, .1], point: 0 }], [1317.4, r(.1, .7, .6), { knee: [.3, 1, .6], point: 10 }]], land: 1320.4 });
  N.hits.push({ f: 1304.4, limb: 'rf', to: 'chest', pow: 1.3, kind: 'body', fold: -14, dir: [0, .1, 1], tail: 1.6, sound: 'crack', big: true });
  N.hand('l', 1300, guard('l', .16, -.04, .36)).hand('l', 1304.4, c(-.36, -.06, .5)).hand('l', 1314, c(-.34, -.08, .5)).hand('l', 1322, guard('l')); N.hand('r', 1300, guard('r', .16, -.08, .34)).hand('r', 1304.4, c(.44, -.36, .06)).hand('r', 1314, c(.42, -.38, .06)).hand('r', 1322, guard('r'));
  S.k(1308, { cl: -24, drop: .1 }).k(1316, { cl: -6 }).k(1322, { cl: 6 }); S.hand('l', 1307, c(-.62, -.04, .34, { open: 1 })).hand('l', 1318, c(-.5, -.16, .3, { open: .7 })); S.hand('r', 1307, c(.62, -.3, .22, { open: 1 })).hand('r', 1318, c(.5, -.3, .3, { open: .7 }));
}
// ================================================================== rows 34-38: every four frames another one, the caught fist, and the one that ends it (f1320-1402)
{
  const t = take('r34', 1316, 1382, { place: { x: -9, z: .2, rot: 0 } }), { N, S } = t;
  S.k(1316, { x: -2.9, z: 0, yaw: PLUS, lead: 1, len: .74, wid: .36, drop: .14, cl: 10 }).k(1328, { x: -1.5 }).k(1337, { x: -.7 }).k(1346, { x: -.68 }).k(1356, { x: -.66 }).k(1362, { x: -.74 }).k(1377, { x: -.72 }).k(1382, { x: -.4 });
  N.k(1316, { x: .62, z: 0, yaw: MINUS, lead: 1, len: .72, wid: .36, drop: .16, cl: 6 }).k(1337, { x: .46 }).k(1346, { x: .66 }).k(1356, { x: .74 }).k(1362, { x: .86 }).k(1382, { x: .86 });
  N.k(1322, { cy: -20 }).k(1328, { cy: 22 }).k(1334, { cy: 26, hy: 14 });
  N.hand('l', 1316, guard('l')).hand('l', 1322, c(-.3, .2, .5, { open: 1 })).hand('l', 1327, c(.1, .34, .46, { open: 1 })).hand('l', 1331, c(-.1, -.1, .4)).hand('l', 1334.6, c(-.4, -.04, .1)); N.hand('r', 1316, guard('r')).hand('r', 1324, c(.2, -.2, .3, { open: .8 })).hand('r', 1330, c(.3, .16, .4, { open: .8 })).hand('r', 1335, c(.2, -.1, .44));
  S.hand('l', 1316, c(-.3, -.5, .1)).hand('l', 1328, c(-.3, -.3, .3)).hand('l', 1336, c(-.24, -.2, .36)); S.hand('r', 1316, c(.3, -.5, .1)).hand('r', 1328, c(.32, -.3, .1)).hand('r', 1336, c(.3, -.2, .2));
  // f1338 his left, in her face
  punch(N, 'l', 1338, on('face', 0, -.02, 0), { kind: 'straight', n: 2.6, wind: null, turn: 58, hip: [14, 34], hold: .8, r: 2.6, pow: .85, dir: [.2, .15, 1], tail: .8, other: c(.34, -.24, .0), sound: 'crack', w: 4 });
  punch(N, 'r', 1343.4, stop('l', .74, .1, { gap: .27, pole: [.8, .4, -.7] }), { kind: 'hook', n: 2.8, wind: null, turn: 60, hold: 1.4, r: 2.4, pow: .4, on: 'foreL', lands: 'guard', solve: false, other: null }); shield(S, 'l', 1343.4, 'side', { n: 2.6, hold: 1.4 });
  S.k(1338, { cy: 0 }).k(1343.4, { cy: -20, cl: 4 });
  // f1347-1361 her turn: one every four or five frames, each taken aside by the nearer hand
  const blows = [[1347.6, 'r', 'over', 'l'], [1352, 'l', 'hook', 'r'], [1356.4, 'r', 'straight', 'l'], [1360.4, 'l', 'over', 'r']];
  blows.forEach(([f, side, kind, by], i) => { const s = side === 'l' ? 1 : -1;
    punch(S, side, f, stop(by, .78, kind === 'straight' ? .0 : .12, { gap: .27, pole: [-s * .8, .4, -.8] }), { kind, n: 2.6, wind: i ? null : 40, turn: 62, hip: null, hold: .7, r: 2.2, on: by === 'l' ? 'foreL' : 'foreR', lands: 'guard', pow: .45, solve: false, other: null, back: c(s * -.34, -.04, .04), sound: 'block' }); S.k(f, { hy: -s * 36 });
    shield(N, by, f, kind === 'over' ? 'high' : 'side', { n: 2.4, hold: .9, r: 2.2 }); N.k(f, { cy: s * 22, hy: s * 10, cl: -2 - i }); });
  // f1362-1379 her fist comes in and is shut between his two palms, a hand from his face; it stays; it goes on through
  S.k(1361.6, { cy: -40, hy: -24, cl: 6 }).k(1364.6, { cy: 66, hy: 40, cl: 8 }).k(1376, { cy: 70, hy: 42, cl: 10 }).k(1380, { cy: 84, hy: 52, cl: 20 });
  const CAUGHT = [0, .0, -.24]; // (before the top of his chest, under his chin: low enough for the lens to look at hands and nothing else)
  S.hand('r', 1361.4, c(.34, -.14, .0)).hand('r', 1364.6, on('chest', ...CAUGHT, { hit: true, pole: [.3, -1, -.1] })).hand('r', 1376.4, on('chest', CAUGHT[0], CAUGHT[1], CAUGHT[2] + .02, { pole: [.3, -1, -.1] })).hand('r', 1380, on('chest', 0, .16, -.06, { pole: [.5, -.8, -.2] })).hand('r', 1382, on('chest', 0, .16, -.06, { pole: [.5, -.8, -.2] })); S.hand('l', 1364, c(-.34, -.3, .0)).hand('l', 1382, c(-.34, -.3, .0));
  S.hits.push({ f: 1364.6, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'catch', big: true, grade: 2 });
  // his two open hands, fingers up, clapped shut on her wrist from both sides, the fist standing out past them
  const CLAP = { l: { open: 1, fing: [.05, 1, .15], palm: [1, 0, 0], pole: [-.1, -1, .5] }, r: { open: 1, fing: [-.05, 1, -.1], palm: [-1, 0, 0], pole: [.1, -1, .4] } };
  N.hand('l', 1364.4, on('wristR', -.15, -.05, .13, CLAP.l)).hand('l', 1376.4, on('wristR', -.15, -.05, .13, CLAP.l)).hand('l', 1381, c(-.2, .1, .3, { open: 1 }));
  N.hand('r', 1364.4, on('wristR', .14, .02, .1, CLAP.r)).hand('r', 1376.4, on('wristR', .14, .02, .1, CLAP.r)).hand('r', 1381, c(.24, .1, .24, { open: 1 }));
  N.k(1364.6, { cy: 0, hy: 0, cl: -6 }).k(1376, { cl: -8 }).k(1381, { cl: -18 });
}
{ // rows 37-38: down goes the arm; she winds back as far as she can turn; and it lands
  const wind = (id, from, to, place) => {
    const t = take(id, from, to, { place, ...(id === 'r37' ? { toLens: { N: -26, S: 26 } } : {}) }), { N, S } = t;
    S.k(1376, { x: -.6, z: 0, yaw: PLUS, lead: 1, len: .8, wid: .36, drop: .16, cl: 18, cy: 70, hy: 40, ct: 0 }).k(1385, { x: -.6, cl: 14, cy: 20, hy: 10 }).k(1390.4, { x: -.7, cl: -12, cy: -98, hy: -52, ct: 10, drop: .22 }).k(1392, { cy: -84, hy: -36 }).k(1395.4, { x: -.36, cl: 26, cy: 88, hy: 58, ct: -8, drop: .18 }).k(1400, { x: -.26, cl: 28, cy: 96, hy: 60 }).k(1406, { x: -.2 });
    S.hand('r', 1376, on('face', 0, -.06, -.24, { pole: [.6, -.7, -.3] })).hand('r', 1381, on('face', .04, -.1, -.16, { pole: [.6, -.7, -.3] })).hand('r', 1385, c(.2, -.5, .5)).hand('r', 1390.6, c(.6, .16, -.52, { pole: [.8, -.1, -.4] })).hand('r', 1393.4, c(.6, .46, .2, { pole: [.85, .3, -.1] })).hand('r', 1395.4, on('jawL', .0, .02, .0, { hit: true, pole: [.8, .2, -.1] })).hand('r', 1396.6, on('jawL', -.1, .0, .04, { pole: [.8, .2, -.1] })).hand('r', 1400, c(-.3, -.1, .6)).hand('r', 1406, c(-.3, -.2, .5));
    S.hand('l', 1376, c(-.34, -.3, .0)).hand('l', 1385, c(-.3, -.2, .3)).hand('l', 1390.4, c(-.02, .02, .6)).hand('l', 1395.4, c(-.36, -.3, -.04)).hand('l', 1406, c(-.36, -.34, -.06));
    S.hits.push({ f: 1395.4, limb: 'rh', to: 'jawL', pow: 1.4, kind: 'head', dir: [-.8, .3, .6], tail: 2.4, sound: 'finish', big: true });
    N.k(1376, { x: .78, z: 0, yaw: MINUS, lead: 1, len: .66, wid: .38, drop: .14, cl: -10, cy: 0, ay: 0 }).k(1385, { x: .7, cl: 6, cy: -16, drop: .2 }).k(1391, { cl: 4, cy: -10, drop: .18, ay: 0 }).k(1395.4, { cl: 2, x: .58, ay: -30 }).k(1398, { x: .7, cl: -8, lift: 0, ay: -30 }).k(1403, { x: 1.2, cl: -26, drop: .1, lift: .1 }).k(1406, { x: 1.6, lift: .3 });
    N.hand('l', 1376, c(-.12, .12, .34, { open: 1 })).hand('l', 1382, on('foreR', -.04, .08, .0, { open: 1 })).hand('l', 1385.6, c(-.1, -.36, .5, { open: 1 })).hand('l', 1391, c(-.28, -.56, .3, { open: .6 })).hand('l', 1398, c(-.5, -.5, .2, { open: .8 })).hand('l', 1406, c(-.6, .3, .5, { open: .8 }));
    N.hand('r', 1376, c(.12, .12, .34, { open: 1 })).hand('r', 1382, on('foreR', .06, .08, .04, { open: 1 })).hand('r', 1385.6, c(.14, -.36, .46, { open: 1 })).hand('r', 1391, c(.24, -.4, .3, { open: .6 })).hand('r', 1398, c(.6, -.2, .3, { open: .8 })).hand('r', 1406, c(.6, .3, .5, { open: .8 }));
  };
  wind('r37', 1376, 1400, { x: -9, z: .2, rot: 0 }); wind('r38', 1388, 1406, { x: -9, z: .2, rot: 0 });
}
// ================================================================== rows 39-42: the whole length of the hall, and the floor (f1403-1557)
const LONG_WAY = { x: -20, z: .8, rot: 0 };
{ // row 39: up, over, at the lens
  const t = take('r39', 1399, 1446, { place: LONG_WAY }), { N, S } = t;
  S.k(1399, { x: 0, z: 0, yaw: PLUS, lead: 1, len: .9, wid: .4, drop: .2, cl: 28, cy: 92, hy: 56 }).k(1410, { cl: 24, cy: 86, hy: 50 }).k(1424, { cl: 8, cy: 20, hy: 10, drop: .1, len: .6 }).k(1446, { cl: 6, cy: 8, hy: 4 });
  S.hand('r', 1399, c(-.3, -.1, .6)).hand('r', 1410, c(-.3, -.2, .5)).hand('r', 1424, hang('r', .16)).hand('r', 1446, hang('r', .1)); S.hand('l', 1399, c(-.36, -.34, -.06)).hand('l', 1424, hang('l', .06)).hand('l', 1446, hang('l', .06));
  N.k(1399, { z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .1 });
  for (let f = 1399; f <= 1446; f += 2.5) { const s = (f - 1401) / RATE; N.k(f, { x: f < 1401 ? 1.0 : 1.0 + 4.6 * s, lift: f < 1401 ? .1 : Math.max(-.62, .1 + 4 * s - 2.44 * s * s) }); } // (a body in the air as the reference's: up at 4 m a second, 1.7 m off the floor at the top, down again after 1.8 s)
  // (his back to the lens the whole way, upright, turning slowly in the air; near the lens he tips over on his side and comes down)
  N.fly([[1399, [.1, 1, 0], [-1, .1, 0]], [1408, [.3, .95, .06], [-.95, .3, 0]], [1418, [.12, 1, -.08], [-.97, .12, .22]], [1428, [.2, .94, -.28], [-.8, .24, .6]], [1436, [.42, .78, -.5], [-.6, .6, .6]], [1442, [.62, .5, -.62], [-.35, .84, .4]], [1446, [.76, .3, -.6], [-.2, .92, .3]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 1396, keys: [[1399, h(s * .14, -.84, .3), LEGS], [1410, h(s * .2, -.7, .3 - s * .2), LEGS], [1420, h(s * .2, -.72, .04 - s * .32), LEGS], [1432, h(s * .26, -.78, .1 + s * .2), LEGS], [1440, h(s * .26, -.62, .44 + s * .1), LEGS], [1446, h(s * .24, -.44, .66), LEGS]], land: 1460 }); }
  N.hand('l', 1399, c(-.5, .2, .6, { open: .8 })).hand('l', 1412, c(-.7, .3, .3, { open: 1 })).hand('l', 1428, c(-.74, .3, -.1, { open: 1 })).hand('l', 1446, c(-.6, .5, .1, { open: 1 })); N.hand('r', 1399, c(.5, .1, .6, { open: .8 })).hand('r', 1412, c(.74, .1, .3, { open: 1 })).hand('r', 1428, c(.7, .4, .0, { open: 1 })).hand('r', 1446, c(.64, .4, .1, { open: 1 }));
}
{ // row 40: he comes in along the floor on his back, his legs over him, slides out long, rolls over and is on his knees with his face on the floor
  const t = take('r40', 1440, 1482, { place: LONG_WAY }), { N, S } = t; S.k(1440, { x: -9, z: 0, yaw: PLUS });
  N.k(1440, { x: -1.2, z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .3, ap: -20 }).k(1444, { drop: .52 }).k(1446, { x: .5, drop: .8, ap: -40, ay: -24 }).k(1452, { x: 1.7, drop: .8, ap: -36, ay: -42 }).k(1460, { x: 2.7, drop: .78, ap: -20, ay: -46 }).k(1466, { x: 3.04, drop: .78, ap: 0, ay: 0 }).k(1472, { x: 3.12, drop: .74 }).k(1477, { x: 3.1, drop: .68, ap: 20 }).k(1482, { x: 3.1, drop: .66, ap: 47, ay: 40 });
  N.fly([[1440, [.5, .84, 0], [-.84, .5, 0]], [1444, [.68, .72, 0], [-.72, .68, 0]], [1448, [.93, .34, 0], [-.34, .93, 0]], [1452, [.98, .16, 0], [-.16, .98, 0]], [1460, [.99, .1, 0], [-.1, 1, -.1]], [1465, [1, .1, 0], [0, .3, -1]], [1470, [1, .06, 0], [.06, -1, -.3]], [1476.4, [.98, -.05, 0], [-.05, -.98, -.1]], [1482, [.98, -.02, 0], [-.02, -.98, -.1]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 1438, keys: [[1440, h(s * .2, -.3, .8), LEGS], [1447, h(s * .2, .1, .86 - s * .06), LEGS], [1453, h(s * .24, -.5, .6 + s * .14), LEGS], [1460, h(s * .16, -.92, .1), LEGS], [1466, h(s * .14, -.92, .06), LEGS], [1471, h(s * .12, -.8, .3), LEGS], [1476.6, h(s * .12, -.56, .42), LEGS], [1482, h(s * .12, -.5, .46), LEGS]], land: 1500 }); }
  N.hand('l', 1440, c(-.7, .2, .1, { open: 1 })).hand('l', 1452, c(-.74, .3, .0, { open: 1 })).hand('l', 1460, c(-.6, .56, .04, { open: 1 })).hand('l', 1468, c(-.3, .3, .3, { open: .8 })).hand('l', 1476, w(3.9, .06, -.4, { open: .8 })).hand('l', 1482, w(3.9, .06, -.4, { open: .7 }));
  N.hand('r', 1440, c(.6, -.1, .4, { open: 1 })).hand('r', 1447, c(.42, -.06, .6, { open: 1 })).hand('r', 1453, c(.3, .1, .68, { open: 1 })).hand('r', 1460, c(.3, .16, .68, { open: 1 })).hand('r', 1468, c(.4, .3, .4, { open: .8 })).hand('r', 1476, w(4.0, .06, .36)).hand('r', 1482, w(4.0, .06, .36));
  N.hits.push({ f: 1446, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fallbig', big: true, grade: 4, own: 1, stop: 0 });
}
{ // row 41: his face on the floor, a fist beside it; his hands begin to push
  const t = take('r41', 1476, 1508, { place: LONG_WAY }), { N, S } = t; S.k(1476, { x: -9, z: 0, yaw: PLUS });
  N.k(1476, { x: 3.1, z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .66, ap: 47, ay: 70, ar: 0 }).k(1494, { ap: 49, ay: 72 }).k(1500, { ap: 50, ay: 66, drop: .66 }).k(1508, { ap: 58, ay: 44, drop: .6 });
  N.fly([[1476, [.98, -.02, 0], [-.02, -.98, -.1]], [1500, [.98, .0, 0], [0, -.98, -.1]], [1508, [.96, .2, 0], [.2, -.96, -.1]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 1470, keys: [[1476, h(s * .12, -.5, .46), LEGS], [1508, h(s * .12, -.46, .46), LEGS]], land: 1530 }); }
  N.hand('l', 1476, w(4.2, .08, -.52, { pole: [-.8, -.1, .3] })).hand('l', 1498, w(4.2, .08, -.52, { pole: [-.8, -.1, .3] })).hand('l', 1503, w(4.1, .06, -.5, { open: 1, fing: [-.3, 0, 1], palm: [0, -1, 0], pole: [-.8, .3, .3] })).hand('l', 1508, w(4.1, .06, -.5, { open: 1, fing: [-.3, 0, 1], palm: [0, -1, 0], pole: [-.8, .3, .3] })); N.hand('r', 1476, w(4.1, .06, .5, { open: .8 })).hand('r', 1508, w(4.0, .06, .5, { open: .8 }));
}
{ // row 42: on his hands, his head hanging; he breathes; he looks up
  const t = take('r42', 1526, 1560, { place: LONG_WAY }), { N, S } = t; S.k(1526, { x: -9, z: 0, yaw: PLUS });
  N.k(1526, { x: 3.1, z: 0, yaw: MINUS, aim: 0, cl: 0, hp: 0, drop: .52, ap: -6, ay: 6, ar: 4 }).k(1534, { ap: 2, drop: .5 }).k(1541, { ap: -4, drop: .52 }).k(1549, { ap: 34, ay: 12, drop: .49 }).k(1560, { ap: 40, ay: 14, drop: .49, ar: 6 });
  N.fly([[1526, [.94, .3, 0], [.3, -.94, 0]], [1534, [.93, .35, 0], [.35, -.93, 0]], [1541, [.94, .3, 0], [.3, -.94, 0]], [1549, [.91, .4, 0], [.4, -.91, 0]], [1560, [.9, .42, 0], [.42, -.9, 0]]]);
  for (const k of ['l', 'r']) { const s = k === 'l' ? -1 : 1; N.kick(k, { from: 1520, keys: [[1526, w(2.5, .06, s * -.2), { knee: [0, -1, -.4], point: 60 }], [1560, w(2.5, .06, s * -.2), { knee: [0, -1, -.4], point: 60 }]], land: 1580 }); }
  N.hand('l', 1526, w(3.86, .06, -.42, { open: 1, fing: [0, 0, -1], palm: [0, -1, 0], pole: [-.6, 0, -.6] })).hand('l', 1560, w(3.86, .06, -.42, { open: 1, fing: [0, 0, -1], palm: [0, -1, 0], pole: [-.6, 0, -.6] })); N.hand('r', 1526, w(3.9, .06, .42, { open: 1, fing: [0, 0, -1], palm: [0, -1, 0], pole: [.6, 0, -.6] })).hand('r', 1560, w(3.9, .06, .42, { open: 1, fing: [0, 0, -1], palm: [0, -1, 0], pole: [.6, 0, -.6] }));
}
export const TAKES = T;

// ------------------------------------------------------------------ the lenses: [frame, position, what it looks at, field of view, roll in degrees]; y from the floor
export const SHOTS = [
  { id: '1', take: 'r1', from: 0, to: 44, cam: [[0, [1.0, 1.2, .1], [-3, 1.4, .25], 25, 0], [44, [.7, 1.2, .1], [-3, 1.4, .25], 25, 0]] },
  { id: '2', take: 'r2', from: 44, to: 67, cam: [[44, [-3.3, 1.35, 1.3], [0, 1.4, -.15], 30, 2], [57, [-3.2, 1.35, 1.26], [0, 1.38, -.15], 30, 2], [62, [-3.1, 1.35, 1.2], [-.7, 1.4, .05], 32, 0], [67, [-3.0, 1.4, 1.0], [-1.9, 1.4, .1], 36, -4]] },
  { id: '3', take: 'r3', from: 67, to: 155, cam: [[67, [-.2, 1.5, 4.6], [-.1, 1.24, 0], 32, 0], [90, [-.05, 1.45, 4.5], [.1, 1.22, 0], 32, 0], [122, [.2, 1.42, 4.4], [.2, 1.22, 0], 32, 0], [134, [.7, 1.4, 4.4], [.85, 1.2, 0], 32, 0], [155, [1.7, 1.4, 4.5], [2.2, 1.2, 0], 32, 0]] },
  { id: '4', take: 'r4', from: 155, to: 178, cam: [[155, [2.1, 1.6, 3.0], [4.3, 1.6, .34], 24, 0], [165, [2.1, 1.6, 3.0], [4.3, 1.6, .34], 24, 0], [172, [2.0, 1.6, 3.1], [4.28, 1.56, .4], 26, 0], [178, [2.0, 1.6, 3.1], [4.28, 1.56, .4], 26, 0]] },
  { id: '5', take: 'r5', from: 178, to: 212, cam: [[178, [3.7, 1.92, 3.5], [4.62, 1.66, 0], 24, 0], [190, [3.7, 1.98, 3.5], [4.62, 1.64, 0], 24.5, 0], [199, [3.7, 2.04, 3.45], [4.66, 1.58, 0], 25, 0], [212, [3.7, 2.04, 3.4], [4.68, 1.56, 0], 25, 0]] },
  { id: '6', take: 'r6', from: 212, to: 225, cam: [[212, [3.95, .75, 2.9], [3.9, 1.02, 0], 33, 0], [225, [3.8, .75, 2.9], [3.7, 1.05, 0], 33, 0]] },
  { id: '7', take: 'r7', from: 225, to: 259, cam: [[225, [3.7, 1.0, 4.6], [3.65, 1.2, 0], 32, 0], [259, [3.4, 1.0, 4.6], [3.35, 1.2, 0], 32, 0]] },
  { id: '8', take: 'r8', from: 259, to: 275.6, cam: [[259, [2.45, 1.0, -3.0], [3.86, 1.24, -.05], 31, 0], [268, [2.55, .95, -3.05], [3.86, 1.24, -.05], 31, 0], [273, [3.0, .9, -3.1], [3.8, 1.24, -.05], 31, 0], [276, [3.1, .9, -3.1], [3.78, 1.28, -.05], 31, 0]] },
  { id: '9', take: 'r9', from: 274.8, to: 288, cam: [[274.8, [4.72, .8, 1.45], [3.86, 1.24, 0], 48, 0], [288, [4.85, .85, 1.55], [3.82, 1.22, 0], 48, 0]] },
  { id: '10', take: 'r10', from: 288, to: 320, cam: [[288, [2.15, 1.2, -3.6], [3.86, 1.2, .05], 36, 0], [298, [2.1, 1.2, -3.65], [3.8, 1.3, .06], 38, 0], [306, [2.1, 1.2, -3.65], [3.66, 1.32, .1], 38, 0], [320, [2.1, 1.2, -3.6], [3.6, 1.26, .2], 38, 0]] },
  { id: '11', take: 'r11', from: 320, to: 353, cam: [[320, [5.2, 1.5, .85], [3.0, 1.36, .02], 37, 0], [330, [5.1, 1.55, .7], [2.95, 1.44, .02], 36, 0], [353, [4.95, 1.55, .6], [2.95, 1.56, 0], 34, 0]] },
  { id: '12', take: 'r12', from: 460, to: 480, cam: [[460, [4.0, 1.75, .5], [5.6, 1.9, 0], 28, 0], [480, [4.05, 1.75, .48], [5.6, 1.88, 0], 27, 0]] },
  { id: '13', take: 'r13', from: 562, to: 588, cam: [[562, [4.55, 1.55, .4], [2.95, 1.7, 0], 32, 0], [588, [4.45, 1.55, .38], [2.95, 1.66, 0], 31, 0]] },
  { id: '14', take: 'r14', from: 589, to: 600, cam: [[589, [3.0, 1.6, .5], [5.6, 1.6, 0], 32, 0], [600, [3.3, 1.55, .5], [4.6, 1.55, 0], 40, 0]] },
  { id: '15', take: 'r15', from: 600, to: 635, cam: [[600, [6.2, 1.5, 3.3], [8.0, 1.36, 0], 34, 0], [635, [6.4, 1.5, 3.2], [8.2, 1.36, 0], 34, 0]] },
  { id: '16', take: 'r16', from: 635, to: 657, cam: [[635, [10.8, .8, -3.0], [8.02, 1.26, -.1], 32, 0], [657, [10.7, .8, -3.0], [7.94, 1.26, -.1], 32, 0]] },
  { id: '17', take: 'r17', from: 657, to: 673, cam: [[657, [7.5, .82, 3.5], [8.16, .98, 0], 34, 0], [664, [7.5, .8, 3.5], [8.16, .92, 0], 34, 0], [673, [7.6, .78, 3.6], [8.2, .86, 0], 36, 0]] },
  { id: '18', take: 'r17', from: 673, to: 683, cam: [[673, [8.5, .95, 4.6], [8.4, .94, 0], 34, 0], [677, [8.6, .95, 4.6], [8.64, .96, 0], 35, 0], [683, [9.0, 1.0, 4.7], [9.7, 1.1, 0], 41, 0]] },
  { id: '19', take: 'r19', from: 683, to: 692.8, cam: [[683, [12.9, 1.2, 3.5], [12.5, 1.36, 0], 46, 0], [688, [14.0, 1.2, 3.3], [14.7, 1.4, 0], 46, 0], [692.8, [15.0, 1.2, 3.1], [16.5, 1.45, 0], 46, 0]] },
  { id: '20', take: 'r20', from: 692.8, to: 714, cam: [[692.8, [11.0, 1.35, 1.5], [16.6, 1.36, -.42], 28, 0], [700, [11.05, 1.35, 1.5], [16.6, 1.26, -.42], 28, 0], [711, [11.2, 1.2, 1.5], [16.6, .84, -.42], 28, 0], [714, [11.2, 1.2, 1.5], [16.6, .82, -.42], 28, 0]] },
  { id: '21', take: 'r21', from: 714, to: 754, cam: [[714, [13.7, .3, 1.5], [15.3, .36, .06], 24, 0], [754, [13.8, .3, 1.42], [15.3, .36, .06], 23, 0]] },
  { id: '22', take: 'r22', from: 754, to: 782, cam: [[754, [15.2, .6, 3.1], [15.6, .6, 0], 35, 0], [766, [15.0, .6, 3.1], [15.3, .82, 0], 38, 0], [782, [14.9, .6, 3.1], [15.05, .98, 0], 41, 0]] },
  { id: '23', take: 'r22', from: 782, to: 793, cam: [[782, [15.2, 1.0, 1.9], [14.86, 1.2, 0], 28, 6], [793, [15.1, 1.0, 1.9], [14.6, 1.24, 0], 28, 2]] },
  { id: '24', take: 'r22', from: 793, to: 816, cam: [[793, [14.6, .5, 3.1], [14.6, 1.02, 0], 40, 0], [816, [14.6, .5, 3.1], [14.62, 1.08, 0], 40, 0]] },
  { id: '25', take: 'r25', from: 816, to: 967, cam: [[816, [.3, 1.35, 4.8], [-.05, 1.22, 0], 35, 0], [845, [.2, 1.3, 4.6], [.0, 1.2, 0], 32, 0], [884, [.1, 1.34, 4.6], [-.05, 1.34, 0], 29, 0], [930, [.05, 1.38, 4.5], [-.02, 1.42, 0], 28, 0], [967, [.05, 1.45, 4.3], [0, 1.5, 0], 27, 0]] },
  { id: '26', take: 'r26', from: 967, to: 1025, cam: [[967, [.14, 1.6, 3.5], [.2, 1.6, 0], 32, 0], [976, [.24, 1.6, 3.5], [.3, 1.6, 0], 33, 0], [986, [.24, 1.6, 3.5], [.28, 1.6, 0], 33, 0], [1025, [.1, 1.62, 3.3], [.12, 1.6, 0], 30, 0]] },
  { id: '27', take: 'r27', from: 1025, to: 1031.5, cam: [[1025, [2.7, .8, 2.7], [.3, 1.36, 0], 33, 0], [1031.5, [2.7, .8, 2.7], [.36, 1.36, 0], 33, 0]] },
  { id: '28', take: 'r28', from: 1031.5, to: 1104, hide: 'N', cam: [[1031.5, [5.2, 1.5, .5], [0, 1.44, 0], 21, 0], [1060, [5.2, 1.5, .4], [0, 1.46, -.02], 21, 0], [1086, [5.2, 1.5, .0], [.0, 1.5, -.14], 21, 0], [1104, [5.2, 1.5, -1.0], [0, 1.5, -.9], 21, 0]] },
  { id: '29', take: 'r29', from: 1104, to: 1183, cam: [[1104, [2.0, 1.55, .4], [-.7, 1.56, 0], 32, 0], [1114, [2.3, 1.55, .9], [-.5, 1.54, 0], 33, 0], [1122, [2.6, 1.55, 2.5], [-.06, 1.46, 0], 34, 0], [1134, [2.8, 1.6, 2.4], [0, 1.4, 0], 34, 0], [1139, [3.3, 1.9, .9], [0, 1.4, 0], 34, 0], [1144, [2.9, 1.9, -1.7], [0, 1.4, 0], 34, 0], [1150, [1.4, 1.6, -3.2], [-.05, 1.36, 0], 34, 0], [1158, [.4, 1.4, -3.5], [-.08, 1.34, 0], 35, 0], [1183, [-.5, 1.35, -3.5], [-.04, 1.38, 0], 35, 0]] },
  { id: '32', take: 'r32', from: 1183, to: 1221, cam: [[1183, [-1.5, .9, 2.7], [.3, 1.42, 0], 34, 0], [1200, [-1.5, .85, 2.7], [.34, 1.42, 0], 34, 0], [1210, [-1.45, .85, 2.7], [.7, 1.24, 0], 34, 0], [1221, [-1.4, .85, 2.7], [.86, 1.2, 0], 34, 0]] },
  { id: '33', take: 'r33', from: 1221, to: 1320, cam: [[1221, [.4, 1.25, 4.7], [.2, 1.18, 0], 32, 0], [1236, [.12, 1.4, 4.4], [.04, 1.38, 0], 30, 0], [1252, [.08, 1.4, 4.4], [0, 1.38, 0], 30, 0], [1268, [-.2, 1.3, 4.5], [-.16, 1.24, 0], 31, 0], [1296, [-.6, 1.25, 4.5], [-.5, 1.18, 0], 31, 0], [1320, [-1.3, 1.2, 4.6], [-1.2, 1.14, 0], 32, 0]] },
  { id: '34', take: 'r34', from: 1320, to: 1362, cam: [[1320, [1.7, 1.4, 3.6], [-.5, 1.34, 0], 35, 0], [1337, [1.4, 1.4, 3.8], [-.2, 1.36, 0], 34, 0], [1362, [.7, 1.4, 4.0], [0, 1.36, 0], 33, 0]] },
  { id: '36', take: 'r34', from: 1362, to: 1380, cam: [[1362, [.05, 1.42, 1.9], [.2, 1.35, 0], 20, 0], [1380, [.1, 1.42, 1.86], [.24, 1.35, 0], 20, 0]] },
  { id: '37', take: 'r37', from: 1380, to: 1394, cam: [[1380, [-.1, 1.3, -4.4], [-.02, 1.22, 0], 32, 0], [1394, [.0, 1.3, -4.3], [.04, 1.22, 0], 32, 0]] },
  { id: '38', take: 'r38', from: 1394, to: 1403, cam: [[1394, [-.35, 1.6, -2.3], [.34, 1.66, 0], 30, 0], [1398, [-.3, 1.6, -2.3], [.5, 1.7, 0], 30, 0], [1403, [-.2, 1.6, -2.3], [.95, 1.74, 0], 32, 0]] },
  { id: '39', take: 'r39', from: 1403, to: 1444, cam: [[1403, [11.5, .7, .1], [0, 1.8, 0], 60, 0], [1436, [11.5, .7, .1], [0, 1.8, 0], 60, 0], [1444, [11.55, .7, .1], [2, 1.3, 0], 60, 0]] },
  { id: '40', take: 'r40', from: 1444, to: 1480, cam: [[1444, [2.0, .32, -3.2], [1.7, .62, 0], 38, 0], [1456, [2.5, .32, -3.2], [2.6, .56, 0], 37, 0], [1464, [2.8, .32, -3.2], [3.2, .52, 0], 36, 0], [1480, [2.9, .32, -3.2], [3.4, .5, 0], 35, 0]] },
  { id: '41', take: 'r41', from: 1480, to: 1506, cam: [[1480, [5.5, .3, -1.4], [4.02, .36, -.04], 24, 0], [1506, [5.45, .3, -1.35], [4.02, .4, -.04], 24, 0]] },
  { id: '42', take: 'r42', from: 1530, to: 1558, cam: [[1530, [6.6, .55, -1.5], [3.7, .62, 0], 26, 0], [1558, [6.4, .55, -1.45], [3.7, .62, 0], 26, 0]] },
];

for (const s of SHOTS) s.place ??= T[s.take].place ?? null;

/** Every take solved for two measured bodies. */
export function createMoves(M, { floor = 0, only = null } = {}) {
  const baked = {}; let prev = null;
  for (const id of Object.keys(T)) { if (only && !only.includes(id)) continue; const t = T[id]; baked[id] = bakeTake(t, M, { floor, prev: t.cont ? baked[t.cont] ?? prev : null }); prev = baked[id]; }
  return baked;
}
