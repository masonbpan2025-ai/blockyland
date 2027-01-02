// "Iron Golem vs Warden": BODY_FIGHT choreography keyed explicitly for towering vanilla titans.
//   S = Iron Golem (left, facing +x, yaw PLUS = -90, 2.63 m tall, 1.84 m arm reach)
//   N = Warden     (right, facing -x, yaw MINUS = 90, 2.91 m tall, 1.63 m arm reach)
// Pure Node module (zero browser imports): runnable directly in Node to audit every blow gap & clearance.
import { RATE, Take, bakeTake, punch, shield, stop, guard, c, r, h, w, on } from '../cineBodyFightOpus.js';

export const PLUS = -90, MINUS = 90;
const SIDE_ON = { N: 18, S: -18 };
const T = {};
const take = (id, from, to, o) => (T[id] = new Take(id, from, to, o));

// Arena landmarks (world metres relative to floor GY = 3)
export const PIER_X = -5.45;  // Shot 3: Warden punches straight through this deepslate brick pillar
export const WALL_X = 6.95;   // Shot 8: Iron Golem flies into this reinforced deepslate wall

// Scaled titan guard poses (open: 0 always — blocky mobs never show human fingers!)
const gGuard = (side, x = 0.28, y = -0.18, z = 0.62) => guard(side, x, y, z);

// ------------------------------------------------------------------ r1 (0..44): stand-off across glowing soul lanterns
{
  const t = take('r1', 0, 44, { toLens: SIDE_ON }), { N, S } = t;
  S.k(0, { x: -1.68, z: 0, yaw: PLUS, lead: 1, len: 0.9, wid: 0.56, drop: 0.14, cy: 10, hy: 6, cl: 8 })
    .k(22, { x: -1.58, cy: -6, cl: 12, drop: 0.18 })
    .k(44, { x: -1.45, cy: 14, hy: 10, cl: 16, drop: 0.22 });
  S.hand('l', 0, gGuard('l', 0.34, -0.35, 0.55)).hand('l', 24, gGuard('l', 0.30, -0.18, 0.72)).hand('l', 44, gGuard('l', 0.28, -0.12, 0.76));
  S.hand('r', 0, gGuard('r', 0.36, -0.45, 0.38)).hand('r', 24, gGuard('r', 0.36, -0.26, 0.56)).hand('r', 44, gGuard('r', 0.42, -0.22, 0.30));

  N.k(0, { x: 1.72, z: 0, yaw: MINUS, lead: 1, len: 0.86, wid: 0.62, drop: 0.10, cy: -8, cl: 12, ap: -6 })
    .k(20, { x: 1.62, cy: 12, cl: 18, ap: 6, drop: 0.14 })
    .k(44, { x: 1.48, cy: -22, hy: -12, cl: 22, drop: 0.16 });
  N.hand('l', 0, gGuard('l', 0.42, -0.40, 0.48)).hand('l', 22, c(-0.56, -0.12, 0.56)).hand('l', 44, c(-0.34, -0.16, 0.66));
  N.hand('r', 0, gGuard('r', 0.44, -0.42, 0.42)).hand('r', 22, c(0.58, -0.16, 0.50)).hand('r', 44, c(0.56, 0.08, -0.14));
}

// ------------------------------------------------------------------ r2 (44..122): opening flurry — block, counter jab, side kick
{
  const t = take('r2', 44, 122, { toLens: SIDE_ON }), { N, S } = t;
  S.k(44, { x: -1.45, z: 0, yaw: PLUS, lead: 1, len: 0.92, wid: 0.56, drop: 0.22 })
    .k(54, { x: -1.16 })
    .k(68, { x: -1.08 })
    .k(82, { x: -0.78 })
    .k(100, { x: -0.76 })
    .k(122, { x: -1.55 });
  N.k(44, { x: 1.48, z: 0, yaw: MINUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.16 })
    .k(56, { x: 0.78 })
    .k(70, { x: 0.84 })
    .k(84, { x: 1.06 })
    .k(104, { x: 1.38 })
    .k(114, { x: 1.98 })
    .k(122, { x: 2.25 });

  // f55: Warden throws giant overhand right; Golem catches it high on iron left forearm (grade 3 shock ring!)
  punch(N, 'r', 55, stop('l', 0.62, 0.12, { gap: 0.28 }), {
    kind: 'over', n: 4.5, wind: 48, turn: 68, hip: [20, 40], lean: 18,
    from: [0.58, 0.15, -0.25], mid: [0.56, 0.72, 0.35], hold: 2.4, r: 4,
    on: 'foreL', pow: 0.85, sound: 'block', back: gGuard('r'), solve: false,
  });
  shield(S, 'l', 55, 'high', { n: 3.5, at: [0.04, 0.66, 0.62], hold: 3, give: 0.08, back: null });

  // f68: Warden whips left hook; Golem blocks side with right forearm
  punch(N, 'l', 68, stop('r', 0.62, 0.12, { gap: 0.28 }), {
    kind: 'hook', n: 4.0, wind: 42, turn: 62, hip: [16, 34], lean: 12,
    from: [0.62, -0.10, -0.15], mid: [0.85, 0.08, 0.45], hold: 2.0, r: 3.5,
    on: 'foreR', pow: 0.68, sound: 'block', back: gGuard('l'), solve: false,
  });
  shield(S, 'r', 68, 'side', { n: 3.5, at: [0.48, 0.56, 0.44], hold: 2.5, give: 0.08, back: null });

  // f81: Golem fires ferocious right straight into Warden's sculk chest!
  punch(S, 'r', 81, on('chest', 0, 0.06, -0.04), {
    kind: 'straight', n: 3.8, wind: 44, turn: 64, hip: [20, 44], lean: 16,
    hold: 1.6, r: 4, pow: 0.88, fold: 10, sound: 'body', w: 4,
    other: c(-0.46, -0.34, -0.05), back: gGuard('r'),
  });
  N.k(81, { cy: -10, cl: 6 }).k(85, { cy: 14, cl: -18, drop: 0.22 }).k(92, { cy: 0, cl: 6, drop: 0.16 });

  // f99: Golem unleashes massive side kick driving Warden back!
  S.k(92, { cy: -14, hy: -8, cl: 4, drop: 0.14 })
    .k(96, { cy: 32, hy: 48, cl: -18, hp: -12, drop: 0.08 })
    .k(99.5, { cy: 52, hy: 78, cl: -36, hp: -26, drop: 0.06 })
    .k(103, { cy: 48, hy: 68, cl: -30, hp: -20 })
    .k(112, { cy: 0, hy: 0, cl: 10, hp: 0, drop: 0.18 });
  S.kick('r', {
    from: 91,
    keys: [
      [96, r(0.18, 1.05, 0.45), { knee: [0.5, 1, 0.5], point: 0 }],
      [99.5, on('chest', 0, 0.04, -0.02), { hit: true, knee: [0.5, 0.5, 0.1], point: 0 }],
      [103, on('chest', 0, 0.0, -0.06), { knee: [0.5, 0.5, 0.1], point: 0 }],
      [107, r(0.18, 0.78, 0.65), { knee: [0.3, 1, 0.6], point: 0 }],
    ],
    land: 112,
  });
  S.hits.push({ f: 99.5, limb: 'rf', to: 'chest', pow: 1.08, kind: 'body', fold: 14, dir: [1, 0.12, 0], sound: 'crack', big: true, grade: 4 });
  S.hand('l', 92, gGuard('l')).hand('l', 100, c(-0.56, -0.08, 0.42)).hand('l', 112, gGuard('l'));
  S.hand('r', 92, gGuard('r')).hand('r', 100, c(0.58, -0.42, 0.18)).hand('r', 112, gGuard('r'));
  N.k(99.5, { cl: 0 }).k(103, { cl: -24, drop: 0.24 }).k(114, { cl: 10, drop: 0.16 });
  N.hand('l', 101, c(-0.62, -0.06, 0.42)).hand('l', 114, gGuard('l'));
  N.hand('r', 101, c(0.62, -0.06, 0.42)).hand('r', 114, gGuard('r'));
}

// ------------------------------------------------------------------ r3 (122..182): S3 — backed to deepslate pillar, dodge & shatter!
{
  const t = take('r3', 122, 182, { toLens: SIDE_ON }), { N, S } = t;
  // Golem backed right in front of the breakable deepslate brick pillar at x = -5.45
  S.k(122, { x: -4.15, z: 0, yaw: PLUS, lead: 0.6, len: 0.72, wid: 0.60, drop: 0.16, cl: 2, cy: 0 })
    .k(142, { x: -4.32, cl: 0, drop: 0.18, aim: 1, ap: 0 })
    .k(149, { x: -4.32, cl: 0, drop: 0.20, aim: 1, ap: 0 })
    // The necessary dodge: knees fold straight down just as Warden's fist leaves!
    .k(154.5, { x: -4.22, z: 0.08, drop: 0.72, cl: 28, ct: 8, aim: 0.2, ap: -18, wid: 0.74 })
    .k(168, { x: -4.20, z: 0.08, drop: 0.70, cl: 32, ct: 8, ap: -10 })
    .k(182, { x: -4.05, z: 0.04, drop: 0.56, cl: 30, ap: -6 });
  S.hand('l', 122, gGuard('l', 0.34, -0.22, 0.52)).hand('l', 150, gGuard('l', 0.36, -0.24, 0.52)).hand('l', 156, c(-0.46, 0.04, 0.44)).hand('l', 182, gGuard('l'));
  S.hand('r', 122, gGuard('r', 0.34, -0.26, 0.48)).hand('r', 150, gGuard('r', 0.36, -0.26, 0.48)).hand('r', 156, c(0.46, -0.02, 0.40)).hand('r', 182, gGuard('r'));

  // Warden stalks in, cocks his giant right fist in Golem's sight, then blows straight through the pillar!
  N.k(122, { x: -2.05, z: 0, yaw: MINUS, lead: 1, len: 0.90, wid: 0.62, drop: 0.14, cl: 8, cy: 10 })
    .k(142, { x: -2.95, cl: 12, cy: -52, hy: -26 })
    .k(151, { x: -3.05, cl: 10, cy: -58, hy: -28 })
    .k(158, { x: -3.18, cl: 22, cy: 76, hy: 48, aim: 0, ay: -18 })
    .k(172, { x: -3.22, cy: 66, hy: 42 })
    .k(182, { x: -3.12, cy: 12, hy: 6, cl: 10, aim: 1, ay: 0 });
  N.hand('r', 122, gGuard('r', 0.40, -0.24, 0.48))
    .hand('r', 142, c(0.68, 0.36, -0.28, { pole: [0.85, 0.1, -0.3] }))
    .hand('r', 151.5, c(0.70, 0.40, -0.30, { pole: [0.85, 0.1, -0.3] }))
    // Straight through where Golem's head was (y ~ 2.28 m) into the pillar face (x = -5.45)
    .hand('r', 158.0, w(-5.42, 2.26, 0.0, { hit: true, pole: [0.65, -0.35, -0.3] }))
    .hand('r', 166.5, w(-5.48, 2.24, 0.0, { pole: [0.65, -0.35, -0.3] }))
    .hand('r', 173, w(-4.65, 2.15, 0.02))
    .hand('r', 182, gGuard('r'));
  N.hand('l', 122, gGuard('l')).hand('l', 151, c(-0.34, -0.14, 0.72)).hand('l', 158, c(-0.56, -0.45, -0.18)).hand('l', 182, gGuard('l'));
  N.hits.push({ f: 158.0, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, wall: 'pier', sound: 'burst', grade: 4, dir: [-1, 0, 0] });
}

// ------------------------------------------------------------------ r4a (182..212) & r4b (209..254): S5 vertical kick (both sides!) + 360° turning kick
const kickUpTake = (id, f0, hitF, f1, turnS = [0, 0]) => {
  const t = take(id, f0, f1, { toLens: SIDE_ON }), { N, S } = t;
  // Golem crouches right in front of the shattered pillar, then explodes upward with a vertical kick into Warden's jaw
  S.k(f0, { x: -4.05, z: 0, yaw: PLUS + turnS[0], lead: 1, len: 0.78, wid: 0.60, drop: 0.56, cl: 28, cy: 10 })
    .k(hitF - 6, { x: -4.00, drop: 0.58, cl: 32, cy: 18, hp: 10 })
    .k(hitF - 2.5, { x: -3.95, drop: 0.42, cl: -22, hp: -18 })
    .k(hitF, { x: -3.86, yaw: PLUS + turnS[1], drop: 0.28, cl: -76, cy: -12, hy: 18, hp: -56, ap: 26, aim: 0.6 })
    .k(hitF + 5, { x: -3.82, yaw: PLUS + turnS[1], drop: 0.30, cl: -72, hp: -52, ap: 24 })
    .k(hitF + 12, { x: -3.90, drop: 0.38, cl: -18, hp: -10, ap: 0, aim: 1 });
  S.kick('r', {
    from: hitF - 5.5,
    keys: [
      [hitF - 2.5, r(0.08, 1.10, 0.45), { knee: [0, 1, 0.4], point: 20 }],
      [hitF, on('face', 0, -0.04, -0.02), { hit: true, knee: [0, 0.5, -0.5], point: 0 }],
      [hitF + 4.5, on('face', 0, 0.04, -0.02), { knee: [0, 0.5, -0.5], point: 0 }],
      [hitF + 8.5, r(0.14, 0.85, 0.55), { knee: [0, 1, 0.5], point: 10 }],
    ],
    land: hitF + 13,
  });
  S.hits.push({ f: hitF, limb: 'rf', to: 'face', pow: 1.18, kind: 'head', dir: [0.55, 0.82, 0], tail: 1.8, sound: 'crack', big: true, grade: 4 });
  S.hand('l', f0, gGuard('l')).hand('l', hitF, c(-0.52, -0.35, -0.68)).hand('l', hitF + 12, gGuard('l'));
  S.hand('r', f0, gGuard('r')).hand('r', hitF, c(0.68, -0.38, -0.25)).hand('r', hitF + 12, gGuard('r'));

  N.k(f0, { x: -2.42, z: 0, yaw: MINUS, lead: 1, len: 0.82, wid: 0.62, drop: 0.16, cl: 10, cy: 4 })
    .k(hitF - 1, { x: -2.40, cl: 16, drop: 0.20 })
    .k(hitF + 2.5, { x: -2.24, cl: -22, drop: 0.14, ap: 18 })
    .k(hitF + 11, { x: -2.02, cl: -8, drop: 0.18, ap: 6 });
  N.hand('l', f0, gGuard('l')).hand('l', hitF + 2, c(-0.82, 0.10, 0.18)).hand('l', hitF + 11, gGuard('l'));
  N.hand('r', f0, gGuard('r')).hand('r', hitF + 2, c(0.82, 0.12, 0.18)).hand('r', hitF + 11, gGuard('r'));
  return t;
};

kickUpTake('r4a', 182, 206, 208, [0, 0]);
{
  // r4b repeats the exact vertical kick contact for 2-frame reverse-angle impact overlap, then rolls into a 360° turning kick!
  const t = kickUpTake('r4b', 204, 206, 254, [-12, -20]), { N, S } = t;
  // Spin 360° into turning kick at f234!
  S.k(219, { x: -3.20, yaw: PLUS - 160, cy: -22, hy: -10, cl: 12, drop: 0.22 })
    .k(227, { x: -2.75, yaw: PLUS - 82, cy: 36, hy: 12, cl: -10, ct: 14, drop: 0.12 })
    .k(234, { x: -2.45, yaw: PLUS + 14, cy: 8, hy: 56, cl: -38, ct: 26, hp: -22, hr: 22, drop: 0.04 })
    .k(242, { x: -2.30, yaw: PLUS + 90, cy: -16, hy: 22, cl: -8, ct: 8, hp: 0, hr: 0, drop: 0.16 })
    .k(254, { x: -2.05, yaw: PLUS, cy: 0, hy: 0, cl: 8, drop: 0.18 });
  S.kick('r', {
    from: 225,
    keys: [
      [229, r(0.62, 1.35, -0.25), { knee: [0.6, 0.8, 0.0], point: 35 }],
      [234, on('cheekL', -0.02, 0.04, -0.02), { hit: true, knee: [0.3, 0.9, 0.2], point: 30 }],
      [239, r(-0.62, 1.85, 0.72), { knee: [0.1, 0.9, 0.3], point: 30 }],
      [244, r(-0.35, 0.72, 0.55), { knee: [0, 1, 0.6], point: 10 }],
    ],
    land: 249,
  });
  S.hits.push({ f: 234, limb: 'rf', to: 'cheekL', pow: 1.25, kind: 'head', dir: [0.85, 0.18, 0.35], tail: 2.0, sound: 'crack', big: true, grade: 4 });
  S.hand('l', 225, c(-0.92, 0.24, 0.15)).hand('l', 234, c(-0.82, 0.12, 0.45)).hand('l', 254, gGuard('l'));
  S.hand('r', 225, c(0.92, 0.24, -0.25)).hand('r', 234, c(0.82, -0.18, -0.45)).hand('r', 254, gGuard('r'));

  // Warden takes the turning kick on the jaw and reels down the lane toward x = +1.0!
  N.k(225, { x: -0.92, yaw: MINUS, cy: 0, cl: 6, drop: 0.16, aim: 1 })
    .k(234, { x: -0.88, aim: 0, ay: 0, cy: 0 })
    .k(236.5, { x: -0.62, z: 0.16, yaw: MINUS - 48, cy: -34, ct: -20, cl: -12, aim: 0, ay: -58 })
    .k(244, { x: 0.52, z: 0.34, yaw: MINUS - 110, cy: -24, cl: 16, drop: 0.26, ay: -24 })
    .k(254, { x: 1.25, z: 0.08, yaw: MINUS, cy: 0, cl: 12, drop: 0.20, aim: 1, ay: 0 });
  N.hand('l', 237, c(-0.85, 0.22, 0.36)).hand('l', 254, gGuard('l'));
  N.hand('r', 237, c(0.85, 0.16, 0.36)).hand('r', 254, gGuard('r'));
}

// ------------------------------------------------------------------ r5 (254..332): S10 chest flurry + S15 caught fist stalemate!
{
  const t = take('r5', 254, 332, { toLens: SIDE_ON }), { N, S } = t;
  S.k(254, { x: -1.10, z: 0, yaw: PLUS, lead: 1, len: 0.88, wid: 0.56, drop: 0.18 })
    .k(264, { x: -0.68 })
    .k(288, { x: -0.66 })
    .k(304, { x: -0.78, drop: 0.38, len: 1.15, wid: 0.68 })
    .k(324, { x: -0.82, drop: 0.42, len: 1.18 })
    .k(332, { x: -0.92, drop: 0.26 });
  N.k(254, { x: 1.32, z: 0, yaw: MINUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.18 })
    .k(264, { x: 0.90 })
    .k(288, { x: 0.94 })
    .k(304, { x: 0.86 })
    .k(324, { x: 0.86 })
    .k(332, { x: 0.96 });

  // f264..f286: 4 rapid trunk-twisting straights into Warden's sculk chest (~4.5 contacts/sec!)
  const flurry = [[264, 'l'], [269.5, 'r'], [275, 'l'], [280.5, 'r']];
  flurry.forEach(([f, side], i) => {
    const s = side === 'l' ? 1 : -1;
    punch(S, side, f, on(side === 'l' ? 'chestR' : 'chestL', 0, 0.04, -0.02), {
      kind: 'straight', n: 3.0, wind: i ? null : 28, turn: 38, hip: null, lean: 18,
      hold: 0.6, r: 2.2, pow: 0.56 + i * 0.06, fold: 10, tail: 0.7,
      back: c(s * -0.44, -0.32, 0.1), other: null, sound: 'body', w: 3,
    });
    S.k(f - 0.3, { hy: -s * 24 }).k(f + 0.4, { cy: -s * 36 });
    N.k(f + 1.2, { cy: s * 16, cl: -4 });
  });
  N.hand('l', 260, gGuard('l')).hand('l', 282, c(-0.56, -0.25, 0.48));
  N.hand('r', 260, gGuard('r')).hand('r', 282, c(0.56, -0.25, 0.48));

  // f295..f322: Warden winds way back, drops an apocalyptic overhead — Golem clamps BOTH iron hands onto Warden's fist & holds it trembling!
  N.k(288, { cy: -68, hy: -38, cl: -8, drop: 0.16 })
    .k(297, { cy: 60, hy: 36, cl: 18, drop: 0.22 })
    .k(322, { cy: 64, hy: 38, cl: 20, drop: 0.22 })
    .k(332, { cy: -38, hy: -22, cl: 12, drop: 0.18 });
  const CAUGHT = [0.02, 0.14, -0.18];
  N.hand('r', 288, c(0.72, 0.45, -0.32, { pole: [0.85, 0.2, -0.2] }))
    .hand('r', 297, on('chest', ...CAUGHT, { hit: true, pole: [0.45, -0.85, -0.15] }))
    .hand('r', 322, on('chest', CAUGHT[0], CAUGHT[1], CAUGHT[2] + 0.04, { pole: [0.45, -0.85, -0.15] }))
    .hand('r', 332, c(0.72, 0.28, -0.35));
  N.hits.push({ f: 297, limb: 'rh', to: 'chest', pow: 0.96, kind: 'guard', solve: false, sound: 'catch', big: true, grade: 3 });

  // Iron Golem locks BOTH arms up clamping Warden's wrist/fist (held stalemate — open: 0 blocky iron clamp!)
  S.k(296, { cy: 0, hy: 0, cl: -10 }).k(322, { cy: 4, cl: -12 }).k(332, { cy: -8, cl: 8 });
  S.hand('l', 296.5, on('wristR', -0.24, 0.0, 0.10, { pole: [-0.45, -0.85, 0.3] }))
    .hand('l', 322, on('wristR', -0.24, 0.0, 0.10, { pole: [-0.45, -0.85, 0.3] }))
    .hand('l', 332, gGuard('l'));
  S.hand('r', 296.5, on('wristR', 0.24, 0.04, 0.08, { pole: [0.45, -0.85, 0.3] }))
    .hand('r', 322, on('wristR', 0.24, 0.04, 0.08, { pole: [0.45, -0.85, 0.3] }))
    .hand('r', 332, gGuard('r'));
}

// ------------------------------------------------------------------ r6a (332..382): S8 — sweep, coil, launch punch!
{
  const t = take('r6a', 332, 382, { toLens: SIDE_ON }), { N, S } = t;
  // Warden rips free, sweeps Golem's knee out (f345), coils 150° (f358), throws titan gut punch (f364) launching Golem!
  N.k(332, { x: 1.05, z: 0, yaw: MINUS, lead: 1, len: 0.90, wid: 0.62, drop: 0.18 })
    .k(340, { cl: -12, hy: 34, cy: 18, hp: -12 })
    .k(345, { cl: -18, hy: 48, cy: 36, hp: -16, drop: 0.20 })
    .k(353, { x: 1.25, z: 0.28, cl: 22, hy: -56, cy: -88, ct: -10, drop: 0.44, len: 1.05 })
    .k(359, { x: 1.12, cl: 26, hy: -60, cy: -96, drop: 0.48 })
    .k(364.2, { x: 0.48, z: 0.20, cl: 26, hy: 54, cy: 68, ct: 4, drop: 0.32, len: 1.18 })
    .k(372, { x: 0.68, hy: 56, cy: 72, cl: 18, drop: 0.28 })
    .k(382, { x: 0.85, hy: 20, cy: 20, cl: 10, drop: 0.20 });

  N.kick('l', {
    from: 337,
    keys: [
      [341, r(-0.18, 0.82, 0.42), { knee: [-0.2, 1, 0.7], point: 10 }],
      [345, on('kneeR', 0.02, 0.04, 0.06), { hit: true, knee: [-0.3, 0.8, 0.2], point: 0 }],
      [349, r(-0.26, 0.35, 0.22), { knee: [-0.3, 1, 0.5], point: 10 }],
    ],
    land: 352,
  });
  N.hits.push({ f: 345, limb: 'lf', to: 'kneeR', pow: 0.95, kind: 'leg', dir: [1, -0.25, 0], sound: 'knee', big: true, grade: 3, knock: 0 });
  N.hand('r', 332, gGuard('r')).hand('r', 345, c(0.56, -0.22, 0.2)).hand('r', 359, c(0.68, -0.44, -0.48, { pole: [0.55, -0.2, -0.8] }))
    .hand('r', 364.2, on('belly', -0.02, 0.02, -0.02, { hit: true, pole: [0.6, -0.7, -0.3] }))
    .hand('r', 369, w(-0.25, 1.55, 0.04))
    .hand('r', 382, gGuard('r'));
  N.hand('l', 332, gGuard('l')).hand('l', 359, c(-0.26, 0.06, 0.65)).hand('l', 364.2, c(-0.56, -0.28, -0.18)).hand('l', 382, gGuard('l'));
  N.hits.push({ f: 364.2, limb: 'rh', to: 'belly', pow: 1.5, kind: 'body', fold: 24, dir: [1, 0.35, 0], sound: 'finish', big: true, grade: 4, knock: 0 });

  // Iron Golem gets folded over the knee-kick, then rocketed straight toward the reinforced deepslate wall (+x)!
  S.k(332, { x: -0.92, z: 0, yaw: PLUS, lead: 1, len: 0.88, wid: 0.56, drop: 0.24, cl: 8 })
    .k(345, { x: -0.88, cl: 12, drop: 0.20, lift: 0 })
    .k(352, { x: -0.58, drop: 0.08, cl: 22 })
    .k(363.5, { x: -0.42, lift: 0.06, drop: 0.04, aim: 0 })
    .k(364.2, { x: -0.42, lift: 0.08, drop: 0 }, { in: 0, out: 1 })
    .k(370, { x: 1.15, lift: 0.58, drop: 0, cl: 42 })
    .k(376, { x: 2.95, lift: 0.88, drop: 0, cl: 16 })
    .k(382, { x: 4.55, lift: 0.96, drop: 0, cl: 0 });
  S.fly([
    [345.2, [0, 1, 0], [1, 0, 0]],
    [354, [0.55, 0.82, 0], [0.82, -0.55, 0]],
    [364, [0.88, -0.45, 0], [-0.45, -0.88, 0]],
    [370, [0.95, -0.30, 0], [-0.30, -0.95, 0]],
    [376, [0.58, -0.81, 0], [0.81, 0.58, 0]],
    [382, [0.22, -0.97, 0], [0.97, 0.22, 0]],
  ]);
  const LEGS = { knee: [0, 0, 1], kf: 'h', point: 30 };
  for (const k of ['l', 'r']) {
    const s = k === 'l' ? -1 : 1;
    S.kick(k, {
      from: 345,
      keys: [
        [350, h(s * 0.24, -0.78, -0.45), LEGS],
        [364, h(s * 0.26, -0.68, -0.52), LEGS],
        [372, h(s * 0.30, -0.72, 0.52), LEGS],
        [382, h(s * 0.34, -0.92, 0.25), LEGS],
      ],
      land: 410,
    });
  }
  S.hand('l', 345, gGuard('l')).hand('l', 368, c(-0.78, 0.35, 0.65)).hand('l', 382, c(-0.82, 0.22, 0.35));
  S.hand('r', 345, gGuard('r')).hand('r', 368, c(0.78, 0.35, 0.65)).hand('r', 382, c(0.82, 0.22, 0.35));
}

// ------------------------------------------------------------------ r6b (382..434): wall impact at x = +6.95, cave-in & slide to floor!
{
  const t = take('r6b', 382, 434, { toLens: SIDE_ON }), { N, S } = t;
  const LEGS = { knee: [0, 0, 1], kf: 'h', point: 25 };
  S.k(382, { x: 4.55, z: 0, yaw: PLUS, aim: 0, lift: 0.96, drop: 0.0 })
    .k(393, { x: WALL_X - 0.36, lift: 1.02, drop: 0.0 }, { in: 1.5 })
    .k(400, { x: WALL_X - 0.42, lift: 0.92, drop: 0.0 })
    .k(410, { x: WALL_X - 0.68, lift: 0.14, drop: 0.20 })
    .k(422, { x: WALL_X - 1.05, lift: 0.0, drop: 0.72 })
    .k(434, { x: WALL_X - 1.15, lift: 0.0, drop: 0.78 });
  S.fly([
    [382, [0.22, -0.97, 0], [0.97, 0.22, 0]],
    [393, [-0.08, 0.99, 0], [-0.99, -0.08, 0]],
    [401, [-0.14, 0.99, 0], [-0.99, -0.14, 0]],
    [412, [0.18, 0.98, 0], [0.98, -0.18, 0]],
    [424, [0.68, 0.73, 0], [0.73, -0.68, 0]],
    [434, [0.82, 0.56, 0], [0.56, -0.82, 0]],
  ]);
  for (const k of ['l', 'r']) {
    const s = k === 'l' ? -1 : 1;
    S.kick(k, {
      from: 380,
      keys: [
        [382, h(s * 0.34, -0.92, 0.25), LEGS],
        [394, h(s * 0.42, -0.86, 0.18), LEGS],
        [412, h(s * 0.28, -0.65, 0.55), LEGS],
        [426, h(s * 0.24, -0.82, 0.35), LEGS],
        [434, h(s * 0.24, -0.90, 0.18), LEGS],
      ],
      land: 450,
    });
  }
  S.hand('l', 382, c(-0.82, 0.22, 0.35)).hand('l', 394, c(-0.92, 0.16, -0.16)).hand('l', 426, w(WALL_X - 1.9, 0.08, -0.58)).hand('l', 434, w(WALL_X - 1.9, 0.08, -0.58));
  S.hand('r', 382, c(0.82, 0.22, 0.35)).hand('r', 394, c(0.92, 0.16, -0.16)).hand('r', 426, w(WALL_X - 1.9, 0.08, 0.58)).hand('r', 434, w(WALL_X - 1.9, 0.08, 0.58));
  S.hits.push(
    { f: 393, limb: 'rh', to: null, pow: 0, kind: 'guard', solve: false, wall: 'wall', sound: 'wall', big: true, grade: 4, dir: [1, 0, 0] },
    { f: 422, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fall', grade: 2, stop: 0 },
  );

  // Warden walks calmly forward, thinking it's over
  N.k(382, { x: 1.0, z: 0, yaw: MINUS, lead: 1, len: 0.78, wid: 0.62, drop: 0.14 })
    .k(408, { x: 1.95, yaw: PLUS }) // turns to face Golem at +x!
    .k(434, { x: 3.15, yaw: PLUS, cl: 10, cy: 10 });
  N.hand('l', 382, gGuard('l')).hand('l', 434, c(-0.46, -0.45, 0.24));
  N.hand('r', 382, gGuard('r')).hand('r', 434, c(0.46, -0.45, 0.24));
}

// ------------------------------------------------------------------ r7 (434..516): S9 — Golem rises out of rubble & MONSTER UPPERCUT blasts Warden back!
{
  const t = take('r7', 434, 516, { toLens: SIDE_ON }), { N, S } = t;
  // Swap sides now: Golem on right (+x, facing -x yaw MINUS), Warden on left (+x approaching, facing +x yaw PLUS)!
  S.k(434, { x: WALL_X - 1.15, z: 0, yaw: MINUS, lead: 1, len: 0.85, wid: 0.58, drop: 0.78, cl: 40, cy: 0 })
    .k(448, { x: WALL_X - 1.25, drop: 0.56, cl: 30, cy: -16 })
    .k(462, { x: WALL_X - 1.55, drop: 0.28, cl: 18, cy: -38, hy: -22 })
    // f474: Explosive rising TITAN UPPERCUT right into Warden's chin/face!
    .k(474, { x: WALL_X - 2.38, drop: 0.02, cl: -10, cy: 56, hy: 34 })
    .k(488, { x: WALL_X - 2.42, drop: 0.16, cl: 8, cy: 24, hy: 12 })
    .k(516, { x: WALL_X - 2.75, drop: 0.18, cl: 10, cy: 8 });
  S.hand('l', 434, w(WALL_X - 1.9, 0.08, 0.58)).hand('l', 452, w(WALL_X - 2.0, 0.08, 0.55)).hand('l', 464, gGuard('l')).hand('l', 474, c(-0.56, -0.34, -0.18)).hand('l', 516, gGuard('l'));
  S.hand('r', 434, w(WALL_X - 1.9, 0.08, -0.58)).hand('r', 460, c(0.46, -0.62, 0.08)).hand('r', 468, c(0.42, -0.56, 0.35))
    .hand('r', 474, on('chin', 0.02, -0.04, -0.02, { hit: true, pole: [0.45, -0.82, -0.35] }))
    .hand('r', 481, on('chin', 0.0, 0.18, 0.04, { pole: [0.45, -0.82, -0.35] }))
    .hand('r', 516, gGuard('r'));
  S.hits.push({ f: 474, limb: 'rh', to: 'chin', pow: 1.48, kind: 'head', dir: [-0.88, 0.45, 0], tail: 2.2, sound: 'finish', big: true, grade: 4 });

  N.k(434, { x: 3.15, z: 0, yaw: PLUS, lead: 1, len: 0.80, wid: 0.62, drop: 0.18, cl: 10 })
    .k(458, { x: 3.30, cl: 14, cy: -16 })
    .k(473.5, { x: 3.24, cl: 18, cy: 8, drop: 0.24 })
    // Blasted violently backwards across the sculk floor!
    .k(479, { x: 2.45, lift: 0.38, drop: 0.0, cl: -36, ap: 26 })
    .k(491, { x: 0.55, lift: 0.12, drop: 0.22, cl: -22, ap: 12 })
    .k(506, { x: -0.75, lift: 0.0, drop: 0.36, cl: 14, ap: -6 })
    .k(516, { x: -1.15, lift: 0.0, drop: 0.24, cl: 10, ap: 0 });
  N.hand('l', 434, c(-0.46, -0.45, 0.24)).hand('l', 466, c(-0.56, 0.18, 0.32)).hand('l', 476, c(-0.88, 0.32, 0.26)).hand('l', 506, gGuard('l')).hand('l', 516, gGuard('l'));
  N.hand('r', 434, c(0.46, -0.45, 0.24)).hand('r', 466, c(0.56, 0.12, 0.26)).hand('r', 476, c(0.88, 0.32, 0.26)).hand('r', 506, gGuard('r')).hand('r', 516, gGuard('r'));
  N.hits.push({ f: 491, limb: 'lh', to: null, pow: 0, kind: 'guard', solve: false, sound: 'fall', grade: 2, stop: 0 });
}

// ------------------------------------------------------------------ r8 (516..576): loop stare-down across the shattered Ancient City
{
  const t = take('r8', 516, 576, { toLens: SIDE_ON }), { N, S } = t;
  // Both square back up cleanly facing each other — comment-baiting cliffhanger & hard-cut loop!
  N.k(516, { x: -1.15, z: 0, yaw: PLUS, lead: 1, len: 0.88, wid: 0.62, drop: 0.24, cl: 14, cy: -8 })
    .k(538, { x: -1.32, drop: 0.14, cl: 10, cy: 12 })
    .k(576, { x: -1.45, drop: 0.12, cl: 12, cy: -10 });
  N.hand('l', 516, gGuard('l')).hand('l', 548, c(-0.56, -0.10, 0.56)).hand('l', 576, gGuard('l', 0.42, -0.20, 0.58));
  N.hand('r', 516, gGuard('r')).hand('r', 548, c(0.58, -0.12, 0.50)).hand('r', 576, gGuard('r', 0.42, -0.22, 0.54));

  S.k(516, { x: 2.45, z: 0, yaw: MINUS, lead: 1, len: 0.90, wid: 0.56, drop: 0.18, cl: 10, cy: 8 })
    .k(544, { x: 1.85, drop: 0.16, cl: 12, cy: -8 })
    .k(576, { x: 1.55, drop: 0.14, cl: 10, cy: 10 });
  S.hand('l', 516, gGuard('l')).hand('l', 550, gGuard('l', 0.34, -0.22, 0.64)).hand('l', 576, gGuard('l', 0.30, -0.16, 0.72));
  S.hand('r', 516, gGuard('r')).hand('r', 550, gGuard('r', 0.36, -0.26, 0.56)).hand('r', 576, gGuard('r', 0.36, -0.22, 0.62));
}

export const TAKES = T;

// ------------------------------------------------------------------ Native 9:16 vertical camera shots!
// y = metres above GY = 3. Keep wide framing slightly further back for 9:16 vertical FOV (~52-58°) so massive shoulders & kicks stay uncropped!
export const SHOTS = [
  // 1: Hook stand-off — low heroic wide showing BOTH full towering silhouettes & soul lanterns uncropped
  { id: '1', take: 'r1', from: 0, to: 44, cam: [
    [0,  [0.02, 1.48, 8.75], [0.02, 1.78, 0], 60, 0],
    [44, [0.02, 1.44, 8.20], [0.02, 1.74, 0], 58, 0],
  ]},
  // 2: Opening flurry & side kick (side wide keeping both full bodies in frame!)
  { id: '2', take: 'r2', from: 44, to: 122, cam: [
    [44,  [0.0, 1.55, 8.2], [0.0, 1.68, 0], 58, 0],
    [81,  [-0.05, 1.50, 8.2], [0.05, 1.65, 0], 58, 0],
    [100, [0.35, 1.44, 8.1], [0.38, 1.62, 0], 58, 0],
    [122, [0.45, 1.50, 8.3], [0.35, 1.65, 0], 58, 0],
  ]},
  // 3: Backed to deepslate pillar — Warden fist shatters pillar straight through!
  { id: '3', take: 'r3', from: 122, to: 182, cam: [
    [122, [-3.0, 1.85, 6.8], [-3.8, 1.78, 0], 54, 0],
    [152, [-3.1, 1.95, 6.2], [-4.1, 1.82, 0], 52, 0],
    [159, [-3.2, 2.02, 6.6], [-4.3, 1.78, 0], 54, 0],
    [182, [-3.0, 1.88, 6.8], [-4.0, 1.72, 0], 54, 0],
  ]},
  // 4a: Vertical kick straight up from crouch (front side A)
  { id: '4', take: 'r4a', from: 182, to: 207.2, cam: [
    [182, [-2.2, 1.05, 6.4], [-3.3, 1.65, 0], 53, 0],
    [206, [-2.3, 0.95, 6.0], [-3.2, 1.75, 0], 52, 0],
  ]},
  // 4b: REVERSE ANGLE cut cleanly on the contact (in front of z=-6 braziers, clear sightline!)
  { id: '5', take: 'r4b', from: 205.2, to: 219, cam: [
    [205.2, [-2.55, 1.45, -4.85], [-2.95, 1.72, 0], 60, 0],
    [219,   [-2.45, 1.48, -4.90], [-2.85, 1.72, 0], 60, 0],
  ]},
  // 4c: Cut cleanly back to +z for the 360° turning kick!
  { id: '5b', take: 'r4b', from: 219, to: 254, cam: [
    [219,   [-2.4, 1.35, 7.0], [-2.1, 1.74, 0], 55, 0],
    [235,   [-1.4, 1.40, 7.2], [-1.4, 1.76, 0], 56, 0],
    [254,   [-0.3, 1.48, 7.6], [-0.4, 1.68, 0], 56, 0],
  ]},
  // 5: Rapid chest flurry + caught fist stalemate (wider flurry framing, push in gently on stalemate!)
  { id: '6', take: 'r5', from: 254, to: 332, cam: [
    [254, [0.1, 1.55, 8.0], [0.1, 1.68, 0], 57, 0],
    [282, [0.1, 1.55, 7.8], [0.05, 1.68, 0], 57, 0],
    [300, [0.05, 1.65, 5.4], [0.08, 1.72, 0], 50, 0],
    [324, [0.05, 1.68, 5.2], [0.08, 1.72, 0], 49, 0],
    [332, [0.0, 1.58, 6.6], [0.0, 1.68, 0], 55, 0],
  ]},
  // 6a: Sweep, coil & launching gut punch
  { id: '7', take: 'r6a', from: 332, to: 382, cam: [
    [332, [0.2, 1.25, 7.2], [0.1, 1.55, 0], 54, 0],
    [364, [0.4, 1.15, 7.5], [0.3, 1.52, 0], 55, 0],
    [382, [2.2, 1.35, 8.2], [2.4, 1.65, 0], 56, 0],
  ]},
  // 6b: Reinforced deepslate wall cave-in!
  { id: '8', take: 'r6b', from: 382, to: 434, cam: [
    [382, [3.6, 1.55, 7.8], [5.4, 1.78, 0], 54, 0],
    [394, [4.2, 1.65, 7.4], [6.2, 1.72, 0], 52, 0],
    [422, [4.6, 1.15, 7.2], [5.8, 1.15, 0], 52, 0],
    [434, [4.0, 1.22, 7.4], [5.1, 1.25, 0], 53, 0],
  ]},
  // 7: Rubble rise + TITAN UPPERCUT blasting Warden across the sculk floor!
  { id: '9', take: 'r7', from: 434, to: 516, cam: [
    [434, [3.9, 1.15, 7.2], [4.6, 1.25, 0], 54, 0],
    [468, [3.6, 1.28, 7.4], [4.1, 1.62, 0], 54, 0],
    [475, [3.2, 1.35, 7.8], [3.6, 1.75, 0], 56, 0],
    [495, [1.6, 1.35, 8.4], [1.2, 1.60, 0], 56, 0],
    [516, [0.8, 1.42, 8.4], [0.6, 1.62, 0], 56, 0],
  ]},
  // 8: Loop stare-down across the permanently shattered Ancient City (BOTH full titans cleanly framed!)
  { id: '10', take: 'r8', from: 516, to: 576, cam: [
    [516, [0.22, 1.48, 8.75], [0.25, 1.72, 0], 61, 0],
    [576, [0.05, 1.48, 8.65], [0.05, 1.74, 0], 61, 0],
  ]},
];

/** Bake every take for two measured bodies ({ N: measure(warden), S: measure(golem) }). */
export function createMoves(M, { floor = 0, only = null } = {}) {
  const baked = {};
  for (const id of Object.keys(T)) {
    if (only && !only.includes(id)) continue;
    baked[id] = bakeTake(T[id], M, { floor });
  }
  return baked;
}
