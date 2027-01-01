// Bors in front of the shield-wall (clip 10, II.2; B-12, 2026-12-19). In the fight-scenes test's own coordinates (the clip lays its world on the road turned 180 degrees: field.js `site`; the lens stays on the
// test's +z side, Westmarch's north), from src/cinema/skillTests: Act II of fightScenesMoves.js (one against three: the first comes on, the cut that ends him, the second runs in, the bash, the third from the lens's
// side, the thrust: its calls, its frames, its cameras as they are, on the clock moved to `t0`), the sword-fight test's S1 (swordFightMoves.js Act I: one swing into guard, a flourish not a blow: Bors's order),
// and Act III's first chop, as the shield-wall holds a board against an axe (two pairs, `wall`). CHANGED from the tests: Bors for the hero (the kite board on his arm, a sword), three raiders for the foes, each
// running in from the Horde's front rank (the second and the third from Westmarch's side of the line, not from behind the hero: the wall is behind him); every foe's ending is one of the test's three (a cut, a
// bash, a thrust) with its man going down where the blow puts him (the sword-fight rules: nobody is thrown by a sword).
// ROUND 03 (clip 10, the lead's answers): Bors against three is rebuilt on the SWORD_FIGHT test's blows, not Act II's: S2 guards, S6 `block` (the first foe's axe on Bors's board), Bors's cut ends the first (S10 cut-and-collapse,
// the man drops where he stands), the second foe's chop is swept aside (S5 `void`, the test's own), the bash is S7 (a metre's skid, no throw), the third foe's cut-stroke is parried and Bors ends him with a cut (S9 + S10). No thrust
// by Bors, nobody leaves the ground from a blade, no throws. The foes carry the cast raider's iron axe (swung). Two baked pairs of copies (`createBackdrop`, throws off) fight behind him. The wall's men stand edge to edge (`WALL_Z`).
//   createBorsFights(cast, { GY, pose, t0, tOrder, tWall, marks }) -> { direct(t), poseAll, shots, cams, melee, impacts, events, visible, swing, times, backdrop }
import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import * as M from '../../../../cineMelee.js';
import { route } from '../../../../cineGait.js';
import { impactCam } from '../../../../cineCamera.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
export const LEN2 = 216 * F;
/** The wall's line in the test's z (the street's z = .3 - z): ten men 1.25 m apart, boards edge to edge; the two ends are this module's pairs (an axe on the board), the other eight stand in clip10.js. */
export const WALL_PZ = Array.from({ length: 10 }, (_, k) => -5.625 + 1.25 * k), WALL_X = 101.0;
const WALL_END = [.3 - WALL_PZ[0], .3 - WALL_PZ[9]];

export function createBorsFights(cast, { GY = 3, pose, t0, tOrder, tWall, runIn = {} }) {
  const { bors, rl, rr, r5, sw, ax, tq = null, tr = null, posePuppet = null } = cast, HEROES = [bors, rl, rr, r5, ...sw, ...ax];
  const add = A.addPose, bare = ({ x, z, yaw, y, ...q }) => q;
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const lefty = fig => fig.props.weapon.parent === fig.handL;
  const runKeys = (fig, w) => { const k = A.runStyle(w, { carry: 'weapon' }); return lefty(fig) ? A.mirrorPose(k) : k; };
  // ---- the kits, solved before any figure is turned or moved
  const K = { bors: S.swordKit(bors, { hand: 'R', shield: true }), rl: M.axeKit(rl, { hand: 'L' }), rr: M.axeKit(rr, { hand: 'L' }), r5: M.axeKit(r5, { hand: 'L' }),
    sw0: S.swordKit(sw[0], { hand: 'R', shield: true }), sw1: S.swordKit(sw[1], { hand: 'R', shield: true }), ax0: M.axeKit(ax[0], { hand: 'L' }), ax1: M.axeKit(ax[1], { hand: 'L' }) };

  // ================================================================ the flourish (the sword-fight test's Act I, swordFightMoves.js: PI shot 16, a swing into guard), Bors's order
  const KA = K.bors, SL = KA.P.commandSlouch, UP = KA.P.commandRaise, SW = { x: -10.7, z: .6 }, f1 = n => tOrder + n * F, STANCE = { footL: SL.footL, footR: SL.footR }, SIDE = [0, 0, 1];
  const on = (base, extra, R, L, more = {}) => { let p = { ...add(base, extra), ...STANCE }; p = S.armed(bors, p, { flat: SIDE, ...R }); if (L) p = { ...p, ...A.reach(bors, p, { side: 'L', blade: null, ...L }) }; return { ...p, ...more }; };
  const STAND = on(SL, { lean: -.12 }, { toward: [.45, -1, .1], extend: .92, blade: [.55, -.3, .78] }, { toward: [-.2, -.12, 1], extend: 1 });
  const DIP = on(SL, { lean: -.05, hips: [0, 0, .04] }, { toward: [.5, -1, -.05], extend: .93, blade: [.58, -.3, .75] }, { toward: [-.35, -.6, .7], extend: .7 });
  const OUT = on(SL, { lean: -.3, twist: .2 }, { toward: [1, .02, .06], extend: .99, blade: [.42, -.91, 0], via: 'side' }, { toward: [-.5, -.75, .45], extend: .75 });
  const TOP = on(UP, { lean: .1 }, { toward: [.38, 1, -.05], extend: .9, blade: [.83, .56, 0], via: 'side' }, { toward: [-1, .05, .15], extend: 1 });
  const COCKED = on(UP, { lean: -.08, headPitch: .08 }, { toward: [.38, 1, -.05], extend: .9, blade: [-.26, .97, 0], via: 'side' }, { toward: [-1, .2, .12], extend: 1 });
  const SUNK = on(UP, { lean: -.1 }, { toward: [.55, .85, -.05], extend: .8, blade: [-.34, .94, 0], via: 'side' }, { toward: [-1, .35, .1], extend: .99 });
  const OUT2 = on(UP, { lean: .16, twist: -.3, headPitch: -.2 }, { toward: [1, -.12, .15], extend: .985, blade: [.7, .7, 0], via: 'side' }, { toward: [-.3, -.6, .75], extend: .8 });
  const DOWN = on(SL, { lean: -.2 }, { toward: [-.1, -.6, .8], extend: .74, blade: [.5, .78, .38] }, null, { twoHand: 1 });
  const CROUCH = on(SL, { lean: 0, hips: [0, .02, .1], headPitch: .1 }, { toward: [-.14, -.62, .78], extend: .76, blade: [-.2, .8, .56] }, null, { twoHand: 1 });
  const live = (kit, seed, base) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const idleStand = A.idle(3, { base: STAND, kinds: ['glance'], energy: .5, alive: 1.3, arms: .3, carry: 'R' }), liveA = live(KA, 5, KA.low ?? KA.guard);
  const keys = []; const key = (f, pose, e) => { keys.push({ f, pose, ease: e }); return key; };
  key(0, idleStand)(40, idleStand)(43, DIP, 'slow')(45, OUT, 'in')(49, TOP, 'out')(54, COCKED, 'even')(58, SUNK, 'even')(61, OUT2, 'smooth')(63, DOWN, 'in')(67, CROUCH, 'out')(72, add(CROUCH, { hips: [0, 0, .02], lean: .04 }), 'out')(84, liveA, 'smooth')(108, liveA);
  const ph = S.phrase(bors, keys, { t0: tOrder, life: S.breath(2, .6), leads: S.BLOW_LEAD });
  const spans = []; { const Ks = [...keys].sort((a, b) => a.f - b.f); for (let i = 1; i < Ks.length; i++) if (Ks[i].f > Ks[i - 1].f && Ks[i].pose !== Ks[i - 1].pose) spans.push({ from: tOrder + Ks[i - 1].f * F, to: tOrder + Ks[i].f * F, ease: Ks[i].ease ?? 'smooth' }); }
  const body = S.keepBlade(bors, ph, spans);
  const mark1 = S.markPath([{ f: 0, x: SW.x, z: SW.z, yaw: PI }, { f: 72, x: SW.x, z: SW.z, yaw: PI }, { f: 88, x: SW.x + .35, z: SW.z - .1, yaw: PI * 1.5 }, { f: 108, x: SW.x + 1.5, z: SW.z - .3, yaw: PI * 1.5 }], { t0: tOrder });
  const swinger = (() => { const fw = S.footwork(bors, body, mark1, { from: tOrder, to: tOrder + 20 }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark1(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; })();
  const T_TOP = f1(49);

  // ================================================================ Act II (fightScenesMoves.js): one against three; Bors at (-9.2, .3) after the flourish, facing +x (Westmarch's west: the Horde)
  const T2 = t0, f2 = n => T2 + n * F, HA = { x: -9.2, z: .3 };
  const three = M.gauntlet(bors, [rl, rr, r5], { name: 'II', kits: { hero: K.bors, foes: [K.rl, K.rr, K.r5] }, t0: T2, to: T2 + LEN2, at: HA, play, route, runKeys, ground: GY, drift: 14,
    enter: { a: bare(swinger(T2)) },
    entries: [
      { foe: 0, at: [-6.9, .3], arrive: 0, script: [{ f: 22, by: 'foe', blow: 'chop', on: 'board', take: 'brace', push: .25, name: 'II: the axe on Bors\'s board (S6 block)' }, { f: 64, by: 'hero', blow: 'cut', frames: { wind: 7 }, take: 'down', stop: 2 * F, throw: { dist: .3, apex: .04, slide: .2, air: 4 }, name: 'II: the cut that ends the first (S10)' }] },
      { foe: 1, from: runIn.f1, arrive: 78, script: [{ f: 16, by: 'foe', blow: 'chop', take: 'void', name: 'II: the second foe\'s axe swept aside (S5)' }, { f: 46, by: 'hero', blow: 'bash', take: 'down', throw: { dist: 1.0, apex: .05, slide: .5, air: 5 }, name: 'II: the bash that ends the second (S7: a metre\'s skid)' }] },
      { foe: 2, from: runIn.f2, arrive: 138, script: [{ f: 16, by: 'foe', blow: 'chop', take: 'parry', hold: 12, name: 'II: the third foe\'s axe turned on the blade' }, { f: 52, by: 'hero', blow: 'cut', take: 'down', hold: 10, throw: { dist: .3, apex: .04, slide: .25, air: 4 }, name: 'II: the cut that ends the third (S9 + S10)' }] },
    ] });
  // ================================================================ the wall's two pairs: an axe on a held board (Act III's first chop), the second chop braced
  const tPair = tWall, TE = f2(216) + 1.5;
  const mkPair = (n, s, a, ks, kA, z, seed) => M.createPair(s, a, { name: 'wall ' + n, kits: [ks, kA], t0: tPair, to: TE, start: { a: { x: -15.7, z }, b: { x: -13.2, z } }, ground: GY, play, seed, drift: 14, script: [
    { f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .25, name: 'wall: the axe on the board' },
    { f: 78, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10, push: .25, name: 'wall: again' }] });
  const wall1 = mkPair(1, sw[0], ax[0], K.sw0, K.ax0, WALL_END[0], 21), wall2 = mkPair(2, sw[1], ax[1], K.sw1, K.ax1, WALL_END[1], 22);
  // the runs in: the wall's two men from the file, the raiders from the Horde's front rank (test coordinates)
  const loose = [...three.loose];
  for (const [fig, p, s] of [[sw[0], wall1, runIn.s0], [sw[1], wall2, runIn.s1], [ax[0], wall1, runIn.a0], [ax[1], wall2, runIn.a1]]) {
    const role = p.roleOf(fig), m = p.marks[role](tPair), tR = s.t0, walk = route([[tR - .01, s.from[0], s.from[1]], [s.t1, m.x, m.z, { yaw: m.yaw }]], { leg: fig, accel: .2 });
    loose.push({ fig, from: -Infinity, to: tPair, walk: t => walk(Math.max(t, tR - .01)), keys: w => runKeys(fig, w), arrive: s.t1, start: tR });
  }
  const melee = M.createMelee({ cuts: [T2, tPair], pairs: [...three.pairs, wall1, wall2], gait: (fig, w, t, keys) => pose(fig, w, t, keys), loose });
  const startOf = new Map(loose.map(l => [l.fig, l.fig === r5 ? Math.min(l.start, f2(51)) : l.start]));   // (the third raider stands there from the start of cut1: he appeared in the middle of it as his run began)
  const visible = (t, tEnd) => HEROES.filter(f => f === bors ? t >= tOrder - .05 && t < tEnd : (startOf.get(f) ?? t0) <= t && t < tEnd);
  let TEND = 1e9;
  function direct(t) {
    const shown = visible(t, TEND);
    for (const f of HEROES) f.visible = shown.includes(f);
    if (t < T2) { if (bors.visible) play(bors, swinger(t), t); melee.draw(t, { only: shown.filter(f => f !== bors) }); } else melee.draw(t, { only: shown });
  }
  const poseAll = t => { direct(t); for (const f of HEROES) if (f.visible) f.updateMatrixWorld(true); };

  // ================================================================ the cameras (the test's, in its coordinates)
  const KEEP = [0, 1];
  const pairCam = (pr, { az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, t0: tt0 = 0, dolly = 0 } = {}) => t => {
    const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]];
    const k = (az + turn * (t - tt0)) * PI / 180, dir = [n[0] * Math.cos(k) - L[0] * Math.sin(k), n[1] * Math.cos(k) - L[1] * Math.sin(k)], D = d + dolly * (t - tt0), m = [w.mid[0] + bias * L[0], w.mid[1] + bias * L[1]];
    return { pos: v(m[0] + dir[0] * D, GY + h, m[1] + dir[1] * D), look: v(m[0], GY + up, m[1]), fov, roll };
  };
  const focusOn = pr => t => { const w = pr.where(t); return v(w.mid[0], GY + 1.4, w.mid[1]); };
  const keepOf = pr => t => { const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]]; return [w.mid[0] + n[0] * 8, w.mid[1] + n[1] * 8]; };
  const onStruck = (pr, struck, attacker, times, o = {}) => impactCam(M.struckShot({ pose: poseAll, struck, attacker, where: t => melee.where(struck, t), times, keep: keepOf(pr)(times[0]), ...o }), melee.impacts);
  const sharp = (cam, pr, fstop = 6.3) => M.sharpOn(cam, focusOn(pr), fstop);
  const g1 = three.pairs[0], g2 = three.pairs[1], g3 = three.pairs[2];
  const cams = {
    comeOn: sharp(pairCam(g1, { az: -30, d: 4.8, h: .6, up: 1.25, fov: 40, roll: .04, t0: T2, dolly: -.3 }), g1),
    cut1: onStruck(g1, rl, bors, [f2(60), f2(70)], { from: f2(51) }),
    second: sharp(pairCam(g2, { az: -18, d: 6.6, h: .5, up: 1.2, fov: 40, roll: -.03, t0: f2(80), turn: -6, dolly: -.6 }), g2, 8),
    bash2: onStruck(g2, rr, bors, [f2(120), f2(130)], { from: f2(114) }),
    third: sharp(pairCam(g3, { az: -34, d: 5.2, h: .55, up: 1.25, fov: 40, roll: .03, t0: f2(138), turn: 5, dolly: -.3 }), g3, 8),
    cut3: onStruck(g3, r5, bors, [f2(186), f2(196)], { from: f2(182), size: .7 }),
    // the sword-fight test's S1 lens (swordFightMoves.js cams.swing), on Bors's own place
    swing: t => { const k = clamp((t - tOrder) / 2.4), go = smooth(f1(72), f1(100), t), sink = smooth(f1(57), f1(65), t), m = mark1(t);
      return { pos: v(SW.x + .9 - .5 * k + 1.2 * go, GY + .62 + .1 * k, SW.z + 3.0 - .45 * k + .5 * go + .75 * sink), look: v(lerp(SW.x, m.x, .7) + .12, GY + lerp(1.3, 1.5, smooth(f1(40), f1(60), t)), m.z), fov: 34 - 4 * smooth(f1(45), f1(60), t), roll: 0 }; },
  };
  // ---- two baked pairs of copies fighting behind him at the Horde's front (CROWD S4's idle; throws off: the men drop where they stand)
  let backdrop = () => null, slots = [];
  if (tq && tr) {
    const Kq = S.swordKit(tq, { hand: 'R', shield: true }), Kr = M.axeKit(tr, { hand: 'L' }), playP = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); posePuppet(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
    const mkB = (name, za, script, seed) => M.createPair(tq, tr, { name, kits: [Kq, Kr], t0: T2, to: T2 + LEN2, start: { a: { x: -.7, z: za }, b: { x: 2.3, z: za + .3 } }, ground: GY, play: playP, seed, drift: 14, script });
    const bkA = mkB('back A', -8.2, [{ f: 30, by: 'b', blow: 'chop', on: 'board', take: 'brace' }, { f: 66, by: 'a', blow: 'bash', take: 'stagger' }, { f: 110, by: 'b', blow: 'chop', take: 'parry', hold: 12 }, { f: 152, by: 'a', blow: 'cut', take: 'void' }, { f: 188, by: 'a', blow: 'bash', take: 'stagger', push: .7 }], 8);
    const bkB = mkB('back B', 9.3, [{ f: 24, by: 'a', blow: 'cut', take: 'parry', hold: 10 }, { f: 62, by: 'b', blow: 'chop', on: 'board', take: 'brace' }, { f: 104, by: 'a', blow: 'cut', take: 'void' }, { f: 150, by: 'b', blow: 'hew', take: 'stagger', push: .6 }, { f: 196, by: 'a', blow: 'cut', take: 'down', stop: 2 * F, throw: { dist: .3, apex: .04, slide: .2, air: 4 } }], 13);
    slots = [{ bake: M.bakePair(bkA, { from: T2, to: T2 + LEN2, loop: false }), at: [0, 0], yaw: 0, a: 'qi', b: 'raider', from: T2 - 1, to: 1e9, name: 'back A' }, { bake: M.bakePair(bkB, { from: T2, to: T2 + LEN2, loop: false }), at: [0, 0], yaw: 0, a: 'qi', b: 'raider', from: T2 - 1, to: 1e9, name: 'back B' }];
    backdrop = crowds => M.createBackdrop({ slots, crowds, ground: GY });
  }
  const both = (a, b) => [a, b];
  const shots = [
    { id: 'comeOn', at: T2, cam: cams.comeOn, subject: both(bors, rl), pair: g1.name },
    { id: 'cut1', at: f2(51), cam: cams.cut1, subject: both(rl, bors), pair: g1.name },
    { id: 'second', at: f2(80), cam: cams.second, subject: both(bors, rr), pair: g2.name },
    { id: 'bash2', at: f2(114), cam: cams.bash2, subject: both(rr, bors), pair: g2.name },
    { id: 'third', at: f2(138), cam: cams.third, subject: both(bors, r5), pair: g3.name },
    { id: 'cut3', at: f2(182), cam: cams.cut3, subject: both(r5, bors), pair: g3.name },
  ];
  return { direct, poseAll, shots, cams, melee, impacts: melee.impacts, events: melee.events, pairs: { g1, g2, g3, wall1, wall2 }, visible: t => visible(t, TEND), heroes: HEROES, swing: t => swinger(t), problems: [...melee.problems],
    end: t => { TEND = t; }, backdrop, slots, times: { T2, T_TOP, END2: T2 + LEN2, tPair, TE }, swingCam: cams.swing, kits: K };
}
