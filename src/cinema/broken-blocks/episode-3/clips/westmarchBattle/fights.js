// The gate guards' fights (clip 9, II.1; B-10, 2026-12-18): the fight-scenes test's Act I (three fights in one yard: the lens goes from pair to pair on a blow, a whip,
// a body thrown toward the next fight) and Act III (axe and shield: the head on a board turned up to it, pressed 10 frames; again, and the board splits) from
// src/cinema/skillTests/fightScenesMoves.js, copied here (that file runs the five acts as one film; the shared pieces are its imports: cineMelee, cineSwordFight,
// cineActing) with its calls and its cameras as they are, on the test's clock moved to `t0`. CHANGED from the test, each so the guards FALL (Westmarch's three
// gate guards "fight and fall where they stand", STORY II.1; the test's Qi men win):
//   - Act I west: the captain (qc) still wins his fight (the raider rl goes down at its last blow: a rising cut, thrown 0.8 m, not 2.2) and goes on to Act III;
//   - Act I centre: the guard qs loses (the raider rs's cut ends him: `take: 'down'`, 0.8 m);
//   - Act I east (the copies): the guard tq is ended by the axe's chop, thrown 1.2 m (the test's 2.3) toward the fight in the middle: the test's body relay stays;
//   - Act III: the axe on the board, again and the board splits, as the test; the answer is the axe man's chop on the captain without his board: he goes down
//     (the test's answer is the captain's thrust, which folds the axe man);
//   - Acts II, IV and V are not used; the test's other background fights (Qi against raiders) are not here: behind the guards is the Horde (horde.js).
// Everything a body does comes from src/cinema/cineMelee.js; nothing here types a mark for a blow, an elbow or a wrist.
//   createWestmarchFights(cast, { GY, pose, posePuppet, t0 }) -> { direct(t), poseAll, shots, cams, melee, pairs, slots, backdrop(crowds), relays, impacts, events, scars, heroes, visible, times }
//   cast: { qc, qs: the guards (qc: sword and board, the captain; qs: sword), rl: a raider with a sword (left-handed), rs: a raider with sword and board, ra: a raider with an axe (left-handed),
//           tq, tr: the two figures the background fight is baked from (a guard with sword and board, a raider with an axe: the templates of the two crowds) }
import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import * as M from '../../../../cineMelee.js';
import { impactCam } from '../../../../cineCamera.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
/** Act I's length (the test's 9.6 s) and Act III's (5.6 s). */
export const LEN1 = 9.6, LEN3 = 5.6;

export function createWestmarchFights(cast, { GY = 3, pose, posePuppet = pose, t0 = 0 }) {
  const { qc, qs, rl, rs, ra, tq, tr } = cast, HEROES = [qc, qs, rl, rs, ra];
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const playPuppet = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); posePuppet(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const bare = ({ x, z, yaw, y, ...q }) => q;
  // ---- the kits: solved before any figure is turned or moved (clip 3's finding: a kit made after the group is turned points the wrong way)
  const K = { qc: S.swordKit(qc, { hand: 'R', shield: true }), qc0: S.swordKit(qc, { hand: 'R' }), qs: S.swordKit(qs, { hand: 'R' }), rl: S.swordKit(rl, { hand: 'L' }),
    ra: M.axeKit(ra, { hand: 'L' }), rs: S.swordKit(rs, { hand: 'R', shield: true }), tq: S.swordKit(tq, { hand: 'R', shield: true }), tr: M.axeKit(tr, { hand: 'L' }) };

  // ================================================================ Act I: three fights in one yard (the test's frames; the clocks moved to t0)
  const T1 = t0, T3 = t0 + LEN1, f1 = n => T1 + n * F;
  const west = M.createPair(qc, rl, { name: 'I west', kits: [K.qc, K.rl], t0: T1, to: T3, start: { a: { x: -9.2, z: .3 }, b: { x: -6.9, z: .3 } }, ground: GY, play, seed: 2, drift: 14, script: [
    { f: 36, by: 'b', blow: 'cut', on: 'board', take: 'brace' },
    { f: 66, by: 'a', blow: 'bash', take: 'stagger', push: .8 },
    { f: 110, by: 'b', blow: 'cut', take: 'parry', hold: 14 },
    { f: 146, by: 'a', blow: 'cut', take: 'stagger' },
    { f: 198, by: 'b', blow: 'cut', on: 'board', take: 'brace', push: .25, hold: 8 },   // (round 04, F3: a cut on the board; the test's thrust on a shield is the user's rejected image)
    { f: 250, by: 'a', blow: 'rise', aim: [.05, -.15, 1], take: 'down', stop: 2 * F, throw: { dist: .3, apex: .04, slide: .2, air: 4 } },   // (round 04, F3: ended where he stands, no flight)
  ] });
  const centre = M.createPair(qs, rs, { name: 'I centre', kits: [K.qs, K.rs], t0: T1, to: T3, start: { a: { x: -3.6, z: -3.3 }, b: { x: -1.3, z: -2.9 } }, ground: GY, play, seed: 5, drift: 14, script: [
    { f: 28, by: 'a', blow: 'cut', on: 'board', take: 'brace' },
    { f: 80, by: 'b', blow: 'cut', take: 'parry', push: .5 },   // (round 04: the cut that struck the guard's body is parried on his sword: a blade on a body ends a man)
    { f: 124, by: 'a', blow: 'cut', take: 'void' },
    { f: 166, by: 'b', blow: 'bash', take: 'stagger', push: .9 },
    { f: 208, by: 'b', blow: 'cut', take: 'parry', hold: 12 },
    { f: 250, by: 'b', blow: 'cut', take: 'down', stop: 2 * F, throw: { dist: .3, apex: .04, slide: .2, air: 4 } },   // (the guard is ended, where he stands)
  ] });
  // the third fight is played by copies (a crowd's figures): baked once from the two puppets; its last blow throws a man toward the fight in the middle
  const east = M.createPair(tq, tr, { name: 'I east', kits: [K.tq, K.tr], t0: T1, to: T3, start: { a: { x: 2.3, z: -.3 }, b: { x: 5.3, z: .1 } }, ground: GY, play: playPuppet, seed: 8, drift: 14, script: [
    { f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace' },
    { f: 66, by: 'a', blow: 'bash', take: 'stagger' },
    { f: 110, by: 'b', blow: 'hew', take: 'stagger', push: .6 },
    { f: 152, by: 'a', blow: 'cut', take: 'void' },
    { f: 188, by: 'a', blow: 'bash', take: 'stagger', push: .7 },
    { f: 232, by: 'b', blow: 'chop', take: 'down', stop: 2 * F, throw: { dir: [-1, -.42], dist: .3, apex: .04, slide: .2, air: 4 } },   // (round 04, F3: no flight; the test threw him 2.3 m)
  ] });
  const eastBake = M.bakePair(east, { from: T1, to: T3, loop: false });
  const T_BODY = f1(232), T_LANDS = east.falls.a.land;

  // ================================================================ Act III: axe and shield (a new place, to the north in Westmarch)
  const f3 = n => T3 + n * F;
  const board = M.createPair(qc, ra, { name: 'III board', kits: [K.qc, K.ra], t0: T3, to: f3(82), start: { a: { x: 11.8, z: 1 }, b: { x: 14.9, z: 1 } }, ground: GY, play, seed: 11, drift: 14, script: [
    { f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .3, name: 'III: the axe on the board' },
    { f: 70, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .3, weight: 3, stop: 2 * F, name: 'III: the axe splits the board' },
  ] });
  const T_SPLIT = f3(80), T3B = f3(82), w3 = board.where(T3B);
  const answer = M.createPair(qc, ra, { name: 'III answer', kits: [K.qc0, K.ra], t0: T3B, to: T3 + LEN3, start: { a: { x: w3.a.x, z: w3.a.z }, b: { x: w3.b.x, z: w3.b.z } }, ground: GY, play, seed: 12, drift: 14,
    // (the board gone, the axe man tears the axe back up over his shoulder (PI 40.20: the weapon is torn back) and chops: the guard, a regular man of the village's guard, goes down for good)
    enter: { a: bare(board.perf.a(T3B)), b: bare(board.perf.b(T3B)) }, rests: { b: K.ra.low }, script: [
      { f: 30, by: 'b', blow: 'chop', take: 'down', stop: 2 * F, weight: 3, throw: { dist: .3, apex: .04, slide: .2, air: 4 }, name: 'III: the chop that ends the captain' },
    ] });
  const slots = [{ bake: eastBake, at: [0, 0], yaw: 0, a: 'qi', b: 'raider', from: T1, to: 1e9, name: 'I east' }];   // (round 04, F7: the bake holds its last frame: the copy guard lies on, to the clip's end)

  const melee = M.createMelee({ cuts: [T3], pairs: [west, centre, board, answer], gait: (fig, w, t, keys) => pose(fig, w, t, keys), loose: [] });
  const backdrop = crowds => M.createBackdrop({ slots, crowds, ground: GY });
  // who is in the picture: the cast of each act
  const END = T3 + LEN3, ACTS = [[T1, [qc, rl, qs, rs]], [T3, [qc, ra]], [END, [qc, ra, qs, rl, rs]]];   // (round 04, F7: after the fights the fallen stay where they fell, the victors stand)
  const visible = t => { if (t < T1 - 1e-6) return []; let c = ACTS[0][1]; for (const [at, list] of ACTS) if (t >= at) c = list; return c; };
  function direct(t) {
    const shown = visible(t);
    for (const f of HEROES) f.visible = shown.includes(f);
    if (shown.length) melee.draw(t, { only: shown });
    if (qc.props.shield) qc.props.shield.visible = t < T_SPLIT;
  }
  const poseAll = t => { direct(t); for (const f of HEROES) if (f.visible) f.updateMatrixWorld(true); };

  // ================================================================ the cameras (the test's, in the test's coordinates; the lens stays on the +z side of every fight)
  const KEEP = [0, 1];
  const pairCam = (pr, { az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, t0 = 0, dolly = 0, rise = 0 } = {}) => t => {
    const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]];
    const k = (az + turn * (t - t0)) * PI / 180, dir = [n[0] * Math.cos(k) - L[0] * Math.sin(k), n[1] * Math.cos(k) - L[1] * Math.sin(k)], D = d + dolly * (t - t0);
    const m = [w.mid[0] + bias * L[0], w.mid[1] + bias * L[1]];
    return { pos: v(m[0] + dir[0] * D, GY + h + rise * (t - t0), m[1] + dir[1] * D), look: v(m[0], GY + up, m[1]), fov, roll };
  };
  const focusOn = pr => t => { const w = pr.where(t); return v(w.mid[0], GY + 1.4, w.mid[1]); };
  const keepOf = pr => t => { const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]]; return [w.mid[0] + n[0] * 8, w.mid[1] + n[1] * 8]; };
  const fits = {};
  const onStruck = (name, pr, struck, attacker, times, o = {}) => { const cam = M.struckShot({ pose: poseAll, struck, attacker, where: t => melee.where(struck, t), times, keep: keepOf(pr)(times[0]), ...o }); fits[name] = cam.fits; return impactCam(cam, melee.impacts); };
  const sharp = (cam, pr, fstop = 6.3) => M.sharpOn(cam, focusOn(pr), fstop);
  const fallE = east.falls.a, bodyAt = t => { const p = fallE.place(Math.max(t, T_BODY)); return [p.x, p.z]; };
  const cams = {
    yard: sharp(t => { const k = t - T1; return { pos: v(-14.6 + 1.1 * k, GY + .55, 5.4 - .1 * k), look: v(-7.2 + 1.9 * k, GY + 1.25, -.9), fov: 38, roll: -.03 }; }, west, 8),
    cutB: onStruck('I the cut in the middle fight', centre, qs, rs, [f1(74), f1(88)], { from: f1(70) }),
    cutA: onStruck('I the cut in the west fight', west, rl, qc, [f1(142), f1(152)], { from: f1(128) }),
    boardA: onStruck('I the thrust on his board', west, qc, rl, [f1(194), f1(202)], { from: f1(184), az: 48, height: .9, size: .7 }),
    body: M.sharpOn(impactCam(t => { const b = bodyAt(t), e = east.where(Math.min(t, T_BODY)).mid, c = centre.where(t).mid, go = smooth(T_BODY, T_LANDS, t), on = smooth(T_LANDS, T_LANDS + .5, t);
      const lx = lerp(lerp(e[0], b[0], go), (b[0] + c[0]) / 2, on), lz = lerp(lerp(e[1], b[1], go), (b[1] + c[1]) / 2, on), k = t - f1(222);
      return { pos: v(2.8 - .5 * k, GY + .6 + .08 * k, 6.2 - .25 * k), look: v(lx, GY + lerp(1.2, .9, go), lz), fov: 40, roll: .03 }; }, east.impacts), t => { const b = bodyAt(t); return v(b[0], GY + 1, b[1]); }, 8),
    roof: onStruck('III the axe on the board', board, qc, ra, [f3(26), f3(36)], { from: T3, az: 46, height: .95, size: .62 }),
    split: sharp(impactCam(t => pairCam(board, { az: -24, d: 4.8, h: .9 + 2.5 * smooth(f3(66), f3(84), t), up: 1.45, fov: 40, roll: -.04, t0: f3(60), dolly: -.2 })(t), melee.impacts), board),
    answer: onStruck('III the chop that ends the captain', answer, qc, ra, [f3(110), f3(120)], { from: f3(104) }),
    folded: sharp(pairCam(answer, { az: 38, d: 3.9, h: .6, up: 1.15, fov: 36, roll: .05, t0: f3(132), dolly: -.25 }), answer),
  };
  // the whip: a pan from the new shot's own place that begins 69 degrees off, on the side the lens it leaves stood (the test's, worked out ONCE here)
  const whip0 = (() => { const c = cams.cutA(f1(128)), old = cams.cutB(f1(128)).pos, d = c.look.clone().sub(c.pos), side = Math.sign(d.x * (old.z - c.pos.z) - d.z * (old.x - c.pos.x)) || 1; return { pos: c.pos.clone(), look: c.pos.clone().add(d.applyAxisAngle(v(0, 1, 0), -side * 1.2)), fov: c.fov, roll: c.roll ?? 0 }; })();
  const whipA = M.whipTo(cams.cutA, { at: f1(128), frames: 6, from: () => ({ pos: whip0.pos.clone(), look: whip0.look.clone(), fov: whip0.fov, roll: whip0.roll }) });
  const both = (a, b) => [a, b];
  /** The test's shots (id, test time shifted to t0, camera, subject). */
  const shots = [
    { id: 'yard', at: T1, name: 'I: three fights in one yard', cam: cams.yard, subject: [qc, rl], pair: 'I west' },
    { id: 'cutB', at: f1(70), name: 'I: a cut in the middle fight (a cut on a blow)', cam: cams.cutB, subject: both(qs, rs), pair: 'I centre' },
    { id: 'whip', at: f1(128), name: 'I: a whip to the west fight, a cut', cam: whipA.cam, smear: whipA.smear, subject: both(rl, qc), pair: 'I west' },
    { id: 'boardA', at: f1(184), name: 'I: a thrust on his board', cam: cams.boardA, subject: both(qc, rl), pair: 'I west' },
    { id: 'body', at: f1(222), name: 'I: a man thrown from one fight toward the next', cam: cams.body, subject: both(qs, rs), pair: 'I centre' },
    { id: 'roof', at: T3, name: 'III: the axe on the board', cam: cams.roof, subject: both(qc, ra), pair: 'III board' },
    { id: 'split', at: f3(60), name: 'III: again, and the board splits', cam: cams.split, subject: both(qc, ra), pair: 'III board' },
    { id: 'answer', at: f3(98), name: 'III: the chop that ends the captain', cam: cams.answer, subject: both(qc, ra), pair: 'III answer' },
    { id: 'folded', at: f3(132), name: 'III: the axe man over him', cam: cams.folded, subject: [ra], pair: 'III answer', side: 'face' },
  ];
  const relays = M.relay(melee, [{ at: f1(70), from: 'I west', to: 'I centre', by: 'cut' }, { at: f1(128), from: 'I centre', to: 'I west', by: 'whip', frames: 6 }]);
  const events = [...melee.events, ...east.events];
  const scars = [...melee.downs.map(d => { const p = melee.pairs.find(q => q.name === d.pair), fall = p.falls[p.roleOf(d.who)]; return { t: fall.land, at: fall.spot, radius: 1.05, style: 'dirt', seed: Math.round(fall.land * 10) }; }), { t: T_LANDS, at: fallE.spot, radius: 1.05, style: 'dirt', seed: 7 }];
  return { direct, poseAll, shots, cams, melee, pairs: { west, centre, east, board, answer }, slots, backdrop, relays, fits, impacts: [...melee.impacts, ...east.impacts].sort((a, b) => a.t - b.t), events, scars,
    heroes: HEROES, visible, kits: K, blows: melee.blows, problems: [...melee.problems, ...east.problems], whipA,
    times: { T1, T3, END, T_BODY, T_LANDS, T_SPLIT, f1, f3 } };
}
