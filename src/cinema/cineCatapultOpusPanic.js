// People who run for their lives, each in his own way: pose keys to lay over a runner's gait (cineGait.route) and
// cineActing.runStyle. Every way is a function of the runner's own phase, so arms keep time with feet.
//   const w = go(t), q = panicRun(w, 'cover', who, t); D.act(fig, w, t, q);
// ways: 'pump' runs hard, arms driving      'cover' both forearms over his head, chin down
//       'arms' both arms up, waving         'back' looks back over a shoulder, one arm out behind
//       'pull' drags someone by the hand    'pulled' is dragged, stumbling
//       'press' a hand on the back of the one ahead   'chest' hands clutched at the breast
//       'reel' stumbles, arms out for balance          'shield' a board held up over the head
import { runStyle } from './cineActing.js';

const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const WAYS = ['pump', 'cover', 'arms', 'back', 'pull', 'pulled', 'press', 'chest', 'reel', 'shield'];
export function panicRun(w, way = 'pump', who = {}, t = 0, { side = 1, since = 0 } = {}) {
  const q = runStyle(w, { who }), ph = q.phase ?? 0, s = Math.sin(ph), c = Math.cos(ph), sh = .035 * Math.sin(t * 23 + (who.phase ?? 0)), k = Math.min(1, w.run ?? 1), R = side > 0 ? 'R' : 'L', L = side > 0 ? 'L' : 'R', out = (n, x) => (n === 'R' ? x : -x);
  switch (way) {
    case 'cover': return { ...q, lean: (q.lean ?? 0) + .16 * k, spine: .3, headPitch: -.3 + .05 * c, armL: [2.35 + .06 * s, -.26], armR: [2.45 - .06 * s, .24], elbowL: 1.75 + sh, elbowR: 1.65 - sh, shrugL: .06, shrugR: .06 };
    case 'arms': return { ...q, lean: (q.lean ?? 0) - .1 * k, headPitch: .16, armL: [2.5 + .28 * Math.sin(ph * 1.0 + .6), -.5 - .12 * c], armR: [2.6 + .28 * Math.sin(ph + 2.2), .52 + .12 * s], elbowL: .55 + .35 * Math.max(0, c), elbowR: .5 + .35 * Math.max(0, -c), autoShrug: 1 };
    case 'back': return { ...q, twist: out(R, -.42), headYaw: out(R, -.95), headPitch: .1, headRoll: .06 * s, ['arm' + R]: [-.75 - .2 * s, out(R, .42)], ['elbow' + R]: .7, ['arm' + L]: [1.0 + .3 * s, out(L, .3)], ['elbow' + L]: 1.3 };
    case 'pull': return { ...q, twist: out(R, -.3), headYaw: out(R, -.5) * (.6 + .4 * Math.sin(t * 2.1)), ['arm' + R]: [-.95 + .08 * s, out(R, .34)], ['elbow' + R]: .16, ['arm' + L]: [.85 + .5 * s, out(L, .22)], ['elbow' + L]: 1.35 };
    case 'pulled': return { ...q, lean: (q.lean ?? 0) + .14, tilt: out(R, .1) + .07 * s, headPitch: .22, headRoll: .12 * s, ['arm' + R]: [1.62 + .1 * s, out(R, .06)], ['elbow' + R]: .14, ['arm' + L]: [-.5 + .7 * s, out(L, .7)], ['elbow' + L]: .6 };
    case 'press': return { ...q, ['arm' + R]: [1.38 + .07 * s, out(R, .02)], ['elbow' + R]: .42, headYaw: out(R, .25), ['arm' + L]: [.4 - .7 * s, out(L, .2)], ['elbow' + L]: 1.2 };
    case 'chest': return { ...q, spine: .16, lean: (q.lean ?? 0) + .05, headPitch: -.06 + .05 * c, headYaw: .3 * Math.sin(t * 3.1 + (who.phase ?? 0)), armL: [.95 + .05 * s, .3], armR: [1.0 - .05 * s, -.3], elbowL: 1.85 + sh, elbowR: 1.8 - sh };
    case 'reel': { const d = S(0, .25, t - since) * (1 - S(.45, .95, t - since)); return { ...q, lean: (q.lean ?? 0) + .5 * d, crouch: .24 * d, tilt: .16 * d * side + .06 * s, headPitch: .25 * d, armL: [1.0 * d + (.5 * s) * (1 - d), -.3 - .75 * d], armR: [1.35 * d - (.5 * s) * (1 - d), .3 + .6 * d], elbowL: .5 + .7 * (1 - d), elbowR: .35 + .8 * (1 - d) }; }
    case 'shield': return { ...q, spine: .14, lean: (q.lean ?? 0) + .06, headPitch: -.1, armL: [2.3 + .05 * s, -.12], elbowL: .95 + .05 * c, wristL: [-.2, 0, 0], armR: [.45 + .6 * s, .25], elbowR: 1.2 };
    default: return { ...q, lean: (q.lean ?? 0) + .05 * k, headYaw: .22 * Math.sin(t * 2.7 + (who.phase ?? 0) * 3) };
  }
}
/** Down on his heels against something, arms over his head: k 0..1 how far he is down; tremble and a look up at `peek` (0..1). */
export function huddle(t, { k = 1, seed = 0, peek = 0, kneeling = false, turn = 0, tall = 1 } = {}) {
  const tr = Math.sin(t * 31 + seed * 5) * .012 + Math.sin(t * 19 + seed) * .012, up = 1 - peek;
  return { ...(kneeling ? { crouch: .3 * tall * k, legL: 1.45 * k, kneeL: 1.55 * k, legR: -.12 * k, kneeR: 1.5 * k } : { crouch: .4 * tall * k }), lean: (.34 - .12 * peek) * k, spine: (.42 - .2 * peek) * k + tr, twist: turn, headPitch: (-.36 * up + .24 * peek) * k + tr, headYaw: .5 * peek * Math.sin(seed * 7 + 1) + .06 * Math.sin(t * 2.3 + seed),
    armL: [(2.45 - .65 * peek) * k + tr, -.18 * k - .1], armR: [(2.5 - .3 * peek) * k - tr, .2 * k + .08], elbowL: (1.85 - .2 * peek) * k + .1, elbowR: (1.8 + .1 * peek) * k + .1, shrugL: .07 * k, shrugR: .07 * k };
}
