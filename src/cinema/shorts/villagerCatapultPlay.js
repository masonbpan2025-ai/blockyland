// Who does what in each shot of "POV: You Raised Emerald Prices", as functions of the film's time. The giant's loading, the
// crew, the runners, the gallery and the huddle are the CATAPULT skill test's own (catapultOpusPlay.js: its inner pieces are
// not exported, so they are copied here and put on this film's clock and marks); the merchant is the short's.
import * as T from 'three';
import { route } from '../cineGait.js';
import { groupRun, soleOf } from '../cineActing.js';
import { perform, cower } from '../cineGesture.js';
import { heavyWalk, legIk } from '../cineCatapultOpusGait.js';
import { poseGiant, blendArms, GIANT } from '../cineCatapultOpusGiant.js';
import { panicRun, huddle } from '../cineCatapultOpusPanic.js';
import { cupPoint, ARM } from '../cineCatapultOpusFlight.js';
import { THROWS, LOAD, ENGINES, SHOTS, shotBy } from './villagerCatapultStory.js';
import { GY, ENGINE_Z } from '../skillTests/catapultOpusSet.js';
import { PERCH, STUMP } from './villagerCatapultSet.js';

const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const SO = Math.PI; // yaw: facing +z
export const BOULDER = 1.15;
/** The tag's own clock: up from behind the parapet, the emerald up beside his face, the two "Hmm."s, one slow blink. */
export const TAG = { up: [27.0, 27.26], gem: [27.16, 27.46], hmm: [27.28, 27.62], blink: 28.2 };
/** Shot 1: he tosses the emerald up once and catches it, then looks back at us. */
export const PERCHED = { toss: [1.15, 1.75], look: [1.95, 2.3] };

export function createPlay({ D, cast, row, rope, gem }) {
  const { act, still } = D, { gor, mag, urt } = cast.giants, C = cast.crew, V = cast.town, K = cast.guards, merchant = cast.merchant;
  for (const g of [gor, mag, urt]) g.userData.groundY = GY;
  const leg = g => (g.legLen ?? GIANT.leg) * g.baseScale, at = n => shotBy(n).at;

  // ------------------------------------------------------------------ the merchant
  const hand = new T.Vector3(), up = new T.Vector3(0, 1, 0), inFist = (k, rise) => { merchant.updateMatrixWorld(true); return merchant['hand' + k].localToWorld(hand.set(0, -.05, 0)).addScaledVector(up, rise); };
  function perched(t) {
    merchant.props.setBlink?.(false);
    const [a, b] = PERCHED.toss, u = Math.min(1, Math.max(0, (t - a) / (b - a))), dip = S(a - .22, a - .05, t) * (1 - S(a - .05, a + .06, t)) + .7 * S(b - .04, b + .04, t) * (1 - S(b + .04, b + .3, t)), look = S(...PERCHED.look, t), breath = Math.sin(t * 2.1);
    still(merchant, PERCH.x, PERCH.z, PERCH.yaw - .22 * look, t, { y: PERCH.y, armR: [2.02 - .22 * dip + .02 * breath, .1], elbowR: .62 + .3 * dip, armL: [-.28, -.34], elbowL: 1.15, lean: -.03, spine: -.02, twist: -.1 - .4 * look, headYaw: -.15 - 1.1 * look, headPitch: .05 + .05 * look, headRoll: 0, legL: .04, legR: -.05 });
    gem.put(inFist('R', .06).addScaledVector(up, 4 * .44 * u * (1 - u)), { yaw: PERCH.yaw + SO + .34 * Math.sin(t * 1.5) + u * Math.PI * 2, scale: .85, glow: .8 }); // (its foot in the fist; in the air it goes up .44 m, what .6 s of flight is)
  }
  /** Behind what is left of the parapet: up he comes, eyes first; the price has not changed. */
  function unbothered(t) {
    const rise = S(...TAG.up, t), g = S(...TAG.gem, t), nod = TAG.hmm.reduce((n, h) => n + S(h, h + .08, t) * (1 - S(h + .1, h + .3, t)), 0);
    merchant.props.setBlink?.(t >= TAG.blink && t < TAG.blink + .16);
    still(merchant, STUMP.x, STUMP.z - .16, STUMP.yaw, t, { y: STUMP.y, crouch: .06 + .5 * (1 - rise), lean: .04 + .1 * (1 - rise), spine: .05 + .1 * (1 - rise), armL: [mix(mix(-.15, .5, rise), .84, g), .22], elbowL: mix(1.5, 1.16, g), armR: [mix(-.1, .72, rise), .1], elbowR: 1.5, headPitch: -.05 * nod, headYaw: .26 * (1 - S(27.3, 27.42, t)), twist: .03 });
    const p = inFist('L', .14); p.z -= .06; gem.put(p, { yaw: -.5 + .1 * Math.sin((t - 27) * 2.2), scale: .85, glow: .3 }); // (its lower third behind his fingers; turned from the sun, so that its side shows and nothing of it burns white)
  }

  // ------------------------------------------------------------------ the giants
  /** A giant who brings a boulder to engine `id` along its own line and sets it in the cup at `down`. swing: he swings round to the lens' side (a to b) and back (c to d). */
  function loader(g, id, thr, { from = 9.5, pause, t0, down, open, up, away, turnTo = 0, swing = [0, 1, 2, 3], off: walkOff = 4.4 }) {
    const f = [-Math.sin(thr.yaw), -Math.cos(thr.yaw)], cup = cupPoint(thr, ARM.rest), reach = 2.5, at = d => [cup[0] - f[0] * d, cup[2] - f[1] * d], L = leg(g), sw = t => S(swing[0], swing[1], t) - S(swing[2], swing[3], t);
    const near = reach + 1.25, w1 = heavyWalk({ from: at(near + from), to: at(near), t0, step: 1.25, pace: .74, leg: L }), w2 = heavyWalk({ from: at(near), to: at(reach), t0: pause, step: 1.25, pace: .52, leg: L, first: 1 });
    const out = thr.yaw + (away ?? 0), p0 = at(reach), w3 = away ? heavyWalk({ from: p0, to: [p0[0] - Math.sin(out) * walkOff, p0[1] - Math.cos(out) * walkOff], t0: up + .62, step: 1.1, pace: .7, leg: L }) : null;
    const face = t => (turnTo ? turnTo * sw(t) : 0);
    const carry = t => { // where the boulder's middle rides: in front of the belly, heaved to the chest, over the claws, down
      const w = t < pause ? w1(t) : w2(t), k = S(down - .95, down - .52, t), d = S(down - .46, down, t), ahead = mix(2.1, 2.4, S(pause, down - .4, t)), upY = GY + mix(2.5 + .07 * Math.sin(t * 5) - .62 * Math.abs(face(t)), 4.05, k) - (w.drop - .2) * .8, y = thr.yaw + face(t), body = [w.x - Math.sin(y) * ahead, upY, w.z - Math.cos(y) * ahead];
      return d <= 0 ? body : mix3(body, cup, d);
    };
    return { w1, w2, cup, f, at, carry, down, lands: [...w1.lands, ...w2.lands, ...(w3?.lands ?? [])], boulder: t => (t < down ? { p: carry(t), free: true } : null),
      pose(t, { turn = 0, look = 0 } = {}) {
        if (w3 && t >= up + .62) { const w = w3(t), k = S(up + .4, up + 1.0, t), s = .22 * w.sway * w.moving; return void poseGiant(g, act, t, w, { lean: .13 + .03 * k, spine: .12, headPitch: -.04 + .05 * Math.sin(t * 2.1), headYaw: .3 * S(up + 1.2, up + 1.8, t), headRoll: .03 * Math.sin(t * 2), armL: [.2 + s, -.34], armR: [.28 - s, .34], elbowL: .9, elbowR: 1.0 }, { curlL: .5, curlR: .45 }); }
        const bend = S(down - .55, down - .02, t) * (1 - S(open, up, t)), heave = S(down - .95, down - .5, t) * (1 - S(down - .5, down, t)), low = .1 * bend + .05 * heave, w = (t < pause ? w1 : w2)(t, { drop: low }), Dn = w.drop + low, gone = S(open - .3, open, t), tr = turn * (t < pause ? 1 : 0);
        const a = away ? S(up - .1, up + .62, t) : 0;
        const off = S(open, up - .1, t), p = t < down ? carry(t) : [cup[0] - f[0] * .7 * off, cup[1] - 1.05 * off, cup[2] - f[1] * .7 * off]; // (his hands come back to him, down the near side of the cup)
        const q = { lean: .13 + .17 * bend - .12 * heave, spine: .12 + .18 * bend - .1 * heave, twist: tr, drop: low, headPitch: mix(-.1, -.02, off) + .2 * heave + .16 * bend, headYaw: look, headRoll: .03 * Math.sin(t * 2), turnBody: a * (away ?? 0) + face(t) };
        const lift = (sL, sR) => { const i = legIk(0, L - Dn - sL, L), j = legIk(0, L - Dn - sR, L); Object.assign(w, { legL: i.thigh, kneeL: i.knee, footL: i.knee - i.thigh, legR: j.thigh, kneeR: j.knee, footR: j.knee - j.thigh }); };
        if (turnTo && t < swing[3] + .08) { const u = sw(t), s = Math.sin(u * Math.PI * 2); if (u > 0 && u < 1) lift(.22 * Math.max(0, s), .22 * Math.max(0, -s)); }
        if (a > 0 && a < 1) { const s = Math.sin(a * Math.PI * 3); lift(.3 * Math.max(0, s), .3 * Math.max(0, -s)); }
        const held = () => poseGiant(g, act, t, w, q, { hold: { p, r: BOULDER, grip: 1 - .5 * gone, under: mix(.95, .12, S(down - .5, down, t)) + .3 * off, ahead: mix(.3, -.3, S(down - .55, down - .1, t)) } });
        if (t < up - .12) held(); else { const r = S(up - .12, up + .4, t), free = () => poseGiant(g, act, t, w, { ...q, armL: [.2, -.34], armR: [.28, .34], elbowL: .9, elbowR: 1.0 }, { curlL: mix(.15, .5, r), curlR: mix(.15, .45, r) }); if (r < 1) blendArms(g, r, held, free); else free(); }
      } };
  }
  // (the test's times less 1.8 s: he walks in through the cut of shot 2, shows us the boulder, turns back and heaves it up)
  const gorLoad = loader(gor, 'A', THROWS.A, { from: 4.6, t0: 1.9, pause: 5.4, ...LOAD, away: 1.75, turnTo: -1.0, swing: [3.05, 3.6, 5.2, 5.7] });
  const magLoad = loader(mag, 'B', THROWS.B, { from: 6.4, t0: 2.2, pause: 6.5, down: 7.5, open: 7.8, up: 8.4, away: -1.75 });

  // ------------------------------------------------------------------ the crew of engine A, in the engine's own space
  const rel = THROWS.A.start, stop = THROWS.A.stopAt, L = (x, z) => { const p = row.local('A', [x, 0, z]); return [p[0], p[2]]; }, yawA = THROWS.A.yaw;
  const man = (f, x, z, yaw, t, q) => { const [X, Z] = L(x, z); still(f, X, Z, yawA + yaw, t, { y: GY, ...q }); f.updateMatrixWorld(true); const under = GY - Math.min(soleOf(f, 'L').y, soleOf(f, 'R').y); if (under > 0) f.position.y += under; };
  function crew(t) {
    const go = S(rel - .06, rel + .16, t), hit = Math.max(0, 1 - Math.abs(t - stop - .06) / .16), after = S(stop, stop + .5, t), sh = Math.sin(t * 9) * .03;
    // the captain: arm up, down on the word; then his eyes follow the boulder
    man(C.captain, 4.2, 6.0, -.5 + .3 * after, t, { armR: [mix(2.75 + .04 * Math.sin(t * 6), .9, go), mix(.12, .5, go)], elbowR: mix(.12, .15, go), armL: [.3, -.35], elbowL: 1.2, lean: .02 + .22 * go * (1 - after), twist: mix(-.2, .28, go) * (1 - .6 * after), headPitch: .42 * after, headYaw: .35 * after, legL: .1, legR: -.12, kneeR: .06, kneeL: .02 });
    { const heave = S(rel - .45, rel - .02, t), back = S(rel, rel + .3, t); man(C.lanyard, 4.0 + .6 * back, 2.7 - .28 * back, 2.0, t, { lean: -.18 - .3 * heave + .2 * S(rel + .4, rel + 1, t), crouch: .16 + .14 * heave, legL: .55, legR: -.2, kneeL: .3, kneeR: .5, armL: [1.25 - .5 * back, .16], armR: [1.2 - .5 * back, -.14], elbowL: .35 + .7 * back, elbowR: .3 + .8 * back, headPitch: .1 + .35 * after, spine: .06 }); }
    pull(t, rel);
    { const d = S(rel - .02, rel + .28, t); man(C.spoke, -3.7, 3.35, -1.57, t, { lean: .42 + .3 * d, spine: .2 + .2 * d, crouch: .12 + .36 * d, armL: [mix(1.05 + .12 * Math.sin(t * 7), 2.2, d), -.1], armR: [mix(1.2 - .12 * Math.sin(t * 7), 2.35, d), .1], elbowL: mix(.35, 1.7, d), elbowR: mix(.4, 1.6, d), headPitch: -.25 * d }); }
    man(C.bracer, 3.5, -1.7, -2.1, t, { lean: -.1 * go + .06, twist: -.3 * go, armL: [mix(.4, 1.9, go) - .5 * after, -.25], elbowL: mix(.8, 1.5, go), armR: [.3 + sh, .3], elbowR: .6, headYaw: -.2, headPitch: .1 * go + .2 * after, legL: .22, legR: -.18, kneeL: .1, kneeR: .2 });
    man(C.hauler, 3.9, .5, -.7 + .35 * go, t, { lean: .1 + .12 * go, spine: .1, armR: [mix(1.4, .9, go), .15], elbowR: mix(.5, 1.2, go), armL: [mix(1.2, .5, go), -.2], elbowL: .8, crouch: .05 + .16 * hit, headYaw: .3 * after, headPitch: .3 * after, legL: .3, legR: -.2, kneeL: .2, kneeR: .25 });
    man(C.loader, -5.6, 4.6, -1.7, t, { armL: [mix(.35, 1.9, after) + sh, -.35], armR: [mix(.35, 2.4, after) - sh, .3], elbowL: .5, elbowR: .35, lean: -.05 * after, headPitch: .32 * after, headYaw: .3 * after });
  }
  /** Before the throw: they stand clear of the giant and watch the boulder come; the captain waves him in. */
  function crewWaits(t) {
    const w = Math.sin(t * 1.3) * .05, busy = Math.sin(t * 5.2), wave = Math.sin(t * 8.4), r = S(7.35, 7.8, t);
    man(C.captain, 4.2, 6.0, mix(-2.5, -.5, r), t, { armR: [mix(1.75 + .22 * wave, 2.75, r), mix(.25, .12, r)], elbowR: mix(1.0 - .55 * wave, .12, r), armL: [.3, -.35], elbowL: 1.2, headPitch: .22 * (1 - r), headYaw: .1, legL: .1, legR: -.12 });
    man(C.lanyard, 4.0, 2.7, 2.0, t, { lean: .1, armL: [1.05, .14], armR: [1.0, -.12], elbowL: .7 + w, elbowR: .75 - w, headYaw: -.6 });
    man(C.spoke, -3.7, 3.35, -1.57, t, { lean: .4 + .06 * busy, spine: .2, crouch: .1, armL: [1.05 + .16 * busy, -.1], armR: [1.2 - .16 * busy, .1], elbowL: .4, elbowR: .4 });
    man(C.bracer, 3.5, -1.7, 2.6, t, { headYaw: .5, headPitch: .12, armR: [.35, .4], elbowR: 1.2, armL: [.2, -.2], elbowL: .4, legL: .1, legR: -.1 });
    man(C.hauler, 3.9, .5, 1.2, t, { lean: .2 + .04 * busy, spine: .12, armL: [1.15 + .1 * busy, -.05], armR: [1.2 + .1 * busy, .05], elbowL: .6, elbowR: .55, headYaw: -.4, headPitch: .14 });
    man(C.loader, -5.6, 4.6, -1.2, t, { armL: [.3, -.25], armR: [.35, .25], elbowL: .5, elbowR: .6, headPitch: .22 });
    pull(t, rel);
  }
  /** The trigger line: from the pin on the winch to the lanyard-man's fists; it comes away with him when the pin goes. */
  function pull(t, rel) {
    if (!rope) return; const a = new T.Vector3(), b = new T.Vector3(); C.lanyard.updateMatrixWorld(true); C.lanyard.handL.getWorldPosition(a); C.lanyard.handR.getWorldPosition(b); const h = a.add(b).multiplyScalar(.5).toArray(), pin = row.local('A', [1.5, 1.95, 3.9]), d = S(rel, rel + .35, t);
    rope.set(h, d <= 0 ? pin : [mix(pin[0], h[0] - .5, d), mix(pin[1], GY + .1, d), mix(pin[2], h[2] + .7, d)]);
  }

  // ------------------------------------------------------------------ the city's people
  const who = Object.fromEntries([...Object.values(V), ...Object.values(K)].map((f, i, a) => [f.name, groupRun(a.length, 7)[i]]));
  /** A runner: keys as cineGait.route's, a way of running; shown only between its first and last key (off the lens at both). */
  const runner = (fig, keys, way, o = {}) => { const go = route(keys, { leg: fig, accel: o.accel ?? .3 }), t0 = keys[0][0], t1 = keys.at(-1)[0]; return { fig, go, t0, t1, way, pose(t) { if (!o.stay && (t < t0 - 1e-6 || t > t1)) return; const w = go(t), q = panicRun(w, way, who[fig.name], t, o); act(fig, w, t, { y: GY, ...q, ...(o.more?.(t, w) ?? {}) }); } }; };

  // shot 7: down the garden lane at the lens, the struck tower over their heads; the lens backs away before them
  const t7 = at(7), lane = (fig, d, x, z, z2, way, o = {}, v = 5.5) => runner(fig, [[t7 - .35 + d, x, z], [t7 + 2.0 + d, x - v * 2.35, z2]], way, o);
  const run7 = [
    lane(V.marta, 0, -50.6, -119.0, -119.5, 'pull', { side: -1 }), lane(V.pip, 0, -49.3, -119.1, -119.6, 'pulled', { side: 1 }),
    lane(V.edda, 0, -47.8, -121.9, -122.4, 'chest'), lane(V.harl, 0, -46.6, -121.8, -122.3, 'press', { side: 1 }),
    lane(V.gunt, 0, -46.5, -119.4, -119.7, 'cover'), lane(V.aldo, 0, -43.8, -121.0, -121.9, 'arms', {}, 5.8), lane(V.tobb, 0, -43.9, -118.0, -118.6, 'arms', {}, 5.8),
    lane(V.wyn, 0, -41.6, -119.4, -119.9, 'back', { side: 1 }), lane(V.lise, 0, -40.2, -121.2, -121.4, 'pump', {}, 5.7), lane(K.kester, 0, -38.9, -118.2, -118.5, 'shield'),
  ];
  // shot 8: the old man down by the niche; soldiers cross close to the lens
  const t8 = at(8), pOsric = perform(V.osric); pOsric.add(t8 - .55, cower(V.osric, { hold: 22, peek: 40 }));
  const run8 = [runner(K.hale, [[t8 - .5, -19.0, -124.9], [t8 + 1.3, -28.6, -125.2]], 'pump'), runner(K.rook, [[t8 + .75, -17.4, -124.6], [t8 + 2.2, -25.4, -124.9]], 'cover')];
  // shot 10: faces at the balcony's windows; they see it come, turn, hop down into the dark behind and crouch there before the stone lands
  const t11 = at(11);
  function gallery(t) { const run = Math.max(0, t - (t11 + .1)); const go = (f, x, dir, d) => { const k = S(0, .5, run - d), far = Math.max(0, run - d - .5), start = S(-.1, .06, run - d) * (1 - k); still(f, x + dir * k * 1.2, -127.0 - k * 3.4, mix(SO, SO + dir * 1.7, S(0, .38, run - d)), t, { y: GY + 21 - S(.4, .97, k), crouch: .3 * S(0, .5, far), armL: [mix(.9, 2.2, Math.max(k, .8 * start)), -.3], armR: [mix(.9, 2.3, Math.max(k, .9 * start)), .3], elbowL: 1.2, elbowR: 1.1, lean: .1 + .3 * k, headPitch: .12 }); };
    go(V.lise, 4.0, -1, 0); go(V.aldo, 2.75, -1, .07); go(V.marta, -3.4, -1, .03); go(V.tobb, -9, -1, .08); go(K.finn, 9, 1, .02); }
  // shot 11: out of the house door and at the lens; the cornice lands where he was
  const t14 = at(14), run14 = [
    runner(V.gunt, [[t14 - .3, 56.5, -125.3], [t14 + .86, 55.4, -119.5], [t14 + 1.4, 55.0, -117.2], [t14 + 2.05, 54.25, -115.3]], 'reel', { since: t14 + .9, side: -1, stay: true, more: t => { const k = S(t14 + 1.45, t14 + 1.75, t); return k > 0 ? { headYaw: .95 * k, twist: .4 * k, headPitch: .12 * k } : {}; } }),
    runner(K.ulf, [[t14 - .35, 52.6, -120.6], [t14 + .8, 47.0, -118.6]], 'cover'), runner(V.lise, [[t14 - .3, 58.8, -119.2], [t14 + 1.1, 67.0, -118.7]], 'arms'),
  ];
  // shot 12: three Iron Golems huddling nervously by the pillar; each peeks out in turn (no shields — pure vanilla golems)
  const t15 = at(15), run15 = [runner(V.wyn, [[t15 - .9, 55.0, -120.2], [t15 - .15, 50.6, -120.5], [t15 + .25, 45.6, -120.8]], 'cover')];
  function behindBoards(t) {
    const peek = (a, b) => S(a, a + .2, t - t15) * (1 - S(b, b + .16, t - t15)), jolt = Math.exp(-6 * Math.max(0, t - 26.05)) * S(26.0, 26.05, t);
    const one = (f, x, z, yaw, seed, p, o = {}) => still(f, x, z, yaw, t, { y: GY, ...huddle(t, { seed, peek: p, ...o.h }), armL: [mix(1.05, .75, p) + .02 * Math.sin(t * 27 + seed) + .2 * jolt, -.18], elbowL: mix(1.35, 1.1, p), armR: [mix(1.15, .8, p) + .02 * Math.sin(t * 23 + seed) + .18 * jolt, .18], elbowR: mix(1.4, 1.15, p), ...o.q });
    one(K.rook, 48.2, -122.4, SO - .45, 2, peek(.2, .75), { h: { kneeling: true } });
    one(K.hale, 47.4, -124.2, SO - .4, 1, peek(.5, 1.1));
    one(K.bertil, 49.95, -123.3, SO - .55, 3, peek(.85, 1.5));
    for (const r of run15) r.pose(t);
  }

  // ------------------------------------------------------------------ the scenes, by the test's scene ids
  const scenes = {
    s1: perched,
    s2: t => { gorLoad.pose(t, { look: -.2 * S(3.9, 4.4, t) * (1 - S(5.2, 5.6, t)) }); magLoad.pose(t); crewWaits(t); },
    s3: t => { gorLoad.pose(t); magLoad.pose(t); crewWaits(t); },
    s4: t => { crew(t); gorLoad.pose(t); magLoad.pose(t); },
    s5: t => { crew(t); gorLoad.pose(t); magLoad.pose(t); },
    s6: () => {},
    s7: t => { for (const r of run7) r.pose(t); },
    s8: t => {
      const f = V.osric, w = { x: -20.4, z: -127.35, yaw: SO + .28 }, q = pOsric.pose(t, w, { y: GY, crouch: .42, lean: .2, headYaw: -.2 + .5 * S(t8 + .6, t8 + .9, t) - .6 * S(t8 + 1.1, t8 + 1.3, t) });
      act(f, { ...w, phase: 0, stride: 0 }, t, q); for (const r of run8) r.pose(t);
    },
    s10: t => { // Urt stands back from the engine as it goes, an arm thrown after the boulder
      const g = urt, d = THROWS.D.release, k = S(d - .1, d + .25, t), b = S(d + 1.0, d + 1.6, t), sunk = .2 + .15 * k * (1 - b), base = legIk(.12, leg(g) - sunk, leg(g)), back = legIk(-.16, leg(g) - sunk, leg(g));
      const w = { x: ENGINES.D + 3.9, z: ENGINE_Z + 7.2, yaw: .5, drop: sunk, sway: 0, tilt: 0, legL: base.thigh, kneeL: base.knee, footL: base.knee - base.thigh, legR: back.thigh, kneeR: back.knee, footR: back.knee - back.thigh };
      poseGiant(g, act, t, w, { lean: .1 - .1 * k, spine: .1, twist: .25 - .5 * k, headPitch: .1 + .3 * k, armR: [mix(.5, 2.5, k) - .3 * b, .35], elbowR: mix(1.1, .3, k), armL: [.3, -.4], elbowL: .8 }, { curlR: mix(.3, .9, k), curlL: .8 });
    },
    s11: gallery,
    s14: t => { for (const r of run14) r.pose(t); },
    s15: behindBoards,
    s16: unbothered,
  };
  /** The boulders that are not in the air: in a giant's hands, in a cup, on the ground beside an engine. */
  const held = t => { const out = [], n = SHOTS.findLast(s => t >= s.at).n; if (n >= 2 && n <= 5) { const a = gorLoad.boulder(t); if (a) out.push({ p: a.p, axis: [1, 0, 0], turn: .3 }); const b = magLoad.boulder(t); if (b) out.push({ p: b.p, axis: [0, 1, 0], turn: .8 }); } return out; };
  return { scenes, held, gorLoad, magLoad, runs: { run7, run8, run14, run15 }, steps: [...gorLoad.lands.map(l => ({ ...l, who: 'gor' })), ...magLoad.lands.map(l => ({ ...l, who: 'mag' }))] };
}
