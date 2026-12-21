// The fights and the cameras of the fight-scenes skill test (film/guides/FIGHT_SCENES.md), apart from its set, its
// cast's dress and its light, so the same film can be drawn two ways: by fightScenesFilm.js in a browser and by
// film/guides/tests/FIGHT_SCENES/study.mjs on box figures without one. Everything a body does comes from
// src/cinema/cineMelee.js (pairs, the melee, the gauntlet, baked background fights, what breaks) on cineSwordFight.js
// and cineActing.js; nothing here types a mark for a blow, an elbow or a wrist.
//
//   createFightScenes(cast, { GY, pose, posePuppet }) -> { direct(t), shots, melee, pairs, slots, backdrop(crowds),
//       breakables(scene), relays, blows, impacts, events, times, visible(t), ... }
//   cast: { qc, qs: Qi (qc: sword and board; qs: sword), rl, rr, r5: raiders with swords (rl left-handed), ra: a raider
//           with an axe (left-handed), rs: a raider with sword and board, tq, tr: the two figures the background fights
//           are baked from (a Qi soldier with sword and board, a raider with an axe: the templates of the two crowds) }
//   pose(fig, w, t, q): how the caller poses a cast figure at w = { x, z, yaw, phase, stride } with keys q;
//   posePuppet: the same for tq and tr (they are never in the scene: the rig's own poser)
// The lens stays on the +z side of every fight.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import * as M from '../cineMelee.js';
import { route } from '../cineGait.js';
import { impactCam } from '../cineCamera.js';
import { T as AT } from './fightScenesStory.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));

export function createFightScenes(cast, { GY = 3, pose, posePuppet = pose }) {
  const { qc, qs, rl, rr, r5, ra, rs, tq, tr } = cast, HEROES = [qc, qs, rl, rr, r5, ra, rs];
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const playPuppet = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); posePuppet(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const lefty = fig => fig.props.weapon.parent === fig.handL;
  const runKeys = (fig, w) => { const k = A.runStyle(w, { carry: 'weapon' }); return lefty(fig) ? A.mirrorPose(k) : k; };
  const bare = ({ x, z, yaw, y, ...q }) => q;
  // ---- the kits (qc has two: with his board, and after it is split)
  const K = { qc: S.swordKit(qc, { hand: 'R', shield: true }), qc0: S.swordKit(qc, { hand: 'R' }), qs: S.swordKit(qs, { hand: 'R' }), rl: S.swordKit(rl, { hand: 'L' }), rr: S.swordKit(rr, { hand: 'R' }), r5: S.swordKit(r5, { hand: 'R' }),
    ra: M.axeKit(ra, { hand: 'L' }), rs: S.swordKit(rs, { hand: 'R', shield: true }), rs0: S.swordKit(rs, { hand: 'R' }), tq: S.swordKit(tq, { hand: 'R', shield: true }), tr: M.axeKit(tr, { hand: 'L' }) };

  // ================================================================ Act I: three fights in one yard
  const T1 = AT.yard, f1 = n => T1 + n * F;
  const west = M.createPair(qc, rl, { name: 'I west', kits: [K.qc, K.rl], t0: T1, to: AT.three, start: { a: { x: -9.2, z: .3 }, b: { x: -6.9, z: .3 } }, ground: GY, play, seed: 2, drift: 14, script: [
    { f: 36, by: 'b', blow: 'cut', on: 'board', take: 'brace' },
    { f: 66, by: 'a', blow: 'bash', take: 'stagger', push: .8 },
    { f: 110, by: 'b', blow: 'cut', take: 'parry', hold: 14 },
    { f: 146, by: 'a', blow: 'cut', take: 'stagger' },
    { f: 198, by: 'b', blow: 'thrust', on: 'board', take: 'brace', push: .25, hold: 8 },
    { f: 250, by: 'a', blow: 'rise', aim: [.05, -.15, 1], take: 'stagger' },
  ] });
  const centre = M.createPair(qs, rs, { name: 'I centre', kits: [K.qs, K.rs], t0: T1, to: AT.three, start: { a: { x: -3.6, z: -3.3 }, b: { x: -1.3, z: -2.9 } }, ground: GY, play, seed: 5, drift: 14, script: [
    { f: 28, by: 'a', blow: 'cut', on: 'board', take: 'brace' },
    { f: 80, by: 'b', blow: 'cut', take: 'stagger', push: .7 },
    { f: 124, by: 'a', blow: 'thrust', take: 'void' },
    { f: 166, by: 'b', blow: 'bash', take: 'stagger', push: .9 },
    { f: 208, by: 'b', blow: 'cut', take: 'parry', hold: 12 },
    { f: 250, by: 'a', blow: 'cut', on: 'board', take: 'brace' },
  ] });
  // the third fight is played by copies (a crowd's figures): baked once from the two puppets; its last blow throws a man toward the fight in the middle
  const east = M.createPair(tq, tr, { name: 'I east', kits: [K.tq, K.tr], t0: T1, to: AT.three, start: { a: { x: 2.3, z: -.3 }, b: { x: 5.3, z: .1 } }, ground: GY, play: playPuppet, seed: 8, drift: 14, script: [
    { f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace' },
    { f: 66, by: 'a', blow: 'bash', take: 'stagger' },
    { f: 110, by: 'b', blow: 'hew', take: 'stagger', push: .6 },
    { f: 152, by: 'a', blow: 'thrust', take: 'void' },
    { f: 188, by: 'a', blow: 'bash', take: 'stagger', push: .7 },
    { f: 232, by: 'b', blow: 'chop', take: 'down', stop: 2 * F, throw: { dir: [-1, -.42], dist: 2.3, slide: .6 } },
  ] });
  const eastBake = M.bakePair(east, { from: T1, to: AT.three, loop: false });
  const T_BODY = f1(232), T_LANDS = east.falls.a.land;

  // ================================================================ Act II: one against three
  const T2 = AT.three, f2 = n => T2 + n * F, w2 = west.where(T2);
  const three = M.gauntlet(qc, [rl, rr, r5], { name: 'II', kits: { hero: K.qc, foes: [K.rl, K.rr, K.r5] }, t0: T2, to: AT.axe, at: { x: w2.a.x, z: w2.a.z }, play, route, runKeys, ground: GY, drift: 14,
    enter: { a: bare(west.perf.a(T2)), b: bare(west.perf.b(T2)) },
    entries: [
      { foe: 0, at: [w2.b.x, w2.b.z], arrive: 0, script: [{ f: 22, by: 'foe', blow: 'cut', on: 'board', take: 'brace', push: .25 }, { f: 64, by: 'hero', blow: 'cut', frames: { wind: 7 }, take: 'down', stop: 2 * F, throw: { dir: [1, -.3], dist: 2.3 }, name: 'II: the cut that ends the first' }] },
      { foe: 1, from: [-17.5, -4.2], arrive: 78, script: [{ f: 16, by: 'foe', blow: 'thrust', take: 'void' }, { f: 46, by: 'hero', blow: 'bash', take: 'down', throw: { dist: 1.6, apex: .3, slide: .4 }, name: 'II: the bash that ends the second' }] },
      { foe: 2, from: [-1, 7.5], arrive: 138, script: [{ f: 16, by: 'foe', blow: 'cut', take: 'parry', hold: 12 }, { f: 52, by: 'hero', blow: 'thrust', take: 'down', hold: 10, throw: { dist: 1.0, apex: .15, air: 8, slide: .3 }, name: 'II: the thrust that ends the third' }] },
    ] });

  // ================================================================ Act III: axe and shield (a new place, to the east)
  const T3 = AT.axe, f3 = n => T3 + n * F;
  const board = M.createPair(qc, ra, { name: 'III board', kits: [K.qc, K.ra], t0: T3, to: f3(82), start: { a: { x: 11.2, z: 1 }, b: { x: 14.3, z: 1 } }, ground: GY, play, seed: 11, drift: 14, script: [
    { f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .3, name: 'III: the axe on the board' },
    { f: 70, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .3, weight: 3, stop: 2 * F, name: 'III: the axe splits the board' },
  ] });
  const T_SPLIT = f3(80), T3B = f3(82), w3 = board.where(T3B);
  const answer = M.createPair(qc, ra, { name: 'III answer', kits: [K.qc0, K.ra], t0: T3B, to: AT.set, start: { a: { x: w3.a.x, z: w3.a.z }, b: { x: w3.b.x, z: w3.b.z } }, ground: GY, play, seed: 12, drift: 14,
    // (the board gone, he tears the axe back up over his shoulder (PI 40.20: the weapon is torn back): brought down to a low guard it went through where the board had been, past the captain's face)
    enter: { a: bare(board.perf.a(T3B)), b: bare(board.perf.b(T3B)) }, rests: { b: K.ra.high }, script: [
      { f: 26, by: 'a', blow: 'thrust', take: 'fold', hold: 5, name: 'III: the answer' }, // (hold 5, not 10, 2026-12-16 (4 leaves the blade 12 degrees off his forearm: the melee audit): held 10 frames, he folded down over the blade and it stood 19 cm through his head: the scout's INTO)
    ] });

  // ================================================================ Act IV: through the set
  const T4 = AT.set, f4 = n => T4 + n * F, w4 = answer.where(T4);
  const fence = M.createPair(qc, ra, { name: 'IV fence', kits: [K.qc0, K.ra], t0: T4, to: AT.end, start: { a: { x: w4.a.x, z: w4.a.z }, b: { x: w4.b.x, z: w4.b.z } }, ground: GY, play, seed: 14, drift: 14,
    enter: { a: bare(answer.perf.a(T4)), b: bare(answer.perf.b(T4)) }, script: [
      { f: 32, circle: -52, over: 28 }, // (round to a line that runs away from the lens: turned the other way the fence stood between the lens and the fight for three acts)
      { f: 60, by: 'a', blow: 'shove', take: 'stagger', push: 1.0, name: 'IV: a shove with the empty hand' },
      { f: 100, by: 'b', blow: 'hew', take: 'void', name: 'IV: the axe he steps back from' },
      { f: 132, by: 'a', blow: 'rise', aim: [.05, -.15, 1], take: 'down', stop: 2 * F, throw: { dist: 2.7, slide: .5, turn: -.36 }, name: 'IV: the cut that sends him through the fence' }, // (thrown a little to one side of the line: the next man comes through the gap on the other)
    ] });
  // the fence stands across the way he is thrown, 1.5 m beyond him; it breaks on the frame his body reaches it
  const cF = fence.contacts.at(-1), LF = cF.line, PF = [-LF[1], LF[0]], pRa = fence.where(cF.t - F).b, FENCE_S = 1.5;
  const fenceMid = [pRa.x + LF[0] * FENCE_S, pRa.z + LF[1] * FENCE_S], T_BREAK = cF.t + Math.round(FENCE_S / 2.7 * 10) * F;
  const breakSpecs = [
    { name: 'fence', pieces: M.fencePieces({ from: [fenceMid[0] - PF[0] * 6, fenceMid[1] - PF[1] * 6], to: [fenceMid[0] + PF[0] * 6, fenceMid[1] + PF[1] * 6], ground: GY }), breakAt: T_BREAK, hit: [fenceMid[0], GY + .8, fenceMid[1]], dir: LF, radius: 1.35, ground: GY, energy: .8, seed: 5 },
    { name: 'barrels', pieces: M.stackPieces({ at: [fenceMid[0] - PF[0] * 4.4 - LF[0] * .9, fenceMid[1] - PF[1] * 4.4 - LF[1] * .9], ground: GY, cols: 3, rows: 2, yaw: Math.atan2(-PF[1], PF[0]) }), ground: GY },
  ];
  // "the fight goes on over the wreck": the raiders' shield man comes through the gap, beside the fallen man, at a run
  const T_OVER = cF.t + 30 * F, wq = fence.where(T_OVER).a, gapSide = .85;
  const from5 = [fenceMid[0] + LF[0] * 6.5 + PF[0] * gapSide, fenceMid[1] + LF[1] * 6.5 + PF[1] * gapSide], viaGap = [fenceMid[0] + PF[0] * gapSide, fenceMid[1] + PF[1] * gapSide];
  const dq = Math.hypot(viaGap[0] - wq.x, viaGap[1] - wq.z), markRs = { x: wq.x + (viaGap[0] - wq.x) / dq * 2.3, z: wq.z + (viaGap[1] - wq.z) / dq * 2.3 };
  const runRs = route([[T_OVER - 1.45, from5[0], from5[1]], [T_OVER - .55, viaGap[0], viaGap[1]], [T_OVER, markRs.x, markRs.z]], { leg: rs, accel: .2 });

  // ================================================================ Act V: a duel in the middle of a melee
  const fd = n => T_OVER + n * F;
  const duel = M.createPair(qc, rs, { name: 'V duel', kits: [K.qc0, K.rs], t0: T_OVER, to: T_OVER + 176 * F, start: { a: { x: wq.x, z: wq.z }, b: markRs }, ground: GY, play, seed: 17, drift: 14,
    enter: { a: bare(fence.perf.a(T_OVER)), b: A.addPose(K.rs.P.heroStand, { lean: .12 }), frames: { a: 8, b: 6 } }, script: [
      { f: 16, by: 'b', blow: 'cut', take: 'parry', hold: 12, name: 'V: his cut caught on the blade' },
      { f: 52, by: 'a', blow: 'cut', on: 'board', take: 'brace', name: 'V: a cut on his board' },
      { f: 84, by: 'b', blow: 'bash', take: 'stagger', push: .9, name: 'V: the board in his face' },
      { f: 128, by: 'b', blow: 'cut', take: 'parry', hold: 10, name: 'V: caught again' },
      { f: 164, by: 'a', blow: 'overhead', on: 'board', take: 'brace', push: .3, hold: 10, weight: 3, stop: 2 * F, name: 'V: the blow that breaks his board' },
    ] });
  // his board is gone (it breaks 10 frames after the blow lands, as the reference's does): the same two, he with nothing on his arm
  const T_BREAK5 = fd(174), T5B = fd(176), w5 = duel.where(T5B);
  const last = M.createPair(qc, rs, { name: 'V end', kits: [K.qc0, K.rs0], t0: T5B, to: AT.end, start: { a: { x: w5.a.x, z: w5.a.z }, b: { x: w5.b.x, z: w5.b.z } }, ground: GY, play, seed: 19, drift: 14,
    enter: { a: bare(duel.perf.a(T5B)), b: bare(duel.perf.b(T5B)) }, script: [
      { f: 24, by: 'a', blow: 'cut', take: 'down', stop: 2 * F, weight: 3, throw: { dist: 2.2 }, name: 'V: the cut that ends it' },
    ] });
  const T_LAST = fd(200);
  // ten fighters behind it, all fighting: two loops of real exchanges, baked once, played by five pairs of copies at their own frames
  const loopA = M.createPair(tq, tr, { name: 'loop A', kits: [K.tq, K.tr], t0: 0, to: 176 * F, start: { a: { x: -1.5, z: 0 }, b: { x: 1.5, z: 0 } }, ground: GY, play: playPuppet, seed: 21, drift: 14, script: [
    { f: 26, by: 'b', blow: 'chop', on: 'board', take: 'brace' }, { f: 58, by: 'a', blow: 'bash', take: 'stagger' }, { f: 100, by: 'b', blow: 'hew', take: 'stagger', push: .6 }, { f: 140, by: 'a', blow: 'thrust', take: 'void' }, { f: 174, home: true, over: 26 } ] });
  const loopB = M.createPair(tq, tr, { name: 'loop B', kits: [K.tq, K.tr], t0: 0, to: 174 * F, start: { a: { x: -1.3, z: 0 }, b: { x: 1.3, z: 0 } }, ground: GY, play: playPuppet, seed: 23, drift: 14, script: [
    { f: 22, by: 'a', blow: 'thrust', take: 'void' }, { f: 60, by: 'b', blow: 'chop', on: 'board', take: 'brace' }, { f: 96, by: 'a', blow: 'cut', take: 'stagger', push: .7 }, { f: 144, by: 'b', blow: 'hew', take: 'stagger', push: .5 }, { f: 172, home: true, over: 18 } ] });
  const bakeA = M.bakePair(loopA, { from: 0, to: 176 * F }), bakeB = M.bakePair(loopB, { from: 0, to: 174 * F });
  // where they fight: on both sides of the fence, clear of the duel's own ground (s: metres along the way of the throw from the fence, p: across it)
  const spot = (s, p) => [fenceMid[0] + LF[0] * s + PF[0] * p, fenceMid[1] + LF[1] * s + PF[1] * p];
  const slots = [
    { bake: eastBake, at: [0, 0], yaw: 0, a: 'qi', b: 'raider', from: T1, to: AT.three, name: 'I east' },
    // behind Acts I and II: three more fights at the back of the yard, each at its own frame of a loop
    { bake: bakeB, at: [-12.5, -8], yaw: .4, phase: 20, a: 'qi', b: 'raider', from: T1, to: T3 },
    { bake: bakeA, at: [-3.5, -10], yaw: 2.9, phase: 100, a: 'qi', b: 'raider', from: T1, to: T3 },
    { bake: bakeB, at: [6, -8.5], yaw: 1.2, phase: 140, a: 'qi', b: 'raider', from: T1, to: T3 },
    { bake: bakeA, at: spot(-3.2, -6.5), yaw: .5, phase: 0, a: 'qi', b: 'raider', from: T3 },
    { bake: bakeB, at: spot(-6.5, -5), yaw: 2.4, phase: 30, a: 'qi', b: 'raider', from: T3 }, // (it stood at spot(-2.6, 7.2), where the lens of the duel's first shot and of the last hold stands: 0.74 and 0.95 m from its middle, a copy's sword across the picture; tools/slotfind.mjs found this place, 5.1 m from every lens)
    { bake: bakeA, at: spot(4.2, -5.2), yaw: 3.6, phase: 59, a: 'qi', b: 'raider', from: T3 },
    { bake: bakeB, at: spot(5.4, 4.6), yaw: -.7, phase: 87, a: 'qi', b: 'raider', from: T3 },
    { bake: bakeA, at: spot(9.5, -.6), yaw: 1.7, phase: 118, a: 'qi', b: 'raider', from: T3 },
    // the far third of the picture: six fights along the foot of the wall, small, the whole film through (the references' band at the horizon)
    ...[[-19, -15.5, .3, bakeA, 20], [-9, -16.2, 2.6, bakeB, 55], [1.5, -15.4, 1.1, bakeA, 78], [11.5, -16.4, 3.4, bakeB, 112], [21, -15.6, -.5, bakeA, 140], [29.5, -16.1, 2.0, bakeB, 165]].map(([x, z, yaw, bake, phase]) => ({ bake, at: [x, z], yaw, phase, a: 'qi', b: 'raider', far: true })),
  ];

  // ================================================================ everybody: who is posed by which fight when
  const melee = M.createMelee({ cuts: [T3], pairs: [west, centre, ...three.pairs, board, answer, fence, duel, last], gait: (fig, w, t, keys) => pose(fig, w, t, keys),
    loose: [...three.loose, { fig: rs, from: T_OVER - 1.5, to: T_OVER, walk: t => runRs(t), keys: w => runKeys(rs, w), start: T_OVER - 1.45 }] });
  const backdrop = crowds => M.createBackdrop({ slots, crowds, ground: GY });
  // who is in the picture: the cast of each act, a man from the moment he starts his run
  const startOf = new Map(three.loose.map(l => [l.fig, l.start])); const ACTS = [[T1, [qc, rl, qs, rs]], [T2, [qc, rl, rr, r5]], [T3, [qc, ra]], [T4, [qc, ra, rs]]];
  const visible = t => { let c = ACTS[0][1]; for (const [at, list] of ACTS) if (t >= at) c = list; return c.filter(f => (t < T3 ? (startOf.get(f) ?? -Infinity) <= t : f !== rs || t >= T_OVER - 1.45)); };
  function direct(t) {
    const shown = visible(t);
    for (const f of HEROES) f.visible = shown.includes(f);
    melee.draw(t, { only: shown });
    if (qc.props.shield) qc.props.shield.visible = t < T_SPLIT;
    if (rs.props.shield) rs.props.shield.visible = t < T_BREAK5;
  }
  const poseAll = t => { direct(t); for (const f of HEROES) if (f.visible) f.updateMatrixWorld(true); };

  // ================================================================ the cameras
  const KEEP = [0, 1]; // the side of every fight the lens keeps
  /** A pair from the lens's side: az degrees round from square-on (> 0: toward a's end, so b's face), d m off, h above the ground. */
  const pairCam = (pr, { az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, t0 = 0, dolly = 0, rise = 0 } = {}) => t => {
    const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]];
    const k = (az + turn * (t - t0)) * PI / 180, dir = [n[0] * Math.cos(k) - L[0] * Math.sin(k), n[1] * Math.cos(k) - L[1] * Math.sin(k)], D = d + dolly * (t - t0);
    const m = [w.mid[0] + bias * L[0], w.mid[1] + bias * L[1]];
    return { pos: v(m[0] + dir[0] * D, GY + h + rise * (t - t0), m[1] + dir[1] * D), look: v(m[0], GY + up, m[1]), fov, roll };
  };
  const focusOn = pr => t => { const w = pr.where(t); return v(w.mid[0], GY + 1.4, w.mid[1]); };
  const keepOf = pr => t => { const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]]; return [w.mid[0] + n[0] * 8, w.mid[1] + n[1] * 8]; };
  const fits = {};
  /** A blow's own shot (cineMelee.struckShot), with the camera's kick on the contact. */
  const onStruck = (name, pr, struck, attacker, times, o = {}) => { const cam = M.struckShot({ pose: poseAll, struck, attacker, where: t => melee.where(struck, t), times, keep: keepOf(pr)(times[0]), ...o }); fits[name] = cam.fits; return impactCam(cam, melee.impacts); };
  const sharp = (cam, pr, fstop = 6.3) => M.sharpOn(cam, focusOn(pr), fstop);
  const mix = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
  const g1 = three.pairs[0], g2 = three.pairs[1], g3 = three.pairs[2];
  const fallE = east.falls.a, bodyAt = t => { const p = fallE.place(Math.max(t, T_BODY)); return [p.x, p.z]; };
  const cams = {
    // I: low and wide along the yard, the three fights in three depths, travelling; then a blow in the middle fight; a whip
    // to the west one; its thrust on the board; then with a thrown body from the east fight to the middle one
    yard: sharp(t => { const k = t - T1; return { pos: v(-14.6 + 1.1 * k, GY + .55, 5.4 - .1 * k), look: v(-7.2 + 1.9 * k, GY + 1.25, -.9), fov: 38, roll: -.03 }; }, west, 8),
    cutB: onStruck('I the cut in the middle fight', centre, qs, rs, [f1(74), f1(88)], { from: f1(70) }),
    cutA: onStruck('I the cut in the west fight', west, rl, qc, [f1(142), f1(152)], { from: f1(128) }),
    boardA: onStruck('I the thrust on his board', west, qc, rl, [f1(194), f1(202)], { from: f1(184), az: 48, height: .9, size: .7 }),
    body: M.sharpOn(impactCam(t => { const b = bodyAt(t), e = east.where(Math.min(t, T_BODY)).mid, c = centre.where(t).mid, go = smooth(T_BODY, T_LANDS, t), on = smooth(T_LANDS, T_LANDS + .5, t);
      const lx = lerp(lerp(e[0], b[0], go), (b[0] + c[0]) / 2, on), lz = lerp(lerp(e[1], b[1], go), (b[1] + c[1]) / 2, on), k = t - f1(222);
      return { pos: v(2.8 - .5 * k, GY + .6 + .08 * k, 6.2 - .25 * k), look: v(lx, GY + lerp(1.2, .9, go), lz), fov: 40, roll: .03 }; }, east.impacts), t => { const b = bodyAt(t); return v(b[0], GY + 1, b[1]); }, 8),
    // II: his face behind the board as the first comes on; the cut that ends him; the second running in from behind, wide;
    // the bash; the third from the lens's side; the thrust, held
    comeOn: sharp(pairCam(g1, { az: -30, d: 4.8, h: .6, up: 1.25, fov: 40, roll: .04, t0: T2, dolly: -.3 }), g1),
    cut1: onStruck('II the cut', g1, rl, qc, [f2(60), f2(70)], { from: f2(51) }),
    second: sharp(pairCam(g2, { az: -18, d: 6.6, h: .5, up: 1.2, fov: 40, roll: -.03, t0: f2(80), turn: -6, dolly: -.6 }), g2, 8),
    bash2: onStruck('II the bash', g2, rr, qc, [f2(120), f2(130)], { from: f2(114) }),
    third: sharp(pairCam(g3, { az: -34, d: 5.2, h: .55, up: 1.25, fov: 40, roll: .03, t0: f2(138), turn: 5, dolly: -.3 }), g3, 8),
    thrust3: onStruck('II the thrust', g3, r5, qc, [f2(186), f2(196)], { from: f2(182), size: .7 }),
    // III: under the board as the axe comes down; up and over for the second and the split; the answer; the folded man
    roof: onStruck('III the axe on the board', board, qc, ra, [f3(26), f3(36)], { from: T3, az: 46, height: .95, size: .62 }),
    split: sharp(impactCam(t => pairCam(board, { az: -24, d: 4.8, h: .9 + 2.5 * smooth(f3(66), f3(84), t), up: 1.45, fov: 40, roll: -.04, t0: f3(60), dolly: -.2 })(t), melee.impacts), board),
    answer: onStruck('III the answer', answer, ra, qc, [f3(104), f3(114)], { from: f3(98) }),
    folded: sharp(pairCam(answer, { az: 38, d: 3.9, h: .6, up: 1.15, fov: 36, roll: .05, t0: f3(132), dolly: -.25 }), answer),
    // IV: they walk round each other; the shove; the axe he steps back from; the cut, and with him through the fence;
    // the next man over the wreck
    round: sharp(pairCam(fence, { az: 8, d: 6.2, h: .5, up: 1.15, fov: 40, roll: -.03, t0: T4, turn: 4, dolly: -.3 }), fence, 8),
    shove: onStruck('IV the shove', fence, ra, qc, [f4(56), f4(66)], { from: f4(46) }),
    steps: onStruck('IV the axe he steps back from', fence, qc, ra, [f4(96), f4(104)], { from: f4(86), az: 60 }), // (at 44 degrees the lens stood 18 cm from a fence rail: tools/setcheck.mjs)
    through: M.sharpOn(impactCam(t => { const a = pairCam(fence, { az: 40, d: 5.4, h: .6, up: 1.15, fov: 40, roll: .04, t0: f4(118), dolly: -.2 })(t), go = smooth(cF.t + 2 * F, cF.t + 14 * F, t), lie = fence.falls.b.spot, on = smooth(T_OVER - .7, T_OVER, t), q = fence.where(t).a;
      const look = v(lerp(a.look.x, lerp(fenceMid[0], lie[0], .4), go), GY + lerp(1.15, .8, go), lerp(a.look.z, lerp(fenceMid[1], lie[1], .4), go)); look.lerp(v((q.x + fenceMid[0]) / 2, GY + 1.2, (q.z + fenceMid[1]) / 2), on);
      return { ...a, look }; }, melee.impacts), t => v(lerp(fence.where(t).mid[0], fenceMid[0], smooth(cF.t, cF.t + .4, t)), GY + 1.1, lerp(fence.where(t).mid[1], fenceMid[1], smooth(cF.t, cF.t + .4, t))), 8),
    // V: the duel with the field behind it; a blow on his board; the board in his face; the blades caught; round them; the
    // last cut; and back and up to the whole field
    field: sharp(pairCam(duel, { az: -10, d: 7.4, h: .5, up: 1.2, fov: 40, roll: .03, t0: AT.field, turn: 5, dolly: -.4 }), duel, 9),
    onBoard: onStruck('V the cut on his board', duel, rs, qc, [fd(48), fd(58)], { from: fd(44), az: 48, height: .9, size: .68 }),
    bash5: onStruck('V the board in his face', duel, qc, rs, [fd(80), fd(92)], { from: fd(76), az: 46 }),
    caught: sharp(pairCam(duel, { az: -30, d: 5.2, h: .55, up: 1.3, fov: 38, roll: -.04, t0: fd(116), turn: 6, dolly: -.3 }), duel, 8),
    round5: onStruck('V the blow that breaks his board', duel, rs, qc, [fd(160), fd(172)], { from: fd(150), az: 46, height: 1.0, size: .64 }),
    last: onStruck('V the cut that ends it', last, rs, qc, [fd(196), fd(204)], { from: fd(186), size: .7 }),
    held: sharp(t => { const k = t - fd(224); return pairCam(last, { az: -38, d: 5.4 + 1.5 * k, h: .7 + .95 * k, up: 1.25, fov: 42, roll: 0, bias: -.6 })(fd(224)); }, last, 11),
  };
  // (a whip is a pan from where the new shot's lens stands: begun at the lens of the shot it leaves, it travelled 6 m through the west pair's bodies in two frames)
  // the whip: a pan from the new shot's own place that begins 69 degrees off, on the side the lens it leaves stood (a whip begun at the lens of the shot it leaves
  // travelled 6 m through the west pair's bodies in two frames; a pan from the fight it leaves was no pan: that fight stands straight behind this one from here).
  // Where it begins is worked out ONCE, here: a shot's camera poses its pair to frame it, and asked for another time inside the whip it left the pair standing
  // at that time for the whip's six frames (the film's own check found it: dead-relay, a hand travelling 0 cm).
  const whip0 = (() => { const c = cams.cutA(f1(128)), old = cams.cutB(f1(128)).pos, d = c.look.clone().sub(c.pos), side = Math.sign(d.x * (old.z - c.pos.z) - d.z * (old.x - c.pos.x)) || 1; return { pos: c.pos.clone(), look: c.pos.clone().add(d.applyAxisAngle(v(0, 1, 0), -side * 1.2)), fov: c.fov, roll: c.roll ?? 0 }; })();
  const whipA = M.whipTo(cams.cutA, { at: f1(128), frames: 6, from: () => ({ pos: whip0.pos.clone(), look: whip0.look.clone(), fov: whip0.fov, roll: whip0.roll }) });
  const both = (a, b) => [a, b];
  const shots = [
    { at: T1, name: 'I: three fights in one yard', cam: cams.yard, subject: [qc, rl], pair: 'I west' },
    { at: f1(70), name: 'I: a cut in the middle fight (a cut on a blow)', cam: cams.cutB, subject: both(qs, rs), pair: 'I centre' },
    { at: f1(128), name: 'I: a whip to the west fight, a cut', cam: whipA.cam, smear: whipA.smear, subject: both(rl, qc), pair: 'I west' },
    { at: f1(184), name: 'I: a thrust on his board', cam: cams.boardA, subject: both(qc, rl), pair: 'I west' },
    { at: f1(222), name: 'I: a man thrown from one fight toward the next', cam: cams.body, subject: both(qs, rs), pair: 'I centre' },
    { at: T2, name: 'II: the first comes on', cam: cams.comeOn, subject: both(qc, rl), pair: g1.name, side: 'face' },
    { at: f2(51), name: 'II: a cut ends the first', cam: cams.cut1, subject: both(rl, qc), pair: g1.name },
    { at: f2(80), name: 'II: the second runs in', cam: cams.second, subject: both(qc, rr), pair: g2.name },
    { at: f2(114), name: 'II: a bash ends the second', cam: cams.bash2, subject: both(rr, qc), pair: g2.name },
    { at: f2(138), name: 'II: the third, from the lens\'s side', cam: cams.third, subject: both(qc, r5), pair: g3.name },
    { at: f2(182), name: 'II: a thrust ends the third', cam: cams.thrust3, subject: both(r5, qc), pair: g3.name },
    { at: T3, name: 'III: the axe on the board', cam: cams.roof, subject: both(qc, ra), pair: 'III board' },
    { at: f3(60), name: 'III: again, and the board splits', cam: cams.split, subject: both(qc, ra), pair: 'III board' },
    { at: f3(98), name: 'III: the answer', cam: cams.answer, subject: both(ra, qc), pair: 'III answer' },
    { at: f3(132), name: 'III: the axe man, folded', cam: cams.folded, subject: [ra], pair: 'III answer', side: 'face' },
    { at: T4, name: 'IV: they walk round', cam: cams.round, subject: both(qc, ra), pair: 'IV fence' },
    { at: f4(46), name: 'IV: a shove with the empty hand', cam: cams.shove, subject: both(ra, qc), pair: 'IV fence' },
    { at: f4(86), name: 'IV: the axe he steps back from', cam: cams.steps, subject: both(qc, ra), pair: 'IV fence' },
    { at: f4(118), name: 'IV: through the fence, and the next man over it', cam: cams.through, subject: both(ra, qc), pair: 'IV fence' },
    { at: AT.field, name: 'V: a duel in the melee', cam: cams.field, subject: both(qc, rs), pair: 'V duel' },
    { at: fd(44), name: 'V: a cut on his board', cam: cams.onBoard, subject: both(rs, qc), pair: 'V duel' },
    { at: fd(76), name: 'V: the board in his face', cam: cams.bash5, subject: both(qc, rs), pair: 'V duel' },
    { at: fd(116), name: 'V: caught on the blade', cam: cams.caught, subject: both(qc, rs), pair: 'V duel' },
    { at: fd(150), name: 'V: the blow that breaks his board', cam: cams.round5, subject: both(rs, qc), pair: 'V duel' },
    { at: fd(186), name: 'V: the cut that ends it', cam: cams.last, subject: both(rs, qc), pair: 'V end' },
    { at: fd(224), name: 'V: held, with the field', cam: cams.held, subject: [qc], pair: 'V end' },
  ].map(s => ({ scene: 'melee', look: 'goldenHour', ...s }));
  // ---- the relays, as data (cineMelee.relay measures each; auditMelee names a dead one)
  const relays = M.relay(melee, [
    { at: f1(70), from: 'I west', to: 'I centre', by: 'cut' },
    { at: f1(128), from: 'I centre', to: 'I west', by: 'whip', frames: 6 },
    { at: f2(80), from: g1.name, to: g2.name, by: 'runner', who: rr.name },
    { at: f2(140), from: g2.name, to: g3.name, by: 'runner', who: r5.name },
    { at: fd(2), from: 'IV fence', to: 'V duel', by: 'runner', who: rs.name },
  ]);
  const bodyRelay = { at: T_LANDS, from: 'I east', to: 'I centre', by: 'body', since: Math.round((T_LANDS - T_BODY) / F), until: (c => (c ? Math.round((c.t - T_LANDS) / F) : null))(centre.next(T_LANDS)) };
  // every declared blow, the puppets' too (the third fight of Act I and the two loops are real exchanges: they are audited as the heroes' are)
  const puppetBlows = [...east.blows, ...loopA.blows, ...loopB.blows];
  const events = [...melee.events, ...east.events];
  const scars = [...melee.downs.map(d => { const p = melee.pairs.find(q => q.name === d.pair), fall = p.falls[p.roleOf(d.who)]; return { t: fall.land, at: fall.spot, radius: 1.05, style: 'dirt', seed: Math.round(fall.land * 10) }; }), { t: T_LANDS, at: fallE.spot, radius: 1.05, style: 'dirt', seed: 7 }];
  return {
    direct, poseAll, shots, cams, melee, pairs: { west, centre, east, three: three.pairs, board, answer, fence, duel, last, loopA, loopB }, slots, backdrop, breakSpecs, relays: [...relays, bodyRelay], fits,
    blows: melee.blows, puppetBlows, impacts: [...melee.impacts, ...east.impacts].sort((a, b) => a.t - b.t), events, scars, heroes: HEROES, visible, kits: K,
    cuts: shots.map(s => s.at), problems: [...melee.problems, ...three.problems, ...east.problems, ...loopA.problems, ...loopB.problems],
    times: { T_BODY, T_LANDS, T_SPLIT, T_BREAK, T_OVER, T_LAST, T_BREAK5, T_FENCE_CUT: cF.t },
    marks: { fenceMid, LF, PF, lieRa: fence.falls.b.spot, bodyE: fallE.spot },
  };
}
