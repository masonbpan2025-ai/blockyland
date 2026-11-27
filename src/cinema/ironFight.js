// The fight with the Saiyans in 铁门大冒险 (ironFilm.js): Old Vine and Nappa on the ground, Bull Demon King and Raditz in
// the air, then the Saiyans working as a team against two heroes who do not yet. Every blow is data (cineFight.js);
// this file holds the choreography, the cameras that film it, and its effects (shockwave rings, smears, speed lines,
// craters and skid marks). Times are seconds from the start of the fight (s0), which the film sets just after
// Raditz's "Impossible!".
//
// Built after a study of a professional blocky fight (outputs/references/fight-reference/NOTES.md): bursts of 3-4 s cut every
// 0.5-1 s, then a beat of stillness; a bind held 0.8 s before a big knockback; knockbacks of three to seven body
// heights, into craters; a relay where one partner attacks while the other is in the air; low wide-lens angles,
// a cut from a tight clash to an extreme wide, fighters flying past the lens, the partner waiting in the background.
import * as T from 'three';
import { path, createFight, mixPose } from './cineFight.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const V = 'superGolem', O = 'bullSuper', N = 'nappa', R = 'raditz';
/** Heights of the four, metres. */
export const HEIGHT = { [V]: 3.0, [O]: 2.4, [N]: 2.5, [R]: 2.3 };
/** The fight's length: the heroes crash into each other at BUMP_S, and stand dazed until the film's blast. */
export const BUMP_S = 16.3;
// places
const CLASH1 = [36.4, 56.3], CRATER_R = [43.4, 64.0], CRATER_N = [36.9, 59.4];

// guards are bladed, the lead (left) shoulder towards the foe, the right drawn back ready to drive through (turn < 0)
const GROUND = { turn: -.5, twist: -.15, armL: [1.4, -.25], armR: [1.05, .35], elbowL: 1.8, elbowR: 2.1, crouch: .18, lean: .15 };
const AIR = { turn: -.45, twist: -.15, armL: [1.35, -.25], armR: [1.0, .35], elbowL: 1.8, elbowR: 2.1, lean: .15, kneeL: .5, kneeR: .9, legL: .2, legR: -.2 };
const SAIYAN = { turn: -.4, twist: -.1, armL: [1.2, -.3], armR: [1.0, .35], elbowL: 1.7, elbowR: 2.0, lean: .1, kneeL: .35, kneeR: .6, legL: .15, legR: -.15 };
/** Flying or running fast: the body leans into it, arms back. */
const DASH_AIR = { turn: 0, fly: .6, armL: [-.55, -.25], armR: [-.55, .25], elbowL: .3, elbowR: .3, legL: -.15, legR: -.35, kneeL: .4, kneeR: .7, lean: 0, twist: 0 };
const DASH_GROUND = { turn: 0, lean: .55, armL: [-.7, -.2], armR: [-.7, .2], elbowL: .6, elbowR: .6, crouch: .25, twist: 0 };

/**
 * The choreography.
 * @param {{ vineHome: number[], oxHome: number[], napHome: number[], radHome: number[], bump: number[], napBlast: number[] }} at
 *   the fighters' places before the fight ([x, z], the Saiyans [x, z, height]), where the heroes crash, and where
 *   Nappa ends up to fire his blast at them ([x, z, height], with a clear line to the crash point)
 */
export function ironFight(at) {
  const [vx, vz] = at.vineHome, [ox, oz] = at.oxHome, [nx, nz, nh] = at.napHome, [rx, rz, rh] = at.radHome, [bx, bz] = at.bump, bl = at.napBlast;
  const fighters = {
    [V]: { height: HEIGHT[V], stance: GROUND, foe: N, path: path([
      [0, vx, 0, vz], [1.6, vx, 0, vz], [2.12, 36.4, 0, 54.2, 'in'], [3.0, 36.4, 0, 54.2], [3.45, 36.7, 0, 52.0, 'kick'],
      [6.6, 37.2, 0, 52.4], [6.8, 36.9, .6, 53.7, 'lin'], [7.0, 36.6, 0, 55.0, 'lin'], [8.02, 36.6, 0, 55.0], [8.12, 36.6, 0, 55.6], [8.55, 36.6, 0, 55.6], [8.7, 36.6, 0, 55.7],
      [8.85, 36.2, 5.5, 56.6, 'out'], [9.0, 36.0, 7.7, 57.3, 'out'], [9.05, 36.0, 7.7, 57.3], [9.55, 37.6, 0, 57.6, 'in'], [12.05, 37.6, 0, 57.6],
      [12.55, 37.6, 0, 57.6], [12.6, 37.6, 0, 57.6], [13.2, 37.6, 7.0, 57.4, 'out'], [13.6, 37.7, 8.0, 57.2, 'out'], [14.28, 37.8, 7.3, 57.0, 'in'],
      [14.55, 35.8, 5.0, 56.9, 'out'], [14.8, 35.8, 0, 55.0, 'in'], [15.5, 35.8, 0, 55.0], [15.95, 37.8, .7, 53.3, 'in'], [16.28, bx - 1.15, 0, bz - .65, 'lin'], [30, bx - 1.15, 0, bz - .65]]) },
    [O]: { height: HEIGHT[O], stance: GROUND, foe: R, path: path([
      [0, ox, 0, oz], [2.9, ox, 0, oz], [3.65, 44.4, 7.0, 53.8, 'out'], [3.95, 44.5, 7.1, 54.4], [4.3, 44.5, 7.4, 55.2],
      [4.7, 45.2, 10.8, 58.6, 'in'], [4.8, 45.2, 10.8, 58.6], [6.0, 44.6, 7.2, 57.0], [12.7, 44.6, 7.2, 57.0],
      [13.45, 38.3, .3, 61.3, 'in'], [13.8, 38.3, .3, 61.3], [14.28, 38.1, 6.6, 58.3, 'out'],
      [14.6, 43.6, 5.5, 57.4, 'out'], [14.85, 44.4, 0, 53.0, 'in'], [15.5, 44.4, 0, 53.0], [15.95, 43.3, .7, 52.9, 'in'], [16.28, bx + 1.15, 0, bz + .65, 'lin'], [30, bx + 1.15, 0, bz + .65]]) },
    [N]: { height: HEIGHT[N], stance: SAIYAN, foe: V, path: path([
      [0, nx, nh, nz], [1.5, nx, nh, nz], [2.12, 36.4, .4, 58.4, 'in'], [3.0, 36.4, .4, 58.4], [3.45, 37.2, 1.0, 60.6, 'kick'],
      [6.6, 37.0, 1.0, 60.4], [7.0, 36.6, .3, 57.4], [8.2, 36.6, .3, 57.4], [8.75, 36.6, 6.5, 58.6, 'out'], [9.0, 36.6, 6.8, 58.8],
      [9.4, ...[CRATER_N[0], 0, CRATER_N[1]], 'in'], [12.2, CRATER_N[0], 0, CRATER_N[1]], [12.45, 36.7, .2, 59.6, 'out'], [14.8, 36.7, .2, 59.6],
      [15.1, 42.6, 2.5, 57.9], [15.35, 43.0, 2.0, 54.4], [15.55, bx, 1.2, bz], [16.08, bx, 1.2, bz], [16.3, bx, 4.5, bz, 'out'], [17.0, bl[0], bl[2], bl[1]], [30, bl[0], bl[2], bl[1]]]),
      extra: t => t >= 9.4 && t < 12.2 ? { lie: 'back', armL: [2.4, -.9], armR: [2.4, .9], crouch: 0, lean: 0, kneel: 0 } : null },
    [R]: { height: HEIGHT[R], stance: SAIYAN, foe: O, path: path([
      [0, rx, rh, rz], [3.2, rx, rh, rz], [3.7, 44.9, 7.6, 56.3, 'in'], [3.95, 44.9, 7.6, 56.3], [4.5, 45.4, 9.6, 59.8, 'kick'], [4.75, 45.4, 9.8, 59.9],
      [5.3, CRATER_R[0], 0, CRATER_R[1], 'in'], [6.3, CRATER_R[0], 0, CRATER_R[1]], [7.0, 44.6, 6.8, 60.4], [9.5, 44.8, 6.8, 59.8],
      [9.75, 44.8, 7.1, 59.3, 'in'], [10.3, 44.8, 7.1, 59.3], [10.7, 45.4, 8.2, 62.0, 'kick'], [11.6, 45.4, 8.2, 62.0],
      [12.0, 36.9, .6, 56.3, 'in'], [12.4, 36.9, .6, 56.3], [13.6, 38.2, 2.0, 62.0], [13.85, 38.2, 2.0, 62.0], [15.0, 41.5, 2.8, 61.2], [16.4, rx, rh, rz], [30, rx, rh, rz]]),
      extra: t => t >= 5.3 && t < 5.9 ? { lie: 'front', armL: [0, -.25], armR: [0, .25], elbowL: 0, elbowR: 0, crouch: 0, lean: 0, kneel: 0 } : t >= 5.9 && t < 6.35 ? { kneel: .7, lean: .3 } : null },
  };
  const moves = [
    // the first rush: fists meet and lock in a bind, which blows them apart
    { t: 2.2, by: V, to: N, move: 'clash', react: 'meet', hold: .8 }, { t: 2.2, by: N, to: V, move: 'clash', react: 'meet', hold: .8 },
    { t: 3.0, to: V, react: 'hit', from: CLASH1 }, { t: 3.0, to: N, react: 'hit', from: CLASH1 },
    // in the air: Raditz's diving kick is blocked; the bull's horns send him flying; a hammer blow sends him down
    { t: 3.75, by: R, to: O, move: 'kick', react: 'block' }, { t: 3.95, by: O, to: R, move: 'headbutt', react: 'launch' },
    { t: 4.75, by: O, to: R, move: 'hammer', react: 'slam' },
    // on the ground: blocked, blocked, ducked, and the counter: a jab, the uppercut, the leap and the hammer
    { t: 7.3, by: N, to: V, move: 'jab', side: 'L', react: 'block' }, { t: 7.55, by: N, to: V, move: 'cross', react: 'block' },
    { t: 7.85, by: N, to: V, move: 'hook', side: 'L', react: 'duck' }, { t: 8.0, by: V, to: N, move: 'jab', side: 'L' },
    { t: 8.2, by: V, to: N, move: 'upper', react: 'launch', stop: .12 }, { t: 9.0, by: V, to: N, move: 'hammer', react: 'slam', stop: .1 },
    // in the air again: two blocked, the bull's kick
    { t: 9.85, by: R, to: O, move: 'jab', side: 'L', react: 'block' }, { t: 10.05, by: R, to: O, move: 'cross', react: 'block' },
    { t: 10.3, by: O, to: R, move: 'kick', react: 'launch' },
    // the Saiyans as a team: Raditz from behind, Nappa from the crater; Nappa slips the bull, Raditz kicks him up
    { t: 12.1, by: R, to: V, move: 'elbow', react: 'hit' }, { t: 12.6, by: N, to: V, move: 'upper', react: 'launch', stop: .1 },
    { t: 13.5, by: O, to: N, move: 'cross', react: 'dodge' }, { t: 13.8, by: R, to: O, move: 'hammer', react: 'launch', stop: .08 },
    // the heroes collide in the air, fall, and charge; Nappa slips up out of the way and they crash into each other
    { t: 14.3, by: O, to: V, move: 'headbutt', react: 'launch', stop: .1 }, { t: 14.3, by: V, to: O, move: 'elbow', react: 'launch' },
    { t: 16.3, by: V, to: O, move: 'cross', react: 'hit', weight: 3, stop: .1 }, { t: 16.3, by: O, to: V, move: 'headbutt', react: 'hit' },
  ];
  const faces = [
    { t: 0, name: O, foe: R }, { t: 4.9, name: O, foe: R }, { t: 10.6, name: N, foe: R }, { t: 10.6, name: R, foe: N },
    { t: 11.6, name: R, foe: V }, { t: 12.2, name: N, foe: V }, { t: 13.0, name: N, foe: O }, { t: 13.0, name: O, foe: N },
    { t: 14.85, name: V, foe: O }, { t: 14.85, name: O, foe: V }, { t: 15.5, name: V, foe: N }, { t: 15.5, name: O, foe: N },
    { t: 16.4, name: V, foe: O }, { t: 16.4, name: O, foe: V }, { t: 16.4, name: N, foe: V }, { t: 16.4, name: R, foe: O },
  ];
  const fight = createFight({ fighters, moves, faces });

  /** A fighter's pose at s: place (y: height above ground), facing, pose keys, tumble, speed. */
  function at_(name, s) {
    const p = fight.pose(name, s), F = fighters[name];
    let q = p.pose;
    const dash = p.striking ? 0 : clamp((p.speed - 4) / 5);
    if (dash > 0) q = mixPose(q, { ...q, ...(p.h > .5 ? DASH_AIR : DASH_GROUND) }, dash);
    if ((name === V || name === O) && s > BUMP_S + .45) { const sway = Math.sin(s * 5 + (name === V ? 0 : 1.5)) * .15; q = { ...q, lean: -.25, headRoll: sway, armL: [.3, -.5], armR: [.3, .5], elbowL: .4, elbowR: .4, crouch: .1, twist: 0 }; }
    const ex = F.extra?.(s);
    if (ex) q = { ...q, ...ex };
    return { ...p, pose: q, lying: !!ex?.lie };
  }

  /** The big moments that are not one blow: the bind's blast, take-offs, crashes into the ground. */
  const extra = [
    { s: 3.0, at: [CLASH1[0], 1.6, CLASH1[1]], weight: 3, ring: true, chunks: 24 },
    { s: 3.0, at: [ox, .1, oz], weight: 1, ring: true, chunks: 10 },
    { s: 5.3, at: [CRATER_R[0], .2, CRATER_R[1]], weight: 3, ring: true, chunks: 30, crater: CRATER_R },
    { s: 8.75, at: [36.6, .1, 55.6], weight: 1, ring: true, chunks: 10 },
    { s: 9.4, at: [CRATER_N[0], .2, CRATER_N[1]], weight: 3, ring: true, chunks: 34, crater: CRATER_N },
    { s: 14.8, at: [35.8, .1, 55.0], weight: 2, ring: true, chunks: 14 }, { s: 14.8, at: [44.4, .1, 53.0], weight: 2, ring: true, chunks: 14 },
  ];
  /** Where the bind's blast drags the heroes' feet: two trenches each. */
  const skids = [{ s: 3.0, s1: 3.45, from: [36.4, 54.2], to: [36.7, 52.0], width: 1.0 }];
  return { fight, fighters, pose: at_, extra, skids, craters: extra.filter(e => e.crater).map(e => ({ s: e.s, at: e.crater })) };
}

/**
 * The fight's impacts in the film's form (ironFilm.js IMPACTS): blows, and the extra moments.
 * @param {(x:number, z:number) => number} G ground height
 */
export function fightImpacts(F, s0, G, { GOLD, FIRE, ROAD }) {
  const heavy = w => w >= 3;
  const blows = F.fight.impacts.map((e, i) => ({
    t: s0 + e.t, at: [e.at[0], G(e.at[0], e.at[2]) + e.at[1], e.at[2]], dir: e.dir, weight: e.weight, fight: true,
    shake: e.shake, flash: e.flash, light: [e.block ? 0xfff0d0 : 0xffd27a, e.light], ball: e.ball,
    sparks: { count: e.sparks, colors: e.block ? [0xffffff, ...GOLD] : [...GOLD, ...FIRE], speed: heavy(e.weight) ? [5, 13] : [3, 8], spread: 1, seed: 300 + i },
  }));
  const big = F.extra.map((e, i) => ({
    t: s0 + e.s, at: [e.at[0], G(e.at[0], e.at[2]) + e.at[1], e.at[2]], weight: e.weight, fight: true,
    shake: [0, .08, .18, .4][e.weight], flash: [0, .05, .15, .45][e.weight], light: [0xffd090, [0, 150, 300, 900][e.weight]], ball: [0, 0, .5, 1.2][e.weight], ring: e.ring,
    chunks: e.chunks ? [{ at: [e.at[0], G(e.at[0], e.at[2]) + .2, e.at[2]], count: e.chunks, speed: [3, 4 + e.weight * 2.5], dir: [0, 1, 0], spread: .75, size: [.14, .4], colors: ROAD, life: 1e4, seed: 400 + i, spin: [3, 14] }] : undefined,
    sparks: e.weight >= 2 ? { count: 30, colors: FIRE, speed: [4, 10], spread: .9, seed: 450 + i } : undefined,
  }));
  return [...blows, ...big];
}

/**
 * The cameras. Each shot: [s, name, cam(t, k), focus name]. cams: the director's (C.fixed, C.move).
 */
export function fightShots(F, s0, G, C, [bx, bz]) {
  const centre = (n, t) => { const p = F.pose(n, t - s0); return v(p.x, G(p.x, p.z) + p.h + HEIGHT[n] * .55, p.z); };
  /** Side-on to two fighters, at a distance that keeps both in the picture; side picks the side, orbit turns it. */
  const pair = (a, b, { side = 1, dist = 1, up = .25, fov = 40, orbit = 0, low = 0 } = {}) => (t, k) => {
    const A = centre(a, t), B = centre(b, t), mid = A.clone().add(B).multiplyScalar(.5);
    const ax = B.x - A.x, az = B.z - A.z, d = Math.hypot(ax, az) || 1, sep = A.distanceTo(B);
    const an = orbit * k, px0 = -az / d * side, pz0 = ax / d * side, px = px0 * Math.cos(an) - pz0 * Math.sin(an), pz = px0 * Math.sin(an) + pz0 * Math.cos(an);
    // far enough that both fit: their spread across the picture's width, 1.5 body heights in its height
    const tv = Math.tan(fov * Math.PI / 360), H = Math.max(HEIGHT[a], HEIGHT[b]), D = Math.max((sep + 2.5) / (2 * tv * 16 / 9), 1.5 * H / (2 * tv)) * dist;
    return { pos: v(mid.x + px * D, mid.y + up * D - low, mid.z + pz * D), look: mid.clone().add(v(0, -low * .3, 0)), fov };
  };
  /** Behind a fighter as it flies, looking at whom it chases. */
  const chase = (a, b, { back = 4, up = 1.2, side = .9, fov = 50 } = {}) => (t) => {
    const A = centre(a, t), A0 = centre(a, t - .08), B = centre(b, t), d = A.clone().sub(A0); d.y = 0;
    if (d.length() < .05) d.copy(B).sub(A).setY(0);
    d.normalize(); const r = v(-d.z, 0, d.x);
    return { pos: A.clone().addScaledVector(d, -back).addScaledVector(r, side).add(v(0, up, 0)), look: B, fov };
  };
  const g = (x, h, z) => [x, G(x, z) + h, z];
  return [
    [0, 'Standoff', C.move(g(46.2, 1.0, 49.4), g(45.6, 1.1, 49.8), g(40.1, 2.0, 53.1), g(40.1, 2.1, 53.1), 44, 40), V],
    [1.0, 'The smirk', C.fixed(g(47.0, 1.2, 57.0), g(40.9, 3.6, 60.8), 46), N],
    [1.6, 'The rush', pair(V, N, { side: 1, dist: 1.25, up: .05, fov: 58, low: 1.2 }), V],
    [2.17, 'Locked', pair(V, N, { side: 1, dist: .8, up: .06, fov: 34 }), V],
    [3.0, 'Blown apart', C.fixed(g(43.6, .8, 52.0), g(36.6, 1.4, 56.4), 62), V],
    [3.38, 'Into the sky', C.fixed(g(42.8, 1.3, 51.6), g(44.7, 7.6, 55.4), 52), O],
    [4.2, 'The chase', chase(O, R), O],
    [4.72, 'Meteor', C.move(g(44.6, 1.5, 56.4), g(44.4, 1.4, 56.8), g(44.4, 8.0, 61.6), g(43.4, 1.6, 64.0), 60, 54), R],
    [5.65, 'Out of the crater', C.move(g(42.4, 1.6, 58.8), g(42.2, 2.6, 58.4), g(43.4, 1.0, 64.0), g(44.6, 6.4, 60.6), 44, 50), R],
    [6.4, 'Nappa', C.fixed(g(39.2, 3.2, 56.8), g(37.9, 3.4, 60.2), 36), N],
    [7.0, 'Blow for blow', pair(V, N, { side: 1, dist: .75, up: .1, fov: 36, orbit: .55 }), V],
    [8.12, 'Uppercut', C.fixed(g(34.6, .5, 53.6), g(36.6, 4.4, 57.6), 60), N],
    [8.7, 'The leap', C.fixed(g(43.6, 1.5, 55.2), g(37.4, 5.4, 58.0), 52), V],
    [9.02, 'Into the ground', C.move(g(41.6, 1.5, 63.4), g(41.4, 1.4, 63.2), g(37.1, 5.5, 59.2), g(36.9, 1.0, 59.4), 60, 56), N],
    [9.8, 'In the air', pair(O, R, { side: -1, dist: .8, up: -.18, fov: 38, orbit: -.4 }), O],
    [10.6, 'A look', C.fixed(g(38.6, 4.5, 63.6), g(36.9, .6, 59.4), 40), N],
    [11.1, 'A nod', C.fixed(g(44.0, 8.1, 59.6), g(45.4, 9.0, 62.0), 38), R],
    [11.6, 'Behind you', C.fixed(g(33.6, 2.4, 55.4), g(37.9, 2.2, 57.3), 46), V],
    [12.15, 'The trap', C.fixed(g(42.5, 1.2, 62.8), g(37.3, 2.6, 58.6), 52), V],
    [13.0, 'Bull charges', chase(O, N, { back: 4.5, up: 1.4, side: -1 }), O],
    [13.48, 'From above', C.fixed(g(39.6, 6.6, 62.8), g(38.1, .9, 60.0), 48), O],
    [14.05, 'Head to head', C.move(g(33.0, 1.4, 52.4), g(32.8, 1.8, 52.0), g(37.9, 7.0, 57.3), g(39.6, 1.6, 54.6), 54, 60), V],
    [14.9, 'Your fault!', pair(V, O, { side: -1, dist: 1.1, up: .05, fov: 44 }), V],
    [15.55, 'The crash', C.fixed(g(bx + 4.4, 1.8, bz - 4.0), g(bx, 2.0, bz), 46), V],
  ];
}

/**
 * The fight's effects: shockwave rings that face along each blow, smears behind fists and feet, speed lines behind
 * whoever flies fast, and the damage that stays: craters and skid trenches. update(s, posed) each frame of the fight.
 */
export function fightEffects(scene, F, G, s0) {
  const add = (c, o = .85) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const group = new T.Group(); scene.add(group);
  const rings = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 8), add(new T.Color(3, 2.6, 1.8))); group.add(m); return m; });
  const smears = Array.from({ length: 4 }, () => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), add(new T.Color(2.2, 2.1, 1.9), .4)); group.add(m); return m; });
  const lines = Array.from({ length: 24 }, () => { const m = new T.Mesh(new T.BoxGeometry(.035, .035, 1), add(new T.Color(1.8, 1.8, 1.8), .5)); group.add(m); return m; });
  // the damage that stays: a crater (dark ground, tilted slabs round it) where each fighter was driven into the ground
  const dark = new T.MeshStandardMaterial({ color: 0x34302b, roughness: 1, transparent: true, opacity: .9, depthWrite: false });
  const slab = new T.MeshStandardMaterial({ color: 0x8a8d92, roughness: .9 });
  const craters = F.craters.map(c => {
    const g = new T.Group(), y = G(...c.at); g.position.set(c.at[0], y, c.at[1]); group.add(g);
    const d = new T.Mesh(new T.CircleGeometry(1.9, 10), dark); d.rotation.x = -Math.PI / 2; d.position.y = .02; g.add(d);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, s = new T.Mesh(new T.BoxGeometry(.7, .16, .45), slab); s.position.set(Math.cos(a) * 1.95, .1, Math.sin(a) * 1.95); s.rotation.set(.35 + (i % 3) * .12, -a, .25); s.castShadow = true; g.add(s); }
    return { g, s: c.s };
  });
  const skids = F.skids.flatMap(k => [-1, 1].map(side => {
    const dx = k.to[0] - k.from[0], dz = k.to[1] - k.from[1], len = Math.hypot(dx, dz), px = -dz / len * .32 * side, pz = dx / len * .32 * side;
    const m = new T.Mesh(new T.PlaneGeometry(.28, 1), dark); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(dx, dz); group.add(m);
    return { m, k, px, pz, len, dx, dz };
  }));
  const blows = F.fight.impacts, bigs = F.extra;
  const q = new T.Quaternion(), Z = v(0, 0, 1);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const jitter = Array.from({ length: 24 }, () => [rnd() - .5, rnd() - .5, rnd()]);

  /** @param {number} s seconds of the fight @param {Record<string, T.Object3D>} actors by name (posed this frame) */
  function update(s, actors) {
    group.visible = true;
    // rings: one per heavy or medium blow and per big moment, facing along the blow
    const hot = [...blows.filter(e => e.weight >= 2 && !e.block).map(e => ({ t: e.t, at: e.at, dir: e.dir, size: e.weight >= 3 ? 2.2 : 1.1 })),
      ...bigs.filter(e => e.weight >= 3).map(e => ({ t: e.s, at: e.at, dir: null, size: 3.2 }))].filter(e => s >= e.t && s < e.t + .3);
    rings.forEach((m, i) => {
      const e = hot[i]; m.visible = !!e; if (!e) return;
      const dt = s - e.t, k = dt / .3;
      m.position.set(e.at[0], G(e.at[0], e.at[2]) + e.at[1], e.at[2]);
      if (e.dir) m.quaternion.setFromUnitVectors(Z, v(e.dir[0], 0, e.dir[1])); else m.quaternion.setFromUnitVectors(Z, v(0, 1, 0));
      m.scale.setScalar(.3 + e.size * (1 - (1 - Math.min(1, dt / .1)) ** 3) + dt * 1.5);
      m.material.opacity = .6 * (1 - k) ** 2;
    });
    // smears: a pale streak behind the fist, foot or head in a strike
    let si = 0;
    for (const [name, a] of Object.entries(actors)) {
      const p = F.pose(name, s);
      if (p.striking && p.dir && si < smears.length) {
        const limb = p.striking.startsWith('hand') ? a[p.striking] : p.striking.startsWith('head') ? a.head : a['shin' + p.striking.slice(-1)];
        if (limb) {
          const w = v(); limb.getWorldPosition(w);
          if (p.striking.startsWith('foot')) w.y -= .35;
          const m = smears[si++], d = v(p.dir[0], 0, p.dir[1]);
          m.visible = true; m.position.copy(w).addScaledVector(d, -.55); m.quaternion.setFromUnitVectors(Z, d); m.scale.set(.26, .26, 1.1);
        }
      }
    }
    for (; si < smears.length; si++) smears[si].visible = false;
    // speed lines behind whoever moves faster than 7 m/s
    let li = 0;
    for (const [name, a] of Object.entries(actors)) {
      const p = F.pose(name, s); if (p.speed < 7) continue;
      const d = v(...p.vel).normalize(), r = v(-d.z, 0, d.x).normalize(), u = v().crossVectors(d, r).normalize(), c = v(p.x, G(p.x, p.z) + p.h + HEIGHT[name] * .5, p.z);
      const k = clamp((p.speed - 7) / 8);
      for (let j = 0; j < 6 && li < lines.length; j++, li++) {
        const m = lines[li], [jx, jy, jl] = jitter[li];
        m.visible = true; m.position.copy(c).addScaledVector(d, -1.6 - jl * 1.5).addScaledVector(r, jx * 1.8).addScaledVector(u, jy * 2.2);
        m.quaternion.setFromUnitVectors(Z, d); m.scale.set(1, 1, 1.5 + jl * 2.5); m.material.opacity = .55 * k;
      }
    }
    for (; li < lines.length; li++) lines[li].visible = false;
    // damage that stays
    for (const c of craters) c.g.visible = s >= c.s;
    for (const sk of skids) {
      const k = clamp((s - sk.k.s) / (sk.k.s1 - sk.k.s)); sk.m.visible = k > 0;
      if (k > 0) { const L = sk.len * k, cx = sk.k.from[0] + sk.dx * k / 2 + sk.px, cz = sk.k.from[1] + sk.dz * k / 2 + sk.pz; sk.m.position.set(cx, G(cx, cz) + .025, cz); sk.m.scale.set(1, L, 1); }
    }
  }
  return { group, update, hide() { group.visible = false; } };
}
