// Fight choreography as data: where each fighter is (a path of keys), and every blow (a move: who, at whom, what, when
// it lands, how the one hit reacts). From that, for any moment: each fighter's place, facing and pose (the stance, the
// wind-up, the strike, the hold, the recovery; the block, the duck, the dodge, the recoil, the launch), the lunge and
// the knockback, a hit-stop that freezes the fighters for a few frames on a heavy blow, and the list of impacts (time,
// place, strength) that the film turns into sparks, light, shake, flashes and sound. Pure functions of time, no three.js:
// a film poses its actors with the result (see ironFight.js). Pose keys are the figure rig's (ironFigure.js).
//
// Why each piece is there (the craft of a screen fight): anticipation before every blow so the eye reads it coming;
// a fast strike (2-3 frames) and a held contact so it lands; a reaction that sells the force (head snap, recoil,
// knockback in metres, not a bump); variety (jab, cross, hook, uppercut, kicks, knee, elbow, headbutt, hammer) and
// rhythm (flurries of four to six blows a second, broken by a big hit and a beat of stillness); blocks, dodges and
// counters so it is an exchange, not a queue; hit-stop on the heavy blows.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => k * k * (3 - 2 * k);
export const EASE = {
  io: smooth, lin: k => k, in: k => k * k * k, out: k => 1 - (1 - k) ** 3,
  /** a blow's knockback: most of the distance at once, then a slide */ kick: k => 1 - (1 - k) ** 4,
};

/**
 * A path through keys [t, x, h, z, ease?]: h is the height above the ground; ease shapes the leg that ends at the key
 * (EASE: io, lin, in, out, kick). Before the first key and after the last it holds.
 * @returns {(t: number) => number[]} [x, h, z]
 */
export function path(keys) {
  const K = [...keys].sort((a, b) => a[0] - b[0]);
  return t => {
    if (t <= K[0][0]) return K[0].slice(1, 4);
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
      const a = K[i - 1], b = K[i], k = (EASE[b[4] ?? 'io'])((t - a[0]) / (b[0] - a[0] || 1));
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
    }
    return K.at(-1).slice(1, 4);
  };
}

/** Two poses mixed (k 0: a, 1: b); a key missing on one side counts as 0 ([0, 0] for an arm). */
export function mixPose(a, b, k) {
  if (k <= 0) return { ...a };
  const out = { ...a };
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    if (Array.isArray(x) || Array.isArray(y)) {
      const X = x ?? [0, 0, 0].slice(0, y.length), Y = y ?? [0, 0, 0].slice(0, X.length);
      out[key] = X.map((v, i) => lerp(v, Y[i] ?? 0, k));
    } else if (typeof x === 'number' || typeof y === 'number') out[key] = lerp(x ?? 0, y ?? 0, k);
    else out[key] = k < .5 ? x : y;
  }
  return out;
}

/** A pose for the left side made from one for the right (and the other way round). */
export function mirror(p) {
  const o = {};
  for (const [k, val] of Object.entries(p)) {
    const m = k.replace(/^(arm|elbow|leg|knee)([LR])/, (_, limb, lr) => limb + (lr === 'L' ? 'R' : 'L'));
    if (k === 'turn' || k === 'twist' || k === 'tilt' || k === 'headRoll' || k === 'headYaw') o[k] = -val;
    else if (k.startsWith('arm') || k.startsWith('leg')) o[m] = Array.isArray(val) ? [val[0], -val[1], ...(val.length > 2 ? [-val[2]] : [])] : (k.endsWith('z') ? -val : val);
    else o[m] = val;
  }
  return o;
}

// ------------------------------------------------------------------ the blows (for the right side; mirrored for L)
// wind: the pose at the top of the anticipation; hit: at contact. a: anticipation, s: strike, h: hold, r: recovery
// (seconds); lunge: kept for reference, the step is worked out from REACH (lungeOf); at: the height of the contact, as
// a share of the body;
// weight: 1 light, 2 medium, 3 heavy (sparks, light, shake and hit-stop scale with it).
//
// The body delivers the blow (FIGHT_SCENES.md, "Bodies"): `turn` swings the whole body round (hips and legs with it)
// and `twist` the shoulders on top, both > 0 bringing the right shoulder forward. A right-hand blow winds up with the
// right shoulder drawn back (about 55 degrees right of the target) and lands with it driven through to about 25
// degrees past square, a swing of about 85 degrees; the arm then angles out by as much (armR's second number), so the
// fist still meets the target. The other arm pulls back behind the body; the legs split into a stride (front knee
// bent, rear leg driving; crouch 0 there, since crouch sets both legs alike) and the body leans into it. A side kick
// turns the kicking hip to lead (turn > 0 for the right leg) and drives the leg out sideways (legRz).
const STRIDE = { crouch: 0, legL: .55, kneeL: .55, legR: -.5, kneeR: .1 };
export const MOVES = {
  jab: { a: .07, s: .06, h: .05, r: .14, lunge: .3, at: .72, weight: 1,
    wind: { turn: -.2, twist: -.15, armR: [1.1, .25], elbowR: 2.1 }, hit: { turn: .15, twist: .25, armR: [1.62, .4], elbowR: .05, armL: [.9, -.35], elbowL: 2, lean: .22 } },
  cross: { a: .12, s: .07, h: .07, r: .2, lunge: .55, at: .72, weight: 2,
    wind: { turn: -.55, twist: -.45, armR: [.7, .4], elbowR: 2.2, armL: [1.45, -.2], elbowL: 1.8, lean: -.05 },
    hit: { ...STRIDE, turn: .25, twist: .25, armR: [1.6, .5], elbowR: 0, armL: [-.45, -.35], elbowL: 1.1, lean: .4 } },
  hook: { a: .14, s: .08, h: .06, r: .2, lunge: .35, at: .74, weight: 2,
    wind: { turn: -.6, twist: -.5, armR: [1.1, .95], elbowR: 1.6, tilt: .1 },
    hit: { ...STRIDE, turn: .35, twist: .45, armR: [1.5, 1.05], elbowR: 1.5, armL: [-.2, -.4], elbowL: 1.4, tilt: -.15, lean: .25 } },
  upper: { a: .2, s: .08, h: .1, r: .25, lunge: .5, at: .66, weight: 3,
    wind: { turn: -.5, twist: -.4, armR: [-.3, .25], elbowR: 1.8, crouch: .45, lean: .4 },
    hit: { turn: .25, twist: .25, crouch: 0, legL: .3, kneeL: .3, legR: -.25, armR: [2.6, .45], elbowR: .4, armL: [-.4, -.4], elbowL: 1.2, lean: -.2, headPitch: -.25 } },
  /** a side kick (Goku on Cell): the right hip turns to lead, the leg drives out sideways, the body tilts away */
  kick: { a: .15, s: .08, h: .08, r: .22, lunge: .4, at: .5, weight: 2,
    wind: { turn: .6, legR: 1.3, kneeR: 2.0, armL: [1.3, -.4], elbowL: 1.8, armR: [.5, .6], crouch: 0 },
    hit: { turn: 1.35, twist: .1, legR: .2, legRz: 1.4, kneeR: 0, legL: -.1, kneeL: .25, tilt: .5, armL: [1.2, -.6], elbowL: 1.6, armR: [-.3, .5], elbowR: .4, crouch: 0 } },
  round: { a: .2, s: .09, h: .08, r: .26, lunge: .3, at: .7, weight: 3,
    wind: { turn: -.45, twist: -.3, legR: .9, kneeR: 1.9, legRz: .5, tilt: .25, armL: [1.2, -.5], armR: [.3, .9], crouch: 0 },
    hit: { turn: 1.4, twist: .3, legR: .4, legRz: 1.3, kneeR: .1, tilt: .5, armL: [.6, -1.1], armR: [.5, 1.0], crouch: 0 } },
  knee: { a: .12, s: .07, h: .08, r: .2, lunge: .45, at: .45, weight: 2,
    wind: { turn: -.3, armL: [1.7, -.15], armR: [1.7, .15], elbowL: 1, elbowR: 1, lean: .1 },
    hit: { turn: .25, twist: .15, legR: 1.8, kneeR: 2.4, legL: -.2, crouch: 0, armL: [1.4, -.1], armR: [1.4, .1], elbowL: 1.6, elbowR: 1.6, lean: .35 } },
  elbow: { a: .16, s: .07, h: .08, r: .22, lunge: .35, at: .8, weight: 2,
    wind: { turn: -.6, twist: -.5, armR: [2.6, .35], elbowR: 2.4, lean: -.15 },
    hit: { ...STRIDE, turn: .3, twist: .35, armR: [1.35, .65], elbowR: 2.5, armL: [-.3, -.4], elbowL: 1.2, lean: .55 } },
  hammer: { a: .22, s: .08, h: .1, r: .28, lunge: .35, at: .85, weight: 3,
    wind: { armL: [3.0, .15], armR: [3.0, -.15], elbowL: .6, elbowR: .6, lean: -.35, headPitch: -.2, crouch: 0, legL: .2, legR: -.2 },
    hit: { armL: [1.1, .15], armR: [1.1, -.15], elbowL: .3, elbowR: .3, lean: .7, crouch: .25, headPitch: .25 } },
  headbutt: { a: .18, s: .07, h: .08, r: .22, lunge: .6, at: .9, weight: 3,
    wind: { lean: -.4, headPitch: -.35, armL: [.2, -.6], armR: [.2, .6] }, hit: { ...STRIDE, lean: .65, headPitch: .45, armL: [-.6, -.4], armR: [-.6, .4], elbowL: .6, elbowR: .6 } },
  /** fist meets fist (Goku and Frieza): each drives the right shoulder through, arm straight at the other, faces close */
  clash: { a: .15, s: .07, h: .16, r: .25, lunge: .75, at: .74, weight: 3,
    wind: { turn: -.6, twist: -.5, armR: [.5, .4], elbowR: 2.2, armL: [1.4, -.25], elbowL: 2, crouch: .2 },
    hit: { ...STRIDE, turn: .25, twist: .3, armR: [1.6, .55], elbowR: 0, armL: [-.4, -.4], elbowL: 1.2, lean: .5, headPitch: .1 } },
};

/**
 * How far each blow reaches from the striker's centre at contact, as a share of the striker's height (an arm's
 * length and the shoulder turned in for a straight punch, less for bent-arm blows, a leg for kicks), and how far a
 * body's front is from its centre, as a share of its height. The lunge is worked out from these (lungeOf), so the
 * fist meets the body and does not sink into it: two bodies never bump.
 */
export const REACH = { jab: .62, cross: .62, clash: .62, hook: .5, upper: .42, elbow: .36, hammer: .38, knee: .32, kick: .7, round: .66, headbutt: .22 };
export const BODY = .16;

// ------------------------------------------------------------------ the reactions
// pose: at the peak; pre: how long before contact it starts (a block is up before the blow lands); hold, out: seconds;
// back: metres of knockback (along the blow); side: metres sideways (a dodge); spin: turns of tumble (a launch).
// A blow spins the one hit away from it (turn), as much as it throws them back.
export const REACTS = {
  block: { pre: .1, hold: .1, out: .25, back: .35, pose: { turn: -.3, armL: [1.75, .3], armR: [1.75, -.3], elbowL: 2.3, elbowR: 2.3, lean: -.12, crouch: .12, headPitch: .2 } },
  duck: { pre: .16, hold: .1, out: .25, back: 0, pose: { crouch: .6, lean: .5, headPitch: .3, armL: [1.6, -.3], armR: [1.6, .3], elbowL: 2.2, elbowR: 2.2 } },
  sway: { pre: .14, hold: .08, out: .25, back: .25, pose: { lean: -.55, headPitch: -.3, armL: [.9, -.6], armR: [.9, .6], elbowL: 1.4, elbowR: 1.4 } },
  dodge: { pre: .14, hold: .12, out: .4, back: 0, side: 1.1, pose: { turn: .5, lean: -.15, tilt: .35, twist: .4, armL: [1.4, -.3], armR: [1.2, .3], elbowL: 2, elbowR: 2 } },
  hit: { pre: 0, hold: .12, out: .45, back: .9, pose: { turn: .6, headPitch: -.55, headRoll: .3, headYaw: .4, lean: -.5, twist: .4, armL: [.7, -1.0], armR: [.7, 1.0], elbowL: .6, elbowR: .6, crouch: 0, legR: -.4, legL: .25 } },
  gut: { pre: 0, hold: .14, out: .45, back: .6, pose: { lean: .8, headPitch: .4, crouch: .25, armL: [1.0, -.25], armR: [1.0, .25], elbowL: 1.8, elbowR: 1.8 } },
  /** a heavy blow: the path carries the flight; the pose flails and the body tumbles */
  launch: { pre: 0, hold: .3, out: .5, back: 0, spin: .5, pose: { turn: .8, headPitch: -.6, lean: -.6, armL: [2.2, -1.1], armR: [2.2, 1.1], elbowL: .3, elbowR: .3, crouch: 0, legL: .5, legR: -.4, kneeL: .8, kneeR: .4 } },
  /** hammered down: the path takes them to the ground */
  slam: { pre: 0, hold: .35, out: .6, back: 0, pose: { lean: .8, crouch: .7, headPitch: .5, armL: [.6, -.7], armR: [.6, .7], elbowL: .4, elbowR: .4 } },
  /** a blow meets a blow: no recoil beyond a shove */
  meet: { pre: 0, hold: .1, out: .3, back: .45, pose: {} },
};

const env = (t, t0, t1, t2, t3) => t <= t0 || t >= t3 ? 0 : t < t1 ? smooth((t - t0) / (t1 - t0 || 1)) : t <= t2 ? 1 : 1 - smooth((t - t2) / (t3 - t2 || 1));

/**
 * The fight.
 * @param {object} o
 * @param {Record<string, {path: (t)=>number[], stance: object, height: number, foe?: string}>} o.fighters
 *   path: a path(); stance: the fighter's guard (pose keys); height: metres (contact heights scale with it); foe: whom
 *   they face when no blow says otherwise
 * @param {{t:number, by?:string, to:string, move?:string, side?:'L'|'R', react?:string, weight?:number, stop?:number, hold?:number, from?:number[]}[]} o.moves
 *   t: when the blow lands; react: the one hit (REACTS; default hit); stop: seconds of hit-stop (default: .09 for a
 *   heavy blow that hits, else 0); weight overrides the move's; hold overrides how long the strike is held (a clash
 *   held as a bind, the two shaking against each other). With no by and no move it is a reaction alone (a blast
 *   throws both apart): from [x, z] gives the direction it comes from.
 * @param {{t:number, name:string, foe:string}[]} [o.faces] who faces whom from when (overrides foe)
 */
export function createFight({ fighters, moves, faces = [] }) {
  const M = moves.map(m => {
    const react = m.react ?? 'hit'; if (!REACTS[react]) throw new Error(`no reaction ${react}`);
    if (!m.move) return { ...m, def: null, react, weight: m.weight ?? 2, lands: false, stop: 0 };
    const base = MOVES[m.move]; if (!base) throw new Error(`no move ${m.move}`);
    const def = m.hold ? { ...base, h: m.hold } : base;
    const weight = m.weight ?? def.weight, lands = !['dodge', 'duck', 'sway'].includes(react);
    const stop = m.stop ?? (lands && weight >= 3 && react !== 'block' && react !== 'meet' ? .09 : 0);
    return { ...m, def, react, weight, lands, stop };
  }).sort((a, b) => a.t - b.t);
  const stops = M.filter(m => m.stop > 0).map(m => [m.t, m.stop]);
  const CATCH = .12;
  /** Fight time: frozen for each hit-stop, then catching up over CATCH seconds, so the fight never falls behind. */
  const warp = t => {
    for (const [c, d] of stops) {
      if (t >= c && t < c + d) return c;
      if (t >= c + d && t < c + d + CATCH) return c + (t - c - d) * (d + CATCH) / CATCH;
    }
    return t;
  };
  const where = (name, t) => fighters[name].path(t);
  const facesAt = (name, t) => {
    let foe = fighters[name].foe;
    for (const f of faces) if (f.name === name && f.t <= t) foe = f.foe;
    return foe;
  };
  const flat = (a, b) => { const dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d, d]; };
  /** How far the striker steps in (or back, < 0) so the blow lands on the body's front; a clash's fists meet halfway. */
  const lungeOf = m => m.lungeTo ??= (() => {
    // the distance between the two bodies' centres, height included (a hammer from above reaches down)
    const A = where(m.by, m.t), B = where(m.to, m.t), HA = fighters[m.by].height, HB = fighters[m.to].height;
    const d = Math.hypot(B[0] - A[0], (B[1] + HB / 2) - (A[1] + HA / 2), B[2] - A[2]), r = REACH[m.move] * HA;
    return clamp(m.move === 'clash' ? d / 2 - r : d - r - BODY * fighters[m.to].height, -.4, 1.2);
  })();
  /** A pose with the keys of `over` laid on `p`; keys only in `clear` go back to 0 unless p has them. */
  const over = (p, o, clear = {}) => { const r = { ...p }; for (const k of Object.keys(clear)) if (!(k in p)) r[k] = Array.isArray(clear[k]) ? clear[k].map(() => 0) : 0; return Object.assign(r, o); };

  /** Where the blow of m lands: between the two, at the height of the body it strikes (a punch the face, a kick the waist). */
  function contact(m) {
    const A = where(m.by, m.t), B = where(m.to, m.t), [dx, dz] = flat(A, B), reach = lungeOf(m) + REACH[m.move] * fighters[m.by].height;
    return [A[0] + dx * reach, B[1] + fighters[m.to].height * m.def.at, A[2] + dz * reach]; // at the height it strikes on the one hit
  }

  /**
   * A fighter at time t: { x, h, z, face: [x, z] to look at, pose, spin: turns of tumble, speed: m/s, vel, striking:
   * the limb in a strike ('handR', 'footL', 'headR') or null, dir: the strike's direction [x, z] }.
   */
  function pose(name, t) {
    const F = fighters[name], tt = warp(t), base = F.path(tt);
    let p = { ...F.stance }, ox = 0, oz = 0, oh = 0, spin = 0, striking = null, dir = null, faceFoe = facesAt(name, tt), blow = false;
    for (const m of M) {
      const d = m.def;
      if (d && m.by === name) {
        const t0 = m.t - d.s - d.a, t1 = m.t - d.s, t3 = m.t + d.h, t4 = t3 + d.r;
        if (tt <= t0 || tt >= t4) continue;
        blow = true;
        const side = m.side === 'L' ? mirror : x => x, wind = side(d.wind), hit = side(d.hit);
        const W = over(p, wind), H = over(p, hit, wind), Back = over(p, {}, { ...wind, ...hit });
        p = tt < t1 ? mixPose(p, W, smooth((tt - t0) / d.a)) : tt < m.t ? mixPose(W, H, EASE.in((tt - t1) / d.s)) : tt < t3 ? H : mixPose(H, Back, smooth((tt - t3) / d.r));
        faceFoe = m.to;
        const B = where(m.to, m.t), [dx, dz] = flat(base, B), thrust = env(tt, t1, m.t, t3, t4) * lungeOf(m);
        ox += dx * thrust; oz += dz * thrust;
        if (d.h > .3 && tt >= m.t && tt < t3) { const j = .03 * Math.sin(tt * 97 + m.t), k = .02 * Math.sin(tt * 71); ox += dx * j - dz * k; oz += dz * j + dx * k; } // a bind shakes
        if (tt >= t1 && tt < t3 + .03) { striking = (/kick|round|knee/.test(m.move) ? 'foot' : m.move === 'headbutt' ? 'head' : 'hand') + (m.side === 'L' ? 'L' : 'R'); dir = [dx, dz]; }
      } else if (m.to === name) {
        const r = REACTS[m.react], t0 = m.t - r.pre, t1 = m.t + (r.pre ? 0 : .03), t2 = m.t + r.hold, t3 = t2 + r.out;
        if (tt <= t0 || tt >= t3) continue;
        blow = true;
        const w = env(tt, t0, t1, t2, t3);
        p = mixPose(p, over(p, m.react === 'hit' && m.side !== 'L' ? mirror(r.pose) : r.pose), w);
        const from = m.by ? where(m.by, m.t) : m.from ? [m.from[0], 0, m.from[1]] : null;
        if (from) {
          const [dx, dz] = flat(from, base);
          const shove = tt < m.t ? 0 : EASE.kick(clamp((tt - m.t) / .14)) * (1 - smooth(clamp((tt - t2) / (t3 - t2 || 1)))) * r.back * (1 + .25 * (m.weight - 2));
          ox += dx * shove; oz += dz * shove;
          if (r.side) { const s = w * r.side * (m.side === 'L' ? -1 : 1); ox += -dz * s; oz += dx * s; }
        }
        if (r.spin) spin += r.spin * smooth(clamp((tt - m.t) / (r.hold + r.out)));
        if (m.by) faceFoe = m.by;
      }
    }
    const F2 = faceFoe && fighters[faceFoe] ? where(faceFoe, tt) : [base[0], 0, base[2] - 1];
    const a = F.path(tt - .03), b = F.path(tt + .03), vel = [(b[0] - a[0]) / .06, (b[1] - a[1]) / .06, (b[2] - a[2]) / .06];
    // blow: a blow or a reaction is moving the body (its lunge, a shove, a knockback): the feet are the blow's, not a walk's
    return { x: base[0] + ox, h: base[1] + oh, z: base[2] + oz, face: [F2[0], F2[2]], pose: p, spin, speed: Math.hypot(...vel), vel, striking, dir, blow };
  }

  const KIND = { 1: { shake: .05, flash: .05, light: 160, ball: .25, sparks: 8 }, 2: { shake: .1, flash: .1, light: 260, ball: .4, sparks: 16 }, 3: { shake: .28, flash: .35, light: 700, ball: .9, sparks: 40 } };
  /** One impact per blow that lands (blocks too: a spark and a clang), in the form the film's IMPACTS take. */
  const impacts = M.filter(m => m.lands && m.def).map(m => {
    const k = KIND[m.react === 'block' ? Math.min(2, m.weight) : m.weight], A = where(m.by, m.t), B = where(m.to, m.t), [dx, dz] = flat(A, B);
    return { t: m.t, at: contact(m), dir: [dx, 0, dz], weight: m.weight, block: m.react === 'block', shake: k.shake, flash: k.flash, light: k.light, ball: k.ball, sparks: k.sparks, by: m.by, to: m.to, move: m.move, react: m.react };
  });
  /** Every blow, landed or not: a whoosh for the soundtrack. */
  const whooshes = M.filter(m => m.def).map(m => ({ t: m.t - m.def.s, len: m.def.s + .12, weight: m.weight }));
  return { pose, warp, impacts, whooshes, moves: M, contact, lungeOf };
}
