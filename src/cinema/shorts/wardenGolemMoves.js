// "Iron Golem vs Warden" (r2): TRUE BODY_FIGHT pace (n=2.4-3.0, 5+ contacts/sec flurries, 60 fps)
// and 100% physically accurate knockback directions:
//   r1..r5: S (Iron Golem) on LEFT (-x, facing +x), N (Warden) on RIGHT (+x, facing -x).
//           - r3: N punches -x (right->left) straight through PIER at x=-5.45.
//           - r4a/b: S kicks +x (left->right), N snaps & reels +x (rightward).
//           - r5: S flurries +x, catches N's -x overhead, then N whips/spins S past him across centerline!
//   r6a..r8: N (Warden) on LEFT (-x, facing +x), S (Iron Golem) on RIGHT (+x, facing -x).
//           - r6a: N sweeps & punches +x (left->right) -> S ROCKETS +x (rightward, AWAY from N!) into WALL at x=+6.95!
//           - r6b: S caves WALL at x=+6.95 and slides into rubble.
//           - r7: S rises & uppercuts -x (right->left) -> N blasts & skids -x (leftward, AWAY from S!).
//           - r8: Both square up cleanly (N left, S right) — seamless loop cut!
import { Take, bakeTake, punch, shield, stop, guard, c, r, h, w, on } from '../cineBodyFightOpus.js';

export const PLUS = -90, MINUS = 90;
const SIDE_ON = { N: 18, S: -18 };
const T = {};
const take = (id, from, to, o) => (T[id] = new Take(id, from, to, o));

export const PIER_X = -5.45;
export const WALL_X = 6.95;

// Single source of truth for key contact frames referenced by Story, Sound & Film
export const KEY_F = Object.freeze({
  PIER_BURST: 101,
  WALL_HIT: 273,
  GOLEM_FALL: 293,
  UPPERCUT: 326,
  WARDEN_FALL: 342,
  CAUGHT_START: 209,
  CAUGHT_END: 220,
});

const gGuard = (side, x = 0.28, y = -0.18, z = 0.62) => guard(side, x, y, z);

// ------------------------------------------------------------------ r1 (0..24): snappy 1.0 s hook stand-off
{
  const t = take('r1', 0, 24, { toLens: SIDE_ON }), { N, S } = t;
  S.k(0, { x: -1.68, z: 0, yaw: PLUS, lead: 1, len: 0.90, wid: 0.56, drop: 0.14, cy: 10, hy: 6, cl: 8 })
    .k(12, { x: -1.55, cy: -10, cl: 14, drop: 0.18 })
    .k(24, { x: -1.22, cy: 16, hy: 12, cl: 18, drop: 0.22 });
  S.hand('l', 0, gGuard('l', 0.34, -0.35, 0.55)).hand('l', 14, gGuard('l', 0.30, -0.16, 0.72)).hand('l', 24, gGuard('l', 0.28, -0.12, 0.76));
  S.hand('r', 0, gGuard('r', 0.36, -0.45, 0.38)).hand('r', 14, gGuard('r', 0.36, -0.24, 0.56)).hand('r', 24, gGuard('r', 0.42, -0.20, 0.30));

  N.k(0, { x: 1.72, z: 0, yaw: MINUS, lead: 1, len: 0.86, wid: 0.62, drop: 0.10, cy: -8, cl: 12, ap: -6 })
    .k(12, { x: 1.56, cy: 14, cl: 18, ap: 6, drop: 0.14 })
    .k(24, { x: 1.24, cy: -24, hy: -14, cl: 22, drop: 0.16 });
  N.hand('l', 0, gGuard('l', 0.42, -0.40, 0.48)).hand('l', 12, c(-0.56, -0.12, 0.56)).hand('l', 24, c(-0.34, -0.14, 0.66));
  N.hand('r', 0, gGuard('r', 0.44, -0.42, 0.42)).hand('r', 12, c(0.58, -0.16, 0.50)).hand('r', 24, c(0.56, 0.10, -0.14));
}

// ------------------------------------------------------------------ r2 (24..76): true BODY_FIGHT flurry (n=2.6, 5 contacts in 1.5 s!)
{
  const t = take('r2', 24, 76, { toLens: SIDE_ON }), { N, S } = t;
  S.k(24, { x: -1.18, z: 0, yaw: PLUS, lead: 1, len: 0.92, wid: 0.56, drop: 0.22 })
    .k(32, { x: -1.04 }).k(41, { x: -0.94 }).k(49, { x: -0.78 }).k(58, { x: -0.76 }).k(76, { x: -1.45 });
  N.k(24, { x: 1.20, z: 0, yaw: MINUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.16 })
    .k(32, { x: 0.80 }).k(41, { x: 0.84 }).k(49, { x: 1.00 }).k(58, { x: 1.18 }).k(66, { x: 1.92 }).k(76, { x: 2.30 });

  // f31: Warden overhand right -> Golem high forearm block
  punch(N, 'r', 31, stop('l', 0.62, 0.12, { gap: 0.28 }), {
    kind: 'over', n: 2.8, wind: 48, turn: 68, hip: [20, 40], lean: 18,
    from: [0.58, 0.15, -0.25], mid: [0.56, 0.72, 0.35], hold: 0.6, r: 2.4,
    on: 'foreL', pow: 0.85, sound: 'block', back: gGuard('r'), solve: false,
  });
  shield(S, 'l', 31, 'high', { n: 2.4, at: [0.04, 0.66, 0.62], hold: 1.1, r: 2.0, give: 0.08, back: null });

  // f36.5: Warden left hook -> Golem side forearm block
  punch(N, 'l', 36.5, stop('r', 0.62, 0.12, { gap: 0.28 }), {
    kind: 'hook', n: 2.6, wind: 42, turn: 62, hip: [16, 34], lean: 12,
    from: [0.62, -0.10, -0.15], mid: [0.85, 0.08, 0.45], hold: 0.6, r: 2.2,
    on: 'foreR', pow: 0.70, sound: 'block', back: gGuard('l'), solve: false,
  });
  shield(S, 'r', 36.5, 'side', { n: 2.4, at: [0.48, 0.56, 0.44], hold: 1.1, r: 2.0, give: 0.08, back: null });

  // f42: Golem crisp right straight to chest (LEFT -> RIGHT +x)
  punch(S, 'r', 42, on('chest', 0, 0.06, -0.04), {
    kind: 'straight', n: 2.5, wind: 44, turn: 64, hip: [20, 44], lean: 16,
    hold: 0.5, r: 2.0, pow: 0.88, fold: 10, sound: 'body', w: 4,
    other: c(-0.46, -0.34, -0.05), back: gGuard('r'),
  });
  N.k(42, { cy: -10, cl: 6 }).k(44.5, { cy: 16, cl: -18, drop: 0.22 }).k(49, { cy: 0, cl: 6, drop: 0.16 });

  // f47: Warden counters straight left -> Golem parries/blocks left
  punch(N, 'l', 47.5, stop('l', 0.62, 0.10, { gap: 0.28 }), {
    kind: 'straight', n: 2.5, wind: 36, turn: 54, hip: [14, 30], lean: 14,
    hold: 0.5, r: 2.0, on: 'foreL', pow: 0.64, sound: 'block', back: gGuard('l'), solve: false,
  });
  shield(S, 'l', 47.5, 'side', { n: 2.3, at: [-0.42, 0.52, 0.48], hold: 1.0, r: 2.0, give: 0.08, back: null });

  // f55.5: Golem explosive side kick (LEFT -> RIGHT +x, drives Warden +x!)
  S.k(50.5, { cy: -14, hy: -8, cl: 4, drop: 0.14 })
    .k(53.2, { cy: 32, hy: 48, cl: -18, hp: -12, drop: 0.08 })
    .k(55.5, { cy: 52, hy: 78, cl: -36, hp: -26, drop: 0.06 })
    .k(58, { cy: 48, hy: 68, cl: -30, hp: -20 })
    .k(65, { cy: 0, hy: 0, cl: 10, hp: 0, drop: 0.18 });
  S.kick('r', {
    from: 50,
    keys: [
      [53.0, r(0.18, 1.05, 0.45), { knee: [0.5, 1, 0.5], point: 0 }],
      [55.5, on('chest', 0, 0.04, -0.02), { hit: true, knee: [0.5, 0.5, 0.1], point: 0 }],
      [58.0, on('chest', 0, 0.0, -0.06), { knee: [0.5, 0.5, 0.1], point: 0 }],
      [61.5, r(0.18, 0.78, 0.65), { knee: [0.3, 1, 0.6], point: 0 }],
    ],
    land: 65,
  });
  S.hits.push({ f: 55.5, limb: 'rf', to: 'chest', pow: 1.12, kind: 'body', fold: 14, dir: [1, 0.12, 0], sound: 'crack', big: true, grade: 4 });
  S.hand('l', 50, gGuard('l')).hand('l', 55.5, c(-0.56, -0.08, 0.42)).hand('l', 66, gGuard('l'));
  S.hand('r', 50, gGuard('r')).hand('r', 55.5, c(0.58, -0.42, 0.18)).hand('r', 66, gGuard('r'));
  N.k(55.5, { cl: 0 }).k(58.5, { cl: -26, drop: 0.24 }).k(68, { cl: 10, drop: 0.16 });
  N.hand('l', 57, c(-0.62, -0.06, 0.42)).hand('l', 68, gGuard('l'));
  N.hand('r', 57, c(0.62, -0.06, 0.42)).hand('r', 68, gGuard('r'));
}

// ------------------------------------------------------------------ r3 (76..118): S3 — backed to left PIER, fast dodge & shatter!
{
  const t = take('r3', 76, 118, { toLens: SIDE_ON }), { N, S } = t;
  S.k(76, { x: -4.18, z: 0, yaw: PLUS, lead: 0.6, len: 0.72, wid: 0.60, drop: 0.16, cl: 2, cy: 0 })
    .k(94, { x: -4.32, cl: 0, drop: 0.18, aim: 1, ap: 0 })
    .k(97.5, { x: -4.22, z: 0.08, drop: 0.72, cl: 28, ct: 8, aim: 0.2, ap: -18, wid: 0.74 })
    .k(108, { x: -4.18, z: 0.08, drop: 0.70, cl: 32, ct: 8, ap: -10 })
    .k(118, { x: -4.05, z: 0.04, drop: 0.58, cl: 30, ap: -6 });
  S.hand('l', 76, gGuard('l', 0.34, -0.22, 0.52)).hand('l', 94, gGuard('l', 0.36, -0.24, 0.52)).hand('l', 99, c(-0.46, 0.04, 0.44)).hand('l', 118, gGuard('l'));
  S.hand('r', 76, gGuard('r', 0.34, -0.26, 0.48)).hand('r', 94, gGuard('r', 0.36, -0.26, 0.48)).hand('r', 99, c(0.46, -0.02, 0.40)).hand('r', 118, gGuard('r'));

  // Fast cock + brutal 3.2-frame punch RIGHT -> LEFT (-x) through Golem's head space into PIER at x=-5.45!
  N.k(76, { x: -2.25, z: 0, yaw: MINUS, lead: 1, len: 0.90, wid: 0.62, drop: 0.14, cl: 8, cy: 10 })
    .k(90, { x: -2.98, cl: 12, cy: -52, hy: -26 })
    .k(97.5, { x: -3.05, cl: 10, cy: -58, hy: -28 })
    .k(KEY_F.PIER_BURST, { x: -3.18, cl: 22, cy: 76, hy: 48, aim: 0, ay: -18 })
    .k(109, { x: -3.22, cy: 66, hy: 42 })
    .k(118, { x: -3.10, cy: 12, hy: 6, cl: 10, aim: 1, ay: 0 });
  N.hand('r', 76, gGuard('r', 0.40, -0.24, 0.48))
    .hand('r', 90, c(0.68, 0.36, -0.28, { pole: [0.85, 0.1, -0.3] }))
    .hand('r', 97.5, c(0.70, 0.40, -0.30, { pole: [0.85, 0.1, -0.3] }))
    .hand('r', KEY_F.PIER_BURST, w(-5.42, 2.26, 0.0, { hit: true, pole: [0.65, -0.35, -0.3] }))
    .hand('r', 107.5, w(-5.48, 2.24, 0.0, { pole: [0.65, -0.35, -0.3] }))
    .hand('r', 112, w(-4.65, 2.15, 0.02))
    .hand('r', 118, gGuard('r'));
  N.hand('l', 76, gGuard('l')).hand('l', 97.5, c(-0.34, -0.14, 0.72)).hand('l', KEY_F.PIER_BURST, c(-0.56, -0.45, -0.18)).hand('l', 118, gGuard('l'));
  N.hits.push({ f: KEY_F.PIER_BURST, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, wall: 'pier', sound: 'burst', grade: 4, dir: [-1, 0, 0] });
}

// ------------------------------------------------------------------ r4a (118..137) & r4b (135..174): vertical kick (both sides!) + 360° turning kick (LEFT->RIGHT +x!)
const kickUpTake = (id, f0, hitF, f1, turnS = [0, 0]) => {
  const t = take(id, f0, f1, { toLens: SIDE_ON }), { N, S } = t;
  S.k(f0, { x: -4.05, z: 0, yaw: PLUS + turnS[0], lead: 1, len: 0.78, wid: 0.60, drop: 0.56, cl: 28, cy: 10 })
    .k(hitF - 4.5, { x: -4.00, drop: 0.58, cl: 32, cy: 18, hp: 10 })
    .k(hitF - 2.0, { x: -3.94, drop: 0.40, cl: -24, hp: -18 })
    .k(hitF, { x: -3.86, yaw: PLUS + turnS[1], drop: 0.28, cl: -76, cy: -12, hy: 18, hp: -56, ap: 26, aim: 0.6 })
    .k(hitF + 4.0, { x: -3.82, yaw: PLUS + turnS[1], drop: 0.30, cl: -72, hp: -52, ap: 24 })
    .k(hitF + 9.5, { x: -3.90, drop: 0.38, cl: -18, hp: -10, ap: 0, aim: 1 });
  S.kick('r', {
    from: hitF - 4.2,
    keys: [
      [hitF - 1.9, r(0.08, 1.12, 0.45), { knee: [0, 1, 0.4], point: 20 }],
      [hitF, on('face', 0, -0.04, -0.02), { hit: true, knee: [0, 0.5, -0.5], point: 0 }],
      [hitF + 3.6, on('face', 0, 0.04, -0.02), { knee: [0, 0.5, -0.5], point: 0 }],
      [hitF + 6.5, r(0.14, 0.85, 0.55), { knee: [0, 1, 0.5], point: 10 }],
    ],
    land: hitF + 10.5,
  });
  S.hits.push({ f: hitF, limb: 'rf', to: 'face', pow: 1.22, kind: 'head', dir: [0.58, 0.80, 0], tail: 1.6, sound: 'crack', big: true, grade: 4 });
  S.hand('l', f0, gGuard('l')).hand('l', hitF, c(-0.52, -0.35, -0.68)).hand('l', hitF + 10, gGuard('l'));
  S.hand('r', f0, gGuard('r')).hand('r', hitF, c(0.68, -0.38, -0.25)).hand('r', hitF + 10, gGuard('r'));

  N.k(f0, { x: -2.42, z: 0, yaw: MINUS, lead: 1, len: 0.82, wid: 0.62, drop: 0.16, cl: 10, cy: 4 })
    .k(hitF - 0.8, { x: -2.40, cl: 16, drop: 0.20 })
    .k(hitF + 2.0, { x: -2.20, cl: -24, drop: 0.14, ap: 20 })
    .k(hitF + 9.0, { x: -1.96, cl: -8, drop: 0.18, ap: 6 });
  N.hand('l', f0, gGuard('l')).hand('l', hitF + 2, c(-0.82, 0.10, 0.18)).hand('l', hitF + 9, gGuard('l'));
  N.hand('r', f0, gGuard('r')).hand('r', hitF + 2, c(0.82, 0.12, 0.18)).hand('r', hitF + 9, gGuard('r'));
  return t;
};

kickUpTake('r4a', 118, 136, 137.4, [0, 0]);
{
  const t = kickUpTake('r4b', 134.8, 136, 174, [-12, -20]), { N, S } = t;
  // Fast 360° whip into turning kick at f157 (LEFT -> RIGHT +x!)
  S.k(147, { x: -3.25, yaw: PLUS - 160, cy: -22, hy: -10, cl: 12, drop: 0.20 })
    .k(152.5, { x: -2.78, yaw: PLUS - 82, cy: 36, hy: 12, cl: -10, ct: 14, drop: 0.10 })
    .k(157, { x: -2.45, yaw: PLUS + 14, cy: 8, hy: 56, cl: -38, ct: 26, hp: -22, hr: 22, drop: 0.04 })
    .k(162.5, { x: -2.30, yaw: PLUS + 90, cy: -16, hy: 22, cl: -8, ct: 8, hp: 0, hr: 0, drop: 0.16 })
    .k(174, { x: -1.85, yaw: PLUS, cy: 0, hy: 0, cl: 8, drop: 0.18 });
  S.kick('r', {
    from: 151,
    keys: [
      [154, r(0.62, 1.35, -0.25), { knee: [0.6, 0.8, 0.0], point: 35 }],
      [157, on('cheekL', -0.02, 0.04, -0.02), { hit: true, knee: [0.3, 0.9, 0.2], point: 30 }],
      [160.5, r(-0.62, 1.85, 0.72), { knee: [0.1, 0.9, 0.3], point: 30 }],
      [165, r(-0.35, 0.72, 0.55), { knee: [0, 1, 0.6], point: 10 }],
    ],
    land: 169,
  });
  S.hits.push({ f: 157, limb: 'rf', to: 'cheekL', pow: 1.28, kind: 'head', dir: [0.88, 0.18, 0.25], tail: 1.8, sound: 'crack', big: true, grade: 4 });
  S.hand('l', 151, c(-0.92, 0.24, 0.15)).hand('l', 157, c(-0.82, 0.12, 0.45)).hand('l', 174, gGuard('l'));
  S.hand('r', 151, c(0.92, 0.24, -0.25)).hand('r', 157, c(0.82, -0.18, -0.45)).hand('r', 174, gGuard('r'));

  N.k(151, { x: -0.92, yaw: MINUS, cy: 0, cl: 6, drop: 0.16, aim: 1 })
    .k(157, { x: -0.88, aim: 0, ay: 0, cy: 0 })
    .k(159, { x: -0.58, z: 0.16, yaw: MINUS - 48, cy: -34, ct: -20, cl: -12, aim: 0, ay: -58 })
    .k(165, { x: 0.56, z: 0.32, yaw: MINUS - 110, cy: -24, cl: 16, drop: 0.26, ay: -24 })
    .k(174, { x: 1.15, z: 0.06, yaw: MINUS, cy: 0, cl: 12, drop: 0.20, aim: 1, ay: 0 });
  N.hand('l', 159.5, c(-0.85, 0.22, 0.36)).hand('l', 174, gGuard('l'));
  N.hand('r', 159.5, c(0.85, 0.16, 0.36)).hand('r', 174, gGuard('r'));
}

// ------------------------------------------------------------------ r5 (174..228): 6-hit chest flurry (5.7/sec!) + catch + visible side-swap throw!
{
  const t = take('r5', 174, 228, { toLens: SIDE_ON }), { N, S } = t;
  S.k(174, { x: -1.08, z: 0, yaw: PLUS, lead: 1, len: 0.88, wid: 0.56, drop: 0.18 })
    .k(181, { x: -0.68 }).k(204, { x: -0.66 })
    .k(209, { x: -0.78, drop: 0.38, len: 1.15, wid: 0.68 })
    .k(219, { x: -0.82, drop: 0.42, len: 1.18 })
    // f220..228: Warden wrenches Golem past him onto the RIGHT side (+x) so the launch punch in r6a sends Golem +x INTO WALL!
    .k(223.5, { x: 0.05, z: 0.65, yaw: PLUS - 90, drop: 0.26, len: 0.90 })
    .k(228, { x: 0.78, z: 0.0, yaw: MINUS, drop: 0.24, len: 0.88 });
  N.k(174, { x: 1.15, z: 0, yaw: MINUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.18 })
    .k(181, { x: 0.90 }).k(204, { x: 0.94 })
    .k(209, { x: 0.86 }).k(219, { x: 0.86 })
    .k(223.5, { x: -0.10, z: -0.62, yaw: MINUS + 90, drop: 0.20 })
    .k(228, { x: -1.02, z: 0.0, yaw: PLUS, drop: 0.20 });

  // 6 blazing straights (4.2 frames apart = 5.7 contacts/sec!)
  const flurry = [[182, 'l'], [186.2, 'r'], [190.4, 'l'], [194.6, 'r'], [198.8, 'l'], [203.0, 'r']];
  flurry.forEach(([f, side], i) => {
    const s = side === 'l' ? 1 : -1;
    punch(S, side, f, on(side === 'l' ? 'chestR' : 'chestL', 0, 0.04, -0.02), {
      kind: 'straight', n: 2.3, wind: i ? null : 28, turn: 38, hip: null, lean: 18,
      hold: 0.4, r: 1.8, pow: 0.52 + i * 0.05, fold: 10, tail: 0.6,
      back: c(s * -0.44, -0.32, 0.1), other: null, sound: 'body', w: 3,
    });
    S.k(f - 0.3, { hy: -s * 24 }).k(f + 0.4, { cy: -s * 36 });
    N.k(f + 1.0, { cy: s * 16, cl: -4 });
  });
  N.hand('l', 178, gGuard('l')).hand('l', 204, c(-0.56, -0.25, 0.48));
  N.hand('r', 178, gGuard('r')).hand('r', 204, c(0.56, -0.25, 0.48));

  // f209..220: Warden drops overhead right — Golem clamps BOTH iron hands on it (0.46 s tension contrast!)
  N.k(205, { cy: -68, hy: -38, cl: -8, drop: 0.16 })
    .k(KEY_F.CAUGHT_START, { cy: 60, hy: 36, cl: 18, drop: 0.22 })
    .k(KEY_F.CAUGHT_END, { cy: 64, hy: 38, cl: 20, drop: 0.22 })
    .k(228, { cy: -18, hy: -10, cl: 10, drop: 0.18 });
  const CAUGHT = [0.02, 0.14, -0.18];
  N.hand('r', 205, c(0.72, 0.45, -0.32, { pole: [0.85, 0.2, -0.2] }))
    .hand('r', KEY_F.CAUGHT_START, on('chest', ...CAUGHT, { hit: true, pole: [0.45, -0.85, -0.15] }))
    .hand('r', KEY_F.CAUGHT_END, on('chest', CAUGHT[0], CAUGHT[1], CAUGHT[2] + 0.04, { pole: [0.45, -0.85, -0.15] }))
    .hand('r', 228, gGuard('r'));
  N.hits.push({ f: KEY_F.CAUGHT_START, limb: 'rh', to: 'chest', pow: 0.96, kind: 'guard', solve: false, sound: 'catch', big: true, grade: 3 });

  S.k(208.5, { cy: 0, hy: 0, cl: -10 }).k(219.5, { cy: 4, cl: -12 }).k(228, { cy: 0, cl: 12 });
  S.hand('l', 209, on('wristR', -0.24, 0.0, 0.10, { pole: [-0.45, -0.85, 0.3] }))
    .hand('l', KEY_F.CAUGHT_END, on('wristR', -0.24, 0.0, 0.10, { pole: [-0.45, -0.85, 0.3] }))
    .hand('l', 228, gGuard('l'));
  S.hand('r', 209, on('wristR', 0.24, 0.04, 0.08, { pole: [0.45, -0.85, 0.3] }))
    .hand('r', KEY_F.CAUGHT_END, on('wristR', 0.24, 0.04, 0.08, { pole: [0.45, -0.85, 0.3] }))
    .hand('r', 228, gGuard('r'));
}

// ------------------------------------------------------------------ r6a (228..264): N on LEFT (+x), S on RIGHT (-x) -> N LAUNCHES S RIGHT (+x) INTO WALL!
{
  const t = take('r6a', 228, 264, { toLens: SIDE_ON }), { N, S } = t;
  N.k(228, { x: -1.05, z: 0, yaw: PLUS, lead: 1, len: 0.90, wid: 0.62, drop: 0.20 })
    .k(233, { cl: -12, hy: 34, cy: 18, hp: -12 })
    .k(236, { cl: -18, hy: 48, cy: 36, hp: -16, drop: 0.20 })
    .k(241.5, { x: -1.22, z: -0.26, cl: 22, hy: -56, cy: -88, ct: -10, drop: 0.44, len: 1.05 })
    .k(245.5, { x: -1.25, cl: 26, hy: -60, cy: -96, drop: 0.48 })
    // Explosive right gut punch LEFT -> RIGHT (+x)!
    .k(249.5, { x: -0.45, z: -0.18, cl: 22, hy: 54, cy: 68, ct: 4, drop: 0.22, len: 1.18 })
    .k(255, { x: -0.42, hy: 56, cy: 72, cl: 18, drop: 0.24 })
    .k(264, { x: -0.65, hy: 20, cy: 20, cl: 10, drop: 0.20 });

  // Warden sweeps Golem's left knee (+x!)
  N.kick('r', {
    from: 231,
    keys: [
      [233.5, r(0.18, 0.82, 0.42), { knee: [0.2, 1, 0.7], point: 10 }],
      [236, on('kneeL', 0.02, 0.04, 0.06), { hit: true, knee: [0.3, 0.8, 0.2], point: 0 }],
      [239, r(0.26, 0.35, 0.22), { knee: [0.3, 1, 0.5], point: 10 }],
    ],
    land: 241,
  });
  N.hits.push({ f: 236, limb: 'rf', to: 'kneeL', pow: 0.96, kind: 'leg', dir: [1, -0.25, 0], sound: 'knee', big: true, grade: 3, knock: 0 });
  N.hand('r', 228, gGuard('r')).hand('r', 236, c(0.56, -0.22, 0.2)).hand('r', 245.5, c(0.68, -0.44, -0.48, { pole: [0.55, -0.2, -0.8] }))
    .hand('r', 249.5, on('chest', 0.0, -0.05, 0.0, { hit: true, pole: [0.6, -0.7, -0.3] }))
    .hand('r', 253, w(0.35, 1.55, -0.04))
    .hand('r', 264, gGuard('r'));
  N.hand('l', 228, gGuard('l')).hand('l', 245.5, c(-0.26, 0.06, 0.65)).hand('l', 249.5, c(-0.56, -0.28, -0.18)).hand('l', 264, gGuard('l'));
  N.hits.push({ f: 249.5, limb: 'rh', to: 'chest', pow: 1.5, kind: 'body', fold: 24, dir: [1, 0.35, 0], sound: 'finish', big: true, grade: 4, knock: 0 });

  // S (Iron Golem) gets punched LEFT -> RIGHT (+x) and ROCKETS RIGHTWARD (+x, AWAY from Warden!) straight into WALL!
  S.k(228, { x: 0.80, z: 0, yaw: MINUS, lead: 1, len: 0.88, wid: 0.56, drop: 0.24, cl: 8 })
    .k(236, { x: 0.82, cl: 12, drop: 0.20, lift: 0 })
    .k(242, { x: 0.68, drop: 0.08, cl: 22 })
    .k(249.0, { x: 0.60, lift: 0.06, drop: 0.04, aim: 0 })
    .k(249.5, { x: 0.60, lift: 0.08, drop: 0 }, { in: 0, out: 1 })
    .k(254.5, { x: 2.05, lift: 0.62, drop: 0, cl: 42 })
    .k(259.5, { x: 3.65, lift: 0.90, drop: 0, cl: 16 })
    .k(264, { x: 4.95, lift: 0.98, drop: 0, cl: 0 });
  S.fly([
    [236.2, [0, 1, 0], [-1, 0, 0]],
    [243, [-0.55, 0.82, 0], [-0.82, -0.55, 0]],
    [249.2, [-0.88, -0.45, 0], [0.45, -0.88, 0]],
    [254.5, [-0.95, -0.30, 0], [0.30, -0.95, 0]],
    [259.5, [-0.58, -0.81, 0], [-0.81, 0.58, 0]],
    [264, [-0.22, -0.97, 0], [-0.97, 0.22, 0]],
  ]);
  const LEGS = { knee: [0, 0, 1], kf: 'h', point: 30 };
  for (const k of ['l', 'r']) {
    const s = k === 'l' ? -1 : 1;
    S.kick(k, {
      from: 236,
      keys: [
        [240, h(s * 0.24, -0.78, -0.45), LEGS],
        [249, h(s * 0.26, -0.68, -0.52), LEGS],
        [255.5, h(s * 0.30, -0.72, 0.52), LEGS],
        [264, h(s * 0.34, -0.92, 0.25), LEGS],
      ],
      land: 290,
    });
  }
  S.hand('l', 236, gGuard('l')).hand('l', 253, c(-0.78, 0.35, 0.65)).hand('l', 264, c(-0.82, 0.22, 0.35));
  S.hand('r', 236, gGuard('r')).hand('r', 253, c(0.78, 0.35, 0.65)).hand('r', 264, c(0.82, 0.22, 0.35));
}

// ------------------------------------------------------------------ r6b (264..304): wall cave-in at x=+6.95 & rubble slide
{
  const t = take('r6b', 264, 304, { toLens: SIDE_ON }), { N, S } = t;
  const LEGS = { knee: [0, 0, 1], kf: 'h', point: 25 };
  S.k(264, { x: 4.95, z: 0, yaw: MINUS, aim: 0, lift: 0.98, drop: 0.0 })
    .k(KEY_F.WALL_HIT, { x: WALL_X - 0.36, lift: 1.02, drop: 0.0 }, { in: 1.5 })
    .k(278, { x: WALL_X - 0.42, lift: 0.92, drop: 0.0 })
    .k(286, { x: WALL_X - 0.68, lift: 0.14, drop: 0.20 })
    .k(KEY_F.GOLEM_FALL, { x: WALL_X - 1.05, lift: 0.0, drop: 0.72 })
    .k(304, { x: WALL_X - 1.15, lift: 0.0, drop: 0.78 });
  S.fly([
    [264, [-0.22, -0.97, 0], [-0.97, 0.22, 0]],
    [KEY_F.WALL_HIT, [-0.08, 0.99, 0], [-0.99, -0.08, 0]],
    [279, [-0.14, 0.99, 0], [-0.99, -0.14, 0]],
    [287, [0.18, 0.98, 0], [-0.98, -0.18, 0]],
    [296, [0.68, 0.73, 0], [-0.73, -0.68, 0]],
    [304, [0.82, 0.56, 0], [-0.56, -0.82, 0]],
  ]);
  for (const k of ['l', 'r']) {
    const s = k === 'l' ? -1 : 1;
    S.kick(k, {
      from: 262,
      keys: [
        [264, h(s * 0.34, -0.92, 0.25), LEGS],
        [274, h(s * 0.42, -0.86, 0.18), LEGS],
        [288, h(s * 0.28, -0.65, 0.55), LEGS],
        [297, h(s * 0.24, -0.82, 0.35), LEGS],
        [304, h(s * 0.24, -0.90, 0.18), LEGS],
      ],
      land: 320,
    });
  }
  S.hand('l', 264, c(-0.82, 0.22, 0.35)).hand('l', 274, c(-0.92, 0.16, -0.16)).hand('l', 298, w(WALL_X - 1.9, 0.08, -0.58)).hand('l', 304, w(WALL_X - 1.9, 0.08, -0.58));
  S.hand('r', 264, c(0.82, 0.22, 0.35)).hand('r', 274, c(0.92, 0.16, -0.16)).hand('r', 298, w(WALL_X - 1.9, 0.08, 0.58)).hand('r', 304, w(WALL_X - 1.9, 0.08, 0.58));
  S.hits.push(
    { f: KEY_F.WALL_HIT, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, wall: 'wall', sound: 'wall', big: true, grade: 4, dir: [1, 0, 0] },
    { f: KEY_F.GOLEM_FALL, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fall', grade: 2, stop: 0 },
  );

  // Warden stalks steadily RIGHT (+x) toward the caved wall
  N.k(264, { x: -0.45, z: 0, yaw: PLUS, lead: 1, len: 0.80, wid: 0.62, drop: 0.14 })
    .k(284, { x: 1.55, yaw: PLUS })
    .k(304, { x: 3.15, yaw: PLUS, cl: 10, cy: 10 });
  N.hand('l', 264, gGuard('l')).hand('l', 304, c(-0.46, -0.45, 0.24));
  N.hand('r', 264, gGuard('r')).hand('r', 304, c(0.46, -0.45, 0.24));
}

// ------------------------------------------------------------------ r7 (304..358): Golem rises & UPPERCUTS Warden LEFT (-x)!
{
  const t = take('r7', 304, 358, { toLens: SIDE_ON }), { N, S } = t;
  S.k(304, { x: WALL_X - 1.15, z: 0, yaw: MINUS, lead: 1, len: 0.85, wid: 0.58, drop: 0.78, cl: 40, cy: 0 })
    .k(312, { x: WALL_X - 1.25, drop: 0.56, cl: 30, cy: -16 })
    .k(320, { x: WALL_X - 1.65, drop: 0.28, cl: 18, cy: -38, hy: -22 })
    // Explosive uppercut RIGHT -> LEFT (-x)
    .k(KEY_F.UPPERCUT, { x: WALL_X - 2.38, drop: 0.02, cl: -10, cy: 56, hy: 34 })
    .k(334, { x: WALL_X - 2.42, drop: 0.16, cl: 8, cy: 24, hy: 12 })
    .k(358, { x: 2.35, drop: 0.18, cl: 10, cy: 8 });
  S.hand('l', 304, w(WALL_X - 1.9, 0.08, 0.58)).hand('l', 314, w(WALL_X - 2.0, 0.08, 0.55)).hand('l', 321, gGuard('l')).hand('l', KEY_F.UPPERCUT, c(-0.56, -0.34, -0.18)).hand('l', 358, gGuard('l'));
  S.hand('r', 304, w(WALL_X - 1.9, 0.08, -0.58)).hand('r', 318, c(0.46, -0.62, 0.08)).hand('r', 323, c(0.42, -0.56, 0.35))
    .hand('r', KEY_F.UPPERCUT, on('chin', 0.02, -0.04, -0.02, { hit: true, pole: [0.45, -0.82, -0.35] }))
    .hand('r', 330, on('chin', 0.0, 0.18, 0.04, { pole: [0.45, -0.82, -0.35] }))
    .hand('r', 358, gGuard('r'));
  S.hits.push({ f: KEY_F.UPPERCUT, limb: 'rh', to: 'chin', pow: 1.48, kind: 'head', dir: [-0.88, 0.45, 0], tail: 2.0, sound: 'finish', big: true, grade: 4 });

  N.k(304, { x: 3.15, z: 0, yaw: PLUS, lead: 1, len: 0.80, wid: 0.62, drop: 0.18, cl: 10 })
    .k(319, { x: 3.30, cl: 14, cy: -16 })
    .k(KEY_F.UPPERCUT - 0.5, { x: 3.24, cl: 18, cy: 8, drop: 0.24 })
    // Blasted LEFT (-x), away from Iron Golem!
    .k(330, { x: 2.25, lift: 0.44, drop: 0.0, cl: -38, ap: 26 })
    .k(KEY_F.WARDEN_FALL, { x: 0.25, lift: 0.12, drop: 0.24, cl: -22, ap: 12 })
    .k(351, { x: -1.05, lift: 0.0, drop: 0.36, cl: 14, ap: -6 })
    .k(358, { x: -1.35, lift: 0.0, drop: 0.22, cl: 10, ap: 0 });
  N.hand('l', 304, c(-0.46, -0.45, 0.24)).hand('l', 322, c(-0.56, 0.18, 0.32)).hand('l', 328, c(-0.88, 0.32, 0.26)).hand('l', 351, gGuard('l')).hand('l', 358, gGuard('l'));
  N.hand('r', 304, c(0.46, -0.45, 0.24)).hand('r', 322, c(0.56, 0.12, 0.26)).hand('r', 328, c(0.88, 0.32, 0.26)).hand('r', 351, gGuard('r')).hand('r', 358, gGuard('r'));
  N.hits.push({ f: KEY_F.WARDEN_FALL, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fall', grade: 2, stop: 0 });
}

// ------------------------------------------------------------------ r8 (358..396): crisp loop stare-down
{
  const t = take('r8', 358, 396, { toLens: SIDE_ON }), { N, S } = t;
  N.k(358, { x: -1.35, z: 0, yaw: PLUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.22, cl: 14, cy: -8 })
    .k(377, { x: -1.48, drop: 0.14, cl: 10, cy: 12 })
    .k(396, { x: -1.52, drop: 0.12, cl: 12, cy: -10 });
  N.hand('l', 358, gGuard('l')).hand('l', 378, c(-0.56, -0.10, 0.56)).hand('l', 396, gGuard('l', 0.42, -0.20, 0.58));
  N.hand('r', 358, gGuard('r')).hand('r', 378, c(0.58, -0.12, 0.50)).hand('r', 396, gGuard('r', 0.42, -0.22, 0.54));

  S.k(358, { x: 2.35, z: 0, yaw: MINUS, lead: 1, len: 0.90, wid: 0.56, drop: 0.18, cl: 10, cy: 8 })
    .k(377, { x: 1.75, drop: 0.16, cl: 12, cy: -8 })
    .k(396, { x: 1.55, drop: 0.14, cl: 10, cy: 10 });
  S.hand('l', 358, gGuard('l')).hand('l', 378, gGuard('l', 0.34, -0.22, 0.64)).hand('l', 396, gGuard('l', 0.30, -0.16, 0.72));
  S.hand('r', 358, gGuard('r')).hand('r', 378, gGuard('r', 0.36, -0.26, 0.56)).hand('r', 396, gGuard('r', 0.36, -0.22, 0.62));
}

export const TAKES = T;

// ------------------------------------------------------------------ Native 9:16 vertical camera shots
export const SHOTS = [
  { id: '1', take: 'r1', from: 0, to: 24, cam: [
    [0,  [0.02, 1.48, 8.75], [0.02, 1.78, 0], 60, 0],
    [24, [0.02, 1.44, 8.20], [0.02, 1.74, 0], 58, 0],
  ]},
  { id: '2', take: 'r2', from: 24, to: 76, cam: [
    [24, [0.0, 1.55, 8.2], [0.0, 1.68, 0], 58, 0],
    [42, [-0.05, 1.50, 8.2], [0.05, 1.65, 0], 58, 0],
    [56, [0.35, 1.44, 8.1], [0.38, 1.62, 0], 58, 0],
    [76, [0.45, 1.50, 8.3], [0.35, 1.65, 0], 58, 0],
  ]},
  { id: '3', take: 'r3', from: 76, to: 118, cam: [
    [76,  [-3.0, 1.85, 6.8], [-3.8, 1.78, 0], 54, 0],
    [97,  [-3.1, 1.95, 6.2], [-4.1, 1.82, 0], 52, 0],
    [102, [-3.2, 2.02, 6.6], [-4.3, 1.78, 0], 54, 0],
    [118, [-3.0, 1.88, 6.8], [-4.0, 1.72, 0], 54, 0],
  ]},
  { id: '4', take: 'r4a', from: 118, to: 137.2, cam: [
    [118, [-2.2, 1.05, 6.4], [-3.3, 1.65, 0], 53, 0],
    [136, [-2.3, 0.95, 6.0], [-3.2, 1.75, 0], 52, 0],
  ]},
  { id: '5', take: 'r4b', from: 135.2, to: 147, cam: [
    [135.2, [-2.55, 1.45, -4.85], [-2.95, 1.72, 0], 60, 0],
    [147,   [-2.45, 1.48, -4.90], [-2.85, 1.72, 0], 60, 0],
  ]},
  { id: '5b', take: 'r4b', from: 147, to: 174, cam: [
    [147, [-2.4, 1.35, 7.0], [-2.1, 1.74, 0], 55, 0],
    [158, [-1.4, 1.40, 7.2], [-1.4, 1.76, 0], 56, 0],
    [174, [-0.3, 1.48, 7.8], [-0.4, 1.68, 0], 57, 0],
  ]},
  { id: '6', take: 'r5', from: 174, to: 228, cam: [
    [174, [0.1, 1.55, 8.0], [0.1, 1.68, 0], 57, 0],
    [203, [0.1, 1.55, 7.8], [0.05, 1.68, 0], 57, 0],
    [211, [0.05, 1.65, 5.4], [0.08, 1.72, 0], 50, 0],
    [220, [0.05, 1.68, 5.2], [0.08, 1.72, 0], 49, 0],
    [228, [0.0, 1.58, 7.4], [0.0, 1.68, 0], 57, 0],
  ]},
  { id: '7', take: 'r6a', from: 228, to: 264, cam: [
    [228, [0.1, 1.30, 7.6], [0.0, 1.58, 0], 56, 0],
    [250, [0.3, 1.25, 7.8], [0.25, 1.55, 0], 57, 0],
    [264, [2.3, 1.38, 8.3], [2.6, 1.68, 0], 58, 0],
  ]},
  { id: '8', take: 'r6b', from: 264, to: 304, cam: [
    [264, [3.6, 1.55, 7.8], [5.4, 1.78, 0], 54, 0],
    [274, [4.2, 1.65, 7.4], [6.2, 1.72, 0], 52, 0],
    [293, [4.6, 1.15, 7.2], [5.8, 1.15, 0], 52, 0],
    [304, [4.0, 1.22, 7.4], [5.1, 1.25, 0], 53, 0],
  ]},
  { id: '9', take: 'r7', from: 304, to: 358, cam: [
    [304, [3.9, 1.15, 7.2], [4.6, 1.25, 0], 54, 0],
    [325, [3.4, 1.30, 7.6], [3.8, 1.65, 0], 55, 0],
    [332, [2.8, 1.35, 8.0], [3.0, 1.72, 0], 57, 0],
    [345, [1.4, 1.35, 8.4], [1.0, 1.60, 0], 57, 0],
    [358, [0.6, 1.42, 8.5], [0.4, 1.62, 0], 58, 0],
  ]},
  { id: '10', take: 'r8', from: 358, to: 396, cam: [
    [358, [0.22, 1.48, 8.75], [0.25, 1.72, 0], 61, 0],
    [396, [0.05, 1.48, 8.65], [0.05, 1.74, 0], 61, 0],
  ]},
];

export function createMoves(M, { floor = 0, only = null } = {}) {
  const baked = {};
  for (const id of Object.keys(T)) {
    if (only && !only.includes(id)) continue;
    baked[id] = bakeTake(T[id], M, { floor });
  }
  return baked;
}
